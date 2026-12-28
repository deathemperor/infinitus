# Running the relay on Workers Free

Workers Free stops a Worker after 10 ms of CPU per event. The relay needs several times that on a
warm isolate and far more on a cold one, and most of it is Effect, Alchemy and the relay's own
bundle rather than anything worth optimising away. A Durable Object gets 30 s per event on the same
plan. So the relay can run inside an object, `RelayObject`, behind a front Worker that only forwards
([`front.ts`](../../infra/relay/src/front/front.ts)).

`RELAY_FRONT_MODE` chooses who answers. It is read at deploy time.

| Mode            | Requests, crons and queue batches go to                | Front Worker                 |
| --------------- | ------------------------------------------------------ | ---------------------------- |
| `off` (default) | the `Api` Worker                                       | none                         |
| `standby`       | the `Api` Worker                                       | on its `workers.dev` address |
| `live`          | the front Worker, which forwards them to `RelayObject` | on a route over the domain   |

## Why it is shaped this way

- **The object lives in the `Api` script, not a new one.** `HookInboxObject` keeps undelivered
  webhooks in its own storage, and an object class cannot change script without a transfer. Hosting
  `RelayObject` beside it means the cutover moves no storage. It must not live in the front's
  script, which would then load the whole bundle, and a service binding would not do in its place: the called
  Worker has its own 10 ms.
- **The front must not import Effect, Alchemy or relay code.** Its whole job is to start cold in
  under 10 ms.
- **A route, not a domain move.** Alchemy refuses to attach a hostname another Worker holds, and
  detaching it first deletes the DNS record. A route on the same hostname runs ahead of the custom
  domain, so `Api` keeps the domain in every mode and removing the route is the way back.
- **Queue consumers keep their Alchemy names in every mode**, so a cutover re-points them. A queue
  has one Worker consumer and Cloudflare refuses a second.
- **`Api` answers crons and batches itself in every mode.** During a cutover Cloudflare can still
  send it a batch, and a Worker with no handler acknowledges the batch and loses it.
- **Several objects, by fixed names.** An object's events share one allowance of outbound calls (50
  on Free) that refills when an event arrives, so each cron and each queue has its own object and
  cannot spend a request's allowance. It is also why `live` shrinks the batches
  (`OBJECT_BATCHES`). Names are fixed because a new object starts a cold isolate.
- **Queue decisions cross as data.** The object returns ack or retry for each message and the front
  applies them. The object's failures must reject: Alchemy returns a typed failure as an ordinary
  value, which the front would take for success, so `runCron` and `runQueueBatch` only die.

## When the object fails

- Unreachable, overloaded or reset: requests get 503 with `retry-after`, a cron run is recorded as
  failed, and a batch is retried by the queue's own settings, then dead-lettered.
- Requests share one object, so on Free they share its 50 outbound calls until the next event
  arrives. A burst past that fails as an unreachable upstream would: a webhook is held or refused,
  a tunnel is not provisioned and the client can retry. If that shows up, spread requests over more
  objects by hashing something into the name in `front.ts`.
- New code or a new secret reaches an object when it next goes idle. A busy one keeps the old
  version for up to 5 minutes, then Cloudflare resets it and cuts off what it was running. Nothing
  the relay needs lives in memory.
- The object has 128 MB and one thread for all requests. A CPU-bound request delays the others,
  which separate isolates used to absorb.
- Handlers in an object get no abort signal when a client disconnects.

## Switching

Each step is one deploy: change the GitHub variable, then run `deploy-relay.yml` by hand. The deploy
token needs Workers Routes Edit on the API zone before `live`.

1. `standby` creates the front Worker without traffic. Check `/health` on its `workers.dev`
   address, which goes through the object to the same database.
2. `live` adds the route, moves the crons and re-points the consumers. Alchemy does these in
   parallel, in no useful order. That is safe because both Workers can answer everything
   throughout. Messages wait for the seconds it takes to recreate a consumer. Cloudflare can take up
   to 15 minutes to spread a cron change, so a run may be skipped or happen twice; the jobs allow
   both.
3. Leave the paid plan only after `live` has run for a few days, with
   `RELAY_ACCOUNT_EMAIL_ENABLED=false` already deployed. First read the objects' billed time in
   Cloudflare's analytics: a few minutes to a few hours a day is right, and close to 24 h for any
   one object means something keeps it awake and Free's daily allowance will run out.

**To undo**, set `standby` or `off` and deploy. To give requests back to `Api` at once, delete the
route over the relay's hostname in the Cloudflare dashboard: the custom domain is still there. On an
account already on Free, go back to Workers Paid before either one: both give the traffic to `Api`,
which Free stops for CPU.

**If a `live` deploy fails half way, run `live` again until it succeeds, and only then go back.**
Alchemy looks for routes only in zones its state names, and refuses a consumer it does not remember
creating. A step that finished without being recorded is therefore invisible to `standby` and `off`,
which can report success with the front still serving. A repeated `live` picks both up.

**Never `git revert` this feature while the front Worker exists.** Cloudflare refuses to delete an
object class another script binds to. Deploy `off` first.

## What Free still does not cover

- Requests and object time are limited per account, not per Worker. Over the request limit
  Cloudflare answers for every Worker, the front included. Nothing in `RelayObject` may hold a timer
  or a socket open: that keeps the object awake and billed.
- Queues keep messages for 24 h on Free and refuse another value. The delivery and release queues
  leave it unset so no deploy tries. Losing one to age is harmless: a push is stale after minutes,
  and the next sweep queues a release again.
- An account-deletion pass over many environments can pass 50 calls. It fails and the next pass
  continues.
- Alchemy keeps its deploy state in a Worker of its own (`alchemy-state-store`), which sometimes
  needs more than 10 ms. Its client retries, so deploys should still work, but nobody has tried. The
  way out is Alchemy's bucket-backed store over R2, which needs no Worker.
