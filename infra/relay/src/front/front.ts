import { applyDecisions, type RelayObjectCalls } from "./protocol.ts";

// Infinitus: Workers Free stops a Worker after 10 ms of CPU, which the relay needs several times
// over, but gives a Durable Object 30 s. So this Worker only forwards: it stays plain JavaScript,
// and importing Effect, Alchemy or relay code here would put the relay's cold start back in front.

export interface FrontEnv {
  readonly RELAY: {
    readonly getByName: (
      name: string,
      options: { readonly locationHint: DurableObjectLocationHint },
    ) => RelayObjectCalls & { readonly fetch: (request: Request) => Promise<Response> };
  };
}

// Next to the database (`db.ts`). Cloudflare honours the hint only when an object is first created.
const LOCATION = { locationHint: "apac-se" } as const;

export default {
  async fetch(request: Request, env: FrontEnv): Promise<Response> {
    try {
      return await env.RELAY.getByName("http", LOCATION).fetch(request);
    } catch (error) {
      // oxlint-disable-next-line effecttsgo/global-console -- this Worker must not load Effect.
      console.error("The relay object did not answer", error);
      return Response.json(
        { error: "relay_unavailable" },
        { status: 503, headers: { "retry-after": "5" } },
      );
    }
  },

  // An object's events share one allowance of outbound calls, 50 on Workers Free, that refills when
  // an event arrives. Each kind of background work has its own object so it cannot spend a request's.
  async scheduled(controller: ScheduledController, env: FrontEnv): Promise<void> {
    await env.RELAY.getByName(`cron ${controller.cron}`, LOCATION).runCron(
      controller.cron,
      controller.scheduledTime,
    );
  },

  async queue(batch: MessageBatch, env: FrontEnv): Promise<void> {
    const decisions = await env.RELAY.getByName(`queue ${batch.queue}`, LOCATION).runQueueBatch({
      queue: batch.queue,
      messages: batch.messages.map(({ id, timestamp, body, attempts }) => ({
        id,
        timestamp,
        body,
        attempts,
      })),
    });
    applyDecisions(batch.messages, decisions);
  },
};
