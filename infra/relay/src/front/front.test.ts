import { CloudflareEnvironment } from "@alchemy.run/cloudflare/CloudflareEnvironment";
import { describe, expect, it } from "@effect/vitest";
import * as Alchemy from "alchemy";
import { evalStack } from "alchemy/EvalStack";
import * as Output from "alchemy/Output";
import { inMemoryState } from "alchemy/State/InMemoryState";
import * as ConfigProvider from "effect/ConfigProvider";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Redacted from "effect/Redacted";
import * as Stream from "effect/Stream";

import * as RelayWorker from "../worker.ts";
import front, { type FrontEnv } from "./front.ts";
import type { QueueDecision } from "./protocol.ts";
import { decideBatch } from "./RelayEvents.ts";

const message = (id: string) => ({
  id,
  timestamp: DateTime.toDateUtc(DateTime.makeUnsafe(0)),
  body: { id },
  attempts: 1,
});

const deliver = (ids: ReadonlyArray<string>) => {
  const outcomes: Record<string, string> = {};
  const messages = ids.map((id) => ({
    ...message(id),
    ack: () => {
      outcomes[id] = "ack";
    },
    retry: (options?: { readonly delaySeconds?: number }) => {
      outcomes[id] = options === undefined ? "retry" : `retry after ${options.delaySeconds}s`;
    },
  }));
  return { outcomes, batch: { queue: "jobs", messages } as unknown as MessageBatch };
};

type Relay = Awaited<ReturnType<FrontEnv["RELAY"]["getByName"]>>;

const frontEnv = (relay: { readonly [Key in keyof Relay]?: (...args: any[]) => unknown }) => {
  const names: Array<string> = [];
  const env = {
    RELAY: {
      getByName: (name: string) => {
        names.push(name);
        return relay;
      },
    },
  } as unknown as FrontEnv;
  return { env, names };
};

describe("decideBatch", () => {
  const batch = { queue: "jobs", messages: ["a", "b", "c"].map(message) };

  it.effect("keeps the first decision and acknowledges the rest when the handler succeeds", () =>
    Effect.gen(function* () {
      const decisions = yield* decideBatch(batch, (stream) =>
        Stream.runForEach(stream, ({ id, ack, retry }) =>
          Effect.sync(() => {
            if (id === "a") retry({ delaySeconds: 120 });
            if (id === "b") retry();
            if (id !== "c") ack();
          }),
        ),
      );
      expect(decisions).toEqual([
        { action: "retry", delaySeconds: 120 },
        { action: "retry" },
        { action: "ack" },
      ]);
    }),
  );

  it.effect("retries what a failed handler left undecided and keeps what it acknowledged", () =>
    Effect.gen(function* () {
      const decisions = yield* decideBatch(batch, (stream) =>
        Stream.runForEach(Stream.take(stream, 1), ({ ack }) => Effect.sync(() => ack())).pipe(
          Effect.andThen(Effect.die(new Error("the database is gone"))),
        ),
      );
      expect(decisions).toEqual([{ action: "ack" }, { action: "retry" }, { action: "retry" }]);
    }),
  );
});

describe("front", () => {
  it("applies each message's decision, and retries one the object did not decide", async () => {
    const decisions: ReadonlyArray<QueueDecision> = [
      { action: "ack" },
      { action: "retry" },
      { action: "retry", delaySeconds: 120 },
    ];
    const received: Array<unknown> = [];
    const { env, names } = frontEnv({
      runQueueBatch: async (batch: unknown) => {
        // What crosses to the object must survive structured clone.
        received.push(structuredClone(batch));
        return decisions;
      },
    });
    const { batch, outcomes } = deliver(["a", "b", "c", "d"]);
    await front.queue(batch, env);

    expect(outcomes).toEqual({ a: "ack", b: "retry", c: "retry after 120s", d: "retry" });
    expect(received).toEqual([{ queue: "jobs", messages: ["a", "b", "c", "d"].map(message) }]);
    expect(names).toEqual(["queue jobs"]);
  });

  it("fails the cron run and the whole batch when the object fails", async () => {
    const down = async () => {
      throw new Error("Durable Object reset because its code was updated.");
    };
    const { env, names } = frontEnv({ runCron: down, runQueueBatch: down });
    const { batch, outcomes } = deliver(["a"]);

    await expect(
      front.scheduled({ cron: "* * * * *", scheduledTime: 0 } as ScheduledController, env),
    ).rejects.toThrow("reset");
    await expect(front.queue(batch, env)).rejects.toThrow("reset");
    expect(outcomes).toEqual({});
    expect(names).toEqual(["cron * * * * *", "queue jobs"]);
  });

  it("answers 503 when the object cannot be reached, and passes its responses through", async () => {
    const request = new Request("https://relay.example.test/v1/x?a=1", {
      method: "POST",
      body: "{}",
    });
    const answer = new Response("no", { status: 418 });
    const reached = frontEnv({
      fetch: async (seen: Request) => (seen === request ? answer : null),
    });
    expect(await front.fetch(request, reached.env)).toBe(answer);

    const unreachable = frontEnv({
      fetch: async () => {
        throw new Error("Durable Object is overloaded.");
      },
    });
    const response = await front.fetch(request, unreachable.env);
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("5");
  });
});

/** What a deploy would declare, evaluated without Cloudflare. */
const declared = Effect.fnUntraced(
  function* (_mode: string) {
    const account = Effect.succeed({
      type: "apiToken" as const,
      apiToken: Redacted.make("unused"),
      accountId: "account",
      source: { type: "env" as const },
    });
    const stack = Alchemy.Stack(
      "FrontTest",
      { providers: Layer.succeed(CloudflareEnvironment, account), state: inMemoryState() },
      Effect.as(RelayWorker.Api, {}).pipe(Effect.provide(RelayWorker.layer)),
    );
    const read = Effect.fnUntraced(function* ({ bindings, resources }: any) {
      const data = (worker: string): Array<any> =>
        (bindings[worker] ?? []).map((binding: any) => binding.data);
      const crons = (worker: string) => data(worker).flatMap((entry) => entry.crons ?? []);
      const consumers: Record<string, unknown> = {};
      for (const [name, { Type, Props }] of Object.entries<any>(resources)) {
        if (Type !== "Cloudflare.Queues.Consumer") continue;
        const { batchSize, maxConcurrency } = Props.settings;
        consumers[name] = [
          yield* Output.evaluate(Props.scriptName, {
            Api: { workerName: "api" },
            RelayFront: { workerName: "front" },
          }),
          batchSize,
          maxConcurrency,
        ];
      }
      return {
        consumers,
        crons: { api: crons("Api"), front: crons("RelayFront") },
        objects: data("Api").flatMap((entry) =>
          (entry.bindings ?? [])
            .filter(({ type }: any) => type === "durable_object_namespace")
            .map(({ className }: any) => className),
        ),
        domain: resources.Api.Props.domain,
        routes: (resources.RelayFront?.Props.routes ?? []).map(({ pattern }: any) => pattern),
      };
    });
    // oxlint-disable-next-line effecttsgo/unsafe-effect-type-assertion -- evalStack provides these itself; its type lists what a real provider would add.
    return yield* evalStack(stack as any, read, { stage: "prod" }) as Effect.Effect<unknown>;
  },
  (effect, mode) =>
    Effect.provideService(
      effect,
      ConfigProvider.ConfigProvider,
      ConfigProvider.fromEnv({
        env: {
          RELAY_FRONT_MODE: mode,
          RELAY_API_ZONE_NAME: "example.test",
          RELAY_TUNNEL_ZONE_NAME: "tunnels.example.test",
          RELAY_ACCOUNT_EMAIL_ENABLED: "false",
          APNS_ENABLED: "false",
          CLERK_SECRET_KEY: "sk_test_x",
          CLERK_PUBLISHABLE_KEY: "pk_test_x",
          CLERK_JWT_AUDIENCE: "x",
        },
      }),
    ),
);

describe("RELAY_FRONT_MODE", () => {
  // Cloudflare refuses a second consumer on a queue, and an object class that disappears takes its
  // stored webhooks with it: a cutover must keep both names.
  it.effect("live moves the crons, re-points the same three consumers and adds the route", () =>
    Effect.gen(function* () {
      const crons = ["* * * * *", "*/5 * * * *"];
      const off = {
        consumers: {
          "Api/RelayApnsDeliveryQueueConsumer": ["api", 10, undefined],
          "Api/RelayFcmDeliveryQueueConsumer": ["api", 100, undefined],
          "Api/RelayTunnelReleaseQueueConsumer": ["api", 20, 3],
        },
        crons: { api: crons, front: [] },
        objects: ["HookInboxObject", "RelayObject"],
        domain: "relay.example.test",
        routes: [],
      };
      expect(yield* declared("off")).toEqual(off);
      expect(yield* declared("standby")).toEqual(off);
      expect(yield* declared("live")).toEqual({
        ...off,
        // Batches that run at once in an object share 50 outbound calls on Workers Free.
        consumers: {
          "Api/RelayApnsDeliveryQueueConsumer": ["front", 10, 4],
          "Api/RelayFcmDeliveryQueueConsumer": ["front", 40, 1],
          "Api/RelayTunnelReleaseQueueConsumer": ["front", 4, 3],
        },
        crons: { api: [], front: crons },
        routes: ["relay.example.test/*"],
      });
    }),
  );
});
