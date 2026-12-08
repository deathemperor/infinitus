import {
  type AccountAction,
  type AccountRowModel,
  type FleetSectionModel,
  type RowFlip,
  withFlip,
} from "@infinitus/client-runtime/state/infinitusAccounts";
import type { ExhaustedBandModel } from "@infinitus/client-runtime/state/infinitusExhausted";
import {
  fleetSignInGate,
  signInBusy,
  signInEnded,
  signInPasteField,
  signInStatusText,
  type SignInFlow,
} from "@infinitus/client-runtime/state/infinitusSignIn";

import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { AccountRow } from "./AccountRow";
import {
  addAccountBusy,
  addAccountButtonLabel,
  addAccountStatus,
  type AddAccountFlow,
} from "./addAccount.logic";
import { ExhaustedBand } from "./ExhaustedBand";
import { fleetProvider } from "./providerMark";

/** The in-app sign-in (#677) as the page hands it to a fleet: whether the
    build offers it, whether this client can show it, the flow on this fleet. */
export interface FleetSignIn {
  readonly offers: boolean;
  readonly inApp: boolean;
  /** This shell can run the fleet's own `add-oauth` itself (#1213). Decided
      per fleet: it needs the engine whose sign-in is a loopback flow. */
  readonly shellOAuth: boolean;
  readonly flow: SignInFlow | null;
  readonly onStart: (target: AccountRowModel | null) => void;
  readonly onCancel: () => void;
  readonly onSubmitCode: (code: string) => void;
}

/** One engine's fleet: what it is, the warning it carries, and its accounts. */
export function FleetSection({
  section,
  band,
  pending,
  flips,
  failure,
  offersAdd,
  addFlow,
  signInRunning,
  signIn,
  onAction,
  onAdd,
}: {
  readonly section: FleetSectionModel;
  /** The all-exhausted band, when every unheld account is at a limit. */
  readonly band: ExhaustedBandModel | null;
  readonly pending: ReadonlyArray<{ readonly number: number; readonly action: AccountAction }>;
  /** Toggles pressed and not yet confirmed, drawn on their rows (#1481). */
  readonly flips: ReadonlyArray<RowFlip>;
  readonly failure: { readonly number: number; readonly message: string } | null;
  /** The running build lists the `add` verb at all. */
  readonly offersAdd: boolean;
  /** The sign-in the page started on this fleet, if any. */
  readonly addFlow: AddAccountFlow | null;
  /** The app's word that some sign-in is running right now. */
  readonly signInRunning: boolean;
  readonly signIn: FleetSignIn;
  readonly onAction: (row: AccountRowModel, action: AccountAction, alias?: string) => void;
  /** Starts the fleet's sign-in: a new account, or the row to sign in again as. */
  readonly onAdd: (target: AccountRowModel | null) => void;
}) {
  // The shell's own engine sign-in outranks all (#1213: no code to paste, no app build to wait
  // for). Then the in-app sign-in when the build has it (#677, every client since #747); an older
  // build keeps the sign-in on the Mac (#672). The first two share this fleet's flow and render the
  // same way, so share the branch; `signInRunning` is the app's word about its own flow.
  const { inApp, canAdd } = fleetSignInGate({
    shellOAuth: signIn.shellOAuth,
    offers: signIn.offers,
    inApp: signIn.inApp,
    offersAdd,
    canAdd: section.canAdd,
    adoptsLogin: section.adoptsLogin,
  });
  const appBusy = !signIn.shellOAuth && signInRunning;
  const busy = inApp ? signInBusy(signIn.flow) || appBusy : addAccountBusy(addFlow, signInRunning);
  const status = inApp
    ? signIn.flow === null
      ? appBusy
        ? "A sign-in is already running in Infinitus."
        : null
      : signInStatusText(signIn.flow)
    : canAdd
      ? addAccountStatus(addFlow, signInRunning)
      : null;
  const failed = inApp ? signIn.flow?.phase === "failed" : addFlow?.phase.kind === "failed";
  const onStart = inApp ? signIn.onStart : onAdd;
  const pasteField = inApp ? signInPasteField(signIn.flow) : null;
  const codeField = pasteField === null ? null : signIn.flow;
  const cancellable = inApp && signIn.flow !== null && !signInEnded(signIn.flow.phase);
  /** The provider's page to open from this device, while the flow waits for it. */
  const signInUrl = cancellable && signIn.flow?.url != null ? signIn.flow.url : null;
  const Mark = fleetProvider(section.provider).mark;
  return (
    <section className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        {Mark === null ? null : <Mark className="size-4 shrink-0" aria-hidden />}
        <h3 className="font-medium text-foreground text-sm">{section.title}</h3>
        {canAdd || inApp ? (
          <Button
            className="ms-auto"
            size="xs"
            variant="outline"
            aria-label={`${addAccountButtonLabel(null)}: ${section.title}`}
            aria-busy={busy}
            disabled={busy}
            onClick={() => onStart(null)}
          >
            {(inApp ? signIn.flow !== null : addFlow !== null) && busy ? (
              <Spinner className="size-3" />
            ) : null}
            {addAccountButtonLabel(null)}
          </Button>
        ) : null}
        {cancellable ? (
          <Button
            size="xs"
            variant="ghost"
            aria-label={`Cancel sign-in: ${section.title}`}
            onClick={signIn.onCancel}
          >
            Cancel
          </Button>
        ) : null}
      </div>
      {signInUrl === null ? null : (
        <a
          href={signInUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs underline underline-offset-2"
          aria-label={`Open the sign-in page: ${section.title}`}
        >
          Open the sign-in page
        </a>
      )}
      {section.caveat === null ? null : (
        <p className="text-muted-foreground text-xs">{section.caveat}</p>
      )}
      {status === null ? null : (
        <p
          role="status"
          className={failed ? "text-destructive text-xs" : "text-muted-foreground text-xs"}
        >
          {status}
        </p>
      )}
      {codeField === null || pasteField === null ? null : (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            // Duck-typed, not `instanceof HTMLInputElement`: the unit suite
            // runs in node, where that global does not exist.
            const field = event.currentTarget.elements.namedItem("code");
            if (field !== null && "value" in field && typeof field.value === "string") {
              signIn.onSubmitCode(field.value);
              field.value = "";
            }
          }}
        >
          {/* A secret (#747): masked, never remembered, cleared on submit. The
              address the browser ended on carries the code in its query, so
              it is one too. */}
          <input
            name="code"
            type="password"
            autoComplete="off"
            spellCheck={false}
            aria-label={`Sign-in ${pasteField}: ${section.title}`}
            placeholder={
              pasteField === "code" ? "Paste the code" : "Paste the address the browser ended on"
            }
            disabled={codeField.codeBusy}
            className="h-7 min-w-0 flex-1 rounded-md border bg-background px-2 font-mono text-xs"
          />
          <Button
            type="submit"
            size="xs"
            disabled={codeField.codeBusy}
            aria-busy={codeField.codeBusy}
          >
            {codeField.codeBusy ? <Spinner className="size-3" /> : null}
            {pasteField === "code" ? "Submit code" : "Submit address"}
          </Button>
          {codeField.codeError === null ? null : (
            <p role="alert" className="basis-full text-destructive text-xs">
              {codeField.codeError}
            </p>
          )}
        </form>
      )}
      {section.rows.length === 0 ? (
        // A fleet the engine manages but holds nothing in: the day swapd is
        // installed (#1319). The header alone reads as broken, so say what
        // Add account does here — the shell's browser sign-in, the app's
        // flow, or adopting the login the Mac's Claude Code holds.
        <p className="text-muted-foreground text-xs">
          {emptyFleetHint(inApp, canAdd, signIn.shellOAuth, section)}
        </p>
      ) : null}
      {band === null ? null : <ExhaustedBand band={band} />}
      <div className="flex flex-col">
        {section.rows.map((source) => {
          // A second press toggles from what the row shows, not from the
          // snapshot it is still waiting on.
          const row = withFlip(
            source,
            flips.find((flip) => flip.number === source.number),
          );
          // Hold and unhold are one button: the flip has already swapped which
          // of the two the row offers, and the spinner belongs on that one.
          const asked = pending.find((entry) => entry.number === row.number)?.action ?? null;
          const pendingAction =
            asked === "hold" || asked === "unhold"
              ? (row.actions.find((action) => action === "hold" || action === "unhold") ?? asked)
              : asked;
          return (
            <AccountRow
              key={row.number}
              row={row}
              pendingAction={pendingAction}
              failure={failure?.number === row.number ? failure.message : null}
              onAction={(action, alias) => onAction(row, action, alias)}
              onRelogin={(canAdd || inApp) && row.reloginNeeded ? () => onStart(row) : undefined}
              reloginBusy={busy}
            />
          );
        })}
      </div>
    </section>
  );
}

/** What "Add account" does on a fleet with no accounts, so the empty header
    is a first step and not a dead end. */
function emptyFleetHint(
  inApp: boolean,
  canAdd: boolean,
  shellOAuth: boolean,
  section: Pick<FleetSectionModel, "adoptsLogin" | "provider">,
): string {
  if (canAdd && section.adoptsLogin)
    return `No accounts yet. Add account adopts the login ${fleetProvider(section.provider).label} on the Mac holds.`;
  if (inApp && shellOAuth) return "No accounts yet. Add account signs one in through your browser.";
  if (inApp) return "No accounts yet. Add account starts the provider's sign-in.";
  if (canAdd) return "No accounts yet. Add account adopts the login Claude Code on the Mac holds.";
  return "No accounts yet. Add one from the Infinitus desktop app on the owning Mac.";
}
