import {
  type AccountRowModel,
  INFINITUS_COMMAND_TIMEOUT_MESSAGE,
} from "@infinitus/client-runtime/state/infinitusAccounts";
import { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { InfinitusSnapshot } from "@infinitus/contracts/infinitus";
import * as Cause from "effect/Cause";
import { describe, expect, it } from "vite-plus/test";

import {
  commandFailureMessage,
  fleetSignsInFromPhone,
  infinitusMacs,
  exhaustedCopy,
  macAccountsModel,
  rowBadges,
  resetConfirmation,
  resetsLine,
  rowMenuActions,
  rowMenuChoice,
  removeConfirmation,
  signInPollFailureEnds,
  switchConfirmation,
  windowTone,
} from "./accountsRoute.logic";

const macId = EnvironmentId.make("mac-1");
const NOW = Date.parse("2026-09-11T08:00:00Z");
const RESET = "2026-09-11T10:30:00.000Z";
/** Every account at its 5h limit until RESET. */
const exhaustedSnapshot: InfinitusSnapshot = {
  available: true,
  fleets: [
    {
      key: "swapd/claude",
      engineID: "swapd",
      provider: "claude",
      capabilities: ["switch"],
      activeNumber: 1,
      accounts: [
        {
          number: 1,
          alias: "death1",
          email: "one@example.com",
          isOrganization: false,
          active: true,
          usageStatus: "limited",
          usage: { fiveHour: { pct: 100, resetsAt: RESET } },
        },
      ],
    },
  ],
  commands: [],
};
const plainId = EnvironmentId.make("server-2");

const row: AccountRowModel = {
  number: 2,
  label: "death4",
  plan: "Max 20×",
  active: false,
  next: true,
  preferred: false,
  autoIgnite: false,
  held: false,
  windows: [],
  scoped: [],
  resets: null,
  freshness: "updated just now",
  actions: ["switch", "hold", "prefer", "rename"],
  reloginNeeded: false,
  email: "one@example.com",
};

const readySnapshot: InfinitusSnapshot = {
  available: true,
  fleets: [
    {
      key: "swapd/claude",
      engineID: "swapd",
      provider: "claude",
      capabilities: ["switch"],
      accounts: [
        {
          number: 1,
          email: "one@example.com",
          isOrganization: false,
          active: true,
          usageStatus: "ok",
        },
      ],
    },
  ],
  commands: [],
};

describe("infinitusMacs", () => {
  it("lists only the environments advertising the capability, with their connection", () => {
    const configs = new Map([
      [macId, { environment: { capabilities: { infinitus: true } } }],
      [plainId, { environment: { capabilities: {} } }],
    ]);
    const presentations = new Map([
      [macId, { entry: { target: { label: "Studio" } }, connection: { phase: "connecting" } }],
      [plainId, { entry: { target: { label: "Box" } }, connection: { phase: "connected" } }],
    ]);
    expect(infinitusMacs(configs, presentations)).toEqual([
      { environmentId: macId, label: "Studio", connected: false },
    ]);
  });

  it("skips an environment whose config has not arrived", () => {
    const presentations = new Map([
      [macId, { entry: { target: { label: "Studio" } }, connection: { phase: "connected" } }],
    ]);
    expect(infinitusMacs(new Map(), presentations)).toEqual([]);
  });
});

describe("macAccountsModel", () => {
  it("is loading before the first snapshot", () => {
    expect(macAccountsModel(null, NOW)).toMatchObject({ state: "loading", sections: [] });
  });

  it("carries the app's reason when it is unavailable", () => {
    const model = macAccountsModel(
      {
        available: false,
        unavailableReason: "the socket refused the connection",
        fleets: [],
        commands: [],
      },
      NOW,
    );
    expect(model.state).toBe("unavailable");
    expect(model.unavailableReason).toBe("the socket refused the connection");
  });

  it("is empty with no fleets and ready with one section per fleet", () => {
    expect(macAccountsModel({ ...readySnapshot, fleets: [] }, NOW).state).toBe("empty");
    const model = macAccountsModel(readySnapshot, NOW);
    expect(model.state).toBe("ready");
    expect(model.sections.map((section) => section.title)).toEqual(["claude (swapd)"]);
    expect(model.forecast).toBeNull();
  });
});

describe("rowMenuActions", () => {
  it("mirrors the row's actions in order, wording prefer by its current side", () => {
    expect(rowMenuActions(row, { canPrompt: true }).map((action) => action.title)).toEqual([
      "Switch to this account",
      "Hold",
      "Star (pick first)",
      "Rename…",
    ]);
    expect(
      rowMenuActions({ ...row, preferred: true, actions: ["prefer"] }, { canPrompt: true })[0]
        ?.title,
    ).toBe("Unstar");
    expect(rowMenuActions({ ...row, actions: ["unhold"] }, { canPrompt: true })[0]?.title).toBe(
      "Release hold",
    );
  });

  it("drops rename where no text prompt exists, and offers nothing for a row with no actions", () => {
    expect(rowMenuActions(row, { canPrompt: false }).map((action) => action.id)).toEqual([
      "switch",
      "hold",
      "prefer",
    ]);
    expect(rowMenuActions({ ...row, actions: [] }, { canPrompt: true })).toEqual([]);
  });
});

describe("row presentation", () => {
  it("names the remove confirmation after the account and the fleet", () => {
    const copy = removeConfirmation({ ...row, label: "spare", email: "two@example.com" }, "Claude");
    expect(copy.title).toBe("Remove spare from Claude?");
    expect(copy.message).toContain("two@example.com");
  });

  it("names the switch confirmation after the fleet and the account", () => {
    expect(switchConfirmation(row, "claude").title).toBe("Switch claude to death4?");
  });

  it("words keep-warm by its current side", () => {
    expect(rowMenuActions({ ...row, actions: ["autoIgnite"] }, { canPrompt: true })[0]?.title).toBe(
      "Keep warm (restart 5h window)",
    );
    expect(
      rowMenuActions({ ...row, autoIgnite: true, actions: ["autoIgnite"] }, { canPrompt: true })[0]
        ?.title,
    ).toBe("Stop keeping warm");
  });

  it("offers a reset only while nothing holds it, and words the row's line (#1554)", () => {
    const free = {
      available: 1,
      total: 1,
      label: null,
      endsAt: null,
      hold: null,
      holdUntil: null,
      kinds: [],
    };
    expect(
      rowMenuActions({ ...row, resets: free, actions: ["reset"] }, { canPrompt: true }).map(
        (action) => action.id,
      ),
    ).toEqual(["reset"]);
    const cooling = { ...free, hold: "cooldown" as const };
    expect(
      rowMenuActions({ ...row, resets: cooling, actions: ["reset"] }, { canPrompt: true }),
    ).toEqual([]);
    expect(resetsLine(free)).toBe("1 of 1 reset banked");
    expect(resetsLine({ ...free, total: 2, hold: "notAtLimit" })).toBe(
      "1 of 2 resets banked · Usable once the account hits a limit",
    );
    expect(resetConfirmation(row).title).toBe("Use a reset on death4?");
  });

  it("offers each kind of a split bank on its own, by name", () => {
    const kind = (name: string, title: string, hold: "notAtLimit" | null) => ({
      kind: name,
      title,
      available: 1,
      total: 1,
      label: null,
      endsAt: null,
      hold,
      holdUntil: null,
    });
    const resets = {
      available: 2,
      total: 2,
      label: null,
      endsAt: null,
      hold: null,
      holdUntil: null,
      kinds: [kind("weekly", "Weekly", null), kind("fable", "Fable", "notAtLimit")],
    };
    const split = { ...row, resets, actions: ["reset" as const] };
    expect(rowMenuActions(split, { canPrompt: true }).map((action) => action.id)).toEqual([
      "reset:weekly",
    ]);
    expect(rowMenuChoice("reset:weekly")).toEqual({ action: "reset", kind: "weekly" });
    expect(rowMenuChoice("reset:a:b")).toEqual({ action: "reset", kind: "a:b" });
    expect(rowMenuChoice("hold")).toEqual({ action: "hold", kind: undefined });
    expect(resetsLine(resets)).toBe(
      "Weekly 1 of 1 · Fable 1 of 1 banked · Fable: Usable once the account hits a limit",
    );
    const fable = { ...split, resets: { ...resets, kinds: [kind("fable", "Fable", null)] } };
    expect(resetConfirmation(fable, "fable")).toEqual({
      title: "Use a Fable reset on death4?",
      message:
        "This spends one of the account's banked Fable resets and returns what Fable used to its weekly limit. The provider does not give it back.",
    });
  });

  it("orders badges active, next, held, starred, warm", () => {
    expect(rowBadges({ ...row, autoIgnite: true })).toEqual(["next", "warm"]);
    expect(rowBadges({ ...row, active: true, held: true, preferred: true })).toEqual([
      "active",
      "next",
      "held",
      "starred",
    ]);
    expect(rowBadges({ ...row, next: false })).toEqual([]);
  });

  it("grades a window by how full it is", () => {
    expect(windowTone(12)).toBe("calm");
    expect(windowTone(70)).toBe("warm");
    expect(windowTone(90)).toBe("hot");
  });
});

describe("commandFailureMessage", () => {
  it("quotes a refused command and reads a relaunch as pending, not failed", () => {
    expect(
      commandFailureMessage(
        Cause.fail({ _tag: "InfinitusCommandFailed", error: "no such account", restarting: false }),
      ),
    ).toBe("no such account");
    expect(
      commandFailureMessage(
        Cause.fail({ _tag: "InfinitusCommandFailed", error: "", restarting: true }),
      ),
    ).toMatch(/relaunching/);
  });

  it("names an unreachable app and falls back to the error's own message", () => {
    expect(
      commandFailureMessage(Cause.fail({ _tag: "InfinitusUnavailable", path: "/x", cause: "y" })),
    ).toBe("Infinitus is not running on this Mac.");
    expect(
      commandFailureMessage(
        Cause.fail({ _tag: "InfinitusUnavailable", path: "/x", cause: "timeout" }),
      ),
    ).toBe(INFINITUS_COMMAND_TIMEOUT_MESSAGE);
    expect(commandFailureMessage(Cause.fail(new Error("socket hung up")))).toBe("socket hung up");
    expect(commandFailureMessage(Cause.fail(new Error("   ")))).toBe(
      "The command did not reach the Mac.",
    );
  });
});

describe("sign-in from the phone", () => {
  it("runs only the Mac's windowless sign-in, on a fleet that can add", () => {
    const commands = (names: ReadonlyArray<string>): InfinitusSnapshot => ({
      ...readySnapshot,
      commands: names.map((name) => ({ name })) as never,
    });
    expect(
      fleetSignsInFromPhone(commands(["signin-begin"]), { canAdd: true, adoptsLogin: false }),
    ).toBe(true);
    expect(
      fleetSignsInFromPhone(commands(["signin-begin"]), { canAdd: false, adoptsLogin: false }),
    ).toBe(false);
    expect(
      fleetSignsInFromPhone(commands(["signin-begin"]), { canAdd: true, adoptsLogin: true }),
    ).toBe(false);
    // An older build has only `add`, which puts the sign-in on the Mac's own screen.
    expect(fleetSignsInFromPhone(commands(["add"]), { canAdd: true, adoptsLogin: false })).toBe(
      false,
    );
  });

  it("gives up polling on the app's refusal, not on a dropped socket", () => {
    expect(
      signInPollFailureEnds(
        Cause.fail({ _tag: "InfinitusCommandFailed", error: "no such flow", restarting: false }),
      ),
    ).toBe(true);
    expect(
      signInPollFailureEnds(
        Cause.fail({ _tag: "InfinitusCommandFailed", error: "", restarting: true }),
      ),
    ).toBe(false);
    expect(
      signInPollFailureEnds(Cause.fail({ _tag: "InfinitusUnavailable", path: "/x", cause: "y" })),
    ).toBe(false);
    expect(signInPollFailureEnds(Cause.fail(new Error("socket hung up")))).toBe(false);
  });
});

describe("exhausted band (#706)", () => {
  it("the model carries a band only for a fleet whose every account is at a limit", () => {
    expect(macAccountsModel(readySnapshot, NOW).bands.size).toBe(0);
    const bands = macAccountsModel(exhaustedSnapshot, NOW).bands;
    expect(bands.get("swapd/claude")).toEqual({
      revivalAt: RESET,
      revivesFirst: "death1",
      model: null,
    });
    // Past the reset the reading belongs to a window that rolled: no band.
    expect(macAccountsModel(exhaustedSnapshot, Date.parse(RESET) + 1).bands.size).toBe(0);
  });

  it("the copy names the revival and who comes back first", () => {
    const time = new Date(RESET).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const plan = { model: null };
    expect(exhaustedCopy({ revivalAt: RESET, revivesFirst: "death1", ...plan }, NOW)).toBe(
      `All accounts exhausted · next revival ${time} (death1)`,
    );
    expect(exhaustedCopy({ revivalAt: RESET, revivesFirst: null, ...plan }, NOW)).toBe(
      `All accounts exhausted · next revival ${time}`,
    );
    expect(exhaustedCopy({ revivalAt: RESET, revivesFirst: null, ...plan }, NOW - 86_400_000)).toBe(
      `All accounts exhausted · next revival tomorrow at ${time}`,
    );
    expect(exhaustedCopy({ revivalAt: null, revivesFirst: null, ...plan }, NOW)).toBe(
      "All accounts exhausted",
    );
    // One model alone ran out: the band says which, not "exhausted".
    expect(exhaustedCopy({ revivalAt: RESET, revivesFirst: "death1", model: "Fable" }, NOW)).toBe(
      `All accounts out of Fable · next revival ${time} (death1)`,
    );
    expect(exhaustedCopy({ revivalAt: null, revivesFirst: null, model: "Fable" }, NOW)).toBe(
      "All accounts out of Fable",
    );
  });
});
