# T3 Connect Relay

<<<<<<< HEAD
> [!NOTE]
> Sign in to T3 Connect from the app under Settings > Sharing & access.

The relay is the hosted control plane for T3 Connect. It helps clients discover and connect to
remote environments, manages the cloud-side records needed for those connections, and delivers
optional mobile notifications and Live Activities.

The relay is intentionally not in the hot path for normal T3 Code traffic. After a client connects,
regular API and WebSocket traffic goes directly between that client and the selected environment.
See the [T3 Connect architecture note](../../docs/internals/06_t3-connect.md) for the larger system
design.

## Responsibilities

The relay currently owns:

- Linking T3 Code environments to a cloud account.
- Provisioning and tracking managed environment endpoints.
- Issuing short-lived credentials used to connect clients to linked environments.
- Listing linked environments and registered mobile devices for an account.
- Registering mobile notification preferences and APNs or FCM tokens.
- Receiving published agent activity and delivering notifications or Live Activity updates.
- Persisting relay state and exposing relay-specific traces for diagnostics.

The environment server and relay have separate credentials and trust boundaries. Read
[Environment Authentication Profile](../../docs/internals/04_environment-auth.md) before changing token,
credential, or authorization behavior.

## Code Map

- [`alchemy.run.ts`](./alchemy.run.ts) defines the deployed Alchemy stack.
- [`src/worker.ts`](./src/worker.ts) wires Cloudflare bindings, runtime layers, queues, and HTTP APIs.
- [`src/front`](./src/front) runs the relay in a Durable Object behind a small front Worker, for
  Workers Free (Infinitus).
- [`src/http/Api.ts`](./src/http/Api.ts) contains the relay HTTP handlers and authentication
  boundaries.
- [`src/environments`](./src/environments) contains environment linking, credentials, endpoint
  provisioning, and connection flows.
- [`src/agentActivity`](./src/agentActivity) contains mobile device registration, activity state,
  APNs and FCM delivery, and queue processing.
- [`src/auth`](./src/auth) contains relay token and DPoP proof handling.
- [`src/persistence/schema.ts`](./src/persistence/schema.ts) defines persisted relay state. Keep
  schema and migration changes together.

Shared request and response schemas live in
[`packages/contracts/src/relay.ts`](../../packages/contracts/src/relay.ts). Shared client-side relay
calls live in
[`packages/client-runtime/src/relay/managedRelay.ts`](../../packages/client-runtime/src/relay/managedRelay.ts).
=======
The [relay](../../docs/internals/06_t3-connect.md) brokers access and delivers notifications.
Regular API and WebSocket traffic goes through the tunnel to the host. Check the
[authorization boundaries](../../docs/internals/04_environment-auth.md) before changing
credentials. Change the [database schema](src/persistence/schema.ts) and migrations together.
>>>>>>> upstream-sync-61c9359150-upstream-renamed

## Working Locally

After `vp i` at the repository root, run `vp test run` in `infra/relay` or focus on one story:

```sh
vp test run stories/AuthAndLinking.story.ts
```

Story suites (`stories/*.story.ts`) boot the real relay runtime (`src/runtime.ts`) via
`testkit/story/Story.ts` against migrated in-memory Postgres (`PGlite`) and real SQLite
`HookInboxStore`, faking only external boundaries (`IdentityProvider`, Cloudflare,
APNs/FCM/T3 Chat/Axiom HTTP).

To run the opt-in live E2E suite against a real deployed personal/preview stage (Cloudflare +
Neon + Clerk, hard-guarded against `prod`):

```sh
RELAY_LIVE_URL=https://relay-dev-$USER.<your-zone> CLERK_SECRET_KEY=sk_test_... \
  vp run --filter infinitus-relay test:live
```

Pass `RELAY_LIVE_CLERK_USER_ID` (required when `CLERK_SECRET_KEY` is a `sk_live_*` key, so live
Clerk never receives ephemeral user create/delete webhooks) or `RELAY_LIVE_CLERK_TOKEN`. With a
`sk_test_*` key, omitting both mints and deletes an ephemeral Clerk user. Set `RELAY_LIVE_DEPLOY=1`
(with Alchemy stage env configured) to run a full Alchemy deploy → verify → destroy cycle
(`NO_DESTROY=1` keeps the stage for debugging).

Use your own user, never the one the deploy workflow uses: a tunnel your run leaves behind counts
against that user's limit and can block deploys. Local runs all link the same environment, so run one
at a time per user and stage.

## Deployment

The relay deploys with the Alchemy CLI (`vp run --filter infinitus-relay deploy` is `alchemy deploy`
in this directory):

```sh
vp run --filter infinitus-relay deploy
```

The stack provisions the Cloudflare Worker and queues, the team transcripts R2 bucket (the API
token needs Workers R2 Storage Read and Write, #1592), the account email subdomain (Email Sending
Edit, Workers Paid only; `RELAY_ACCOUNT_EMAIL_ENABLED=false` leaves it out), the analytics token (Account API Tokens Edit), managed endpoint resources, database
connectivity, and relay tracing resources. Copy [`infra/relay/.env.example`](./.env.example) to
`infra/relay/.env` and fill in the deployment-specific values before deploying. Alchemy loads that
file from the relay directory. Runtime secrets include Clerk, APNs, and optional FCM credentials. Set
`APNS_ENABLED=false` for an Android-only development deployment without Apple credentials. Production adopts
the configured API and tunnel DNS zones as retained Cloudflare resources. Personal stages reference
the production-owned zones.

The `prod` Alchemy stage owns the protected Neon project (Infinitus: upstream's PlanetScale
database needs a card on file, Neon's free plan does not) and is the shared hosted relay for stable
and nightly clients. Every other stage references that project and provisions an isolated Neon
branch for local development, so deploy `prod` before creating developer stages:

```sh
vp run --filter infinitus-relay deploy -- --stage prod
vp run --filter infinitus-relay deploy -- --env-file .env.local
```

Alchemy defaults personal deployments to the `dev_$USER` stage. Relay custom domains apply the same
DNS-safe sanitization as Alchemy physical resource names, so `prod` uses
`relay.<RELAY_API_ZONE_NAME>` and `dev_julius` uses
`relay-dev-julius.<RELAY_API_ZONE_NAME>`. Managed environment endpoints are provisioned below
`RELAY_TUNNEL_ZONE_NAME`, which may be a different Cloudflare zone. Production tunnel hostnames use
`prod-<digest>.<RELAY_TUNNEL_ZONE_NAME>`; personal stages use
`<stage>-<digest>.<RELAY_TUNNEL_ZONE_NAME>`. `RELAY_DOMAIN` remains available as an explicit API
domain override.

`RELAY_FRONT_MODE` (Infinitus) moves the relay behind a front Worker so it fits Workers Free: `off`
(the default), `standby`, then `live`, one deploy each. Read
[Running the relay on Workers Free](../../docs/internals/relay-workers-free.md) first.

The stack's `PublishClientConfig` action ([`src/clientConfig.ts`](./src/clientConfig.ts)) writes the
deployed relay URL and tracing configuration into the repository-root `.env`, so subsequent source
builds point at the relay that was just deployed without copying values manually. It runs only when
one of those outputs changed, and `T3CODE_RELAY_CLIENT_CONFIG_ENV` redirects it to another file.

### Deployment CI

The relay is versioned separately from client releases. `.github/workflows/deploy-relay.yml` deploys
the shared Alchemy `prod` stage on every push to `main`. Upstream's plan job, its `staging` stage and
the live E2E gate are left out: this repository has no staging relay. Stable and nightly release
builds both resolve their static public config from the `production` GitHub environment. Labeling a
same-repository PR `relay:preview` deploys a `pr-<number>` stage, and the cleanup workflow tears it
down; see [`relay-preview.yml`](../../.github/workflows/relay-preview.yml). Developers can deploy
personal non-production stages locally with any stage name other than `prod`.

The repository must define these Actions variables shared by relay deployments:

- `CLOUDFLARE_ACCOUNT_ID`
- `NEON_ORG_ID`
- `AXIOM_ORG_ID`

The repository must define these Actions secrets shared by relay deployments:

- `CLOUDFLARE_API_TOKEN`
- `NEON_API_KEY`
- `AXIOM_TOKEN`

The `production` GitHub environment must define these Actions variables:

- `RELAY_API_ZONE_NAME`
- `RELAY_TUNNEL_ZONE_NAME`
- `RELAY_DOMAIN` if overriding the derived production relay domain
- `RELAY_ALERT_NOTIFIER_ID`, the Axiom notifier that relay alerts page. Without it the deployment
  creates no monitors or health dashboard. See
  [Relay alerts](../../docs/operations/05_relay-observability.md#alerts).
- `RELAY_WARNING_NOTIFIER_ID`, optional, the Axiom notifier for relay warnings
- `CLERK_PUBLISHABLE_KEY`
- `CLERK_JWT_AUDIENCE`
- `CLERK_JWT_TEMPLATE`
- `APNS_ENVIRONMENT`
- `APNS_TEAM_ID`
- `APNS_KEY_ID`
- `APNS_BUNDLE_ID`

The `production` GitHub environment must define these Actions secrets:

- `CLERK_SECRET_KEY`
- `APNS_PRIVATE_KEY`
- `FCM_SERVICE_ACCOUNT` when Android push is enabled
- `T3CHAT_LINK_SECRET`, optional, shared with T3 Chat's `T3CODE_LINK_SECRET`. Without it the
  T3 Chat account link is off. Local and preview stages can set `T3CHAT_URL` to point
  at another T3 Chat deployment; production uses `https://t3.chat`.

The account-scoped repository credentials are consumed by Alchemy while provisioning relay stages; they
are not bound into the relay Worker. The production deployment uses an Axiom personal access token,
so `AXIOM_ORG_ID` must accompany `AXIOM_TOKEN`. The release workflow reads the production relay's
derived public URL and Clerk publishable key from the same environment for downstream desktop, CLI,
and hosted web builds.

See:

- [T3 Connect setup](../../docs/operations/02_connect-setup.md) for Clerk keys, JWT templates, and sign-up restrictions.
- [Relay Observability](../../docs/operations/05_relay-observability.md) for deployment tracing and diagnostics.
- [T3 Connect architecture](../../docs/internals/06_t3-connect.md) for environment linking and trust boundaries.
