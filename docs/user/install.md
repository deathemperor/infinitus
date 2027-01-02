# Install Infinitus

<<<<<<< HEAD
Infinitus runs coding agents on your computer (or server) and lets you control them from the desktop app, web app, or mobile app. Install Infinitus on the machine where your agents will run first.

Every build comes from a [GitHub release](https://github.com/deathemperor/infinitus/releases).
There is no npm package: `npx t3` installs upstream's T3 Code, not Infinitus.

You need at least one installed, authenticated coding agent (provider) before starting a thread. You can launch Infinitus first and set up providers from the [Welcome page](./welcome-page.md) or **Settings → Providers**.
=======
[Download the desktop app](https://t3.codes/download) or install the CLI below on the computer with your code. For local use, choose **Skip for now** at Infinitus Connect sign-in. On the Welcome page choose **Set up** for one [provider](#providers), install it if needed and sign in. Choose **Start**, open a folder and select [New thread](./thread-sidebar.md#start-a-thread).
>>>>>>> upstream-sync-832ff23977-upstream-renamed

## Desktop app

Download `Infinitus-<version>-arm64.dmg` from the
[latest release](https://github.com/deathemperor/infinitus/releases/latest). It is
built for Apple Silicon Macs and includes its server, so the Mac needs nothing
else. In-app updates come from the same releases.

## Headless server (Linux)

One command installs the server as a self-contained executable — no Node.js:

```bash
curl -fsSL https://infinitus.run/install.sh | sh
```

<<<<<<< HEAD
It takes the newest release's `infinitus-<version>-linux-<arch>.tar.gz` (releases cut
after 0.5.0-alpha.11 attach them, with `SHA256SUMS`), verifies it, unpacks it
under `~/.infinitus/runtime` and installs the `infinitus` command into `~/.local/bin`. Then run:

```bash
infinitus
```

This starts the server and opens the local web app. If your shell reports
`command not found`, `~/.local/bin` is not on your `PATH` yet; the installer
prints the line to add. Set `T3CODE_VERSION` to pin an exact release.

| Task                                  | Command                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| Start the server and open the web app | `infinitus`                                                                    |
| Start the server without a browser    | `infinitus serve`                                                              |
| Use it from your other devices        | `infinitus up` ([details](./remote-access.md))                                 |
| Keep it running in the background     | `infinitus service install` ([details](./background-service.md))               |
| Move to the newest release            | `infinitus update`                                                             |
| Reclaim database space                | `infinitus doctor` ([details](./background-service.md#reclaim-database-space)) |
| Remove it again                       | `infinitus uninstall`                                                          |

Run `infinitus help` or `infinitus --help` for the full reference. To start in a
new working directory, use an explicit path such as `infinitus ./my-project`. A
bare directory name is accepted only if it already exists.

If `infinitus` or `infinitus start` reports an already running server, run the
`infinitus pair` command it names and open the pairing URL to connect to that
server. Stop it before starting a replacement, or use a different `--base-dir`
for an independent server.

You can also download an archive from a
[release](https://github.com/deathemperor/infinitus/releases) yourself and run
its `./infinitus`.

A Linux machine you reach over SSH from the desktop app needs none of this: the
desktop installs the matching server on it by itself.

## Build from source

There is no server archive for macOS or Windows yet. To run a standalone server
there, build it from source. You need Node.js 24 and `vp` (see
[Install vp](https://github.com/deathemperor/infinitus#install-vp)):

```bash
git clone https://github.com/deathemperor/infinitus
cd infinitus && vp i && vp run build:desktop
=======
```powershell
# Windows (PowerShell)
irm https://t3.codes/install.ps1 | iex
```

Set `T3CODE_CHANNEL=nightly` for nightly builds or `T3CODE_VERSION=<ver>` to pin a version. On macOS and Linux, if the desktop app already set up a newer `t3`, the script keeps it unless you set one of these. To try once without installing, run `npx t3@latest` (requires Node.js; always runs the latest stable release).

Run `t3` to open the web app, `t3 serve` for a headless server or [`t3 up`](./remote-access.md) for remote access. If a server already owns this data directory, use `t3 pair` to connect. See the [CLI reference](./cli.md).

### Intel Macs

Use the [desktop app](https://t3.codes/download). There is no standalone `t3` binary for Intel Macs. To run a server from source, [set up Node and Vite+](https://github.com/pingdotgg/t3code/blob/main/docs/operations/00_development.md#first-checkout), then run:

```sh
git clone https://github.com/pingdotgg/t3code
cd t3code && vp i && vp run build:desktop
>>>>>>> upstream-sync-832ff23977-upstream-renamed
node apps/server/dist/bin.mjs
```

A server run this way is a plain Node program: the background service does not
apply, so update it with `git pull` and a rebuild, and start it however you run
other Node processes.

### The `t3` command

The desktop app bundles `t3` and sets it up on first launch (manage anytime under **Settings → About → t3 command**). Use **Add to PATH** if needed, then open a new terminal.

- **Open a folder in the running desktop app**: Drag folders from your file manager onto the desktop sidebar. `infinitus app` would open one from a terminal, but it needs an `infinitus` on the Mac, and no macOS server archive is published yet, so it is not available on Infinitus for now.

### Windows Subsystem for Linux

Select a WSL distro in **Settings → Sharing & access** to run agents and projects inside WSL (install provider CLIs inside that distro). Infinitus manages its own server runtime inside WSL automatically. With **WSL only** on, the `t3` command installs inside that distro, where it uses the same server and data as the app.

## Mobile app

The Infinitus phone app is not on a store: it is installed from a build (TestFlight or a device build). The mobile app connects to a server on another machine via [remote access](./remote-access.md).

- If the mobile app crashes on launch, open **Settings → Diagnostics** on the next launch to copy recent startup crash reports.

## Providers

In **Settings → Providers**, select the machine running your agents. Choose **Add provider** for another account. If the service can't find a working CLI, set **Command** to its absolute path on that machine.

| Provider           | Install and authenticate                                                                                                                | Guide                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Codex**          | **Set up** on the Welcome page installs [Codex CLI](https://developers.openai.com/codex/cli) and signs in, or run `codex login`.        | [Codex](./providers-codex.md)             |
| **Claude**         | **Set up** on the Welcome page installs [Claude Code](https://claude.com/product/claude-code) and signs in, or run `claude auth login`. | [Claude](./providers-claude.md)           |
| **Grok Build**     | Enable Grok Build and sign in in Settings, or set `CURSOR_API_KEY`.                                                                     | [Grok Build](./providers-grok.md)         |
| **Antigravity**    | **Set up** on the Welcome page installs Google's CLI (or the managed runtime) and signs in with Google.                                 | [Antigravity](./providers-antigravity.md) |
| **OpenCode**       | Install [OpenCode](https://opencode.ai) and run `opencode auth login`.                                                                  | [OpenCode](./providers-opencode.md)       |
| **Kiro**           | Install [Kiro CLI](https://kiro.dev/docs/cli/) and run `kiro-cli login`.                                                                | [Kiro](./providers-kiro.md)               |
| **Pi**             | Install [Pi](./providers-pi.md) (Node.js 22.19+) and run `pi` → `/login`.                                                               | [Pi](./providers-pi.md)                   |
| **Muse Code**      | Install [Muse Code](https://dev.meta.ai/docs/muse-code) and run `muse login`.                                                           | [Muse Code](./providers-muse.md)          |
| **fx**             | Install [fx](https://fx.sh) and run `fx login`.                                                                                         | [fx](./providers-fx.md)                   |
| **GitHub Copilot** | Install the [Copilot CLI](./providers-copilot.md) (`npm install -g @github/copilot`), then sign in from the Welcome page or Settings.   | [GitHub Copilot](./providers-copilot.md)  |
| **ACP Registry**   | Add other agents in **Settings → Providers → Add provider → More agents**.                                                              | [ACP](./providers-acp.md)                 |

### Provider check timeouts

If a working CLI times out, set `T3CODE_CODEX_PROBE_TIMEOUT_MS=60000` on the server or in [`service.env`](./background-service.md#configure-the-service-environment) and restart. Replace `CODEX` with `CLAUDE`, `CURSOR` (Grok Build), `ANTIGRAVITY`, `KIRO`, `FX`, `PI`, `MUSE`, `OPENCODE`, `COPILOT` or `ACP_REGISTRY`.

## Import projects and conversations

Open **Settings → Projects → Import projects and their threads** on the right environment, or **Settings → About → Welcome page → Open**. Choose **Review all** for Claude Code, Codex and Pi sessions active in the last 30 days. Enable Pi under **Add more agents** first. For your home, Downloads or temp directory, add the folder as a project first.

<<<<<<< HEAD
## Next steps

- [User guide index](./README.md): overview of how Infinitus works.
- [Working with threads](./thread-sidebar.md): start tasks and organize parallel work.
- [Permission modes](./permission-modes.md): control when agents ask before acting.
- [Remote access](./remote-access.md): connect from another device.
- [Updating](./updating.md): keep apps, servers, and providers up to date.
=======
Repeat for more than 100 conversations or 4 GiB per project. Import skips duplicates and inactive sessions older than 30 days. It also skips sessions over 4 GiB, 100,000 records or 32 MiB of retained history. Imported threads keep the first prompt and recent messages (200 total), omitting attachments and tool activity. For an old Infinitus database, see [V1 recovery](./updating.md#recover-v1-threads).
>>>>>>> upstream-sync-832ff23977-upstream-renamed
