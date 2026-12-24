import { describe, expect, it } from "@effect/vitest";
import * as Context from "effect/Context";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Option from "effect/Option";
import * as Tracer from "effect/Tracer";

import { perIsolate } from "./perIsolate.ts";

class Setting extends Context.Service<Setting, string>()(
  "infinitus-relay/perIsolate.test/Setting",
) {}

describe("perIsolate", () => {
  it.effect("keeps one value, built with the init context and no event's span or scope", () =>
    Effect.gen(function* () {
      const closed: Array<string> = [];
      const builds: Array<{ setting: string; parentSpan: boolean }> = [];
      const get = yield* perIsolate(
        Effect.gen(function* () {
          yield* Effect.addFinalizer(() => Effect.sync(() => closed.push("build")));
          builds.push({
            setting: yield* Setting,
            parentSpan: Option.isSome(yield* Effect.serviceOption(Tracer.ParentSpan)),
          });
          return { build: builds.length };
        }),
      ).pipe(Effect.provideService(Setting, "init"));

      const event = get.pipe(
        Effect.withSpan("event"),
        Effect.provideService(Setting, "event"),
        Effect.scoped,
      );
      const first = yield* event;
      const second = yield* event;

      expect(second).toBe(first);
      expect(builds).toEqual([{ setting: "init", parentSpan: false }]);
      expect(closed).toEqual([]);
    }),
  );

  it.effect("lets an event finish while another event's first build is still running", () =>
    Effect.gen(function* () {
      const firstStarted = yield* Deferred.make<void>();
      const releaseFirst = yield* Deferred.make<void>();
      let builds = 0;
      const get = yield* perIsolate(
        Effect.suspend(() => {
          builds += 1;
          return builds === 1
            ? Deferred.succeed(firstStarted, undefined).pipe(
                Effect.andThen(Deferred.await(releaseFirst)),
                Effect.as("first"),
              )
            : Effect.succeed("second");
        }),
      );

      const first = yield* Effect.forkChild(get);
      yield* Deferred.await(firstStarted);
      expect(yield* get).toBe("second");
      yield* Deferred.succeed(releaseFirst, undefined);
      expect(yield* Fiber.join(first)).toBe("first");
      yield* get;
      expect(builds).toBe(2);
    }),
  );

  it.effect("builds again after a failed build", () =>
    Effect.gen(function* () {
      let builds = 0;
      const get = yield* perIsolate(
        Effect.suspend(() => {
          builds += 1;
          return builds === 1 ? Effect.fail("no secret yet") : Effect.succeed("built");
        }),
      );

      expect(yield* Effect.flip(get)).toBe("no secret yet");
      expect(yield* get).toBe("built");
    }),
  );
});
