import type { AuthClientSession } from "@infinitus/contracts/auth";
import { AuthSessionId, EnvironmentId } from "@infinitus/contracts/baseSchemas";
import {
  InfinitusCommandFailed,
  InfinitusUnavailable,
  type InfinitusSnapshot,
} from "@infinitus/contracts/infinitus";
import * as HostProcess from "@infinitus/shared/HostProcess";
import { it as effectIt } from "@effect/vitest";
import * as NodeOS from "node:os";
import * as Context from "effect/Context";
import * as DateTime from "effect/DateTime";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Layer from "effect/Layer";
import * as Queue from "effect/Queue";
import * as Ref from "effect/Ref";
import * as Stream from "effect/Stream";
import * as TestClock from "effect/testing/TestClock";
import { describe, expect, it } from "vite-plus/test";

import * as EnvironmentAuth from "../../auth/EnvironmentAuth.ts";
import { ServerEnvironmentIdentity } from "../../environment/ServerEnvironment.ts";
import {
  InfinitusControlClient,
  type InfinitusControlClientShape,
  type InfinitusControlRequestInput,
} from "../Services/InfinitusControlClient.ts";
import { InfinitusService } from "../Services/Infinitus.ts";
import { InfinitusLive } from "./Infinitus.ts";
import {
  DESKTOP_CREDENTIAL_COMMAND,
  DESKTOP_CREDENTIAL_SCOPES,
  DESKTOP_CREDENTIAL_SUBJECT,
  DESKTOP_CREDENTIAL_TTL,
  HELD_REPLY_PREFIX,
  keepServerPortPublished,
  makeServerPortPublisher,
  PUBLISH_OPT_IN_ENV,
  publishedPort,
  publishOptedIn,
  publishServerPort,
  serverPortWithheldReason,
} from "./InfinitusServerPort.ts";

const ENVIRONMENT_ID = "env-this-server";

const STUB_SOCKET = "/tmp/infinitus-stub.sock";
const FAST = Duration.seconds(5);
const PROBE = Duration.seconds(15);

const manifestCommand = (name: string) => ({
  name,
  args: [],
  options: [],
  effect: "read",
  summary: `${name} for the test`,
  replyShape: "{}",
});

const manifestWith = (...commands: ReadonlyArray<string>) => ({
  schemaVersion: 1,
  commands: commands.map(manifestCommand),
});

/** The manifest of an app that takes the desktop credential (#822): the verb
    is a write whose material comes on stdin. */
const manifestWithCredential = () => ({
  schemaVersion: 1,
  commands: [
    ...["status", "fleets", "sessions", "prefs"].map(manifestCommand),
    { ...manifestCommand(DESKTOP_CREDENTIAL_COMMAND), effect: "write", stdin: "secret" },
  ],
});

/** Enough for the poll's fast cycle to call the app available. */
const pollResults = (): Record<string, unknown> => ({
  status: {
    version: "0.4.3",
    sha: "abc1234",
    socket: STUB_SOCKET,
    badge: "none",
    playground: false,
    signInRunning: false,
    engines: {},
  },
  manifest: manifestWith("status", "fleets", "sessions", "prefs"),
  fleets: [],
  prefs: { sections: [], prefs: [] },
});

interface Call {
  readonly command: string;
  readonly args: ReadonlyArray<string>;
}

/** A request that carried a secret: the verb, its options, the value. */
interface SecretCall {
  readonly command: string;
  readonly options: Readonly<Record<string, string>>;
  readonly secret: string;
}

interface ControlStubShape {
  readonly request: InfinitusControlClientShape["request"];
  readonly calls: Effect.Effect<ReadonlyArray<Call>>;
  /** Every request as sent, options included, secrets dropped. */
  readonly requests: Effect.Effect<ReadonlyArray<Omit<InfinitusControlRequestInput, "secret">>>;
  readonly secretCalls: Effect.Effect<ReadonlyArray<SecretCall>>;
  readonly setResult: (command: string, result: unknown) => Effect.Effect<void>;
  readonly removeResult: (command: string) => Effect.Effect<void>;
  /** The app refuses the command with these words (`ok: false`); null lifts it. */
  readonly setRefusal: (command: string, error: string | null) => Effect.Effect<void>;
  /** A non-null cause makes every command answer `InfinitusUnavailable`. */
  readonly setUnavailable: (cause: string | null) => Effect.Effect<void>;
}

class ControlStub extends Context.Service<ControlStub, ControlStubShape>()(
  "t3/infinitus/Layers/InfinitusServerPort.test/ControlStub",
) {}

const ControlStubLive = Layer.effect(
  ControlStub,
  Effect.gen(function* () {
    const results = yield* Ref.make<Record<string, unknown>>(pollResults());
    const refusals = yield* Ref.make<Record<string, string>>({});
    const unavailable = yield* Ref.make<string | null>(null);
    const calls = yield* Ref.make<ReadonlyArray<Call>>([]);
    const requests = yield* Ref.make<ReadonlyArray<Omit<InfinitusControlRequestInput, "secret">>>(
      [],
    );
    const secretCalls = yield* Ref.make<ReadonlyArray<SecretCall>>([]);
    const request: InfinitusControlClientShape["request"] = (input) =>
      Effect.gen(function* () {
        yield* Ref.update(calls, (previous) => [
          ...previous,
          { command: input.command, args: input.args ?? [] },
        ]);
        const { secret: _secret, ...sent } = input;
        yield* Ref.update(requests, (previous) => [...previous, sent]);
        if (input.secret !== undefined) {
          const secret = input.secret;
          yield* Ref.update(secretCalls, (previous) => [
            ...previous,
            { command: input.command, options: input.options ?? {}, secret },
          ]);
        }
        const cause = yield* Ref.get(unavailable);
        if (cause !== null) {
          return yield* new InfinitusUnavailable({ path: STUB_SOCKET, cause });
        }
        const refused = (yield* Ref.get(refusals))[input.command];
        if (refused !== undefined) {
          return yield* new InfinitusCommandFailed({
            command: input.command,
            error: refused,
            restarting: false,
          });
        }
        const scripted = yield* Ref.get(results);
        if (!Object.hasOwn(scripted, input.command)) {
          return yield* new InfinitusCommandFailed({
            command: input.command,
            error: "unknown command",
            restarting: false,
          });
        }
        return scripted[input.command];
      });
    return {
      request,
      calls: Ref.get(calls),
      requests: Ref.get(requests),
      secretCalls: Ref.get(secretCalls),
      setResult: (command, result) =>
        Ref.update(results, (previous) => ({ ...previous, [command]: result })),
      removeResult: (command) => Ref.update(results, ({ [command]: _dropped, ...rest }) => rest),
      setRefusal: (command, error) =>
        Ref.update(refusals, ({ [command]: _lifted, ...rest }) =>
          error === null ? rest : { ...rest, [command]: error },
        ),
      setUnavailable: (cause) => Ref.set(unavailable, cause),
    } satisfies ControlStubShape;
  }),
);

const stubClientLayer = (socketPath: string | null) =>
  Layer.effect(
    InfinitusControlClient,
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      return { socketPath, request: stub.request } satisfies InfinitusControlClientShape;
    }),
  );

interface IssuedInput {
  readonly subject: string | undefined;
  readonly scopes: ReadonlyArray<string> | undefined;
  readonly label: string | undefined;
  readonly ttl: Duration.Duration | undefined;
}

interface AuthStubShape {
  readonly issued: Effect.Effect<ReadonlyArray<IssuedInput>>;
  readonly revoked: Effect.Effect<ReadonlyArray<string>>;
  readonly setSessions: (sessions: ReadonlyArray<AuthClientSession>) => Effect.Effect<void>;
  readonly auth: Layer.Layer<EnvironmentAuth.EnvironmentAuth>;
}

class AuthStub extends Context.Service<AuthStub, AuthStubShape>()(
  "t3/infinitus/Layers/InfinitusServerPort.test/AuthStub",
) {}

const EXPIRES = DateTime.makeUnsafe("2026-12-10T00:00:00.000Z");

const clientSession = (sessionId: string, subject: string): AuthClientSession => ({
  sessionId: AuthSessionId.make(sessionId),
  subject,
  scopes: [],
  method: "bearer-access-token",
  client: { deviceType: "bot" },
  issuedAt: EXPIRES,
  expiresAt: EXPIRES,
  lastConnectedAt: null,
  connected: false,
  current: false,
});

/** Mints `sess-N` / `tok-N` in order and remembers what was asked and
    revoked. A minted session is an active row until revoked, as in the real
    store, so a publisher can see whether the one it holds still stands. */
const AuthStubLive = Layer.effect(
  AuthStub,
  Effect.gen(function* () {
    const issued = yield* Ref.make<ReadonlyArray<IssuedInput>>([]);
    const revoked = yield* Ref.make<ReadonlyArray<string>>([]);
    const sessions = yield* Ref.make<ReadonlyArray<AuthClientSession>>([]);
    return {
      issued: Ref.get(issued),
      revoked: Ref.get(revoked),
      setSessions: (rows) => Ref.set(sessions, rows),
      auth: Layer.mock(EnvironmentAuth.EnvironmentAuth)({
        issueSession: (input) =>
          Ref.modify(
            issued,
            (previous) =>
              [
                previous.length + 1,
                [
                  ...previous,
                  {
                    subject: input?.subject,
                    scopes: input?.scopes,
                    label: input?.label,
                    ttl: input?.ttl,
                  },
                ],
              ] as const,
          ).pipe(
            Effect.tap((n) =>
              Ref.update(sessions, (rows) => [
                ...rows,
                clientSession(`sess-${n}`, input?.subject ?? "t3"),
              ]),
            ),
            Effect.map((n) => ({
              sessionId: AuthSessionId.make(`sess-${n}`),
              token: `tok-${n}`,
              method: "bearer-access-token" as const,
              scopes: [...(input?.scopes ?? [])],
              subject: input?.subject ?? "t3",
              client: { deviceType: "bot" as const },
              expiresAt: EXPIRES,
            })),
          ),
        listSessions: () => Ref.get(sessions),
        revokeSession: (sessionId) =>
          Ref.update(revoked, (previous) => [...previous, sessionId]).pipe(
            Effect.andThen(
              Ref.update(sessions, (rows) => rows.filter((row) => row.sessionId !== sessionId)),
            ),
            Effect.as(true),
          ),
      }),
    };
  }),
);

const stubAuthLayer = Layer.unwrap(Effect.map(AuthStub, (stub) => stub.auth));

const identityLayer = Layer.succeed(
  ServerEnvironmentIdentity,
  ServerEnvironmentIdentity.of({
    getEnvironmentId: Effect.succeed(EnvironmentId.make(ENVIRONMENT_ID)),
  }),
);

const testLayer = (socketPath: string | null = STUB_SOCKET) =>
  InfinitusLive.pipe(
    Layer.provideMerge(stubClientLayer(socketPath)),
    Layer.provideMerge(stubAuthLayer),
    Layer.provideMerge(identityLayer),
    Layer.provideMerge(ControlStubLive),
    Layer.provideMerge(AuthStubLive),
  );

/** The process environment of a server the user picked (#1487). */
const optedIn = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.provideService(effect, HostProcess.Environment, { [PUBLISH_OPT_IN_ENV]: "1" });

/** The `prefs set fork_server_port …` writes, in order. */
const portWrites = (calls: ReadonlyArray<Call>) =>
  calls
    .filter((call) => call.command === "prefs" && call.args[0] === "set")
    .map((call) => call.args);

const HEARTBEAT = Duration.seconds(60);

/** A pref catalog naming `fork_server_port`, as the app reports it. */
const catalogWithPort = (value: unknown) => ({
  sections: [{ slug: "devices", name: "Devices" }],
  prefs: [
    {
      key: "fork_server_port",
      type: "int",
      default: 3773,
      value,
      section: "devices",
      effect: "live",
    },
  ],
});

/** Subscribes (which is what makes the service poll) and hands back the queue. */
const watch = Effect.fn("watch")(function* () {
  const infinitus = yield* InfinitusService;
  const queue = yield* Queue.unbounded<InfinitusSnapshot>();
  const fiber = yield* Effect.forkChild(
    Stream.runForEach(infinitus.changes(), (snapshot) => Queue.offer(queue, snapshot)),
  );
  return { queue, fiber } as const;
});

/** Lets the republish fiber, which runs behind the snapshot, get its turn. */
const settle = Effect.repeat(Effect.yieldNow, { times: 20 });

describe("serverPortWithheldReason", () => {
  const installed = {
    mode: "desktop" as const,
    devUrl: undefined,
    baseDir: "/Users/me/.t3",
    worktreeT3Home: undefined,
    controlSocketOverride: undefined,
    publishOptIn: false,
  };

  it("withholds the pref from a dev-runner or worktree server and publishes for the installed one", () => {
    expect(serverPortWithheldReason(installed)).toBeUndefined();
    expect(
      serverPortWithheldReason({ ...installed, devUrl: new URL("http://localhost:3000") }),
    ).toMatch(/dev-runner/);
    expect(
      serverPortWithheldReason({
        ...installed,
        baseDir: "/Users/me/wt/.t3",
        worktreeT3Home: "/Users/me/wt/.t3",
      }),
    ).toMatch(/worktree-local/);
    // An isolated instance (its own control socket) is never the installed
    // server, wherever its home is; an empty override is no override.
    expect(
      serverPortWithheldReason({ ...installed, controlSocketOverride: "/tmp/i3.sock" }),
    ).toMatch(/INFINITUS_CONTROL_SOCKET override/);
    expect(serverPortWithheldReason({ ...installed, controlSocketOverride: "" })).toBeUndefined();
    // A worktree checkout run against the shared home is not a worktree server.
    expect(
      serverPortWithheldReason({ ...installed, worktreeT3Home: "/Users/me/wt/.t3" }),
    ).toBeUndefined();
  });

  it("publishes from any server the opt-in names, whatever its mode or home", () => {
    const optIn = { ...installed, publishOptIn: true, mode: "web" as const };
    expect(serverPortWithheldReason({ ...optIn, baseDir: "/tmp/showcase" })).toBeUndefined();
    expect(
      serverPortWithheldReason({
        ...optIn,
        devUrl: new URL("http://localhost:3000"),
        baseDir: "/Users/me/wt/.t3",
        worktreeT3Home: "/Users/me/wt/.t3",
      }),
    ).toBeUndefined();
    expect(
      serverPortWithheldReason({ ...optIn, controlSocketOverride: "/tmp/i3.sock" }),
    ).toBeUndefined();
  });

  it("reads the opt-in as a plain yes, never as merely set", () => {
    expect(publishOptedIn("1")).toBe(true);
    expect(publishOptedIn(" true ")).toBe(true);
    expect(publishOptedIn("YES")).toBe(true);
    expect(publishOptedIn("0")).toBe(false);
    expect(publishOptedIn("")).toBe(false);
    expect(publishOptedIn(undefined)).toBe(false);
  });

  it("withholds the pref from every server that is not the desktop's own (#1487)", () => {
    // A showcase on a temp home, `dev:server` without Vite, a `--home-dir`
    // elsewhere: none carries a dev URL or a worktree home, all run as `web`.
    expect(serverPortWithheldReason({ ...installed, mode: "web" })).toMatch(
      /only the desktop's bundled server/,
    );
    expect(
      serverPortWithheldReason({ ...installed, mode: "web", baseDir: "/tmp/showcase-abc" }),
    ).toMatch(/only the desktop's bundled server/);
    // The older reasons come first: a dev-runner server, a worktree server
    // and an isolated instance keep their own explanation whatever the mode.
    const web = { ...installed, mode: "web" as const };
    expect(serverPortWithheldReason({ ...web, devUrl: new URL("http://localhost:3000") })).toMatch(
      /dev-runner/,
    );
    expect(
      serverPortWithheldReason({
        ...web,
        baseDir: "/Users/me/wt/.t3",
        worktreeT3Home: "/Users/me/wt/.t3",
      }),
    ).toMatch(/worktree-local/);
    expect(serverPortWithheldReason({ ...web, controlSocketOverride: "/tmp/i3.sock" })).toMatch(
      /INFINITUS_CONTROL_SOCKET override/,
    );
  });
});

describe("publishServerPort", () => {
  effectIt.effect("sets fork_server_port when the manifest lists prefs", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const heard = yield* publishServerPort(3774);
      expect(heard).toBe(true);
      expect(yield* stub.calls).toEqual([
        { command: "manifest", args: [] },
        { command: "prefs", args: ["set", "fork_server_port", "3774"] },
      ]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("leaves an app without a pref catalog alone", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      yield* stub.setResult("manifest", manifestWith("status"));
      expect(yield* publishServerPort(3774)).toBe(true);
      expect(yield* stub.calls).toEqual([{ command: "manifest", args: [] }]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("does not fail when Infinitus is not running, and says it was not heard", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      yield* stub.setUnavailable("ENOENT");
      expect(yield* publishServerPort(3774)).toBe(false);
      expect(yield* stub.calls).toEqual([{ command: "manifest", args: [] }]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("does not fail when the app refuses the write", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      yield* stub.removeResult("prefs");
      expect(yield* publishServerPort(3774)).toBe(true);
      expect((yield* stub.calls).map((call) => call.command)).toEqual(["manifest", "prefs"]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("does not fail on an undecodable manifest", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      yield* stub.setResult("manifest", { commands: "nope" });
      expect(yield* publishServerPort(3774)).toBe(true);
      expect(yield* stub.calls).toEqual([{ command: "manifest", args: [] }]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("asks nothing when no socket is configured", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      expect(yield* publishServerPort(3774)).toBe(false);
      expect(yield* stub.calls).toEqual([]);
    }).pipe(Effect.provide(testLayer(null))),
  );
});

describe("publishServerPort: the desktop credential (#822)", () => {
  const hostLabel = `infinitusctl on ${NodeOS.hostname().replace(/\.local$/, "")}`;

  effectIt.effect("hands the app one session for infinitusctl right after the port", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
      expect(yield* publishServerPort(3774)).toBe(true);
      expect((yield* stub.calls).map((call) => call.command)).toEqual([
        "manifest",
        "prefs",
        DESKTOP_CREDENTIAL_COMMAND,
      ]);
      expect(yield* stub.secretCalls).toEqual([
        {
          command: DESKTOP_CREDENTIAL_COMMAND,
          options: {
            origin: "http://127.0.0.1:3774",
            expiresAt: "2026-12-10T00:00:00.000Z",
            environmentId: ENVIRONMENT_ID,
          },
          secret: "tok-1",
        },
      ]);
      expect(yield* auth.issued).toEqual([
        {
          subject: DESKTOP_CREDENTIAL_SUBJECT,
          scopes: DESKTOP_CREDENTIAL_SCOPES,
          label: hostLabel,
          ttl: DESKTOP_CREDENTIAL_TTL,
        },
      ]);
      expect(yield* auth.revoked).toEqual([]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("revokes the previous infinitusctl session first, and only that one", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
      yield* auth.setSessions([
        clientSession("desktop-1", "desktop-bootstrap"),
        clientSession("old-cli", DESKTOP_CREDENTIAL_SUBJECT),
        clientSession("phone-1", "t3"),
      ]);
      yield* publishServerPort(3774);
      expect(yield* auth.revoked).toEqual(["old-cli"]);
      expect((yield* auth.issued).map((input) => input.subject)).toEqual([
        DESKTOP_CREDENTIAL_SUBJECT,
      ]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("mints nothing for an app without the verb, or with it but no secret", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* publishServerPort(3774);
      yield* stub.setResult("manifest", {
        schemaVersion: 1,
        commands: [...["prefs"].map(manifestCommand), manifestCommand(DESKTOP_CREDENTIAL_COMMAND)],
      });
      yield* publishServerPort(3774);
      expect(yield* auth.issued).toEqual([]);
      expect(yield* stub.secretCalls).toEqual([]);
      expect((yield* stub.calls).map((call) => call.command)).toEqual([
        "manifest",
        "prefs",
        "manifest",
        "prefs",
      ]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("revokes the session it minted when the app refuses to store it", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      // No scripted reply: the stub answers InfinitusCommandFailed.
      expect(yield* publishServerPort(3774)).toBe(true);
      expect((yield* auth.issued).length).toBe(1);
      expect(yield* auth.revoked).toEqual(["sess-1"]);
    }).pipe(Effect.provide(testLayer())),
  );
});

describe("publishServerPort: who is publishing (#1487)", () => {
  effectIt.effect("names this environment on both verbs, and takes over only when opted in", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
      yield* publishServerPort(3774);
      expect((yield* stub.requests).slice(1)).toEqual([
        {
          command: "prefs",
          args: ["set", "fork_server_port", "3774"],
          options: { environmentId: ENVIRONMENT_ID },
        },
        {
          command: DESKTOP_CREDENTIAL_COMMAND,
          options: {
            origin: "http://127.0.0.1:3774",
            expiresAt: "2026-12-10T00:00:00.000Z",
            environmentId: ENVIRONMENT_ID,
          },
        },
      ]);

      yield* optedIn(publishServerPort(3774));
      expect((yield* stub.requests).slice(4).map((request) => request.options)).toEqual([
        { environmentId: ENVIRONMENT_ID, takeover: "true" },
        {
          origin: "http://127.0.0.1:3774",
          expiresAt: "2026-12-10T00:00:00.000Z",
          environmentId: ENVIRONMENT_ID,
          takeover: "true",
        },
      ]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("a slot another environment holds is left alone: no credential, no failure", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setRefusal("prefs", `${HELD_REPLY_PREFIX}env-dev-sandbox on :3841`);
      expect(yield* publishServerPort(3774)).toBe(true);
      expect((yield* stub.calls).map((call) => call.command)).toEqual(["manifest", "prefs"]);
      expect(yield* auth.issued).toEqual([]);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("a republish hands over the session it minted; a revoked one is replaced", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
      const publisher = yield* makeServerPortPublisher(3774);
      yield* publisher.publish;
      yield* publisher.publish;
      // Two hand-overs, one row: the same token both times, nothing revoked.
      expect((yield* stub.secretCalls).map((call) => call.secret)).toEqual(["tok-1", "tok-1"]);
      expect((yield* auth.issued).length).toBe(1);
      expect(yield* auth.revoked).toEqual([]);

      // The user revoked it in Settings › Devices: the next publish mints
      // anew, revoking nothing (the row is already gone).
      yield* auth.setSessions([]);
      yield* publisher.publish;
      expect((yield* stub.secretCalls).map((call) => call.secret)).toEqual([
        "tok-1",
        "tok-1",
        "tok-2",
      ]);
      expect(yield* auth.revoked).toEqual([]);

      // A fresh publisher (a restarted server) knows no session: it replaces
      // the row the previous one left.
      yield* publishServerPort(3774);
      expect(yield* auth.revoked).toEqual(["sess-2"]);
      expect((yield* auth.issued).length).toBe(3);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("a refused hand-over of a reused session keeps it for the next try", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
      const publisher = yield* makeServerPortPublisher(3774);
      yield* publisher.publish;
      yield* stub.setRefusal(DESKTOP_CREDENTIAL_COMMAND, "the keychain refused the credential");
      yield* publisher.publish;
      // Still one row, still held: the session is valid, only the store failed.
      expect(yield* auth.revoked).toEqual([]);
      yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
      yield* stub.setRefusal(DESKTOP_CREDENTIAL_COMMAND, null);
      yield* publisher.publish;
      expect((yield* stub.secretCalls).map((call) => call.secret)).toEqual([
        "tok-1",
        "tok-1",
        "tok-1",
      ]);
    }).pipe(Effect.provide(testLayer())),
  );
});

describe("keepServerPortPublished", () => {
  effectIt.effect("republishes within a minute when another server took the port (#1137)", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
      yield* settle;
      expect(portWrites(yield* stub.calls)).toHaveLength(1);

      // A server that published over us and died: the app names its port.
      yield* stub.setResult("prefs", catalogWithPort(3841));
      yield* TestClock.adjust(HEARTBEAT);
      yield* settle;
      expect(portWrites(yield* stub.calls)).toEqual([
        ["set", "fork_server_port", "3774"],
        ["set", "fork_server_port", "3774"],
      ]);

      // Once the app names ours again the heartbeat goes quiet.
      yield* stub.setResult("prefs", catalogWithPort(3774));
      yield* TestClock.adjust(Duration.minutes(5));
      yield* settle;
      expect(portWrites(yield* stub.calls)).toHaveLength(2);

      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect(
    "a drift republish hands the app the same credential, not a new row (#1487)",
    () =>
      Effect.gen(function* () {
        const stub = yield* ControlStub;
        const auth = yield* AuthStub;
        yield* stub.setResult("manifest", manifestWithCredential());
        yield* stub.setResult(DESKTOP_CREDENTIAL_COMMAND, { stored: true });
        yield* stub.setResult("prefs", catalogWithPort(3841));
        const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
        yield* settle;
        yield* TestClock.adjust(Duration.minutes(3));
        yield* settle;
        // Three drifts republished; one session, handed over each time.
        expect((yield* stub.secretCalls).length).toBe(4);
        expect(new Set((yield* stub.secretCalls).map((call) => call.secret))).toEqual(
          new Set(["tok-1"]),
        );
        expect((yield* auth.issued).length).toBe(1);
        yield* Fiber.interrupt(keeper);
      }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("the heartbeat never re-mints the credential while the port is ours", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const auth = yield* AuthStub;
      yield* stub.setResult("manifest", manifestWithCredential());
      yield* stub.setResult("prefs", catalogWithPort(3774));
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
      yield* settle;
      expect((yield* auth.issued).length).toBe(1);

      yield* TestClock.adjust(Duration.minutes(10));
      yield* settle;

      // Ten heartbeats, still the one session: a CLI holding the token keeps it.
      expect((yield* auth.issued).length).toBe(1);

      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("an app that is away does not stop the heartbeat", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
      yield* settle;

      yield* stub.setUnavailable("ENOENT");
      yield* TestClock.adjust(Duration.minutes(3));
      yield* settle;

      yield* stub.setUnavailable(null);
      yield* stub.setResult("prefs", catalogWithPort(3841));
      yield* TestClock.adjust(HEARTBEAT);
      yield* settle;
      expect(portWrites(yield* stub.calls)).toHaveLength(2);

      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("publishes at startup; the heartbeat reads but starts no poll", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));

      yield* TestClock.adjust(Duration.minutes(5));

      // One write at startup: the heartbeat reads the catalog, and this app
      // names no port of its own, so there is nothing to correct.
      expect(portWrites(yield* stub.calls)).toEqual([["set", "fork_server_port", "3774"]]);
      const commands = (yield* stub.calls).map((call) => call.command);
      expect(commands.slice(0, 2)).toEqual(["manifest", "prefs"]);
      expect(new Set(commands.slice(2))).toEqual(new Set(["prefs"]));

      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("republishes once when a watched app goes away and comes back", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
      yield* settle;
      const { queue, fiber } = yield* watch();

      // The first polled snapshot shows the app the startup publish reached:
      // not a return, so no second write.
      const first = yield* Queue.take(queue);
      expect(first.available).toBe(true);
      yield* settle;
      expect(portWrites(yield* stub.calls)).toHaveLength(1);

      yield* stub.setUnavailable("ENOENT");
      yield* TestClock.adjust(FAST);
      const gone = yield* Queue.take(queue);
      expect(gone.available).toBe(false);

      yield* stub.setUnavailable(null);
      yield* TestClock.adjust(PROBE);
      const back = yield* Queue.take(queue);
      expect(back.available).toBe(true);
      yield* settle;
      expect(portWrites(yield* stub.calls)).toEqual([
        ["set", "fork_server_port", "3774"],
        ["set", "fork_server_port", "3774"],
      ]);

      yield* Fiber.interrupt(fiber);
      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("lands the port on the first sighting of an app that was away at startup", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      yield* stub.setUnavailable("ENOENT");
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
      yield* settle;
      expect(portWrites(yield* stub.calls)).toEqual([]);

      const { queue, fiber } = yield* watch();
      const first = yield* Queue.take(queue);
      expect(first.available).toBe(false);

      yield* stub.setUnavailable(null);
      yield* TestClock.adjust(PROBE);
      const back = yield* Queue.take(queue);
      expect(back.available).toBe(true);
      yield* settle;
      expect(portWrites(yield* stub.calls)).toEqual([["set", "fork_server_port", "3774"]]);

      yield* Fiber.interrupt(fiber);
      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer())),
  );

  effectIt.effect("does nothing at all without a socket", () =>
    Effect.gen(function* () {
      const stub = yield* ControlStub;
      const keeper = yield* Effect.forkChild(keepServerPortPublished(3774));
      yield* TestClock.adjust(Duration.minutes(5));
      expect(yield* stub.calls).toEqual([]);
      yield* Fiber.interrupt(keeper);
    }).pipe(Effect.provide(testLayer(null))),
  );
});

describe("publishedPort (#1137)", () => {
  const catalog = (prefs: ReadonlyArray<Record<string, unknown>>) =>
    ({ sections: [], prefs }) as unknown as Parameters<typeof publishedPort>[0];
  const entry = (value: unknown) => ({
    key: "fork_server_port",
    type: "int",
    default: 3773,
    value,
    section: "devices",
    effect: "live",
  });

  it("reads the port the app names, however it typed it", () => {
    expect(publishedPort(catalog([entry(3841)]))).toBe(3841);
    expect(publishedPort(catalog([entry(3774)]))).toBe(3774);
    expect(publishedPort(catalog([entry("3841")]))).toBe(3841);
  });

  it("answers undefined for an absent pref and an uncomparable value", () => {
    // Nothing to correct, and a false positive here would republish — and so
    // rotate the infinitusctl credential — every minute.
    expect(publishedPort(catalog([]))).toBeUndefined();
    expect(publishedPort(catalog([entry(null)]))).toBeUndefined();
    expect(publishedPort(catalog([entry("not a port")]))).toBeUndefined();
  });
});
