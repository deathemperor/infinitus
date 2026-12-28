import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import { assert, it } from "@effect/vitest";
import {
  CommandId,
  EventId,
  MessageId,
  ProjectId,
  ProviderTurnId,
  ThreadId,
} from "@infinitus/contracts/baseSchemas";
import { ProviderDriverKind, ProviderInstanceId } from "@infinitus/contracts/providerInstance";
import type { OrchestrationV2ProviderCapabilities } from "@infinitus/contracts/orchestrationV2";
import type { ProviderAdapter } from "@infinitus/provider-core/server/ProviderAdapter";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

import * as SqlitePersistence from "../persistence/Sqlite.ts";
import { ClaudeProviderCapabilities } from "./Adapters/ClaudeAdapterSupport.ts";
import { CodexProviderCapabilities } from "./Adapters/CodexAdapterSupport.ts";
import { DispatchModeLimit } from "./DispatchModeLimit.ts";
import * as EventSink from "./EventSink.ts";
import * as Orchestrator from "./Orchestrator.ts";
import * as ProjectionStore from "./ProjectionStore.ts";
import * as ProviderAdapterRegistry from "./ProviderAdapterRegistry.ts";
import * as ProviderReplayHarness from "../../testkit/ProviderReplayHarness.ts";

const claude = { instanceId: ProviderInstanceId.make("claude"), model: "claude-sonnet-4-6" };
const codex = { instanceId: ProviderInstanceId.make("codex"), model: "gpt-5.4" };
const adapter = (
  instanceId: ProviderInstanceId,
  driver: string,
  capabilities: OrchestrationV2ProviderCapabilities,
) =>
  ({
    instanceId,
    driver: ProviderDriverKind.make(driver),
    getCapabilities: () => Effect.succeed(capabilities),
    planSelectionTransition: () => Effect.succeed({ type: "apply_on_next_turn" as const }),
    openSession: () => Effect.die("Runs here never reach a provider"),
  }) as ProviderAdapter["Service"];
const layerDatabase = SqlitePersistence.layerMemory;
// No effect worker: a run stays where the test puts it, and Stop's interrupt is never delivered.
const layerTest = Layer.mergeAll(
  layerDatabase,
  ProjectionStore.layer.pipe(Layer.provide(NodeCrypto.layerDigest), Layer.provide(layerDatabase)),
  ProviderReplayHarness.layerWithRegistry(
    { name: "steering-completion-infinitus" },
    ProviderAdapterRegistry.layerFromAdapters([
      adapter(claude.instanceId, "claudeAgent", ClaudeProviderCapabilities),
      adapter(codex.instanceId, "codex", CodexProviderCapabilities),
    ]),
    { databaseLayer: layerDatabase, runEffectWorker: false },
  ),
);

const projectionOf = (threadId: ThreadId) =>
  Effect.gen(function* () {
    const orchestrator = yield* Orchestrator.OrchestratorV2;
    return yield* orchestrator.getThreadProjection(threadId);
  });

/** A thread whose first run is inside a running provider turn. */
const runningTurn = (key: string) =>
  Effect.gen(function* () {
    const orchestrator = yield* Orchestrator.OrchestratorV2;
    const threadId = ThreadId.make(`thread:${key}`);
    yield* orchestrator.dispatch({
      type: "thread.create",
      commandId: CommandId.make(`${key}:create`),
      threadId,
      projectId: ProjectId.make(`project:${key}`),
      title: key,
      modelSelection: claude,
      runtimeMode: "full-access",
      interactionMode: "default",
      branch: null,
      worktreePath: null,
      createdBy: "user",
      creationSource: "web",
    });
    yield* orchestrator.dispatch({
      type: "message.dispatch",
      commandId: CommandId.make(`${key}:first`),
      threadId,
      messageId: MessageId.make(`message:${key}:first`),
      text: "first",
      attachments: [],
      dispatchMode: { type: "start_immediately" },
      createdBy: "user",
      creationSource: "web",
    });
    const starting = (yield* projectionOf(threadId)).runs[0]!;
    const now = yield* DateTime.now;
    yield* (yield* EventSink.EventSinkV2).write({
      events: [
        {
          id: EventId.make(`${key}:run-running`),
          type: "run.updated",
          threadId,
          occurredAt: now,
          payload: { ...starting, status: "running" },
        },
        {
          id: EventId.make(`${key}:turn-running`),
          type: "provider-turn.updated",
          threadId,
          occurredAt: now,
          payload: {
            id: ProviderTurnId.make(`provider-turn:${key}`),
            providerThreadId: starting.providerThreadId!,
            nodeId: starting.rootNodeId!,
            runAttemptId: starting.activeAttemptId,
            nativeTurnRef: null,
            ordinal: 1,
            status: "running",
            startedAt: now,
            completedAt: null,
          },
        },
      ],
    });
    return { threadId, runId: starting.id };
  });

const steer = (threadId: ThreadId, key: string, modelSelection = claude) =>
  ({
    type: "message.dispatch",
    commandId: CommandId.make(`${key}:steer`),
    threadId,
    messageId: MessageId.make(`message:${key}:steer`),
    text: "follow up",
    attachments: [],
    modelSelection,
    dispatchMode: { type: "start_immediately" },
    deliveryIntent: "steer",
    createdBy: "agent",
    creationSource: "mcp",
  }) as const;

const runOf = (threadId: ThreadId, messageId: MessageId) =>
  Effect.map(projectionOf(threadId), (projection) =>
    projection.runs.find((run) => run.userMessageId === messageId),
  );

it.layer(layerTest)("fork steer parking (#1318)", (it) => {
  it.effect(
    "a caller limited below the turn's modes keeps upstream's path; an unlimited one parks its steer",
    () =>
      Effect.gen(function* () {
        const orchestrator = yield* Orchestrator.OrchestratorV2;
        const { threadId } = yield* runningTurn("steer-limit");
        // The thread is lowered, but its running turn keeps the full access it started with.
        yield* orchestrator.dispatch({
          type: "thread.runtime-mode.set",
          commandId: CommandId.make("steer-limit:lower"),
          threadId,
          runtimeMode: "approval-required",
        });
        const command = steer(threadId, "steer-limit");
        // The boundary promotion delivers without the caller's limit, so a limited steer never
        // parks: it takes upstream's immediate path, which fails here for want of a session.
        yield* orchestrator.dispatch(command).pipe(
          Effect.provideService(DispatchModeLimit, {
            runtimeMode: "approval-required",
            interactionMode: "default",
          }),
          Effect.flip,
        );
        assert.isUndefined(yield* runOf(threadId, command.messageId));

        yield* orchestrator.dispatch({
          ...command,
          commandId: CommandId.make("steer-limit:steer:unlimited"),
        });
        const parked = yield* runOf(threadId, command.messageId);
        assert.equal(parked?.status, "queued");
        assert.equal(parked?.sendAt, "tool_boundary");
      }),
  );

  // Upstream refuses a steer that Stop already reached (#32891); here it waits behind the turn.
  it.effect("queues a provider switch steered into a turn that Stop reached", () =>
    Effect.gen(function* () {
      const orchestrator = yield* Orchestrator.OrchestratorV2;
      const { threadId, runId } = yield* runningTurn("steer-after-stop");
      yield* orchestrator.dispatch({
        type: "run.interrupt",
        commandId: CommandId.make("steer-after-stop:stop"),
        threadId,
        runId,
      });
      yield* orchestrator.dispatch(steer(threadId, "steer-after-stop", codex));
      assert.deepEqual(
        (yield* projectionOf(threadId)).runs.map((run) => [
          run.providerInstanceId,
          run.status,
          run.sendAt,
        ]),
        [
          [claude.instanceId, "running", undefined],
          [codex.instanceId, "queued", "tool_boundary"],
        ],
      );
    }),
  );
});
