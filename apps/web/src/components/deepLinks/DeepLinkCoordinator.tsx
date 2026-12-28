import { scopeProjectRef } from "@infinitus/client-runtime/environment";
import type { DesktopDeepLink } from "@infinitus/contracts/ipc";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useRef } from "react";

import { useComposerDraftStore } from "../../composerDraftStore";
import { useNewThreadHandler } from "../../hooks/useHandleNewThread";
import { readProjects } from "../../state/entities";
import { usePrimaryEnvironment } from "../../state/environments";
import { useEnvironmentQuery } from "../../state/query";
import { environmentShell } from "../../state/shell";
import { buildThreadRouteParams, resolveThreadRouteRef } from "../../threadRoutes";
import { toastManager } from "../ui/toast";
import { resolveDeepLinkProject, settingsDeepLinkTarget } from "./deepLink.logic";
import { usePendingTeamJoinStore } from "./pendingTeamJoin";

/**
 * Mounted once in the app shell (#270 D): pulls the link the desktop was opened with once the
 * primary environment is connected, and on every ping. `thread` navigates; `new` opens the composer
 * with the prompt prefilled and never sends it; `join` (#1313) parks the team code for the Team
 * page and never joins; `settings` opens a listed section, any other path is ignored.
 */
export function DeepLinkCoordinator() {
  const primaryEnvironment = usePrimaryEnvironment();
  const handleNewThread = useNewThreadHandler();
  const navigate = useNavigate();
  const queueRef = useRef(Promise.resolve());
  const shell = useEnvironmentQuery(
    primaryEnvironment === null
      ? null
      : environmentShell.stateAtom(primaryEnvironment.environmentId),
  );
  const ready =
    primaryEnvironment?.connection.phase === "connected" &&
    primaryEnvironment.serverConfig !== null &&
    shell.data?.snapshot._tag === "Some";

  const open = useEffectEvent(async (link: DesktopDeepLink) => {
    if (link.kind === "thread") {
      const ref = resolveThreadRouteRef(link);
      if (ref === null) return;
      await navigate({ to: "/$environmentId/$threadId", params: buildThreadRouteParams(ref) });
      return;
    }
    if (link.kind === "settings") {
      const to = settingsDeepLinkTarget(link.path);
      if (to) await navigate({ to });
      return;
    }
    if (link.kind === "join") {
      // The code goes to the Team page's Join field and leaves only when the
      // user presses Request to join; nothing joins on its own.
      usePendingTeamJoinStore.getState().offer(link.link);
      await navigate({ to: "/settings/team" });
      return;
    }
    const project = resolveDeepLinkProject(readProjects(), link.project);
    if (project === null) {
      toastManager.add({
        type: "error",
        title: "No project matches the link",
        description: `Nothing is named "${link.project}" by id, title, or folder.`,
      });
      return;
    }
    const created = await handleNewThread(scopeProjectRef(project.environmentId, project.id));
    if (created !== null && link.prompt.length > 0) {
      useComposerDraftStore.getState().setPrompt(created.draftId, link.prompt);
    }
  });

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- subscribes to the desktop bridge's pending deep links and drains the ones queued before mount
  useEffect(() => {
    const bridge = typeof window === "undefined" ? undefined : window.desktopBridge;
    if (
      !ready ||
      typeof bridge?.consumePendingDeepLink !== "function" ||
      typeof bridge.onDeepLinkPending !== "function"
    ) {
      return;
    }
    const consume = bridge.consumePendingDeepLink;
    const pull = () => {
      queueRef.current = queueRef.current
        .then(async () => {
          const link = await consume();
          if (link !== null) await open(link);
        })
        .catch(() => undefined);
    };
    const unsubscribe = bridge.onDeepLinkPending(pull);
    pull();
    return unsubscribe;
  }, [ready]);

  return null;
}
