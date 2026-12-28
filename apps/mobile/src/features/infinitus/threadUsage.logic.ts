import type { ThreadUsageRollup } from "@infinitus/contracts/threadUsage";
import { formatDuration } from "@infinitus/shared/orchestrationTiming";
import { threadUsageReported } from "@infinitus/shared/threadUsage";
import { formatDateTimeShort, formatTokens, formatUsd } from "@infinitus/shared/usageFormat";

/** One card of the thread settings sheet's usage rows. */
export interface ThreadUsageRow {
  readonly label: string;
  readonly value: string;
}

/**
 * Fork (#834): the phone's thread usage rows from the client's rollup. Every number is the
 * provider's estimate, so each carries "≈"; no cost-bearing turn says so instead of $0.00.
 * Tool calls and time working (#927) show only when counted. A thread that reported no
 * usage (`threadUsageReported` false) drops the token and cost rows (#1026).
 */
export function threadUsageRows(usage: ThreadUsageRollup): ReadonlyArray<ThreadUsageRow> {
  const reported = threadUsageReported(usage);
  const tokens = (label: string, count: number): ThreadUsageRow[] =>
    count === 0 || !reported ? [] : [{ label, value: `≈ ${formatTokens(count)}` }];
  return [
    { label: "Turns", value: turnsValue(usage) },
    ...(usage.toolCalls === undefined
      ? []
      : [{ label: "Tool calls", value: String(usage.toolCalls) }]),
    ...(usage.durationMs === undefined
      ? []
      : [{ label: "Duration", value: formatDuration(usage.durationMs) }]),
    ...tokens("Input tokens", usage.inputTokens),
    ...tokens("Output tokens", usage.outputTokens),
    ...tokens("Cached input", usage.cachedInputTokens),
    ...tokens("Cache creation", usage.cacheCreationTokens),
    ...tokens("Reasoning", usage.reasoningTokens),
    ...(usage.models.length === 0
      ? []
      : [
          { label: usage.models.length === 1 ? "Model" : "Models", value: usage.models.join(", ") },
        ]),
    ...(reported
      ? [
          {
            label: "Cost",
            value: usage.costUsd === null ? "Cost not recorded" : `≈ ${formatUsd(usage.costUsd)}`,
          },
        ]
      : []),
    { label: "Last turn", value: formatDateTimeShort(usage.lastTurnAt) },
  ];
}

function turnsValue(usage: ThreadUsageRollup): string {
  if (usage.subagentTurns === 0) return String(usage.turns);
  return `${usage.turns} (${usage.subagentTurns} ran subagents)`;
}

/**
 * The caveats under the rows: what the numbers are, and where they
 * understate. Always at least the first.
 */
export function threadUsageNotes(usage: ThreadUsageRollup): ReadonlyArray<string> {
  const notes = [
    threadUsageReported(usage)
      ? "Estimates from the provider, not billing."
      : "Usage not reported by this provider.",
  ];
  if (usage.source === "transcript") notes.push("Estimated from the transcript.");
  if (usage.subagentTurns > 0) notes.push("Subagent tokens are not counted.");
  return notes;
}
