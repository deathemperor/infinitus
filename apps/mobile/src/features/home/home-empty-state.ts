import * as Workspace from "@infinitus/client-runtime/state/workspace";

import { m } from "../../i18n/messages";
import type { WorkspaceState } from "../../state/workspaceModel";

export type { HomeEmptyState } from "@infinitus/client-runtime/state/workspace";

export function deriveHomeEmptyState(
  catalogState: WorkspaceState,
  projectCount: number,
  resolve = m,
) {
  return Workspace.deriveHomeEmptyState(catalogState, projectCount, resolve);
}
