import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import type { HttpEffect } from "alchemy/Http";
import * as Namespace from "alchemy/Namespace";
import type { FunctionContext } from "alchemy/Runtime/Function";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Function from "effect/Function";
import * as Layer from "effect/Layer";
import * as Stream from "effect/Stream";

import { relayFrontModeConfig } from "../Config.ts";
import { RELAY_FRONT_OBSERVABILITY } from "../deploymentConfig.ts";
import { RelayApiZone, RelayDeploymentConfig } from "../zone.ts";
import { applyDecisions, type QueuedBatch, type QueueDecision } from "./protocol.ts";

// The bridge provides a handler's requirements when an event arrives, as it does for Alchemy's own.
type CronHandler = (controller: ScheduledController) => Effect.Effect<void>;
type QueueHandler = (
  stream: Stream.Stream<Cloudflare.Queues.Message<unknown>>,
) => Effect.Effect<void>;

/**
 * Infinitus: the relay behind the front Worker (`front.ts`). Hosted by the `Api` script, so
 * `HookInboxObject` and its stored webhooks stay where they are.
 */
export class RelayObject extends Cloudflare.DurableObject<
  RelayObject,
  {
    readonly fetch: HttpEffect;
    readonly runCron: (
      cron: string,
      scheduledTime: number,
    ) => Effect.Effect<void, never, Alchemy.RuntimeContext>;
    readonly runQueueBatch: (
      batch: QueuedBatch,
    ) => Effect.Effect<ReadonlyArray<QueueDecision>, never, Alchemy.RuntimeContext>;
  }
>()("RelayObject") {}

/**
 * Runs `handler` over a batch and returns what to do with each message. As on Cloudflare's own
 * messages the first decision wins; an undecided one follows the handler's success or failure.
 */
export const decideBatch = Effect.fnUntraced(function* (batch: QueuedBatch, handler: QueueHandler) {
  const decisions: Array<QueueDecision | undefined> = batch.messages.map(() => undefined);
  const succeeded = yield* handler(
    Stream.fromIterable(
      batch.messages.map((message, index) => ({
        ...message,
        ack: () => {
          decisions[index] ??= { action: "ack" };
        },
        retry: (options?: QueueRetryOptions) => {
          decisions[index] ??= {
            action: "retry",
            ...(options?.delaySeconds === undefined ? {} : { delaySeconds: options.delaySeconds }),
          };
        },
      })),
    ),
  ).pipe(
    Effect.as(true),
    Effect.catchCause((cause) =>
      Effect.logError(`Relay handler failed on queue "${batch.queue}"`, cause).pipe(
        Effect.as(false),
      ),
    ),
  );
  return decisions.map(
    (decision): QueueDecision => decision ?? { action: succeeded ? "ack" : "retry" },
  );
});

export class RelayEvents extends Context.Service<
  RelayEvents,
  {
    /** Answers crons and queue batches in the `Api` Worker, and everything in `RelayObject`. */
    readonly serve: <Req>(
      fetch: Effect.Effect<HttpEffect<Req>>,
    ) => Effect.Effect<void, never, Cloudflare.Worker>;
  }
>()("infinitus-relay/front/RelayEvents") {}

/**
 * In its object a queue's running batches share the 50 outbound calls Workers Free allows. A push
 * takes one call, and a tunnel release two, or three when it fails.
 */
const OBJECT_BATCHES: Record<
  string,
  Pick<Cloudflare.Queues.MessagesProps, "batchSize" | "maxConcurrency">
> = {
  RelayApnsDeliveryQueue: { batchSize: 10, maxConcurrency: 4 },
  RelayFcmDeliveryQueue: { batchSize: 40, maxConcurrency: 1 },
  RelayTunnelReleaseQueue: { batchSize: 4, maxConcurrency: 3 },
};

/** The Worker that Cloudflare sends crons and queue batches to. Deploy time only. */
const declareEntryWorker = Effect.gen(function* () {
  const api = yield* Cloudflare.Worker;
  const mode = yield* relayFrontModeConfig;
  if (mode === "off") return api;
  const { relayPublicDomain } = yield* RelayDeploymentConfig;
  const { zoneId } = yield* RelayApiZone;
  const front = yield* Cloudflare.Worker("RelayFront", {
    main: `${import.meta.dirname}/front.ts`,
    compatibility: { date: "2026-05-22" },
    env: { RELAY: Cloudflare.DurableObject("RelayObject", { scriptName: api.workerName }) },
    // A route runs ahead of the custom domain on the same hostname, which stays on `Api`: traffic
    // moves both ways without the DNS record ever being deleted.
    routes: mode === "live" ? [{ pattern: `${relayPublicDomain}/*`, zoneId }] : [],
    crons: [],
    workersDev: mode === "standby",
    observability: RELAY_FRONT_OBSERVABILITY,
  });
  return mode === "live" ? front : api;
}).pipe(Effect.orDie);

/**
 * Alchemy's cron and queue event sources, except that the entry Worker need not be the one that
 * holds the handlers. `Api` keeps answering both in every mode: during a cutover Cloudflare can
 * still send it a batch, and a Worker that ignores a batch acknowledges it.
 */
export const layer = Layer.effectContext(
  Effect.gen(function* () {
    const api = yield* Cloudflare.Worker;
    const entry = globalThis.__ALCHEMY_RUNTIME__ ? undefined : yield* declareEntryWorker;
    const crons = new Map<string, CronHandler>();
    const queues: Array<{ readonly name: Effect.Effect<string>; readonly handler: QueueHandler }> =
      [];

    const cron: Cloudflare.Workers.CronEventSourceService = Effect.fnUntraced(
      function* (expression, handler) {
        if (entry !== undefined) {
          yield* Namespace.push(
            api.LogicalId,
            entry.bind(`Cron(${expression})`, { crons: [expression] }),
          );
        }
        crons.set(expression, Function.flow(handler as CronHandler, Effect.orDie));
      },
    );

    const queue = Effect.fnUntraced(function* (
      source: Cloudflare.Queues.Queue,
      { deadLetterQueue, ...props }: Cloudflare.Queues.MessagesProps,
      handler: unknown,
    ) {
      if (entry !== undefined) {
        // The same name in every mode, so a cutover re-points the consumer. A second one would
        // be refused: a queue has one Worker consumer.
        yield* Namespace.push(
          api.LogicalId,
          Cloudflare.Queues.Consumer(`${source.LogicalId}Consumer`, {
            queueId: source.queueId,
            scriptName: entry.workerName,
            settings: Cloudflare.Queues.toConsumerSettings(
              entry === api ? props : { ...props, ...OBJECT_BATCHES[source.LogicalId] },
            ) as Cloudflare.Queues.ConsumerSettings,
            ...(deadLetterQueue === undefined
              ? {}
              : {
                  deadLetterQueue:
                    typeof deadLetterQueue === "string"
                      ? deadLetterQueue
                      : deadLetterQueue.queueName,
                }),
          }),
        );
      }
      queues.push({
        name: yield* source.queueName,
        handler: Function.flow(handler as QueueHandler, Effect.orDie),
      });
    }) as Cloudflare.Queues.EventSourceService;

    const runCron = Effect.fnUntraced(function* (expression: string, scheduledTime: number) {
      const handler = crons.get(expression);
      if (handler === undefined) return yield* Effect.die(`No relay cron "${expression}"`);
      yield* handler({ cron: expression, scheduledTime, noRetry: () => {} });
    });

    const runQueueBatch = Effect.fnUntraced(function* (batch: QueuedBatch) {
      for (const { name, handler } of queues) {
        if ((yield* name) === batch.queue) return yield* decideBatch(batch, handler);
      }
      return yield* Effect.die(`No relay consumer for queue "${batch.queue}"`);
    });

    const serve = Effect.fnUntraced(function* <Req>(fetch: Effect.Effect<HttpEffect<Req>>) {
      yield* (api as unknown as FunctionContext).listen((event) => {
        if (!Cloudflare.Workers.isWorkerEvent(event)) return;
        if (event.type === "scheduled") {
          const { cron, scheduledTime } = event.input as ScheduledController;
          return runCron(cron, scheduledTime);
        }
        if (event.type === "queue") {
          const batch = event.input as MessageBatch;
          return Effect.map(runQueueBatch(batch), (decisions) =>
            applyDecisions(batch.messages, decisions),
          );
        }
      });
      yield* RelayObject.pipe(
        Effect.provide(
          RelayObject.make(
            Effect.succeed(
              Effect.succeed({
                fetch: Effect.flatten(fetch as Effect.Effect<HttpEffect>),
                runCron,
                runQueueBatch,
              }),
            ),
          ),
        ),
      );
    });

    return Context.make(RelayEvents, { serve }).pipe(
      Context.add(Cloudflare.Workers.CronEventSource, cron),
      Context.add(Cloudflare.Queues.EventSource, queue),
    );
  }),
);
