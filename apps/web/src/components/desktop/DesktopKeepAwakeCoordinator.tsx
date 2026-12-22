import { useAtomValue } from "@effect/atom-react";
import { useEffect } from "react";

import { useClientSettings } from "../../hooks/useSettings";
import { keepAwakeWanted } from "../../lib/desktopKeepAwake.logic";
import { environmentThreadShells } from "../../state/threads";
import { primaryEnvironmentIdAtom } from "../../state/primaryEnvironment";

/**
 * Keeps the desktop shell's power-save blocker in step with the threads (#1075): held while any
 * thread on this window's own server has a turn starting or running, released when the last ends,
 * on unmount, and once on mount (a reload leaves the shell holding the last request). Mounted once
 * from `__root.tsx`; renders nothing; inert without the bridge.
 */
export function DesktopKeepAwakeCoordinator() {
  const setKeepAwake = window.desktopBridge?.setKeepAwake;
  const shells = useAtomValue(environmentThreadShells.threadShellsAtom);
  const enabled = useClientSettings((settings) => settings.desktopKeepAwake);
  const primaryEnvironmentId = useAtomValue(primaryEnvironmentIdAtom);
  const wanted = keepAwakeWanted({ enabled, primaryEnvironmentId, shells });

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- holds the desktop keep-awake power lock over IPC while wanted and releases it on cleanup
  useEffect(() => {
    if (setKeepAwake === undefined) return;
    void setKeepAwake(wanted);
    if (!wanted) return;
    return () => {
      void setKeepAwake(false);
    };
  }, [setKeepAwake, wanted]);

  return null;
}
