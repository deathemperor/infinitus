import * as NodeServices from "@effect/platform-node/NodeServices";
import { PGlite } from "@electric-sql/pglite";
import { makeExecutionMemo } from "alchemy/Runtime/ExecutionMemo";
import { drizzle } from "drizzle-orm/pglite";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Scope from "effect/Scope";
import * as Semaphore from "effect/Semaphore";
import * as SqlError from "effect/sql/SqlError";

import * as RelayDb from "../src/db.ts";

const toSqlError = (cause: unknown) =>
  SqlError.isSqlError(cause)
    ? cause
    : new SqlError.SqlError({
        reason: new SqlError.UnknownError({
          cause,
          message: cause instanceof Error ? cause.message : String(cause),
        }),
      });

const TxDepth = Context.Reference<number>("effect/sql/SqlClient/TransactionConnection/pglite", {
  defaultValue: () => 0,
});

// Separate from `TxDepth` so helpers that strip `effect/sql/SqlClient/TransactionConnection*`
// (like `CloudflareApiPause`) do not self-deadlock trying to re-acquire the single-connection lock.
const HoldsLock = Context.Reference<boolean>("t3code-relay/testkit/PGliteRelayDb/HoldsLock", {
  defaultValue: () => false,
});

<<<<<<< HEAD
interface RelayEvent {
  openPools: number;
}

const CurrentEvent = Context.Reference<RelayEvent | undefined>(
  "infinitus-relay/testkit/PGliteRelayDb/CurrentEvent",
  { defaultValue: () => undefined },
);

// Production opens one pool per scope through the same memo, and closes it with that scope.
const openPool = Effect.runSync(
  makeExecutionMemo(
    Effect.gen(function* () {
      const event = yield* CurrentEvent;
      if (event === undefined) return event;
      event.openPools += 1;
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          event.openPools -= 1;
        }),
      );
      return event;
    }),
  ),
);

/**
 * Infinitus: runs `effect` as workerd runs one request, cron or queue batch. The Worker keeps its
 * services across events, so a query in a scope that outlives this one would leave its pool to the
 * next event, which workerd refuses.
 */
export const asEvent = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.suspend(() => {
    const event: RelayEvent = { openPools: 0 };
    return effect.pipe(
      Effect.provideService(CurrentEvent, event),
      Effect.scoped,
      Effect.exit,
      Effect.flatMap((exit) =>
        event.openPools === 0
          ? exit
          : Effect.die(new Error("A query ran in a scope that outlives its event")),
      ),
    );
  });
=======
/** Runs queries as if on their own connection, so a story can hold one while others continue. */
export const onSeparateConnection = Effect.provideService(HoldsLock, true);
>>>>>>> upstream-sync-05a22e8d03-upstream-renamed

const execSql = (pg: PGlite, sqlText: string) =>
  Effect.tryPromise({
    try: () => pg.exec(sqlText),
    catch: toSqlError,
  }).pipe(Effect.asVoid);

const makeWithTransaction = (pg: PGlite, lock: Semaphore.Semaphore) => {
  let savepointCounter = 0;

  return <A, E, R>(effect: Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError.SqlError, R> =>
    Effect.gen(function* () {
      const depth = yield* TxDepth;
      const holdsLock = yield* HoldsLock;
      if (depth === 0 && !holdsLock) {
        return yield* lock.withPermits(1)(
          Effect.uninterruptibleMask((restore) =>
            Effect.gen(function* () {
              yield* execSql(pg, "BEGIN");
              const exit = yield* Effect.exit(
                restore(effect).pipe(
                  Effect.provideService(TxDepth, 1),
                  Effect.provideService(HoldsLock, true),
                ),
              );
              if (Exit.isSuccess(exit)) {
                yield* execSql(pg, "COMMIT");
                return exit.value;
              }
              yield* execSql(pg, "ROLLBACK").pipe(Effect.ignore);
              return yield* Effect.failCause(exit.cause);
            }),
          ),
        );
      }

      const sp = `sp_${++savepointCounter}`;
      return yield* Effect.uninterruptibleMask((restore) =>
        Effect.gen(function* () {
          yield* execSql(pg, `SAVEPOINT ${sp}`);
          const exit = yield* Effect.exit(
            restore(effect).pipe(Effect.provideService(TxDepth, depth + 1)),
          );
          if (Exit.isSuccess(exit)) {
            yield* execSql(pg, `RELEASE SAVEPOINT ${sp}`);
            return exit.value;
          }
          yield* execSql(pg, `ROLLBACK TO SAVEPOINT ${sp}`).pipe(Effect.ignore);
          return yield* Effect.failCause(exit.cause);
        }),
      );
    });
};

// Production builders are Effects; PGlite's are promises, so each thenable builder delegates
// Effect protocol members (pipe, Symbol.iterator, EffectTypeId, etc.) to a lazy Effect.tryPromise.
// Concurrent non-transactional queries share the connection lock so they cannot interleave with an
// active BEGIN...ROLLBACK on the single PGlite handle.
const asEffects = (
  value: object,
  withTransaction: ReturnType<typeof makeWithTransaction>,
  lock: Semaphore.Semaphore,
): unknown => {
  const isThenable = typeof (value as { readonly then?: unknown }).then === "function";
  let cachedEffect: Effect.Effect<unknown, SqlError.SqlError> | undefined;
  const getEffect = () =>
    (cachedEffect ??= Effect.gen(function* () {
      const scope = yield* Effect.serviceOption(Scope.Scope);
      if (Option.isSome(scope)) {
        const owner = yield* openPool.pipe(Scope.provide(scope.value));
        if (owner !== (yield* CurrentEvent)) {
          return yield* Effect.die(new Error("A query used another event's database pool"));
        }
      }
      const holdsLock = yield* HoldsLock;
      const runQuery = Effect.tryPromise({
        try: () => value as PromiseLike<unknown>,
        catch: toSqlError,
      });
      return holdsLock ? yield* runQuery : yield* lock.withPermits(1)(runQuery);
    }));

  return new Proxy(value, {
    has(target, key) {
      if (Reflect.has(target, key)) return true;
      return isThenable && Reflect.has(getEffect(), key);
    },
    get(target, key) {
      if (key === "$client") {
        const rawClient: unknown = Reflect.get(target, key);
        return typeof rawClient === "object" && rawClient !== null
          ? new Proxy(rawClient, {
              get(clientTarget, clientKey) {
                if (clientKey === "withTransaction") return withTransaction;
                return Reflect.get(clientTarget, clientKey);
              },
            })
          : rawClient;
      }
      if (isThenable && !Reflect.has(target, key)) {
        const effect = getEffect();
        if (Reflect.has(effect, key)) {
          const effectMember: unknown = Reflect.get(effect, key, effect);
          return typeof effectMember === "function" ? effectMember.bind(effect) : effectMember;
        }
      }
      const member: unknown = Reflect.get(target, key);
      if (typeof member !== "function") return member;
      return (...args: Array<unknown>) => {
        const result: unknown = member.apply(target, args);
        return typeof result === "object" && result !== null
          ? asEffects(result, withTransaction, lock)
          : result;
      };
    },
  });
};

let migratedSnapshotPromise: Promise<File | Blob> | undefined;

const loadMigratedSnapshot = () => {
  migratedSnapshotPromise ??= Effect.runPromise(
    Effect.gen(function* () {
      const pg = yield* Effect.promise(() => PGlite.create());
      try {
        const fs = yield* FileSystem.FileSystem;
        const path = yield* Path.Path;
        const migrationsDir = yield* path.fromFileUrl(
          new URL("../migrations/postgres/", import.meta.url),
        );
        for (const name of (yield* fs.readDirectory(migrationsDir)).toSorted()) {
          const migration = yield* fs.readFileString(`${migrationsDir}${name}/migration.sql`);
          yield* Effect.promise(() => pg.exec(migration));
        }
        return yield* Effect.promise(() => pg.dumpDataDir("none"));
      } finally {
        yield* Effect.promise(() => pg.close()).pipe(Effect.ignore);
      }
    }).pipe(Effect.provide(NodeServices.layer)),
  );
  return migratedSnapshotPromise;
};

/**
 * A migrated in-memory Postgres backed by a cached PGlite snapshot.
 * `db` seeds and reads rows, `pg` runs raw SQL, `layer` provides both
 * `RelayDb` and `RelayTransactions` with real BEGIN/COMMIT/ROLLBACK semantics.
 */
export const makePgliteRelayDb = Effect.gen(function* () {
  const snapshot = yield* Effect.promise(loadMigratedSnapshot);
  const pg = yield* Effect.acquireRelease(
    Effect.promise(() => PGlite.create({ loadDataDir: snapshot })),
    (client) => Effect.promise(() => client.close()),
  );
  const db = drizzle({ client: pg });
  const lock = Semaphore.makeUnsafe(1);
  const withTransaction = makeWithTransaction(pg, lock);
  const effectDb = asEffects(db, withTransaction, lock) as RelayDb.RelayDb["Service"];
  const layerDb = Layer.succeed(RelayDb.RelayDb, effectDb);
  return {
    pg,
    db,
    effectDb,
    layer: Layer.merge(layerDb, RelayDb.RelayTransactions.layer.pipe(Layer.provide(layerDb))),
  };
});
