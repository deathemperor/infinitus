import { CommandId, MessageId, type RunId, type ThreadId } from "@infinitus/contracts/baseSchemas";
import type {
  OrchestrationV2DomainEvent,
  OrchestrationV2ThreadShell,
} from "@infinitus/contracts/orchestrationV2";
import type { ProviderInstanceId } from "@infinitus/contracts/providerInstance";
import type { InfinitusSnapshot } from "@infinitus/contracts/infinitus";
import { makeDrainableWorker } from "@infinitus/shared/DrainableWorker";
import * as Cause from "effect/Cause";
import * as DateTime from "effect/DateTime";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as FiberHandle from "effect/FiberHandle";
import * as FiberMap from "effect/FiberMap";
import * as Layer from "effect/Layer";
import * as Stream from "effect/Stream";

import type { ClaudeUsageLimitRefusal } from "../../orchestration-v2/Adapters/ClaudeAdapter.ts";
import * as Orchestrator from "../../orchestration-v2/Orchestrator.ts";
import * as ProjectionStore from "../../orchestration-v2/ProjectionStore.ts";
import { forkParked } from "../../serverActivation.ts";
import * as ServerSettings from "../../serverSettings.ts";
import { InfinitusService } from "../Services/Infinitus.ts";
import { InfinitusLimitStops } from "../Services/InfinitusLimitStops.ts";
import { InfinitusSwapdProbe } from "../Services/InfinitusSwapdProbe.ts";
import {
  CONTINUATION_PROMPT,
  failedStopFromShell,
  limitStopSummary,
  proxyInstanceLabel,
  refusedAccount,
  RESUME_COOLDOWN_MS,
  resumeTarget,
  runsOnClaude,
  toWireStop,
  type LimitStop,
  type ResumeTarget,
} from "./infinitusResumeOnLimit.logic.ts";

/** Run ids kept so one stop is never resumed twice; far more than a server
    meets, bounded so the set cannot grow for the process lifetime. */
const RESUMED_LIMIT = 500;
/** Refusals remembered per thread so a parked turn's later failure keeps the
    window the refusal named; bounded the same way. */
const REFUSALS_LIMIT = 500;
/** How long a resume waits for the interrupted parked turn to end before it
    reads the thread again: the adapter closes the CLI and the orchestrator
    records the interrupted run well within this. */
const INTERRUPT_WAIT = "20 seconds";

type Input =
  | { readonly source: "restore" }
  | { readonly source: "refusal"; readonly refusal: ClaudeUsageLimitRefusal }
  | { readonly source: "event"; readonly event: OrchestrationV2DomainEvent }
  | { readonly source: "snapshot"; readonly snapshot: InfinitusSnapshot };

/**
 * Resumes a turn on a live account after a usage limit stopped it (#648, #1627). A stop (the
 * adapter's rejected window, or a shell reading `usage_limit`) joins `stopped` and is reported to
 * swapd as `limit-hit`, never for a proxied instance (#1088). One sequential worker waits for an
 * account probing `ok` with room, then continues the turn once (#1522).
 */
export const InfinitusResumeOnLimitLive = Layer.effectDiscard(
  Effect.gen(function* () {
    const orchestrator = yield* Orchestrator.OrchestratorV2;
    const projections = yield* ProjectionStore.ProjectionStoreV2;
    const infinitus = yield* InfinitusService;
    const swapd = yield* InfinitusSwapdProbe;
    const settings = yield* ServerSettings.ServerSettingsService;
    const limitStops = yield* InfinitusLimitStops;

    const withBackgroundAccounts = (snapshot: InfinitusSnapshot) =>
      snapshot.available ? Effect.succeed(snapshot) : swapd.snapshot;

    const stops = new Map<ThreadId, LimitStop>();
    /** The last refusal per thread: a parked turn that later fails keeps the
        window its refusal named. */
    const refusals = new Map<ThreadId, ClaudeUsageLimitRefusal>();
    const resumed = new Set<RunId>();
    const lastResumeAt = new Map<ThreadId, number>();
    /** The parked runs a resume has interrupted and waits on. */
    const interrupted = new Map<RunId, Deferred.Deferred<void>>();
    /** The provider wake run over a stop, per thread: a background-task
        delivery the CLI starts after the limit, not the user moving on. */
    const wakes = new Map<ThreadId, { readonly runId: RunId; readonly ended: boolean }>();
    const watch = yield* FiberHandle.make();
    const resumes = yield* FiberMap.make<ThreadId>();

    // Suspended: the list is read when it runs, not when the layer builds.
    const publish = Effect.suspend(() =>
      limitStops.setStopped(
        [...stops.values()]
          .toSorted((left, right) => left.stoppedAt - right.stoppedAt)
          .map(toWireStop),
      ),
    );

    const enabled = settings.getSettings.pipe(
      Effect.map((current) => current.infinitusResumeOnLimit),
      // Unreadable settings never block a resume the user did not turn off.
      Effect.orElseSucceed(() => true),
    );

    const nowMillis = DateTime.now.pipe(Effect.map(DateTime.toEpochMillis));

    const shellOf = (threadId: ThreadId) =>
      projections.getThreadShell(threadId).pipe(
        Effect.catchCause((cause) =>
          Effect.logWarning("infinitus.resume-on-limit.shell-unreadable", {
            threadId,
            cause: Cause.pretty(cause),
          }).pipe(Effect.as(null)),
        ),
      );

    /** The proxied instance the thread runs on (#1088); unreadable settings
        name none. */
    const proxyFor = (shell: Pick<OrchestrationV2ThreadShell, "modelSelection">) =>
      settings.getSettings.pipe(
        Effect.map((current) =>
          proxyInstanceLabel(current.providerInstances, shell.modelSelection),
        ),
        Effect.orElseSucceed(() => null),
      );

    const onClaude = (instanceId: ProviderInstanceId) =>
      settings.getSettings.pipe(
        Effect.map((current) => runsOnClaude(current.providerInstances, instanceId)),
        // Unreadable settings keep a stop rather than drop one we cannot classify.
        Effect.orElseSucceed(() => true),
      );

    const remember = <K, V>(map: Map<K, V>, limit: number, key: K, value: V) => {
      map.delete(key);
      if (map.size >= limit) {
        const oldest = map.keys().next().value;
        if (oldest !== undefined) map.delete(oldest);
      }
      map.set(key, value);
    };

    const stopWatching = FiberHandle.clear(watch);
    const startWatching: Effect.Effect<void> = FiberHandle.run(
      watch,
      Stream.runForEach(infinitus.changes(), (snapshot) =>
        worker.enqueue({ source: "snapshot", snapshot }),
      ),
      { onlyIfMissing: true },
    );

    const forget = Effect.fn("InfinitusResumeOnLimit.forget")(function* (threadId: ThreadId) {
      wakes.delete(threadId);
      if (!stops.delete(threadId)) return;
      yield* publish;
      // A proxy's stop (#1088) waits for nothing here: it keeps no poll alive.
      if (![...stops.values()].some((stop) => stop.proxy === null)) yield* stopWatching;
    });

    /** The stop recorded, published and reported. A repeat of a known stop
        (the SDK re-announcing a parked turn as its reset moves, or a parked
        turn ending the way the CLI ends it) keeps its account and its start,
        takes the newer window, and is not reported again. */
    const record = Effect.fn("InfinitusResumeOnLimit.record")(function* (
      stop: LimitStop,
      options: { readonly report: boolean },
    ): Effect.fn.Return<void> {
      const known = stops.get(stop.threadId);
      const repeated = known !== undefined && known.runId === stop.runId;
      // A stop restored at boot names nobody; the first refusal on it may.
      const next: LimitStop = repeated
        ? {
            ...stop,
            account: known.account ?? stop.account,
            fleetKey: known.fleetKey ?? stop.fleetKey,
            stoppedAt: known.stoppedAt,
            resetsAt: stop.resetsAt ?? known.resetsAt,
            limitType: stop.limitType ?? known.limitType,
          }
        : stop;
      stops.set(next.threadId, next);
      yield* publish;
      yield* Effect.logInfo("infinitus.resume-on-limit.stopped", {
        threadId: next.threadId,
        runId: next.runId,
        kind: next.kind,
        summary: limitStopSummary(next),
        proxy: next.proxy !== null,
      });
      if (next.proxy !== null) return;
      if (
        (!repeated || known.account === null) &&
        options.report &&
        next.account !== null &&
        (yield* enabled)
      ) {
        // Quota reads lag refusals by minutes. Report the refusal directly
        // instead of waiting for the usage endpoint to confirm it.
        yield* swapd.reportLimit(
          next.account,
          next.resetsAt === null ? null : DateTime.formatIso(DateTime.makeUnsafe(next.resetsAt)),
        );
      }
      yield* startWatching;
    });

    const onRefusal = Effect.fn("InfinitusResumeOnLimit.onRefusal")(function* (
      refusal: ClaudeUsageLimitRefusal,
    ) {
      remember(refusals, REFUSALS_LIMIT, refusal.threadId, refusal);
      if (resumed.has(refusal.runId)) return;
      const shell = yield* shellOf(refusal.threadId);
      // A settled thread's parked turn can still refuse; nobody waits on it.
      if (shell === null || shell.archivedAt !== null || shell.settledOverride === "settled")
        return;
      const now = yield* nowMillis;
      const proxy = yield* proxyFor(shell);
      const base = {
        threadId: refusal.threadId,
        runId: refusal.runId,
        kind: "parked" as const,
        stoppedAt: now,
        resetsAt: refusal.resetsAt,
        limitType: refusal.rateLimitType,
      };
      if (proxy !== null) {
        return yield* record({ ...base, fleetKey: null, account: null, proxy }, { report: false });
      }
      const accounts = yield* withBackgroundAccounts(yield* infinitus.snapshot);
      const refused = refusedAccount(refusal, accounts);
      yield* record(
        {
          ...base,
          fleetKey: refused?.fleetKey ?? null,
          account: refused?.account ?? null,
          proxy: null,
        },
        { report: true },
      );
    });

    /** Whether the run is a provider continuation (`ProviderContinuationService`'s
        wake); an unreadable message counts as the user's. */
    const isProviderWake = (threadId: ThreadId, runId: RunId) =>
      projections.getRunMessage(threadId, runId).pipe(
        Effect.map(
          (message) => message?.createdBy === "agent" && message.creationSource === "provider",
        ),
        Effect.orElseSucceed(() => false),
      );

    // Runs for every run update on the live tail; avoid a per-event span.
    const onEvent = Effect.fnUntraced(function* (event: OrchestrationV2DomainEvent) {
      const threadId = event.threadId;
      if (threadId === undefined) return;
      switch (event.type) {
        case "thread.settled":
        case "thread.archived":
        case "thread.deleted":
          return yield* forget(threadId);
        case "run.updated": {
          const run = event.payload;
          const waiting = interrupted.get(run.id);
          if (
            waiting !== undefined &&
            (run.status === "interrupted" ||
              run.status === "failed" ||
              run.status === "completed" ||
              run.status === "cancelled")
          ) {
            yield* Deferred.succeed(waiting, undefined);
          }
          const known = stops.get(threadId);
          if (run.status === "failed") {
            if (resumed.has(run.id)) return;
            const shell = yield* shellOf(threadId);
            if (shell === null) return;
            const refusal = refusals.get(threadId) ?? null;
            const failed = (yield* onClaude(run.providerInstanceId))
              ? failedStopFromShell(shell, yield* nowMillis, refusal)
              : null;
            if (failed === null || failed.runId !== run.id) {
              // A run that failed for another reason moves the thread on:
              // the stop's own parked turn ended off the limit, or a later
              // run took the thread.
              if (known !== undefined) yield* forget(threadId);
              return;
            }
            if (
              known !== undefined &&
              (known.runId === run.id || wakes.get(threadId)?.runId === run.id)
            ) {
              // A parked turn ending the way the CLI ends it, or a wake failing on
              // the limit again: one stop, the window kept, nothing reported twice.
              // A failed wake becomes the stop's run, the one the orchestrator continues.
              wakes.delete(threadId);
              return yield* record({ ...known, ...failed, kind: "failed" }, { report: false });
            }
            const proxy = yield* proxyFor(shell);
            if (proxy !== null) {
              return yield* record(
                { ...failed, fleetKey: null, account: null, proxy },
                { report: false },
              );
            }
            const accounts = yield* withBackgroundAccounts(yield* infinitus.snapshot);
            const refused = refusedAccount(
              refusal !== null && refusal.runId === run.id
                ? refusal
                : { rateLimitType: null, resetsAt: failed.resetsAt },
              accounts,
            );
            return yield* record(
              {
                ...failed,
                fleetKey: refused?.fleetKey ?? null,
                account: refused?.account ?? null,
                proxy: null,
              },
              { report: true },
            );
          }
          if (known === undefined) return;
          if (known.runId !== run.id) {
            if (run.status === "queued") return;
            // The CLI delivering background work the limit also stopped: it
            // runs on the spent login and ends at once, masking the stop.
            if (
              wakes.get(threadId)?.runId === run.id ||
              (yield* isProviderWake(threadId, run.id))
            ) {
              wakes.set(threadId, {
                runId: run.id,
                ended:
                  run.status === "completed" ||
                  run.status === "interrupted" ||
                  run.status === "cancelled",
              });
              return;
            }
            // Another run on the thread: the user sent again, or the
            // continuation went. The stop is no longer ours.
            yield* forget(threadId);
            return;
          }
          // The stop's own run ended some other way: a parked turn that
          // completed did so on its own, or the user interrupted it.
          if (
            run.status === "completed" ||
            run.status === "interrupted" ||
            run.status === "cancelled"
          ) {
            yield* forget(threadId);
          }
          return;
        }
        default:
          return;
      }
    });

    /** The replace-then-send, beside the worker: the interrupted run's end
        arrives through the worker, so waiting for it there would wait on
        itself. Each command re-reads the thread first, so a settle, an
        archive or the user's own send since the stop stands (#1522). */
    const resume = Effect.fn("InfinitusResumeOnLimit.resume")(
      function* (stop: LimitStop, target: ResumeTarget, wake: RunId | undefined) {
        const resumedAt = yield* nowMillis;
        const stillOurs = (
          shell: OrchestrationV2ThreadShell | null,
          parkedRunActive: boolean,
        ): shell is OrchestrationV2ThreadShell =>
          shell !== null &&
          shell.archivedAt === null &&
          shell.settledOverride !== "settled" &&
          (shell.latestRunId === stop.runId ||
            (wake !== undefined && shell.latestRunId === wake)) &&
          (parkedRunActive ? shell.activeRunId === stop.runId : shell.activeRunId === null);
        if (stop.kind === "parked") {
          if (!stillOurs(yield* shellOf(stop.threadId), true)) {
            return yield* Effect.logInfo("infinitus.resume-on-limit.overtaken", {
              threadId: stop.threadId,
              runId: stop.runId,
            });
          }
          // The resumed turn always runs in a fresh CLI: the adapter closes the
          // query on interrupt, and a live process can keep spending the
          // account it started on for minutes after the swap.
          const ended = yield* Deferred.make<void>();
          interrupted.set(stop.runId, ended);
          yield* orchestrator
            .dispatch({
              type: "run.interrupt",
              commandId: CommandId.make(`limit-resume-interrupt:${stop.runId}:${resumedAt}`),
              threadId: stop.threadId,
              runId: stop.runId,
              reason: `Usage limit: resuming on ${target.account}`,
            })
            .pipe(
              Effect.andThen(Deferred.await(ended).pipe(Effect.timeoutOption(INTERRUPT_WAIT))),
              Effect.ensuring(Effect.sync(() => interrupted.delete(stop.runId))),
            );
        }
        const shell = yield* shellOf(stop.threadId);
        if (!stillOurs(shell, false)) {
          return yield* Effect.logInfo("infinitus.resume-on-limit.overtaken", {
            threadId: stop.threadId,
            runId: stop.runId,
          });
        }
        // A notification leaves a snooze standing, and a thread snoozed until the reset is back to work.
        if (shell.snoozedUntil != null) {
          yield* orchestrator.dispatch({
            type: "thread.unsnooze",
            commandId: CommandId.make(`limit-resume-unsnooze:${stop.runId}:${resumedAt}`),
            threadId: stop.threadId,
            reason: "user",
          });
        }
        yield* orchestrator.dispatch({
          type: "message.dispatch",
          commandId: CommandId.make(`limit-resume:${stop.runId}:${resumedAt}`),
          messageId: MessageId.make(`limit-resume:${stop.runId}:${resumedAt}`),
          threadId: stop.threadId,
          // The orchestrator only continues the latest executed run; a wake over it is not one.
          ...(shell.latestRunId === stop.runId ? { manualContinuationOfRunId: stop.runId } : {}),
          text: CONTINUATION_PROMPT,
          notification: {
            source: { kind: "system" },
            outcome: "updated",
            summary: `Resumed on ${target.account} after a usage limit`,
            detail: CONTINUATION_PROMPT,
          },
          attachments: [],
          dispatchMode: { type: "start_immediately" },
          createdBy: "agent",
          creationSource: "server",
        });
        yield* Effect.logInfo("infinitus.resume-on-limit.resumed", {
          threadId: stop.threadId,
          runId: stop.runId,
          account: target.account,
          from: target.from,
        });
      },
      (effect, stop) =>
        effect.pipe(
          Effect.catchCause((cause) =>
            Effect.logWarning("infinitus.resume-on-limit.failed", {
              threadId: stop.threadId,
              runId: stop.runId,
              cause: Cause.pretty(cause),
            }),
          ),
        ),
    );

    const onSnapshot = Effect.fn("InfinitusResumeOnLimit.onSnapshot")(function* (
      snapshot: InfinitusSnapshot,
    ) {
      if (![...stops.values()].some((stop) => stop.proxy === null)) return;
      const accounts = yield* withBackgroundAccounts(snapshot);
      const now = yield* nowMillis;
      // `forget` deletes the current entry mid-walk; Map iteration tolerates that.
      for (const stop of stops.values()) {
        const target = resumeTarget(stop, accounts, now);
        if (target === null) continue;
        // A running wake would read as the thread moving on; the next probe retries.
        const wake = wakes.get(stop.threadId);
        if (wake !== undefined && !wake.ended) continue;
        const last = lastResumeAt.get(stop.threadId);
        if (last !== undefined && now - last < RESUME_COOLDOWN_MS) continue;
        if (!(yield* enabled)) continue;
        // Claimed here, on the worker, so a refusal or a failure landing
        // while the resume runs cannot record the same run again.
        if (resumed.size >= RESUMED_LIMIT) {
          const oldest = resumed.values().next().value;
          if (oldest !== undefined) resumed.delete(oldest);
        }
        resumed.add(stop.runId);
        lastResumeAt.set(stop.threadId, now);
        yield* forget(stop.threadId);
        yield* FiberMap.run(resumes, stop.threadId)(resume(stop, target, wake?.runId));
      }
    });

    const restore = Effect.gen(function* () {
      const snapshot = yield* projections.getShellSnapshot();
      const now = yield* nowMillis;
      for (const shell of snapshot.threads) {
        const failed = failedStopFromShell(shell, now, null);
        // The shell carries the thread's instance; the failed run's own is not in the snapshot.
        if (failed === null || !(yield* onClaude(shell.providerInstanceId))) continue;
        const proxy = yield* proxyFor(shell);
        // The account the stop was on is not persisted; the next probe's
        // reading of the window decides, as it does for a stop with no name.
        stops.set(shell.id, { ...failed, fleetKey: null, account: null, proxy });
      }
      if (stops.size === 0) return;
      yield* publish;
      yield* Effect.logInfo("infinitus.resume-on-limit.restored", { count: stops.size });
      if ([...stops.values()].some((stop) => stop.proxy === null)) yield* startWatching;
    });

    const worker = yield* makeDrainableWorker((input: Input) =>
      (input.source === "restore"
        ? restore
        : input.source === "refusal"
          ? onRefusal(input.refusal)
          : input.source === "event"
            ? onEvent(input.event)
            : onSnapshot(input.snapshot)
      ).pipe(
        // One bad input must not end the worker for every later one.
        Effect.catchCause((cause) =>
          Effect.logWarning("infinitus.resume-on-limit.input-failed", {
            source: input.source,
            cause: Cause.pretty(cause),
          }),
        ),
      ),
    );

    yield* forkParked(
      Effect.andThen(
        worker.enqueue({ source: "restore" }),
        orchestrator.streamDomainEvents.pipe(
          // The live tail only (no replay from genesis); what can record or
          // cancel a stop, and nothing else, reaches the worker.
          Stream.runForEach((event) =>
            event.type === "run.updated" ||
            event.type === "thread.settled" ||
            event.type === "thread.archived" ||
            event.type === "thread.deleted"
              ? worker.enqueue({ source: "event", event })
              : Effect.void,
          ),
          Effect.catchCause((cause) =>
            Effect.logWarning("infinitus.resume-on-limit.stream-ended", {
              cause: Cause.pretty(cause),
            }),
          ),
        ),
      ),
    );
    yield* forkParked(
      Stream.runForEach(limitStops.refusals, (refusal) =>
        worker.enqueue({ source: "refusal", refusal }),
      ),
    );
  }),
);
