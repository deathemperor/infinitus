# Remote access

<<<<<<< HEAD
Drive Infinitus from your phone, browser, or another desktop app while your agents run on a host computer or server. The host must stay awake and running while you work.
=======
On the host, [install and sign in to an agent](./install.md#providers) and keep the computer awake. Install the [mobile app](./install.md#mobile-app), use [app.t3.codes](https://app.t3.codes) or open Infinitus on another desktop.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

## Infinitus Connect

<<<<<<< HEAD
Infinitus Connect links your host to your other devices without router port-forwarding. When a device can reach the host over your LAN or Tailscale, the desktop and mobile apps connect directly instead, which is faster and allows attachments up to 2 GB. This needs no setup. On Windows, allow Infinitus when Windows Firewall asks.

- **Desktop host**: Open **Settings → Sharing & access**, sign in, and turn on **Infinitus Connect**. Closing the desktop app's last window stops its local server unless you turn on **Settings → Labs → Keep running in tray** on Windows or Linux; then Infinitus keeps running in the system tray until you choose **Quit** from the tray icon. Use the [background service](./background-service.md) for unattended access.
- **Linux host without the desktop app**: Run the unpacked server archive's `./infinitus up` (see [Install](./install.md#headless-server-linux)), or `./infinitus connect` / `./infinitus up --connect --lan --yes` for non-interactive scripts, and complete the printed sign-in link on any device. Check status with `./infinitus status [--json]`. Every `infinitus` command on this page is that executable; a Mac host runs the desktop app instead and does all of this from **Settings → Sharing & access**.
- **Other devices**: Sign in to the same Infinitus Connect account. Every environment on the account is added and connects by itself. To leave one out on a device, switch it off or remove it in **Settings → Environments**. A removed environment stays removed on that device until you add it again or sign out.

On Linux, **Keep running in tray** needs a desktop with a system tray. Without one, closing the window quits Infinitus.

While Infinitus is hidden in the tray, it can still notify you when a thread finishes or needs you. If notifications are off, choose **Turn on notifications** next to the setting.
=======
1. On the host, sign in under **Settings → Sharing & access** and enable **Infinitus Connect**. On a server run `t3 up` as your normal user, choose Infinitus Connect and follow the printed sign-in link on any device. Verify with `t3 status`.
2. Sign in to the same account on the other device. Check **Settings → Environments** for the host. If it fails, open [Details](./t3-connect-troubleshooting.md).
3. Keep the desktop app open or install the [background service](./background-service.md) for unattended use. On Windows and Linux with a system tray, **Settings → Labs → Keep running in tray** lets you close the last window.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

### Add a machine without signing in on it

Run `t3 connect --for you@example.com` on the new host. **Verify the address first. Its owner can take control of this machine.** In your signed-in account menu → **Infinitus Connect**, compare the code with the terminal before choosing **Add machine**. Use `t3 connect request status` or `t3 connect request cancel`. Repeat if expired.

<<<<<<< HEAD
```sh
./infinitus connect --for you@example.com
```

Save the code the command prints. You can close the terminal. In the Infinitus desktop app, click the Infinitus Connect notification to review the request. The machine supplies its own name. Only select **Add machine** if the code matches the one you saved. The background service connects it automatically.

Closing the notification, selecting **Not now**, or rejecting a request mutes join notifications for this account on this desktop for 24 hours. Requests made during that time stay silent. To turn off these notifications, go to **Settings → General → Notifications → Infinitus Connect join requests**.

To review pending requests on any signed-in device, open your account menu → **Infinitus Connect**. Requests last up to 7 days and can expire earlier if the list fills up. If your request disappears before you approve it, run the command again and compare the new code.

Run `./infinitus connect request status` to check progress or `./infinitus connect request cancel` to withdraw the request. If setup fails after the machine uses your approval, run the command again and approve the new code.

### Name your environments

Environments use their machine's name. To rename one on every device, choose **Rename…** from its menu in **Settings → Environments**, run `./infinitus environment name "Big Box"` on the host, or set `"environmentName"` in its `userdata/settings.json`. Connected devices show the new name right away.
=======
Rename a host in **Settings → Environments** or run `t3 environment name "Big Box"`.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

### Approve new devices

By default any device signed into your account can connect. Enable **Require approval for new devices** in **Settings → Sharing & access**. Approve the code within ten minutes from an existing device or run `t3 auth connect-device approve <code>` on the host.

### More machines with T3 Chat

Free Infinitus Connect accounts can link up to **3 host machines** (phones and browsers don't count). Link a paid T3 Chat account from your account menu → **T3 Chat → Link T3 Chat** to raise the limit to **10** (Pro) or **100** (Premier).

## Pair over a LAN or private network

<<<<<<< HEAD
- **Desktop host**: Enable **Settings → Sharing & access → Network access** (restarts desktop) and create a one-time pairing link.
- **CLI host**: Run `./infinitus up --lan` (background service) or `./infinitus serve --lan` (foreground), then run `./infinitus pair` to generate a QR code / pairing URL (`t3code://pair` opens directly in the desktop app).
- **Web app**: Infinitus has no hosted web app; the web app is the one your server serves, at the pairing link's address. Open the link in a browser that can reach it, or pair from the desktop app. On mobile, an IP address entered without a scheme uses HTTP, so include `https://` when your server uses HTTPS. For custom CAs on Android, install the CA certificate in Android security settings.
- **Session lifetime**: Paired devices stay signed in while active; sessions unused for 30 days must re-pair.
=======
No account required. Only use plain HTTP on a trusted network. **Keep pairing links and codes private.**

1. On desktop enable **Settings → Sharing & access → Network access**, restart and create a one-time pairing link. On a CLI host use `t3 up --lan` or `t3 serve --lan` in the foreground, then `t3 pair`.
2. On the phone add an environment and choose **Scan QR code** or paste the link, then connect. On a computer open the pairing URL. For plain HTTP use the direct URL since [app.t3.codes](https://app.t3.codes) needs HTTPS.
3. After 30 days of inactivity, pair again. For a lost link, [revoke it and any unknown sessions](#manage-or-revoke-access) before making another.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

### Reach one machine several ways

Desktop and mobile prefer direct LAN or Tailscale routes when reachable. **Even with Infinitus Connect, an automatic LAN route can use unencrypted HTTP.** On untrusted networks, turn off desktop **Network access** or [bind the background service to loopback](./background-service.md#local-network-access).

On a trusted network, allow Infinitus through Windows Firewall if prompted. In **Settings → Environments**, use **Add route** or reorder routes. A route discovered through Connect still depends on that login. Choose **Pair directly** while connected for independent authentication. Signing out or switching accounts removes Connect routes from this device.

### Tailscale HTTPS

Join both devices to a tailnet with [MagicDNS and HTTPS certificates](https://tailscale.com/docs/how-to/set-up-https-certificates) enabled (on Linux, grant [operator permission](https://tailscale.com/docs/reference/troubleshooting/linux/linux-operator-permission)).

- **Desktop**: Enable **Settings → Sharing & access → Tailscale HTTPS**. In WSL-only mode, sign in to Tailscale on Windows and keep WSL localhost forwarding enabled.
<<<<<<< HEAD
- **CLI**: Run `./infinitus serve --tailscale-serve` or `./infinitus pair --tailscale` (use `--tailscale-serve-port` if 443 is taken; remove with `tailscale serve --https=443 --set-path=/ off`).
=======
  It stays with the tailnet you turned it on for: on another one it pauses, and it comes back when you switch back. If you turned it on before Infinitus remembered the tailnet, the one in use when you first start the updated app counts. To use it on the other tailnet instead, turn it off and on there. The route on the first tailnet stays until you switch back and remove it with the command below.
- **CLI**: Run `t3 serve --tailscale-serve` or `t3 pair --tailscale` (use `--tailscale-serve-port` if 443 is taken; remove with `tailscale serve --https=443 --set-path=/ off`).
>>>>>>> upstream-sync-832ff23977-upstream-renamed

### Balance new threads across machines

On web and desktop with 2+ connected machines, enable **Settings → Environments → Load balancing** (per client) to auto-select a host for new threads in shared projects. Set each machine to **Prefer**, **Normal**, **Less often**, or **Manual only**.

## Desktop-managed SSH

<<<<<<< HEAD
In the desktop app, open **Settings → Environments → Add environment → SSH** and enter a host or SSH alias (e.g. `user@example.com`). Infinitus downloads the server of its own version onto the host (it needs `curl` or `wget` and `tar` there, and a way to reach the releases), starts or reuses it, and manages port forwarding automatically. The host needs the [provider setup](./install.md#providers) but no Node.js.

The remote host must be Linux: no macOS server build is published yet, so a Mac cannot be added this way. A nightly desktop build ships no server archive and cannot set up a remote either.

- Provider CLIs must be on a non-interactive login shell's `PATH` (check with `ssh user@example.com 'sh -lc "command -v claude codex"'`).
- For 2FA/Duo hosts on macOS/Linux, enable SSH `ControlMaster` in `~/.ssh/config` and open a terminal SSH session first.
- Revoke unused SSH sessions in **Settings → Sharing & access** or `infinitus auth session revoke <id>`.
- If you open the Infinitus app on the host itself while a server started over SSH uses the host's default Infinitus home, the app stops that server and uses the home, and the SSH environment reconnects to the app's server. This interrupts work running on that server. A server from a newer Infinitus version is left running, and the app explains how to stop it.
=======
Choose **Settings → Environments → Add environment → SSH** and enter a host or SSH alias. For Duo or 2FA on macOS/Linux enable SSH `ControlMaster` and connect from a terminal first.

- On Linux x64/arm64 or Apple silicon macOS, the host downloads its runtime using `curl` or `wget` and `tar`. Without internet, preinstall the exact `t3` version requested on the host's `PATH` or use a previously cached matching release. Check `ssh user@host 'sh -lc "t3 --version; command -v claude codex"'`.
- Opening desktop on the host can replace the SSH server using the same Infinitus home and interrupt work. Revoke sessions under **Sharing & access**.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

## Browser on a remote environment

On desktop use **Servers** or **Forwarded ports** in the command palette to forward a remote port to localhost. On mobile long-press a localhost link or choose **Open on this device**. Turning off **Settings → Sharing & access → Preview tunnel** on the host disables both. Streamed tabs still work.

### Browser host setup

The first streamed tab downloads about 120 MB of Chromium. On minimal Linux or Ubuntu 23.10+, run `sudo t3 browser setup` once to install libraries, fonts and the sandbox profile. Run Infinitus itself as a regular user.

## Link another environment

To let agents work across machines, open **Settings → Environments → Linked environments → Link** on the source. Select the target and access level. Links are one-way unless you choose **Also link … back**. They don't chain and expire after 30 idle days.

The link and thread permissions both limit access. Below Full access, agents can modify only threads they start and skip project setup scripts. Prefer HTTPS or Tailscale. For a private LAN IP over plain HTTP, put the exact IP in `NO_PROXY` to keep credentials out of proxies. An encrypted link won't fall back to plain HTTP.

### Read a linked machine's threads

Open a remote thread link to follow it read-only. Choose **Connect to interact** for files or actions.

### Continue a thread on another machine

Update both machines. Finish or stop subagents. On an idle thread choose **Continue on another machine** from the menu (long-press on mobile), select the destination and confirm. Choose **Add project and move** to clone a missing project.

The original becomes read-only. Recent messages travel with the thread. Recreate scheduled tasks on the destination.

- **Git** needs a commit. A new worktree receives unpushed commits, edits and new files. Ignored files stay behind. Push first for transfers over 50 MB. An already checked-out branch gives you a detached checkout. A divergent destination branch can block the move.
- Commit and push submodule edits and changed Git LFS content first. Commit parent gitlink changes or avoid **Skip** on the destination. Stage LFS renames, copies and deletions. LFS files arrive as pointers and need Git LFS and a trusted endpoint. LFS inside submodules can't move.
- **No project** allows 10,000 entries and 50 MiB. Ignored files, `.env` variants and `node_modules` stay behind. Links, nested repositories, special files and incompatible names can block transfer.
- Subagent threads stay behind. If one resumes after a usage limit, its result goes to the moved thread. When that machine is off, Infinitus keeps trying for about a week and then says so in the copy left behind. Check the report for leftover work and `t3code/moved/…` branches. If limited by the link, open the destination and choose **Make it a normal thread** to lift those restrictions.

## Manage or revoke access

<<<<<<< HEAD
Manage pairing links and active client sessions in **Settings → Sharing & access** or via `./infinitus auth --help`.
=======
In **Settings → Sharing & access** filter to the intended host first. Changes can affect every displayed environment. Revoke unused links and each session for a lost device. **Sign out all other clients** also ends unused pairing links and incoming machine links.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

Use `t3 pair --scope orchestration:read` to limit access. Repeat `--scope` for additional permissions. Re-pair to change them. **Account → Infinitus Connect → Deregister** or `t3 connect unlink` removes the host from Connect. Separately paired devices retain access.

For remote-only desktop use, disable **Settings → Environments → Local environment**.

## Guest links

<<<<<<< HEAD
- **Scoped tokens**: Pass `--scope <scope>` (repeatable) to `./infinitus pair`, `t3 auth pairing create`, or `t3 auth session issue` to restrict permissions (e.g. `orchestration:read`, `source-control:write`, `filesystem:read`, `filesystem:write`, `terminal:operate`, `relay:configure`). Re-pair with a fresh link to change an existing client's scopes.
- **Deregister from Infinitus Connect**: Open your account menu → **Infinitus Connect → Deregister** (or `infinitus connect unlink` / `infinitus connect logout` on CLI hosts). Idle tunnels are automatically cleaned up after 5–10 minutes offline and recreated on reconnect (hosts on older versions offline for 7+ days need an update first).
- Treat pairing URLs and codes as passwords—never paste them into logs or screenshots.
=======
Enable **Settings → Labs → Guest links** and Infinitus Connect on the online host. Choose **Share with guest** in the thread menu. The link works in one browser for 24 hours without sign-in.
>>>>>>> upstream-sync-832ff23977-upstream-renamed

**Guests see messages, files, reasoning and command output.** They can't browse the workspace or answer approvals. Review each proposed message and attachment before choosing **Send** (runs with the thread's permissions) or **Dismiss**. Choose **Stop sharing** in the thread or **Settings → Sharing & access → Shared threads** to revoke.

## Mobile notifications

Sign in to Connect on the phone and each host. Direct pairing alone doesn't deliver push alerts. Enable **Settings → Sharing & access → Publish agent activity** on each host (shares titles, models and status with the relay) and **Settings → Notifications → Device Notifications** on the phone.

While you use Infinitus on a computer, a finished turn waits up to two minutes before your phone alerts. Reading the thread on any device first skips the alert. Approvals, questions and failures always alert right away. To alert for finished turns right away too, turn off **Hold phone alerts while you're at your computer** in **Settings → General** on a computer or **Settings → Notifications** on the phone. It applies to every connected environment that publishes activity, and appears after you reconnect to one that just started publishing.

Ordinary alerts are muted in the foreground. Android needs Google Play services. Reopen after a force-stop and check system **Agent alerts**. Enable **Live Activity Updates** on iOS, **Agent Live Updates** on Android 16+ or **Ongoing Agent Activity** on older Android.
