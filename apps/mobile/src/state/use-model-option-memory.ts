import {
  rememberModelOptions as rememberInMemory,
  withRememberedModelOptions as withOptionsFromMemory,
} from "@infinitus/client-runtime/model-option-memory";
import type { ModelSelection } from "@infinitus/contracts/modelSelection";

import { appAtomRegistry } from "./atom-registry";
import { modelOptionMemoryAtom, schedulePersistComposerState } from "./use-composer-drafts";

export function rememberModelOptions(selection: ModelSelection): void {
  const current = appAtomRegistry.get(modelOptionMemoryAtom);
  const next = rememberInMemory(current, selection);
  if (next !== current) {
    appAtomRegistry.set(modelOptionMemoryAtom, next);
    schedulePersistComposerState();
  }
}

export function withRememberedModelOptions<T extends ModelSelection>(selection: T): T {
  return withOptionsFromMemory(appAtomRegistry.get(modelOptionMemoryAtom), selection);
}
