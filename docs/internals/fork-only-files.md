# Fork-only files

The files that exist only in the Infinitus fork, with what each one does
and the traps a maintainer would not find from the source. One bullet per
file or directory. Upstream files the fork edits are in
`fork-registration-points.md`. Moved whole from INFINITUS.md (#1339);
per-feature pages under `docs/internals/` keep taking narratives out of
these bullets.

- `*.infinitus.test.ts` beside an upstream test file (`apps/server/src/usage/UsageService`, `usageAggregation`, `apps/server/src/orchestration-v2/ProviderEventIngestor` (#834), `RunExecutionService` and `SteeringCompletion` (the fork's cases from upstream suites deleted in v0.1.16), `apps/server/src/vcs/GitVcsDriverCore`, `apps/server/src/keybindings`, `apps/web/src/keybindings`, `packages/contracts/src/settings`) — the fork's cases for an upstream module, kept out of upstream's test file so a sync never conflicts on appended tests (#1565). Each carries its own copy of the fixture helpers it needs: a test file cannot import another test file's helpers without registering that file's suite too. Add the fork's next case for one of these modules here, not to upstream's file.
- `apps/web/test/reactTestRenderer.ts` — `act` and `fakeTimers` for the fork's node-run `react-test-renderer` tests, which cannot import upstream's browser-only `test/render.tsx`. Its `act` turns `IS_REACT_ACT_ENVIRONMENT` on only while it runs, as upstream's does (lint rule `t3code/require-disposable-render` rejects React's own `act` and stubbing the flag in a test file); a sync callback still flushes synchronously, so mount helpers can return the renderer.
- `apps/web/src/components/settings/infinitus/` — the Infinitus settings panes and their pure logic: Engines (`InfinitusEngineSecrets` + `engines.logic`, #1177; Routing, #1235), the Devices pane's "Pairing requests" (`InfinitusPairingRequestsCard` + `pairingRequests.logic`, #710) and "Crash reports" (`InfinitusCrashesCard` + `crashes.logic`, the Mac's own store over the `crashes` verb) cards; its "Pair a phone" QR card retired 2026-09-17 in favour of Connections' own pairing link. Rules and traps: `docs/internals/infinitus-settings-panes.md`.
- `apps/server/src/orchestration-v2/worktreeCap.logic.ts` (+ test) and
  `WorktreeCap.ts` — the worktree limit (#269 H): the pure verdict
  (`worktreeCapRefusal`, one bounded line naming the oldest archived
  holders), `WorktreeCapRefusalError` and the extractor the transports use,
  and the `WorktreeCapGate` service whose `reserve` counts launches started
  together before any of them is in the projection. A failed settings or
  projection read lets the worktree through rather than blocking launches.
  Holders are counted as distinct `worktreePath`s of live threads, so forks
  and subagents sharing a checkout count once; Scratch folders count too.
- `apps/web/src/components/settings/ClaudeAdvisorProxyNote.tsx` — the one
  line under a Claude instance's runtime settings when its environment carries
  `ANTHROPIC_BASE_URL`: the CLI adds the advisor tool on first-party only, so
  a proxied instance's advisor model (#1232) never fires. The add-instance
  wizard collects no environment for Claude, so only the card draws it.
- `apps/web/src/components/settings/infinitus/settingsSearchItems.ts` — the six Infinitus `SettingsPath`s (Menu bar, Animations since #747 step 1, Priority (#616, back on v2 per #1627, its `infinitus-sessions` search item), Team, Notifications, Engines; the Themes page of #747 step 1 folded into the Menu bar page; Devices is upstream's path since its #25651) with their labels, scopes and nav group (`INFINITUS_NAV_PATHS`), and the fork's searchable settings in result order: the rows it adds to upstream's pages (resume on limit #648 on Threads, send mode on Chat, worktree limit on Worktrees, keep awake #1075 on Maintenance) and one item per Infinitus page. Spread into upstream's `settingsSearch.ts`.
- `apps/web/src/components/settings/infinitus/InfinitusResumeOnLimitSetting.tsx` — the swap-based resume switch (#648), a scoped server setting mounted by Settings › Threads after upstream's reset-time auto-resume row.
- `apps/web/src/components/settings/infinitus/WorktreeLimitSetting.tsx` — the worktree limit row (#269 H), mounted by Settings › Worktrees after upstream's start-from-remote row.
- `apps/web/src/components/sidebar/InfinitusLimitStop.tsx` — the sidebar row's limit stop (#648): `useThreadLimitStop` off `infinitusLimitStopsAtom`, `limitStopTooltip` (`limitStopLine` in the client's timestamp format, only while the row's status is `limited`) and the `InfinitusLimitStopPill` the row renders in place of its plain status span.
- `apps/web/src/components/settings/infinitus/settingsNav.ts` — the six Infinitus pages' nav icons and `useInfinitusNavGroups`, which drops them (and their emptied group) from the nav groups where no connected server runs an Infinitus app; `SettingsSidebarNav.tsx` registers both (#1565).
- `apps/web/src/components/sidebar/SidebarNeedsAttention.tsx`,
  `sidebarNeedsAttention.logic.ts` (+ test), `useNextAttentionKey.ts` and
  `nextAttentionBus.ts` — the "Needs attention" section above the sidebar
  list (#269 D) and the `thread.nextAttention` key with its palette action
  (#270 C), on orchestrator v2's run states: both rank through
  `resolveSidebarThreadStatus` (approval, input, limited — the latter also
  from the #648 limit stops), so they add no signal of their own. The
  section owns its collapsed state; the hook installs its own `keydown`
  listener with the sidebar's shortcut context so `Sidebar.tsx` keeps one
  call. Held starts (session holds) and a babysit stopped at its cap rejoin
  the list when their lanes land.
- `apps/web/src/state/infinitus.ts` — the web app's instance of the Infinitus
  snapshot and command atoms (`packages/client-runtime/src/state/infinitus.ts`,
  which also holds the pairing stream + decide command, #710, and the
  `secret` command for `infinitus.secret`, #747: a pane hands a `Redacted`
  value through, keyed by the manifest's bare arg names; the atom keeps
  nothing of its input and the request observer sees the method only).
- `apps/web/src/hooks/useInfinitusPairingToasts.ts` — a toast per phone
  asking to pair (#710): title with the device name, one Open action to
  `/settings/devices`. Never an Approve in the toast (a spoofed
  device name must not be let in by reflex) and never the match code; every
  unseen id is toasted once, including those already pending at load. Mounted
  from `InfinitusEventToasts` beside the events hook. Silent when the stream
  is refused for want of a scope; any other failure is logged once (#730).
- `apps/web/src/hooks/useInfinitusEventToasts.ts`,
  `apps/web/src/hooks/infinitusEventToasts.logic.ts`,
  `apps/web/src/components/InfinitusEventToasts.tsx` — the host's new events
  (an account switch, every account exhausted, and the Mac's own `alert` /
  `notice` announcements) as the app's toasts; nothing from the first
  snapshot, deduped by the server's event id. An urgent one also rings and
  raises a real `Notification` while the window is away, through the client's
  `notificationMode` — this machine's only notifier for that news
  (`docs/internals/notifications.md`). Every toast has
  one Open action to /accounts; nothing is sent to the Infinitus socket
  (the waiting-session toast left with the sessions sweep, #1041). Mounted
  once from `apps/web/src/routes/__root.tsx` (its bullet in
  `fork-registration-points.md` lists the fork's mounts there).
- `apps/web/src/components/InfinitusRootMounts.tsx` — the fork's headless coordinators mounted once from `routes/__root.tsx`: `DeepLinkCoordinator` (#270 D), `NotificationModeMigration`, `DesktopBadgeCoordinator`, `DesktopKeepAwakeCoordinator`, `CaptureGestureCoordinator` (#433), `InfinitusEventToasts`, and Electron-only `InfinitusPeerFleets` (#1545) and `InfinitusSettingsSync`.
- `apps/web/src/components/sidebar/InfinitusSidebarUtilityItems.tsx` — the Accounts, Stats (#659) and Utilization sidebar items, Accounts and Utilization behind `useInfinitusSupported`; carries its own copy of upstream's private `SidebarUtilityItem` so `SidebarChrome.tsx` keeps one line.
- `apps/web/src/hooks/useInfinitusSupported.ts` — whether any connected server drives an Infinitus app; the entry-point gate the sidebar, settings nav and command palette share, read through a selector.
- `apps/web/src/hooks/useHistoryNavigation.ts` — the mouse's back and forward buttons (#840) and the shell's `onHistoryGesture` (#1250) over `lib/backNavigation.ts`'s rules; mounted once by `AppSidebarLayout.tsx`.
- `apps/web/src/components/captures/`, `apps/web/src/state/captures.ts` — the composer's Captures popover (#433, PR B): `ComposerCapturesBadge`, `ComposerCapturesMenu`, `captures.logic`, `capturesUiStore`, `useCaptures`, and `CaptureGestureCoordinator` (+ `captureGesture.logic`), the desktop gesture's landing. Rules and traps: `docs/internals/captures.md`.
- `apps/web/src/components/prompts/` — per-project prompt snippets (#270 G): `promptSnippets.logic`, `promptsUiStore`, `ComposerPromptsBadge`, `ComposerPromptsMenu`, `useProjectPromptSnippets`, `ProjectPromptSnippetsSection`, `promptSnippetSlashItems`; the phone's half is `apps/mobile/src/features/threads/promptSnippetItems.ts`. Rules and traps: `docs/internals/prompt-snippets.md`.
- `apps/web/src/components/chat/InfinitusComposerExtras.tsx` — the composer's fork features behind one hook (#1565): `useInfinitusComposerExtras` (the project ref, the snippets, the Captures shortcuts, both popovers' open state, the `/` menu rows), `InfinitusComposerBadges`, `InfinitusComposerMenus` (takes the composer's private `ComposerCommandMenuLayer` as a prop) and `InfinitusImageMarkup`, the image tile's "Draw on" button over `ImageMarkupDialog` + `imageMarkup.logic` (#875). `ChatComposer.tsx` mounts each with one line.
- `apps/web/src/components/sidebar/DesktopUpdateRunningTurnsDialog.tsx` — the install confirm while turns run (#829, back on orchestrator v2 in #1627): Later / Install now / "Install when they finish", and the armed wait's keep / cancel / skip. Rules and traps: `docs/internals/update-idle-gate.md`.
- `apps/web/src/components/deepLinks/` — the desktop's deep links landing
  (#270 D): `DeepLinkCoordinator` pulls the shell's latest link once the
  primary environment is connected and on every `onDeepLinkPending` ping;
  `thread` navigates to `/$environmentId/$threadId`, `new` resolves the
  project (`deepLink.logic` `resolveDeepLinkProject`: id, then title, then
  workspace-root basename, case-insensitive) and opens the composer through
  `useNewThreadHandler` with the prompt set on the draft — never sent; an
  unknown project toasts; `settings` navigates to a listed Settings section
  (`isSettingsDeepLinkPath`) and ignores any other path.
  `join` (#1313, #1592) parks the whole link — it is the invite token, a
  secret — in `pendingTeamJoin.ts` (memory only, taken once) and
  opens Settings › Team; the Team page's Join field takes it when that
  page lands, and nothing joins on its own. Only the link's kind is ever
  logged; `pair` stays the native app's.
- `packages/contracts/src/captures.ts`, `apps/server/src/captures/CaptureStore.ts`, `packages/client-runtime/src/state/captures.ts` (exported as `@infinitus/client-runtime/state/captures`) — captures (#433): one list per project, kept as `<stateDir>/captures/<projectId>.json`, streamed by `subscribeCaptures`, written by `captures.apply`. Rules and traps: `docs/internals/captures.md`.
- `packages/client-runtime/src/state/infinitusExhausted.ts` (exported as
  `@infinitus/client-runtime/state/infinitusExhausted`) — the all-accounts-
  exhausted band's verdict (#659): a fleet whose every unheld account has a
  usage window at its limit that has not rolled yet, and the earliest revival
  (each account's LAST maxed reset; the engine's `nextRecovery` when no reset
  can be ranked; within an 8-day horizon) — a port of native
  `AccountVitals.isDead` / `RecoveryMath.revival`. Drawn by
  `apps/web/src/components/accounts/ExhaustedBand.tsx` inside each fleet
  section ("All accounts exhausted · next revival HH:MM (account)", the
  time in the user's timestamp format; "All accounts out of Fable" when one
  per-model window alone blocks every account and the plan windows still
  have room), replacing the pop-out's reviver band.
- `apps/web/src/routes/stats.tsx`, `apps/web/src/components/stats/` — the `/stats` page (#659): `packages/client-runtime/src/state/infinitusStats.ts` folds `stats --period p`, read through `infinitusEnvironment.stats` and the snapshot's `needs: ["stats"]` lease scope (#587). Rules and traps: `docs/internals/stats-page.md`.
- `apps/mac/Sources/InfinitusCore/Engines/Swapd/SwapdUpdate.swift` (+ `SwapdUpdateTests`), `apps/web/src/components/settings/infinitus/engineUpdate.logic.ts` (+ test), the `InfinitusEngineUpdateRow` in `InfinitusEnginesPanel.tsx` — an engine release installed from the Engines page (#1577): the Mac's `engine-update-check swapd` reads `releases/latest` of `deathemperor/swapd` and `engine-update swapd` (a restart verb) downloads the platform tarball, checks its SHA-256 against the release's `.sha256`, asks the unpacked binary its version and puts it under `Application Support/Infinitus/engines/swapd-update/` with a `VERSION` sidecar. `SwapdLocator` takes that copy ahead of the bundle only while its sidecar is newer than `InfinitusSwapdVersion`, the version `make-app.sh` stamps into Info.plist from the bundled engine (`EngineVersion.compare`), so the #1530 rule holds: a release whose bundle catches up outranks the copy again and it is skipped like a PATH one. The launch agent needs nothing new: it copies whichever binary the locator chose into `engines/swapd`, as it always did. Contract `InfinitusEngineUpdateCheck`.
- `apps/web/src/components/settings/infinitus/InfinitusEnginePolicy.tsx` + `policy.logic.ts` (+ test) — Settings › Engines › Switching policy: an engine's own policy knobs (swapd `config list|set|unset --json`, its JSON untouched) as rows on the Engines page, per environment; the Mac's `policy` / `policy-set` / `policy-unset` control verbs (`requires: settings`; `SwapdCLI.policyData` / `setPolicy` / `unsetPolicy`, `SwapdPolicyTests`) and the `InfinitusPolicy` contract. Rows are the engine's list in its order with its help lines, so a knob a newer engine adds draws without a build; only `strategy`'s choices are the fork's (swapd's `Kind::Choice`, its `settings.rs`), and the engine's refusal of a value off a knob's range is shown in its words, never clamped here.
- `apps/web/src/routes/_chat.settings.engines_.activity.tsx`,
  `apps/web/src/components/activity/` — Settings › Engines ›
  Activity (#659; `/settings/engines/activity`, the `engines_`
  keeping it out of the Engines panel's tree): the pop-out's Activity pane in
  the fork — the app's event log newest first, sectioned by local day (`activity.logic.ts`),
  a kind chip per line. Reads `events --limit 100` once through
  `infinitusEnvironment.events` (a query atom with no refresh, dropped a
  minute after the page leaves) and then folds in `snapshot.events` deltas
  from the shared subscription, deduped by id
  (`packages/client-runtime/src/state/infinitusActivity.ts`, exported as
  `@infinitus/client-runtime/state/infinitusActivity`) — no polling of its own.
  The engine poller's per-minute `poll` / `no switch — …` lines (kind `other`
  on native; `isPollRow` reads the text) stay in the store but are hidden until
  the section header's "Show polls" toggle, persisted like the Stats period
  (#696). Reached from swapd's row on the Engines page (primary environment
  only) and the palette's "Open activity"; it left the sidebar 2026-09-18.
- Fleet-wide Claude resets (#1554): swapd's `reset <ident>` verb and the
  `resets` block on its `list` rows (the engine repo, pinned in
  `apps/mac/build-swapd.sh`); on the Mac `EngineCapabilities.reset`,
  `Account.resets` / `AccountResets` (`Models.swift`), `SwapdCLI.reset`,
  `SwapdEngine.reset` and the `reset <fleet> <n>` control route; on the
  clients `AccountRowModel.resets` / `resetHoldText` / `resetsSummary` in
  `packages/client-runtime/src/state/infinitusAccounts.ts`, the ticket
  popover and confirm in `apps/web/src/components/accounts/AccountRow.tsx`,
  the row line, menu action and confirm in
  `apps/mobile/src/features/accounts/AccountRow.tsx` + `accountsRoute.logic.ts`.
  Rules and traps: `docs/internals/accounts-page.md`.
- `apps/web/src/routes/utilization.tsx`, `apps/web/src/components/utilization/` — the `/utilization` page (#747): forecast off the snapshot (`buildForecast`), history / five-hour windows / weekly waste / run rate off the Mac's `utilization --days n` (`infinitusEnvironment.utilization`, `InfinitusUtilization` in `packages/contracts/src/infinitus.ts`, the fold in `packages/client-runtime/src/state/infinitusUtilization.ts`). Since #1581 the page asks every connected environment that runs Infinitus (`apps/web/src/state/infinitusUtilization.ts`, one derived atom per range like `state/usage.ts`) and adds the replies up in `utilization.logic.ts`, each machine on its own row. Rules and traps: `docs/internals/utilization.md`.
- `apps/web/src/components/usage/UsageAccounts.tsx` — the "By account" table on `/usage` (#779): `InfinitusUsageAttributionLive` (`apps/server/src/infinitus/Layers/`) reads the app's `history <fleet>` verb once per scan, `infinitusUsageAttribution.logic.ts` gives `accountAt(ms)`, `UsageAggregator`'s `attribute` hook sums the optional `UsageSummary.accounts`. Rules and traps: `docs/internals/usage-attribution.md`.
- `apps/web/src/components/InfinitusPeerFleets.tsx`, `apps/web/src/hooks/useInfinitusPeerFleets.ts`, `apps/web/src/hooks/peerFleets.logic.ts` (+ test) — the desktop's feed of every other machine's accounts to the menu bar popup over the Mac's `peer-sync` verb, and the relay of the row actions it queues (#1545); contracts `InfinitusPeerSync*` and `InfinitusStatus.peerCommandsPending` in `packages/contracts/src/infinitus.ts`; the Mac side is `apps/mac/Sources/InfinitusCore/PeerFleets.swift`, `Engines/PeerEngine.swift`, `apps/mac/Sources/Infinitus/PeerFleetsModel.swift`. Rules and traps: `docs/internals/peer-fleets.md`.
- `apps/web/src/components/InfinitusSettingsSync.tsx`, `apps/web/src/hooks/useInfinitusSettingsSync.ts`, `apps/web/src/hooks/settingsSync.logic.ts` (+ test) — display prefs and account names kept the same across machines through the desktop, over the existing `prefs set` and `rename` verbs; the Mac holds only the `sync_settings` / `sync_account_names` switches (Devices). Rules and traps: `docs/internals/settings-sync.md`.
- `apps/web/src/routes/accounts.tsx`, `apps/web/src/components/accounts/` — the Accounts page (one `EnvironmentAccounts.tsx` group per connected machine) and its Sign-ins section (`SignInsSection.tsx`, `signIns.logic.ts`; models in `packages/client-runtime/src/state/infinitusAccounts.ts`, `infinitusPageState` #693); the provider tabs and marks (`ProviderTabs.tsx`, `providerMark.ts`, `providerAccountCounts`), the Quota windows timeline (`QuotaTimeline.tsx`, model `packages/client-runtime/src/state/infinitusQuotaTimeline.ts`, rolled windows off `utilization --days 1`); Add account / Sign in again (`addAccount.logic.ts`, #671, #1213), the desktop's in-app sign-in (`apps/desktop/src/infinitus/InfinitusSignIn.ts`, the shell bridges in `signIn.logic.ts`, the flow shared with the phone in `packages/client-runtime/src/state/infinitusSignIn.ts`, #677) and the paste-code path over `infinitus.secret` (#747 step 2). Rules and traps: `docs/internals/accounts-page.md`.
- `apps/web/src/routes/_chat.settings.{menu-bar,notifications,engines}.tsx`
  — three of the Settings routes, thin shells over the panes above.
  Profiles (#165, the Mac's "named way to start a session") left with the
  #1041 sessions sweep, its `profiles` contract with it, and the fixture's
  canned reply with the Mac's own verb (#1091).
- `apps/web/src/test/animationFrame.ts` — the `requestAnimationFrame` polyfill
  registered in `apps/web/vite.config.ts` test setup (an upstream test needs it
  under the fork's runner).
- `packages/contracts/src/relayInfinitusAlert.ts`, `infra/relay/src/infinitusAlerts/` (`InfinitusAlertPublisher.ts`, `InfinitusAlertApi.ts`, tests) — the relay's thread-less account alert route (#1375): an environment-signed proof (`RELAY_INFINITUS_ALERT_TYP`, same registered claims as the activity proof, the alert in place of the state, the nonce in the DPoP replay table under `infinitus-alert:`) fanned out to every phone of every linked user with notifications on — iOS as an APNs notification job without `threadId`, Android as an FCM `alert` job whose `alert_id` is the proof's `jti`. Answers with the agent-activity publish errors so the server's relay client understands every status. Why it exists and what calls it: issue #1375.
- `packages/contracts/src/relayInfinitusTeam.ts`, `infra/relay/src/infinitusTeam/` (`schema.ts`, `InfinitusTeamStore.ts`, `inMemoryStore.ts`, `InfinitusTeamTranscriptStore.ts`, `InfinitusTeamService.ts`, `InfinitusTeamApi.ts`, `InfinitusTeamEnvironmentApi.ts`, `teamApiErrors.ts`, tests), `infra/relay/migrations/postgres/*_infinitus_team/` — Team on Infinitus Connect (#1592): the relay holds teams, members, invites (token hashed, one-use or reusable), join requests, what each member shares (the `now`/`fleet`/`threads`/`stats` documents the desktop server publishes with its environment credential, naming the user it acts for), transcript chunks (rows in Postgres, bytes in the `InfinitusTeamTranscripts` R2 bucket, 90 days and 200 MiB a member), grants and the command queue the desktop polls. `makeRelayInfinitusTeamGroups` takes the internal error class so the file never imports a value from `relay.ts`. A refusal is `RelayInfinitusTeamRefusedError` (409) carrying its sentence. Design and slices: `apps/mac/docs/superpowers/specs/2026-09-25-team-on-connect-design.md`.
- `packages/client-runtime/src/relay/infinitusTeam.ts`, `infinitusTeamLogic.ts` (+ test), `apps/web/src/components/settings/infinitus/InfinitusTeamPanel.tsx`, `team.logic.ts` (+ test), `useInfinitusTeamClient.ts` — the client half of Team on Infinitus Connect (#1592): `makeInfinitusTeamClient({relayUrl, readClerkToken})` wraps the relay's `infinitusTeam` group behind Promises, every call under the user's Clerk token, a refusal or failure surfacing as `InfinitusTeamError` (`signedOut` / `refused` with the relay's sentence / `failed` with the trace id); `infinitusTeamLogic.ts` is the pure fold both clients share (`parseJoinInput` for a bare token or either link shape, `buildJoinLink`, `memberSummary`, `machineNow`, `threadsIndex`, `transcriptRows`). Settings › Team on the web is that pane: without a cloud config a notice, signed out the sign-in prompt, signed in a team picker, Members (a row expands to the member's `threads` documents and a thread to its transcript chunks), Requests, Invites (minted once, shown once, masked), Sharing, Policy, Grants and Waiting for you, Leave, Join and Create. Private projects stay the Mac's over `team-exclusions` / `team-exclude`; a join link parked by `pendingTeamJoin.ts` lands in the Join field. Design: `apps/mac/docs/superpowers/specs/2026-09-25-team-on-connect-design.md`.
- `packages/contracts/src/productName.ts` — `PRODUCT_NAME`, the one constant
  every user-facing string routes through (#601 phase 2); contracts holds it
  because shared depends on contracts, and `packages/shared/src/productName.ts`
  re-exports it so `@infinitus/shared/productName` imports keep working. It
  also carries the upstream attribution constants (`UPSTREAM_PRODUCT_NAME`,
  `UPSTREAM_PUBLISHER_NAME`, `UPSTREAM_REPOSITORY_URL`) the
  licenses screens' "Built on T3 Code" section reads: the guard test treats a
  bare "T3 Tools" as a stray literal, so the credit routes through them like
  every other upstream reference. `productNamePlugin` rewrites only
  `index.html` and `bootError.ts`, so these constants survive the build.
- `apps/server`, `apps/web`, `apps/mobile`, `packages/*`, `docs/user` — rule: every string a user reads says `${PRODUCT_NAME}` / `${CONNECT_NAME}` (`productName.ts`), guarded by the web and desktop guard tests, `scripts/connect-name.guard.test.ts` and the visual pass (#1368 A); `docs` by the rename table's prose entries and CI's `--check`. Rules and traps: `docs/internals/infinitus-rename.md`.
- `apps/mobile` — rule: screen copy, alerts, brand text, a11y labels,
  the auth device label and the `infinitus` variant's
  permission strings read `PRODUCT_NAME`; the `development`/`preview`/
  `production` variants keep their upstream names (they build the real T3 Code
  app side by side), the `t3code` URL scheme and bundle ids stay, and the
  T3 wordmark glyph remains only as the work log's own-step icon (as on web).
- `packages/contracts`, `packages/shared`, `packages/ssh`,
  `packages/client-runtime` — rule: schema descriptions, error messages, the
  askpass failure lines and the relay API title read `${PRODUCT_NAME}`; doc
  comments, fixtures and the installed app's real `T3 Code (Alpha)` name stay
  literal. `PRODUCT_NAME` is interpolated into generated shell and PowerShell
  scripts (`packages/ssh/src/auth.ts`), so it must never contain `'`, `"` or
  `$`.
- `packages/shared/src/homeDir.ts` — `DEFAULT_HOME_DIR_NAME`, the fork's
  default state directory (`~/.infinitus`, never the real T3 Code's `~/.t3`).
- `packages/shared/src/desktopIdentity.ts` — the desktop URL scheme
  (`infinitus` / `infinitus-dev`), the Electron `userData` directory names
  (`infinitus-desktop` / `infinitus-desktop-dev` — never `infinitus`, which is
  the native app's `Application Support/Infinitus` on case-insensitive APFS), and
  `adoptsLegacyDesktopUserDataDir` (empty list: the fork adopts no legacy
  directory, least of all the installed app's `T3 Code (Alpha)`).
- `packages/shared/src/infinitusControl.ts` — the control-socket path rule
  (`INFINITUS_CONTROL_SOCKET`, then the per-platform default).
- `packages/shared/src/infinitusControlSocket.ts` — the control-socket wire
  client itself (one connection per request, one JSON line each way, the
  contract's request/reply schemas), shared by the server's control client
  and the desktop shell's quit-with-app hook so the protocol exists once.
- `apps/server/src/infinitus/Layers/InfinitusSecret.ts` (+ `Services/InfinitusSecret.ts`) — `infinitus.secret` (`orchestration:operate`; the sign-in verbs for any client, the rest `access:write`), the fork's one secret-carrying path (#747): the value rides the control request line's `secret` field for a verb whose manifest entry says `stdin: "secret"` (native #766). Rules and traps: `docs/internals/infinitus-secret.md`.
- `apps/server/src/infinitus/Layers/InfinitusServerPort.ts` (the credential step), `apps/server/src/infinitus/Layers/InfinitusHttp.ts`, the `infinitus` group in `packages/contracts/src/environmentHttp.ts` — the server half of `infinitusctl`'s desktop verbs (#822): the `infinitusctl` session and its 60 s heartbeat (#1137), who publishes and whose the slot is (#1487), `GET /api/infinitus/running-turns` (#829, back on orchestrator v2 from the thread shells' activity run), `GET /api/infinitus/thread-defaults` (#1315) and `POST /api/infinitus/alert` (#1375); the holds and release reads left with #1627. Rules and traps: `docs/internals/infinitusctl-desktop-verbs.md`.
- `apps/server/src/infinitus/Layers/InfinitusRunningTurns.ts` (+ `Services/InfinitusRunningTurns.ts`, test) — the threads whose run is live (#829 on orchestrator v2, #1627): every active thread shell with an `activityRunStatus` (its highest-ordinal run in preparing, starting, running or waiting — a run waiting on an approval dies with the process too), `turnId` the run's id (`activeRunId`, or the thread's `latestRunId` while it waits, since the shell names no run for that state). Serves `GET /api/infinitus/running-turns`, the Mac's busy-session count (`AppModel.refreshDesktopActiveThreads`, once a minute). One active shell snapshot per read; the update idle gate (`selfUpdate.ts` `withUpdateIdleGate`) reads the same list: `docs/internals/update-idle-gate.md`.
- `apps/server/src/infinitus/` — the server's Infinitus adapter: the control client, the `InfinitusService` poller behind `subscribeInfinitus` / `infinitus.command` (`events --after`, #346), the fork-port publisher (`prefs set fork_server_port`, withheld from every server but the desktop's own bundled one — dev, worktree and any `web`-mode server, #640, #1487), the verb-only spans (#676). Rules and traps: `docs/internals/server-adapter.md`.
- `packages/contracts/src/threadUsage.ts`, `packages/shared/src/threadUsage.ts`, `apps/server/src/orchestration-v2/providerTurnToolCalls.ts`, `apps/server/src/orchestration-v2/Adapters/claudeTurnUsage.logic.ts`, `apps/server/src/infinitus/Layers/ThreadUsageBackfill.ts` (+ `threadUsageBackfill.logic.ts`), `apps/web/src/components/chat/ComposerThreadUsage.tsx` (+ `threadUsage.logic.ts`), `apps/mobile/src/features/infinitus/InfinitusThreadUsageRows.tsx` (+ `threadUsage.logic.ts`) — turn usage on orchestrator v2 (#834, #927, #1026, #1627): the rollup is folded on the client from the provider turns the projection already carries; the only stored figure is the backfill baseline. `ThreadUsageBackfillLive` sits in `InfinitusServerLayers.ts`'s `reactors`; the chain hands it `UsageService`. Rules and traps: `docs/internals/turn-usage.md`.
- `apps/server/src/infinitus/Layers/InfinitusServerLayers.ts` — `makeInfinitusServerLayers({ layerAuth, layerServerSettings })`, the fork's whole layer composition for `server.ts` (#1565): `infinitus` (`InfinitusLive` with its private control client, the port, companion, secret and usage-attribution layers), `reactors` (sign-in lapse and resume-on-limit, each with its own dependencies, and the idle session-holds layer), `runtime` (`infinitus`, the one limit-stop instance, pairing approvals), `httpApi` (pairing, alert and running-turns routes) and `runningTurns` (the update idle gate). Factories, not consts, for the control client, alert relay and running-turns reader, so each consumer keeps its own instance as the inline code did; `infinitus` is one const, so its service is memoized across every reader.
- `apps/server/src/infinitus/Layers/InfinitusWsRpc.ts` — `layerInfinitusWsRpc(session)`, the handlers for `InfinitusWsRpcGroup` (`server.getStats`, the Infinitus, pairing, holds, limit-stop and capture methods), merged beside upstream's `layerWsRpc` in `ws.ts`. Its own layer because one handler object over upstream's and the fork's RPCs exceeds TypeScript's instantiation limit (TS2589 in `ws.ts`, reached only under some checker-thread counts, so CI and a many-core Mac disagree), and the `any` it then infers reaches `runServer`.
- `packages/contracts/src/infinitusRpc.ts` — `INFINITUS_WS_METHODS` and `InfinitusRpcs`, the fork's WebSocket methods and their `Rpc.make`s as a group (#1565), spread into `rpc.ts`'s `WS_METHODS` and merged into its `WsRpcGroup` (as `InfinitusWsRpcGroup`, under the scope middleware): `server.getStats` (#659, `stats.ts`), `subscribeInfinitus`, `infinitus.command` / `.launch` / `.secret` (#747), `subscribeInfinitusPairing` / `infinitus.pairingDecide` (#710, `infinitusPairing.ts`), `subscribeInfinitusHolds` / `infinitus.releaseThread` (#616, #743, contracts at the end of `infinitus.ts`), `subscribeInfinitusLimitStops` (#648, #1627), `subscribeCaptures` / `captures.apply` (#433, `captures.ts`).
- `apps/server/src/infinitus/Layers/InfinitusCompanion.ts` — the one-app companion: opens the menu-bar app behind a quiet socket and answers `infinitus.launch` (#654 step 1, #777). Rules and traps: `docs/internals/companion.md`.
- `apps/server/src/infinitus/serverLogFile.ts` (+ test) — the backend's own
  log file (#1182). Upstream keeps a server's log lines only through whoever
  started it: a boot service redirects stdout into `server.log`
  (`cloud/bootService.ts`) and the desktop's main process drains the child's
  pipes into `server-child.log` — which the packaged desktop stopped
  receiving, while `server.trace.ndjson` holds spans only (a log becomes a
  span event only inside a sampled span). So `serverLogger.ts`'s `layer` also writes
  `<logsDir>/server.log.ndjson`, whoever spawned the process: one
  `Logger.formatJson` record per line, batched (1 s, flushed when the layer's
  scope closes) into the shared `RotatingFileSink` (10 MiB × 10, the trace
  file's sizing). A separate file from `serverLogPath` on purpose — a boot
  service redirects stdout there, and writing both would put every line in
  that file twice, in two formats. A sink that cannot write swallows it: a
  log file is never worth failing a turn over.
- `apps/server/src/infinitus/Layers/InfinitusSignInLapse.ts` (+ `infinitusSignInLapse.logic.ts`, tests) — lapsed AWS / gcloud sign-ins read off every provider's `command_execution` turn items, and a login a Bash command runs itself (#1076, on v2 per #1627): the Mac's `aws-login` / `gcloud-login` flow through `InfinitusService.command` and one push to the phones per need. `docs/internals/sign-in-lapse.md`.
- `apps/server/src/infinitus/Services/InfinitusSessionHolds.ts` — session priority mode's face to the clients (#616, #743, on v2 per #1627): the holds stream behind `subscribeInfinitusHolds` and "Run now" behind `infinitus.releaseThread`, with the idle layer that holds nothing until the hold and interrupt policies land on the queue lane's turn-start gate. `docs/internals/session-priority.md`.
- `packages/client-runtime/src/state/infinitusThreadHold.ts`, `apps/web/src/components/sidebar/useInfinitusHeldSummary.ts`, `apps/mobile/src/features/infinitus/useThreadHeldEntry.ts` — the holds stream read per row (#741): one `subscribeInfinitusHolds` subscription per environment, the thread's kind and line or null. `apps/web/src/routes/_chat.settings.priority.tsx` — the Priority page over the catalog's `priority` section.
- `apps/server/src/infinitus/Layers/InfinitusAlertRelay.ts` (+ `Services/InfinitusAlertRelay.ts`, test; `packages/contracts/src/infinitusAlert.ts`) — the server half of an account alert (#1375): `POST /api/infinitus/alert` on the desktop credential's operate scope, signed with the environment's relay link key for the relay's `infinitusAlert` route (`relayInfinitusAlert.ts`), deep link `/settings/accounts` unless the caller names one (a lapsed sign-in's alert lands on the home screen's sign-in cards, `/`). Unlinked answers 503 `InfinitusAlertRelayUnlinked` (the Mac keeps the notice local); a relay refusal is logged with its cause and answers 500. The link is read per call, as `AgentAwarenessRelay` reads it. It replaced the Mac-key thread-card fold (`InfinitusAgentActivity.ts`, #1047 part 3): the relay draws the card now.
- `apps/desktop/resources/dmg/dmg-background-infinitus.svg` — the DMG window's
  artwork for the `infinitus` channel (#732), rasterized by sips at build time
  (`stageDesktopDmgBackground`), so gradients, shapes and text only: no filters,
  masks or CSS. Palette and the twin-loop geometry follow `apps/mac/make-icon.swift`
  and `MenuBarGlyph.swift`; the icon positions and the empty bottom 32px follow
  the `dmg` block in `scripts/build-desktop-artifact.ts`. Light base on
  purpose: Finder draws the icon labels black and the builder cannot recolor them.
- `apps/desktop/src/infinitus/` — the shell's Infinitus side (#654 step 1):
  `InfinitusDesktopPrefs.ts` keeps `<stateDir>/infinitus-desktop.json`
  (`quitInfinitusWithApp`, default off; upstream's desktop-settings.json is
  untouched), `InfinitusQuitWithApp.ts` listens to `before-quit` and, with
  the knob on, sends the menu-bar app its `quit` verb over the socket — only
  when the running app's manifest lists the verb, never by version; one send
  per process, skipped for an updater-driven quit. Reached from the web over
  the bridge's optional `getInfinitusDesktopPrefs` / `setInfinitusQuitWithApp`
  (`ipc/methods/infinitus.ts`); the switch is the "This window" card on
  Settings › Menu bar (`InfinitusDesktopCard.tsx`, hidden in a browser or
  under an older shell). `InfinitusLaunchButton.tsx` is the launch button on
  the Accounts offline card and every Infinitus pane's unavailable notice,
  drawn only when the server's host is a Mac.
- `apps/desktop/src/captures/` — the capture gesture, a double tap of Shift capturing the frontmost app's selected text (#433 slices 2 and 3): `MacDoubleTapShiftProcess.ts`, `MacSelectedText.ts`, `InfinitusCaptureGesture.ts`, `setInfinitusCaptureGestureEnabled` / `consumePendingCaptureGestures`. Rules and traps: `docs/internals/captures.md`.
- `apps/desktop/src/infinitus/InfinitusSignInRedirect.ts` (+ test) — the engine's loopback listener stood in for on this machine, for a sign-in on another Mac's environment: binds the port, opens the page, hands the redirect's address back to the page for `signin-code`; methods `listenInfinitusSignInRedirect` / `stopInfinitusSignInRedirect`, contracts `InfinitusSignInRedirectListenInput` / `-Result`. Rules and traps: `docs/internals/accounts-page.md`.
- `apps/desktop/src/infinitus/InfinitusOAuthSignIn.ts` (+ `InfinitusSwapdProcess.ts`, `infinitusSwapd.logic.ts`, test) — the sign-in the shell runs itself by spawning `swapd add-oauth` (#1213); methods `beginInfinitusOAuthSignIn` / `cancelInfinitusOAuthSignIn`, contracts `InfinitusOAuthSignInInput` / `-Result`. Rules and traps: `docs/internals/accounts-page.md`.
- `apps/desktop/src/infinitus/InfinitusKeepAwake.ts` — sleep held off while a turn runs (#1075): `apps/web/src/lib/desktopKeepAwake.logic.ts` `keepAwakeWanted`, the `setKeepAwake` bridge method, `DesktopKeepAwakeCoordinator`, `DesktopKeepAwakeSettings`. Rules and traps: `docs/internals/desktop-keep-awake.md`.
- `apps/desktop/src/infinitus/InfinitusHistoryGesture.ts` — the mouse's back and forward buttons arriving as the system page-swipe gesture (#1250): `INFINITUS_HISTORY_GESTURE_CHANNEL`, `onHistoryGesture`, `swipeHistoryIntent` in `lib/backNavigation.ts`. Rules and traps: `docs/internals/desktop-history-gesture.md`.
- `apps/desktop/src/infinitus/InfinitusEngineSupervisor.ts` (+ `infinitusEngines.logic.ts`, tests) — the proxy engines this shell runs, so a thread on a proxied instance stops failing with `ConnectionRefused` because nobody started 9Router. Detection decides the mode: an engine Homebrew already runs under launchd is left to it (`service`), one we can find is spawned and respawned with the Mac supervisor's backoff (`child`), and a typed command is always ours to run. Children die with the app; no launch agent is written. Web half: `apps/web/src/components/settings/infinitus/InfinitusEngineControls.tsx` + `engineControls.logic.ts`, a hook `InfinitusEnginesPanel` calls for the local environment only, its rows drawn at the foot of each engine's section in `InfinitusEngineSecrets`; bridge methods `getInfinitusEngines` / `setInfinitusEngineSettings` / `controlInfinitusEngine`; settings in `InfinitusDesktopPrefs`' `engines`.
- `apps/desktop/src/shell/InfinitusPosixCliDirs.ts` (+ test) — the POSIX
  sibling of upstream's `knownWindowsCliDirs` (#1078): `~/.claude/local`,
  `~/.local/bin`, `/opt/homebrew/bin`, `/usr/local/bin`,
  `~/.nvm/versions/node/*/bin` newest first, `~/.volta/bin`, `~/.bun/bin`,
  existing ones only, joined to PATH after the login-shell probe's own
  entries and only when that probe answered nothing or a PATH without
  `claude` (`resolvePosixCliDirFallback`, pure over `exists` /
  `listDirectory`); one info line names the dirs added and the one holding
  `claude`. darwin only; a probe that answers in time still wins.
- `apps/desktop/src/infinitus/InfinitusDeepLinks.ts` — deep links `thread`, `new`, `join` and `settings` on the `infinitus` / `infinitus-dev` scheme (#270 D, #1313): `deepLinkIntake`, `consumeInfinitusDeepLink` in `ipc/methods/infinitus.ts`. Rules and traps: `docs/internals/desktop-deep-links.md`.
- `apps/mobile/assets/infinitus-ios-1024.png` — the Infinitus phone icon
  (copied from the native phone's asset catalog).
- `apps/mobile/assets/infinitus-splash-1024.png`,
  `apps/mobile/assets/android-splash-icon-infinitus.png` and
  `scripts/export-infinitus-splash.ts` — the phone's splash artwork: the icon
  under iOS's rounded silhouette, and for Android 12+'s circle mask the icon's
  gradient with the widget's twin-loop mark kept inside it. Rerun the script
  when the icon or mark changes.
- `apps/mobile/assets/widget/InfinitusMark.svg` — the twin loop for the
  lock-screen card's header (#941), monochrome so the widget's foreground
  tint applies: the same geometry `apps/mac/make-icon.swift` draws (rings at
  (6, 8) and (11, 8), radius 3.2, stroke 2, the right one broken between 10°
  and 70° with the swap arrow on the break), hand-traced as filled paths and
  checked against that renderer's own output. Redraw it from there if the
  mark changes.
- `assets/infinitus/` — the desktop and web artwork for fork builds: the
  native Mac app's 1024 icon master (`make-icon.swift` on `native`), the
  phone's full-bleed mark for Linux/apple-touch, and the `.ico`/favicon sizes
  derived from them with ImageMagick. Regenerate by hand when the mark changes.
- `apps/mobile/src/state/infinitus.ts`, `apps/mobile/src/features/accounts/` —
  the Infinitus atoms and the Accounts screen (row model imported from
  `@infinitus/client-runtime/state/infinitusAccounts`); `InfinitusAccounts.tsx`
  is its body, also the Usage screen's Accounts view. Add account / Sign in
  again run the web page's `signin-begin` flow from the phone
  (`useFleetSignIn.ts`, `FleetSignInPanel.tsx`; flow in
  `@infinitus/client-runtime/state/infinitusSignIn`).
- `apps/mobile/src/features/team/` — Settings › Team on Infinitus Connect
  (#1592): the phone reads and changes the team on the relay as the signed-in
  user through the same client the web pane uses
  (`@infinitus/client-runtime/relay/infinitusTeam`), no Mac in the loop:
  members with their machines and live threads, the leader's requests,
  what waits for the user's Allow, and Join from a token or the site's
  `/join#<token>` link (`team.logic.ts` keeps that link's rewrite for
  `App.tsx`). Creating, sharing, grants, transcripts and leaving are the
  desktop's.
- `packages/client-runtime/src/connection/roaming.ts`, `apps/mobile/src/features/connection/roamingHosts.ts` — pair on one host, connect on another (#663): the descriptor's `alternateHttpBaseUrls`, re-learned on every connect; public hosts are dialed before private ones (the LAN address). No server fills the list since the Cloudflare tunnels retired (`InfinitusDescriptor.ts` went with them). Rules and traps: `docs/internals/roaming.md`.
- `apps/mobile/src/state/queued-message-dispatch.ts` (+ test), `apps/mobile/src/state/delete-pending-thread-message.ts`, `apps/mobile/src/features/threads/confirmDeletePendingMessage.ts` — the outbox drain's dispatch phase per message (`"uploading" | "sending"`, keyed by message id because upstream delivers each thread's queue in parallel) with each upload's abort handle, and the delete under a queued reply's bubble that aborts an upload in flight and refuses only during the send RPC (#1501). Edit takes the same gate.
- `apps/mobile/src/lib/image-passthrough.ts` (+ test) — the one decision for every way a picture enters the phone's composer through the picker or the share sheet (#1500, #1502): which originals pass through byte for byte and which are rendered to a bounded JPEG, plus the rendered attachment's name. Pure, so the share model's tests can import it without Expo.
- `apps/mobile/src/features/threads/promptSnippetItems.ts` (+
  `usePromptSnippets.ts`) — the phone's read-only half of per-project prompt
  snippets (#270 G): `useProjectPromptSnippets(environmentId, projectId)`
  reads `projectPromptSnippets` off the environment's server config (which
  carries the server settings, so no request of its own) and
  `promptSnippetCommandItems(snippets, query)` turns them into `/` menu rows
  filtered by name (a leading `/` or `prompt:` ignored). Registration:
  `ComposerCommandPopover.tsx` gains the `prompt-snippet` variant (icon
  `doc.text`); `use-composer-command-menu.ts` takes an optional
  `promptSnippets` input, appends the rows after commands and skills on the
  slash trigger, and `resolveComposerCommandSelection` replaces the trigger
  with the body (no trailing space); `ThreadComposer.tsx` feeds it the
  thread's project, `NewTaskDraftScreen.tsx` the picked project. Editing
  stays on the desktop.
- `apps/mobile/modules/infinitus-markup/` (fork-owned local Expo module, iOS) —
  `InfinitusMarkup.markUpImage(uri, title)`: Quick Look with editing on over a
  private temporary copy of a draft image; resolves with the edited file's URL
  or null (#269 I). `apps/mobile/src/features/infinitus/markup.ts` binds it
  (`requireOptionalNativeModule`, so a build without the module shows no
  pencil); `markupAttachment.logic.ts` picks the source bytes, sizes and
  renames the result, and swaps it into the draft's list in place;
  `useMarkUpDraftImage` runs the flow and replaces the attachment under a new
  id through `replaceComposerDraftAttachments`, so it uploads again.
  Registration: `ComposerAttachmentStrip.tsx` takes an optional `onMarkUp`
  and draws a pencil badge on image tiles; `ThreadComposer.tsx` supplies it
  (idle while voice input is busy). `apps/mobile/.swiftlint.yml` lists the
  module's `ios/` directory. Android and the new-task draft screen are
  unchanged.
- `apps/mobile/modules/infinitus-loopback-catch/` (fork-owned local Expo module, iOS; `apps/mobile/src/features/infinitus/loopbackCatch.ts` binds it) — the phone catches a relay sign-in's loopback redirect itself and hands the URL to the Mac as `infinitus.secret {command: "aws-login-callback"}`; the flow, and the card's default code-paste flow with the AWS account rows to copy, is in `InfinitusSignIns.tsx`. Rules and traps: `docs/internals/loopback-catch.md`.
- `apps/mobile/src/features/infinitus/previewUrlReuse.logic.ts` — when a full-screen preview may open on the signed URL its thumbnail already holds (attachments only, with a margin before expiry). Why: `docs/internals/12_mobile-navigation.md`.
- `apps/mobile/src/features/infinitus/lanDiscovery.logic.ts` (+ `lanDiscovery.ts`, `InfinitusNearbyServers.tsx`) — "Find Macs on this network" on the add-connection form (#651, #661, #669, #787): a /24 sweep for `/.well-known/t3/environment` on port 3773, `sweepSummary`, `shouldRetrySweep`; `missingPairingInput` in `pairing.ts`. Rules and traps: `docs/internals/lan-discovery.md`.
- `apps/mobile/src/features/infinitus/pairingApproval.logic.ts` (+ `pairingApproval.ts`,
  `InfinitusAskToApprove.tsx`) — "Ask this Mac to approve" under the code
  field (#710, PR 3): the phone POSTs a request with a random secret to the
  server at the Host field's address (same scheme rule as `buildPairingUrl`,
  so the approval and the credential exchange hit one origin), shows the
  four-character match code, and polls every 2 s until the Mac's Devices card
  decides; approval hands `connectAndClose` the one-time credential exactly as
  a typed code would. Denied, expired (the server's 404, or 30 s past
  `expiresAt` with nothing answering), refused (429) and unreachable each get
  a banner; Cancel aborts the wait. `ConnectionsNewRouteScreen.tsx` only mounts
  it and maps the credential to the existing connect path.
- `apps/mobile/src/features/infinitus/InfinitusPinAtCreationControl.tsx` (+
  `pinAtCreation.logic.ts`, `pinThread.logic.ts`) — "Pin on create" for the
  phone (#742, the web's #753): a "Pin" pill in the new-task composer, shown
  only for a project whose server pins threads, backed by the
  `infinitusPinAtCreation` preference (off by default); the outbox drain reads
  it as each creation is delivered and pins (`pinCreatedThread` in
  `threadOutboxDelivery.ts`), silently on failure.
- `apps/mobile/src/features/infinitus/appLinking.ts`, `InfinitusAppMounts.tsx`, `stackScreens.ts`, `threadLimitStop.ts`, `useProjectFileRead.ts`, and `apps/mobile/src/features/sharing/discardDismissedShare.ts` — the phone's fork features behind one registration each in upstream's `App.tsx`, `Stack.tsx`, `IncomingShareProvider.tsx`, `thread-list-v2-items.tsx` and `use-new-task-project-defaults.ts` (#1565): the universal-link rewrite and prefix, the two headless bridges, the Accounts / Team / share-to-thread routes, the row's limit stop (#648), the two-name project file read (#823), and the dismissed-share discard.
- `apps/mobile/src/features/sharing/ShareToThreadRouteScreen.tsx` (+
  `share-to-thread.ts`, `.test.ts`) — "Add to an existing thread" on the
  share sheet's project picker: the thread list (unarchived, newest first,
  searchable), and the pick merges the share into that thread's composer
  draft (`mergeComposerDraftContent` with the share id as receipt, then
  `consumeShare`) and replaces the sheet with the thread.

- `scripts/infinitus-md-size.test.ts` — the INFINITUS.md byte cap (16 KB, #1339):
  every session loads that file whole, so a feature's narrative goes in a
  `docs/internals/<feature>.md` page and one ledger line here.
- `scripts/phone.sh` (+ `.agents/skills/drive-phone/SKILL.md`) — drives the developer's paired physical iPhone from a session with the server's pinned `agent-device` (launch, deep links, screenshots, console; snapshots and taps once the Mac's `DevToolsSecurity` is on). The CLI installs under the worktree's `.t3/tools`, never on the Mac. Usage and traps: the skill.
- `.github/workflows/upstream-sync.yml` — the daily upstream merge as a PR (INFINITUS.md); once `scripts/infinitus-rename.ts --check` passes on `main` it renames upstream's tip on its own branch before merging (#1368 C). A conflicted `pnpm-lock.yaml` is regenerated from upstream's side rather than left to hand-merge, and each new sync closes older still-untouched sync PRs, since its merge contains theirs.
- `scripts/infinitus-rename.ts` (+ test) — the identifier codemod (#1368 slice C): the idempotent table of the fork-owned names (the workspace package scope, the service tags, the CSS variables and font utilities, the wordmark and Connect components, and the product name in `docs/user` prose) with `--dry-run` and `--check`; the compat-read identifiers stay out of it. Rules and traps: `docs/internals/infinitus-rename.md`.
- `scripts/infinitus-rename-catalogs.ts` (+ test) — re-keys the translation catalogs after the rename's `copy` entries renamed translatable copy, carrying each string's translations to its new key; the sync runs it after `vp fmt`. Rules and traps: `docs/internals/infinitus-rename.md`.
- `scripts/fork-visual-pass.mjs` — the visual pass harness: one headless Chrome over CDP pairs with a running web app and screenshots each route (`shot-<route>.png` + `text-<route>.txt`). Rules and traps: `docs/internals/fork-visual-pass.md`.
- `scripts/fork-visual-fixture.mjs` (+ `fork-visual-fixture.data.json`, `fork-visual-fixture.guard.test.ts`) — the canned Infinitus control socket the pass runs against in CI, kept honest against `apps/mac/Sources/InfinitusCore/{ControlProtocol,PrefCatalog}.swift` (#1091, #1139). Rules and traps: `docs/internals/fork-visual-pass.md`.
- `scripts/fork-visual-routes.ts` (+ `.test.ts`), `scripts/fork-visual-check.ts` — the route table the pass asserts (one marker per populated page, `ALWAYS_ABSENT` phrases) and the checker that applies it. Rules and traps: `docs/internals/fork-visual-pass.md`.
- `.github/workflows/fork-visual-pass.yml` — "Fork visual pass", on every PR to `main` and by hand: fixture, server from source, `fork-visual-pass.mjs`, `fork-visual-check.ts`; artifact `fork-visual-pass` (#825, #831). Rules and traps: `docs/internals/fork-visual-pass.md`.
- `.github/workflows/infinitus-nightly.yml` — the nightly (#1042, "One
  release" in `INFINITUS.md`): a `version` job dates the root `VERSION`, `build` is
  `infinitus-release.yml` through `workflow_call` with that version
  (`secrets: inherit`, so the Mac job signs and notarizes as for a release),
  `publish` — `main` only, on the schedule or a dispatch with `publish` —
  force-moves the `nightly` tag, clobbers the assets, removes older nights'
  versioned assets and edits the title.
- `.github/workflows/infinitus-release.yml` — the one release (INFINITUS.md "One release"): the `desktop` job nests the `mac` job's `Infinitus-Menu-Bar-<version>.zip` as a login item (#777, `--native-helper`), the `cli` job builds the Linux CLI archives and `SHA256SUMS` (#1192, upstream's `cli_archive` steps copied). Rules and traps: `docs/internals/release-and-updates.md`.
- `apps/server/src/orchestration-v2/TurnStartGate.ts` (+ test) — the one seam
  every provider turn start passes on orchestrator v2 (#720, #1627): the
  service, the passthrough the server runs by default, and `releaseTurnStart`,
  the way a holding gate lets a run go. Contract and traps:
  `docs/internals/turn-start-gate.md`.
- `apps/server/src/infinitus/Layers/InfinitusToolBoundarySteer.ts` (+
  `infinitusToolBoundarySteer.logic.ts`, tests),
  `apps/server/src/orchestration-v2/SteerAtToolBoundary.test.ts` — the
  running-turn half of steer mode (#1318, #1627): a `turn-item.updated` that
  ends a tool call promotes the first `sendAt: "tool_boundary"` queued run into
  that turn through `queued-message.promote-to-steer`, keyed by the item id;
  the orchestrator test covers the steer-to-queue conversion and the row's
  reverse states. Rules: `docs/internals/turn-start-gate.md`.
- `oxlint-plugin-t3code/infinitus-mock-soup-allowlist.json` — the fork's test files that used `vi.mock`/`Layer.mock` before upstream's `t3code/no-mock-soup-in-tests` rule (v0.1.16), spread into that rule's `excludeFiles` in `vite.config.ts`. New tests never join it.
- `apps/server/src/cloud/selfUpdate.infinitus.test.ts` — the update idle gate's cases, a `stageOnly` update passing it included.
- `infra/relay/src/perIsolate.ts` (+ test) — runs a build once per Worker isolate instead of once per event; the rule for what may live in it is under `infra/relay/src/worker.ts` in `fork-registration-points.md`.
- `infra/relay/src/front/` (`front.ts`, `protocol.ts`, `RelayEvents.ts`, test) — the relay in a Durable Object behind a front Worker, for Workers Free: `docs/internals/relay-workers-free.md`.
- `infra/relay/stories/InfinitusFork.story.ts` — the relay's fork behaviour (Infinitus app id, alert delivery, both Clerk audiences) over upstream's story harness.
- `packages/client-runtime/stories/Roaming.infinitus.story.ts` — the fork's roaming cases over upstream's story harness.
