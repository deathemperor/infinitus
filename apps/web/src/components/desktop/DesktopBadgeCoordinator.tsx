import { useAtomValue } from "@effect/atom-react";
import { useEffect, useRef } from "react";

import { useClientSettings } from "../../hooks/useSettings";
import { attentionCount } from "../../lib/infinitusNotifications.logic";
import { environmentThreadShells } from "../../state/threads";
import { resolveSidebarThreadStatus } from "../Sidebar.logic";

/**
 * Keeps the Dock badge (#270 B): the count of threads waiting for an
 * approval or an answer. Mounted once from `__root.tsx`; nothing rendered;
 * nothing on a shell without the bridge. Banners are upstream's
 * `ThreadNotificationCoordinator` (#1032).
 */
export function DesktopBadgeCoordinator() {
  const setBadgeCount = window.desktopBridge?.setBadgeCount;
  const shells = useAtomValue(environmentThreadShells.threadShellsAtom);
  const enabled = useClientSettings((settings) => settings.desktopBadgeAttention);
  const badge = useRef<number | null>(null);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- pushes the attention count to the dock badge over desktop IPC when it changes
  useEffect(() => {
    if (setBadgeCount === undefined) return;
    const count = enabled
      ? attentionCount(shells.map((thread) => ({ status: resolveSidebarThreadStatus(thread) })))
      : 0;
    if (badge.current !== count) {
      badge.current = count;
      void setBadgeCount(count);
    }
  }, [setBadgeCount, shells, enabled]);

  return null;
}
