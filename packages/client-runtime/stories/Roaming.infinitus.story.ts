import type { ExecutionEnvironmentDescriptor } from "@infinitus/contracts/environment";
import { describe, expect, it } from "@effect/vitest";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Option from "effect/Option";
import * as TestClock from "effect/testing/TestClock";

import {
  BearerConnectionCredential,
  BearerConnectionProfile,
  type ConnectionCatalogEntry,
} from "../src/connection/catalog.ts";
import { BearerConnectionTarget } from "../src/connection/model.ts";
import { prepareBearerConnectionUpdate } from "../src/connection/onboarding.ts";
import type { FakeHost } from "../testkit/FakeHost.ts";
import { expectStep } from "../testkit/story/Actors.ts";
import type { ClientStoryState } from "../testkit/story/Runner.ts";
import * as Story from "../testkit/story/Story.ts";

const LAN = "http://192.168.100.61:3773/";
const TUNNEL = "https://code.infinitus.run/";
const DESCRIPTOR_PATH = "/.well-known/t3/environment";

const mac = Story.Host.define("env-roaming", {
  label: "Mac",
  httpBaseUrl: LAN,
  aliasOrigins: [TUNNEL],
});
const connectionId = "bearer:env-roaming";
const credential = new BearerConnectionCredential({ token: "secret-bearer" });

const savedEntry = (
  hosts: Pick<BearerConnectionProfile, "alternateHttpBaseUrls" | "lastGoodHttpBaseUrl"> = {},
): ConnectionCatalogEntry => ({
  target: new BearerConnectionTarget({
    environmentId: mac.environmentId,
    label: "Mac",
    connectionId,
  }),
  profile: Option.some(
    new BearerConnectionProfile({
      connectionId,
      environmentId: mac.environmentId,
      label: "Mac",
      httpBaseUrl: LAN,
      wsBaseUrl: "ws://192.168.100.61:3773",
      ...hosts,
    }),
  ),
  enabled: true,
});

const nameAlternates = (alternateHttpBaseUrls: ReadonlyArray<string>) =>
  Story.Host.configure(mac, `names ${alternateHttpBaseUrls.join(", ")}`, (host) => {
    host.descriptor = {
      ...host.descriptor,
      alternateHttpBaseUrls,
    } satisfies ExecutionEnvironmentDescriptor;
  });

const dialled = (host: FakeHost) =>
  host.httpRequests
    .filter((request) => request.pathname === DESCRIPTOR_PATH)
    .map((request) => `${new URL(request.url).origin}/`);

const roamingStory = (name: string) =>
  Story.make({
    name,
    hosts: [mac],
    seedStorage: (storage) => storage.credentials.set(connectionId, credential),
  });

const prepare = (state: ClientStoryState, entry: ConnectionCatalogEntry) =>
  state.resolver().prepare(entry);

describe("Spec: Roaming between a bearer environment's hosts (#663)", () => {
  it.effect("pairing keeps the server's other hosts, never the paired one", () =>
    Story.make({ name: "roaming-pairing", hosts: [mac] })(
      nameAlternates([TUNNEL, LAN]),
      Story.Client.pair(mac),
      expectStep("the saved profile names only the tunnel", (state) => {
        const profiles = [...state.storage.profiles.values()];
        expect(profiles).toHaveLength(1);
        expect(profiles[0]).toMatchObject({ httpBaseUrl: LAN, alternateHttpBaseUrls: [TUNNEL] });
        expect("lastGoodHttpBaseUrl" in profiles[0]!).toBe(false);
      }),
    ),
  );

  it.effect("an edited paired host keeps the alternates and forgets the roamed one", () =>
    Effect.gen(function* () {
      const { profile } = yield* prepareBearerConnectionUpdate({
        input: { environmentId: mac.environmentId, httpBaseUrl: "http://192.168.1.9:3773" },
        entry: Option.some(
          savedEntry({ alternateHttpBaseUrls: [TUNNEL], lastGoodHttpBaseUrl: TUNNEL }),
        ),
        credential: Option.some(credential),
      });
      expect(profile).toMatchObject({
        httpBaseUrl: "http://192.168.1.9:3773/",
        alternateHttpBaseUrls: [TUNNEL],
      });
      expect("lastGoodHttpBaseUrl" in profile).toBe(false);
    }),
  );

  it.effect("dials the tunnel first, never the LAN address, and remembers it", () =>
    roamingStory("roaming-tunnel-first")(
      nameAlternates([TUNNEL]),
      expectStep("the tunnel is dialled and saved as last good", (state) =>
        Effect.gen(function* () {
          const prepared = yield* prepare(state, savedEntry({ alternateHttpBaseUrls: [TUNNEL] }));
          expect(prepared.httpBaseUrl).toBe(TUNNEL);
          expect(prepared.socketUrl).toMatch(/^wss:\/\/code\.infinitus\.run\/ws\?/);
          expect(dialled(state.host(mac))).toEqual([TUNNEL]);
          expect(state.storage.profiles.get(connectionId)).toMatchObject({
            httpBaseUrl: LAN,
            alternateHttpBaseUrls: [TUNNEL],
            lastGoodHttpBaseUrl: TUNNEL,
          });
        }),
      ),
    ),
  );

  it.effect("falls back to the LAN address when the tunnel is unreachable", () =>
    roamingStory("roaming-lan-fallback")(
      nameAlternates([TUNNEL]),
      Story.Host.configure(mac, "the tunnel is down", (host) => {
        host.endpointBehavior(TUNNEL).httpNetworkError = true;
      }),
      expectStep("the LAN address is dialled second and saved as last good", (state) =>
        Effect.gen(function* () {
          const prepared = yield* prepare(
            state,
            savedEntry({ alternateHttpBaseUrls: [TUNNEL], lastGoodHttpBaseUrl: TUNNEL }),
          );
          expect(prepared.httpBaseUrl).toBe(LAN);
          expect(dialled(state.host(mac))).toEqual([TUNNEL, LAN]);
          expect(state.storage.profiles.get(connectionId)).toMatchObject({
            alternateHttpBaseUrls: [TUNNEL],
            lastGoodHttpBaseUrl: LAN,
          });
        }),
      ),
    ),
  );

  it.effect("gives a LAN address that never answers three seconds", () =>
    roamingStory("roaming-lan-probe")(
      expectStep("the attempt ends as a timeout after the short probe", (state) =>
        Effect.gen(function* () {
          const reached = yield* Deferred.make<void>();
          state
            .host(mac)
            .setHttpHandler(DESCRIPTOR_PATH, () =>
              Deferred.succeed(reached, undefined).pipe(Effect.andThen(Effect.never)),
            );
          const attempt = yield* prepare(state, savedEntry()).pipe(Effect.flip, Effect.forkChild);
          yield* Deferred.await(reached);
          yield* TestClock.adjust(2_999);
          expect(attempt.pollUnsafe()).toBeUndefined();
          yield* TestClock.adjust(1);
          expect(yield* Fiber.join(attempt)).toMatchObject({
            _tag: "ConnectionTransientError",
            reason: "timeout",
          });
        }),
      ),
    ),
  );

  it.effect("gives the tunnel longer than the LAN probe", () =>
    roamingStory("roaming-tunnel-timeout")(
      expectStep("a silent tunnel is still being tried after three seconds", (state) =>
        Effect.gen(function* () {
          const reached = yield* Deferred.make<void>();
          state
            .host(mac)
            .setHttpHandler(DESCRIPTOR_PATH, () =>
              Deferred.succeed(reached, undefined).pipe(Effect.andThen(Effect.never)),
            );
          const attempt = yield* prepare(
            state,
            savedEntry({ alternateHttpBaseUrls: [TUNNEL] }),
          ).pipe(Effect.forkChild);
          yield* Deferred.await(reached);
          yield* TestClock.adjust(3_000);
          expect(state.host(mac).endpointBehavior(TUNNEL).abortedHttpCount).toBe(0);
          expect(dialled(state.host(mac))).not.toContain(LAN);
          yield* Fiber.interrupt(attempt);
        }),
      ),
    ),
  );

  it.effect("stops at a host that answers and refuses instead of trying the other", () =>
    roamingStory("roaming-refused")(
      Story.Host.configure(mac, "refuses the credential", (host) => {
        host.setWebSocketTicketFault({ status: 401 });
      }),
      expectStep("only the tunnel is dialled", (state) =>
        Effect.gen(function* () {
          const failure = yield* prepare(
            state,
            savedEntry({ alternateHttpBaseUrls: [TUNNEL] }),
          ).pipe(Effect.flip);
          expect(failure).toMatchObject({
            _tag: "ConnectionBlockedError",
            reason: "authentication",
          });
          expect(dialled(state.host(mac))).toEqual([TUNNEL]);
        }),
      ),
    ),
  );

  it.effect("learns the tunnel from a plain LAN connect when the pairing had none", () =>
    roamingStory("roaming-learned")(
      nameAlternates([TUNNEL]),
      expectStep("the tunnel is saved beside the LAN address", (state) =>
        Effect.gen(function* () {
          yield* prepare(state, savedEntry());
          expect(dialled(state.host(mac))).toEqual([LAN]);
          expect(state.storage.profiles.get(connectionId)).toMatchObject({
            alternateHttpBaseUrls: [TUNNEL],
            lastGoodHttpBaseUrl: LAN,
          });
        }),
      ),
    ),
  );

  it.effect("starts from the host that worked last and writes nothing when it still does", () =>
    roamingStory("roaming-last-good")(
      nameAlternates([TUNNEL]),
      expectStep("no profile is written", (state) =>
        Effect.gen(function* () {
          yield* prepare(
            state,
            savedEntry({ alternateHttpBaseUrls: [TUNNEL], lastGoodHttpBaseUrl: TUNNEL }),
          );
          expect(dialled(state.host(mac))).toEqual([TUNNEL]);
          expect(state.storage.profiles.has(connectionId)).toBe(false);
        }),
      ),
    ),
  );
});
