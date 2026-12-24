import { Persistence } from "@infinitus/client-runtime/platform";
import { createRuntimeCommand } from "@infinitus/client-runtime/state/runtime";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import * as Effect from "effect/Effect";

import { connectionAtomRuntime } from "../connection/runtime.ts";

/** Drops the cached shell, threads and server config of each environment through the cache store. */
export const clearEnvironmentCaches = createRuntimeCommand(connectionAtomRuntime, {
  label: "nitro:client-cache:clear",
  concurrency: { mode: "singleFlight", key: () => "clear" },
  execute: (environmentIds: ReadonlyArray<EnvironmentId>) =>
    Persistence.EnvironmentCacheStore.pipe(
      Effect.flatMap((store) =>
        Effect.forEach(environmentIds, (environmentId) => store.clear(environmentId), {
          discard: true,
        }),
      ),
    ),
});
