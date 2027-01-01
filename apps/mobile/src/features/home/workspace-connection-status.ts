import * as Workspace from "@infinitus/client-runtime/state/workspace";

import { mSource } from "gt-react-native";
import type { WorkspaceState } from "../../state/workspaceModel";

export type { WorkspaceConnectionStatusPresentation } from "@infinitus/client-runtime/state/workspace";

/**
 * The label and the icon say the same thing: while a retry is in flight the
 * label reads "Reconnecting", so the spinner stays even after the last attempt
 * recorded a failure. The wifi-slash icon is kept for labels that say we
 * cannot connect.
 */
export function workspaceConnectionStatusPresentation(
  state: WorkspaceState,
  resolve = mSource,
  syncingRows = false,
  quietSync = false,
) {
<<<<<<< HEAD
  const presentation = Workspace.workspaceConnectionStatusPresentation(state, resolve, syncingRows);
  if (
    presentation === null ||
    presentation.syncing ||
    state.networkStatus === "offline" ||
    state.connectingEnvironments.length === 0
  ) {
    return presentation;
  }
  return { ...presentation, showsProgress: true };
=======
  return Workspace.workspaceConnectionStatusPresentation(state, resolve, syncingRows, quietSync);
>>>>>>> upstream-sync-244a0d6df1-upstream-renamed
}
