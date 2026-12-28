# Registration points — upstream files the fork edits on purpose

The fork's code lives in new files, new routes and new settings sections;
edits to upstream files stay at the registration points listed here so
upstream merges stay small (INFINITUS.md, "Upstream merges daily"). One
bullet per upstream file or feature, saying what the edit is and why. Add
a bullet when you edit an upstream file; rewrite or drop it when the edit
changes or leaves. Fork-owned files are listed in
`fork-only-files.md`. Moved whole from INFINITUS.md (#1339); per-feature
pages under `docs/internals/` keep taking narratives out of these bullets.

- `CLAUDE.md` — adds `@INFINITUS.md`.
- Fleet-wide Claude resets (#1554): `packages/contracts/src/infinitus.ts`
  (`InfinitusAccount.resets`, `InfinitusAccountResets`, additive) is
  fork-owned; the upstream edits are the hub section left unmounted —
  `apps/web/src/components/settings/ProviderSettingsPanel.tsx` (no
  `UsageProviderSettings` mount, no `usage-providers` search target),
  `UsageProviderSettings.tsx` (a plain title in place of the search id, so
  the unmounted file still compiles), `knip.jsonc` (that file and
  `AddUsageLimitSourceDialog.tsx` ignored as unused files) and
  `settingsSearch.ts` (+ test, the `usage-providers` and `cursor-keychain-usage`
  entries dropped; the Cursor Keychain toggle upstream's #13870 put in that
  section is reached from the Usage page's enable action) — since
  the Accounts page reads every hub through the Mac app. The rest is
  fork-owned (`fork-only-files.md`); rules: `docs/internals/accounts-page.md`.
- Claude banked resets (#1553): `apps/server/src/provider/claudeResetCredits.ts`
  (+ test) is the fork's whole module, taken over upstream's #13118 on every
  sync: ours reads the macOS keychain and the token's profile, upstream's
  skips macOS and reads `.claude.json` (#1601). Upstream's later additions
  are ported into ours as they land: `claudeAccountConfigPath`,
  `readClaudeOrganizationId` (labels the capabilities' workspace from
  `.claude.json`; the claim still asks the token's profile),
  `isSettledClaudeResetCreditFailure`, the `unconfirmed` claim reason and the
  claim body-read timeout (2026-10-13). `Drivers/ClaudeDriver.ts`
  (the instance's `login` location, a reset-credits cache on the probe's
  TTL, `consumeClaudeResetCredit` with the capabilities cache dropped before
  the re-probe), `ProviderInstanceRegistry.test.ts` (upstream's redeem tests
  also answer the fork's profile request and match the usage URL's query),
  `packages/contracts/src/providerUsageLimits.ts`
  (`ServerProviderResetCredits.label` / `nextHold` / `kinds`, and the instance
  input's optional `creditId` that redeems one kind, additive), `ws.ts` and
  `packages/provider-core/src/server/driver.ts` (pass that `creditId` to
  `consumeResetCredit`), and the reset
  control's held state on `apps/web/src/components/usage/UsageLimits.tsx`
  (`resetHoldText`), `UsageLimitsPooled.tsx` and
  `apps/mobile/src/features/usage/UsageLimitsSection.tsx`. Upstream's own
  per-kind redeem (#34106: `ServerProviderResetCreditOption` / `options`,
  `resetCreditChoices` in `@infinitus/shared/usageLimits`) is merged in but
  unused: the fork's server never emits `options`, and those three UI files
  keep the fork's `kinds` rendering.
- Update idle gate (#829, back on orchestrator v2 in #1627):
  `packages/contracts/src/server.ts` (`ServerRunningTurn`,
  `ServerUpdateRunningTurnsPolicy`, `runningTurns?` on `ServerSelfUpdateInput`
  and `ServerSelfUpdateError`, the `waiting` progress stage),
  `apps/server/src/cloud/selfUpdate.ts` (`withUpdateIdleGate`, composed in
  `layer`; the service's `reportProgress` takes the count), `ws.ts` (the
  count on the progress stream), `server.ts` (`InfinitusRunningTurnsLive`
  over `ProjectionStoreV2.layer` provided to `ServerSelfUpdate.layer`);
  `packages/client-runtime/src/state/server.ts` (the `waiting` stage and
  `runningTurns?` on the running state),
  `packages/client-runtime/src/connection/outdatedHostUpdate.ts`
  (`OutdatedHostUpdateStage` takes `waiting`),
  `apps/web/src/components/ServerUpdateAction.tsx` (the refusal toast with
  "Update when they finish" / "Update now", the `waiting` label with the
  count), `chat/useSystemComposerBanners.tsx` (the count along,
  `serverUpdateStageLabel(stage, runningTurns)`),
  `desktopUpdate.logic.ts` (+ test; `countRunningLocalTurns`, the dialog
  copy, `resolveInstallWhenIdleStep`), `sidebar/SidebarUpdatePill.tsx` (the
  dialog instead of the plain confirm while turns run, the armed wait),
  `state/desktopUpdate.ts` (`desktopInstallWhenIdleAtom`). The dialog itself is fork-owned
  (`fork-only-files.md`). Rules and traps: `docs/internals/update-idle-gate.md`.
- `apps/web/src/components/sidebar/mainAppLocation.ts` — `isSidebarUtilityPage`
  also answers for `/accounts`, `/stats` and `/utilization`, the fork's pages
  in the sidebar's utility row, so their Back returns to the main app (#1601),
  as a second regex beside upstream's.
- `apps/desktop/src/updates/updatesTestHarness.ts` — the `resourcesPath`
  option (#1042); under upstream's no-op file system, reads below it go to
  the real disk so the feed-swap test's own `app-update.yml` is found.
- `apps/desktop/src/updates/updateChannels.ts`, `DesktopUpdates.ts`,
  `releaseNotes.ts` and `apps/desktop/src/settings/DesktopAppSettings.ts` —
  the fork's tracks (#924, #1042): `updateChannels.ts` adds
  `resolveDefaultDesktopUpdateChannel` (a version's track; `latest` is never a
  default), `resolveEffectiveDesktopUpdateChannel` and
  `resolveElectronUpdaterFeed`; the default settings and the release-notes
  filter call the first where upstream calls `desktopUpdateChannelOf`.
  `DesktopUpdates.ts` takes the feed from them (`applyFeedProvider`,
  `autoDownloadOnForkChannel`, a missing channel file read as a release still
  building); upstream's `offerable` uses the fork's resolver, and with no
  floor set the fork's two tracks skip the running-build-track rule, since
  Settings switches them both ways with no database check. Under a managed
  policy the feed swap stands down for the administrator's mirror
  (`policy.feedUrl`), and the no-nightly block covers `infinitus-nightly` too.
  Rules and traps: `docs/internals/release-and-updates.md`.
- `packages/contracts/src/rpc.ts` — `...INFINITUS_WS_METHODS` in `WS_METHODS`
  from `infinitusRpc.ts` (`fork-only-files.md`); upstream's group is declared
  as `UpstreamWsRpcGroup`, and `WsRpcGroup` is its merge with
  `InfinitusWsRpcGroup` (`InfinitusRpcs` under the scope middleware), so the
  server builds upstream's handlers from upstream's group alone: one handler
  object over every RPC exceeds TypeScript's instantiation limit, and the
  `any` it then infers reaches `runServer`; `vcs.removeWorktree` answers
  `VcsRemoveWorktreeResult` (#270 A).
- `packages/contracts/src/git.ts`, `apps/server/src/vcs/GitVcsDriverCore.ts`, `apps/web/src/hooks/useThreadActions.ts` (+ `apps/web/src/worktreeCleanup.ts`: `branchDeletionPrompt`, `describeSavedWorktreeWork`) — worktree cleanup and seeding (#270 A): `VcsRemoveWorktreeInput.keepWork` / `deleteBranch`, `VcsRemoveWorktreeResult`, `createWorktree`'s `.worktreeinclude` seeding; `apps/server/src/workspace/TaskFolders.ts`'s `removeWorktree` (upstream's route for `vcs.removeWorktree` since v0.1.16) forwards both flags for a plain worktree and answers the all-null result for a task folder; the `removeWorktree` mocks in `apps/server/src/mcp/WorktreeMcpService.test.ts` and `apps/server/src/orchestration-v2/ThreadLaunchService.test.ts` answer that result shape. Rules and traps: `docs/internals/worktree-cleanup.md`.
- `packages/contracts/src/environmentHttp.ts` — `EnvironmentHttpApi` adds
  `InfinitusPairingHttpApi`: the phone's two unauthenticated pairing-approval
  routes (#710), so the typed HTTP clients carry them (the git-store team's
  `InfinitusTeamControlHttpApi` left with #1592); the `infinitus` group's
  `GET /api/infinitus/running-turns` (#829, the threads whose run is live,
  read scope), `GET /api/infinitus/thread-defaults` (#1315, the model
  `infinitusctl thread new` creates on, read scope) and
  `POST /api/infinitus/alert` (#1375, the Mac's account alert, operate scope).
- `packages/contracts/package.json` — the `./infinitus`,
  `./infinitusPairing`, `./captures`,
  `./infinitusAlert`, `./relayInfinitusAlert` (#1375) and
  `./relayInfinitusTeam` (#1592) subpath exports.
- `packages/contracts/src/environment.ts` — the `infinitus` and `stats` (#659)
  capabilities on `ExecutionEnvironmentCapabilities`; `alternateHttpBaseUrls`
  (optional) on `ExecutionEnvironmentDescriptor` (#663); `lanHttpBaseUrls`
  (optional, #651) beside it.
- `packages/client-runtime/src/rpc/client.ts` — `subscribeInfinitus`,
  `subscribeInfinitusPairing`, `subscribeInfinitusLimitStops`,
  `subscribeInfinitusHolds` and `subscribeCaptures` in
  `EnvironmentSubscriptionRpcTag`, so the client's `subscribe` accepts them.
- `apps/server/src/ws.ts` — builds upstream's handlers from
  `UpstreamWsRpcGroup` and routes the merged `WsRpcGroup`
  (`FullServerWsRpcGroup`); `layerInfinitusWsRpc`
  (`infinitus/Layers/InfinitusWsRpc.ts`, `fork-only-files.md`) is merged
  beside `layerWsRpc`, and the Infinitus handlers live there, never in
  upstream's handler object (see `rpc.ts` above).
- `packages/client-runtime/src/state/server.ts` — the `serverEnvironment.stats`
  query atom family over `server.getStats` (#659), refreshed with the usage
  prices.
- `packages/contracts/src/keybindings.ts` + `packages/shared/src/keybindings.ts`
  — `captures.toggle` (`mod+alt+c`) and `captures.add` (`mod+alt+shift+c`),
  both `!terminalFocus`, in `STATIC_KEYBINDING_COMMANDS` and
  `DEFAULT_KEYBINDINGS` (#433); `accounts.open` the same way. The fork yields
  on a default-chord collision: at upstream's #13212 its plain `mod+[`/`mod+]`
  for `thread.previous`/`thread.next` (#840) went, so those keys are
  upstream's `navigation.back`/`navigation.forward`. The startup sync had
  written those rules into user configs, so `apps/server/src/keybindings.ts`
  drops exact copies (`RETIRED_DEFAULT_KEYBINDINGS`) and upstream's keys
  backfill in their place. `mergeWithDefaultKeybindings` in the shared file
  treats a user rule identical to a shipped default as a snapshot
  (`resolvedKeybindingSignature`), not an override of its command, so a
  config written before a command gained a second default keeps that default.
- `packages/shared/src/projectScripts.ts` — `projectScriptPortBlock` and the
  `T3CODE_PORT`…`T3CODE_PORT_END` keys `projectScriptRuntimeEnv` adds: ten
  ports per checkout, FNV-1a of the worktree path (the project root for a
  local-checkout thread) into 10000–29999, `extraEnv` still overriding
  (#270 J; test `projectScripts.test.ts`). Surfaced by the hint under the
  Command field in `apps/web/src/components/projectScriptEditor.tsx` and the
  `command` description in `packages/contracts/src/t3ProjectFile.ts` (the
  published project file schema).
- `apps/web/src/components/chat/ComposerCommandMenu.tsx` — the
  `prompt-snippet` variant of `ComposerCommandItem` (label + description
  render through the default row) (#270 G).
- `apps/web/src/components/settings/ProjectSettingsPanel.tsx` —
  `ProjectPromptSnippetsSection` between the "Project" and "Checkout"
  sections, fed the group's checkouts (`promptSnippetTargets`, the
  representative first) and the panel's `reportFailure` (#270 G).
- `apps/web/src/components/CommandPalette.tsx` — the `accounts.open`
  command (registered through upstream's `registerCommands`) and palette entry; an "Open captures" entry while a thread has
  a project (#433).
- Next attention (#269 D, #270 C; re-ported onto orchestrator v2 under
  #1627): `packages/contracts/src/keybindings.ts` carries
  `thread.nextAttention` in `THREAD_KEYBINDING_COMMANDS` and
  `packages/shared/src/keybindings.ts` binds it to `mod+shift+u`
  (`!terminalFocus`; the pre-merge `mod+shift+l` is upstream's
  `composer.previousWorktree` now); `apps/web/src/components/Sidebar.tsx`
  mounts `SidebarNeedsAttention` above the list and calls
  `useNextAttentionKey` beside its own jump-key effect;
  `CommandPalette.tsx` lists "Jump to next waiting thread" and lets the
  key through its `handleKeyDown` like the jump keys;
  `settings/KeybindingsSettings.logic.ts`'s `commandLabel` names it.
- `apps/server/src/auth/RpcAuthorization.ts` — a scope for each of them; the
  table is `satisfies Record<WsRpcMethod, …>`, so a new RPC without one is a
  type error.
- `apps/server/src/observability/RpcInstrumentation.ts` — the fork's RPCs in
  `RPC_AGGREGATES`: `server.getStats` under `server`, the Infinitus methods
  (`subscribeInfinitus`, `infinitus.command` / `.launch` / `.secret`,
  `subscribeInfinitusPairing`, `infinitus.pairingDecide`,
  `subscribeInfinitusHolds`, `infinitus.releaseThread`) under `infinitus`,
  `subscribeCaptures` / `captures.apply` under `captures`.
- `apps/server/src/server.ts` — `layerInfinitus =
  makeInfinitusServerLayers({ layerAuth, layerServerEnvironment, layerServerSettings })`
  (`infinitus/Layers/InfinitusServerLayers.ts`, `fork-only-files.md`) below
  `layerAuth`, since the port publish mints infinitusctl's session (#822)
  and names this environment to the app (#1487),
  and its five reads: `.infinitus` provided to `layerUsage`, `.reactors` in
  `layerRuntimeCoreDependenciesBase`'s `Layer.mergeAll` beside upstream's
  reactors (where the chain hands them `OrchestratorV2` and
  `ServerEnvironment`), `.runtime` `provideMerge`d into
  `layerRuntimeDependencies`, `.httpApi` provided in `layerMakeRoutes`,
  `.runningTurns` provided to `ServerSelfUpdate.layer`. `CaptureStore.layer`
  (#433) in the state-dir file services' `Layer.mergeAll` beside
  `Keybindings.layer`. The tunnel log lines say `CONNECT_NAME`.
- `apps/server/src/project/RepositoryIdentityResolver.ts` (+ its test) — a
  remote `gh repo set-default` marked (`remote.<name>.gh-resolved`) wins over
  upstream's `upstream`-then-`origin` rule, read only when a checkout has more
  than one remote. The fork's sync loop keeps `upstream = pingdotgg/t3code`,
  so without it every infinitus checkout that syncs was read as upstream and
  the pull requests page listed upstream's PRs.
- `apps/server/src/vcs/GitVcsDriver.ts` — `removeWorktree` answers `VcsRemoveWorktreeResult` (#270 A);
  the checkpoint author and committer names are `PRODUCT_NAME`.
- `packages/contracts/src/providerRuntime.ts` — the optional
  `TurnTokenUsage.cacheTtlSeconds` (#1557), which `ClaudeTurnTokenUsage.ts`
  fills from the result's `usage.cache_creation`.
- `packages/contracts/src/settings.ts` — the `PromptSnippet` schema with its
  caps and `projectPromptSnippets`
  (`Record(ProjectId, NullOr(Array(PromptSnippet)))`, default `{}`) on
  `ServerSettings` and `ServerSettingsPatch` (#270 G); `infinitusResumeOnLimit`
  (#648, default on) beside upstream's `autoResumeLimitedThreads` on both;
  `desktopBadgeAttention`
  (#270 B), `desktopKeepAwake` (#1075) and the four `desktopNotifyOn*` seeds
  (#1032, read once by `NotificationModeMigration`) on `ClientSettings` and
  its patch. `packages/shared/src/serverSettings.ts` —
  `applyServerSettingsPatch` merges `projectPromptSnippets` per project key
  like `projectScriptOverrides`, so one project's save leaves the others.
- `packages/contracts/src/settings.ts` — `advisorModel` on `ClaudeSettings`
  (#1232: the SDK's `advisorModel` setting, folded into the query's
  `settings` by `makeClaudeQueryOptions` in
  `apps/server/src/orchestration-v2/Adapters/ClaudeAdapter.ts` beside
  `autoCompactWindow` when the instance names one, left to Claude Code's own
  setting when empty), with the `customOption` hook on
  `ProviderSettingsFormAnnotation` that
  `apps/web/src/components/settings/ProviderSettingsForm.tsx`'s select draws
  as a "Custom model ID…" choice opening an input (the field model is
  `packages/client-runtime/src/providerSettingsForm.ts`, whose description
  table keys on `PRODUCT_NAME`); `ProviderInstanceDetail.tsx`
  draws `ClaudeAdvisorProxyNote` under the form. Tests:
  `settings.infinitus.test.ts`, `ClaudeAdapterV2.test.ts`,
  `ProviderSettingsForm.test.ts`; `ProviderInstanceRegistry.test.ts`'s
  Claude fixture carries the key.
- `packages/contracts/src/ipc.ts` — `infinitus-nightly` in
  `DesktopUpdateChannel` / `DesktopUpdateChannelSchema` (#1042); the fork's
  optional `DesktopBridge` methods: `getInfinitusDesktopPrefs` / `setInfinitusQuitWithApp` (#654),
  `openInfinitusSignIn` / `closeInfinitusSignIn` /
  `submitInfinitusSignInCode` (#677), `beginInfinitusOAuthSignIn` /
  `cancelInfinitusOAuthSignIn` (#1213), `listenInfinitusSignInRedirect` /
  `stopInfinitusSignInRedirect` (the stand-in for the engine's loopback
  listener, `docs/internals/accounts-page.md`), and `setInfinitusCaptureGestureEnabled`
  / `consumePendingCaptureGestures` / `onCaptureGesturePending` with the
  `DesktopCaptureGestureEvent` schema
  beside `DesktopSnapShotEvent` (#433 slices 2–3), and `consumePendingDeepLink`
  / `onDeepLinkPending` with the `DesktopDeepLink` schema after it (#270 D),
  and `onHistoryGesture` (#1250) after those, `setBadgeCount` (#270 B) and
  `setKeepAwake` (#1075), and `getInfinitusEngines` /
  `setInfinitusEngineSettings` / `controlInfinitusEngine` for the engines the
  shell runs.
  `packages/contracts/src/infinitus.ts`
  — `captureGestureEnabled` and `engines` on `InfinitusDesktopPrefs`, and
  `InfinitusOAuthSignInInput` / `InfinitusOAuthSignInResult` after
  `InfinitusSignInCodeResult` (#1213); the engine-supervision schemas
  (`InfinitusEngineKey` / `-Mode` / `-RunState` / `-Supervision` / `-Settings`
  / `-SettingsInput` / `-ControlInput` / `InfinitusEngines`) before the prefs;
  `packages/contracts/src/captures.ts` — `MAX_CAPTURE_TEXT_LENGTH`, the cap
  the desktop's selected-text helper cuts at.
- `apps/desktop/src/ipc/channels.ts`, `apps/desktop/src/ipc/DesktopIpcHandlers.ts`,
  `apps/desktop/src/preload.ts` — the channels, `ipc.handle` lines and
  preload entries for those methods; `apps/desktop/src/main.ts` —
  `InfinitusDesktop.layer` and `ElectronNotification.layer` in
  `desktopApplicationLayer`.
  `apps/desktop/src/app/DesktopPreReadyPlatform.ts` — `deepLinkIntake.attach`
  at the end of the pre-ready setup, and `DesktopEarlyElectronStartup.ts`
  exports `isDevelopmentEnvironment` for its scheme (#270 D).
- `apps/desktop/src/shell/DesktopShellEnvironment.ts` — one block in
  `installPosixEnvironment` (#1078): on darwin the merged PATH takes
  `knownPosixCliPath` between the login-shell (or launchctl) PATH and the
  process's own, so a `.zshrc` slower than the 5 s probe timeout, or a probe
  PATH with no `claude`, still reaches the usual install dirs.
- `apps/web/src/routes/__root.tsx` — one mount, `InfinitusRootMounts`
  (`apps/web/src/components/InfinitusRootMounts.tsx`, which lists the fork's
  headless coordinators), beside `DesktopAppActivationCoordinator`, with the
  authenticated flag.
- `apps/server/src/serverLogger.ts` — `layer` adds the fork's file
  logger (`infinitus/serverLogFile.ts`, in `fork-only-files.md`), wrapped in
  upstream's `redactingCredentials` like the others, beside `consolePretty` and
  `tracerLogger` (#1182); `apps/server/src/config.ts` — `serverLogNdjsonPath`
  (`<logsDir>/server.log.ndjson`) on `ServerDerivedPaths` beside upstream's
  `serverLogPath`; `apps/server/src/triage/triageSession.ts` and
  `triagePrompt.ts` — the path in the triage context so `t3 triage` names it;
  the test `ServerConfig` from `makeReplayServerConfig` in
  `orchestration-v2/testkit/ProviderReplayHarness.ts` carries the field.
- `apps/server/src/storageCleanup.ts` — a broken `.git` file that newer Git reports as
  "does not point to a valid repository" reads as not a repository, like "not a git
  repository"; upstream's own test failed on the hosted runners' Git otherwise.
- `apps/server/src/persistence/Migrations.ts` (+ `initializeV2Database.test.ts`,
  whose V1 ledger ends at 64) — the fork's own `051`–`064` stay in the ledger
  (queued turns, babysit, side questions, groups, session status reason, turn
  usage, message context, title state, PR files viewed, auto-settle; their
  features left with #1627, but existing fork databases recorded them, so
  they are schema history, not live code) and upstream's `055`–`080`
  (OrchestrationV2 onward) are renumbered ten higher (`055` is `065`, `164` is `174`) on every sync
  (INFINITUS.md). Upstream's `assertV2MigrationsCanRun` guard (#15925) is
  carried with `FIRST_V2_MIGRATION_ID = 65`, and `Migrations.test.ts`'s
  legacy/V2 boundary ids are the fork's, as are the `toMigrationInclusive` ids in
  `Migrations/079_ThreadMessageSearch.test.ts`. Upstream's `reconcileV2PreviewMigration` is not carried: no
  fork database recorded its preview numbers, and 53 and 54 are taken here. Nor is `apps/server/scripts/migrate-dev-db.ts`'s peer-links preview repair (its 68–70), for the same reason.
- `apps/server/src/usage/UsageService.ts` — `readStats` (#659, the Stats
  page's fold over the transcript and repository scanners in
  `apps/server/src/stats/`), the `UsageAttribution` hook (#779), and
  `CACHE_RETENTION_DAYS = 800` for the Stats and session-usage reads
  (Stats compares calendar years); the main scan and its `scan` readers
  follow upstream's `usageHistoryRetentionDays` setting.
  `readSessionUsage` (#834): one Claude session's transcript by file name
  under the configured Claude homes, through the scan's file cache, deduped
  and priced, for the usage backfill (`docs/internals/turn-usage.md`).
- `packages/provider-core/src/server/mcpSession.ts` —
  `withProviderSessionEnvironment`: the device-environment wrapper plus
  `T3_THREAD_ID` / `T3_ENVIRONMENT_ID`, which `infinitusctl` reads inside a
  thread's terminal (#822). `apps/server/src/terminal/Manager.ts` wraps the
  terminal spawn env in it (the environment id from `ServerEnvironment` when
  it is provided).
- `apps/server/src/**` — the same `PRODUCT_NAME` / `CONNECT_NAME` rule for
  the strings a user or an agent reads: `vcs/GitVcsDriver.ts` (the
  checkpoint author), `provider/ClaudeProvider.ts`, `cli/triage.ts` +
  `triage/triagePrompt.ts`, `server.ts` and `relay/AgentAwarenessRelay.ts` (the
  tunnel log lines), `orchestration-v2/PullRequestWatchReactor.ts` (the
  agent-facing notices), `cli/up.ts`, `cli/policy.ts`, `cloud/CloudLink.ts`
  and `policy/managedLimits.ts` (with `packages/contracts/src/managedPolicy.ts`
  and `packages/shared/src/managedPolicyFile.ts`). Re-applied to upstream's new strings on every sync,
  with the tests that assert them (`provider/ProviderRegistry.test.ts`,
  `provider/CodexDeveloperInstructions.test.ts`). The one exception is
  `orchestration-v2/RestartBackgroundNote.ts`: a Claude replay fixture
  records the note verbatim, so it keeps upstream's words (allowlisted in
  `scripts/connect-name.guard.test.ts`); `process/processLauncherWorker.ts`
  drops the name instead ("started by the server"), since it loads only Node
  builtins.
- `packages/provider-*/src/**` — the same rule for the provider packages
  (status messages, text-generation errors, the Muse `clientInfo` title, the
  shared orchestration instructions in `provider-core`), with their tests
  (`provider-core/.../orchestrationInstructions.test.ts`,
  `provider-pi/.../mcpInjection.test.ts`, `provider-muse/.../status.test.ts`,
  `provider-cursor/.../accountUsage.test.ts` for the Keychain prompt).
  `scripts/connect-name.guard.test.ts` scans these roots too, and
  `packages/shared/src/promptLinks.ts` and
  `packages/client-runtime/src/relay/errorPresentation.ts` (+
  `connection/errors.test.ts`) follow the same rule, as do the guard's other
  roots (`apps/mobile/src`, `packages/contracts/src`, `infra/relay/src`): a
  `{product}` value handed to `msg()`/`gt()` is the constant, the English
  around it stays a literal.
- Resume-on-limit (#648, #1486, #1107, #1627; `docs/internals/resume-on-limit.md`):
  `orchestration-v2/Orchestrator.ts` — `message.dispatch` lets a server-created
  `system` notification start immediately, not only a restart continuation;
  `orchestration-v2/Adapters/ClaudeAdapter.ts` — `ClaudeUsageLimitRefusal`
  and the `onUsageLimitRefusal` option (called on a rejected
  `rate_limit_event` with an active turn, through `createClaudeAdapterV2`'s
  hooks; #1107's `blocking_limit` rule is upstream's own now: `usage_limit`
  only with a rejected rate-limit window, otherwise `provider_error` with
  the context-window wording), and
  `ClaudeLiveQueryContext.spentOnLimit` (set on a `usage_limit` failure, read
  by `openQuery` so the next prompt replaces the process unless background
  work pins it); `provider/Drivers/ClaudeDriver.ts` — hands the adapter
  `InfinitusLimitStops.reportRefusal` when the service is in context;
  `apps/web/src/components/Sidebar.logic.ts` / `sidebar/SidebarThreadRow.tsx` and
  `apps/mobile/src/features/threads/threadList.ts` /
  `thread-list-items.tsx` — `resolveSidebarThreadStatus` /
  `resolveThreadListStatus` take `limitStopped`; the web row's reads are
  `sidebar/InfinitusLimitStop.tsx`'s (`useThreadLimitStop`,
  `limitStopTooltip`, the `InfinitusLimitStopPill` branch before upstream's
  plain status span), the phone's
  `apps/mobile/src/features/infinitus/threadLimitStop.ts` (`useThreadLimitStop`,
  `limitStopDetailLine` over `limitStopLine`);
  `SettingsPanels.tsx` mounts `InfinitusResumeOnLimitSetting` and
  `apps/mobile/src/features/settings/SettingsServerControlsRouteScreen.tsx` the
  `infinitusResumeOnLimit` switch, beside upstream's auto-resume row; the
  `infinitus-resume-on-limit` search item is in `settingsSearchItems.ts`.
- The MCP server the agents see is named `infinitus` (#1368 E): the
  registration sites are `orchestration-v2/Adapters/ClaudeAdapter.ts`
  (the `mcpServers` key, `CLAUDE_T3_MCP_TOOL_WILDCARD` and the read-only
  `mcp__infinitus__*` list), `CodexAdapterV2.ts` (the `-c` override keys, `infinitus` and the
  direct-only `infinitus-direct`, which `t3McpToolPresentation.ts` reads too),
  `packages/provider-acp/src/server/adapter.ts` (the session's `mcpServers`
  name/serverId and the `clientInfo` name) + `mcpOverAcpBridge.ts` (the
  serverId it answers), `packages/provider-cursor/src/server/adapter.ts`,
  `packages/provider-muse/src/server/adapter.ts`,
  `packages/provider-opencode/src/server/adapter.ts` (1.x) and
  `v2/adapter.ts` (`infinitus-<thread>`; the instructions entry key stays
  `t3-code`), and the agent-facing texts in
  `packages/provider-core/src/server/{runtimeInstructions,orchestrationInstructions}.ts`.
  Thread history still spells the old names, so the readers accept both:
  `packages/shared/src/t3McpToolPresentation.ts`,
  `packages/provider-acp/src/server/runtimeModel.ts` (its title regexes) and
  `apps/server/src/feedback/FeedbackReport.ts` (`T3_PREFIX` and the OpenCode
  gate; `FeedbackService.test.ts`'s active-run calls use the fork's spelling).
  Pi's extension keeps upstream's `mcp__t3-code__` tool names. The adapter
  tests assert the new spelling; the Muse and OpenCode replay testkits
  (`MuseAdapterV2.testkit.ts`, `OpenCodeAdapterV2.testkit.ts`) compare the
  recordings' `t3-code` (and upstream's product name) under the fork's
  spelling, since the transcripts were recorded upstream;
  `testkit/ReplayRuntimeInstructions.ts` does the same for a recording's
  own `<runtime_info>` prompt part (kiro_model_switch).
- `testkit/fixtures/claude_local_bash_task/output.ts` asserts the recorded
  command without its package scope, which the rename script rewrites in
  the assertion but not in the transcript.
- `packages/client-runtime/src/connection/outdatedHostUpdate.ts` (+
  `resolver.test.ts`) — the "Update T3 Code on …" messages say `PRODUCT_NAME`.
- `packages/client-runtime/src/connection/catalog.ts` — `alternateHttpBaseUrls`
  and `lastGoodHttpBaseUrl` (both optional keys) on `BearerConnectionProfile`;
  `connection/resolver.ts` — the bearer broker walks `bearerHostOrder` and
  writes `learnedBearerProfile` back; `connection/onboarding.ts` — a pairing
  keeps the descriptor's alternates, an edit keeps them and drops the roamed
  host; `connection/presentation.ts` — `connectionCatalogAlternateHosts` /
  `connectionCatalogRoamedHost`; `authorization/service.ts` —
  `authorizeBearer` takes `descriptorTimeoutMs` and returns the descriptor's
  alternates (#663); `connection/resolver.test.ts` carries the roaming cases
  (its harness's `profilePuts`).
- `apps/mobile/src/components/ui/AppSymbol.android.tsx` — the Android icons for the
  symbols only the fork's surfaces use (`alarm`, `checkmark.shield`,
  `pencil.tip`, `person.3`, `push_pin`); upstream's
  `AppSymbolName` admits no symbol without one.
- `apps/mobile/src/features/usage/UsageRouteScreen.tsx` — the view switch's
  `limits` option is labelled Accounts and renders `features/accounts/InfinitusAccounts.tsx`
  (filtered by the screen's environment picker) instead of upstream's pooled
  limits, which show one account per provider. The tab value stays `limits`
  (the widget's deep link); upstream's limits refresh, pull-to-refresh and
  `CursorEnableLimits` are gone, so a sync keeps ours on those hunks. Cost
  and Tokens keep their own Cursor enable row.
- `apps/mobile/src/features/connection/ConnectionEnvironmentRow.tsx` — the
  `roamingHostsLine` under a saved environment's host (#663).
- `apps/mobile/src/features/connection/EnvironmentConnectionNotice.tsx` and
  `apps/mobile/src/features/home/workspace-connection-status.ts` — the
  connection icon says what the label says. The header status returns label
  and `showsProgress` from one function (since v0.1.14 upstream's lives in
  `client-runtime/state/workspace`; the mobile wrapper lays the fork's rule
  over it), so a retry that recorded a failure keeps its spinner instead of
  reading "Reconnecting to X" beside a wifi-slash; the full-screen notice drops `bolt.horizontal.circle` and
  shows wifi-slash for every non-retrying phase.
- `apps/mobile/src/features/connection/ConnectionsNewRouteScreen.tsx` — upstream's
  `PairingForm` mounts `InfinitusNearbyServers` above the Host field (#651) and
  `InfinitusAskToApprove` under the code field (#710), whose approved
  credential goes through the form's own `connectAndClose`; the prefill URL
  comes from `pairPrefill.logic.ts`'s `routePairingPrefill` (#724): host and
  code fill in for the Infinitus variant outside `__DEV__` too, while
  auto-connect stays upstream's development-only `devAutoConnect.ts`. Its
  upstream test `ConnectionsNewRouteScreen.test.tsx` mocks `expo-constants`,
  `InfinitusAskToApprove` and `InfinitusNearbyServers`.
- `apps/server/src/environment/ServerEnvironment.ts` — fills the `infinitus`
  capability from `resolveInfinitusControlSocketPath`, and `lanHttpBaseUrls`
  from `infinitus/Layers/LanBaseUrls.ts` (#651: the routable IPv4 addresses
  on the listening port while the bind is beyond loopback).
- `apps/web/src/branding.ts` — `APP_BASE_NAME` falls back to `PRODUCT_NAME`
  (window title, auth/pairing surfaces) instead of "T3 Code".
- `apps/web/src/**` — every user-facing "T3 Code" (brand mark, first-run
  heading, copy, errors, labels, the boot-shell fallback) reads `PRODUCT_NAME`;
  `productName.guard.test.ts` fails on a new literal outside its allowlist (the
  GNOME extension's shipped name), and on a "T3 Connect" since #1368: the
  relay feature is `CONNECT_NAME` ("Infinitus Connect", user ruling
  2026-09-16 — identifiers follow in #1368's later slices). Comments stay. A
  name in a parameter default goes through a module constant: a template
  literal there bails the React Compiler (`SavedEnvironmentRows.tsx`). Re-applied to upstream's new strings on every sync; this
  one's: `shortcuts/chatRouteCommands.ts`, `settings/MultipleAccountsNote.tsx`,
  `settings/LabsSettingsPanel.tsx`, `sidebar/updateEverythingRun.tsx`, `cloud/useCloudLinkController.ts`, `components/NightlyMobileBeta.tsx`,
  `chat/McpAppFrame.tsx`, `chat/MessagesTimeline.tsx` + `.logic.ts`,
  `onboarding/WelcomePage.tsx`, `preview/PreviewView.tsx`,
  `settings/AcpSessionManagementSection.tsx`, `settings/CliCommandSettingsRow.tsx`,
  `settings/ConnectionsSettings.tsx`, `settings/SettingsPanels.tsx`,
  `settings/StorageSettings.tsx`, `settings/ScheduledTasksSettings.tsx`, `ServerUpdateAction.tsx`, `ChatView.tsx`,
  `RightPanelTabs.tsx`, and the tests `desktopUpdate.logic.test.ts`,
  `settings/settingsSearch.test.ts`, `chat/MessagesTimeline.logic.test.ts`,
  `chat/MessagesTimeline.test.tsx` and `cloud/CloudEnvironmentConnectList.test.tsx`
  (the thread labels read "an Infinitus thread": `packages/shared/src/t3McpToolPresentation.ts`
  and `chat/MessagesTimeline.logic.ts` carry the article, and
  `t3McpToolPresentation.ts` also accepts the fork's `infinitus` MCP server
  name beside upstream's aliases; `packages/client-runtime/src/connection/routes.test.ts`
  and `packages/shared/src/t3McpToolPresentation.test.ts` assert the same).
- `apps/web/vite.config.ts` — `productNamePlugin` rewrites index.html's
  boot-shell title and splash labels, and `src/lib/bootError.ts`'s copy, to
  `PRODUCT_NAME` (that module is copied standalone by `bundledDev.test.ts`
  and cannot import the constant).
- `apps/web/src/components/SidebarStageBackdrop.tsx` — the sidebar header's
  stage artwork on the release track: `resolveSidebarStageBackdropVariant`
  answers the night sky (`nightly`) for the stage label `Alpha` too, and
  `resolveEnvironmentIdentificationPillLabel` answers `"Alpha"`. Upstream
  leaves its stable channel bare because the art is how it marks a
  prerelease; here every version is `0.5.0-alpha.N`
  (`resolveDesktopAppStageLabel` → `Alpha`), so the release build is the only
  one a user installs and there is nothing to set apart — which is why the
  match is by name and `Latest` (hosted web) stays bare, pinned by
  `SidebarStageBackdrop.test.tsx`. No new art and no CSS: `--stage-night-*`
  is already defined for `:root` and every `sidebarArtwork` theme. The pill
  label is widened with it so `SidebarChrome.tsx`'s `pill` mode has a label on
  this track; `AppearanceSettingsPanel.tsx`'s identification row reads the
  resolver, so an `Alpha` build offers "Nightly artwork", and that row's
  `settingsSearch.ts` terms carry `alpha artwork background`. Riding along, all
  upstream code the fork does not touch: `AppSidebarLayout.tsx`'s floating
  sidebar trigger turns white and `ComposerPrimaryActions.tsx` draws the send
  button on the art. The CLI sign-in page's
  `.stage-*` CSS is a separate mechanism off `__T3CODE_BUILD_CHANNEL__` and
  is unaffected.
  A theme then picks WHICH scene: `StageArtScene`
  (`packages/shared/src/themePalettes.ts`) names the five — upstream's
  `nightly` and `dev` plus the fork's `tide`, `dawn` and `nebula` — and the
  optional `stageArt` beside `sidebarArtwork` on `ThemeDefinition` is what
  each built-in claims (t3-chat, grove and iris `nebula`, ocean `tide`,
  ember `dawn`). `themeStageArtScene` in `themePalette.ts` is
  the reader, `themeAllowsSidebarArtwork`'s sibling: built-ins only, so a
  user theme can never name one, and `serializeThemeFile`'s explicit
  `ThemeFile` omits it the way it already omits `sidebarArtwork`. The stage
  label still decides WHETHER art draws — a theme's scene replaces the
  default the label would pick, the blueprint included, so a dev build is
  themed like any other — which is why
  `resolveSidebarStageBackdropVariant` takes the scene as an optional third
  argument after upstream's `mode: EnvironmentIdentificationMode`, which
  `useSidebarStageBackdropVariant` fills from the theme, and
  `AppearanceSettingsPanel.tsx`'s one-argument call stays untouched.
  `StageBackdropArt` dispatches through a
  `Record<StageArtScene, …>`, so a new scene is one map entry and one
  component. Still no CSS and no new art files: each scene is inline SVG over the
  `--stage-night-*` vars that already resolve for every theme, tiled in a
  `<pattern>` on the 8192-wide canvas, `useId`-prefixed def ids (the test
  renders each scene twice and asserts globally unique ids) and no
  animation. Two traps a new scene meets: the `sidebar-stage-backdrop`
  utility masks the container to transparent from 55 % down, so nothing
  below y≈53 of the 96-unit canvas renders at all — ground detail is
  impossible here, which is why upstream's clouds sit low (they are meant
  to dissolve) and why a first cut of every scene put its horizon where it
  could never be seen; and the brand wordmark sits around y≈28–40, so
  geometry there reads as clutter behind the product name. A scene's
  content belongs between them. Three attempts at a vertical-curtain
  `aurora` for grove never read as well as `nebula` does in grove's own
  palette, so grove shares that scene and the fourth was dropped rather
  than shipped weak (user ruling).
- `packages/shared/src/themePalettes.ts` — the `StageArtScene` union and the
  optional `stageArt` on `ThemeDefinition`, plus the scene each of the five
  artwork themes claims. Described with the backdrop above.
- `apps/web/src/themePalette.ts` — `themeStageArtScene` and the scene union's
  re-export. Described with the backdrop above.
- `packages/shared/src/git.ts` — `WORKTREE_BRANCH_PREFIX` is `infinitus`
  (#823: a branch name is on screen), `LEGACY_WORKTREE_BRANCH_PREFIX` keeps
  upstream's `t3code` so temporary branches minted before the rename are
  still recognised (`isTemporaryWorktreeBranch`) and regenerated;
  `GitManager.ts` / `BitbucketApi.ts` build fork-PR checkout branches from the
  constant. `apps/server/src/orchestration-v2/ThreadLaunchService.test.ts`
  expects `infinitus/<hash>` where upstream's fixtures say `t3/<hash>`.
  Upstream's own `t3code/…` fixtures in tests stay as legacy data.
- `packages/shared/src/cliRelease.ts` — `CLI_RELEASE_REPOSITORY` is `deathemperor/infinitus` and `cliReleaseChannelOf` reads the fork's nightly suffix (#1042, #1192); `acceptsTrackSwitchRelease` takes a `DesktopUpdateChannel` and reads `infinitus-nightly` as the nightly train; re-flipped after every sync with its fixtures, `packages/shared/src/cliRelease.test.ts`, `packages/ssh/src/tunnel.test.ts` and `apps/mobile/src/features/settings/environment-maintenance.test.ts`. Rules and traps: `docs/internals/release-and-updates.md`.
- `packages/shared/package.json` — the `./productName`, `./homeDir`,
  `./desktopIdentity`, `./infinitusControl`, `./infinitusControlSocket`,
  `./stats` (#659) and `./infinitusTeamRedaction` (#1592) exports.
- `apps/desktop/src/app/DesktopUserData.ts` — `resolveUserDataPath` answers
  the fork's directory from `@infinitus/shared/desktopIdentity`
  (`infinitus-desktop` / `infinitus-desktop-dev`) and probes nothing: upstream
  adopts and seeds from its pre-rename `T3 Code (Alpha)` / `t3code` profiles
  here, which are the installed app's live state. Its test is the fork's.
- `apps/desktop/src/**` — the same rule and guard test, allowlisting the
  installed app's real `T3 Code (Alpha)`/`(Dev)` directory names and the KDE
  component name; `resolveDesktopAppBranding` titles every packaged build
  plain `PRODUCT_NAME` (no stage suffix) and keeps upstream's `(Dev)` and
  `(Nightly)` for a dev run and an upstream nightly (#823 layer 3); a fork
  nightly's stage label is `Nightly`, its title plain (#1042).
- `apps/web/src/components/ConfirmDialogHost.tsx` — Enter confirms (#826):
  initial focus lands on Confirm unless the confirmation is destructive, which
  keeps upstream's Cancel; upstream's `initialFocus` option is otherwise unused.
  `components/ui/dialog.browser.test.tsx`'s generic row expects Confirm.
- `apps/desktop/src/backend/DesktopHomeOwner.ts` — `homeOwnedMessage` names
  `PRODUCT_NAME` and the `infinitus` commands.
- `apps/mobile/src/features/settings/components/SettingsRow.tsx` — a row's
  page opens through `CommonActions.navigate`: with the fork's two Settings
  pages the target union passes 25 members, past which `navigation.navigate`
  no longer type-checks.
- `packages/ssh/src/launcherTestHarness.ts` — the staged archive runtime's
  executable is `infinitus`, the name the fork's runner checks.
- `apps/server/src/serviceLauncher.ts` — `runtimePaths` starts the pinned
  runtime's `infinitus` executable, the name `cloud/pinnedRuntime.ts` installs
  (#1396's archive also carries a `t3` link for older installs).
- `apps/desktop/src/electron/ElectronProtocol.ts` — the production and
  development schemes come from `@infinitus/shared/desktopIdentity`; everything
  else (CSP, renderer origin, Clerk renderer, the Linux handler) follows
  `getDesktopScheme`.
- `apps/server/src/httpCors.ts` — `DESKTOP_RENDERER_ORIGINS` built from the
  same two scheme constants.
- `vite.config.ts` — one lint block after upstream's `t3code/no-untranslated-copy` block turns it into a warning, because the fork's own copy is not wrapped yet (#1796). Remove the block when `vp run i18n:untranslated` reaches zero. The `t3code/no-mock-soup-in-tests` block's `excludeFiles` also spreads `oxlint-plugin-t3code/infinitus-mock-soup-allowlist.json`, the fork's suites that predate the rule (v0.1.16); ratchet it down like upstream's list.
- `scripts/build-desktop-artifact.ts` — the mac and Linux `protocols` blocks
  (name `Infinitus`, schemes `infinitus` / `infinitus-dev`);
  `resolveDesktopBuildIconAssets` / `resolveDesktopWebAssetBrand` return the
  `infinitus` artwork for fork versions; the Screen Recording usage text and
  the artifact's package `description` say `DESKTOP_PRODUCT_NAME`, and
  `stageDesktopDmgBackground` rasterizes a per-channel SVG, so the `infinitus`
  channel has artwork of its own (#601, #732; the file is in `fork-only-files.md`).
  The versionless AppImage name reads `resolveDesktopUpdateChannel`:
  `Infinitus-<arch>` on the `infinitus` track, `Infinitus-Nightly-<arch>` otherwise.
- `infra/relay/src/db.ts`, `infra/relay/alchemy.run.ts`, `.github/workflows/deploy-relay.yml` — the relay's Postgres is a Neon project in place of upstream's PlanetScale database (#1322, #1366); `infra/relay/package.json` and `pnpm-workspace.yaml` carry `@alchemy.run/neon` in place of `@alchemy.run/planetscale`. Rules and traps: `docs/internals/release-and-updates.md`.
- `docs/operations/02_connect-setup.md` — the "Sign in with Apple (phone)" section: the Apple Services ID, key and Clerk connection App Review's guideline 4.8 requires next to Google (#10, 2026-09-22).
- `docs/operations/00_development.md` — the "Publishing to the Mac app" subsection: only the installed desktop's bundled server publishes its port to the Mac app, `INFINITUS_PUBLISH_SERVER_PORT=1` opts a dev server in (#1487).
- `docs/internals/12_mobile-navigation.md` — the native-media bullet on why an attachment preview reuses its thumbnail's signed URL (`previewUrlReuse.logic.ts`).
- `infra/relay/package.json`, `infra/relay/README.md`, `infra/relay/.env.example`, the root `.env.example`, every `infra/relay/src` service tag, `infra/relay/src/http/Api.ts` (`expectedClerkAudiences`), `docs/operations/02_connect-setup.md` — the relay's fork-owned names are `infinitus-relay` (#1368 B, #1322); the Alchemy stack and the Axiom names stay. Rules and traps: `docs/internals/infinitus-rename.md`.
- `packages/contracts/src/relay.ts`, `infra/relay/src/worker.ts` — the
  `infinitusAlert` group (`POST /v1/environments/:environmentId/alerts`,
  #1375) added to `RelayApi` beside upstream's server group, and its handler
  and publisher merged into the worker's API and runtime layers; the alert
  publisher gets the same FCM queue sender `FcmDeliveries` is given, hoisted
  into `fcmDeliveryQueueSenderLayer`. The runtime layer pipe has twenty
  stages, the most `pipe` takes: a new layer joins an existing stage. The
  `infinitusTeam` and `infinitusTeamEnvironment` groups (#1592) are built
  in `relay.ts` by `makeRelayInfinitusTeamGroups(RelayInternalError)` and
  added with their auth middleware; the worker merges their handlers, the
  team service (store, R2 transcript store on the retained
  `InfinitusTeamTranscripts` bucket, `Cloudflare.R2.ReadWriteBucketBinding`
  in the binding stage) and the cron's `prune`. The worker's `placement` is
  the Neon project's region in `db.ts`, not upstream's `aws:us-west-2`.
  The runtime layers and the HTTP app are built once per isolate
  (`perIsolate.ts`), not once per event as upstream does: building them cost
  about a third to half of a request's CPU. What they provide is therefore
  shared by concurrent events, and workerd refuses one event another's I/O.
  Check each sync for two things upstream may do safely and the fork may not.
  A service that shares in-flight work (`Effect.cached*`, `Cache`,
  `Deferred`) must be built per event with `layerEventRuntime`, as the FCM
  consumer is for `FcmClient`'s token. A service that captures
  `Effect.context` for later calls must use `contextWithoutScope`, as
  `accounts/AccountDeletion.ts` does, or its queries keep the first event's
  database pool; `asEvent` in `testkit/PGliteRelayDb.ts`, which
  `testkit/story/Boundaries.ts` wraps around every request, cron and queue
  batch, fails the story that hits one.
  `RELAY_ACCOUNT_EMAIL_ENABLED=false` (`Config.ts`, `AccountEmails.ts`,
  `.env.example`, `deploy-relay.yml`) leaves Email Sending out of the stack,
  the one resource Workers Free does not have.
  `RelayEvents.layer` stands in for Alchemy's `CronEventSourceLive` and
  `EventSourceLive`, and `serve(fetch)` before the worker's return hosts
  `RelayObject`; upstream's `cron` and `consumeQueueMessages` calls stay as
  they are, so a new one works in every `RELAY_FRONT_MODE`; a new queue also
  needs its batch limits in `OBJECT_BATCHES`. Rules and traps:
  `docs/internals/relay-workers-free.md`.
- `infra/relay/src/Config.ts`, `infra/relay/src/deploymentConfig.ts`, `infra/relay/.env.example`, `.github/workflows/deploy-relay.yml`, `infra/relay/README.md` — `RELAY_FRONT_MODE` and the front Worker's log settings (`docs/internals/relay-workers-free.md`).
- `infra/relay/testkit/story/Boundaries.ts` — `drainFcmQueue` and `drainTunnelReleaseQueue` run their consumer through the fork's `decideBatch`, so the stories cover the decisions the front Worker applies.
- `packages/client-runtime/vite.config.ts` — `testTimeout` 15 s, as in web and desktop: the routing benchmark runs at Vitest's 5 s default on our CI runners.
- `infra/relay/src/persistence/schema.ts` — re-exports
  `../infinitusTeam/schema.ts` (#1592): `Drizzle.Schema` in `db.ts` reads
  this one path, so the team tables join it here and their migration is
  generated locally (`drizzle-kit generate … --name infinitus_team`) and
  committed.
- `infra/relay/src/agentActivity/apnsDeliveryJobs.ts`, `ApnsClient.ts`,
  `ApnsDeliveries.ts` — `ApnsNotificationPayload.threadId` is optional
  (#1375): an Infinitus account alert names no thread, so the request omits
  the key, the freshness recheck stands down and the attempt rows carry
  `null`. `FcmDeliveries.ts` — the queue job's optional `alert`
  (`FcmAlertData`): a ready-made alert with a null state, sent over the card
  the consumer computes anyway and never acknowledged as a card delivery.
  The fork's `publishedThread` fix (#1636) left with the sync that brought
  upstream's own (#15015): the no-card alert push rings for the published
  state passed to `sendForTarget`.
- `scripts/build-cli-archive.ts` — one call before the stage is copied:
  `applyWebBrandAssets(resolveWebAssetBrandForPackageVersion(version),
  "apps/server/dist/client")`, so a runtime unpacked from the archive serves
  the fork's favicons at its own origin instead of upstream's (#1196). The
  same repo-relative target and call shape `build-desktop-artifact.ts` uses —
  `applyWebBrandAssets` joins its target against the repo root, so the
  archive's temp stage is not a target it can take, and branding the build
  output in place is the only shape that reuses the function as written.
- `apps/desktop/gnome-extension/metadata.json` — the bundled extension is
  named "Infinitus SnapShots" (uuid `snap-shot@t3.codes` unchanged), matching
  the setup copy that tells the user to find it; `KdeSnapShot.ts`'s desktop
  entry `Name=` follows `PRODUCT_NAME` the same way (#601).
- `scripts/fixtures/desktop-launch/statev2.sqlite` — the launch check's seeded database, rebuilt with the fork's migration ledger (through `079`, the fork's number for the upstream schema it was cut from) because the server rejects upstream's numbering. If upstream replaces it, migrate an empty database to the fork's equivalent id and copy the rows across.
- `scripts/lib/brand-assets.ts` — the `infinitus*` entries in
  `BRAND_ASSET_PATHS`, the `infinitus` `WebAssetBrand` (favicons, apple-touch),
  and `resolveWebAssetBrandForPackageVersion` mapping every version but an
  upstream nightly (first prerelease id `nightly`) to it (#823 layer 3, #1042).
- `apps/web/public/{favicon.ico,favicon-16x16.png,favicon-32x32.png,apple-touch-icon.png}`
  — the fork's mark, checked in. `applyWebBrandAssets` brands only a BUILD's
  output (`build-desktop-artifact.ts`, `build-cli-archive.ts` → `dist/client`),
  so anything serving `public/` directly — a dev server, the hosted web app —
  served upstream's T3 blueprint tile, favicon and boot-shell splash logo
  (`index.html`'s `#boot-shell-logo` is `/apple-touch-icon.png`), against the
  #823 layer 1 rule that the upstream name and mark never reach a screen. The
  text beside them was already fine: `vite.config.ts`'s `productNamePlugin`
  rewrites index.html wholesale, so `alt` and `aria-label` follow
  `PRODUCT_NAME`. These four files therefore diverge from
  `DEVELOPMENT_PUBLIC_ICON_OVERRIDES` on purpose: `vp run icons:export` would
  put the dev blueprint back, and `icons:check` lists them as stale — it is not
  in any CI workflow and already reports 21 other pre-existing drifts on main,
  so a fork sync leaves it alone rather than "fixing" it. The build-time brand
  pass still runs and is now idempotent for `infinitus` versions.
- `apps/desktop/scripts/electron-launcher.mjs` — `APP_PROTOCOL_SCHEMES`
  mirrors the shared constants (a node script cannot import the workspace's
  TypeScript); the dev-only bundle id stays `com.t3tools.*`. The dev bundle
  and its helpers are named "Infinitus (Dev)" and the macOS usage prompts say
  Infinitus (#823 layer 1); `apps/desktop/package.json`'s `productName` is
  "Infinitus (Dev)" too (packaged builds get theirs from
  `scripts/build-desktop-artifact.ts`).
- `apps/web/src/components/settings/SettingsPanels.tsx` (+ `.logic.ts`) —
  `resolveDesktopUpdateTrackRow`: a fork build's select offers Release
  (`infinitus`) and Nightly (`infinitus-nightly`, #1042) instead of upstream's
  Stable / Nightly, which would hand it the real T3 Code with no way back;
  the row's `options` drive the select. Upstream's fleet track switch (npm's
  Stable / Nightly, every connected machine) runs only when the desktop
  reports `latest` or `nightly` (`onUpstreamTrack`); on the fork's tracks
  `handleUpdateChannelChange` switches this app alone. A managed policy
  without nightly disables both nightly tracks (`isNightlyTrack`). The Maintenance panel also mounts
  `DesktopKeepAwakeSettings` after the background-activity row (#1075), the
  Threads panel `InfinitusResumeOnLimitSetting` after the auto-resume row
  (#648), and the restore / dirty-label lists carry `desktopKeepAwake`.
  Upstream's server-side `keepAwakeWhileAgentsWork` row (#34128) sits in the
  same panel beside it; the two toggles are independent.
- Worktree limit (#269 H, re-ported onto orchestrator v2 under #1627):
  `packages/contracts/src/settings.ts` carries `worktreeMaxCount` (default
  25, 0 lifts it) on `ServerSettings` and its patch;
  `apps/server/src/orchestration-v2/ProjectionStore.ts` answers
  `getWorktreeHolders` in the SQL store;
  `ThreadLaunchService.ts` takes the fork's `WorktreeCapGate`, reserves a
  slot before `thread.create` for a `worktree` strategy and hands the
  release to the preparation (`PreparationInput.releaseWorktreeSlot`);
  `runtimeLayer.ts` provides the gate; `ws.ts`'s `launchThread` and
  `mcp/toolkits/project/handlers.ts` surface the refusal through
  `worktreeCapRefusalMessage` where every other launch failure stays
  generic; `ThreadLaunchService.test.ts`'s harness provides the gate;
  `apps/web/src/components/settings/WorktreesSettings.tsx` mounts
  `infinitus/WorktreeLimitSetting.tsx` after "Start from remote" and
  `SettingsPanels.tsx`'s restore / dirty lists carry the key.
- `apps/server/src/binCli.ts` — the CLI's root command is `infinitus`, not
  `t3` (the archive's binary, `docs/user/install.md`); `cli/pair.test.ts` and
  `cli/app.test.ts` assert that command path.
- `packages/effect-codex-app-server/src/replay.ts` — `normalizeReplayFrame`
  ignores the initialize frame's `clientInfo.name` and `title` next to
  upstream's `version`: the Codex replay fixtures were recorded under
  upstream's product name and the client sends `PRODUCT_NAME`.
- `apps/web/src/components/chat/ChatComposer.tsx` — one-line registrations
  of `InfinitusComposerExtras.tsx` (#1565), each additive at an upstream
  anchor: `useInfinitusComposerExtras(...)` before `useComposerMenuItems(...)`,
  `...infinitus.slashItems(composerTrigger.query)` appended to its items on a
  slash trigger (`composerMenuItems`), the `prompt-snippet` select branch
  (`promptSnippetEdit` feeds `applyPromptReplacement`, #270 G),
  `<InfinitusComposerBadges>` after `<ComposerStashBadge>`,
  `<InfinitusComposerMenus layer={ComposerCommandMenuLayer}>` after the stash
  menu (#433, #270 G), `<InfinitusImageMarkup>` handed to
  `ComposerAttachmentMediaRow` as `renderImageExtras`
  (`ComposerAttachmentStrip.tsx` draws it after the image tile's remove
  button, #875), and `threadUsage` passed to `ComposerFooterPrimaryActions`
  (`ComposerFooterControls.tsx` draws `ComposerThreadUsage` before the
  context-window meter, #834).
- Upstream tests carrying the renderer origin or the userData directory
  (`DesktopAppIdentity`, `DesktopClerk`, `ElectronProtocol`, `DesktopWindow`,
  `DesktopLinuxUrlHandler`, `DesktopPreReadyPlatform`,
  `build-desktop-artifact.test.ts`, and the web fixtures that stub a desktop
  origin) use the fork's scheme.
  The `threadUsage` prop (#834) rides `ChatComposerProps` down to
  `ComposerFooterPrimaryActions`, which mounts `<ComposerThreadUsage>`
  before the context meter.
- `apps/server/src/usage/UsageService.test.ts` — the fixture home is the
  temp directory's real path: the service canonicalises transcript roots,
  and macOS keeps its temp directory behind a symlink (`/var` → `/private/var`),
  so two upstream tests failed on a Mac. The fork's own cases are
  `UsageService.infinitus.test.ts`.
- `knip.jsonc` — `scripts/fork-visual-pass.mjs`, `fork-visual-fixture.mjs`,
  `fork-visual-check.ts`, `fold-changelog.mjs` (+ `.d.mts`),
  `infinitus-rename.ts` and `export-infinitus-splash.ts` as scripts entries
  (run by hand and by the fork's workflows; nothing imports them).
- `packages/shared/src/codexAuthHandoff.ts` and `providerAuthReturnUrl.ts` — the ChatGPT
  sign-in handoff (upstream #14290) names the desktop URL scheme and the hosted web
  origin; here they come from `desktopIdentity.ts` (`infinitus://`, #624) and
  `connectAuth.ts`'s `DEFAULT_HOSTED_APP_URL`. Their tests build URLs from the same
  constants; `apps/desktop/src/app/DesktopClerk.test.ts` spells the scheme out.
- `apps/mobile/app.config.ts` — the `infinitus` app variant (bundle id
  `run.infinitus.mobile`, the Infinitus Apple team, the native phone's icon
  and the splash images `scripts/export-infinitus-splash.ts` renders from it;
  `appleTeamId` per variant), selected with `APP_VARIANT=infinitus`; its
  `universalLinkHost` (`infinitus.run`, #724) adds `applinks:infinitus.run`
  to the iOS associated domains and an `autoVerify` intent filter for
  `https://infinitus.run/join` (#1313) on Android, appended to upstream's own
  `android.intentFilters` array (a second `intentFilters` key would silently
  replace upstream's) (the site serves the AASA
  `applinks` for `Q783W6B4FA.run.infinitus.mobile` and `assetlinks.json`);
  `extra.productVersion` is the root `VERSION` (#823 layer 3), which
  `SettingsAboutRouteScreen` shows in place of the store version.
- `apps/mobile/eas.json` — the `infinitus` build profile, the only one that
  selects that variant (`APP_VARIANT=infinitus`): `distribution: internal`
  (this app is not shipped to the App Store) and its own `channel`, so a fork
  build never takes an upstream channel's updates. No `environment` key:
  upstream's `preview` / `production` profiles name EAS server-side
  environments holding upstream's secrets, and the fork has none. The repo's
  `owner` and EAS `projectId` in `app.config.ts` are still upstream's, so a
  build needs an account with access to that project, or `eas init` under one
  of ours.
- `apps/mobile/plugins/withWidgetLogoAsset.cjs` (+ its test) — the mark the
  lock-screen card draws in its header comes from the variant
  (`SOURCE_BY_VARIANT`, #941): the `infinitus` build gets
  `assets/widget/InfinitusMark.svg`, every upstream variant keeps
  `T3Mark.svg` — they build the real T3 Code side by side. Only the artwork
  copied in changes; the catalog entry keeps the `T3Mark` name
  `AgentActivity.tsx` asks for, and the Infinitus mark's viewBox is padded to
  the 3:2 the widget's `renderLogo` frames it at, so the glyph is not
  stretched and upstream's widget file needs no edit. The plugin's ordering
  rule (listed BEFORE `expo-widgets`) is unchanged and still load-bearing.
- `apps/mobile/src/Stack.tsx` — `...infinitusSettingsScreens(SETTINGS_PAGE_OPTIONS)`
  spread into upstream's root `SETTINGS_SCREENS` (each Settings page is a root
  route since upstream #24524) and `...infinitusNewTaskScreens(GLASS_HEADER_OPTIONS)`
  into the root stack beside upstream's `NewTaskProject` (upstream flattened
  the new-task sheet, #23467; both `features/infinitus/stackScreens.ts`:
  Settings › Accounts, Settings › Team #1313, the share-to-thread route), one
  `discardDismissedShare(transition, discardShare)` call in `RootStackLayout`'s
  share effect, whose `isShareSheetPresented` reads `isShareFlowRoute`
  (`features/sharing/share-to-thread.ts`), and `PRODUCT_NAME` / `CONNECT_NAME` in two titles.
- `apps/mobile/src/features/settings/components/settings-page-targets.ts` —
  `SettingsAccounts` and `SettingsTeam` in the settings page list.
- `apps/mobile/src/features/settings/SettingsRouteScreen.tsx` — the rows of
  `SettingsInfinitusRows.tsx`, spread over upstream's sections (no
  "Infinitus" section: the whole app is Infinitus): Accounts, Team and the
  reset alarms toggle at the end of Connections in both the local and the
  configured screen (`useInfinitusFleetRows()` row data, and
  `InfinitusAlarmsRow` in the Connections section's `footer` slot, the one
  edit to upstream's section shape: a switch is not row data). The Account
  row says the product name (About is upstream's bare "About"); `SettingsAboutRouteScreen.tsx` and
  `SettingsNotificationsRouteScreen.tsx` (upstream's split of this screen)
  carry the product-name strings and the product version; About drops
  upstream's rating row, which opens upstream's own store page.
- `apps/mobile/src/features/settings/lib/legal-document-url.ts` and its
  test — the marketing-site base is `infinitus.run`, not `t3.codes`:
  Settings › App › Legal is the one client surface that shows a legal
  document, and upstream's bind T3 Tools, Inc. and describe services this
  fork does not run. Everything else (the four document URLs, the WebView
  allowlist) derives from that one constant. The test pins the old host as
  rejected, which is the regression. The documents themselves are the
  fork's, under `apps/mac/site/public/` — deployed by hand with
  `npx wrangler deploy`, never by CI.
- `.github/SECURITY.md` — reports go to this fork's maintainer (GitHub
  private vulnerability reporting, or the maintainer's email) and the
  policy link is `infinitus.run/security-policy`; upstream's routes them
  to `security@ping.gg`, who do not maintain this fork.
- `third-party-licenses.config.json`, `apps/web/src/components/settings/OpenSourceLicenses.tsx`,
  `apps/mobile/src/features/settings/SettingsOpenSourceLicensesRouteScreen.tsx` — the fork ships
  upstream's MIT-licensed source, whose license requires the notice travel with "substantial
  portions" of it. A `customNotices` entry named "T3 Code" carries upstream's copyright line and
  MIT text into the generated manifest, and both licenses screens lead with a "Built on T3 Code"
  section (hidden while searching) crediting the fork's origin — the generated entry alone sorts
  to position ~703 of 771, among the npm packages.
- `apps/mobile/src/components/BrandMark.tsx` and
  `apps/mobile/src/lib/mobileBranding.ts` — the brand lockup's icon is
  chosen through `resolveMobileBrandMarkVariant`, which maps the fork's
  `infinitus` variant to `apps/mobile/assets/infinitus/infinitus-web-apple-touch-180.png` (the same artwork; upstream moved its loading icons to 180 px in v0.1.16).
  Upstream's chain knows only `development` / `preview` / `prod`, so the
  fork's build fell through to upstream's T3 mark and drew the T3 logo
  beside the Infinitus wordmark on every loading screen. Any new
  variant-keyed asset needs an `infinitus` branch for the same reason.
  `resolveMobileStageLabel` keeps "Alpha" where upstream's stable stage
  became "Beta" (#20032), matching the desktop's label for the alpha line.
- `apps/mobile/src/App.tsx` — `...INFINITUS_LINK_PREFIXES` and `...infinitusLinkingListeners` spread into `appLinking` (`features/infinitus/appLinking.ts`: the team invite-link rewrite, #1313, #1592) and one `InfinitusAppMounts` mount for the bridges. Rules and traps: `docs/internals/phone-app-bridges.md`.
- `apps/mobile/src/persistence/mobile-preferences.ts` — the
  `infinitusAlarmsEnabled` / `infinitusPinAtCreation` (#742) keys (interface
  and sanitizer).
- `apps/mobile/src/features/agent-awareness/notificationPayload.ts` —
  `INFINITUS_ACCOUNTS_DEEP_LINK` (`/settings/accounts`) accepted whole by
  `extractAgentNotificationDeepLink` beside the thread links (#1375): an
  environment's account alert rides the relay's ordinary push and a tap
  opens Settings › Accounts. `dataFromNotificationResponse` falls back to
  the push trigger's `payload` (`pushPayloadFromRequest`), reading
  `payload.body` where the relay now nests its keys (iOS also copies that
  into `content.data`) and the top level for relays deployed before;
  `notificationPresentation.logic.ts` reads the same. Three cases in
  `notificationNavigation.test.ts`.
- `apps/mobile/modules/t3-agent-notifications/android/.../AgentNotifications.kt`
  — `contentIntent` takes `/settings/accounts` beside `/threads/…` for the
  same alert (#1375).
- `apps/mobile/src/components/ui/FilePreviewModal.tsx` (+ `FilePreviewModal.types.ts`, where the source types moved) — the optional `cachedUrl` on an environment-hosted source, and the one retry with a fresh URL when a reused one is refused (`previewUrlReuse.logic.ts`). Why: `docs/internals/12_mobile-navigation.md`.
- `packages/client-runtime/package.json` — the fork's `./state/infinitus*` subpath exports (`infinitusAccounts`, `infinitusUtilization`, `infinitusQuotaTimeline` and the rest), one entry per fork-owned model file, and `./relay/infinitusTeam` + `./relay/infinitusTeamLogic` (#1592).
- `apps/web/src/timestampFormat.ts` — `timestampLocale` exported, so the Accounts page's quota timeline (`QuotaTimeline.tsx`) writes its day labels in the same locale as every other timestamp.
- `apps/mobile/src/features/threads/ThreadFeed.tsx` — `MessageAttachmentImage`: a haptic on press, and the thumbnail's URL handed to the preview as `cachedUrl` (`previewUrlReuse.logic.ts`). The trash beside a queued reply's pencil (`confirmDeletePendingMessage.ts`, #1501); both hide on `sendingMessageId`, the prop that replaced `dispatchingMessageId` here and in `ThreadDetailScreen.tsx` / `ThreadRouteScreen.tsx`, fed by `use-thread-composer-state.ts`'s `sendingQueuedMessageId`.
- `apps/mobile/src/features/threads/NewTaskRouteScreen.tsx` (`selectExistingThread` and its row above the project list, shown only for a pending share), `apps/mobile/src/Stack.tsx` (the `NewTaskShareThread` root route at `new/share/thread`, from `infinitusNewTaskScreens` in `features/infinitus/stackScreens.ts`), `docs/user/composer.md` (the share-sheet sentence) — a native share lands in an existing thread through the fork's `features/sharing/ShareToThreadRouteScreen.tsx`. The row is in the project picker, which a share reaches from its draft's project chip; choosing a thread drops the draft and the pickers above it (`isShareFlowRoute`).
- `apps/mobile/src/features/sharing/IncomingShareProvider.tsx` (`presentPendingIncomingShare` calls `features/sharing/discardDismissedShare.ts`; its `isShareSheetPresented: isShareFlowRoute(…)`, since the draft's pickers are root routes now and reading only a top draft would discard the share as soon as the project picker opened), and its module-level `discardShare`, `useIncomingShare()` still exposing `consumeShare` for `ShareToThreadRouteScreen`), `apps/mobile/src/features/sharing/incoming-share-presentation.ts` (`shareIdToDiscard`), `docs/user/composer.md` (the closing-the-sheet sentence) — closing the new-task sheet over an unimported share discards it, files included. Upstream keeps the item durable and only remembers the dismissal in memory, so a declined share reopened the sheet on every cold launch.
- `apps/mobile/src/features/threads/NewTaskDraftScreen.tsx` (`InfinitusPinAtCreationControl`, #742), `apps/mobile/src/features/threads/ThreadComposer.tsx` (the `/` menu's project snippets, `useProjectPromptSnippets`, #270 G, which the draft renders through `ThreadScreenBinding`), `apps/mobile/src/state/threadOutboxDelivery.ts` — `pinCreatedThread` after a delivered creation (`pinAtCreation.logic` + `pinThread.logic`, through the service's `runDeliveryCommand`); `threadOutboxDelivery*.test.ts` and `composer-attachment-uploads.test.ts` mock `./preferences`. The delivery's dispatch bookkeeping moved to the fork's `queued-message-dispatch.ts` (#1501): `beginDispatchingQueuedMessage` hands back the abort signal that rides through `prepareQueuedMessageAttachments` into `prepareTurnAttachments`, and `markDispatchingQueuedMessageSending` right before each `startTurn` publishes the `sending` phase (or abandons an aborted attempt). Upstream's retry marker (`retryingQueuedMessageIdsAtom`) is cleared by the delivery's `startDispatchAttempt` wrapper around it. `use-thread-outbox.ts` lost `dispatchingQueuedMessageIdAtom` to that module; `edit-pending-thread-message.ts` (+ test) guards with `reclaimQueuedMessageFromDispatch`; `thread-task-permissions.test.ts` and both delivery tests follow the atom.
- `apps/mobile/src/lib/composerImages.ts` — `pickComposerMedia` decides pass-through with the fork's `lib/image-passthrough.ts` (#1500, #1502): a still over 2 MB takes upstream's bounded-JPEG path (`renderPhotoAsJpeg`, exported for the share sheet) instead of passing through up to the 10 MB provider cap. A 7.7 MB screenshot could not finish uploading over the relay before it cut the request (2026-09-19).
- `apps/mobile/src/features/sharing/incoming-share-model.ts` (+ test), `apps/mobile/src/features/sharing/IncomingShareProvider.tsx` (`renderImageAsJpeg` in the file reader) — a shared image takes the same gate (#1502): the reader's optional `renderImageAsJpeg` renders a large still to a bounded JPEG; without it the model keeps upstream's pass-through up to the provider cap, which is what its upstream tests exercise.
- `apps/mobile/src/lib/attachmentUpload.ts` (+ test) — `uploadFileBytes` aborts and fails a transfer after `ATTACHMENT_UPLOAD_TIMEOUT_MS`: the relay cut a 7.7 MB image at two minutes, iOS's background session kept replaying it, and the one-at-a-time outbox held every queued reply behind it (2026-09-19). The session stays `background` on purpose, so an upload survives a locked phone. Offered upstream as well; drop this bullet once their copy carries it.
- `apps/mobile/src/features/home/HomeScreen.tsx` — the thread list's header:
  `InfinitusSignIns` (lapsed AWS / gcloud sign-ins of paired Macs).
- `apps/mobile/src/components/CompactBrandTitle.tsx` — the iOS header's brand
  slot shows `PRODUCT_NAME` where upstream draws the T3 glyph + "Code" (#601).
- `apps/web/src/components/Sidebar.logic.ts` and `sidebar/SidebarThreadRow.tsx` — the `held`
  / `paused` statuses (#741, #743): the resolver takes the holds stream's
  kind for the thread (from `sidebar/useInfinitusHeldSummary.ts`), above
  working and below approval and input; the row's pill reads "Held" /
  "Paused" with no icon (`TopStatusIcon` takes `null`), and
  `resolveSidebarFolderDot` calls the resolver through a lambda so `map`'s
  index never reaches its options parameter. Upstream's row resolvers
  (`resolveSidebarRowStatus`, `resolveThreadListRowStatus`) take the same
  options and pass them through. The phone's twin: `apps/mobile/src/features/threads/threadList.ts`,
  `thread-list-items.tsx` and `thread-row-emphasis.ts`, through
  `features/infinitus/useThreadHeldEntry.ts`. `makeInfinitusServerLayers`
  (`InfinitusServerLayers.ts`) provides `InfinitusSessionHoldsIdle` until the policies land.
- `apps/web/src/components/settings/settingsSearch.ts` — three spreads from
  `infinitus/settingsSearchItems.ts` (`InfinitusSettingsPath` in the
  `SettingsPath` union, `INFINITUS_SECTION_LABELS`, `INFINITUS_CATEGORY_SCOPES`
  and `INFINITUS_SETTINGS_SEARCH_ITEMS`, the last at the Infinitus pages'
  place in result order), `INFINITUS_NAV_PATHS` as one heading-less group in
  `ALL_SETTINGS_NAV_GROUPS` before Maintenance, the `infinitusOnly` search flag with the
  `hasInfinitusEnvironment` availability it reads, `isSettingsSectionActive`
  so a nested page's nav item is the only one lit, `CONNECT_NAME` as the
  Connect section's title, search terms naming `infinitus.json` and the
  fork's providers, and `SETTINGS_SEARCH_ITEMS` exported for
  `infinitus/searchTermsCatalog.guard.test.ts` (upstream keeps it private).
- `apps/web/src/lib/infinitusNotifications.logic.ts`, `apps/web/src/components/desktop/DesktopBadgeCoordinator.tsx`, `apps/web/src/components/desktop/NotificationModeMigration.tsx`, `apps/web/src/components/settings/DesktopBadgeSettings.tsx`, `apps/desktop/src/electron/ElectronNotification.ts`, `apps/desktop/src/ipc/methods/notifications.ts` — what the fork layers on upstream's thread notifications (#11481, ruling #1032): held / limited banners, `quietForViewer`, the queue rule, the Dock badge, the one-time mode migration. Rules and traps: `docs/internals/notifications.md`.
- `apps/web/src/components/settings/SettingsSidebarNav.tsx` — one import from
  `infinitus/settingsNav.ts`, `...INFINITUS_SECTION_ICONS` spread into the icon
  map, `useInfinitusNavGroups(settingsNavGroups(…))` feeding the groups loop,
  and the `isSettingsSectionActive(activePath, to)` call (#1565).
- `apps/web/src/components/settings/useAvailableSettingsSearchItems.ts` —
  fills `hasInfinitusEnvironment` from the environments' capabilities.
- `apps/web/src/components/settings/settingsSearch.test.ts` — the availability
  records it builds gained that field.
- `apps/web/src/routes/_chat.settings.{menu-bar,animations,priority,team,notifications,engines,engines_.activity}.tsx`
  and `_chat.settings.infinitus.$.tsx` (new files in upstream's routes
  directory, named under `_chat.settings` so they render inside upstream's
  Settings modal — sidebar, breadcrumb, close button, scope provider — since
  upstream moved Settings there (#24847); a plain `settings.*.tsx` name
  parents on the root and draws a bare page. The pages are top-level since
  2026-09-18 — no "Infinitus" section, the whole app is Infinitus — and the
  splat redirects the old `/settings/infinitus[/…]` paths older menu bar apps
  and bookmarks still send, `settingsInfinitusRedirect.logic.ts`; Animations
  is an `InfinitusPrefsPanel` page over the catalog's `animations` section,
  #747 step 1, the Menu bar page keeps `display` + `themes` + `about`, and a
  section the build lacks renders "no … settings yet"; Engines re-provides
  the settings scope as the machine it manages, so a project scope retained
  from another page never makes its rows environment-wide) and
  `apps/web/src/routeTree.gen.ts` — regenerated with
  `@tanstack/router-generator`, never edited by hand.
- `apps/web/src/components/settings/SettingsScopeSentence.tsx` —
  `...INFINITUS_DEVICE_ONLY_PATHS` (from `infinitus/settingsNav.ts`) spread
  into `SETTINGS_DEVICE_ONLY_PATHS`: the fork's pages each drive one
  Infinitus app, so they hide the scope picker and skip the scope boundary.
- `apps/web/src/components/files/AttachmentFilePreview.browser.test.tsx` — the
  `#1711` quarantines for hosted runners, and a 10 s wait for the Office size
  error, which hosted runners draw after the default 1 s.
- `packages/client-runtime/src/state/threadRequests.test.ts` — the split test
  runs on a quarter megabyte: a megabyte outran the 5 s ceiling on hosted runners.
- `apps/server/src/provider/agentContextBudget.json` — the fork's measured
  agent context (product names, fork MCP tools and instructions); re-measure
  with `AgentContextBudget.test.ts` on every sync. The test's Claude case
  passes the fork's MCP server key `infinitus`: since v0.1.14 the adapter
  appends the orchestration instructions only for its own key, so upstream's
  `t3-code` fixture measures an append without them.
- `apps/web/src/routes/_chat.settings.devices.tsx` — upstream's Devices page
  (#25651) owns `/settings/devices`, so the fork's Devices pane (pairing
  requests, the catalog's `devices` prefs, crash reports) renders under it
  when the environment has the `infinitus` capability, passed as children of
  `DevicesSettingsPanel` and drawn container-less (`contained={false}`) so
  the page keeps one scroller and one search-target provider.
- `apps/web/src/components/settings/IntegrationsSettings.tsx` —
  `DevicesSettingsPanel` takes `children`, drawn after upstream's devices
  settings inside its `SettingsPageContainer`.
- `apps/web/src/routeTree.gen.ts` — regenerated (with the installed
  `@tanstack/router-generator`, never hand-edited) whenever a fork route is
  added; the upstream sync re-generates it.
- `apps/web/src/components/settings/settingsSearch.ts` —
  `isSettingsSectionActive` counts a prefix match only for the deepest nav
  item above the path, so Engines' Activity sub screen
  (`/settings/engines/activity`) lights Engines alone.
- `apps/web/src/components/sidebar/SidebarChrome.tsx` — one
  `InfinitusSidebarUtilityItems` mount between Pull Requests and Usage (the
  menu wraps, `flex-wrap`), the header's brand mark as plain `PRODUCT_NAME`,
  and the backdrop read through `useSidebarStageBackdropVariant` so the
  theme's scene applies.
- `apps/web/src/components/AppSidebarLayout.tsx` — one
  `useHistoryNavigation(pathname)` call (`hooks/useHistoryNavigation.ts`: the
  mouse's back and forward buttons and the macOS page-swipe gesture, #840,
  #1250).
- `packages/contracts/src/keybindings.ts` — `accounts.open` in
  `STATIC_KEYBINDING_COMMANDS`.
- `apps/web/src/components/CommandPalette.tsx` — the "Open accounts" action and
  the `registerCommands` entry that turns `accounts.open` into a navigation, both
  behind the `infinitus` capability; "Open activity" and "Open utilization"
  (#747) behind the same gate, "Open stats" (#659) ungated.
- `scripts/build-cli-archive.ts`, `scripts/smoke-cli-archive.ts`, `scripts/build-desktop-artifact.ts`, `packages/shared/src/cliRelease.ts`, `apps/server/src/cloud/pinnedRuntime.ts`, `packages/ssh/src/tunnel.ts`, `apps/desktop/src/wsl/DesktopWslEnvironment.ts`, `apps/server/src/cli/*.ts`, `apps/server/src/cloud/{bootService,selfUpdate}.ts`, `infinitus-release.yml`'s `publish` job — the server binary and its archive are named `infinitus` (#1368 D); re-applied on every sync with their fixtures (`apps/server/src/cloud/selfUpdate.test.ts` among them: the archive and binary names). Rules and traps: `docs/internals/infinitus-rename.md`.
- `scripts/install.sh`, `scripts/install.ps1` (+ `scripts/sync-install-script.ts` and the served copy `apps/mac/site/public/install.sh`) — this repository, `~/.infinitus`, Linux only, release train only (#1192). Rules and traps: `docs/internals/release-and-updates.md`.
- `README.md` — the fork notice at the top, and the Installation section
  below the rule: this product's releases (the DMG, the Linux server archives,
  what is not published yet) in place of upstream's npm, winget, brew and AUR
  paths (#1192). `docs/user/install.md` (the install sections) and
  `docs/user/background-service.md` (whole) say the same, as does `cli.md`'s
  install line (its command names are still upstream's `t3`); `updating.md`,
  `remote-access.md`, `install.md`'s mobile section
  (installed from a build, no store) and `docs/operations/03_release.md` (a fork
  note at the top pointing at `infinitus-release.yml` and
  `apps/mac/docs/RELEASING.md`; upstream's text below it is untouched) follow (#1207).
- `docs/user/mobile-notifications.md` — the "Alerts from an Infinitus Mac"
  section appended at the end (#1178, rewritten for #1375): a Mac's account
  alerts ride Infinitus Connect's Device Notifications and open Settings ›
  Accounts; the Devices page names the Mac and pairs a phone. Upstream's
  text above it says Infinitus Connect (#1368) and is otherwise untouched.
- **The project file is `infinitus.json`** (#823 layer 1): `packages/contracts/src/t3ProjectFile.ts` (`T3_PROJECT_FILE_NAME`, `LEGACY_T3_PROJECT_FILE_NAME`, `T3_PROJECT_FILE_NAMES`, `T3_PROJECT_FILE_SCHEMA_URL`), the read sites (`T3ProjectFileLoader.ts`, `GitVcsDriverCore.ts`'s submodule read, `workspace/TaskFolders.ts`'s layout commands and `workspace/WorkspaceFolders.ts`'s `ignoreRepositories` (one case in each test file writes `infinitus.json`), `useT3ProjectFileScripts.ts`, `SettingsScopeContext.tsx`, `t3ProjectFileDefaults.ts`, `use-new-task-project-defaults.ts` through the fork's `features/infinitus/useProjectFileRead.ts`), the copy, `scripts/build-project-file-schema.ts` → `apps/mac/site/public/schema/infinitus.json`, the repository's own `infinitus.json`. Rules and traps: `docs/internals/project-file.md`.
- `.github/workflows/ci.yml` — `runs-on` swapped from Blacksmith runners to
  GitHub-hosted ones, timeouts widened, `workflow_dispatch:` added so the
  upstream-sync workflow can start CI on its branch, and the Lint job
  runs `scripts/infinitus-rename.ts --check` after `vp check`. The Mac
  jobs sit after upstream's `Check` aggregator and are not in its `needs`:
  they are path-filtered and required by the ruleset on their own. The sync workflow
  re-applies the runner swap after every merge (ubuntu-2404 → ubuntu-24.04,
  macos-26 and macos-27 → macos-latest, windows-2025 stays), and once
  `scripts/infinitus-rename.ts --check` passes on `main` it renames
  upstream's tip on its own branch before merging (#1368 C,
  `docs/internals/infinitus-rename.md`). It pushes with the
  `UPSTREAM_SYNC_TOKEN` secret when present (a fine-grained PAT: contents,
  workflows, pull requests — write), since the default token cannot push a
  branch that touches `.github/workflows` (#658); without it such a sync
  is done by hand.
- Upstream's deploy and publish workflows — disabled in the repository's Actions settings, never deleted; `deploy-relay.yml` is the one enabled (#1322). Rules and traps: `docs/internals/release-and-updates.md`.
- `infra/relay/migrations/postgres/20261005232034_managed_endpoint_tunnel_released_at/snapshot.json` — its `prevIds` also names the fork's Team snapshot, so the chain has one head that includes the Team tables. Procedure: `docs/internals/release-and-updates.md`.
- `apps/server/src/vcs/GitVcsDriverCore.test.ts` — the "keeps complete stats for files beyond the combined patch limit" fixture rewrites `a-large.txt` to a different byte length (#1517): upstream's same-size rewrite in the same second as its commit intermittently read as unchanged through the index stat cache and dropped the file from the working-tree stats on CI.
- `apps/server/src/cli/invocation.test.ts` — the "manual server installation ownership" prefix fixtures realpath their temp root (#1661): the resolver reports the realpath'd prefix, which on macOS is `/private/var/…`, not `/var/…`.
- `apps/server/src/orchestration-v2/RunExecutionService.ts` — the run's event filter takes a `turn.terminal` for another turn of its own provider thread and run ordinal as the root's while the root turn is open, and the ingest loop logs the mismatch (#1514, `ProviderEventRouteIdentity.runOrdinal`), except a turn of an earlier attempt (`supersededProviderTurnIds`, passed by `ProviderTurnStartService.ts`), whose late terminal shares the ordinal; the "auxiliary or stale provider terminals" test models those as a child provider thread's and another ordinal's.
- `apps/server/src/orchestration-v2/ProviderSessionManager.ts` — `markIdle` also clears the provider thread's busy turns of earlier run ordinals, so a stopped run's turn no longer holds the idle release (#1514).
- `packages/contracts/src/orchestrationV2.ts` — turn usage (#834, #1627): `OrchestrationV2ProviderTurn`'s optional `turnCostUsd`, `turnModels` and `toolCalls`; `OrchestrationV2AppThread.usageBaseline` and the same field on the `thread.metadata.update` command (`ThreadUsageRollup`, `threadUsage.ts`). `docs/internals/turn-usage.md`.
- `apps/server/src/orchestration-v2/Orchestrator.ts` — `thread.metadata.update` copies `usageBaseline` onto the thread when the command carries it (#834).
- `apps/server/src/orchestration-v2/ProviderEventIngestor.ts` — `withProviderTurnToolCalls`: a terminal `provider_turn.updated` without `toolCalls` gets the count of the turn's distinct tool items (`providerTurnToolCalls.ts`, #834, #927); a failed read logs and keeps the turn.
- `apps/server/src/orchestration-v2/Adapters/ClaudeAdapter.ts` — `lastResultTotals` on the live query context and, in `finalizeActiveTurn`, `claudeTurnUsageDelta` spreading `turnCostUsd` / `turnModels` onto the provider turn (#834); its case stays in `ClaudeAdapterV2.test.ts`, whose wake harness is too large to copy into a sibling.
- `apps/server/src/provider/ClaudeTurnTokenUsage.ts` — `claudeCacheTtlSeconds` and the `cacheTtlSeconds` it adds to the normalized usage (#1557).
- `apps/web/src/components/ChatView.tsx` — `threadUsage`, folded from `serverProjection` with `threadUsageFromProjection`, handed to `ChatComposer` (#834); `packages/shared/src/threadUsage.ts`'s `threadUsageFromProjection` takes only `thread.id`/`usageBaseline` so the quiet `ThreadStructure` fits.
- `apps/mobile/src/features/threads/ThreadSettingsSheet.tsx` — the optional `threadId` on the settings session, and `<InfinitusThreadUsageRows>` under the options card when it is set (#834); `ExistingThreadSettingsRouteScreen` in the same file sets it from the selected thread.
- `apps/mobile/src/state/use-thread-detail.ts` — `useThreadProjection` is exported for `InfinitusThreadUsageRows` (#834).
- Turn-start gate and steer at the tool boundary (#1627, the queue lane; rules:
  `docs/internals/turn-start-gate.md`):
  `apps/server/src/orchestration-v2/ProviderTurnStartService.ts` requires
  `TurnStartGate` and hands every `start` to it; `runtimeLayer.ts` leaves the
  gate a requirement of `layerProduction` (`layer`, for tests, gets the
  passthrough) and `server.ts` provides `TurnStartGatePassthrough` on
  `layerOrchestrationV2Runtime` — the line a holding gate replaces;
  `InfinitusToolBoundarySteerLive` is a `reactors` entry of the fork's own
  `InfinitusServerLayers.ts` (#1680);
  `ProviderTurnStartService.testkit.ts` and `ProviderTurnStartService.test.ts`
  provide the passthrough. `Orchestrator.ts` (`message.dispatch`): a
  `deliveryIntent: "steer"` that resolves to `steer_active` and is not a
  mailbox delivery becomes `queue_after_active` with `sendAt: "tool_boundary"`
  on the queued run; a targeted `steer_active`, `auto` and a caller whose
  `DispatchModeLimit` forbids parking a steer (`limitForbidsParkedSteer`:
  promotion runs without the caller's limit) stay upstream's, so a limited
  caller meets upstream's refusal of a turn started above its limit. The
  block runs after upstream's steer-when-ready step, so a steer into a run not
  yet in a turn (preparing, starting) waits for the turn and goes in as upstream's.
  `packages/contracts/src/orchestrationV2.ts` — `OrchestrationV2Run.sendAt`
  (optional, additive). Clients: `apps/web/src/components/chat/QueuedRunsControl.tsx`
  (the "at next step" tag), `ComposerPrimaryActions.tsx` (the running-turn
  send label), `apps/web/src/components/ChatView.logic.ts`'s `planComposerTurn` (+ test)
  and `chat/useComposerSend.ts` (a steer while running is drawn as a queued row), `apps/web/src/components/settings/SettingsPanels.tsx`
  and `apps/mobile/src/features/settings/SettingsFollowUpRouteScreen.tsx`
  (the follow-up copy), `apps/mobile/src/features/threads/ThreadQueueControl.tsx`
  (the "Next step" tag); `docs/user/composer.md` says a steer lands at the
  next step.
- `apps/server/src/preview/ServerBrowser.ts` (+ test) — the desktop `attached` handler also hands a tab that started headless (no panel showed it within `DESKTOP_ATTACH_TIMEOUT`) to the desktop's page once it mounts, so the agent drives the page the person sees, with their sign-ins; `dropTab`'s `handOff` sends streaming viewers `reconnect`. Port of upstream's closed #17336 for its open #16901. Upstream's #22877 took the other road (it marks a headless tab headless so the desktop streams it); ours drops its `markHeadless` call and its test, so the handoff still happens: the sign-in is the point. A test that finds its tab as the one not marked headless finds the fixture's server-only tab here instead, so it looks the tab up by id.
- `apps/web/package.json` — `react-test-renderer` and `@types/react-test-renderer` as devDependencies: upstream moved every React test into a real browser and dropped them (#20944), while the fork's component tests (`AccountsPage`, `StatsPage`, `ComposerCapturesMenu`, `InfinitusEventToasts`, `settings/infinitus/*`) still render with them.
- `packages/source-control-forgejo/src/server/ForgejoSourceControlProvider.test.ts` — "reads Forgejo jobs that did not run as finished checks" (#16668) mocks `branches/main` as `{}`: upstream wrote it before its checks read began fetching the base branch's protection, so on upstream's own `main` the mock answers that read with `[]` and the test fails. Take upstream's version once it fixes the test.
- `oxlint-plugin-t3code/rules/no-low-value-comments.ts` — `CHECK_BARE_ISSUE_REFS = false`: upstream's rule (#21514) rejects a bare `#123` in a comment as history git already keeps, but the fork's comments cite this repository's issues as the design record (INFINITUS.md), so that one check is off and the rule's others stand.
- `apps/desktop/src/window/DesktopFrontendPages.ts` — the footer's liability line drops upstream's company name and links `https://infinitus.run/terms-of-service#liability`.
- `packages/shared/src/keybindings.test.ts` — the override-compaction case asserts the fork's merge rule: a saved shortcut matching one default keeps the command's other defaults, so extraction falls back to the full list.
- `apps/desktop/src/app/DesktopClerk.ts` — the second-instance message decodes its stage with `DesktopAppStageLabelSchema`: upstream lists only its own stages, so opening a release build (stage `Alpha`) over a running nightly never offered the switch.
- `apps/desktop/src/wsl/wslCliCommand.ts` and `backend/DesktopBackendConfiguration.ts` — the runtime inside a WSL distro is `infinitus`, the name the CLI archive gives it. `apps/server/src/serviceLauncher.ts` and `cloud/serviceLauncherClient.ts` match the same name.
- `apps/desktop/src/window/DesktopApplicationMenu.ts` — the download item opens this repository's releases page (`CLI_RELEASES_PAGE_URL`).
- `apps/server/src/persistence/databaseMigrationHead.ts` and `Migrations.ts` — the lazy loader refuses a database whose recorded history (id 65 and up) does not match the list, so a renumbered id must never change once released.
- `apps/mobile/src/components/ui/WelcomeIntro.tsx` — the Infinitus build draws `assets/welcome-motion/infinitus-mark.png` (and `light/`) where upstream draws its own mark.
- `apps/server/src/orchestration-v2/Adapters/AntigravityAdapter.ts` — `eagerMcpServers` names `infinitus`, the MCP server's name here.
- `apps/server/src/orchestration-v2/ThreadLaunchService.test.ts` — the worktree-cap case provides its own git layer to `layerTaskFoldersWithGit`, which stopped bundling one.
- `apps/server/stories/SteeringAndStop.story.ts` — the queued-turn fairness story steers without a delivery intent: one that names `steer` waits for the next tool boundary here (#1318).
- `apps/server/src/policy/fixtures/current.json` — carries the fork's manageable settings (`infinitusResumeOnLimit`, `projectPromptSnippets`, `worktreeMaxCount`), which the managed-policy test requires of every setting.
- `apps/server/src/**/*.raw.{html,js,cjs}` (sign-in, passkey, start-up and device pages) — upstream keeps these as text imported at build time, where `${PRODUCT_NAME}` is not evaluated, so the product name is written out; `scripts/connect-name.guard.test.ts` reads them too.
- `packages/ssh/src/tunnel.ts`, `scripts/install.sh`, `scripts/install.ps1`, `scripts/build-cli-archive.ts`, `apps/server/src/cloud/servicePreflight.ts` — the program inside a runtime directory is `infinitus`, not `t3`. The rename script leaves a bare `t3` alone, so look for it in each sync's new lines.
- `packages/shared/src/managedPolicyFile.ts` — the saved remote policy lives under `DEFAULT_HOME_DIR_NAME`, never upstream's home.
- `packages/shared/src/wrappedReport.ts` — `RANKED` is off: upstream's Wrapped places a person among upstream's users, which would be false under the Infinitus name. The mark and name on its start page and share card are the fork's (`packages/client-runtime/src/state/wrapped.ts`, `apps/web/src/components/wrapped/{infinitusMark,scene,shareCard}.ts`, `WrappedPage.tsx`). The phone draws the story from `wrappedWebBundle.generated.json`: run `node scripts/generate-mobile-wrapped.ts` after the catalogs in each sync.
