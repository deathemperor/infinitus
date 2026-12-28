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
  cannot spend a request's allowance. It is also why `batchSize` times `maxConcurrency`, times the
  calls a message makes, stays under 50 in `worker.ts`. Names are fixed because a new object starts
  a cold isolate.
- **Queue decisions cross as data.** The object returns ack or retry for each message and the front
  applies them. The object's failures must reject: Alchemy returns a typed failure as an ordinary
  value, which the front would take for success, so `runCron` and `runQueueBatch` only die.

## When the object fails

- Unreachable, overloaded or reset by a deploy: requests get 503 with `retry-after`, a cron run is
  recorded as failed, and a batch is retried by the queue's own settings, then dead-lettered.
- Requests share one object, so on Free they share its 50 outbound calls until the next event
  arrives. A burst of calls past that fails as an unreachable upstream would: a webhook is held or
  refused, a tunnel is not provisioned and the client can retry. If that shows up, give requests
  more objects by hashing something into the name in `front.ts`.
- A deploy resets running objects as it does isolates. Nothing the relay needs lives in memory.
- The object has 128 MB and one thread for all requests. A CPU-bound request delays the others,
  which separate isolates used to absorb.
- The object bridge gives handlers no `waitUntil` or abort signal of their own. Trace export still
  finishes after the response.

## Switching

Each step is one deploy (`deploy-relay.yml`, run by hand after changing the GitHub variable).

1. `standby`. Creates the front Worker without traffic. Check `/health` on its `workers.dev`
   address, which goes through the object to the same database.
2. `live`. Alchemy updates `Api` first (its crons go), then creates the route and the crons on the
   front, then re-points the consumers. The hostname always has a Worker behind it. Each consumer is
   deleted and created again, seconds in which messages wait. Cloudflare can take up to 15 minutes to
   spread a cron change, and may skip runs until then; both jobs pick up where they left off. The deploy
   token needs Workers Routes Edit on the API zone.
3. Leave the paid plan only after `live` has run for a while. `RELAY_ACCOUNT_EMAIL_ENABLED=false`
   has to be deployed before that.

**To undo**, set `standby` or `off` and deploy: the same steps in reverse. Never `git revert` this
feature while the front exists, because Cloudflare refuses to delete an object class another script
binds to. Deploy `off` first. If a `live` deploy fails at the route, `Api` still has the traffic and
the queues but not its crons, so deploy `standby` at once.

## What Free still does not cover

- 100,000 requests a day is for the whole account. Over it, Cloudflare answers for every Worker,
  the front included.
- 13,000 GB-s of object time a day is for the account too. One object awake all day is 11,060. The
  relay's objects are evicted when idle, and nothing in them may hold a timer or a socket open.
- Queue retention cannot be set on Free. `queues.ts` declares the same 24 h, so a deploy should find
  nothing to change; whether Cloudflare accepts the value when it creates a queue there is untested.
- An account-deletion pass over many environments can pass 50 calls. It fails and the next pass
  continues.
- Alchemy keeps its deploy state in a Worker of its own (`alchemy-state-store`), which passes 10 ms
  at times. Its client retries, so deploys should still work; that is not proven. If deploys start failing there, Alchemy's bucket-backed store over R2
  needs no Worker.
