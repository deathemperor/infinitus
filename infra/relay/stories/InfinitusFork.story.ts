import { describe, expect, it } from "@effect/vitest";
import {
  RELAY_INFINITUS_ALERT_TYP,
  type RelayInfinitusAlert,
} from "@infinitus/contracts/relayInfinitusAlert";
import * as Effect from "effect/Effect";

import * as RelaySchema from "../src/persistence/schema.ts";
import * as Crypto from "../testkit/story/Crypto.ts";
import * as Story from "../testkit/story/Story.ts";

const encodeJson = (value: unknown) => JSON.stringify(value);

interface FcmBody {
  readonly message: { readonly data: Record<string, string> };
}
interface ApnsBody {
  readonly aps: { readonly alert?: { readonly body?: string } };
}

const fcmAlerts = ({ ctx }: Story.StoryState) =>
  ctx.http.fcmRequests
    .map((request) => (JSON.parse(request.bodyText) as FcmBody).message.data)
    .filter((data) => data.alert_title !== undefined);

/** `POST /v1/environments/:environmentId/alerts`, signed as the desktop's server signs it. */
const publishAlert = (host: Story.HostRef, alert: RelayInfinitusAlert) =>
  Story.expect(`${host.id} publishes the alert "${alert.body}"`, (state) =>
    Effect.gen(function* () {
      const nowSeconds = yield* state.nowSeconds;
      const proof = yield* state.ensureHost(host).signJwt(
        {
          iss: `t3-env:${host.id}`,
          sub: host.id,
          aud: Crypto.TEST_RELAY_ISSUER,
          jti: Crypto.randomJti(),
          iat: nowSeconds,
          exp: nowSeconds + 120,
          environmentId: host.id,
          alert,
        },
        { typ: RELAY_INFINITUS_ALERT_TYP },
      );
      yield* state.http("POST", `/v1/environments/${host.id}/alerts`, {
        headers: {
          authorization: `Bearer ${state.getLinkedHost(host).environmentCredential}`,
          "content-type": "application/json",
        },
        body: encodeJson({ alert, proof }),
      });
    }),
  );

const asUser = (
  user: Story.UserRef,
  method: string,
  path: string,
  body?: Record<string, unknown>,
) =>
  Story.expect(`${user.userId} ${method} ${path}`, (state) =>
    state.http(method, path, {
      headers: {
        authorization: `Bearer ${state.ensureUser(user).sessionToken}`,
        "content-type": "application/json",
      },
      ...(body === undefined ? {} : { body: encodeJson(body) }),
    }),
  );

describe("Spec: what the Infinitus fork adds to the relay", () => {
  const story = Story.make({ name: "infinitus-fork" });

  it.effect(
    "sends an account alert over the current card without acknowledging it, keeps every alert queued with a card refresh, and skips a muted phone",
    () => {
      const alice = Story.User.ref("user_alerts");
      const box = Story.Host.ref("env-alerts-1");
      const pixel = Story.Device.android("android-alerts", { pushToken: "fcm-alerts" });
      const muted = Story.Device.android("android-muted", {
        pushToken: "fcm-muted",
        preferences: { notificationsEnabled: false },
      });
      const switched = {
        title: "Infinitus",
        body: "switched to account 2 (work)",
        deepLink: "/settings/accounts",
      };
      const cards = ({ ctx }: Story.StoryState) =>
        Effect.promise(() => ctx.db.select().from(RelaySchema.relayLiveActivities));
      let cardsBefore: Effect.Success<ReturnType<typeof cards>> = [];
      const rememberCards = Story.expect("the running thread's card was delivered", (state) =>
        Effect.gen(function* () {
          cardsBefore = yield* cards(state);
          expect(cardsBefore.some((row) => row.lastAggregateJson !== null)).toBe(true);
        }),
      );
      const lapsed = { title: "Infinitus", body: "account 1 signed out", deepLink: "/" };

      return story(
        Story.User.link(alice, box, { managedTunnelsEnabled: false }),
        Story.User.registerDevice(alice, pixel),
        Story.ok(),
        Story.User.registerDevice(alice, muted),
        Story.ok(),
        Story.Host.publishActivity(box, "thread-1"),
        Story.ok(),
        Story.drainFcm(),
        Story.External.clearRecorded("fcm"),
        Story.advance("10 seconds"),
        rememberCards,
        publishAlert(box, switched),
        Story.ok(),
        Story.drainFcm({ retried: 0 }),
        Story.expect("the alert rode the card and left its delivery record alone", (state) =>
          Effect.gen(function* () {
            expect(fcmAlerts(state)).toMatchObject([
              { alert_body: switched.body, activity_active_count: "1" },
            ]);
            expect(fcmAlerts(state)[0]?.alert_id).toMatch(/^[0-9a-f]{64}$/);
            expect(yield* cards(state)).toEqual(cardsBefore);
          }),
        ),
        Story.External.clearRecorded("fcm"),

        // Neither alert names a thread, so nothing but its own id tells the jobs apart.
        publishAlert(box, switched),
        Story.ok(),
        publishAlert(box, lapsed),
        Story.ok(),
        Story.User.registerDevice(alice, pixel),
        Story.ok(),
        Story.drainFcm({ retried: 0 }),
        Story.expect("both alerts reached the unmuted phone only", (state) => {
          expect(
            fcmAlerts(state)
              .map((data) => [data.alert_body, data.alert_path])
              .toSorted(),
          ).toEqual([
            [lapsed.body, lapsed.deepLink],
            [switched.body, switched.deepLink],
          ]);
          expect(state.ctx.http.fcmRequests.some((r) => r.bodyText.includes("fcm-muted"))).toBe(
            false,
          );
        }),
      );
    },
  );

  it.effect(
    "rings for the published thread when no Live Activity is armed, never for the aggregate's top row",
    () => {
      const alice = Story.User.ref("user_ring");
      const box = Story.Host.ref("env-ring-1");
      const iphone = Story.Device.ios("ios-ring", {
        pushToken: "push-ring",
        pushToStartToken: null,
      });
      const rings = ({ ctx }: Story.StoryState) =>
        ctx.http.apnsRequests
          .filter((request) => request.url.includes("push-ring"))
          .map((request) => (JSON.parse(request.bodyText) as ApnsBody).aps.alert?.body);

      return story(
        Story.User.link(alice, box, { managedTunnelsEnabled: false }),
        Story.User.registerDevice(alice, iphone),
        Story.ok(),
        Story.Host.publishActivity(box, "waiting", {
          phase: "waiting_for_input",
          headline: "Input",
          projectTitle: "Project",
        }),
        Story.ok(),
        Story.drainApns(),
        Story.expect("the waiting thread rang", (state) => {
          expect(rings(state)).toEqual(["Input: Project"]);
        }),
        Story.External.clearRecorded("apns"),

        Story.Host.publishActivity(box, "working", { phase: "running" }),
        Story.ok(),
        Story.drainApns(),
        Story.expect("the working thread did not ring for the waiting one", (state) => {
          expect(rings(state)).toEqual([]);
        }),
      );
    },
  );

  it.effect("serves Team routes and prunes team state on the cron", () => {
    const lead = Story.User.ref("user_team_lead");
    return story(
      asUser(lead, "GET", "/v1/infinitus/teams"),
      Story.ok([]),
      Story.cron(),
      Story.expect("the team tables exist in the migrated database", ({ ctx }) =>
        Effect.gen(function* () {
          const rows = yield* Effect.promise(() =>
            ctx.db.select().from(RelaySchema.infinitusTeams),
          );
          expect(rows).toEqual([]);
        }),
      ),
    );
  });
});

describe("Spec: CLERK_JWT_AUDIENCE lists several audiences", () => {
  const story = Story.make({
    name: "infinitus-audiences",
    config: { clerkJwtAudience: "infinitus-relay, t3-code-relay" },
  });

  it.effect("accepts a token minted for any listed audience and no other", () => {
    const mint = (userId: string, audience: string) => ({
      ref: Story.User.ref(userId),
      step: Story.expect(`${userId} holds a ${audience} token`, ({ ctx }) => {
        ctx.identity.addUser(userId, { audience });
      }),
    });
    const current = mint("user_new", "infinitus-relay");
    const old = mint("user_old", "t3-code-relay");
    const foreign = mint("user_foreign", "someone-else");
    const listWith = (user: Story.UserRef) =>
      Story.expect(`${user.userId} lists environments`, (state) =>
        state.http("GET", "/v1/environments", {
          headers: { authorization: `Bearer session-${user.userId}` },
        }),
      );

    return story(
      [current.step, old.step, foreign.step],
      listWith(current.ref),
      Story.ok(),
      listWith(old.ref),
      Story.ok(),
      listWith(foreign.ref),
      Story.status(401),
    );
  });
});
