import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Logger from "effect/Logger";
import * as Scope from "effect/Scope";
import * as Tracer from "effect/Tracer";

// What the bridge gives each event. A value built with one event's tracer or scope would keep
// using it after that event closed it.
const withoutEventServices = Context.omit(
  Layer.CurrentMemoMap,
  Logger.CurrentLoggers,
  Scope.Scope,
  Tracer.ParentSpan,
  Tracer.Tracer,
);

/**
 * Runs `build` on first use, with the Worker's init context, and keeps its value for the isolate.
 * workerd drops a fiber that waits on another event's promise: early events each build their own,
 * and the kept value must not share in-flight work (`Effect.cached`, `Cache`, `Deferred`).
 */
export const perIsolate = Effect.fnUntraced(function* <A, E, R>(build: Effect.Effect<A, E, R>) {
  const services = withoutEventServices(yield* Effect.context<Exclude<R, Scope.Scope>>());
  // Never closed: workerd does not say when an isolate ends.
  const scope = Scope.makeUnsafe();
  let kept: { readonly value: A } | undefined;
  return Effect.suspend(() =>
    kept === undefined
      ? build.pipe(
          Effect.updateContext(
            (_event: Context.Context<never>) =>
              Context.add(services, Scope.Scope, scope) as Context.Context<R>,
          ),
          Effect.tap((value) =>
            Effect.sync(() => {
              kept = { value };
            }),
          ),
        )
      : Effect.succeed(kept.value),
  );
});

/** `layer`, built once per isolate. See {@link perIsolate}. */
export const layerPerIsolate = <A, E, R>(layer: Layer.Layer<A, E, R>) =>
  Effect.map(perIsolate(Layer.build(layer)), Layer.effectContext);

/**
 * `Effect.context` for a kept service that provides it to its own later calls. Without the omit
 * they would run in the isolate's scope and share its database pool, which workerd refuses.
 */
export const contextWithoutScope = <R>() =>
  Effect.map(Effect.context<R>(), Context.omit(Scope.Scope));
