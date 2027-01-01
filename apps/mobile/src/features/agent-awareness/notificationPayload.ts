import { parseActiveThreadPath } from "../keyboard/hardwareKeyboardCommands";

function dataFromNotificationResponse(response: unknown): Record<string, unknown> | null {
  if (typeof response !== "object" || response === null) {
    return null;
  }
  const notification = (response as { readonly notification?: unknown }).notification;
  if (typeof notification !== "object" || notification === null) {
    return null;
  }
  const request = (notification as { readonly request?: unknown }).request;
  if (typeof request !== "object" || request === null) {
    return null;
  }
  const content = (request as { readonly content?: unknown }).content;
  if (typeof content !== "object" || content === null) {
    return null;
  }
  const data = (content as { readonly data?: unknown }).data;
  if (typeof data === "object" && data !== null) {
    return data as Record<string, unknown>;
  }
  return pushPayloadFromRequest(request);
}

/** Infinitus (fork, #1375): the relay's keys (`environmentId`, `threadId`, `deepLink`) off
    the push trigger's `payload`. Relays now nest them under `body`; older ones sent them
    at the top level, so a payload without a `body` object is read as is. */
export function pushPayloadFromRequest(request: unknown): Record<string, unknown> | null {
  if (typeof request !== "object" || request === null) {
    return null;
  }
  const trigger = (request as { readonly trigger?: unknown }).trigger;
  if (typeof trigger !== "object" || trigger === null) {
    return null;
  }
  if ((trigger as { readonly type?: unknown }).type !== "push") {
    return null;
  }
  const payload = (trigger as { readonly payload?: unknown }).payload;
  if (typeof payload !== "object" || payload === null) {
    return null;
  }
  const body = (payload as { readonly body?: unknown }).body;
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)
    : (payload as Record<string, unknown>);
}

function identifierFromNotificationResponse(response: unknown): string | null {
  if (typeof response !== "object" || response === null) {
    return null;
  }
  const notification = (response as { readonly notification?: unknown }).notification;
  if (typeof notification !== "object" || notification === null) {
    return null;
  }
  const request = (notification as { readonly request?: unknown }).request;
  if (typeof request !== "object" || request === null) {
    return null;
  }
  const identifier = (request as { readonly identifier?: unknown }).identifier;
  return typeof identifier === "string" ? identifier : null;
}

function encodeThreadDeepLink(input: {
  readonly environmentId: string;
  readonly threadId: string;
}): string | null {
  if (input.environmentId.length === 0 || input.threadId.length === 0) {
    return null;
  }
  try {
    return `/threads/${encodeURIComponent(input.environmentId)}/${encodeURIComponent(input.threadId)}`;
  } catch {
    return null;
  }
}

function normalizeThreadDeepLink(value: string): string | null {
  if (
    value.trim() !== value ||
    value.startsWith("//") ||
    value.includes("?") ||
    value.includes("#")
  ) {
    return null;
  }

  const parts = value.split("/");
  if (parts.length !== 4 || parts[0] !== "" || parts[1] !== "threads") {
    return null;
  }

  try {
    return encodeThreadDeepLink({
      environmentId: decodeURIComponent(parts[2] ?? ""),
      threadId: decodeURIComponent(parts[3] ?? ""),
    });
  } catch {
    return null;
  }
}

<<<<<<< HEAD
/** Infinitus (fork, #1375): where an environment's account alert (a limit,
    a switch, a lapsed sign-in) lands — Settings › Accounts. The relay sends
    it as an ordinary push with this deep link and no thread. */
export const INFINITUS_ACCOUNTS_DEEP_LINK = "/settings/accounts";
/** Infinitus (fork, #1076): a lapsed sign-in's alert lands on the home
    screen, where the sign-in cards are. */
export const INFINITUS_HOME_DEEP_LINK = "/";
=======
/** Encoded like the links in alerts; navigation paths leave characters such as `:` plain. */
>>>>>>> upstream-sync-244a0d6df1-upstream-renamed
export function threadDeepLinkOnScreen(pathname: string): string | null {
  const thread = parseActiveThreadPath(pathname);
  return thread && encodeThreadDeepLink(thread);
}

export function extractAgentNotificationDeepLink(response: unknown): string | null {
  const data = dataFromNotificationResponse(response);
  const deepLink = data?.deepLink;
  if (deepLink === INFINITUS_ACCOUNTS_DEEP_LINK) {
    return deepLink;
  }
  if (typeof deepLink === "string") {
    const normalizedDeepLink = normalizeThreadDeepLink(deepLink);
    if (normalizedDeepLink) {
      return normalizedDeepLink;
    }
  }

  const environmentId = data?.environmentId;
  const threadId = data?.threadId;
  if (typeof environmentId === "string" && typeof threadId === "string") {
    return encodeThreadDeepLink({ environmentId, threadId });
  }
  // After the thread fallback: a `/` beside thread ids still means the thread.
  if (deepLink === INFINITUS_HOME_DEEP_LINK) {
    return deepLink;
  }
  return null;
}

export function routeAgentNotificationResponseOnce(input: {
  readonly handledResponseIds: Set<string>;
  readonly response: unknown;
  readonly navigate: (deepLink: string) => void;
}): void {
  const responseId = identifierFromNotificationResponse(input.response);
  if (responseId && input.handledResponseIds.has(responseId)) {
    return;
  }
  const deepLink = extractAgentNotificationDeepLink(input.response);
  if (deepLink) {
    input.navigate(deepLink);
  }
  if (responseId) {
    input.handledResponseIds.add(responseId);
  }
}
