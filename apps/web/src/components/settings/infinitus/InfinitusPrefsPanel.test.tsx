import type { EnvironmentPresentation } from "../../../state/environments";
import { InfinitusCommandFailed, type InfinitusSnapshot } from "@infinitus/contracts/infinitus";
import * as Cause from "effect/Cause";
import { StrictMode, type ReactNode } from "react";
import { create, type ReactTestRenderer } from "react-test-renderer";
import { act } from "../../../../test/reactTestRenderer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

const { fake } = vi.hoisted(() => ({
  fake: {
    capability: undefined as boolean | undefined,
    snapshot: null as InfinitusSnapshot | null,
    run: vi.fn(),
    query: vi.fn(),
  },
}));

// GT's real hooks need its browser runtime; English passes through as the app renders it.
vi.mock("gt-react", async (importOriginal) => {
  const gt = await importOriginal<typeof import("gt-react")>();
  // English with no provider: `gt` renders through `msg` (call, tagged template or
  // `({ context })` tag) and the fallback resolver.
  const render = (...args: Parameters<typeof gt.msg>): unknown => {
    const built: unknown = (gt.msg as (...a: unknown[]) => unknown)(...args);
    return typeof built === "function"
      ? (...rest: unknown[]) => gt.mFallback((built as (...a: unknown[]) => never)(...rest))
      : gt.mFallback(built as never);
  };
  return {
    ...gt,
    useGT: () => render,
    useMessages: () => gt.mFallback,
    T: ({ children }: { children: ReactNode }) => children,
    Var: ({ children }: { children: ReactNode }) => children,
  };
});
vi.mock("../../../state/environments", () => ({
  usePrimaryEnvironmentId: () => "env-1",
  usePrimaryEnvironment: () => ({
    environmentId: "env-1",
    serverConfig: {
      environment: {
        capabilities: { infinitus: fake.capability },
        platform: { os: "darwin", arch: "arm64" },
      },
    },
  }),
}));
vi.mock("../../../state/infinitus", () => ({
  infinitusEnvironment: {
    snapshot: fake.query,
    command: { label: "infinitus:command" },
    launch: { label: "infinitus:launch" },
  },
}));
vi.mock("../../../state/query", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../state/query")>()),
  useEnvironmentQuery: () => ({
    data: fake.snapshot,
    error: null,
    isPending: false,
    isSuccess: true,
    refresh: () => undefined,
  }),
}));
vi.mock("../../../state/use-atom-command", () => ({ useAtomCommand: () => fake.run }));
vi.mock("../../../hooks/useSettings", () => ({
  PRIMARY_SETTINGS_UNAVAILABLE_MESSAGE: "Connect to an environment",
  usePrimarySettingsAvailable: () => true,
}));
// Tooltips (the reset affordance's) reach into floating-ui, which wants a
// window the unit environment does not have.
vi.mock("../../ui/tooltip", () => ({
  Tooltip: ({ children }: { children: ReactNode }) => children,
  TooltipTrigger: ({ render }: { render?: ReactNode }) => render ?? null,
  TooltipPopup: () => null,
}));
vi.mock("../settingsLayout", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../settingsLayout")>()),
  SettingsPageContainer: ({ children }: { children: ReactNode }) => children,
}));

import { InfinitusPrefsPanel, RestartConfirmDialog } from "./InfinitusPrefsPanel";

const CATALOG = {
  sections: [{ slug: "display", name: "Display" }],
  prefs: [
    {
      key: "title_icon_only",
      type: "bool" as const,
      default: false,
      value: false,
      section: "display",
      effect: "live" as const,
    },
    {
      key: "popup_layout",
      type: "string" as const,
      default: "wide",
      value: "stacked",
      section: "display",
      effect: "live" as const,
      choices: ["wide", "stacked", "hstack"],
    },
    {
      key: "engine_swapd_enabled",
      type: "bool" as const,
      default: true,
      value: true,
      section: "display",
      effect: "restart" as const,
    },
    {
      key: "fork_server_port",
      type: "int" as const,
      default: 3773,
      value: 3773,
      section: "display",
      effect: "live" as const,
    },
  ],
};

function snapshot(
  overrides: {
    readonly available?: boolean;
    readonly unavailableReason?: string;
    // Explicitly absent is the case a build without the `prefs` command shows.
    readonly prefs?: typeof CATALOG | undefined;
  } = {},
): InfinitusSnapshot {
  return {
    available: true,
    fleets: [],
    commands: [],
    prefs: CATALOG,
    ...overrides,
  } as InfinitusSnapshot;
}

/** PREF_COPY's wording for `engine_swapd_enabled`, the restart-effect row. */
const SWAPD_LABEL = "swapd engine on (swaps the login under each provider's CLI)";

let renderer: ReactTestRenderer | undefined;

beforeEach(() => {
  fake.query.mockReset().mockReturnValue(null);
  fake.capability = true;
  fake.snapshot = snapshot();
  fake.run = vi.fn().mockResolvedValue({ _tag: "Success", value: { result: {} } });
});

afterEach(async () => {
  await act(() => renderer?.unmount());
  renderer = undefined;
});

async function renderPanel(lead?: ReactNode, environment?: EnvironmentPresentation | null) {
  await act(() => {
    renderer = create(
      <StrictMode>
        <InfinitusPrefsPanel
          {...(environment !== undefined ? { environment } : {})}
          sectionSlugs={["display"]}
          title="Infinitus"
          lead={lead}
        />
      </StrictMode>,
    );
  });
  return renderer!;
}

function rendered(): string {
  return JSON.stringify(renderer!.toJSON());
}

function control(label: string) {
  return renderer!.root.findAll(
    (node) =>
      typeof node.type !== "string" &&
      (node.props as { "aria-label"?: string })["aria-label"] === label,
  )[0]!;
}

describe("InfinitusPrefsPanel states", () => {
  it("says nothing to edit when the server reaches no Infinitus", async () => {
    fake.capability = undefined;
    await renderPanel();
    expect(rendered()).toContain("does not reach an Infinitus app");
  });

  it("draws the lead slot whatever the app's state, since it is not the app's", async () => {
    fake.capability = undefined;
    await renderPanel(<p>lead-card</p>);
    expect(rendered()).toContain("lead-card");
    act(() => renderer?.unmount());
    fake.capability = true;
    await renderPanel(<p>lead-card</p>);
    expect(rendered()).toContain("lead-card");
    expect(rendered()).toContain("Show only the icon");
  });

  it("waits while the first snapshot is still coming", async () => {
    fake.snapshot = null;
    await renderPanel();
    expect(rendered()).toContain("Reading the Infinitus app…");
  });

  it("names the reason the socket gave when the app is not answering", async () => {
    fake.snapshot = snapshot({
      available: false,
      unavailableReason: "no socket at /tmp/infinitus.sock",
      prefs: undefined,
    });
    await renderPanel();
    expect(rendered()).toContain("no socket at /tmp/infinitus.sock");
    // A Mac server can be asked to open the app from here (#654).
    expect(rendered()).toContain("Launch Infinitus");
  });

  it("offers no launch while the catalog is only loading", async () => {
    fake.snapshot = null;
    await renderPanel();
    expect(rendered()).not.toContain("Launch Infinitus");
  });

  it("says which build a preference catalog needs", async () => {
    fake.snapshot = snapshot({ prefs: undefined });
    await renderPanel();
    expect(rendered()).toContain("no preference catalog (needs ≥ a6a18a94d)");
  });

  it("writes a numeric pref without thousands grouping", async () => {
    await renderPanel();
    const input = renderer!.root
      .findAllByType("input")
      .find((node) => node.props["aria-label"] === "Server port");
    // A port is an identifier, not a quantity: the locale's grouping would
    // put "3,773" in a field the user has to read back and retype.
    expect(input?.props.value).toBe("3773");
  });

  it("draws the catalog's own rows and marks the ones off their default", async () => {
    await renderPanel();
    const output = rendered();
    expect(output).toContain("Show only the icon");
    expect(output).toContain("Popup layout");
    // popup_layout is "stacked" while the app's default is "wide".
    expect(output).toContain("Default: Wide rows");
  });
});

describe("InfinitusPrefsPanel selected environment", () => {
  const secondary = {
    environmentId: "env-2",
    label: "Remote Mac",
    serverConfig: {
      environment: {
        capabilities: { infinitus: true },
        platform: { os: "darwin", arch: "arm64" },
      },
    },
  } as EnvironmentPresentation;

  it("reads and changes preferences on the selected host", async () => {
    await renderPanel(undefined, secondary);
    expect(fake.query).toHaveBeenCalledWith({ environmentId: "env-2", input: {} });
    await act(async () => {
      (
        control("Show only the icon").props as { onCheckedChange: (next: boolean) => void }
      ).onCheckedChange(true);
    });
    expect(fake.run).toHaveBeenCalledWith({
      environmentId: "env-2",
      input: { command: "prefs", args: ["set", "title_icon_only", "true"], options: {} },
    });
  });

  it("launches the app on the selected host when its socket is unavailable", async () => {
    fake.snapshot = snapshot({ available: false, prefs: undefined });
    await renderPanel(undefined, secondary);
    const button = renderer!.root
      .findAllByType("button")
      .find((node) => node.children.includes("Launch Infinitus"));
    expect(button).toBeDefined();
    await act(async () => {
      button!.props.onClick();
    });
    expect(fake.run).toHaveBeenCalledWith({ environmentId: "env-2", input: {} });
  });

  it("never falls back to the primary host when the selected host disappears", async () => {
    await renderPanel(undefined, null);
    expect(fake.query).not.toHaveBeenCalled();
    expect(rendered()).not.toContain("Show only the icon");
    expect(rendered()).not.toContain("Launch Infinitus");
    expect(fake.run).not.toHaveBeenCalled();
  });
});

describe("InfinitusPrefsPanel writes", () => {
  it("sends prefs set with the value as JSON", async () => {
    await renderPanel();
    await act(async () => {
      (
        control("Show only the icon").props as { onCheckedChange: (next: boolean) => void }
      ).onCheckedChange(true);
    });
    expect(fake.run).toHaveBeenCalledWith({
      environmentId: "env-1",
      input: { command: "prefs", args: ["set", "title_icon_only", "true"], options: {} },
    });
  });

  it("never re-sends the value the row already shows", async () => {
    await renderPanel();
    await act(async () => {
      (
        control("Show only the icon").props as { onCheckedChange: (next: boolean) => void }
      ).onCheckedChange(false);
    });
    expect(fake.run).not.toHaveBeenCalled();
  });

  it("holds a restart-effect write until the relaunch is confirmed", async () => {
    await renderPanel();
    await act(async () => {
      (control(SWAPD_LABEL).props as { onCheckedChange: (next: boolean) => void }).onCheckedChange(
        false,
      );
    });
    expect(fake.run).not.toHaveBeenCalled();

    const dialog = renderer!.root.findByType(RestartConfirmDialog);
    expect(dialog.props.pending).not.toBeNull();
    await act(async () => {
      dialog.props.onConfirm();
    });
    expect(fake.run).toHaveBeenCalledWith({
      environmentId: "env-1",
      input: { command: "prefs", args: ["set", "engine_swapd_enabled", "false"], options: {} },
    });
  });

  it("shows the app's own refusal under the row", async () => {
    fake.run = vi.fn().mockResolvedValue({
      _tag: "Failure",
      cause: Cause.fail(
        new InfinitusCommandFailed({
          command: "prefs",
          error: "unknown pref title_icon_only",
          restarting: false,
        }),
      ),
    });
    await renderPanel();
    await act(async () => {
      (
        control("Show only the icon").props as { onCheckedChange: (next: boolean) => void }
      ).onCheckedChange(true);
    });
    expect(rendered()).toContain("unknown pref title_icon_only");
  });

  it("stops waiting for a relaunch the app refused to start", async () => {
    fake.run = vi.fn().mockResolvedValue({
      _tag: "Failure",
      cause: Cause.fail(
        new InfinitusCommandFailed({
          command: "prefs",
          error: "swapd is not installed",
          restarting: false,
        }),
      ),
    });
    await renderPanel();
    await act(async () => {
      (control(SWAPD_LABEL).props as { onCheckedChange: (next: boolean) => void }).onCheckedChange(
        false,
      );
    });
    await act(async () => {
      renderer!.root.findByType(RestartConfirmDialog).props.onConfirm();
    });
    const output = rendered();
    expect(output).toContain("swapd is not installed");
    expect(output).not.toContain("Infinitus is relaunching");
  });
});
