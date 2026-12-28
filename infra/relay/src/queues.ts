import * as Cloudflare from "@alchemy.run/cloudflare";

// Infinitus: all Workers Free keeps, so every queue already lives with it. Nothing consumes the
// dead-letter queues, and their jobs carry push tokens and thread titles.
const RETENTION = { messageRetentionPeriod: 24 * 60 * 60 };

export const RelayApnsDeliveryDeadLetterQueue = Cloudflare.Queues.Queue(
  "RelayApnsDeliveryDeadLetterQueue",
  RETENTION,
);

export const RelayApnsDeliveryQueue = Cloudflare.Queues.Queue("RelayApnsDeliveryQueue", RETENTION);

export const RelayFcmDeliveryQueue = Cloudflare.Queues.Queue("RelayFcmDeliveryQueue", RETENTION);
export const RelayFcmDeliveryDeadLetterQueue = Cloudflare.Queues.Queue(
  "RelayFcmDeliveryDeadLetterQueue",
  RETENTION,
);

// A lost release job is queued again by the next sweep, which still finds the tunnel.
export const RelayTunnelReleaseQueue = Cloudflare.Queues.Queue(
  "RelayTunnelReleaseQueue",
  RETENTION,
);
export const RelayTunnelReleaseDeadLetterQueue = Cloudflare.Queues.Queue(
  "RelayTunnelReleaseDeadLetterQueue",
  RETENTION,
);
