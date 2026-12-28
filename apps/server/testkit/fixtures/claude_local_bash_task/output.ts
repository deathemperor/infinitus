import { assert } from "@effect/vitest";
import type { ProviderReplayTranscript } from "@infinitus/contracts/orchestrationV2";

import type { OrchestratorV2ScenarioResult } from "../../OrchestratorScenario.ts";
import {
  assertBaseProjection,
  assertSemanticProjectionIntegrity,
  assertUserMessagesInclude,
  assertVisibleTurnItemsMirrorLocalTurnItems,
  assistantTexts,
  CLAUDE_LOCAL_BASH_TASK_PROMPT,
  projectionFor,
} from "../shared.ts";

export function assertClaudeLocalBashTaskOutput(
  result: OrchestratorV2ScenarioResult,
  transcript: ProviderReplayTranscript,
) {
  assertBaseProjection({ result, transcript, runCount: 1, runStatuses: ["completed"] });

  assert.equal(
    result.projections.size,
    1,
    "Claude local_bash task lifecycle events must not create child app threads",
  );

  const projection = projectionFor(result, transcript.scenario);
  assertSemanticProjectionIntegrity(projection);
  assertVisibleTurnItemsMirrorLocalTurnItems(projection);
  assertUserMessagesInclude(projection, [CLAUDE_LOCAL_BASH_TASK_PROMPT]);
  assert.deepEqual(
    projection.turnItems.filter((item) => item.type !== "checkpoint").map((item) => item.type),
    ["user_message", "assistant_message", "command_execution", "assistant_message"],
  );

  assert.lengthOf(
    projection.subagents,
    0,
    "Claude local_bash task lifecycle events must not project subagents",
  );
  assert.lengthOf(
    projection.nodes.filter((node) => node.kind === "subagent"),
    0,
    "Claude local_bash task lifecycle events must not project subagent nodes",
  );

  assert.deepEqual(assistantTexts(projection.turnItems), [
    "I'll run the typecheck command now.",
    "claude local bash task fixture complete",
  ]);

  const command = projection.turnItems.find((item) => item.type === "command_execution");
  assert.isDefined(command);
  // The recorded command names upstream's package scope, which the rename
  // script would rewrite here but not in the transcript.
  assert.include(JSON.stringify(command ?? null), "/web typecheck");
  assert.include(JSON.stringify(command?.output ?? null), "tsgo --noEmit");
}
