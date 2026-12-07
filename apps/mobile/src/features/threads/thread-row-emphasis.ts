import type { ThreadListV2Status } from "./threadListV2";

/** The card dims while its thread is busy; the title's weight follows the shared recede rule. */
export function shouldFadeThreadRow(input: {
  readonly status: ThreadListV2Status;
  readonly selected: boolean;
}): boolean {
  return (
    !input.selected &&
    (input.status === "preparing" ||
      input.status === "working" ||
      input.status === "waiting" ||
      input.status === "held" ||
      input.status === "paused")
  );
}
