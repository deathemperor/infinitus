import {
  THREAD_LIST_SETTLED_PAGE_COUNT,
  type ThreadListRowItem as SharedThreadListRowItem,
  type ThreadListVariant,
} from "@infinitus/client-runtime/state/thread-list";
import {
  resolveSnoozePresets,
  type SnoozePreset,
} from "@infinitus/client-runtime/state/thread-settled";
import {
  resolveThreadListRowStatus as resolveSharedThreadListRowStatus,
  resolveThreadListStatus as resolveSharedThreadListStatus,
  type ThreadListRowStatusInput,
  type ThreadListStatus as SharedThreadListStatus,
  type ThreadListStatusInput,
} from "@infinitus/client-runtime/state/thread-status";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { SnoozePresetSetting } from "@infinitus/contracts/settings";
import { mSource, msg, part as gtPart, plural } from "gt-react-native";

import type { MessageResolver } from "../../i18n/messages";
import type { PendingNewTask } from "../../state/use-pending-new-tasks";

export type ThreadListRowItem = SharedThreadListRowItem<PendingNewTask>;

export function isThreadListRowItem(value: { readonly type: string }): value is ThreadListRowItem {
  return (
    value.type === "list-thread" ||
    value.type === "list-group" ||
    value.type === "list-pending" ||
    value.type === "list-project-folder" ||
    value.type === "list-project-folder-more" ||
    value.type === "list-working-shelf" ||
    value.type === "list-snoozed-shelf" ||
    value.type === "list-settled-shelf"
  );
}

export function resolveThreadListSnoozePresetsByEnvironment(
  presetsByEnvironment: ReadonlyMap<EnvironmentId, ReadonlyArray<SnoozePresetSetting> | undefined>,
  now: string,
  resolve: MessageResolver,
  // Keep the memo keyed to the catalog even if its resolver retains its identity.
  _locale: string,
): ReadonlyMap<EnvironmentId, ReadonlyArray<SnoozePreset>> {
  // By content: each machine decodes its own copy of settings that are mostly the same.
  const bySettings = new Map<string, ReadonlyArray<SnoozePreset>>();
  const date = new Date(now);
  return new Map(
    Array.from(presetsByEnvironment, ([environmentId, settings]) => {
      const key = JSON.stringify(settings ?? null);
      let presets = bySettings.get(key);
      if (!presets) {
        presets = resolveSnoozePresets(date, settings ? { presets: settings } : {}, resolve);
        bySettings.set(key, presets);
      }
      return [environmentId, presets];
    }),
  );
}

/** Fork (#648, #741, #743): a limit-stopped, held or paused thread reads as such on its row. */
export type ThreadListStatus = SharedThreadListStatus | "held" | "paused";

export interface ThreadListStatusOptions {
  /** Fork (#648): the server lists the thread among its limit stops. A
      parked turn is still "running" to the orchestrator; the label says
      "Limited" until the account swaps and the turn resumes. */
  readonly limitStopped?: boolean;
  /** What the Mac's holds stream says about the thread (#741, #743): held
      for headroom, or paused for it, outrank working since nothing runs. */
  readonly hold?: "held" | "paused" | null;
}

/**
 * The shared status with the fork's limit stop and holds laid over it. A
 * request for the owner and the connection state still come first: a
 * reconnecting thread's limit stop or hold may be stale.
 */
function withThreadListStatusOptions(
  status: SharedThreadListStatus,
  options: ThreadListStatusOptions | undefined,
): ThreadListStatus {
  if (options === undefined) return status;
  switch (status) {
    case "approval":
    case "input":
    case "action":
    case "request":
    case "connecting":
    case "reconnecting":
    case "offline":
      return status;
  }
  if (options.limitStopped === true) return "limited";
  if (options.hold === "held" || options.hold === "paused") return options.hold;
  return status;
}

export function resolveThreadListStatus(
  thread: ThreadListStatusInput,
  options?: ThreadListStatusOptions,
): ThreadListStatus {
  return withThreadListStatusOptions(resolveSharedThreadListStatus(thread), options);
}

/** Row status: a failure the user has already opened settles to ready, like Done. */
export function resolveThreadListRowStatus(
  thread: ThreadListRowStatusInput,
  options?: ThreadListStatusOptions,
): ThreadListStatus {
  return withThreadListStatusOptions(resolveSharedThreadListRowStatus(thread), options);
}

export function threadListShowMoreAccessibilityLabel(
  hiddenCount: number,
  resolve: MessageResolver = mSource,
): string {
  return resolve(
    msg`${plural(
      { count: Math.min(hiddenCount, THREAD_LIST_SETTLED_PAGE_COUNT) },
      {
        one: gtPart`Show ${{ count: Math.min(hiddenCount, THREAD_LIST_SETTLED_PAGE_COUNT) }} more settled thread`,
        other: gtPart`Show ${{ count: Math.min(hiddenCount, THREAD_LIST_SETTLED_PAGE_COUNT) }} more settled threads`,
      },
    )}`,
  );
}

export function threadListRowAccessibilityLabel(
  input: {
    readonly title: string;
    readonly variant: ThreadListVariant;
    readonly woke: boolean;
    readonly statusLabel: string | undefined;
    readonly timeLabel: string;
    readonly snoozeWakeLabel: string | undefined;
    readonly providerNameLabel: string | null;
    readonly hasQueuedMessages: boolean;
    readonly regeneratingTitle: boolean;
  },
  resolve: MessageResolver = mSource,
): string {
  // Mirrors the row's meta line: a card shows Woke, else its status, else the time.
  const meta =
    input.variant === "slim"
      ? (input.snoozeWakeLabel ?? input.timeLabel)
      : input.woke
        ? resolve(msg({ context: "thread came back from snooze" })`Woke`)
        : (input.statusLabel ?? input.timeLabel);
  // Leaves out empty parts, such as a ready row's time label while its Done is hidden.
  return [
    input.title,
    meta,
    input.providerNameLabel,
    input.hasQueuedMessages ? resolve(msg("messages queued to send")) : null,
    input.regeneratingTitle ? resolve(msg("regenerating title")) : null,
  ]
    .filter(Boolean)
    .join(", ");
}
