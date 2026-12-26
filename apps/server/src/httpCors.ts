<<<<<<< HEAD
import { ORCHESTRATION_PROTOCOL_HEADER } from "@infinitus/contracts";
import { DESKTOP_DEV_URL_SCHEME, DESKTOP_URL_SCHEME } from "@infinitus/shared/desktopIdentity";
=======
import { ORCHESTRATION_PROTOCOL_HEADER } from "@infinitus/contracts/environment";
>>>>>>> upstream-sync-e54af8940f-upstream-renamed

export const browserApiCorsAllowedMethods = ["GET", "POST", "OPTIONS"] as const;
export const browserApiCorsAllowedHeaders = [
  "authorization",
  "b3",
  "traceparent",
  "content-type",
  "content-encoding",
  "dpop",
  "if-none-match",
  "if-modified-since",
  // Disk-image previews probe with a suffix range (`bytes=-512`), which is not CORS-safelisted.
  "range",
  ORCHESTRATION_PROTOCOL_HEADER,
] as const;
export const browserApiCorsExposedHeaders = ["etag", "content-range", "content-encoding"] as const;

export const DESKTOP_RENDERER_ORIGINS = [
  `${DESKTOP_URL_SCHEME}://app`,
  `${DESKTOP_DEV_URL_SCHEME}://app`,
] as const;

/** MCP refuses every browser Origin with 403, so the browser CORS layer must not answer for it. */
export const MCP_HTTP_PATH = "/mcp";
