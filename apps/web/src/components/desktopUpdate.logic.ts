import { desktopTrackMismatchText } from "@infinitus/client-runtime/state/server";
import type {
  DesktopBridge,
  DesktopUpdateActionResult,
  DesktopUpdateState,
} from "@infinitus/contracts/ipc";
import { desktopUpdateChannelOf } from "@infinitus/shared/cliRelease";
import { mSource, msg, part, plural } from "gt-react";

import type { MessageResolver } from "../i18n/messages";
import { channelSwitchLabel } from "./sidebar/updateEverything.logic";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { OrchestrationV2ThreadShell } from "@infinitus/contracts/orchestrationV2";

export type DesktopUpdateButtonAction = "download" | "install" | "none";

const DEFAULT_DESKTOP_RELEASE_REPOSITORY = "pingdotgg/t3code";
const GITHUB_REPOSITORY_SEGMENT = /^[A-Za-z0-9._-]+$/u;

function isValidRepositorySegment(value: string | undefined): value is string {
  return (
    value !== undefined && value !== "." && value !== ".." && GITHUB_REPOSITORY_SEGMENT.test(value)
  );
}

function desktopReleaseRepositoryUrl(repository: string | undefined): string {
  const configuredRepository = repository?.trim() ?? "";
  const [owner, name, ...extra] = configuredRepository.split("/");
  const releaseRepository =
    isValidRepositorySegment(owner) && isValidRepositorySegment(name) && extra.length === 0
      ? configuredRepository
      : DEFAULT_DESKTOP_RELEASE_REPOSITORY;
  return `https://github.com/${releaseRepository}/releases`;
}

/** The download RPC can beat the updater's downloadedVersion event; fall back to the requested version. */
export function getDesktopUpdateDownloadedVersion(state: DesktopUpdateState): string | null {
  return state.downloadedVersion ?? state.availableVersion;
}

export function getDesktopUpdateReleaseUrl(
  version: string | null,
  repository: string | undefined = import.meta.env.T3CODE_DESKTOP_UPDATE_REPOSITORY,
): string | null {
  const normalizedVersion = version?.trim();
  if (!normalizedVersion) return null;
  return `${desktopReleaseRepositoryUrl(repository)}/tag/v${encodeURIComponent(normalizedVersion)}`;
}

export function getDesktopUpdateReleaseHistoryUrl(
  repository: string | undefined = import.meta.env.T3CODE_DESKTOP_UPDATE_REPOSITORY,
): string {
  return desktopReleaseRepositoryUrl(repository);
}

export function resolveDesktopUpdateButtonAction(
  state: DesktopUpdateState,
): DesktopUpdateButtonAction {
  if (
    state.downloadedVersion &&
    (state.status === "downloaded" ||
      (state.status === "error" &&
        (state.errorContext === null || state.errorContext === "install")))
  ) {
    return "install";
  }
  if (state.status === "available") {
    return "download";
  }
  if (state.status === "error") {
    if (state.errorContext === "download" && state.availableVersion) {
      return "download";
    }
  }
  return "none";
}

export function shouldShowArm64IntelBuildWarning(state: DesktopUpdateState | null): boolean {
  return state?.hostArch === "arm64" && state.appArch === "x64";
}

export function isDesktopUpdateButtonDisabled(state: DesktopUpdateState | null): boolean {
  return state?.status === "downloading";
}

export function getArm64IntelBuildWarningDescription(
  state: DesktopUpdateState,
  resolve: MessageResolver = mSource,
): string {
  if (!shouldShowArm64IntelBuildWarning(state)) {
    return resolve(msg("This install is using the correct architecture."));
  }

  const action = resolveDesktopUpdateButtonAction(state);
  if (action === "download") {
    return resolve(
      msg(
        "This Mac has Apple Silicon, but Infinitus is still running the Intel build under Rosetta. Download the available update to switch to the native Apple Silicon build.",
      ),
    );
  }
  if (action === "install") {
    return resolve(
      msg(
        "This Mac has Apple Silicon, but Infinitus is still running the Intel build under Rosetta. Restart to install the downloaded Apple Silicon build.",
      ),
    );
  }
  return resolve(
    msg(
      "This Mac has Apple Silicon, but Infinitus is still running the Intel build under Rosetta. The next app update will replace it with the native Apple Silicon build.",
    ),
  );
}

export const manualUpdateGuidance = msg(
  "This copy can’t install updates. Run the AppImage directly or install the .deb on Ubuntu or Debian.",
);

export function getDesktopUpdateButtonTooltip(
  state: DesktopUpdateState,
  resolve: MessageResolver = mSource,
): string {
  if (
    state.notAppliedVersion !== undefined &&
    (state.status === "available" || state.status === "downloaded") &&
    getDesktopUpdateDownloadedVersion(state) === state.notAppliedVersion
  ) {
    return resolve(
      msg`Update ${{ version: state.notAppliedVersion }} did not apply. Click to retry.`,
    );
  }
  if (
    (state.status === "available" || state.status === "error") &&
    state.errorContext === "download" &&
    state.availableVersion
  ) {
    return resolve(
      msg`Download failed for ${{ version: state.availableVersion }}. Click to retry.`,
    );
  }
  if (state.status === "available") {
    return state.availableVersion === null
      ? resolve(msg("Update available ready to download"))
      : resolve(msg`Update ${{ version: state.availableVersion }} ready to download`);
  }
  if (state.status === "downloading") {
    return typeof state.downloadPercent === "number"
      ? resolve(msg`Downloading update (${{ percent: Math.floor(state.downloadPercent) }}%)`)
      : resolve(msg("Downloading update"));
  }
  if (state.status === "downloaded") {
    if (state.errorContext === "install" && state.downloadedVersion) {
      return resolve(
        msg`Install failed for ${{ version: state.downloadedVersion }}. Click to retry.`,
      );
    }
    const version = state.downloadedVersion ?? state.availableVersion;
    return version === null
      ? resolve(msg("Update ready downloaded. Click to restart and install."))
      : resolve(msg`Update ${{ version }} downloaded. Click to restart and install.`);
  }
  if (state.status === "error") {
    if (state.errorContext === "install" && state.downloadedVersion) {
      return resolve(
        msg`Install failed for ${{ version: state.downloadedVersion }}. Click to retry.`,
      );
    }
    if (state.downloadedVersion) {
      return resolve(
        msg`Update ${{ version: state.downloadedVersion }} downloaded. Click to restart and install.`,
      );
    }
    if (state.trackMismatch !== undefined) {
      return resolve(
        desktopTrackMismatchText({
          buildChannel: state.trackMismatch.buildChannel,
          savedChannel: state.channel,
        }),
      );
    }
    return state.message ?? resolve(msg("Update failed"));
  }
  if (state.status === "manual") return resolve(msg("Manual update required"));
  const disabledReason = getDesktopUpdateDisabledReason(state, undefined, resolve);
  if (disabledReason) {
    return disabledReason;
  }
  // Automatic installs need a reviewed switch. Manual notices already follow the saved track.
  const buildChannel = desktopUpdateChannelOf(state.currentVersion);
  if (state.enabled && state.status === "up-to-date" && buildChannel !== state.channel) {
    return resolve(
      msg`This ${{ build: channelSwitchLabel(buildChannel, resolve) }} build ignores ${{ track: channelSwitchLabel(state.channel, resolve) }} releases. Review the update track in Settings to finish the switch.`,
    );
  }
  return resolve(msg("Up to date"));
}

/** The hover card prints the version on its own line, so the plain titles leave it out. */
export function getDesktopUpdateCardTitle(
  state: DesktopUpdateState,
  resolve: MessageResolver = mSource,
): string {
  if (
    state.errorContext === null &&
    state.notAppliedVersion !== getDesktopUpdateDownloadedVersion(state)
  ) {
    if (state.status === "available") return resolve(msg("Update ready to download"));
    if (state.status === "downloaded") return resolve(msg("Update ready to install"));
  }
  return getDesktopUpdateButtonTooltip(state, resolve);
}

export function getDesktopUpdateInstallConfirmationMessage(
  state: Pick<DesktopUpdateState, "availableVersion" | "downloadedVersion">,
  resolve: MessageResolver = mSource,
): string {
  const version = state.downloadedVersion ?? state.availableVersion;
  return version
    ? resolve(
        msg`Install update ${{ version }} and restart Infinitus?

Any running tasks will be interrupted. Make sure you're ready before continuing.`,
      )
    : resolve(
        msg(
          "Install update and restart Infinitus?\n\nAny running tasks will be interrupted. Make sure you're ready before continuing.",
        ),
      );
}

export function getDesktopUpdateActionError(
  result: DesktopUpdateActionResult,
  expectedVersion?: string,
  resolve: MessageResolver = mSource,
): string | null {
  if (!result.accepted) {
    return expectedVersion !== undefined && result.state.downloadedVersion !== expectedVersion
      ? getDesktopUpdateButtonTooltip(result.state, resolve)
      : null;
  }
  if (result.completed) return null;
  if (typeof result.state.message !== "string") return null;
  const message = result.state.message.trim();
  return message.length > 0 ? message : null;
}

/**
 * macOS can refuse the restart after installUpdate resolves; the desktop then reports it as a
 * later state with errorContext "install". Success quits the app, so this never resolves then.
 */
export async function installDesktopUpdate(
  bridge: Pick<DesktopBridge, "installUpdate" | "onUpdateState">,
  expectedVersion?: string,
): Promise<DesktopUpdateActionResult> {
  let awaitingFailure = false;
  let reportFailure: (state: DesktopUpdateState) => void = () => {};
  const failure = new Promise<DesktopUpdateState>((resolve) => {
    reportFailure = resolve;
  });
  const unsubscribe = bridge.onUpdateState((state) => {
    if (awaitingFailure && state.errorContext === "install") reportFailure(state);
  });
  try {
    const result = await bridge.installUpdate(expectedVersion);
    if (!result.accepted || result.completed || getDesktopUpdateActionError(result) !== null) {
      return result;
    }
    awaitingFailure = true;
    return { ...result, state: await failure };
  } finally {
    unsubscribe();
  }
}

export function canCheckForUpdate(state: DesktopUpdateState | null): boolean {
  if (!state) return false;
  return (
    state.status !== "checking" && state.status !== "downloading" && state.status !== "disabled"
  );
}

// #829: installing the desktop update quits the app, and with it every local
// backend's running turns. The count below is read from the same thread
// shells the sidebar shows — never from process heuristics.

/** The shell fields the count reads (`EnvironmentThreadShell` fits). */
export interface DesktopUpdateThreadShell {
  readonly environmentId: EnvironmentId;
  readonly source: Pick<OrchestrationV2ThreadShell, "activityRunStatus">;
}

/** Threads whose run is live on local backends (primary or desktop-local):
    the shell's `activityRunStatus`, the server's own definition
    (`InfinitusRunningTurns`); a run waiting on an approval counts, it dies
    with the process too. */
export function countRunningLocalTurns(
  shells: ReadonlyArray<DesktopUpdateThreadShell>,
  isLocalEnvironment: (environmentId: EnvironmentId) => boolean,
): number {
  let count = 0;
  for (const shell of shells) {
    if (shell.source.activityRunStatus != null && isLocalEnvironment(shell.environmentId)) {
      count += 1;
    }
  }
  return count;
}

/** The dialog an install click gets instead of the plain confirm while
    turns run (#829): the old confirm's title, then what would be cut off;
    `null` is an unknown count (some backend's shells have not loaded),
    which offers only "Install now". */
export function getDesktopUpdateRunningTurnsDialog(
  count: number | null,
  state: Pick<DesktopUpdateState, "availableVersion" | "downloadedVersion">,
  resolve: MessageResolver = mSource,
): {
  readonly title: string;
  readonly description: string;
} {
  if (count === null) {
    return {
      title: resolve(msg("Could not confirm no threads are running")),
      description: resolve(
        msg("Some backends have not loaded yet. Installing now may interrupt a running thread."),
      ),
    };
  }
  const version = state.downloadedVersion ?? state.availableVersion;
  return {
    title: version
      ? resolve(msg`Install update ${{ version }} and restart Infinitus?`)
      : resolve(msg("Install update and restart Infinitus?")),
    description: resolve(
      msg`${plural(
        { count },
        {
          one: part`${{ count }} running thread would be interrupted. Install when it finishes, or install now and cut it off.`,
          other: part`${{ count }} running threads would be interrupted. Install when they finish, or install now and cut them off.`,
        },
      )}`,
    ),
  };
}

/** The dialog a click on the armed button gets: the wait can be kept, cancelled or skipped. */
export function getDesktopUpdateArmedDialog(
  count: number,
  resolve: MessageResolver = mSource,
): {
  readonly title: string;
  readonly description: string;
} {
  return {
    title: resolve(
      msg`${plural(
        { count },
        {
          one: part`Installing when ${{ count }} running thread finishes`,
          other: part`Installing when ${{ count }} running threads finish`,
        },
      )}`,
    ),
    description: resolve(
      msg("The update installs on its own once every running thread on this Mac has finished."),
    ),
  };
}

/** The update button while "Install when they finish" is armed. */
export function getDesktopUpdateArmedTooltip(
  count: number,
  resolve: MessageResolver = mSource,
): string {
  return resolve(
    msg`${plural(
      { count },
      {
        one: part`Installs when ${{ count }} running thread finishes. Click to cancel.`,
        other: part`Installs when ${{ count }} running threads finish. Click to cancel.`,
      },
    )}`,
  );
}

/**
 * What the armed "Install when they finish" wait does on a state change
 * (#829, #1037). The wait outlives a poll that reads "checking" and a newer
 * release that supersedes the downloaded one (the fork channel downloads it on
 * its own); it is dropped only when nothing is left to install at all.
 */
export function resolveInstallWhenIdleStep(
  state: DesktopUpdateState | null,
  action: DesktopUpdateButtonAction,
  runningLocalTurns: number | null,
): "install" | "wait" | "disarm" {
  if (!state || (state.downloadedVersion === null && state.availableVersion === null)) {
    return "disarm";
  }
  return action === "install" && runningLocalTurns === 0 ? "install" : "wait";
}

/** `managedDenial` is this machine's policy refusing updates (`managedUpdatesDenial`); it wins. */
export function getDesktopUpdateDisabledReason(
  state: Pick<DesktopUpdateState, "enabled" | "status" | "message"> | null,
  managedDenial?: string,
  resolve: MessageResolver = mSource,
): string | null {
  if (managedDenial !== undefined) return managedDenial;
  if (!state || state.status !== "disabled") return null;
  return (
    state.message?.trim() || resolve(msg("Automatic updates are not available in this build."))
  );
}

export function getDesktopUpdateIdleTooltip(
  state: DesktopUpdateState | null,
  managedDenial?: string,
  resolve: MessageResolver = mSource,
) {
  const disabledReason = getDesktopUpdateDisabledReason(state, managedDenial, resolve);
  if (disabledReason) {
    return { title: resolve(msg("Updates unavailable")), detail: disabledReason };
  }
  return {
    title: resolve(msg("Check for updates")),
    // A failed check leaves no offer to show, so the idle button says why.
    detail: state?.status === "error" ? getDesktopUpdateButtonTooltip(state, resolve) : null,
  };
}
