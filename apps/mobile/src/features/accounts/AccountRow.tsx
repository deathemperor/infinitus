import {
  type AccountAction,
  type AccountRowModel,
  accountCommandArgs,
  type RowFlip,
  rowFlip,
  type UsageWindowBar,
  withFlip,
} from "@infinitus/client-runtime/state/infinitusAccounts";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, View } from "react-native";

import { SymbolView } from "../../components/ui/AppSymbol";
import { AppText as Text } from "../../components/ui/AppText";
import { Button } from "../../components/ui/Button";
import * as Dialog from "../../components/ui/Dialog";
import { Menu } from "../../components/ui/Menu";
import { StatusPill } from "../../components/StatusPill";
import { cn } from "../../lib/cn";
import { infinitusEnvironment } from "../../state/infinitus";
import { useAtomCommand } from "../../state/use-atom-command";
import {
  commandFailureMessage,
  resetConfirmation,
  resetsLine,
  rowBadges,
  rowMenuActions,
  rowMenuChoice,
  removeConfirmation,
  switchConfirmation,
  windowTone,
} from "./accountsRoute.logic";

const CAN_PROMPT = Platform.OS === "ios";

/** How long a flipped flag stays drawn when no snapshot confirms it. */
const FLIP_SETTLE_TIMEOUT_MS = 10_000;

const BADGE_TONE = {
  active: {
    label: "Active",
    pillClassName: "bg-primary",
    textClassName: "text-primary-foreground",
  },
  next: { label: "Next", pillClassName: "bg-subtle-strong", textClassName: "text-foreground" },
  held: { label: "Held", pillClassName: "bg-warning", textClassName: "text-warning-foreground" },
  starred: { label: "★ First", pillClassName: "bg-subtle", textClassName: "text-foreground-muted" },
  warm: { label: "Warm", pillClassName: "bg-subtle", textClassName: "text-foreground-muted" },
} as const;

const TONE_CLASS = {
  calm: "bg-primary",
  warm: "bg-warning",
  hot: "bg-danger",
} as const;

/** One account of one fleet: label, badges, usage bars, and the context menu
    that fires the engine's commands through the environment. */
export function AccountRow(props: {
  readonly environmentId: EnvironmentId;
  readonly fleetKey: string;
  readonly fleetTitle: string;
  readonly row: AccountRowModel;
  readonly last: boolean;
  /** Signs this account in again from the phone; set when its login expired and the fleet
      takes a sign-in from here. */
  readonly onRelogin?: (() => void) | undefined;
  /** A sign-in runs on the Mac, so another cannot start. */
  readonly reloginBusy?: boolean;
}) {
  const { environmentId, fleetKey, fleetTitle } = props;
  const run = useAtomCommand(infinitusEnvironment.command, { reportFailure: false });
  const [busy, setBusy] = useState<AccountAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A toggle is drawn the moment it is pressed (#1481). It draws nothing
  // once a snapshot agrees, and retires when the command fails or after the
  // settle timeout.
  const [flip, setFlip] = useState<RowFlip | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const row = withFlip(props.row, flip);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- clears the pending flip-settle timer on unmount
  useEffect(
    () => () => {
      if (settle.current !== null) clearTimeout(settle.current);
    },
    [],
  );

  const perform = useCallback(
    async (action: AccountAction, alias?: string) => {
      const { command, args, options } = accountCommandArgs(fleetKey, row, action, alias);
      const next = rowFlip(row, action);
      setBusy(action);
      setError(null);
      if (next !== null) {
        setFlip(next);
        if (settle.current !== null) clearTimeout(settle.current);
        settle.current = setTimeout(() => setFlip(null), FLIP_SETTLE_TIMEOUT_MS);
      }
      const result = await run({
        environmentId,
        input: { command, args: [...args], options: options ?? {} },
      });
      setBusy(null);
      if (result._tag !== "Success") {
        // Only this press's flip: a later press may have drawn its own.
        if (next !== null) setFlip((current) => (current === next ? null : current));
        setError(commandFailureMessage(result.cause));
      }
    },
    [environmentId, fleetKey, row, run],
  );

  const onAction = useCallback(
    (action: AccountAction, kind?: string) => {
      if (action === "switch") {
        const copy = switchConfirmation(row, fleetTitle);
        Dialog.confirm({
          title: copy.title,
          message: copy.message,
          confirmText: "Switch",
          onConfirm: () => void perform("switch"),
        });
        return;
      }
      if (action === "reset") {
        const copy = resetConfirmation(row, kind);
        Dialog.confirm({
          title: copy.title,
          message: copy.message,
          confirmText: "Use reset",
          onConfirm: () => void perform("reset", kind),
        });
        return;
      }
      if (action === "remove") {
        const copy = removeConfirmation(row, fleetTitle);
        Dialog.confirm({
          title: copy.title,
          message: copy.message,
          confirmText: "Remove",
          destructive: true,
          onConfirm: () => void perform("remove"),
        });
        return;
      }
      if (action === "rename") {
        Alert.prompt(
          "Rename account",
          "The name Infinitus shows for this account.",
          (alias) => {
            const trimmed = alias?.trim() ?? "";
            if (trimmed.length > 0) void perform("rename", trimmed);
          },
          "plain-text",
          row.label,
        );
        return;
      }
      void perform(action);
    },
    [fleetTitle, perform, row],
  );

  const actions = rowMenuActions(row, { canPrompt: CAN_PROMPT });
  const badges = rowBadges(row);
  const content = (
    <View className="gap-2 px-4 py-3">
      <View className="flex-row items-center gap-2">
        <Text className="shrink text-base font-infinitus-medium text-foreground" numberOfLines={1}>
          {row.label}
        </Text>
        {badges.map((badge) => (
          <StatusPill key={badge} size="compact" {...BADGE_TONE[badge]} />
        ))}
        <View className="flex-1" />
        {busy !== null ? (
          <ActivityIndicator size="small" />
        ) : actions.length > 0 ? (
          <SymbolView
            name="ellipsis.circle"
            size={18}
            tintColorClassName="accent-icon"
            type="monochrome"
          />
        ) : null}
      </View>
      {row.plan ? <Text className="text-xs text-foreground-muted">{row.plan}</Text> : null}
      {row.resets ? (
        <Text className="text-xs text-foreground-muted" numberOfLines={2}>
          {resetsLine(row.resets)}
        </Text>
      ) : null}
      {row.windows.map((window) => (
        <WindowBar key={window.name} window={window} />
      ))}
      {row.scoped.map((window) => (
        <WindowBar key={`scoped:${window.name}`} window={window} />
      ))}
      {row.freshness ? (
        <Text className="text-2xs text-foreground-tertiary">{row.freshness}</Text>
      ) : null}
      {error ? <Text className="text-xs text-danger-foreground">{error}</Text> : null}
    </View>
  );

  return (
    <View className={props.last ? undefined : "border-b border-separator"}>
      {actions.length === 0 ? (
        content
      ) : (
        <Menu
          title={row.label}
          actions={[...actions]}
          onPressAction={({ nativeEvent }) => {
            const choice = rowMenuChoice(nativeEvent.event);
            onAction(choice.action, choice.kind);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${row.label} actions`}
        >
          <Pressable className="active:opacity-70">{content}</Pressable>
        </Menu>
      )}
      {props.onRelogin ? (
        <View className="px-4 pb-3">
          <Button
            size="compact"
            tone="primary"
            label="Sign in again"
            accessibilityLabel={`Sign in again as ${row.label}`}
            disabled={props.reloginBusy === true}
            onPress={props.onRelogin}
          />
        </View>
      ) : null}
    </View>
  );
}

function WindowBar(props: { readonly window: UsageWindowBar }) {
  const { window } = props;
  return (
    <View className="flex-row items-center gap-2">
      <Text className="w-8 text-2xs font-infinitus-medium text-foreground-muted" numberOfLines={1}>
        {window.name}
      </Text>
      <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-subtle">
        <View
          className={cn("h-full rounded-full", TONE_CLASS[windowTone(window.pct)])}
          style={{ width: `${window.pct}%` }}
        />
      </View>
      <Text className="w-9 text-right text-2xs tabular-nums text-foreground-muted">
        {window.pct}%
      </Text>
      {window.countdown ? (
        <Text className="w-14 text-2xs tabular-nums text-foreground-tertiary" numberOfLines={1}>
          {window.countdown}
        </Text>
      ) : null}
    </View>
  );
}
