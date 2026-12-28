import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { OrchestrationV2RunStatus } from "@infinitus/contracts/orchestrationV2";

/**
 * Fork (#1075): whether the desktop shell should hold off sleep: the setting is on and any thread
 * on the primary environment (this window's server) has a turn starting or running. Remote
 * environments never count; their turns run on another machine.
 */
export function keepAwakeWanted(input: {
  readonly enabled: boolean;
  readonly primaryEnvironmentId: EnvironmentId | null;
  readonly shells: ReadonlyArray<{
    readonly environmentId: EnvironmentId;
    readonly runtime?: { readonly status: OrchestrationV2RunStatus | "idle" } | null;
  }>;
}): boolean {
  if (!input.enabled || input.primaryEnvironmentId === null) return false;
  return input.shells.some(
    (shell) =>
      shell.environmentId === input.primaryEnvironmentId &&
      (shell.runtime?.status === "starting" || shell.runtime?.status === "running"),
  );
}
