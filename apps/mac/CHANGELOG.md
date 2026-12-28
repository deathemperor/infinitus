# Changelog

Product notes: concise, what you get and why it matters — no commit
links, no internals or workflow detail; one feature note is one line,
a single short sentence (user 2026-09-04). The release workflow
publishes the matching section as the GitHub release body. A PR adds its
line as a fragment in `changelog.d/` (see its README), never here: the
release cut folds the fragments and `## Unreleased` into the new section.

## Unreleased


## 0.5.0-alpha.55

### Desktop
- Brings in upstream T3 Code v0.1.18.
- GitHub Copilot is a built-in provider: sign in from Infinitus, then fork, rewind and see its plan limits.
- Claude Opus 5.6 and Sonnet 5.6 are in the model picker.
- File links in chat open in a dialog you can edit in, instead of covering your panels; "Open file links in" in Settings changes it back.
- Right-click a file and choose Copy file to paste it into Finder or Slack.
- `/secret` hands an agent a masked value or a 1Password reference without putting it in the chat.
- `/wrapped` shows your 2026 in agents, with a card to share.
- The first start after this update upgrades the thread database, which can take a few minutes on a large one.

### Phone
- Pin, snooze or settle a whole thread group at once.
- Add, set up and remove providers and MCP servers from Settings.
- `/wrapped` and `/secret` work here too.

## 0.5.0-alpha.54

### Desktop
- Brings in upstream T3 Code v0.1.17.
- Record voice notes in the composer for models that can hear them, and fork a thread with `/fork`.
- Pages opened by terminal commands open in the thread's Browser, on remote machines too.
- Choose the GitHub account by owner or repository, and secure several pasted API keys together before sending.
- Broadcast mode (beta) hides the emails, IP addresses, keys, passwords and amounts it detects while you share your screen; other details can still show.
- The first start after this update upgrades the thread database, which can take a few minutes on a large one.

### Phone
- Organize threads in collapsible groups, choose the swipe actions, and snooze or settle from the thread title.
- Notifications can skip finished turns and arrive only when a thread needs you.

## 0.5.0-alpha.53

### Desktop
- Brings in upstream T3 Code v0.1.15 and v0.1.16.
- Group related threads across projects and machines and pin groups in the sidebar (beta), or pop a thread into its own window with files, diffs and a terminal (beta).
- A Subagents panel shows each subagent and opens its conversation, and the terminal can search its text.
- Quote lines from the Files viewer straight into a message, and attach files up to 2 GiB to local or Tailscale-reached servers.
- Dictation needs fewer setup steps and records past five minutes.

### Phone
- Sign in to Infinitus Connect from the add-connection screen, and filter issues by project.

## 0.5.0-alpha.52

### Mac
- Antigravity accounts show in the menu bar and on the Accounts page with their 5-hour and weekly limits, and you can switch between them.

## 0.5.0-alpha.51

### Mac
- With swapd 0.3.5 bundled, an account whose Claude subscription lapsed shows as having no subscription, instead of sitting throttled behind days-old usage windows and its old plan label.

### Desktop
- Brings in upstream T3 Code v0.1.14.
- Usage now asks before reading each agent's usage history and sign-in, so Usage, Stats and per-account costs stay empty until you allow it.
- Snooze a thread indefinitely, draw on image attachments before sending, and save files from chat and the Files panel.
- MCP servers and skills can be set per thread, and agents can add a project's MCP server without writing keys to settings.
- A machine short on memory or disk, or overloaded, now warns you and tells its agents.
- Jira Cloud as an issue tracker, GitLab CI job retries and Forgejo auto-merge.
- An update that failed to apply is no longer downloaded again by itself.

### Phone
- Choose the text and code fonts, hide viewed files in pull requests, and share a turn's final reply.

## 0.5.0-alpha.50

### Desktop
- Brings in upstream T3 Code v0.1.12 and v0.1.13.
- Workflows: durable, scheduled agent runs you define in files, with pools that cap how many run at once.
- A project can cover several repositories, and issues can come from several Linear teams or accounts.
- Linked environments: read another machine's threads from this one, and connect to it from a read-only thread.
- The environments page is a map of your machines, and sidebar thread rows show their environment.
- Dictate on this Mac with Apple Speech.
- Sign in to an agent's MCP server straight from its warning.
- Copy file previews, chat tables as HTML and paths from the file sidebar; duplicate and reload browser tabs from their menu.
- Stop devices one by one or all at once from the Device panel.
- Agents with a limited mode can no longer steer into a turn that has more access than they do.

### Phone
- Workflows, side chats, subagents and previews come to the phone, and Android's terminal gets a close button.

## 0.5.0-alpha.49

### Mac
- An account row's menu now has Remove…, which asks first and works on other machines' accounts too.
- A provider an engine stops reporting, such as 9Router after its last Claude connection is deleted, now leaves Accounts instead of lingering stale across restarts.

### Desktop
- Settings › Engines, Menu bar, Team, Priority, Animations and Notifications open inside the Settings window again, with its sidebar and close button, so the per-engine on/off switches are back where you expect them.
- Remove is no longer offered on the account in use, which the engine refuses; switch away first.

### Phone
- Accounts can add an account to any Mac's fleet and sign an expired one in again from the phone, instead of only on the Mac.
- Remove is no longer offered on the account in use, which the engine refuses; switch away first.

## 0.5.0-alpha.48

### Mac
- An account whose banked reset you spent on claude.ai or with /reset is usable again on swapd's next usage check, instead of reading spent until its old reset and leaving the fleet "all dead".

### Desktop
- The app is translated into every language it offers; Infinitus's own screens follow in a later release.
- An Issues page lists GitHub, GitLab, Azure DevOps, Forgejo and Linear issues, links them to threads, and lets agents read and file them.
- Agents read, open, update and merge pull requests, read failing CI logs and re-run checks.
- Usage limit rows show your pace and open the usage page.
- Another environment's localhost tabs and ports open on this machine.
- A side chat can be added to its main thread with Add to chat or @.
- How long usage history is kept is now a setting.
- Dictation keeps recording into its thread when you switch away.
- A Claude steer the agent had not read yet no longer hangs the turn or gets lost.
- Default keyboard shortcuts can be unassigned.

### Phone
- An Issues tab lists and opens issues.
- Localhost tabs open on the phone with a Safari-style browser bar.
- Assistant text can be selected, cited and commented on.
- A thread can be shared with a guest from the phone.
- The Android usage limits widget is redesigned.

## 0.5.0-alpha.47

### Desktop
- Long threads open about 2.5x faster.
- Typing or answering a question no longer re-renders the whole chat view.
- Themes can use full-size background images.
- Theme CSS can hold up to 50,000 characters.
- Voice input can stream its transcription as you speak.
- Add-project folder search matches partial names and fuzzy spellings.
- One busy thread no longer stalls other threads' queued runs or wakes.
- A failed turn start no longer leaves the thread stuck starting.
- Turns stuck in provider retries fail after 10 minutes instead of running forever.
- The first file search after a big folder is added no longer freezes the server.
- A window whose page keeps crashing reloads with a backoff instead of staying blank.
- Pull no longer waits behind other repositories' fetches.

### Phone
- iOS images open in a native viewer.
- Language moved into General settings.
- Expanding a live tool call no longer crashes the thread.
- Long threads no longer jump to the bottom after they appear.

## 0.5.0-alpha.46

### Mac
- An account swapd holds as reported-limited now says so on its row, with when it is back.
- Banked Claude resets are counted and spent per kind, so a Fable reset and a weekly reset each get their own count and menu item.
- After an app update the account engine always comes back, so account switching never silently stays off.

### Desktop
- Accounts rows and Usage → Limits show Claude's Fable and weekly resets separately, each with its own Use button.
- A Codex or other non-Claude thread that runs out of its own credits no longer marks your Claude accounts as spent or swaps through them one after another.
- Choose the interface language in Settings: Spanish, Chinese, Japanese, Korean, German, French, Brazilian Portuguese and Russian.
- New Infinitus Connect devices can wait for approval from a device already connected.
- Agents sign in through Infinitus Connect approval instead of typing a code.
- Drop a folder on the sidebar to add it as a project.
- Reply to an assistant message from its hover actions.
- Messages can be sent while their attachments are still uploading.
- Stopped provider threads resume natively.
- Agents can restyle Infinitus with theme colors and CSS when you ask.

### Phone
- Accounts rows and Usage → Limits show Claude's Fable and weekly resets separately, each redeemable on its own.
- Choose the settings language.

## 0.5.0-alpha.45

### Mac
- Proxy usage prices Claude Fable 5.2.

### Desktop
- A thread resumed after a usage limit shows a line naming the account, instead of a "Continue where you left off." message from you.
- Claude Fable 5.2 is available and is the default Fable.
- First run is a single Welcome page.
- Fast worktree checkout on macOS is available in Labs.
- Text generators can use your own model API key for titles and commit messages.
- Scheduled tasks choose how they use threads.

### Phone
- A thread resumed after a usage limit shows a line naming the account, instead of a "Continue where you left off." message from you.
- Usage's Limits tab is now Accounts, listing every account on each Infinitus Mac instead of one per provider.

## 0.5.0-alpha.44

### Desktop
- Kiro is available as an early-access provider.
- Copy thread copies a link that opens the thread.
- Administrators can set the managed policy from a Windows Group Policy template.
- Repositories can be cloned into host/owner/repo folders.
- The model picker lists the Claude models Claude Code reports.

### Phone
- Android has on-device dictation.
- On wider screens the sidebar floats over the page and the inspector opens as a sheet.

## 0.5.0-alpha.43

### Desktop
- Side chats open beside the main thread.
- Projects can be pinned and archived.
- One control picks the model and its effort.
- A context meter shows how close a thread is to its limit.
- Threads show where the model or effort changed.
- Usage can be filtered by provider and model.
- Scheduled tasks can run once at a set date and time.
- Approvals from child threads show in the parent thread.
- Administrators can manage settings and updates with a managed policy.
- `infinitus up` asks how your other devices reach this machine and sets up the background service.

## 0.5.0-alpha.42

### Desktop
- A thread whose background subagents also hit the usage limit now resumes after the account switch; before, their failure reports made it look finished.
- From upstream — link other machines so agents work there (Labs), review local commits in the Diff pane, back/forward buttons with trackpad swipes, a simpler composer with a rich-text/Markdown switch, and a resizable file explorer.
- From upstream — provider environment variables can come from a secret provider, snooze options are yours to choose, the sidebar filters by several projects, and a thread falls back to another provider when the default is out of usage.
- From upstream — the new design is on by default, Settings grouped by concern with General split into focused pages, thread state at the end of the timeline, a recovery screen when the app fails to start, and Vercel fx as a provider.
- Agents get MCP tool schemas a third smaller, and queued messages get a simpler Send now row.
- The Devices settings page shows Infinitus's paired devices, pairing requests and crash reports under upstream's device list.

### Phone
- From upstream — message media and file cards match the desktop, ZIP attachments open in the archive reader, and Usage fills the width on iPad.
- From upstream — a "Use last project" preference, thread rows that lead with the title, and two-pane Settings on wide Android screens.

## 0.5.0-alpha.41

### Desktop
- The app loads again instead of stopping at "Infinitus could not load." on start.

## 0.5.0-alpha.40

### Desktop
- From upstream — previews for Office files, PDFs, fonts, Mermaid, archives, SQLite, notebooks and EPUBs, inline audio, Settings and Usage as large windows over your thread, and the sidebar's Working section on by default.
- Agents get leaner instructions and can link pull requests they open from the shell, and PDFs reach Claude as documents.
- The Infinitus Connect sign-in page shows the product name instead of a literal placeholder.

### Phone
- From upstream — inline audio, shared files open in the viewer, a resizable iOS inspector, and an "Ask anything" composer.

## 0.5.0-alpha.39

### Mac
- A dev server started with INFINITUS_PUBLISH_SERVER_PORT=1 takes the menu bar app's desktop slot, the app keeps the slot for that environment while it runs, and `infinitusctl desktop release` or quitting hands it back to the installed desktop within a minute.
- infinitusctl thread send, new and interrupt refuse a desktop of another environment than T3_ENVIRONMENT_ID, like rename.
- infinitusctl's "thread release" verb and the held/paused thread statuses are gone with the desktop's session holds, which were dropped in the orchestrator-v2 merge.
- The busy-thread count the battle plan reads from the desktop is back; it had answered 404 since the orchestrator-v2 update.

### Desktop
- The sidebar's Needs attention section is back on the new engine, listing every thread waiting for an approval, an answer or an account swap across projects and machines, and mod+shift+u jumps to the thread needing you next.
- The worktree limit is back on the new engine: a send that would create a worktree past Settings → General → Worktree limit is refused before the thread exists, and threads started together count each other.
- A thread whose agent finished under a different turn id no longer reads "Working" forever; the run settles when the agent's answer lands.
- A Claude instance's advisor model setting is back after the orchestrator update.
- An agent's browser tab opened while you were on another thread now moves onto the page you see in the Browser panel, sign-ins included, instead of staying a separate signed-out copy.
- A Claude thread that hits a usage limit shows "Limited" in the sidebar again (with the account and the reset in its tooltip), is reported to swapd as that account's limit only when the refusal's reset matches the account's own window, and continues on the account Infinitus swaps to, on the new orchestrator; a context-window stop is no longer mistaken for a usage limit.
- Only the installed desktop's own server hands the menu bar app its port and infinitusctl credential; dev and showcase servers no longer overwrite it every minute.
- Importing sessions no longer offers the app's own worktree sandboxes when the Infinitus home sits behind a symlink.
- A thread's usage is back on orchestrator v2 — the composer footer shows each completed turn's cost, tokens, models, tool calls and time working, rolled up over the thread, and threads imported from before get their old rollup or a transcript estimate.
- Updating while threads run asks again — Later, Install now, or Install when they finish — as it did before the orchestrator update.
- Three weeks of upstream improvements — faster streaming replies, right-to-left text, HTTPS retry for clones and smaller SSH host installs.
- More from upstream — messages from other agents fold into one-line rows, thread title instructions in Settings, faster thread lists on large databases, and provider updates no longer pop a toast on launch.
- The Utilization page adds up every connected machine's usage history, each machine on its own row.
- A message sent in steer mode while the agent works now reaches it at its next step, once the current tool call finishes, instead of mid-tool; until then it waits above the composer, marked "at next step", where you can edit, remove or send it right away.
- A thread the server holds or pauses for headroom reads "Held" / "Paused" in the sidebar again, and the Priority settings page is back; the holds themselves follow once the new engine's turn-start gate lands.

### Phone
- A queued reply can be deleted from under its bubble, even while its attachments are still uploading; only the moment the send itself is in flight is off limits.
- The thread list labels a Claude thread parked on a usage limit "Limited" with the account on its detail line, and Settings › Threads gains the "Resume on another account" switch.
- A large screenshot shared from another app or pasted from the clipboard is downscaled before it is queued, like one picked from the photo library, so it uploads over the relay instead of timing out.
- A thread's settings sheet lists its usage: turns, tool calls, duration, tokens, models and cost.
- Upstream's mobile fixes — steadier drafts and composer, swipe-to-discard drafts, and attachment images that no longer re-download on reconnect.
- Android undo toasts sit above the bottom bar with their action on one row, and Android composer text is centred.
- Steering a running thread waits for its next step the same way; the queue sheet marks such a message "Next step".
- A thread the Mac holds or paused for headroom reads "Held" / "Paused" in the list, as on the desktop.

## 0.5.0-alpha.38

### Desktop
- An agent's expired AWS or gcloud login is noticed again — the Mac's sign-in starts and the Sign-ins section shows it, as before the orchestrator update.

### Phone
- Your phone is told again when an agent's AWS or gcloud login expires, with the sign-in card ready.

## 0.5.0-alpha.37

### Mac
- The popup shows the other machines again: a control request longer than one socket read (the desktop's push of their accounts) is now read whole.

### Desktop
- The engine is rebuilt on the new orchestrator — threads, turns, checkpoints and provider sessions run on the upstream v2 engine, with its message queue, steering, pull request watching, scheduled tasks and ACP providers.
- Features bound to the old engine are gone for now — Best of N, babysitting, side questions, rewind and fork from a message, thread usage and live rate, holds and priority mode, the Slack bridge, resume on limit and the built-in Pi and Oh My Pi providers.

### Phone
- A thread waiting for input no longer rings again every half hour; the heartbeat that keeps working threads on the lock-screen card skips threads waiting for input or approval.
- With no Live Activity on the lock screen, a thread waiting for input no longer rings again every time another thread changes state; the relay now rings for the thread that changed, not for whichever row sorts first.
- The queue, hold banner, reconnecting notice, Best of card and thread usage sheet left with the old engine; everything else follows the desktop.

## 0.5.0-alpha.36

### Mac
- Auto-switch no longer misses a limit hit while the Mac is busy — the account engine now runs at normal priority.
- A menu bar relaunched from a Claude Code session no longer shows a healthy active account as "token expired".
- An account out of Fable reads "Fable down" again instead of an empty bar and a red pulse.
- The git-store Team is gone; a team is on Infinitus Connect now, and old team folders on this Mac are left untouched and unread.

### Desktop
- This machine's threads, fleet and stats reach your team through Infinitus Connect, and teammates you grant can send to, view, interrupt or start your threads from there.
- Settings › Team creates, joins and manages a team through Infinitus Connect; teammates' threads and shared transcripts open from the member list.

### Phone
- An account alert names the machine it comes from in its title, so a warning from one Mac is not read against another's accounts.
- Closing the share sheet without choosing a destination now discards what you shared, instead of reopening the sheet on every launch.
- Settings › Team joins a team and approves requests as you, through Infinitus Connect, with no Mac in the loop.

## 0.5.0-alpha.35

### Mac
- The control socket gains policy, policy-set and policy-unset, the engine's own config knobs read and written in its words.
- The control socket gains engine-update-check and engine-update; a release installed that way runs ahead of the bundled engine while it is the newer one.
- An account that is only out of one model (Fable) keeps its icon and gauges in the popup, with just that model's cell reading down, instead of wearing the skull as if the whole account were spent.
- Other machines' rows in the popup now show their banked Claude resets and can spend one, like this Mac's own rows.
- An account on another machine that has gone cold wears the same flame chip as one on this Mac, instead of a bare word.
- When every account is at its limit and one comes back, the switch lands about a minute later instead of five, so stopped sessions can continue sooner.

### Desktop
- Cmd+[ and Cmd+] now go back and forward through the pages you have visited, like a browser; Cmd+Shift+[ and Cmd+Shift+] still switch to the previous and next thread.
- A subagent in the timeline now shows what it was asked, each tool it calls with the same rows the main thread uses, and a live shine while it works.
- When an agent runs `aws login` or `gcloud auth login` itself, the sign-in card and phone alert now appear every time, even if the same profile asked for a sign-in earlier that hour.
- Settings → Devices keeps display preferences and, as a second switch, account names the same on every machine through the desktop app; the iCloud Drive file sync and its usage-history mirror are gone.
- Settings → Engines shows swapd's switching policy (on/off, strategy, threshold, the models whose weekly limits count) for each machine and lets you change it there.
- Settings → Engines checks swapd against its newest release and installs it on that Mac with one click, without waiting for an Infinitus release.
- Settings → Engines names the swapd version the app runs, beside its daemon state and path.
- Accounts draws every account's 5-hour and weekly windows on one calendar, so you can see which accounts run out on the same days, and filters a machine's accounts by provider.
- Settling a thread that stopped on a usage limit now clears it from Needs attention, and it no longer resumes on the next account.
- The first key you type with the composer unfocused no longer ends up after the rest of what you type.
- Typing while the composer is unfocused puts the text in the composer again, and the right panel's letter shortcuts work again.

### Phone
- A subagent card shows the agent's brief and its newest tool call instead of a stale progress line.
- A thread whose agent only watches a PR or checks now reads Monitoring on the lock-screen card, as it does in the lists, instead of Done.
- A thread that stopped on a usage limit reads "Limit" with the account and its reset in the thread list, like the desktop, instead of "Failed" with the error.

## 0.5.0-alpha.34

### Mac
- Each account's banked Claude limit resets ride on the fleet, and `infinitusctl reset <fleet> <n>` spends one as that account.
- A row's ticket mark in the popup shows the account's banked Claude resets and spends one after a confirm; the row's menu offers the same.

### Desktop
- Accounts rows show an account's banked Claude resets, with what stops the next one, and redeem one after a confirm.
- Usage → Limits shows the limit resets a Claude subscription has banked and redeems one from the account's details, the way Codex reset credits already work; a reset that only works at a limit waits until you are at one and says so.
- An agent waiting on its own AWS or gcloud login now carries on as soon as you sign in from the card or your phone.
- A chat that grows below the composer (a queued message, a banner, a burst of output) keeps following the end, or shows "Scroll to end" when it cannot, instead of hiding the newest messages.
- Claude threads show how long the prompt cache stays warm — a green composer border and a countdown by the send button, amber near the end — so you can tell whether the next message reuses the cache or sends the whole context again.

### Phone
- Accounts rows show banked Claude resets and redeem one from the row's menu.
- The lock-screen card keeps counting an agent that has been working for hours; it used to drop out after two quiet hours.
- The same Claude reset credits and the held state appear under Usage → Limits and the composer's limits card.
- Thread usage shows the same prompt cache countdown.

## 0.5.0-alpha.33

### Mac
- The popup shows every other machine's accounts under its name while the desktop app is open, and its rows switch, hold, star, keep warm, rename and remove on that machine.

### Desktop
- Accounts shows each account's per-model usage windows outright, with no toggle to open them.
- Feeds the menu bar popup the accounts of every paired machine and runs the row actions it queues for them.

### Phone
- Settings › About › Version shows the App Store version and build number under the product version, so the two match up.

## 0.5.0-alpha.32

### Mac
- A sign-in the AWS CLI ended without completing, such as a declined account rebind, is no longer recorded as signed in.
- The setup cards' "Copy for an AI agent" button is gone; the first account is one Add account click in the desktop app.
- The "Add Claude account" companion window is gone; the sign-in sheet stands alone, closing it cancels the sign-in, and a second click on Add or Re-login brings it back.
- The popup's first-account card offers Sign in…, which opens the desktop app for its Accounts page, beside the one-click adopt of a Claude Code login; a login made since launch is detected on the next open, no relaunch.

### Desktop
- Accounts shows the accounts on every connected machine that runs Infinitus at once, one group per machine, instead of one machine picked from a menu.
- Add account and Sign in again work from another machine — the sign-in opens in your browser there and the owning Mac finishes it.
- A thread stopped by a usage limit resumes on the same account once that account has room again, instead of waiting for a swap that never comes.
- An empty fleet says what Add account does, and the no-engine page says to turn swapd on rather than install it.

### Phone
- Settings groups draw as cards again on the Grove, Ocean, Ember and Iris themes, where the card colour had collapsed into the sheet.
- The no-engine page says to turn swapd on in the desktop app rather than install it.

### Linux
- The tray's empty-fleet tooltip names swapd add-oauth for a first sign-in.

## 0.5.0-alpha.31

### Mac
- The menu bar app runs the account engine shipped inside it, not an older copy left on your PATH, so a fixed sign-in is fixed after the update.

### Desktop
- The desktop app's own sign-in runs the account engine shipped inside the app, not an older copy left on your PATH.

## 0.5.0-alpha.30

### Mac
- `signin-begin --window` runs a sign-in with the Mac's own sheet for a caller on the same machine.
- A sign-in routed to Chrome or Edge opens in a browser instance of its own on an empty profile, so the account already signed in there never gets in the way.
- Signing an account in, or in again, works once more; claude.ai had started refusing the sign-in request on its first page with "Invalid request format".
- A keep-warm account whose 5h window has stopped now says `cold` where its countdown would be, instead of a blank that looked identical to a running window, and one confirmed click starts it.
- Keep-warm is on the account row's context menu, so the popup can turn it on and off.

### Desktop
- With Safari as the default browser, the desktop app's sign-in hands off to the menu bar app's private sign-in sheet, so passkeys work and no signed-in account gets in the way.
- With Safari as the default browser, the desktop app's sign-in opens in a private window of its own instead of Safari's signed-in profile.
- A thread stopped on a usage limit is no longer auto-settled, and its session stopped, in the seconds its turn is being resumed.
- The desktop app's own sign-in, when routed to Chrome or Edge, opens in a browser instance of its own on an empty profile too.
- Signing an account in from Settings › Accounts works once more; claude.ai had started refusing the request on its first page with "Invalid request format".

## 0.5.0-alpha.29

### Mac
- An account the engine benched for a dead refresh token now says so and offers its re-login, instead of showing healthy usage the engine will never rotate onto.
- Every spent window in a row reads "down", not only the one with the latest reset.
- Adding or re-logging a swapd account finishes on its own through the OAuth redirect — no code to copy and paste, same private sign-in window.

### Desktop
- The maintainer docs say Infinitus too; a quoted or upstream-named T3 Code stays.
- The user guides say Infinitus throughout.
- Settings › Engines shows each engine once: its Start, Stop, Keep it running and Command rows now sit in the same card as its URL and key.
- A usage limit hit right after an account swap is charged to the account that actually ran out; before, the account just swapped to could be marked spent for days and skipped by the rotation.
- A thread resumed on a swapped-to account after a usage limit no longer ends up stuck on "Working" forever; a queued message could be sent into the same session as the resume, leaving a turn that never finished.
- A CodeBuild check that fails on expired AWS credentials now raises the sign-in card straight away.

### Phone
- The lock-screen card counts a thread whose background agents are still running, so its number matches the thread list and Done waits for the work to end.
- Tapping an image in a message opens it without first asking the Mac for a new link, and answers the tap with a haptic.
- A large attachment that cannot finish uploading now comes back to the composer with an error instead of holding every other queued reply and new thread behind it.
- A large screenshot picked from the photo library is downscaled before it is queued, so it uploads in seconds over the relay instead of timing out.

## 0.5.0-alpha.28

### Mac
- The account engine reads its keychain items a few at a time, so every accounts refresh on a many-account fleet is about 2.5x faster.

### Desktop
- A thread stopped on a usage limit resumes as soon as the engine swaps accounts; before, one stopped a moment after the engine's last usage check could wait minutes beside threads that had already resumed.
- An agent that runs `aws login` or `gcloud auth login` itself now raises the sign-in card and the phone alert, instead of waiting on a browser nobody was shown.

### Phone
- The launch screen shows the Infinitus icon as a rounded tile on iOS and as the Infinitus mark on Android.

## 0.5.0-alpha.27

### Mac
- The Team publisher no longer shares this Mac's crash reports; a crashes.json published by an older build is removed from the team store on the next publish.
- Hold and star in the menu bar panes answer in one engine pass instead of two.
- The all-limited banner and push say which model ran out ("out of Fable") when only that model's window is spent.

### Desktop
- Keep-warm, star and hold flip on the row the moment they are pressed, several rows can be pressed in a row, and a slow reply reads as slow instead of as an error.
- Keep-warm, star and hold presses answer in one engine pass, queue behind each other instead of failing as busy, and get a 30 s reply budget.
- The accounts page's exhausted band names the model when one per-model window alone blocks every account.
- A thread resumed after an account swap now always continues on the new account; before, its running Claude process could keep using the account that had just run out and stop on the same limit again.
- A thread stopped on a usage limit still resumes on its own after sitting idle for half an hour; before, the idle cleanup made it forget the stop, so it waited for you even once an account came back.

### Phone
- The app no longer carries the rewrite for the retired infinitus.run/pair link; pairing links come from Settings › Connections.
- The Warm, First and Held badges flip on press, and a reply that times out no longer says Infinitus is not running.
- The accounts screen's exhausted band names the model when one per-model window alone blocks every account.
- Settings draws its grouped cards again; an Android-only style had leaked onto iOS.
- Sharing into Infinitus from another app can land in an existing thread instead of always starting a new task.

### Linux
- the tray's `--help` and the Omarchy panel plugin name the Infinitus fleet instead of the old engine project.

## 0.5.0-alpha.26

### Mac
- The pop-out no longer locks; the `lock`, `lock-status` and `unlock` control commands are removed.

### Desktop
- 9Router started from Engines stays up — it was launched in its terminal-menu mode, which quits within seconds when there is no terminal.
- The Pi status check runs offline, so it answers in well under a second and can no longer break a pending Pi extension install.
- A Pi instance can route through 9Router or CLIProxyAPI from the add-instance wizard, like a Claude one.
- Adding or re-signing a Claude account opens the sign-in page in a private window of Chrome, Brave, Edge, Vivaldi or Arc, so you no longer sign out of the browser's current account first.
- Settings › Lock is gone, and with it the biometric lock over the menu bar pop-out.

## 0.5.0-alpha.25

### Mac
- A full 9Router session gauge no longer stays on “respawning…” after its old reset time has passed.
- Fully available accounts show their session, weekly and model gauges instead of a “full HP” summary, including in compact layouts.
- Accounts show ahead/behind pace from one minute after a weekly reset across swapd, 9Router and CLIProxyAPI.
- The menu bar app's Settings window is gone — every setting lives in the desktop app's Settings. Its last pane held settings export/import and account backup; both retire with it (`swapd export` / `swapd import` from a terminal remain the account backup path). The "Dock icon while Settings is open" preference went with the window.
- ⌘, and the status menu's Settings… open Infinitus straight on its Menu bar settings page; the onboarding card's Engine settings lands on Engines.

### Desktop
- Activity moved from the sidebar to Settings › Engines, behind swapd's "View activity" button.
- Each account on the Accounts page can be kept warm: with it on, swapd starts the account's 5h window whenever it has gone cold, so a switch onto it lands on a clock already running (needs swapd 0.3).
- Add account signs in through your browser instead of a window inside the app, so passkeys work.
- Settings has no "Infinitus" group any more; Menu bar, Animations, Priority, Lock, Team, Notifications, Devices and Engines are pages of their own, and the old links still land.
- The theme picker now lives on the Menu bar settings page; the separate Themes page is gone.

### Phone
- The Accounts page offers the same keep-warm toggle per account.
- Settings has no "Infinitus" section any more; Accounts, Team and the reset alarms sit under Configuration, the sending mode under General.

## 0.5.0-alpha.24

### Mac
- Automatic account switching recovers after a temporary Keychain failure.
- Automatic account switching keeps running when you quit the menu bar.

### Desktop
- Threads resume after an account switch even while the menu bar is closed.
- Threads waiting to resume after a usage limit stay open when their pull request merges or they become inactive.
- Pi (`pi`) is a provider you can turn on in Settings, with its models, its past sessions to import, and commit messages and thread titles generated by it.
- The licenses screen credits the T3 Code project Infinitus is forked from.

### Phone
- Tapping a sign-in alert opens the home screen, where the sign-in card is, instead of the thread that hit the expired credentials.
- Loading screens show the Infinitus mark instead of T3 Code's logo.
- A connection that is retrying shows a spinner rather than a wifi-slash icon, so "Reconnecting to …" no longer reads as disconnected.
- Settings › Legal shows Infinitus's own privacy, terms and security documents instead of T3 Code's.
- The licenses screen credits the T3 Code project Infinitus is forked from.

## 0.5.0-alpha.23

### Desktop
- Oh My Pi (`omp`) is a provider you can turn on in Settings, with its models, thinking levels and past sessions to import.
- A provider card no longer asks you to sign in to Oh My Pi when its model listing merely failed to run.
- When Infinitus Connect cannot get its session token, the error now says why instead of only that it failed.
- The installer window wears the Infinitus palette and its drag arrow is the swap arrow from the mark.
- Adding an account through Google or Apple sign-in works in the sign-in window.

### Phone
- When Infinitus Connect cannot get its session token, the error now says why instead of only that it failed.
- A build signed by Xcode onto a device can register for Infinitus Connect pushes as a sandbox device (`INFINITUS_APS_ENVIRONMENT=sandbox`).

## 0.5.0-alpha.22

### Mac
- The settings window stopped drawing crash reports — the desktop shows them, and `infinitusctl crashes --id <id>` answers one with its transcript.
- The Cloudflare tunnels are gone — Infinitus Connect carries remote reach, and a phone off your Wi-Fi links through it.

### Desktop
- A rebase during a turn no longer shows the commits that landed on main as the thread's own changes in the turn cards and the diff panel.
- Settings › Infinitus › Devices lists the Mac's crash reports, and Copy hands one to a session for triage.
- Settings › Infinitus › Engines can start, stop and keep a proxy engine running.
- Settings › Infinitus › Devices no longer draws its own "Pair a phone" QR; create the phone's pairing link under Settings › Connections, the one place every link comes from.
- Settings › Infinitus › Devices drops the tunnel rows; the pairing QR is the Wi-Fi link, and points at Infinitus Connect for anywhere else.

### Phone
- The no-code sign-in ("Sign in here instead") opens in the system sign-in sheet, so passkeys work there too.
- A lapsed AWS or gcloud sign-in in one of your threads now reaches the phone as a notification, opening that thread.

## 0.5.0-alpha.21

### Desktop
- Releases no longer carry the server archive under its old `t3` name; an install older than 0.5.0-alpha.20 updates to that release first.

### Phone
- A failed sign-in card can be dismissed, and one left alone leaves by itself after ten minutes instead of staying until the Mac app relaunches.

## 0.5.0-alpha.20

### Mac
- Phone alerts go out through Infinitus Connect with no push key of your own; the Mac no longer takes a Team ID, Key ID or .p8.
- A sign-in for a profile that reads its credentials from a broker (`credential_process`) now runs for the login profile behind it instead of failing, and a failed sign-in shows its whole reason.

### Desktop
- The command-line server is `infinitus` now (`infinitus serve`, `infinitus update`, `infinitus service install`); the installer links that name, and a release still carries the archive under its old name for one version so an earlier install can update.
- The Phone alerts card with its Team ID, Key ID and push key rows left Settings › Infinitus › Devices; alerts ride Infinitus Connect.

## 0.5.0-alpha.19

### Mac
- Signing in to a gcloud account that still holds credentials no longer hangs at "starting"; gcloud's overwrite prompt is skipped.
- A paused account wears one pause icon — press it to resume — and keeps its 5h, 7d and per-model limits.
- Account alerts stop double-posting — the menu bar app stays quiet while the desktop app is open and shows them there instead.

### Desktop
- Account alerts land here now — a toast for every one, and a system notification when the fleet runs out while you are away.

### Phone
- Account alerts from a Mac now arrive through Infinitus Connect under the Device Notifications switch; the Alerts from Mac, Thread card and Card push registration rows left Settings › Infinitus.

## 0.5.0-alpha.18

### Mac
- Team no longer involves the biometric lock — minting a code, approving a member and turning the lock off ask nothing extra.

### Phone
- Pasting a sign-in code back (and the no-code relay) now reaches the Mac; the server had refused every phone.
- Joining a team with an invite code from the phone works; the server had refused it.

## 0.5.0-alpha.17

### Mac
- Teammates you grant can send to, view, interrupt or start your threads (#1313).
- Team publishes threads from Infinitus desktop and answers team-* over the control socket (#1313).

### Desktop
- A thread stopped on a usage limit now resumes on an account with headroom instead of the one that just ran out.
- Builds and the phone take the Infinitus relay's public config, ready for a self-hosted T3 Connect (#1322).
- Settings › Infinitus › Team is back — create or join a team, approve requests, mint invite links, choose what you share (#1313).

### Phone
- A paired phone dials your Mac's domain before its Wi-Fi address, so it connects off the LAN without the long wait.
- A thread whose watch loops are still running shows Monitoring, as the desktop does.
- An expired AWS or gcloud sign-in shows the account to copy and takes the code pasted back, as before.
- Settings › Team joins a team from an invite link and approves requests on your Mac (#1313).

## 0.5.0-alpha.16

### Mac
- a freshly installed engine now reports the provider it manages before its first account, so Accounts offers the first sign-in instead of telling you to install the engine you just installed.
- A used-up model window (Fable) no longer repeats the reset time the weekly gauge beside it already counts down.
- Infinitus stays out of the Dock by default — turn "Show a Dock icon while Settings is open" back on under Settings › Infinitus › Menu bar.
- the Team crypto core, store and infinitusctl team CLI are back (#1313).

### Desktop
- A message sent while a turn runs in steer mode now waits for the agent's next tool call to finish instead of landing mid-tool.
- ⌘[ / ⌘] and the mouse's back button move through history again.
- A team invite link (infinitus.run/join, or infinitus://join on a Mac) opens the desktop app with the code ready for the Team page (#1313).

### Phone
- The queued messages card marks such a message "at next step".
- With "Send into the running turn" on, a message sent during a turn now waits for the running tool call to finish before it goes in, on a Mac that supports it.
- A working row on the lock-screen thread card shows its title again; the elapsed timer no longer takes the whole row.

## 0.5.0-alpha.15

### Mac
- The `proxy` read answers CLIProxyAPI's management panel URL, so Settings › Infinitus › Engines links to it as it does 9Router's dashboard.
- infinitusctl thread new starts a thread on the model the desktop would pick for the project — its Settings › General default at the project scope, else the environment's — instead of refusing a project without one, and --model <instance>/<model> (or a bare <model>) picks one outright; the refusal now says where to set a default.
- The bundled swapd engine is 0.2.0, so Add account signs in through the browser and a thread that hits its limit switches accounts at once instead of a poll later.
- The menu bar app no longer rewrites its snapshot cache to disk every minute when nothing changed.\n
- Team rebuild spec and plan for the unified app (#1313).

### Desktop
- "Jump to next waiting thread" is now ⌘⌥N (Ctrl+Alt+N); ⌘⇧L now reuses the previous worktree, as upstream does.

### Phone
- Duplicate thread cards left on the lock screen are cleared the next time the app wakes; one card stays.
- A message queued into a thread the Mac is holding waits from the first send after the app opens, instead of slipping past the hold once.
- A thread card the Mac starts while the app is in the background asks the phone to reconnect at once, so its token reaches the Mac inside that window instead of when the app is next opened; the Card push registration row says how long it took.

## 0.5.0-alpha.14

### Mac
- The menu bar app no longer crashes at every launch on a Mac that had signed in through the retired private window.
- A thread card the phone dismissed no longer keeps its token on the Mac; the next card starts afresh instead of updating into nothing.
- A thread card is started once and updated in place; a slow phone can no longer stack duplicate cards.
- The phone list shows what the last push to each device did.
- The event log records a thread card's start and end on the phone, and a failed push says what it was sending and why.

### Desktop
- Settings › Infinitus › Devices shows each phone's last push result.

### Phone
- A thread card's own token is withdrawn from the Mac once no card is live, so the next card starts fresh instead of updating an ended one.
- A thread card the Mac starts while the app is in the background is updated in place instead of stacking a new card.

## 0.5.0-alpha.13

### Mac
- `infinitusctl` can set the proxy's session affinity and the demo fleet, and `status` reports each engine's binary, daemon and last error.
- The Devices pane keeps the tunnel, crash reports, settings file and account backup; this Mac's name, phone alerts and iCloud sync are set in Settings › Infinitus › Devices.
- The Settings window's Accounts pane is retired; accounts are managed on the desktop app's Accounts page, and account backup and restore moved to Settings › Devices.
- The standalone menu bar download and its Homebrew cask are retired; the menu bar app ships inside the desktop app.
- The Settings window's About tab and its Homebrew updater are gone; the menu bar app ships inside the desktop app and updates with it.
- The swapd, CLIProxyAPI and 9Router panes are gone from the Mac's Settings window; engine settings live in Settings › Infinitus › Engines in the desktop app.
- 9Router and CLIProxyAPI weekly gauges show the ahead/behind pace signal swapd rows already had.
- The sign-in flow's "Use private window (no passkeys)" button is gone, and the cookie jars it kept are removed at the next launch.
- An account in two fleets shows the richer engine's usage reading instead of whichever engine answered first.

### Desktop
- The local environment can be turned off in Settings › Connections, so a computer only drives work running elsewhere; switch it back on in the same place.
- A device host that resolves to this computer is skipped, and Test connection runs against the environments you selected.
- Settings › Infinitus › Engines shows CLIProxyAPI's routing strategy and session affinity, a link to 9Router's dashboard, and swapd's daemon state and binary path.
- Accounts offers Add account and Sign in again for swapd accounts.
- A Bash call the agent described shows that description as the tool row, with the command folded beneath, as in Claude Code's terminal.
- The mouse's back and forward buttons navigate the desktop app as they do a browser, on a Mac whose mouse driver sends them as the system's page-swipe gesture.
- A web search the agent runs is titled "Web search" in the work log on web and phone, not "Tool call".
- Settings › Infinitus › Engines ends with an About section showing the menu bar app's version and build, with a link to the releases.
- A Claude instance can name an advisor model for the agent to consult mid-turn, in its Runtime settings.
- A thread's advisor consults show their outcome as soon as the advisor answers instead of spinning until the turn ends.
- A capture taken while the app has to open its window is no longer lost.
- Web searches and fetches a thread runs show their result count or fetched page as soon as they answer instead of spinning until the turn ends.

### Phone
- A Bash call the agent described shows that description as the tool row, with the command folded beneath.
- Long-press a message you sent to restore the files to that point, keeping the chat, or fork a new thread from there.
- Long-press a message you sent to edit from here or rewind the chat only; the text, files and context come back to the composer.
- An AWS or gcloud sign-in opened on the phone finishes on the phone; nothing is pasted anywhere.

### Linux
- `t3 update` points the background service at the new version even when you decline the restart, and `t3 service restart` picks it up later.

## 0.5.0-alpha.12

### Mac
- A `test-connection` verb probes a proxy engine with the stored credential and answers within 5 s.
- The Devices settings, the APNs key and the registered phones are reachable over the control socket (`devices` prefs, `apns`, `apns-key`).
- A dev instance that never published a fork port no longer refuses its first publish because the installed app answers on the default port.
- Reading Claude transcripts for stats streams each file instead of loading it whole.
- A card or alert push reports how many phones it reached.
- The mirror server and its pairing token are gone; the phone pairs through the desktop.
- Your own Cloudflare tunnel no longer needs fleet serving on.

### Desktop
- The Engines page can test a proxy engine's connection before saving.
- Settings › Infinitus › Engines sets each proxy engine's base URL and key or password itself; the Mac's engine panes are no longer needed for it.
- Settings › Infinitus › Devices sets the machine name, the APNs key and iCloud sync, and lists the phones registered for pushes.
- `t3 update` no longer replaces an Infinitus CLI with T3 Code, and a remote runtime is looked for under Infinitus rather than upstream.
- SSH remote environments run the Infinitus runtime of the same version (release builds; a nightly ships no runtime archive).
- The runtime SSH remotes install carries the Infinitus web assets.
- The worktree limit no longer refuses a thread whose project has no repository.
- The backend's log is kept on disk under the app's logs folder.
- An account can be removed from the Accounts page.

### Phone
- An account can be removed from its row menu on the Accounts screen.

### Linux
- A headless server installs with one command from infinitus.run.
- The tray's mirror server and pairing are gone; the phone pairs through the desktop.

## 0.5.0-alpha.11

### Desktop
- Settings › Infinitus › Menu bar leads with "Show the icon in the menu bar", the switch every other row on the page depends on.
- A thread that fails now raises a notification, like one waiting for input.
- While the window has focus, an alert arrives as an in-app toast instead of a system banner, and the thread you are reading stays silent.
- Starting a thread in a new worktree shows each setup step — fetch, checkout, submodules, setup script — and can be cancelled while it runs.
- A thread whose project is not a git repository, or whose base branch has no commit, now runs in the project checkout instead of failing.

### Phone
- Settings shows whether the lock-screen thread card's push registration reached your Mac, and what stopped it if it did not.
- The lock-screen card's push registration is retried once the Mac is reachable, so a card can start on its own.
- The lock-screen card carries the Infinitus mark instead of the T3 one.

## 0.5.0-alpha.10

### Mac
- Settings drops its Display, Push and Lock panes — all three are Settings › Infinitus pages in the desktop app now (#569).
- Priority mode holds background threads when the active account's window is on pace to fill before it resets, not only once it is already near the line.
- Priority mode remembers its last headroom verdict across a relaunch, so held threads are not released and re-held while the app comes back.
- When the default browser declares system sign-in sheet support but presents nothing (Google Chrome does: a flash of the browser and no page), Add account and Re-login open the Claude page in that browser instead — a private window where it has one — and the companion window says so; with Safari as the default browser the in-app passkey sheet is unchanged.

### Linux
- The team sync timer units are gone with Team; a machine that installed them should run `systemctl --user disable --now infinitus-team.timer`.

## 0.5.0-alpha.9

### Mac
- The sessions popover is gone: the footer chip, the live session list and the Start-a-session form left the menu bar app.
- Starting a session from the phone, headless sessions and session profiles (`infinitusctl profiles` / `profile-set` / `profile-remove`) are gone.
- Past sessions (`infinitusctl past-sessions`, `session-delete`, `session-stop`) and the "Push about sessions" switches are gone.
- Sessions are no longer auto-named, and "Capture Screen for a Session" left the menu.
- An account whose usage swapd could not refresh no longer pulses "resetting…" forever against a reset its frozen reading has already passed (#1118).
- An expired token reads "token expired — deferred" instead of "retrying", which promised a retry the row could not see coming (#1118).
- A 9Router account whose last error the app could not read no longer freezes the whole 9Router fleet on stale rows (#1095).
- `infinitusctl`'s desktop verbs — projects, threads, `thread new`/`send`/`show` — work again instead of failing with "unreadable reply".
- `infinitusctl 9router` reads the 9Router base URL, whether a password is stored and the error its last refresh failed with.
- A 5-hour reset that lands after midnight shows the time alone — the date only appears past a day out.
- Rows an engine could not refresh say how old their numbers are instead of reading as current, on every engine rather than swapd alone.
- The desktop's thread card can be shown on the phone's lock screen: the Mac starts it, redraws it as threads move and ends it when the desktop says so (#1047).
- The session tracker is gone: no live session list beyond the snapshot's count, no feed, chat, timeline, attention, names or input from the Mac, the phone or `infinitusctl`.
- The browser page ("Copy Browser Link") is gone.
- Keep awake is gone (Settings › Display's two switches and the `keep_awake` prefs); the desktop app holds sleep off while a turn runs.
- Expired `aws login` / `gcloud auth login` are no longer detected from terminal sessions; `aws-login` / `gcloud-login` lose `--pid`, and sign-ins started from the desktop app or the phone work as before.
- The old native phone client's sources (`apps/mac/ios`) are removed.
- The last of the session tracker is gone: no live session count in the menu bar or the Linux tray, no `sessions` verb, no session fields on `aws-logins`, no mirror project list.
- Settings › Display drops its empty Sessions section, the last of the terminal-session panes (#1041).
- A server publishing a port nothing serves no longer takes the tunnel and infinitusctl away from the server that is actually up (#1137).

### Desktop
- Settings › Infinitus › Menu bar drops the Chat header setting, which styled the old iOS client's chat and now has nothing to style (#1068).
- The Utilization page's live output rate counts only the part of a long turn that ran inside its five-minute window, instead of reading several times the real rate right after one finishes (#1127).
- Settings › Infinitus › Priority reads "Thread priority": the setting has held back threads, not terminal sessions, since the sessions sweep (#1069).
- When another server publishes over this one's port and then stops, the phone's pairing tunnel and the infinitusctl desktop commands repair themselves within a minute instead of waiting for a relaunch.

### Phone
- Settings › Infinitus has "Thread card on the lock screen": a Live Activity of what your threads are doing, kept moving by the Mac over push with the app closed, plus a test card that needs no push (#1047).
- A working thread on the lock-screen card now shows how long it has been going, ticking on its own between updates.
- A lapsed sign-in names the expired credentials rather than a terminal session, and one row covers each profile.

## 0.5.0-alpha.8

### Mac
- The Claude Code plugin (its hooks, MCP server and slash commands), `infinitusctl plugin` / `mcp` and the hook verbs are gone: Infinitus no longer watches terminal sessions.
- "Allow for this session" and the session permission mode switch are gone with the plugin.
- Per-prompt repository checkpoints are gone (the list, diffs and restore on the Mac, the phone and `infinitusctl checkpoints`); thread checkpoints live in Infinitus desktop.
- The Slack webhook and Telegram bot channels are gone: the Mac's pushes reach Notification Center and the phone only.
- The Linux tray no longer posts its pushes to Slack or Telegram; the desktop notification stays.
- A terminal session's permission prompts can no longer be routed to the desktop or the web; they stay in the terminal.
- A thread phase alert sent from the desktop always reaches every channel again: the switches to skip the Mac's own banner or its Slack post are gone.
- The Team features are gone (shared fleets, member roster, join codes, nearby discovery, team control): Infinitus is about threads now.
- An account row is flagged stale only when swapd's last fetch for it actually failed, and the tooltip then names the error.

### Desktop
- A thread routed through a proxy no longer blames one of your Claude accounts when the proxy's limit stops it, and is no longer re-sent into that limit at every account switch (#1088).
- Worktree branches are named `infinitus/…` instead of `t3code/…`; branches made before this keep working and are still renamed after the first turn.
- A thread whose AWS or gcloud command fails on expired credentials gets a "sign-in needed" line in its work log and the Mac starts that sign-in, which shows under Sign-ins.
- Infinitus desktop keeps the computer awake while a thread on it has a turn running; Settings › General › Keep awake turns that off (#1075).
- Settings › Infinitus no longer describes terminal sessions or Team: the Lock page's team refusal is gone, the relaunch dialog and the Accounts sign-ins speak of threads and profiles, and the Priority page keeps its rows when the Mac renames that section (#1041).
- The Best-of card shows what each member has written so far — files changed, lines added and removed — next to its turns and time (#269).
- A babysit that stopped at its round cap now shows in the sidebar's Needs attention section as "Babysit" until you send again, and the composer's toggle reads "Babysit stopped" (#269).
- Settings › Updates has a Nightly track — last night's build of everything from main — beside Release, and you can switch between the two either way (#1042).
- Coding agents are found even when your shell takes too long to start: the desktop now also looks in the usual install folders (`~/.local/bin`, Homebrew, nvm, Volta, Bun) when its login-shell check times out or finds no `claude` (#1078).

## 0.5.0-alpha.7

### Mac
- An account that is out on one window (the 5h session, the week, or a model such as Fable) now shows that window's reset in its own place and keeps every other gauge visible, in the popup and on the cards.
- The lock-screen Live Activity cards (the working card and the revival countdown) are gone; the phone's alert banners stay, and the revival time still arrives as one.
- Resume nudges are gone: a terminal session a usage limit stopped is no longer typed a "continue" once an account works again (threads resume on their own in Infinitus desktop).
- The Mac no longer nudges a terminal session after an AWS or gcloud sign-in from the phone; the sign-in itself is unchanged.

### Desktop
- A thread whose provider re-sends the whole context uncached on every call (a proxy without prompt caching) gets one warning in its work log after five such calls in a row, since each step then costs full price and takes longer (#974).
- A turn that finishes with messages still queued behind it no longer posts "Thread completed" or rings; the thread is not done until the queue is (#270).
- Thread alerts are no longer pushed through the Mac to Slack and Telegram; the "Push thread alerts through Infinitus" switch is gone (#1041).
- Terminal sessions are gone from the app — no Sessions group, session prompts, waiting-session toasts or "Move to a thread"; the Settings › Infinitus › Team page is gone too. Infinitus is about threads.
- Settings › Infinitus › Profiles is gone with the terminal sessions it started; the Sessions page is now "Priority", at the same place (#1041).
- Thread notifications and sounds are one set of settings again: Settings › General › Thread notifications covers approvals, questions, held and failed sessions and finished turns, the Dock badge keeps its own switch, and the old desktop toggles and completion sound are carried over once (#1032).
- The Best-of card shows each member's turns, tool calls and wall time beside its status, off the thread's own counters (#269).
- "Install when they finish" now carries over to a newer release that arrives while it waits, instead of being dropped without a word (#1037).
- `infinitusctl thread show` and `thread send --wait` read a thread again instead of failing with "unreadable reply" (#1048).

### Phone
- A connection switched off no longer shows "Connected via <host>" above its Off status; the roaming line comes back with the switch (#663).
- The home chip no longer counts terminal sessions waiting on a person; the phone is for threads (#1041).
- The Mac-driven Live Activity is gone with its Settings switch and test card; a card drawn from thread phases is a follow-up (#1041).

## 0.5.0-alpha.6

### Mac
- A thread phase alert sent from the desktop can skip the Mac's own notification banner and still reach the phone, Slack and Telegram.
- A thread phase alert can skip the Mac's Slack post alone, so a thread started from Slack is not told twice; Telegram and the phone still get it.

### Desktop
- A thread started from Slack no longer gets its milestones posted twice to Slack when the Mac's own Slack webhook is set up; Telegram and the phone are unchanged.
- A Cursor or Grok thread's usage popover now keeps its tool calls and time working even though the provider reports no tokens; it says "Usage not reported by this provider" instead of a cost.
- A thread waiting for an approval or an answer, finished or failed can now be pushed through Infinitus to the phone, Slack and Telegram, from a switch on Settings › Infinitus; the Mac skips its own notice for these, the desktop's banner stays the one.
- The worktree limit also covers a worktree created straight from the branch picker, and a Best-of run cannot land over it: members starting together count each other.
- A thread stopped on a usage limit now says when the limit resets, in the sidebar's tooltip and the thread's banner.

### Phone
- A thread stopped on a usage limit says when its window resets on the phone too — "Limit hit on x · resets 2:13 PM" on the banner, in the device's clock format, dropped once the instant is past (#270 I).
- The thread usage sheet says "Usage not reported by this provider" on a Cursor or Grok thread instead of "Cost not recorded" with zero tokens; turns, tool calls and duration stay (#834).

## 0.5.0-alpha.5

### Desktop
- Utilization now charts every account's usage history over 24 hours, 7 or 30 days and tables the token run rate, read off the Mac.
- Side questions and forks from a turn answer again: the fork point now names a transcript line Claude Code can resume at, and a fork whose recorded point is missing falls back to the session's end instead of dying silently.
- A side question that fails now says why in the drawer instead of sitting on the question, with a Retry that asks it again on a fresh fork.
- The update pill no longer shows an error for the quarter hour while a new release is still being built; the check quietly retries at the next poll (#924).

## 0.5.0-alpha.4

### Mac
- The machine-health guardian is gone: the `machine`, `machine-kill`, `machine-reclaim` and `machine-hook` verbs, its sampling and warnings, and the team grants kill and reclaim that ran the two destructive verbs (swap and hold stay).
- The control socket manages session-control grants — `team-grants`, `team-grant`, `team-revoke` — so the desktop app's Team page can add and remove them on the running app (#220).
- Settings › Team shows a teammate's request to stop or delete a session, resume a past one, or swap or hold an account, with Allow and Deny; the grant sheet has the tiers, "without asking" and an expiry (#220).
- `infinitusctl team grant`, `grants` and `revoke` go through the running app, so a grant made from the terminal shows in Settings › Team and in teammates' hints at once; with no app they edit the file as before (#220).
- A session that stops on an API error — a usage limit, an outage — reads idle at once and the error kind shows in Activity, from Claude Code's StopFailure hook (#79).
- Resume after a limit no longer waits for a usage read of the account swapd just switched to — the switch is that read, so stopped sessions get their nudge about two minutes sooner (#964).
- An account whose usage swapd could not refresh shows how old its numbers are — "· 6 min ago" beside the plan, "Stale · 6 min ago" on the Accounts page — instead of reading like a fresh one (#965).
- A session no longer disappears from the list for a minute while Claude Code is rewriting its record.

### Desktop
- Installing an update while threads run asks in a dialog again, not a toast: Later, Install now, or Install when they finish — and that wait no longer lapses at the next update check, which read as "checking" for a moment and silently cancelled it; clicking the armed update button opens the dialog to keep, cancel or skip the wait (#829).
- Settings › Infinitus › Team manages the Mac's session-control grants: the tiers, "without asking", an expiry, and Remove (#220).

### Phone
- Editing a queued message brings its terminal excerpts, review comments and annotations back into the composer with its files, as the desktop does (#971).
- The worktree-limit refusal no longer sends a phone to "Settings → General", a desktop path: it names the Worktree limit in the server's settings, which the desktop's Settings › General edits (#988).

## 0.5.0-alpha.3

### Mac
- Permission prompts can be answered from the desktop and the web (#79): `infinitusctl session-remote <pid> on` routes a session's PermissionRequest hook to `permission-pending` / `permission-decide`, parking the terminal's own prompt for up to 60 s; no decision falls through to that prompt, never a silent allow. Plugin 0.2.0 adds the hook.
- The pop-out no longer re-asks for a window size the screen refused: the loop guard compared the refusal with the content's ideal instead of the settled size it had asked for, so a clamped settle was retried on every re-measure for a second (#229).
- The mirror's PTY terminal host and its five /sessions/<pid>/terminal routes are gone: no client ever spoke them once the phone became T3 mobile (#963).
- Team control runs the whole grant menu: a teammate you grant stop, resume-past, delete, swap, hold, kill or reclaim runs that Mac verb here; anything not pre-authorised waits for your Allow (`infinitusctl team-pending / team-allow / team-deny`, two minutes) and delete, kill, reclaim always wait (#220).
- A session reads idle the moment its Stop hook fires and leaves the list on SessionEnd, ahead of Claude Code's own record; the record's next status change still wins (#79).

### Phone
- The thread header's Infinitus choices — the pull request, Ask a side question, Thread usage — are one menu button, so the git, files and terminal buttons stay visible instead of everything collapsing into "…" (#941).
- Settings › Accounts no longer lists each Mac's terminal sessions: the phone is for threads; the desktop sidebar keeps the sessions (#941).

### Desktop
- The Machine page is gone from the sidebar and the command palette.
- A terminal session's permission prompts can be answered from the sidebar: "Answer prompts here" in a Sessions row's menu, then each prompt shows under the row with Allow / Deny for 60 s before the terminal's own prompt takes over (#79).
- Editing a queued message brings its terminal excerpts, review comments and annotations back into the composer as chips beside its files (#971).
- A finished turn ends with a quiet footer under its last reply: how long it took, when it finished, and how many background shells it left running, like the CLI's own status line.
- The turn footer also counts the background agents a turn left running, and a session that ends with agents still running (Stop, or the app quitting) leaves an error row saying how many, instead of the thread reading as finished work (#974).
- A server that was killed with background agents running (the desktop quitting) writes that same error row at its next start, so the thread no longer reads as ready for hours (#977).
- A side question the server refused now says why, on the desktop and the phone: the refusal reached both with a title and an empty reason (#941).
- The queue card under the composer now follows the server's queue live — a message queued from the phone (or on a busy thread) shows on the desktop at once, and a drained queue leaves the card (#941).
- A side question works on threads from before forking existed: with no recorded fork point the session forks at its latest turn (#941).

## 0.5.0-alpha.2

### Desktop
- The checkpoint after every turn no longer re-reads the whole repository: on a large checkout it took 13 s and often hit the 30 s limit, ending each turn with "Checkpoint capture failed"; it now reuses git's own index cache (upstream fix #10792 carried ahead).
- The desktop's updater offers the next alpha, beta or plain release again: it follows the version's own prerelease channel, so an installed 0.5.0-alpha.1 must be replaced by hand once and every release after that arrives on its own (#924).
- Settings › Infinitus › Menu bar carries the "Show the icon in the menu bar" switch: off hides the Mac's icon across relaunches while Infinitus keeps running, and this page turns it back on (#828).
- The thread-info popover counts the tool calls and the duration of the turns this server ran, per thread (#834).
- A queued message the server could not send stays in the queue and says why in the timeline instead of silently waiting; one the provider failed to start is put back at the head of the queue, once, so it is never lost (#806).
- "Fork a new thread from here" and side questions work on Codex threads too: the fork continues the Codex conversation from that turn in a new thread (#819).

### Phone
- A finished turn's last message ends with the CLI's status line — "Done in 49s · 12:59 PM · 1 shell still running" — in place of its bare time, like the desktop (#952).
- Android: the pull request menu in the thread header and the pickers under Settings › Infinitus open as anchored menus, so every choice shows (an alert capped them at three) and a tap on the row opens it.
- A best-of-N member thread carries the group card: every live sibling with its model and a status word, a tap opens it; keeping one stays on the desktop (#269).
- A thread left open through a long turn keeps only the most recent 500 activities, like a fresh load, so its cache and re-renders stop growing with the turn (#900).
- A long thread with running subagents opens and resumes without freezing the app: a resume replays into one render, and a subagent's progress updates no longer re-sort the whole history (#897, #898).
- Settings › Infinitus › "Sending while a turn runs" chooses whether a follow-up waits for the running turn or is sent into it, as on the desktop; a held thread always waits (#807).
- The thread header's pull request menu can babysit the PR — a fix round is queued whenever it conflicts, fails its checks or gets changes requested, up to ten — and stop it; a babysat thread's list row reads "Babysitting r/10" (#269).

### Mac
- A teammate's transcript branches are fetched without their chunk bytes: a new member's or a re-joined device's first fetch is a listing of kilobytes instead of every transcript ever published (1.4 GB behind the Papaya leader), and a session's chunks come down in one round trip the first time it is opened (#414).
- The team publisher keeps a memo of what it needs from a transcript scan (the folded days, the session rows and the picker's list, ~5 MB) instead of the whole decoded entry table (~42 MB on a year of transcripts), which stayed resident on every Mac in a team after the stats cache release; an exclusions edit or midnight clears it and the next scan rebuilds it, so the team's stats docs and transcript chunks can lag one five-minute tick once a day and once per exclusions edit (#499).
- The five-minute team publish no longer stats every transcript in the scan (two `lstat`s per transcript, about 23k a pass over the 11k transcripts of the last 30 days here, seconds of it while peers write): the session, agent and project identity is read off the path string (#346).
- The quick tunnel no longer spawns at all while the named tunnel is running: a relaunch with both toggles on starts one `cloudflared`, not two, the quick tunnel still returns as the fallback the moment the named one exits, and the named hostname is no longer offered to the rendezvous, which takes quick-tunnel addresses only (the "rendezvous publish failed: HTTP 400" line on every connect) (#697).
- The last traces of the cswap engine are gone: the engine table, settings catalog, proxy help text and contributor guides name swapd, and the cswap Arch package left the tree (#756).
- The Live Activity pusher notices its APNs key once it is readable, so a key stored after launch or a keychain grant no longer needs a relaunch.
- `menu_bar_enabled` (Settings › Display, `infinitusctl prefs set menu_bar_enabled false`) removes the menu bar icon live and keeps it off across relaunches; the app runs headless with the socket, the mirror and the pinned window untouched (#828).

### Linux tray
- The `infinitus-tray` release binaries are stripped: 66–69 MB instead of 107 MB per architecture.


## 0.5.0-alpha.1

### Release
- One release: the desktop app, the menu bar app nested inside it, the Linux tray and the phone share one version number and ship from one `v<version>` tag (#823).

### Mac
- `infinitusctl push` takes a thread phase change from Infinitus desktop on stdin and pushes it through the Mac's channels — Notification Center, the phone, Slack/Telegram — under the Mac's own gating (#269).
- `infinitusctl team-sessions <member>` lists the sessions a teammate lets you drive and `team-drive <member> <session> <action> [text]` sends into one, so a leader can troubleshoot a teammate from a terminal.
- The Mac's push-to-start for the phone's working card carries an alert ("<account> is working — N of M sessions busy"), the way the revival start does, so the card appears instead of being accepted and ignored (#845).
- Settings › Themes, Utilization, Stats, Machine, Activity, Profiles and the Animations debug pane are retired — the desktop app's Themes/Animations (#763), Utilization (#774), Stats/Machine/Activity pages (#659) and Profiles (#754) replace them over the pref catalog and the control verbs; Display and Push stay on the Mac (#654).
- A Codex (or any non-Claude) account no longer reads dead because a Claude account with the same email hit its limit: usage is shared between engines for Claude accounts only, and 9Router pairs same-email connections within one provider (#899).
- The Mac posts its pushes to a Slack webhook and/or a Telegram bot of its own (Settings › Push › Also post to, `infinitusctl push-slack` / `push-telegram --chat`, secrets on stdin and in the keychain), replacing the channels that left with cswap (#756).
- `infinitusctl activities-token --forget` no longer waits on an open stdin pipe, so a withdrawal from the desktop app returns at once (#835).
- `infinitusctl environments | projects | threads | thread show|send|new|interrupt|release | desktop status|credential` drive Infinitus desktop's projects and threads over the credential it hands the app at port publish (#822).
- `infinitusctl utilization --days N` answers with the Utilization pane's data — samples, waste generations, five-hour windows, replay, dry-run plan and token run rate — so the desktop app renders the app's figures (#747).
- `history <fleet> [--limit n]` hands the engine's own switch log to the fork — swapd's `{schemaVersion, switches:[{ts, from?, to, trigger?}]}` untouched (#779).

### Linux tray
- `infinitus-tray` drives swapd like the Mac (`swapd list/switch/rotate/hold`), and `serve`'s pushes post to a Slack webhook and/or Telegram bot from `INFINITUS_SLACK_WEBHOOK` / `INFINITUS_TELEGRAM_TOKEN` + `INFINITUS_TELEGRAM_CHAT` — the cswap adapter is gone (#756).

### Desktop
- The mouse's back and forward buttons walk history on the pages that show a back arrow, and Cmd+[ / Cmd+] step to the previous and next thread (#840).
- On a started thread the runtime-mode control is its icon alone, with the label in the tooltip and the chevron on hover; a new thread keeps the label (#843).
- Draw on a draft image before sending — pen, arrow, rectangle, colours, undo — and the marked copy replaces the attachment (#875).
- A side question forks the latest completed turn into a small plan-mode thread in the right panel, on any thread with a completed turn, and "Bring to main" pastes the answer into the composer (#269).
- Queued messages live on the server: ordered, editable, visible on every device, sent when the thread goes idle; a message sent while a turn runs joins the queue (#806).
- Babysit a pull request until it merges, best-of-N across models in separate worktrees, a needs-attention section in the sidebar, restore files without losing the chat, and a cap on threads holding a worktree (#269).
- A turn that loses the network stays open and reconnects with backoff, shown as "waiting for the network" instead of a failed turn (#832).
- Updating with turns running refuses, waits or interrupts by your choice — "Install when they finish" is the default in the update pill (#829).
- The sidebar's utility icons wrap instead of overflowing, and Enter confirms the confirm dialog (#826).

### Phone
- Settings › Infinitus › "Show a test card" starts a working Live Activity locally, to tell a render problem from a push problem; live cards end from the same row (#845).
- A thread with a pull request shows "#N" in its header with the phase, Open pull request, View checks and Mark ready, on iOS and Android; an idle thread whose PR is ready reads "Ready for review" in the list (#269).
- A pencil on a draft image opens iOS markup; the drawing replaces the attachment (#269).
- Ask a side question from a thread's header; it opens as a sheet over the parent and "Bring to main" appends the answer to the draft (#881).
- Queued messages show as a card under the composer with edit, send now and remove; a send during a running turn joins the queue (#806).
- A thread reconnecting after a network loss shows an amber notice instead of an error (#832).

## 0.4.5-alpha.1

### Team (preview)
- Teammates' data and transcript branches are fetched at their tip only, not with every chunk ever published behind them, and a removed member's branch disappears from the mirror; the roster keeps its history for the trust walk (#414).
- A member's publish deletes the pre-split transcript chunks still sitting in its `m/<kid>` branch, so a new member's first fetch no longer downloads 1.3 GB of stale chunks (#414).
- Leaders can compact their own branch on the store (Settings › Team, `infinitusctl team-compact`): one commit without the pre-split transcript history, the explicit force-push the spec reserves, so a new member's first fetch is megabytes instead of gigabytes (#339).
- Nearby takes an address too: when a network keeps Macs from seeing each other's Bonjour, type the leader's host or host:port under Nearby (or `infinitusctl team request --address`) and the request goes over the LAN as if the Mac had been found (#355).
- A five-minute pass that fetched nothing and pushed nothing reuses its last store scan instead of listing every branch and decoding every member's documents again (#499).
- A pass lists the store's branches once for its fetch, grantor pass and reload together, not once each, while the store's refs hold (#499).

### Linux tray
- The Linux companion listens on a control socket, so the plugin's hooks reach it and a Linux session's prompts record checkpoints for the phone.
- The Linux companion answers the timeline and commands routes (and reads a checkpoint ladder), so a paired phone's thread and slash menu work against a Linux session.
- The Linux companion answers the descriptor and the Files wire, so a paired phone can browse a Linux session's project files.
- The tray's session feed poll decodes only the transcript lines appended since the phone's last poll, as the Mac's does (#380).
- A git call no longer leaves its process and two pipe descriptors behind, which ran a long-lived tray out of descriptors and crashed the Linux test job (#510).
- An owned session that exits no longer leaves its process and pipe ends behind on Linux, the same leak as the git one.
- The Linux companion answers a hook with the session's pid and pushes a "waiting on you" the moment a Notification lands, not on its next tick (#486).
- A Linux session that exits no longer keeps its timeline slot for the companion's lifetime (#486).
- The Linux companion answers the attention route, so settle, snooze and pin from the phone work against a Linux session (#486).
- The Linux companion serves the images behind a session's feed entries, at full size (#486).
- A phone outbox retry delivers once to a Linux session, under the same command receipts the Mac keeps (#486).
- The Linux companion reports its release number instead of "dev" (#486).
- The Linux control socket follows `XDG_STATE_HOME` when there is no runtime dir (#486).

### Mac
- A Cloudflare quick tunnel can front the T3 Code fork server's port (`fork_tunnel_enabled`, `fork_server_port` under Devices), and `infinitusctl status` reports its state and public URL for the fork's pairing QR (#572).
- swapd engine: a Gemini CLI fleet shows beside the Claude one when swapd reports it, its per-model quota as named gauges.
- swapd engine: a switch in flight keeps the previous active account on screen instead of flashing "no active account" (#476).
- The phone can open a terminal in a session's project over the mirror wire (terminal capability).
- swapd engine (preview): the app can run the new multi-provider engine beside cswap; ignite refreshes the account at once.
- The phone can browse and read a session's project files over the mirror wire (files capability).
- The project list and the composer strip read the branch from the repo's HEAD file instead of spawning git, so a checkout shows on the next pump (#346).
- A debug or fixture instance keeps its mirror snapshot in its own state dir instead of overwriting the app's (INFINITUS_MIRROR_SNAPSHOT).
- The past-session scan remembers each transcript's head instead of re-reading 200 of them every minute (#346).
- Clicking Infinitus in the Dock while Settings is open brings Settings back instead of the pop-out.
- Settings › Devices lists every phone that has paired — name, route, last seen, what it holds on this Mac — across relaunches, any number of phones, each with Forget.
- gcloud sign-in like AWS: a session whose `gcloud` credentials lapsed (user account or application default) shows the need, the phone or the Mac runs `gcloud auth login` and the session is told to continue (#367).
- The workspace window no longer spawns a git call per project on every fleet tick: branch names are kept a minute per folder and the session list is read once per refresh (#384).
- Settle, snooze and pin land on the session they name, not on whatever process reused its pid after a resume (#391).
- A transcript tail read costs a quarter of what it did: timestamps parse without a formatter and tool output splits on bytes, so a busy Mac spends less on every phone poll and list pass (#380).
- The team loop stops burning seconds every five minutes: a teammate's stats, live state, sessions and fleet docs are decrypted once per blob version instead of through a git subprocess each pass, and the header cache is rewritten hourly rather than on every pass (#346).
- Every team git call returns the moment git exits instead of up to 100 ms later, and a store pass lists each branch once: fetch, publish and the reader's tick spend less time waiting (#370).
- A session nobody has open builds its row's facts from the last 256 KB of its transcript instead of up to 4 MB, so a busy fleet no longer re-parses megabytes twice a minute; the thread you're looking at keeps the full window (#346).
- `infinitusctl team status|fetch|code|approve|decline|create|publish` on a Mac with the app running answer as the app (its identity, its store), and the other team subcommands refuse to mint a second identity beside the app's; `team status` fetches first and says when it is showing a cached roster (#354).
- The Mac idles near 0% again with the pop-out closed: the project list behind the phone's start sheet reuses its walk of past transcripts for a minute instead of re-reading ten thousand files on every refresh (#346).
- "Allow for this session" on a session the app runs itself reaches it as the wire's allow-for-session, not a Yes keypress plus the hook rule; terminal sessions still get the keypress (#430).
- A relaunch inside the hour reuses the machine pane's last tree sizes instead of walking 240k files again: about 3 CPU-seconds less per launch (#346).
- Launch and the hourly machine sample no longer burn ~40 CPU-seconds sizing the transcript, plugin-cache and claude-mem trees: the walk reads one size per file instead of a full attribute dictionary, ~12x faster on 240k files (#346).
- `infinitusctl` builds on Windows again: the POSIX signal calls behind owned sessions and the team's git feed are Darwin/Linux-only, and Windows probes and ends an orphaned child through its process handle (#406).
- `ictl` is the short name for `infinitusctl`: the same binary, shipped beside it in the bundle, and its usage text follows whichever name you typed.
- The phone's working Live Activity gets its tok/min pushed on its own beat, every 5 s by default and adjustable in Settings › Sync › Phone lock screen.
- Settings › Team's Syncing line stays one line: git's progress can no longer spill over the pane.
- Team stats days are keyed by the Gregorian date on every Mac, so a member on the Buddhist calendar counts toward today instead of the year 2569 (#409).
- Closing a chat window or switching workspace threads stops its transcript poll within a second instead of up to 25 s later (#399).
- A streaming session's transcript is read incrementally: each watcher tick parses the lines appended since the last, not the whole 512 KB tail (#346).
- The machine sample groups the process table once for all hook registrations instead of once per hook (#346).
- The resume tick probes the last 64 KB of a transcript before reading 512 KB, and a sub-agent's meta file is decoded once, not on every feed read (#346).
- The machine sample matches hook scripts to processes with a byte search instead of Foundation's `contains` (a second per sample on 70 hooks) (#346).
- The lapsed-sign-in scan over tool results folds bytes instead of Unicode-lowercasing and Foundation-searching each one — 49× faster per result (#346).
- The stats refresh keeps its decoded transcript cache for the app's lifetime and rewrites a caught-up corpus at most every 10 minutes — no more re-decoding 24 MB of JSON every 5 minutes (#346).
- A session's sub-agent folder is re-listed only when it changes or every 30 s, not on every refresh (#346).
- A watched thread's timeline rebuild decodes only the transcript lines appended since the last one instead of re-reading its whole 4 MB window (#346).
- The phone's session feed poll decodes only the transcript lines appended since its last poll, so a busy thread costs the delta instead of a fresh window every 5 s (#380).
- The stats cache leaves out every field still at its default and writes a day's hour histogram sparse, so the file is ~40% smaller and decodes faster at launch (#499).
- A session's sub-agent files are listed with their mtimes in one call instead of one stat per file, a third off every walk of a session with hundreds of agents (#346).
- A watched thread's timeline rebuild decodes only the transcript lines appended since the last one instead of re-reading its whole 4 MB window (#346).
- The transcript stats cache is per Claude config home, so a fixture or dev instance no longer replaces the real one and the next launch re-reads nothing (#346).
- A team publish walks its published copies in one enumerator pass instead of a stat per file, 0.9 s → 0.2 s of every five-minute pass on a 5,000-copy store (#346).
- One `INFINITUS_APP_SUPPORT` variable moves every file the app writes, so a dev or fixture instance never touches the real Application Support/Infinitus (#506).
- Settings › Display › Sort rows by gains Candidates: the active account first, then the rest in the order the engine would switch to them (#542).
- The Mac's session chat window decodes only the transcript lines appended since its last refresh instead of a fresh window of 200 items on every change (#346).
- The five-minute stats refresh sums again only the days a changed transcript touches instead of every file's, a second of CPU less per pass (#499).
- `infinitusctl hide settings` closes the Settings window; the e2e gate measures idle CPU with Settings open.
- `infinitusctl prefs` (and the phone route `GET /prefs`) lists every preference with its type, default, current value, Settings section and whether a change is live or needs a relaunch (#558).
- `infinitusctl prefs set <key> <value>` (and `POST /prefs`) changes one preference, refuses a wrong type or an unlisted choice, takes it live at once, and relaunches for an engine toggle (#558).
- `infinitusctl activities-token`, `client-activity` and `crash-report` take the JSON a phone posts to the mirror (`--body` or stdin), so a client on the control socket registers push tokens, leases and files crashes without the HTTP routes (#572).
- A push registration can say `layout: "expo"`, and its Live Activities then arrive in the expo-widgets envelope (one attributes type, the state as `{name, props}`, a deep link on start) with the same content the native card gets (#572).
- `prefs set update_auto_check` / `update_auto_install` (socket, mirror or iCloud sync) reach the running update checker at once instead of at the next relaunch (#558).
- Team publish: a transcript line runs a redaction regex only when it carries that rule's telltale text, so the per-publish redaction pass costs a fifteenth of what it did (#346).
- Resume: a session held by the gate is no longer marked as nudged when a tick resumes its neighbours, so later ticks still resume it once a fresh usage poll allows (#621).
- The project list's past-sessions walk (10k transcripts, ~1 s of CPU every minute) now runs only when a project directory or the live set actually changed, on a hundred-stat fingerprint (#346).
- `infinitusctl sessions` rows carry the session id, the account alias they run on, the start time and any pending sign-in need (`aws-login:<profile>`), for the fork's sessions list (#612).
- `infinitusctl show session <pid>` opens that session's chat window, and `nudge <pid>` sends it the resume nudge by hand, answering with the reason when it is not resumable (#612).
- `infinitusctl events` rows carry the event's kind (switch, limit, revival, nudge, team…) and an id, so the fork's toasts classify and dedupe without reading icons or text (#615).
- The stats cache holds each transcript-day's hour histogram as the few hours it covers instead of a full week of slots, trimming ~17 MB from the app's resident memory on a year of transcripts (#499).
- A headless session's expired AWS or gcloud sign-in is read off its stream the moment the command fails, so the phone's login alert no longer waits for the transcript scan (#402).
- The stats cache is written one transcript entry at a time, so each checkpoint's write no longer spikes the app by ~130 MB on a year of transcripts (#499).
- The quick tunnel (mirror and fork) ignores ~/.cloudflared/config.yml, so a named tunnel's ingress no longer turns every quick-tunnel request into cloudflared's own 404.
- A Live Activity push refused with BadDeviceToken is retried once on the other APNs gateway, so a phone build whose declared environment disagrees with its entitlement still gets its cards.
- The control-socket watchdog also checks that its own socket still answers, so a listener that died under the app is re-bound within a refresh instead of refusing every call until a relaunch (#637).
- The fork server can ride the companion's named Cloudflare tunnel on a stable hostname (`fork_tunnel_hostname`), so a relaunch no longer mints a fresh trycloudflare name under the phone (#650).
- `infinitusctl quit` ends the menu-bar app gracefully, and the status item menu gains "Open Infinitus" when the fork desktop app is installed (#654).
- Restart Infinitus (and a relaunch asked by a pref with restart effect) no longer wedges the app on a Mac in a team — the team's sign-off runs before terminate, as quit's does.
- Resume nudges leave SDK-entered sessions alone — the desktop app and the app's own sessions resume theirs (#648).
- `infinitusctl signin-begin|signin-status|signin-code|signin-cancel` run a fleet's sign-in with no window on the Mac, so the Infinitus desktop app can host the OAuth page itself (#677).
- The wall, workspace, session chat, revival countdown and playground windows are retired — the Infinitus desktop app is the client; the pop-out stays (#654).
- The About pane's Homebrew upgrade relaunches the way Restart does, so it no longer wedges a Mac in a team; write-effect control commands are logged by verb for the next incident.
- The desktop app's polls cost less on the Mac and no longer make `infinitusctl` answer "busy": read-only commands run alongside each other, timestamps share one formatter, and the engine keys' presence is read from the keychain once per run (#346).
- The engine's minute polls and repeated "no switch" lines no longer fill the Activity log.
- `infinitusctl events --after <id>` returns only the rows past that event, so the desktop app's poll stops re-reading the whole log (#346).
- The stats corpus leaves memory between passes nobody is watching — about 40 MB less resident on a year of transcripts while no stats screen is open (#499).
- `INFINITUS_DEFAULTS_SUITE=<name>` gives a dev or e2e instance its own preferences domain, so unbundled runs stop sharing (and clobbering) one another's settings (#690).
- The quick tunnel stands down while the named tunnel answers and comes back if it drops, so one public address fronts the Mac (#697).
- The app no longer dies silently when a login CLI or engine quits mid-write: SIGPIPE is ignored, so the write fails and is handled instead (#637).
- `infinitusctl activities-token --forget <deviceId>/<kind>` withdraws one push registration, so a phone that switches its alerts off stops getting them (#572).
- An enabled swapd engine runs its own `swapd auto` daemon under the supervisor, and the badge follows it once cswap is off (#475).
- With `priority_mode` set to `hold`, every fleet on `fleets` carries a `headroom` verdict (abundant/low with hysteresis on the active account's fullest window), so the fork can hold background threads while headroom is low (#616).
- The session namer no longer crashes the app when its Claude CLI quits before reading the prompt (#637).
- `infinitusctl perf` names each client's held lease scopes, so a stats corpus that stays resident says who is watching it (#499).
- `infinitusctl prefs` carries the popup intro and burn prefs under a new `animations` section with the speed's range, and the theme pref lists every theme id with its name (#747).
- The active account survives a swapd switch even on the app's first poll: swapd's own last-known slot carries it (#476).
- The supervisor drops swapd's `sleep` heartbeat like cswap's `poll`, so the Activity log no longer gains a line a minute (#475).
- The spend estimate (`cswap usage`) runs only while the cswap engine is on; with it off the Usage pane says so instead of showing stale numbers (#475).
- The popup and pop-out no longer keep the stats cache resident: the local client leases `stats` only while the Stats pane shows (#499).
- Mock mode's fabricated fleet also ships in swapd's shape (`tools/demo-swapd`), ready for the cswap removal (#756).
- cswap is gone from the Mac app: swapd is the one credential-swap engine (on by default), Add Account, re-login and the switch history run on it, and the cswap tab, spend estimate, push channels and uv installer are retired (#756).
- The control manifest marks which verbs take a secret on stdin (`stdin: secret|payload`), so a client never sends a credential to a verb that doesn't declare it (#747).
- Control verbs `lock on|off|now|relock`, `unlock`, `team-join`, `team-hostname` and a write token on `team-create` let the fork's Lock and Team panes drive the Mac, secrets on stdin (#747).
- `infinitusctl` reads a secret or body from stdin only when something is piped in, so a bare verb at a terminal no longer waits for Ctrl-D.
- Priority mode gains `interrupt`: the fleet's headroom verdict says `critical` where hold mode says `low`, so the fork can pause running background turns as well as new starts (#743).
- The app knows when it runs nested inside Infinitus desktop (`status` says `bundlePath`/`nested`): updates and Start at login defer to the desktop, a second copy yields to the one already running, the desktop's own threads are not announced twice, and `make-app.sh INFINITUS_BUNDLE_NAME` names the nested bundle and leaves the `infinitus://` scheme to the desktop (#777, #270).
- infinitus.run serves the phone app's universal link: the Devices QR points at `infinitus.run/pair`, which the app takes on a phone that has it and a browser forwards to the Mac's own pairing page (#724).

### Phone
- A thread's git sheet opens Review changes: the session's checkpoint timeline and turn diffs, from the sheet instead of the old session screen.
- Usage gains its cost tab: the engine's raw token cost for the period, a daily chart, per-account and per-model shares and the token totals, across every paired Mac.
- Home rows follow upstream: Working reads in the Mac's sky tint, a Mac with several accounts shows which one a session runs on beside the Claude mark, and settle, snooze and pin move the row as one transition.
- Settings gains Usage: each Mac's 5-hour, weekly and per-model limits pooled across its accounts, with quota left, pace, the next refill and a per-account detail.
- A thread no longer pulls you to the bottom while you read history: new rows follow only when you are at the end, and a scroll-to-end button appears beside the Working pill otherwise.
- A thread whose session exits keeps its rows under a "This session has ended." banner instead of saying Reconnecting… forever (#400).
- A thread's question card honors a question that withdrew the custom answer, drops the typed text once an option is picked, and refuses a multiple-choice custom answer that would read as two options instead of sending one the Mac rejects.
- Live Activity cards are keyed to their Mac's pairing, not its name, so two Macs sharing a name or a renamed Mac keep their cards apart; the Mac echoes the key into the cards it starts by push (#144).
- A gcloud login from the phone can be one tap: "Sign in here instead" signs in on Google's page in the app and the Mac's gcloud picks the login up by itself, no code to paste (#403).
- A gcloud login need reads as one on the phone — the account instead of a profile, gcloud's own sign-in page in the copy — and the phone tells the Mac which CLI to run (#367).
- A video picked from Photos reaches the Mac as the .mov/.mp4 it is (up to 20 MB) with its path in the message, in both composers, instead of one still frame; the chip shows its first frame with a play badge (#381).
- A long thread scrolls and refreshes without stalling: the feed's rows are derived once per update instead of once per row on every redraw; the Mac's chat window gets the same (#380).
- The new thread folds a finished turn's work behind "Worked for …", groups tool calls with a summary that opens in place, and labels each call the way the reference does (#223).
- The new session screens are on by default — Home list, thread, task sheet and settings sheet; the Appearance toggle brings the previous list and feed back (#223).
- Home orders threads as the reference does — pinned in saved order, then newest first, snoozed and settled shelves — and each row's swipes come from its state (#223).
- The new thread renders markdown the way the reference does — DM Sans body, bold in the strong color, mono inline code, fenced code in a bordered block with its language and a copy button, task lists, tables, rules (#223).
- The new thread list and thread screen hold the same session leases the previous screens held, so the Mac keeps computing facts and full timelines for what the phone shows (#223).
- The new thread screen derives its rows once per update instead of on every redraw, so long threads stop stuttering (#380).
- Home pages the settled tail ten rows at a time behind a Show more footer, and a long press on a row offers Settle, Snooze presets, Pin, Un-settle or Wake as the reference does (#223).
- A custom answer typed under a session's question now reaches Claude Code; it stands in for the picked options, as the reference does.
- Typing / at the start of a line in the thread composer lists the session's slash commands and skills to pick from, as the reference does (#223).
- Team actions on the phone (join, invite, request, file) no longer need the app lock turned on.
- Typing /usage-limits in a thread's composer shows the session's account and its Session, Weekly and per-model limits above the composer, answered on the phone without a turn.
- Settings → Appearance gains Text size: a slider from 11 to 22 pt that scales every session-screen font, 16 pt being the reference.
- A thread's Files pill opens the session's workspace: a searchable folder tree, a file's source with line numbers or its markdown rendered, and Add to message drops @path into the composer (#223).
- The Files tree is built off the main thread and a search re-derives its rows once per keystroke instead of once per redraw.
- A Files image (png, jpg, gif, webp, heic) shows as a picture with its size, tap for full-screen, once the Mac serves image bytes (#223).
- A file's source on the phone splits lines and words its limit strip the way the Mac's Files tab does (CRLF files no longer render as one line).
- The thread header's Terminal pill opens the session's shell once the Mac hosts terminals (#507): SwiftTerm, a keys row (ctrl, esc, tab, arrows, paste), a stream that reconnects where it left off.
- Follow Mac carries the popup's sort mode, so the phone lays rows out by candidates when the Mac does (#542).
- The Terminal's keys row now rides the keyboard, as in T3: it appears with the keyboard and a round keyboard button bottom-right brings both back.

## 0.4.4-alpha.2

### Mac
- Team Nearby no longer depends on the phone switch: a discoverable Mac or a team member keeps the LAN listener up by itself, and phone connections are refused while "Serve the fleet to my phone" is off (#356).
- A click into an account's name field focuses it at once; only the drag handle starts a reorder now, so the row no longer holds every click until the mouse comes up.
- Stats folds run off the main thread, so a refresh no longer freezes the window for a third of a second.
- Ignite says what it did: the plan line reports "<account>'s window started — resets 3:20 PM" (or the failure) for ten seconds, the armed "Sure?" state is a solid orange pill, and the account's usage refreshes right away (#338).
- The Activity log and `infinitusctl events` survive a relaunch: the last hundred events come back from the durable log at launch (#338).
- The wall honors the biometric lock: while the app is locked it shows the lock, not the sessions (#55).
- `infinitusctl` retries for a second while the app re-binds its control socket, and says which error it hit instead of a flat "not running" (#265).
- A freshly added account shows its email in Settings › Accounts before you name it.
- "Waiting for the token" shows what the sign-in CLI is saying, and a rejected code comes back to the field with the reason.
- The "Almost there" setup card no longer clips the popup's toolbar, names your account once, and explains the AI-agent brief under its button.
- A sign-in code Claude rejects (half-copied, or a failed exchange) comes straight back to the paste field with the reason, instead of waiting forever.
- The setup steps (install the engine, add the first account) show on a solid background instead of glass.
- The private sign-in window keeps your Google login across accounts, so adding or re-logging an account skips the email field.
- The Mac serves a browser page for machines without the app — sessions list, chat with a session, Start a session — at the "Copy Browser Link" address in Settings › Devices (#151).
- Click a session in the sessions card to chat with it in its own window: the live transcript, a composer, and its permission and question prompts answered from the Mac (#151).
- Settings › Machine shows on dev builds and stays hidden on releases.
- Fewer stray notifications: "all sessions finished" needs ten minutes of work first, its stretch and the last-alive warning survive a relaunch, and engine housekeeping events no longer post banners (#231).
- Team members say when they joined, on their row and in their detail; a removed member still readable says when they were removed; `team members` gains `joined` (#219).
- Settings polish: every engine error reads as a sentence, the search highlight fades in and out, Machine labels share one casing, and a `-mock_mode YES` dev instance shows mock accounts (#249).
- Team publishing reuses the Stats scan instead of scanning every transcript a second time, which had taken the app to 5.5 GB (#251).
- Settings › Accounts leads with Add Account, shows Sign In Again only on the account that needs it, and renames an account in its own field, Tab moving to the next.
- Randomize Names can be undone for 30 seconds.
- Regenerating the pairing token, stopping rotation, signing in again, forgetting a stored key or token, and removing a push channel, a profile or a crash report all ask first.
- Settings › Devices puts one QR code and one address up front, with the rest behind Other addresses.
- Every icon button in Settings says what it does and to which account, and an engine error now reads as a sentence with a next step.
- Settings' sidebar is a real list: arrow keys, type-select, a focus ring and VoiceOver names, grouped into General, Accounts, Dashboards and Engines.
- Settings search finds a setting by its own label, opens its pane and flashes the group it lives in; ⌘F jumps to the field.
- The Settings window is called Settings and says which pane you're in.
- Display is five named groups — Menu bar, Popup, Fleet wall, Sessions, Refresh and startup — each with a footer that says what the setting costs.
- The popup's headroom sorting moved to Settings › Display, where the rest of the popup's appearance lives.
- Theme cards show the whole theme instead of hiding half of it in a sideways scroller, and name two accounts the way that theme would.
- Utilization says what its gauge glyphs mean, and its run-rate methodology moved under "How this is measured".
- The Stats tiles fill their last row instead of stranding one tile beside three empty cells.
- About has its own Software Update group, and says "Scripted (Notification Center unavailable)" instead of naming the tool it fell back to.
- The tokens/minute chip speaks the theme — mana/min, baud, knots — with its own icon, on the Mac, the phone, the widgets and both theme previews (#218).
- Settings › Accounts backs up every cswap account to one file and restores from it, asking before it replaces anything (#229).
- All accounts limited: the one that revives first floats to the top with a themed pulse and its own hh:mm:ss countdown inside the revive lead, on the popup, pop-out and the phone's rows.
- Settings › Notifications sets the revive lead (default 10 min): how far ahead of an exhausted account's reset its row counts down live and the phone's reset alarm fires.
- Phone messages and resume nudges reach sessions in every permission mode again: Claude Code 2.1.263 holds a peer message that claims a different permission class than the receiver's, so the app now asserts the session's own (#213).
- "All accounts are exhausted" notifies once per outage and honors its toggle — the engine's ten-minute re-probes no longer repeat it.

### Team (preview)
- An invite code from either leader of a two-leader team joins, whichever leader last edited the roster — the join walks the roster's signed history back to the code's leader (#55).
- Transcripts publish to their own branch per member, fetched only by the teammates they are shared with: every device's routine sync and a new member's first load stay in the kilobytes (#321).
- Requesting to join fetches only the roster and the requests, not every member's transcript history — a join that pulled 1.3 GB now moves kilobytes (#321).
- A slow store never looks hung: Team shows git's own progress, a stalled fetch or push times out with a message, and Approve no longer waits behind a running publish.
- Team actions no longer wait for biometric unlock: create, join, approve, invite, grants and hostnames work with the lock off.
- Nearby no longer lists this Mac as a stranger, re-advertises your role right after you create or join a team, and says when the LAN mirror is off.
- Saving the Cloudflare token and giving a hostname sit behind biometric unlock, like grants (#220).
- Team publishing and fetching run git directly instead of through the macOS xcrun shim, about a quarter faster per call.
- A leader can give each member a stable hostname — a Cloudflare named tunnel under the team's zone, minted from Settings › Team or `infinitusctl team hostname give`, started by their Mac on its next fetch (#220).
- Team session control, driver side: drive a teammate's granted session from their detail on the Mac or with `infinitusctl team send|approve|mode|tail` — over LAN, a tunnel, or the store on their next fetch, each command answered with its lane and outcome (#220).
- Team session control on the Mac, grantor side: grant teammates view, send, approve, mode, resume or key on chosen sessions from Settings › Team or `infinitusctl team grant`; commands arrive at the mirror server, every one is audited, and the sessions popover says who is driving (#220).
- Team session control, core: grants, sealed command and ack envelopes, the verification pipeline and the control routes land in InfinitusCore with tests; nothing is mounted yet (#220).
- Team store hardening: `--team` ids are one path segment, git's stdin is fed without a pipe deadlock or SIGPIPE, the CLI reports encoding failures instead of exiting 0, garbled signer keys read as a bad signature (#55).
- A teammate's fleet — every account with tier, state and headroom — shows in their detail on the Mac and the phone, with a Fleet share row (default: leaders) and a headroom board for leaders (#221).
- A removed teammate's files stay readable up to the moment they were removed, and only later ones are ignored.
- Creating a team refuses a remote that already has content.
- A join the store refuses leaves no credential on this Mac.
- A publish that lost a push race is told apart from one that lost the network.
- The team store ignores an inherited git environment, and clears stale git locks a killed publish left behind.
- The team store reads only its own branches, and a rebuilt mirror re-lists instead of failing.
- `infinitusctl team` masks credentials in its errors, lists envelopes without decrypting them, and checks `--team`.
- A publish seals its batch to disk instead of holding it in memory, and Settings › Team says how much of a big catch-up is left.
- `infinitusctl team leave [--rotate-identity]` leaves a team and can mint a fresh identity on the way out.

### Sessions
- A nudge into a session that has run tools for hours is no longer held by Claude Code as "did not attest its permission mode": the mode comes from how the session was launched when its transcript tail has none.
- When a sign-in lands, a session still stuck in its own `aws login` is released so its command returns now, and the continue nudge tells it not to log in again (#275).
- The Mac chat window wears the phone's chat header — Compact, Stat strip or Game HUD, chosen in Settings › Display › Sessions (#151).
- A question with several parts from a session the app runs shows every part on the Mac window, the phone and the browser page, with one Send that answers them all (#151).
- A "needs AWS login" line met by a sign-in outside the app clears on its own: while it shows, the app asks the CLI every five minutes whether the profile works (#313).
- An `aws login` the app left running when it relaunched is killed at the next launch, and a login past its ten minutes is killed for good — a leftover held the credential broker's lock and failed every caller on that profile (#274).
- A session's AWS-login need reaches the popup and the phone within seconds of the failed command, not at the next fleet poll.
- A headless session shows a plan as the plan when Claude asks to leave plan mode, not as JSON (#151).
- A headless session that hits a usage limit says so in its feed, with the window and when it resets (#151).
- Photos and screenshots sent to a headless session reach Claude as images (#151).
- Interrupting a headless session never leaves it stuck on "busy": the turn closes after five seconds if Claude Code doesn't (#151).
- A headless session's permission prompt reaches the phone, the browser page and the Mac window the moment it parks, instead of up to two seconds later (#151).
- A headless session's row says busy, idle or waiting like any other, and wears a "headless" chip, instead of reading "unknown" (#151).
- "Ask every time" is a permission choice on both start forms and in profiles: every tool asks, even the ones Claude Code would allow on its own (#151).
- A headless session left behind by a crashed Mac app is stopped at the next launch instead of running on unattended (#151).
- Quitting the Mac app never hangs behind a stuck headless session: a child that stops reading its input is terminated instead of waited on (#151).
- Clicking a session row in the popup's footer sessions card opens its chat window again, with past sessions and the driving line, like the rail's card.
- A "needs AWS login" line met by a login that finished before the Mac app relaunched no longer comes back as unmet after the relaunch.
- The Mac popup's session rows take their dot and word from the same facts as the phone — a raised hand for an approval, a question mark for a prompt, snoozed and settled rows dimmed (#223).
- The Mac only computes per-session facts for sessions someone is watching: the phone leases the list, the open feed and the stats tab every 25 s, and the Mac's own popup, pop-out and chat windows count too (#223).
- The browser page draws the timeline rows too — tool groups and folded turns open in place (#223).
- The phone and the Mac chat window draw the new feed: tool runs as one line to open, finished turns folded behind "Worked for 13s", one live row while Claude works (#223).
- Session timelines reduce to feed rows: grouped tool runs, folded turns, one live row while Claude works (#223).
- Sessions ship a T3-shaped timeline — turns, messages and tool activities with stable ids — next to the flat feed, the base for the new phone and Mac feed (#223).
- Start a session headless — no terminal; Infinitus runs it and the Mac window, phone and browser page are its chat — from the popup, the phone, or as the default in Settings › Display (#151).
- The Mac can own a Claude Code session outright — no terminal — and answer its permission prompts and questions from the phone or the popup (#151).

### Phone
- Settings › Appearance › "New session screens" (off by default) opens a session as a chat thread over the live timeline route (#223).
- The new thread's composer attaches photos, camera shots, files and pasted images, and grows when focused (#223).
- The new thread answers a permission prompt or a question from a card over the composer — allow once, allow for the session, decline, or every question's answers in one Submit (#223).
- With the new screens on, + starts a session from a task sheet: pick a project, say what to build, choose the Mac, engine and permissions, send (#223).
- The new thread's gear opens thread settings — permission mode, settle, snooze, pin, stop the turn — and its git pill shows the branch with the actions to come (#223).
- With the new screens on, the sessions list is a flat thread list — project, title, branch · Mac, a status word or age — with snoozed and settled shelves and a search pill (#223).
- With the new screens on, Home's ⋯ opens Settings as a sheet — Macs, Appearance, Dictation, Screenshots, Notifications, Team, About as card rows (#223).
- The new thread's composer capsule, its distance from the last message and the reply inset match the reference to the pixel (#223).
- A send the phone retries lands once: the Mac answers the retry with the first reply, and a turn you stopped keeps its late input out (#223).
- Swipe a session to pin it, settle it or snooze it an hour (long-press for "until tomorrow"); pinned rows lead, snoozed and settled ones sit dimmed at the tail (#223).
- Session rows take their dot and word from the host's facts — a raised hand for an approval, a question mark for a prompt, the plan's "2 of 5" under the row — and the chat header gets a stop button while Claude works (#223).
- Closing the keyboard on a session chat drops the composer straight back to the bottom instead of leaving it floating mid-screen (#294).
- Tapping a "Fleet on a Mac" widget opens the sessions list at that Mac's section (#144).
- A "Fleet on a Mac" widget joins the Fleet widget: pick which paired Mac it shows in the widget's editor (#144).
- Every paired Mac gets its own Live Activities: a working card and a revival countdown per Mac, each kept moving by the Mac it belongs to (#144).
- The share sheet's suggestions row lists sessions from every paired Mac, each named with its Mac (#144).
- Share → Infinitus lists the live sessions of every paired Mac, each row naming its Mac, and posts to that Mac (#144).
- "Start a session on <Mac> in Infinitus" works from Siri and Shortcuts: the Mac is a picked parameter, and blank means the one the start sheet would pick (#144).
- Team members say when they joined, on their row and in their detail (#219).
- Face ID or the passcode can lock the whole app — on launch and on return from the background — not only the Team tab (#212).
- Settings' theme chooser shows every theme as a live row — its gauges, spend line, status word and tab bar — and the Theme row carries its colors.
- Pace fire, content entrance and title flourish are picked from tiles that show the effect instead of a menu of words.
- The pairing token is covered until you tap to reveal it.
- Forgetting a paired Mac asks first and says what it costs.
- Settings leads with the Mac connection: with nothing paired, scanning the Mac's QR code is the first thing on screen.
- Every group in Settings explains itself in a footer, and the Mac's addresses are labeled and editable.
- Updating the Mac from the phone shows its progress and says plainly why when it fails.
- The chat header follows Dynamic Type in all three styles; the Game HUD stops growing at the second accessibility size (#209).
- Other Macs: their sessions and past sessions never reach the primary by mistake, and "+" and Past sessions open once any paired Mac has answered (#215).
- The all-limited Live Activity counts down to the real revival instead of 31 years out, and every surface picks the reviver by parsed reset date, ignoring implausible ones (#226).
- Review changes says why there is nothing to review — checkpoints off on the Mac, a folder outside git, or no prompt checkpointed yet — instead of a caption nobody saw (#214).
- A message Claude Code held instead of delivering shows in the chat as a marker, with where to review it (#213).
- A phone showing the revival countdown skips the duplicate all-dead alert, and a working activity starts silently.

## 0.4.4-alpha.1

### Stats
- Stats show processed tokens, cached vs uncached input, cache writes and the estimated cache savings, per model and engine.
- The activity tables read the ask off your own message — "debug the crash" counts as debugging even when the tools only edited — and the plugin's UserPromptSubmit hook refreshes a session the moment a prompt goes in.

### Phone
- Parked sessions: with the Mac unreachable the phone keeps the last fleet and transcripts, queues one message per session and delivers it once the Mac is back (#168).
- The phone pairs with more than one Mac: other Macs' fleets and sessions show under their name, and any of them can be made primary from Settings › Devices.
- Other Macs' sessions open like the primary's: transcript, replies, approvals, checkpoints and queued messages go to the Mac the session lives on (#144).
- Other Macs park too: their fleets, sessions and transcripts stay on the phone while they're away, and the "+" sheet and Past sessions can start a session on any paired Mac (#144).
- The Sessions list wears the theme: session names in the theme's accent, state words in their state color.
- The share sheet's session picker lists waiting sessions first and names each one by session · repo.
- The Game HUD bars' cool glow (usage behind pace) is a real glow now, scaled to the bar, instead of a tinted rim.
- The chat composer's placeholder speaks the theme's language too ("Send word…" in the Wild West, "Codec open…" while dictating in Metal Gear).
- Allow… on a permission card offers "Allow for this session": the Mac remembers the tool (Bash by command verb) and the plugin's PreToolUse hook skips that prompt for the rest of the session.
- The Sessions tab's clock button lists every session the Mac has ever run, newest first and searchable; swipe Resume reopens one in its folder and lands you in its chat.
- Start a session picks its permissions: Supervised, Auto-accept edits, Auto or Full access, passed to Claude Code as its permission mode.
- Start a session offers the Mac's saved profiles as chips; one tap fills folder, engine, permissions, model, system prompt and first prompt.
- A session started from a profile or in a permission mode says so on its row ("Review · Full access"), on the phone and in the Mac popover.
- Swipe or long-press an account to star it or pause/resume its rotation from the phone; on the Mac, right-click the name in the popup for the same, and a paused row shows a play button to resume.

### Mac
- Infinitus is alpha software from this release on: the version reads 0.4.4-alpha.1 in About, `infinitusctl status` and the phone's Settings.
- An AWS sign-in that lapses inside a sub-agent shows up on the parent session — key badge, Sign in row, push — and the continue nudge after signing in goes to the parent.
- A dice button on each Settings › Accounts row re-rolls that one account's name to a fresh themed one nobody in the fleet wears; `infinitusctl randomize-names <fleet> <n>` does the same.
- Tab and Shift-Tab move between the account name fields in Settings › Accounts, and a click lands the caret at once.
- Sessions whose sub-agents hit a limit get a nudge that the swapped-in account has headroom, so they stop waiting for the reset.
- When a revival countdown ends the Mac asks the engine again right away (three tries a minute apart) instead of waiting for the next poll.
- "<account> is back" notifications, with "reset early" when Anthropic reset before the advertised time and "all accounts are back" when the whole fleet returns (Settings › Notifications).
- `/infinitus:handoff <session>` passes the current task and its context to another live session through the plugin.
- Live Activity pushes drop a phone token from before the bundle id move instead of failing on it every minute.
- "Needs AWS login" banners no longer repeat after a relaunch, and every banner's headline is now its subtitle.
- The Game HUD chat header's bars play the Fleet card's effects: pace fire, the cool halo, HP drops, Lucky 7s, the switch, death and revival flashes.
- The phone raises its own alarms, no push service needed: an exhausted account's limit lifting in 10 minutes, and the account the fleet just swapped to; off in Settings › Notifications.
- Settings shows the Mac's and the phone's versions, can trigger the Mac's update, and says when a newer phone build is out.
- Past sessions: the sessions popover lists the newest transcripts with a Resume button, and `infinitusctl past-sessions` / `resume-session <id>` (also MCP tools) do the same from a terminal or another session.
- Settings › Profiles saves named ways to start a session (folder, engine, permissions, model, appended system prompt, first prompt); `infinitusctl profiles` / `profile-set` / `profile-remove` manage the same list.
- Every prompt checkpoints the repository as a hidden git ref (with the plugin; Display › toggle): `infinitusctl checkpoints <session>` lists them, `checkpoint-diff` compares two or one against the working tree, `checkpoint-restore --yes` puts the files back and keeps a backup checkpoint; the sessions popover's Checkpoints section shows a session's timeline with Restore; the phone shows the timeline (session detail › Checkpoints) with each checkpoint's diff and Restore.
- A running session's permission mode can be widened from the phone (session detail › Permissions) or `infinitusctl session-mode <session> <mode>`; the plugin's PreToolUse hook answers from it and the row chip follows.
- Review a turn's changes from the phone: the chat's Review button (or a checkpoint's diff) lists the hunks, a tap comments one, Approve / Request changes sends the review as the session's next message.
- A profile can list tools its sessions run without asking (Settings › Profiles, `profile-set --allow "Edit, Bash git"`); the plugin's PreToolUse hook honours them from the session's first tool call.
- Siri's and Shortcuts' Start a session take a profile name: its folder, engine, permissions, model and prompts apply.
- Start a session from the Mac too: the sessions popover's Start a session takes a profile chip, folder, engine, permissions and a first prompt.
- Fork a session: Past sessions (Mac popover, phone) and `infinitusctl resume-session --fork` continue a transcript under a new session id, the original untouched — live sessions included.
- The Mac's Checkpoints section shows a checkpoint's diff against now (the stat inline, the patch a Copy away).

### Team (preview)
- Team publishing and fetching run git directly instead of through the macOS xcrun shim, about a quarter faster per call.
- Team: a leader invites a discoverable Mac over the local network, and the invitee accepts from Invitations.
- Team: the phone's Nearby — scan the network, ask a leader to join, invite a Mac, accept an invitation.
- `infinitusctl team nearby invite`, `team invites`, `team accept` and `team ignore` do the same from a terminal.
- Share a kind with Nobody and it never leaves this Mac (`infinitusctl team share transcripts off`).
- Pick which recent sessions' transcripts are shared.
- A publish shows its progress in Settings › Team, and quitting stops it after the current batch.
- The plaintext copies of what you published are capped at 1 GB, oldest transcripts first.
- A failed team create leaves no half-made team behind.
- A git push with chatty progress output no longer hangs the publish.
- Reading the team store remembers each file's header, so a refresh pass reads only new files and the app's memory stays flat.
- A publish sends transcripts only from sessions active in the last two days (stats keep 30) and pushes in 200 MB batches, saving its place after each, so a huge history can't stall or crash it.
- An invite link's request now proves the invite without carrying its secret, so a copied request can't ride someone else's invite; invited requests are approved automatically again.
- `infinitusctl team-create --remote <url>` takes the URL as written.
- `infinitusctl team create --as <name>` names you as the team's founder instead of "Leader".
- Settings › Team: create or join a team, approve requests, see every member's latest publish, today's effort and blockers, and open their Stats and transcripts — the Mac fetches and publishes every 5 minutes.
- Settings › Team: pick which audiences see each kind of your own data, and which project folders publish at all.
- Invite links (QR, copy, share sheet, `infinitus://join/…`) approve the one request they were minted for by themselves once Settings › Team's auto-approve switch is on (on by default); team codes need a tap.
- The Mac deletes its `now.json` from the team store on quit, so teammates stop seeing it "on".
- `infinitusctl team-status|team-create|team-code|team-fetch|team-publish|team-approve|team-decline` drive the app's team over the control socket, and the phone's snapshot carries the same view.
- Leaders see the team: per-member comparison for a period, leaderboards by spend, tokens, commits, PRs, lines, messages, tool calls, waiting time and sessions, who works in which repo, a blockers board, cost by member / model / repo, the hours heatmap and who's on now (`infinitusctl team members --period|insights`).
- Leaders publish the team picture to everyone (`team aggregates publish`), with per-member rows only when the roster's members-see-each-other policy is on, and `team policy` sets that and whether new requests are accepted.
- `infinitusctl team identity export|import` seals your identity with a passphrase (PBKDF2 600k + ChaChaPoly, the same file on every platform), `identity recovery --show` prints the 8-group recovery key, and either restores the same kid on a new machine.
- The site serves the passkey relying-party file for infinitus.run, and a release built with a provisioning profile carries the associated-domains entitlement the passkey identity needs.
- Leaders get Insights in the Team pane: a member comparison, leaderboards by metric, repos, a blockers board, cost by member/model/repo and an hours heatmap; the team picture is published hourly for members.
- Nearby in the Team pane: a Mac on the same network asks a discoverable leader to join, and leaders file network requests for approval.
- Policy in the Team pane: close requests, or let members see each other's detail.
- The recovery key (after Touch ID), a passphrase-sealed export and an import live in the Team pane; the export file is created owner-only from its first byte.
- Quitting waits, briefly, for the team to be told you're gone, on every quit path.
- The phone has a Team tab: roster, requests, invite links and team codes, a teammate's stats and sessions, their shared transcripts, and the leaders' team picture — approve, decline and join from the phone.
- The phone's Team tab locks behind Face ID / Touch ID (Settings › Team); joining from the phone needs the lock on.
- Every theme names the Team tab in its own words (Guild, Crew, Clan, Unit, Org).
- Docs: a README Team guide, and systemd and Task Scheduler timers for Linux and Windows members (`packaging/linux`, `packaging/windows`).

## 0.4.3

### Stats
- Stats reads Codex CLI transcripts too, with two more effort tables, per engine and per effort setting — one full rescan on first refresh.
- Where the effort went: minutes, tokens and spend per activity (review, tests, plan, debugging, browser, simulator, explanations, coding) and per model, on the Mac and the phone — heuristic labels, one full rescan on first refresh.
- Tokens/min records: every day's peak minute, the all-time best and the days it fell, a 30-day sparkline and a week-over-week trend, on the Mac and the phone — one full rescan on first refresh.

### Fixes
- Machine flags a hook whose install keeps dying and retrying — the temp directory growing by pip leftovers every hour, named by the hook that owns the running pip.
- A refresh that carries no usage for an account no longer counts as a revival or a death, so the "is back — reset early" and "hit a limit" pair from one missing sample is gone.
- Machine names who filled the temp directory (pip, Python tempfile, mktemp) and flags a tool that registers several commands on one event, which spawn on every call.
- A resume nudge after an account switch waits until the new account has held for 30 s and been polled alive since, and its retries stop when the engine switches again, so a flapping engine no longer burns three nudges in a minute.
- The idle-session note is sent once per session, app relaunches included.
- `infinitusctl status` and the phone show the Mac build's real git sha instead of "dev".
- Machine › Reclaim also clears abandoned pip and Python tempfile directories older than an hour, and finds open files without walking the temp directory (which is what hangs on a loaded Mac).
- Settings › Machine warns once per hook owner, names the owner of a shell-conditional hook, and can kill a hook's live instances (`infinitusctl machine-hook kill <owner> --yes`).
- Stats scan parses transcripts 4.6× faster (byte-level line scanning, no regex on tool results) and decodes the cache once per backfill instead of every pass.
- Tokens/min records: the day's minute buckets survive the stats cache, so the peak is the day's real busiest minute, not the last scan's.
- Stats count workflow sub-agent transcripts (`subagents/workflows/…`), which were invisible to tokens, cost and peaks.
- AWS logins survive a Mac relaunch, and a need that failed just before a launch still reaches the phone.
- A session stuck behind the credential broker's refresh lock (another process sitting in `aws login`) now shows the AWS login card too.
- A session whose check kept only the broker's "Fix: aws login" line (a `| tail -1`) shows the AWS login card too.
- Haiku session names now cover the sessions Claude Code named itself (`limitless-bf`, `banyan-51`…).
- Phone dictation never sits on "Translating…": a missing language pack asks to download, and after ten seconds the take goes out as spoken.
- A chat opens in well under a second on sessions with hundreds of sub-agents; the Mac read every sub-agent's log per request and the phone gave up after three ("the Mac didn't answer").
- The phone's composer no longer floats mid-screen after the keyboard is dragged away.
- Mac notifications are titled Infinitus, not the engine's name; engine update notices name the engine in the body.
- A chat swipes back from anywhere on the screen, not only from the left edge.
- The terminal's own "[Image: original …]" note after a screenshot is read no longer shows as a message you sent.

### Crash reports
- The phone app and the Mac app report their own crashes into Settings › Sync, nothing leaves your machine, and any report can go into a session's chat for triage.
- The Mac app leaves a lifecycle trail in the unified log — launch, who asked it to quit, signals, uncaught exceptions — so a silent exit has a trace.

### Accounts
- Randomize names: every account gets a fresh name from the current theme's pool (Settings › Accounts, or `infinitusctl randomize-names`).

### Mac
- The plugin's MCP server: `fleet_status`, `list_sessions` and `session_message` tools in every session, plus `/infinitus:status`; `infinitusctl sessions` and `infinitusctl send <pid|name>` for scripts.
- A Claude Code plugin (`infinitusctl plugin install`): its hooks push a permission or question to the phone the moment it appears and refresh the fleet when a turn ends.
- Settings › Sync names this Mac for the phone, widgets and crash reports; the default drops the " (7)" macOS appends after name collisions.
- Compact account rows no longer run under the cash column.
- Releases are signed with a Developer ID and notarized: no more right-click → Open on first launch.
- Bundle ids move to `run.infinitus` and `run.infinitus.mobile`: settings carry over; notifications, login item, proxy key and phone pairing are asked once more.
- The menu bar item follows the theme — the loop in its color, the theme's icon beside it — and glows on a switch, a death or a revival, with an ember breath while the active account burns (Settings › Display).
- Capture Screen for a Session… in the menu-bar menu: pick a region or window, choose a session, add a note, and it lands in that session's chat like a phone message.

### Phone
- Start a session from the phone: + on the Quests tab picks a repository, the engine and a first prompt, and the Mac opens it in a cmux workspace or Terminal; Siri and Shortcuts have "Start a session in Infinitus".
- The working Live Activity follows an account switch when the app opens, and a card nothing has reached says "out of date".
- A lighter chat header: compact by default, or a stat strip with mini gauges (Settings › Appearance › Chat header).
- A capture of the app — the capture button in a chat, a shake anywhere, or a screenshot the phone just took — lands in the composer as an attachment so you can say what it's about.
- The Game HUD header draws every window as a bar, the models' too, and one + button left of the text holds every attachment: capture this screen, photo library, camera, files, paste.
- The phone app is called Infinitus on the home screen and in search.
- A session that comes to need an AWS sign-in raises a notification on the phone, tap to sign in, and the Quests badge counts it.
- The phone build carries the push entitlement, so Live Activities and alerts move with the app closed once the Mac holds an APNs key (Settings › Sync).
- Home-screen and lock-screen widgets in the fleet's theme: the active account's windows as your theme names and colors them, what's waiting, and the revival countdown when every account is limited.
- The phone's app icon follows the theme: a crown for RPG, a snake for Metal Gear, a planet for Cosmos… the stock loop for Off and custom themes.
- Share → Infinitus from any app sends images, files, a link or text into a session with a note, picked from the Mac's live list, without opening the app; your sessions sit in the share sheet's suggestions row.
- A message from another session shows as "Message from @name" with a preview, the full text a tap away.
- Your own turns render Markdown too.
- Live Activities are back on the lock screen and Dynamic Island.
- The tab bar shrinks to its icon as a list scrolls, Safari-style (iOS 26).
- Gauges hold still on open and on tab switches; Settings › Replay intro plays the entrance on demand.
- A third chat header, Game HUD: a ringed portrait with the level on its rim, a name plate, HP/MP-style bars and a buff square per model, all in the theme's colors.
- Loading, empty and "looking for the Mac" placeholders speak the theme, with the theme's icon in motion.
- Settings › Chat header previews every style live, in the current theme.
- The Game HUD header is a glossy unit frame now: the portrait rides the panel, the bars carry a pace tick.
- Live Activity: the next account and the "then …" line are readable on the Lock Screen's dark card.
- AWS login: the card shows the profile's account id and IAM user name, tap to copy.
- AWS login: the in-app sign-in page gets the account id and user name filled in.

### Team (preview)
- Team publishing and fetching run git directly instead of through the macOS xcrun shim, about a quarter faster per call.
- `infinitusctl team` creates a team on any git remote and exchanges end-to-end encrypted files between members (create, code, request, approve, publish, read).
- Nearby: a discoverable Mac or Linux box shows up to teammates on the same network, and `infinitusctl team request --nearby <kid>` sends a join request straight to a leader — no code to paste.
- Settings › Lock puts the pop-out and Settings behind Touch ID (password fallback), re-locking at once, after 5 min, after 1 h or on sleep; teams need it on.
- Members publish their stats, live state, session index, redacted transcripts and crash summaries to the audiences they pick, with per-project exclusions (`infinitusctl team share|exclude|publish|members|member`).

## 0.4.2

### All accounts limited
- **Floating revival countdown.** When every account is limited, a small
  always-on-top panel shows who recovers first, a live countdown and
  the sessions waiting to resume. Settings → Display to turn it off.

### Forecast
- "Binds at", "all accounts out" and the battle plan no longer drift
  later between polls.

### Phone
- **Continue a stopped session** from the phone — one button, whatever
  stopped it (a limit, a crash, a closed terminal). It shows only when
  the turn ended without a final answer; after one, the composer is
  the way on.
- **The whole conversation stays readable.** A pasted screenshot no
  longer pushes everything before it out of a session's chat.
- **Sessions is home.** The app opens on what's waiting for you, with a
  badge for how many; the Fleet tab opens with the active account, who's
  next and how many sessions are working.
- **Safer approvals.** A permission request is a card pinned above the
  composer with the full command; Allow asks once more, Deny is plain,
  and the phone taps back when it lands. Questions pick, then send.
- **Pairing starts on screen**: the empty Fleet tab scans the Mac's QR
  code, and says so when it's paired.
- Cleaner feed: tighter tool rows with errors in red, a loading and an
  empty state, "offline" up top where you can see it, and an ⓘ button
  to the session's details. Plain words for status; no process ids.
- Honors Reduce Motion; bigger tap targets and labels for VoiceOver.
- **Dictate a message.** A mic in the composer; on-device, no server.
- **Dictate in any language.** Long-press the mic (or Settings →
  Dictation) to pick the language — Vietnamese included. A non-English
  take is translated on the phone (iOS 18, nothing leaves it) into an
  editable English draft, with a chip to peek at what you said; or send
  it as spoken with a note asking for an English reply, so the session
  stays English. The recognizer is handed the session's names and
  tools so "commit", "PR" and file names survive a Vietnamese take.
- **Paste an image** from the clipboard, straight into the chat — the
  keyboard's "Paste from Screenshots" chip and the edit menu both work.
- **Notifications straight to the phone** (issue #3) — every alert the
  Mac posts, no Slack or Telegram in between. Ships once the phone
  build can register for them.
- Idle sessions show their names, not just the busy ones.
- **Pictures in the feed.** An image pasted in the terminal or sent
  from the phone shows as a thumbnail in the message; tap for full
  size. Images inside tool results stay text.
- Tool runs stay grouped through errors, with an error count on the chip.
- **The theme names the phone.** Tab bar icons and names, the screen
  titles and every session's status word come from the theme — RPG
  sessions are Questing, Resting at camp or Awaiting orders under
  Quests / Party / Inventory. Custom themes set `sessionWords`,
  `tabLabels` and `tabIcons`; Off keeps the plain words.
- **Unnamed sessions get a name.** Claude Haiku titles any session you
  haven't named from what it's working on, and re-titles it as the work
  moves on — in the sessions list on the Mac and the phone. One short
  Haiku turn on the active account; Settings → Display to turn it off.
- **Snappier chat.** A sent message shows in the feed at once, marked
  until the session reads it; a reply that streams in lands as it is
  written instead of up to two seconds late; coming back to the app
  refreshes the feed immediately; and on the Mac a message being typed
  into a terminal no longer holds up every other phone request.
- **A header of its own on a session's chat.** Back, the session's name
  and state (tap for its details), and the account's own Fleet row —
  glyphs, gauges, the per-model window, the plan badge — on the theme's
  tint; the Sessions list header shows the theme's glyph. The Off theme
  keeps the plain lines.

### Stats
- **Your engineering week, in numbers.** Settings → Stats: commits,
  lines, PRs, messages (keyboard, phone, agents), sessions, tool calls,
  time spent waiting on you, switches and limits, cost — today, this
  week, month or year, each with its trend. On the phone and the wall
  too; `infinitusctl stats` for scripts.

### Agents
- `infinitusctl events` — the app's switch/death/revival log, so a
  "why did it switch?" question has a record to read.
- `infinitusctl stats` — the same numbers as JSON for a period, for
  scripts and agents.

### Linux tray
- Sessions that need an AWS login say so; the footer names the
  connected phone.

### Site
- infinitus.run reads well on phones: no sideways scroll, better
  contrast, feature cards grouped by what they do.

### Settings
- **The Codex slots tab is gone.** The manual auth.json slot switcher
  never grew usage tracking or auto-switch; Codex accounts still show
  as fleets through CLIProxyAPI and 9Router.

### AWS sign-in
- **Your phone hears when a session needs an AWS login** — one push per
  session and profile (Notifications → "A session needs an AWS login"),
  so the need no longer waits for you to open the app.
- **One login, every session.** When two sessions are stuck on the same
  sign-in, or one profile's login signs another in underneath (a broker
  profile over its anchor), every stuck session is told to continue and
  its "needs login" clears — the app checks the other profiles with the
  CLI instead of guessing from the config.

### Fixes
- A phone message no longer reads to the session like a note from
  another Claude session: it answers you in its own transcript instead
  of "replying" to a session named Infinitus.
- No more phantom permission cards: a tool running in a session that
  needs no approval was shown as "wants to run this" until the turn
  ended.
- Sessions moved into a git worktree show their feed again (the
  transcript stays under the repo's own folder).
- Keys and typed messages reach sessions inside cmux, where the
  terminal reports no process ids — matched by the session's name.
- The pop-out no longer freezes the app when it and its content
  disagree on size (a fractional height, a screen clamp, or content
  that measures differently in two window sizes kept the resize loop
  spinning on the main thread).
- Bright apps behind the popup, and window-only captures (CleanShot),
  no longer wash the glass out: it caps at a legible level at every
  transparency setting, and dark backdrops pass through untouched.
- The popup no longer burns CPU (and stops answering `infinitusctl`)
  while an account sits in the 90s.
- An engine that refuses to start no longer shows as a crash.
- "All accounts down" no longer appears while the active account is
  fine and only the spares are limited — the countdown panel, the popup
  banner, the wall, the phone and the Linux panel all wait for the
  account you're actually on to hit its limit.

## 0.4.1

### Menu bar
- **Reset time in the bar.** The title ends with when the active
  account's fuller window resets — `loc · 75·40% · ↺2h14m`. Countdown,
  clock time or off, in Settings → Display. Linux tray too.
- **Stars you can see.** The pick-first star shows in every account
  list, and starring an account switches to it right away.
- **Install engine** sets up `uv` itself instead of stopping on "uv not
  found" — thanks @sonyy172 (#20).

### One account
- **The solo card.** One account gets one card: every window on its own
  line, big gauge, full reset time — and a one-line case for a second
  account with "Add account…" right there.

### Phone
- **AWS sign-in that survives a passkey.** Sign in from the phone: the
  AWS page opens in Safari, the code pastes in with one tap. The session
  that needs it is a sticky bar above its chat and at the top of the
  sessions list.
- The hide-keyboard button is gone — drag or tap to dismiss.

### AWS sign-in
- **Sessions that need `aws login` say so** — "🔐 <session> needs AWS
  login (<profile>)" in the popup and on the phone — and can be signed
  in from either. Once done, the session is told to retry and continue.
  The code never touches disk or logs.

### Forecast
- **"At this pace"** under the account rows: when each window of the
  active account runs out at the measured burn, and when the fleet's
  weekly headroom is gone — clock times, paces inline.
- **Detail dashboard** in Utilization: every account at its own pace,
  the fleet's all-out time, the battle plan steps, and the run rate in
  tokens, dollars and turns per minute / hour / day / week.
- The plan line reads as a sentence: "when main hits its MP limit
  ~4:00 PM switch to loc → loc's MP resets 6:50 PM".

### Battle plan
- **Ignite from any engine that can** (`infinitusctl ignite`), and the
  planner never lands on a window with under 90 minutes left.

### 9Router engine
- **A third engine.** [9Router](https://github.com/decolua/9router)
  connections show up as fleets — Claude, Kiro, Codex, Gemini — with
  their gauges, switch, hold and remove. Kiro's monthly credits ride the
  credit gauge. Settings → 9Router.

### Playground
- Every fleet scenario is a button: Normal / Empty / All dead / One
  account / Two accounts / No engine / Two engines.

### Docs
- `docs/guides/agent-setup.md`: set Infinitus up from scratch with a
  coding agent.

### Bundle id
- Now `com.huuloc.infinitus`. Settings carry over; macOS asks once more
  for notifications, the login item and each keychain item.

## 0.4.0

The phone release: your fleet and every Claude Code session reachable
from anywhere, a second engine, and the app learns to plan its 5-hour
windows.

### Remote access
- **Four ways in, one QR.** Wi-Fi, Tailscale, your own Cloudflare
  tunnel, or a free quick tunnel — one pairing QR carries every route,
  and the phone uses whichever answers. A quick tunnel's new address
  finds the phone by itself after a restart.
- **Connected devices** in Settings → Sync, with a "Set up your phone"
  walkthrough.

### Session chat
- **Every session as a chat on the phone.** Replies, tool calls
  collapsed into one chip, sub-agent cards — streamed as they're written.
- **Reply from the phone.** Answer questions and permission prompts, type
  a message, attach photos and files. Tap the header for the account
  serving the session.
- Sessions listed by name, with branch, model and output size; a
  "waiting on you" push when one stops for an answer.

### Engines and accounts
- **CLIProxyAPI** as a second engine: OAuth add, hold/remove, routing
  strategy, key in the keychain.
- **Pick-first stars.** Star an account and the engine lands on it
  first when it switches.
- **5-hour window telemetry** and a **battle plan**: Infinitus projects
  when the active account binds and offers to start a spare account's
  clock early so its reset lands mid-sprint — two taps, confirm-gated.
- Weekly reset shown on full rows; remembered resets say "last seen".

### Agents
- **`infinitusctl`**: status, fleets, switch / rotate / hold / rename /
  prefer / reorder / remove, add, proxy settings, perf. A first-run
  recipe a coding agent can finish for you.
- Resume nudges reach a session over its own socket first.

### Performance
- Pop-out idle CPU 43% → 0.4%; every effect runs on Core Animation.

### Linux
- `infinitus-tray serve/pair`: the phone companion on Linux, same
  routes, same chat.

### Site
- infinitus.run shows the popup in every theme.

## 0.3.0

The Linux release: Omarchy gets the full popup, and the fleet tells you
more when things are tight.

### Linux
- **The fleet panel.** Click the bar widget for the macOS popup, ported
  to Quickshell: themed gauges, dead/held states, click to switch,
  keyboard driving. Release artifacts for x86_64 and aarch64, plus an
  Omarchy bundle.

### Both platforms
- **All accounts limited, made useful.** The popup names the first
  account to recover with a live countdown, and counts the sessions
  waiting to resume.
- **Behind-pace glow** on bars running slower than the clock — the calm
  twin of the ahead-of-pace burn.
- **Rotation holds.** Keep any account out of auto-rotation and bring
  it back — a button on the row, or the CLI.
- **Most headroom first.** Rows sort by headroom with the active and
  next accounts on top; slot numbers never move.

### macOS
- Settings stay readable over a white app behind them.
- The playground has a demo video and a window recorder.
