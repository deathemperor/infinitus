import type { MenuAction } from "@react-native-menu/menu";
import {
  type AccountAction,
  type AccountResetsModel,
  type AccountRowModel,
  type AccountsPageState,
  accountsPageState,
  buildFleetSection,
  buildForecast,
  type FleetSectionModel,
  type ForecastModel,
  INFINITUS_COMMAND_TIMEOUT_MESSAGE,
  type AccountResetOffer,
  resetHoldText,
  resetOfferAction,
  resetOfferEffect,
  resetOffers,
  resetsSummary,
  snapshotOffersAdd,
} from "@infinitus/client-runtime/state/infinitusAccounts";
import {
  fleetSignInGate,
  snapshotOffersSignIn,
} from "@infinitus/client-runtime/state/infinitusSignIn";
import {
  exhaustedBand,
  type ExhaustedBandModel,
} from "@infinitus/client-runtime/state/infinitusExhausted";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { InfinitusSnapshot } from "@infinitus/contracts/infinitus";
import * as Cause from "effect/Cause";

/** One paired Mac that runs Infinitus: an environment advertising the
    `infinitus` capability. `connected` is the T3 connection, not the Mac's
    Infinitus app — a connected Mac can still answer `available: false`. */
export interface InfinitusMac {
  readonly environmentId: EnvironmentId;
  readonly label: string;
  readonly connected: boolean;
}

/** The Macs the Accounts screen lists, in catalog order. Environments without
    the capability are plain T3 servers and never appear. */
export function infinitusMacs(
  configs: ReadonlyMap<
    EnvironmentId,
    { readonly environment: { readonly capabilities: { readonly infinitus?: boolean } } }
  >,
  presentations: ReadonlyMap<
    EnvironmentId,
    {
      readonly entry: { readonly target: { readonly label: string } };
      readonly connection: { readonly phase: string };
    }
  >,
): ReadonlyArray<InfinitusMac> {
  const macs: InfinitusMac[] = [];
  for (const [environmentId, presentation] of presentations) {
    if (configs.get(environmentId)?.environment.capabilities.infinitus !== true) continue;
    macs.push({
      environmentId,
      label: presentation.entry.target.label,
      connected: presentation.connection.phase === "connected",
    });
  }
  return macs;
}

/** What one Mac's card draws: the shared page state plus its sections and
    forecast, and the app's own words for why it is unavailable. */
export interface MacAccountsModel {
  readonly state: AccountsPageState;
  readonly unavailableReason: string | null;
  readonly sections: ReadonlyArray<FleetSectionModel>;
  /** The all-exhausted band per fleet key (#706), only for fleets whose
      every unheld account is at a limit — web's verdict, from one model. */
  readonly bands: ReadonlyMap<string, ExhaustedBandModel>;
  readonly forecast: ForecastModel | null;
}

export function macAccountsModel(
  snapshot: InfinitusSnapshot | null,
  nowMs: number,
): MacAccountsModel {
  const state = accountsPageState({ capability: true, snapshot });
  if (state !== "ready" || snapshot === null) {
    return {
      state,
      unavailableReason: snapshot?.unavailableReason ?? null,
      sections: [],
      bands: new Map(),
      forecast: null,
    };
  }
  const bands = new Map<string, ExhaustedBandModel>();
  for (const fleet of snapshot.fleets) {
    const band = exhaustedBand(fleet, nowMs);
    if (band !== null) bands.set(fleet.key, band);
  }
  return {
    state,
    unavailableReason: null,
    sections: snapshot.fleets.map(buildFleetSection),
    bands,
    forecast: buildForecast(snapshot),
  };
}

/** The band's one line: what ran out (every plan window, or one model only),
    the revival as a clock time, "tomorrow at …" or a date when further out,
    and who comes back first when known. The phone has
    no timestamp-format setting, so the device locale formats it. */
export function exhaustedCopy(band: ExhaustedBandModel, nowMs: number): string {
  const what = band.model === null ? "All accounts exhausted" : `All accounts out of ${band.model}`;
  const when = band.revivalAt === null ? "" : upcoming(band.revivalAt, nowMs);
  if (when === "") return what;
  const who = band.revivesFirst === null ? "" : ` (${band.revivesFirst})`;
  return `${what} · next revival ${when}${who}`;
}

function upcoming(iso: string, nowMs: number): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const now = new Date(nowMs);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startOfDay - startOfToday) / 86_400_000);
  if (days <= 0) return time;
  if (days === 1) return `tomorrow at ${time}`;
  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })} ${time}`;
}

/** The row's context menu, one entry per action the shared model allows —
    nothing is re-derived from capabilities here. Ids are the actions, a reset
    of one kind `reset:<kind>` (`rowMenuChoice` reads them back). Rename needs
    a text prompt, which only iOS's Alert offers (`canPrompt`). */
export function rowMenuActions(
  row: AccountRowModel,
  options: { readonly canPrompt: boolean },
): ReadonlyArray<MenuAction> {
  return row.actions
    .filter((action) => action !== "rename" || options.canPrompt)
    .flatMap((action): ReadonlyArray<MenuAction> => {
      if (action !== "reset") {
        return [{ id: action, title: actionTitle(action, row), image: ACTION_SYMBOL[action] }];
      }
      // A held reset is not offered; the row's resets line says why.
      return (row.resets === null ? [] : resetOffers(row.resets))
        .filter((offer) => offer.hold === null)
        .map((offer) => ({
          id: offer.kind === null ? "reset" : `reset:${offer.kind}`,
          title: offer.kind === null ? actionTitle(action, row) : resetOfferAction(offer),
          image: ACTION_SYMBOL.reset,
        }));
    });
}

/** A menu id back as the action and, for a reset of one kind, that kind. */
export function rowMenuChoice(id: string): {
  readonly action: AccountAction;
  readonly kind: string | undefined;
} {
  const separator = id.indexOf(":");
  if (separator === -1) return { action: id as AccountAction, kind: undefined };
  return { action: id.slice(0, separator) as AccountAction, kind: id.slice(separator + 1) };
}

const ACTION_SYMBOL: Record<AccountAction, string> = {
  switch: "arrow.triangle.2.circlepath",
  hold: "pause.circle",
  unhold: "play.circle",
  prefer: "star",
  autoIgnite: "flame",
  reset: "ticket",
  rename: "pencil",
  remove: "trash",
};

function actionTitle(action: AccountAction, row: AccountRowModel): string {
  switch (action) {
    case "switch":
      return "Switch to this account";
    case "hold":
      return "Hold";
    case "unhold":
      return "Release hold";
    case "prefer":
      return row.preferred ? "Unstar" : "Star (pick first)";
    case "autoIgnite":
      return row.autoIgnite ? "Stop keeping warm" : "Keep warm (restart 5h window)";
    case "reset":
      return "Use a banked reset";
    case "rename":
      return "Rename…";
    case "remove":
      return "Remove…";
  }
}

/** The confirmation a remove shows: the credential leaves the engine for good. */
export function removeConfirmation(
  row: AccountRowModel,
  fleetTitle: string,
): { readonly title: string; readonly message: string } {
  return {
    title: `Remove ${row.label} from ${fleetTitle}?`,
    message: `Deletes ${row.email}'s credential from the engine. Signing in again adds it back.`,
  };
}

/** The confirmation a switch shows before it runs: the Mac's live sessions
    move to the new account, which is why it is not a silent tap. */
export function switchConfirmation(
  row: AccountRowModel,
  fleetTitle: string,
): { readonly title: string; readonly message: string } {
  return {
    title: `Switch ${fleetTitle} to ${row.label}?`,
    message: "Every live session on the Mac continues on this account.",
  };
}

/** The confirm before a banked reset is spent: the provider gives none back. */
export function resetConfirmation(
  row: AccountRowModel,
  kind?: string,
): {
  readonly title: string;
  readonly message: string;
} {
  const offer: AccountResetOffer | null =
    kind === undefined || row.resets === null
      ? null
      : (resetOffers(row.resets).find((candidate) => candidate.kind === kind) ?? null);
  return {
    title: `Use ${offer?.title ? `a ${offer.title} reset` : "a reset"} on ${row.label}?`,
    message: resetOfferEffect(offer),
  };
}

/** The row's resets line: the count, and what stops the next one (each
    kind's, named, on a split bank). */
export function resetsLine(resets: AccountResetsModel): string {
  if (resets.kinds.length > 0) {
    const holds = resetOffers(resets).flatMap((offer) => {
      const hold = resetHoldText(offer);
      return hold === null ? [] : [`${offer.title}: ${hold}`];
    });
    return [resetsSummary(resets), ...holds].join(" · ");
  }
  const hold = resetHoldText(resets);
  return hold === null ? resetsSummary(resets) : `${resetsSummary(resets)} · ${hold}`;
}

/** Pills after the label, in a fixed order so rows stay comparable. */
export function rowBadges(
  row: AccountRowModel,
): ReadonlyArray<"active" | "next" | "held" | "starred" | "warm"> {
  const badges: Array<"active" | "next" | "held" | "starred" | "warm"> = [];
  if (row.active) badges.push("active");
  if (row.next) badges.push("next");
  if (row.held) badges.push("held");
  if (row.preferred) badges.push("starred");
  if (row.autoIgnite) badges.push("warm");
  return badges;
}

/** How loud a usage bar reads: full bars are the ones about to rate-limit. */
export function windowTone(pct: number): "calm" | "warm" | "hot" {
  if (pct >= 90) return "hot";
  if (pct >= 70) return "warm";
  return "calm";
}

/** The sentence a failed command shows in its row. A relaunching app is not a
    failure: the next snapshot will carry the result. */
export function commandFailureMessage(cause: Cause.Cause<unknown>): string {
  const error = Cause.squash(cause) as {
    readonly _tag?: string;
    readonly error?: string;
    readonly restarting?: boolean;
    readonly message?: string;
    readonly cause?: unknown;
  } | null;
  if (error && error._tag === "InfinitusCommandFailed") {
    if (error.restarting === true)
      return "Infinitus is relaunching; the change lands with the next update.";
    return error.error && error.error.trim().length > 0
      ? error.error
      : "Infinitus refused the command.";
  }
  if (error && error._tag === "InfinitusUnavailable") {
    // A reply that outlived the socket's budget is late, not absent (#1481).
    if (error.cause === "timeout") return INFINITUS_COMMAND_TIMEOUT_MESSAGE;
    return "Infinitus is not running on this Mac.";
  }
  return error && typeof error.message === "string" && error.message.trim().length > 0
    ? error.message
    : "The command did not reach the Mac.";
}

/** Whether this phone can sign an account into the fleet: the Mac's build runs the sign-in
    without a window (`signin-begin`) and the fleet can add one (`addOAuth` / `addCurrent`).
    The older `add` hand-off puts the sign-in on the Mac's own screen, so the phone skips it. */
export function fleetSignsInFromPhone(
  snapshot: InfinitusSnapshot,
  section: Pick<FleetSectionModel, "canAdd" | "adoptsLogin">,
): boolean {
  return fleetSignInGate({
    shellOAuth: false,
    offers: snapshotOffersSignIn(snapshot),
    inApp: true,
    offersAdd: snapshotOffersAdd(snapshot),
    canAdd: section.canAdd,
    adoptsLogin: section.adoptsLogin,
  }).inApp;
}

/** Whether a failed `signin-status` ends the flow. The app's refusal does; a dropped socket
    while the phone was in the browser does not, and the next poll asks again. */
export function signInPollFailureEnds(cause: Cause.Cause<unknown>): boolean {
  const error = Cause.squash(cause) as {
    readonly _tag?: string;
    readonly restarting?: boolean;
  } | null;
  return error?._tag === "InfinitusCommandFailed" && error.restarting !== true;
}
