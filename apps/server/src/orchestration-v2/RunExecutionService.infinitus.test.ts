import { assert, describe, it } from "@effect/vitest";
import { ProviderDriverKind } from "@infinitus/contracts/providerInstance";
import {
  ProviderThreadId,
  ProviderTurnId,
  RunAttemptId,
  RunId,
  ThreadId,
} from "@infinitus/contracts/baseSchemas";
import type * as ProviderAdapter from "@infinitus/provider-core/server/ProviderAdapter";
import * as Effect from "effect/Effect";

import * as RunExecutionService from "./RunExecutionService.ts";
import type { ProviderEventBuilder } from "../../testkit/story/ProviderEvents.ts";
import { Story, Thread } from "../../testkit/story/Story.ts";

// #1514, #1668: a provider that finishes under a turn id the run never saw still settles it.
describe("a run settles when its agent finishes under another turn id (#1668)", () => {
  it("routes a terminal for another turn of the run's own provider thread to the root", () => {
    const identity: RunExecutionService.ProviderEventRouteIdentity = {
      threadId: ThreadId.make("thread:abandoned-turn"),
      runId: RunId.make("run:abandoned-turn"),
      attemptId: RunAttemptId.make("attempt:abandoned-turn"),
      providerThreadId: ProviderThreadId.make("provider-thread:abandoned-turn"),
      runOrdinal: 1,
    };
    const rootProviderTurnId = ProviderTurnId.make("provider-turn:abandoned-turn:root");
    const otherTurnId = ProviderTurnId.make("provider-turn:abandoned-turn:other");
    const terminal = (input: {
      readonly providerThreadId?: ProviderThreadId;
      readonly providerTurnId: ProviderTurnId;
      readonly runOrdinal?: number;
    }): ProviderAdapter.ProviderAdapterEvent => ({
      type: "turn.terminal",
      driver: ProviderDriverKind.make("codex"),
      providerThreadId: input.providerThreadId ?? identity.providerThreadId,
      providerTurnId: input.providerTurnId,
      runOrdinal: input.runOrdinal ?? 1,
      status: "completed",
      failure: null,
      threadDisposition: "reusable",
    });
    const initial = RunExecutionService.makeProviderEventRoutingState({
      identity,
      providerTurnId: rootProviderTurnId,
    });

    // Another provider thread's terminal is never this run's.
    assert.isFalse(
      RunExecutionService.routeProviderEvent(
        terminal({
          providerThreadId: ProviderThreadId.make("provider-thread:abandoned-turn:other"),
          providerTurnId: otherTurnId,
        }),
        identity,
        initial,
      )[0],
    );
    // A stopped earlier run's late terminal carries its own ordinal.
    assert.isFalse(
      RunExecutionService.routeProviderEvent(
        terminal({ providerTurnId: otherTurnId, runOrdinal: 2 }),
        identity,
        initial,
      )[0],
    );
    // A restarted run's earlier attempt shares its ordinal; that turn's late terminal is not the root's.
    assert.isFalse(
      RunExecutionService.routeProviderEvent(
        terminal({ providerTurnId: otherTurnId }),
        { ...identity, supersededProviderTurnIds: new Set([otherTurnId]) },
        initial,
      )[0],
    );
    const [accepted, ended] = RunExecutionService.routeProviderEvent(
      terminal({ providerTurnId: otherTurnId }),
      identity,
      initial,
    );
    assert.isTrue(accepted);
    assert.isTrue(ended.rootTurnEnded);
    assert.equal(ended.rootProviderTurnId, rootProviderTurnId);
    // Once the root ended, a later run's terminal on this thread is not ours.
    assert.isFalse(
      RunExecutionService.routeProviderEvent(
        terminal({ providerTurnId: ProviderTurnId.make("provider-turn:abandoned-turn:next") }),
        identity,
        ended,
      )[0],
    );
    // A run whose attempt never learned its root turn id settles the same way.
    assert.isTrue(
      RunExecutionService.routeProviderEvent(
        terminal({ providerTurnId: otherTurnId }),
        identity,
        RunExecutionService.makeProviderEventRoutingState({ identity, providerTurnId: null }),
      )[0],
    );
  });

  const story = Story.make({ name: "run-execution-infinitus" });
  const completedUnderAnotherTurnId = (threadId: ThreadId): ProviderEventBuilder => ({
    _tag: "ProviderEventBuilder",
    label: "turn completed under another turn id",
    threadId,
    build: (turn) =>
      Effect.succeed({
        events: [
          {
            type: "turn.terminal",
            driver: turn.driver,
            providerThreadId: turn.providerThreadId,
            providerTurnId: ProviderTurnId.make(`${turn.providerTurnId}:other`),
            runOrdinal: turn.runOrdinal,
            status: "completed",
            failure: null,
            threadDisposition: "reusable",
          },
        ],
        ingested: (event) =>
          event.type === "run.updated" &&
          event.payload.id === turn.runId &&
          event.payload.status === "completed",
      }),
  });

  it.effect("finalizes the run when the provider finishes under another turn id", () => {
    const t1 = Thread.ref("abandoned-turn-finalizes");
    return story(
      Story.runningTurn(t1, "Finish under another turn id."),
      Story.emit(completedUnderAnotherTurnId(t1)),
      Story.runs(t1, ["completed"]),
    );
  });
});
