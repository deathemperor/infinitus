import type { RelayClientDeviceRecord } from "@infinitus/contracts/relay";
<<<<<<< HEAD
import { PRODUCT_NAME } from "@infinitus/shared/productName";
=======
import type { TimestampFormat } from "@infinitus/contracts/settings";
>>>>>>> upstream-sync-3807f8d47e-upstream-renamed
import { msg } from "gt-react";

import { m, type MessageResolver } from "~/i18n/messages";

const NOTIFICATION_PREFERENCES = [
  ["notifyOnApproval", msg("approvals")],
  ["notifyOnInput", msg("input requests")],
  ["notifyOnCompletion", msg("completions")],
  ["notifyOnFailure", msg("failures")],
] as const satisfies ReadonlyArray<
  readonly [keyof RelayClientDeviceRecord["notifications"], string]
>;

export function mobileClientPlatformLabel(device: RelayClientDeviceRecord): string {
  const platform =
    device.platform === "android"
      ? "Android"
      : device.iosMajorVersion === null
        ? "iOS"
        : `iOS ${device.iosMajorVersion}`;
  return `${platform}${device.appVersion ? ` · ${PRODUCT_NAME} ${device.appVersion}` : ""}`;
}

/** Components pass `useMessages()` so the detail follows a language switch. */
export function mobileClientNotificationDetail(
  device: RelayClientDeviceRecord,
  resolve: MessageResolver = m,
): string {
  if (!device.notifications.enabled) {
    return resolve(msg("Push notifications are disabled on this device."));
  }

  const enabledPreferences = NOTIFICATION_PREFERENCES.flatMap(([preference, label]) =>
    device.notifications[preference] ? [resolve(label)] : [],
  );
  return enabledPreferences.length > 0
    ? resolve(msg("Alerts enabled for {alerts}.", { alerts: enabledPreferences.join(", ") }))
    : resolve(msg("Push notifications are enabled, but no alert types are selected."));
}

export function mobileClientUpdatedAtLabel(
  updatedAt: string,
  locale: string | undefined,
  timestampFormat: TimestampFormat,
  resolve: MessageResolver = m,
): string {
  const date = new Date(updatedAt);
  return Number.isNaN(date.getTime())
    ? resolve(msg("Update time unavailable"))
    : resolve(
        msg("Updated {date}", {
          date: new Intl.DateTimeFormat(locale, {
            dateStyle: "medium",
            timeStyle: "short",
            ...(timestampFormat === "locale" ? {} : { hour12: timestampFormat === "12-hour" }),
          }).format(date),
        }),
      );
}
