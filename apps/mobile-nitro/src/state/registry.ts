import { groupUpdatesIn } from "@infinitus/client-runtime/state/grouped-updates";
import * as AtomRegistry from "effect/reactivity/AtomRegistry";

export const appAtomRegistry = AtomRegistry.make();
groupUpdatesIn(appAtomRegistry);
