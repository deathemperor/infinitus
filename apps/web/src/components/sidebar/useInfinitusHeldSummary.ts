import { useAtomValue } from "@effect/atom-react";
import { heldEntryFor } from "@infinitus/client-runtime/state/infinitusThreadHold";
import type { EnvironmentId, ThreadId } from "@infinitus/contracts/baseSchemas";

import { infinitusEnvironment } from "../../state/infinitus";
import { useEnvironmentQuery } from "../../state/query";
import { serverEnvironment } from "../../state/server";

/**
 * Whether the server holds this thread's turn start for headroom (#616, #741), paused its turn for
 * it (#743), or parked it on a usage limit (#270 I): the row's kind and line, or null. Rows on one
 * environment share one `subscribeInfinitusHolds` stream through the atom family; the capability
 * reads through a selector so a row wakes only when it flips.
 */
export function useInfinitusHeldSummary(
  environmentId: EnvironmentId,
  threadId: ThreadId,
): ReturnType<typeof heldEntryFor> {
  const supported = useAtomValue(
    serverEnvironment.configValueAtom(environmentId),
    (config) => config?.environment.capabilities.infinitus === true,
  );
  const holds = useEnvironmentQuery(
    supported ? infinitusEnvironment.holds({ environmentId, input: {} }) : null,
  );
  return heldEntryFor(holds.data, threadId);
}
