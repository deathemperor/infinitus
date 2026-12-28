import type { ResolvedKeybindingsConfig } from "@infinitus/contracts/keybindings";
import type { ScopedThreadRef } from "@infinitus/contracts/environment";
import { scopeThreadRef, scopedThreadKey } from "@infinitus/client-runtime/environment";
import { limitStopKey } from "@infinitus/client-runtime/state/infinitusLimitStops";
import { hasUnseenCompletion } from "@infinitus/client-runtime/state/thread-status";
import { useAtomValue } from "@effect/atom-react";
import { useEffect } from "react";

import { isCommandPaletteOpen } from "../../commandPaletteBus";
import { resolveShortcutCommand } from "../../keybindings";
import { useStableCallback } from "../../hooks/useStableCallback";
import { isModelPickerOpen } from "../../modelPickerVisibility";
import { infinitusLimitStopsAtom } from "../../state/infinitus";
import type { SidebarThreadSummary } from "../../types";
import { useUiStateStore } from "../../uiStateStore";
import {
  resolveSidebarThreadStatus,
  resolveThreadLastVisitedAt,
  threadShortcutContext,
} from "../Sidebar.logic";
import { onNextAttentionThreadRequest } from "./nextAttentionBus";
import { resolveAttentionRank, resolveNextAttentionThreadId } from "./sidebarNeedsAttention.logic";

/**
 * Fork (#270 C): the `thread.nextAttention` key and the palette's "Jump to next waiting thread"
 * action. Both rank the rendered list at press time (approval, input, limit, failure, unseen
 * completion; ties in sidebar order after the current thread) and navigate to the winner; nothing
 * waiting is a no-op. Mounted once by the sidebar, which hands over what only it holds.
 */
export function useNextAttentionKey(input: {
  readonly orderedThreads: ReadonlyArray<SidebarThreadSummary>;
  readonly routeThreadKey: string | null;
  readonly routeThreadRef: ScopedThreadRef | null;
  readonly keybindings: ResolvedKeybindingsConfig;
  readonly navigateToThread: (threadRef: ScopedThreadRef) => void;
}): void {
  const { keybindings, navigateToThread, orderedThreads, routeThreadKey, routeThreadRef } = input;
  const limitStops = useAtomValue(infinitusLimitStopsAtom);
  // One identity for the keydown listener and the bus subscription; a press
  // reads the list as rendered at that moment.
  const jumpToNextAttentionThread = useStableCallback((): boolean => {
    const lastVisitedAtById = useUiStateStore.getState().threadLastVisitedAtById;
    const entries = orderedThreads.map((thread) => {
      const key = scopedThreadKey(scopeThreadRef(thread.environmentId, thread.id));
      const status = resolveSidebarThreadStatus(thread, {
        limitStopped: limitStops.has(limitStopKey(thread.environmentId, thread.id)),
      });
      // Same merge as the row: the server's visit wins where it tracks one.
      const isUnread = hasUnseenCompletion({
        ...thread,
        lastVisitedAt: resolveThreadLastVisitedAt(thread.lastVisitedAt, lastVisitedAtById[key]),
      });
      return { id: key, rank: resolveAttentionRank({ status, isUnread }) };
    });
    const targetKey = resolveNextAttentionThreadId({ entries, currentThreadId: routeThreadKey });
    const target =
      targetKey === null
        ? undefined
        : orderedThreads.find(
            (thread) =>
              scopedThreadKey(scopeThreadRef(thread.environmentId, thread.id)) === targetKey,
          );
    if (target === undefined) return false;
    navigateToThread(scopeThreadRef(target.environmentId, target.id));
    return true;
  });

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- window keydown listener for the next-attention-thread shortcut
  useEffect(() => {
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || isCommandPaletteOpen() || isModelPickerOpen()) {
        return;
      }
      const command = resolveShortcutCommand(event, keybindings, {
        platform: navigator.platform,
        context: threadShortcutContext(routeThreadRef),
      });
      if (command !== "thread.nextAttention") return;
      event.preventDefault();
      event.stopPropagation();
      jumpToNextAttentionThread();
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [jumpToNextAttentionThread, keybindings, routeThreadRef]);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- subscribes to next-attention requests from outside the sidebar while mounted
  useEffect(
    () => onNextAttentionThreadRequest(jumpToNextAttentionThread),
    [jumpToNextAttentionThread],
  );
}
