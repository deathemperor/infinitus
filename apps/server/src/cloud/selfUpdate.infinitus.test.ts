import { expect, it } from "@effect/vitest";
import { RunId, ThreadId } from "@infinitus/contracts/baseSchemas";
import type { ServerSelfUpdateInput } from "@infinitus/contracts/server";
import * as Effect from "effect/Effect";

import * as ServerSelfUpdate from "./selfUpdate.ts";

// #829: staging downloads the runtime and restarts nothing, so it must not wait for the turns.
it.effect("stages an update while a thread runs, but still refuses to install it", () =>
  Effect.gen(function* () {
    const requests: ServerSelfUpdateInput[] = [];
    const running = [{ threadId: ThreadId.make("thread-running"), turnId: RunId.make("run-1") }];
    const selfUpdate = ServerSelfUpdate.withUpdateIdleGate({
      mode: "web",
      selfUpdate: {
        update: (input) =>
          Effect.sync(() => {
            requests.push(input);
            return { targetVersion: input.targetVersion, method: "boot-service" as const };
          }),
        commitDesktopUpdate: () => Effect.never,
      },
      runningTurns: Effect.succeed(running),
    });

    yield* selfUpdate.update({ targetVersion: "1.1.0", stageOnly: true });
    const refused = yield* selfUpdate.update({ targetVersion: "1.1.0" }).pipe(Effect.flip);

    expect(refused.runningTurns).toEqual(running);
    expect(requests).toEqual([{ targetVersion: "1.1.0", stageOnly: true }]);
  }),
);
