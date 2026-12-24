import { resolveFilesystemReadAccess } from "@infinitus/client-runtime/state/filesystem";
import { isScratchProject } from "@infinitus/client-runtime/state/projects";
import type { EnvironmentProject } from "@infinitus/client-runtime/state/shell";
<<<<<<< HEAD
import type { ProjectReadFileResult } from "@infinitus/contracts";
import { DEFAULT_SERVER_SETTINGS } from "@infinitus/contracts";
=======
import type { ProjectReadFileResult } from "@infinitus/contracts/project";
import { DEFAULT_SERVER_SETTINGS } from "@infinitus/contracts/settings";
import { T3_PROJECT_FILE_NAME } from "@infinitus/contracts/t3ProjectFile";
>>>>>>> upstream-sync-09a843f172-upstream-renamed
import { resolveNewThreadEnvMode, resolveProjectSettings } from "@infinitus/shared/projectSettings";
import { parseT3ProjectFile } from "@infinitus/shared/t3ProjectFile";

import { useMessages } from "gt-react-native";

import { useProjectFileRead } from "../infinitus/useProjectFileRead";
import { useEnvironmentServerConfig } from "../../state/entities";
import { useEnvironmentConnection } from "../../state/presentation";
import { useProjectHasThreads } from "../../state/project-has-threads";
import { useEnvironmentQuery } from "../../state/query";
import { environmentSession } from "../../state/session";

/**
 * A project's new-task defaults: server settings merged with its t3.json. The
 * new-task flow and the home pending-drafts list both read the default
 * workspace mode here, so a draft that never picked one shows what it sends.
 * Every read is a shared per-environment or per-project atom.
 */
export function useNewTaskProjectDefaults(project: EnvironmentProject | null) {
  const m = useMessages();
  const serverConfig = useEnvironmentServerConfig(project?.environmentId ?? null);
  const isScratch =
    project !== null && isScratchProject(project, serverConfig?.scratchWorkspaceRoot);
  const hasWorkspace = project !== null && project.workspaceRoot !== "";
  const fileAccessSession = useEnvironmentQuery(
    hasWorkspace ? environmentSession.sessionStateAtom(project.environmentId) : null,
  );
  const fileEnvironment = useEnvironmentConnection(project?.environmentId ?? null);
  const fileAccess = resolveFilesystemReadAccess(
    {
      isCatalogReady: fileEnvironment.isReady,
      connection: fileEnvironment.connection,
      session: fileAccessSession.data,
      sessionError: fileAccessSession.error,
    },
    m,
  );
  const fileAccessPending = hasWorkspace && fileAccess.isPending;
  // Fork (#823): both project file names, `infinitus.json` then `t3.json`.
  const t3ProjectFileQuery = useProjectFileRead(project, fileAccess.canReadFiles);
  const t3ProjectFileData = t3ProjectFileQuery.data as ProjectReadFileResult | null;
  const t3ProjectFile =
    t3ProjectFileData === null || t3ProjectFileData.exists === false || t3ProjectFileData.truncated
      ? null
      : parseT3ProjectFile(t3ProjectFileData.contents);
  const projectSettings = resolveProjectSettings(
    serverConfig?.settings ?? DEFAULT_SERVER_SETTINGS,
    project?.id ?? null,
    project,
    t3ProjectFile,
  );
  const projectHasThreads = useProjectHasThreads(project);
  const defaultWorkspaceMode = isScratch
    ? "local"
    : resolveNewThreadEnvMode({
        projectSettings,
        workspaceRoot: project?.workspaceRoot ?? null,
        newProjectsRoot: serverConfig?.newProjectsRoot,
        projectHasThreads,
      });
  // While t3.json loads, the environment default is provisional; t3.json may replace it.
  const defaultWorkspaceModeSettled =
    projectSettings.sources.defaultThreadEnvMode !== "environment" ||
    (!t3ProjectFileQuery.isPending && !fileAccessPending);
  const retryFailedProjectFile = () => {
    if (t3ProjectFileQuery.error !== null && !t3ProjectFileQuery.isPending) {
      t3ProjectFileQuery.refresh();
    }
  };
  return {
    serverConfig,
    isScratch,
    projectSettings,
    defaultWorkspaceMode,
    defaultWorkspaceModeSettled,
    retryFailedProjectFile,
  };
}
