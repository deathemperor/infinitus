import {
  LEGACY_T3_PROJECT_FILE_NAME,
  T3_PROJECT_FILE_NAME,
} from "@infinitus/contracts/t3ProjectFile";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { ProjectReadFileResult } from "@infinitus/contracts/project";

import { projectEnvironment } from "../../state/projects";
import { useEnvironmentQuery } from "../../state/query";

/**
 * Fork (#823): the project's checked-in file under both names, `infinitus.json` first and
 * `t3.json` as the legacy fallback; the first that exists decides. Both are optional, so
 * a missing file answers `exists: false`. Stands in for upstream's `readFile` query.
 */
export function useProjectFileRead(
  project: { readonly environmentId: EnvironmentId; readonly workspaceRoot: string } | null,
  canReadFiles: boolean,
): {
  readonly data: ProjectReadFileResult | null;
  readonly isPending: boolean;
  readonly error: string | null;
  readonly refresh: () => void;
} {
  const target = canReadFiles && project !== null && project.workspaceRoot !== "" ? project : null;
  const readFile = (relativePath: string) =>
    target === null
      ? null
      : projectEnvironment.readFile({
          environmentId: target.environmentId,
          input: { cwd: target.workspaceRoot, relativePath, allowMissing: true },
        });
  const current = useEnvironmentQuery(readFile(T3_PROJECT_FILE_NAME));
  const legacy = useEnvironmentQuery(readFile(LEGACY_T3_PROJECT_FILE_NAME));
  const currentData = current.data as ProjectReadFileResult | null;
  const legacyData = legacy.data as ProjectReadFileResult | null;
  return {
    // A missing optional file still answers (`exists: false`), so it defers to the other name.
    data:
      currentData !== null && currentData.exists !== false
        ? currentData
        : (legacyData ?? currentData),
    isPending: current.isPending || legacy.isPending,
    error: current.error ?? legacy.error,
    refresh: () => {
      if (current.error !== null) current.refresh();
      if (legacy.error !== null) legacy.refresh();
    },
  };
}
