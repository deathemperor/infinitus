import { formatCompactRelativeTime } from "@infinitus/client-runtime/relative-time";
import { mSource } from "gt-react";
import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { ScopedThreadRef } from "@infinitus/contracts/environment";
import { scopeThreadRef, scopedThreadKey } from "@infinitus/client-runtime/environment";
import { limitStopLine } from "@infinitus/client-runtime/state/infinitusLimitStops";
import * as Schema from "effect/Schema";
import { ChevronDownIcon } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";

import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useNowMinute } from "../../hooks/useNowMinute";
import { useClientSettings } from "../../hooks/useSettings";
import { useDelegatedUnderParent } from "../../state/entities";
import { infinitusLimitStopsAtom } from "../../state/infinitus";
import { formatShortTimestamp } from "../../timestampFormat";
import type { SidebarThreadSummary } from "../../types";
import { cn } from "~/lib/utils";
import { collectNeedsAttention, type NeedsAttentionStatus } from "./sidebarNeedsAttention.logic";

// Open by default; collapsed it still shows the count.
const NEEDS_ATTENTION_EXPANDED_KEY = "infinitus:sidebar:needs-attention-expanded";

// Same words and hues as the rows' status pills, so a thread reads the same
// here and in its place in the list.
const STATUS_LABEL: Record<NeedsAttentionStatus, { label: string; className: string }> = {
  approval: { label: "Approval", className: "text-warning-foreground" },
  input: { label: "Input", className: "text-indigo-600 dark:text-indigo-300" },
  action: { label: "Needs you", className: "text-indigo-600 dark:text-indigo-300" },
  limited: { label: "Limited", className: "text-warning" },
};

/**
 * Fork (#269 D): the threads blocked on the user, above the list, across
 * every project and environment. Pure presentation over the same status
 * resolution the rows and the next-attention key use; hidden when nothing
 * waits. Clicking a row is the same click as on the row below.
 */
export function SidebarNeedsAttention(props: {
  readonly threads: ReadonlyArray<SidebarThreadSummary>;
  readonly routeThreadKey: string | null;
  readonly environmentLabelById: ReadonlyMap<EnvironmentId, string>;
  readonly projectDisplayNameByKey: ReadonlyMap<string, string>;
  readonly onThreadClick: (event: ReactMouseEvent, threadRef: ScopedThreadRef) => void;
}) {
  const [expanded, setExpanded] = useLocalStorage(
    NEEDS_ATTENTION_EXPANDED_KEY,
    true,
    Schema.Boolean,
  );
  const toggle = () => setExpanded((value) => !value);
  const limitStops = useAtomValue(infinitusLimitStopsAtom);
  const timestampFormat = useClientSettings((settings) => settings.timestampFormat);
  const nowMinute = useNowMinute();
  const nowMs = Date.parse(nowMinute);
  const delegatedUnderParent = useDelegatedUnderParent();
  const entries = collectNeedsAttention(
    props.threads,
    limitStops,
    (stop) => limitStopLine(stop, (iso) => formatShortTimestamp(iso, timestampFormat), nowMs),
    delegatedUnderParent,
  );
  if (entries.length === 0) return null;
  const showEnvironment = props.environmentLabelById.size > 1;
  return (
    <section
      aria-label="Needs attention"
      data-testid="sidebar-needs-attention"
      className="mx-0.5 mb-1"
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={expanded}
        data-testid="sidebar-needs-attention-toggle"
        className="flex h-8 w-full cursor-pointer items-center gap-2 px-2 text-left text-xs font-medium text-warning-foreground"
      >
        <span className="shrink-0">
          {expanded ? "Needs attention" : `Needs attention (${entries.length})`}
        </span>
        <span aria-hidden className="h-px min-w-2 flex-1 bg-warning/25" />
        <ChevronDownIcon
          aria-hidden
          className={cn("size-3 shrink-0 transition-transform", expanded && "rotate-180")}
        />
      </button>
      {expanded ? (
        <ul role="list" className="flex flex-col gap-px">
          {entries.map((entry) => {
            const threadRef = scopeThreadRef(entry.thread.environmentId, entry.thread.id);
            const threadKey = scopedThreadKey(threadRef);
            const status = STATUS_LABEL[entry.status];
            const projectName =
              props.projectDisplayNameByKey.get(
                `${entry.thread.environmentId}:${entry.thread.projectId}`,
              ) ?? null;
            const environmentLabel = showEnvironment
              ? (props.environmentLabelById.get(entry.thread.environmentId) ?? null)
              : null;
            const where = [projectName, environmentLabel].filter(
              (part): part is string => part !== null,
            );
            const waited = formatCompactRelativeTime(entry.since, mSource, nowMs);
            return (
              <li key={threadKey} className="list-none" data-needs-attention-thread={threadKey}>
                <button
                  type="button"
                  onClick={(event) => props.onThreadClick(event, threadRef)}
                  aria-current={props.routeThreadKey === threadKey ? "page" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-0.5 rounded-md px-2.5 py-1.5 text-left hover:bg-sidebar-row-hover",
                    props.routeThreadKey === threadKey && "bg-sidebar-row-hover",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm">
                    <span className={cn("shrink-0 text-xs font-medium", status.className)}>
                      {status.label}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sidebar-foreground">
                      {entry.thread.title}
                    </span>
                    {waited.length > 0 ? (
                      <span className="shrink-0 text-xs text-sidebar-muted-foreground/70">
                        {waited}
                      </span>
                    ) : null}
                  </span>
                  {where.length > 0 || entry.summary !== null ? (
                    <span className="min-w-0 truncate text-xs text-sidebar-muted-foreground/70">
                      {entry.summary ?? where.join(" · ")}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
