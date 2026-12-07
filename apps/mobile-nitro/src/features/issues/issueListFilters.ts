import type { IssueListFilters } from "@infinitus/client-runtime/issue-list";
import { Atom } from "effect/reactivity";

/** Shared by the issue list and the screens that search a tracker for a label or person. */
export const issueListFiltersAtom = Atom.make<IssueListFilters>({
  labels: [],
  assignee: null,
}).pipe(Atom.keepAlive);
