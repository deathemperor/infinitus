import * as Workspace from "@infinitus/client-runtime/state/workspace";

import { m } from "../../i18n/messages";
import type { WorkspaceState } from "../../state/workspaceModel";

export type { WorkspaceConnectionStatusPresentation } from "@infinitus/client-runtime/state/workspace";

<<<<<<< HEAD
/**
 * The label and the icon say the same thing: while a retry is in flight the
 * label reads "Reconnecting", so the spinner stays even after the last attempt
 * recorded a failure. The wifi-slash icon is kept for labels that say we
 * cannot connect.
 */
export function workspaceConnectionStatusPresentation(state: WorkspaceState, resolve = m) {
  const presentation = Workspace.workspaceConnectionStatusPresentation(state, resolve);
  if (
    presentation === null ||
    state.networkStatus === "offline" ||
    state.connectingEnvironments.length === 0
  ) {
    return presentation;
  }
  return { ...presentation, showsProgress: true };
=======
export function workspaceConnectionStatusPresentation(
  state: WorkspaceState,
  resolve = m,
  syncingRows = false,
) {
  return Workspace.workspaceConnectionStatusPresentation(state, resolve, syncingRows);
>>>>>>> upstream-sync-c3f945a901-upstream-renamed
}
