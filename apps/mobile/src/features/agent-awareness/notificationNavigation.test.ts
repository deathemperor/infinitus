import type { NotificationResponse } from "expo-notifications";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { consumeLastAgentNotificationResponse } from "./notificationResponseConsumer";

import {
  extractAgentNotificationDeepLink,
  routeAgentNotificationResponseOnce,
} from "./notificationPayload";

function responseWithData(data: Record<string, unknown>, identifier = "notification-1") {
  return {
    notification: {
      request: {
        identifier,
        content: {
          data,
        },
      },
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("extractAgentNotificationDeepLink", () => {
  it("uses explicit deep links from APNs payload data", () => {
    expect(
      extractAgentNotificationDeepLink(
        responseWithData({
          deepLink: "/threads/env/thread",
          environmentId: "ignored",
          threadId: "ignored",
        }),
      ),
    ).toBe("/threads/env/thread");
  });

  it("falls back to the thread route from environment and thread ids", () => {
    expect(
      extractAgentNotificationDeepLink(
        responseWithData({
          environmentId: "env 1",
          threadId: "thread/2",
        }),
      ),
    ).toBe("/threads/env%201/thread%2F2");
  });

  it("takes the accounts deep link an Infinitus account alert carries (#1375)", () => {
    expect(
      extractAgentNotificationDeepLink(
        responseWithData({ deepLink: "/settings/accounts", environmentId: "env" }),
      ),
    ).toBe("/settings/accounts");
  });

  it("takes the home deep link a lapsed sign-in's alert carries (#1076)", () => {
    expect(
      extractAgentNotificationDeepLink(responseWithData({ deepLink: "/", environmentId: "env" })),
    ).toBe("/");
  });

  it("reads the relay's keys off the push trigger when iOS leaves data empty (#1375)", () => {
    const response = {
      notification: {
        request: {
          identifier: "notification-2",
          trigger: {
            type: "push",
            payload: { aps: { alert: {} }, environmentId: "env", deepLink: "/threads/env/thread" },
          },
          content: {},
        },
      },
    };
    expect(extractAgentNotificationDeepLink(response)).toBe("/threads/env/thread");
  });

  it("reads the relay's keys from the payload's body on the push trigger (#1375)", () => {
    const response = {
      notification: {
        request: {
          identifier: "notification-3",
          trigger: {
            type: "push",
            payload: {
              aps: { alert: {} },
              body: { environmentId: "env", deepLink: "/settings/accounts" },
            },
          },
          content: {},
        },
      },
    };
    expect(extractAgentNotificationDeepLink(response)).toBe("/settings/accounts");
  });

  it("ignores malformed or external links", () => {
    expect(
      extractAgentNotificationDeepLink(responseWithData({ deepLink: "https://example.com" })),
    ).toBeNull();
    expect(
      extractAgentNotificationDeepLink(responseWithData({ deepLink: "/settings" })),
    ).toBeNull();
    expect(
      extractAgentNotificationDeepLink(responseWithData({ deepLink: "//example.com" })),
    ).toBeNull();
    expect(
      extractAgentNotificationDeepLink(responseWithData({ deepLink: "/threads/env/thread?x=1" })),
    ).toBeNull();
    expect(extractAgentNotificationDeepLink({})).toBeNull();
  });
});

describe("routeAgentNotificationResponseOnce", () => {
  it("retries a failed initial response and deduplicates it after navigation succeeds", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = responseWithData({ deepLink: "/threads/env/thread" }) as NotificationResponse;
    const handledResponseIds = new Set<string>();
    const navigate = vi.fn().mockImplementationOnce(() => {
      throw new Error("navigation not ready");
    });
    const clearLastResponse = vi.fn(() => Promise.resolve());
    const consume = () =>
      consumeLastAgentNotificationResponse({
        getLastResponse: () => Promise.resolve(response),
        clearLastResponse,
        handleResponse: (response) =>
          routeAgentNotificationResponseOnce({ handledResponseIds, response, navigate }),
      });

    await consume();
    expect(handledResponseIds.size).toBe(0);
    expect(clearLastResponse).not.toHaveBeenCalled();

    await consume();
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(navigate).toHaveBeenLastCalledWith("/threads/env/thread");
    expect(clearLastResponse).toHaveBeenCalledOnce();

    routeAgentNotificationResponseOnce({ handledResponseIds, response, navigate });
    expect(navigate).toHaveBeenCalledTimes(2);
  });
});
