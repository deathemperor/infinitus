import SwiftUI
import Combine
import InfinitusCore
import InfinitusUI

/// One fleet's live state (#8 multi-engine seam): the accounts one
/// engine holds for one provider, plus every per-row animation trigger
/// the popup keys on. `apply` carries the alive↔dead diff that used to
/// live inline in AppModel.refreshSnapshot — verbatim, so a single-engine
/// Mac behaves exactly as before. Display prefs are the host's; actions
/// go to the engine and then ask the host for a fresh snapshot.
@MainActor
final class FleetState: ObservableObject, Identifiable {
    let id: String
    let engineID: String
    let provider: Provider
    let engine: any AccountEngine
    unowned let host: AppModel

    @Published var accounts: [Account] = []
    @Published var activeNumber: Int?
    @Published var nextCandidate: Int?
    @Published var candidateOrder: [Int]?
    @Published var nextRecovery: NextRecovery?
    @Published var switchFlashTick = 0
    @Published var deathTicks: [Int: Int] = [:]
    @Published var dying: Set<Int> = []
    @Published var reviveTicks: [Int: Int] = [:]
    @Published var pendingSwitch: Int?
    /// Set once a real snapshot decoded — gates the "no accounts" card
    /// so it can't flash during the first refresh.
    @Published var snapshotLoaded = false
    /// The fleet's headroom verdict (#616); nil while `priority_mode`
    /// is off or the active account has never carried usage.
    @Published private(set) var headroom: Headroom?
    /// The last applied snapshot, as the launch cache stores it.
    private(set) var lastFleet: EngineFleet?
    /// Cash column (UsageSource): engines with a cost report fill this
    /// from their own report; the rest leave it nil.
    @Published var report: UsageReport?
    private var hostSink: AnyCancellable?
    private var forwarding = false

    var capabilities: EngineCapabilities { engine.capabilities(for: provider) }

    init(fleet: EngineFleet, engine: any AccountEngine, host: AppModel) {
        id = fleet.key
        engineID = fleet.engineID
        provider = fleet.provider
        self.engine = engine
        self.host = host
        // Pref changes on the host must re-render rows that observe only
        // this object. Guarded: the host forwards our changes back up.
        hostSink = host.objectWillChange.sink { [weak self] _ in
            guard let self, !self.forwarding else { return }
            self.forwarding = true
            self.objectWillChange.send()
            self.forwarding = false
        }
    }

    /// What one snapshot changed — the host runs its app-level hooks
    /// (notifications, resume, push) off this for the primary fleet.
    struct Change {
        let previousActive: Int?
        let firstLoad: Bool
        let changed: Bool
        let newlyDead: [Int]
        let newlyAlive: [Int]
    }

    /// Launch-cache seed: last run's rows render NOW, no animation, no
    /// ticks, snapshotLoaded stays false (same as the old cache path).
    func seed(_ fleet: EngineFleet) {
        accounts = fleet.accounts
        activeNumber = fleet.activeNumber
        nextCandidate = fleet.nextCandidate
        candidateOrder = fleet.candidateOrder
        nextRecovery = RecoveryMath.corrected(engine: fleet.nextRecovery, accounts: fleet.accounts, activeNumber: fleet.activeNumber)
        lastFleet = fleet
    }

    /// Age the rows this fleet is still showing after its engine failed
    /// to refresh them (`StaleMarking`). Deliberately NOT `apply`: no
    /// snapshot arrived, so the liveness diff, the headroom verdict, the
    /// "a real snapshot decoded" gate and the switch flash must all stay
    /// exactly where the last good one left them. Only the captions move.
    /// Silent when the age reads the same as last pass, since an hours-old
    /// row would otherwise repaint every minute to say the same thing.
    func markStale(reason: String, lastGood: Date?, now: Date) {
        guard let last = lastFleet else { return }
        let marked = StaleMarking.marked(last, reason: reason, lastGood: lastGood, now: now)
        lastFleet = marked
        guard !Self.sameStaleCaptions(accounts, marked.accounts) else { return }
        accounts = marked.accounts
    }

    private static func sameStaleCaptions(_ a: [Account], _ b: [Account]) -> Bool {
        guard a.count == b.count else { return false }
        return zip(a, b).allSatisfy {
            $0.stale == $1.stale && $0.staleReason == $1.staleReason
                && $0.staleAgeLabel == $1.staleAgeLabel
        }
    }

    /// Where this fleet's last headroom verdict is persisted (#616
    /// remainder 2), so a relaunch's first judgement can seed its
    /// hysteresis instead of starting from `previous: nil`.
    private var headroomLedgerKey: String { "headroom_ledger_" + id }

    /// Re-judges the headroom from the last snapshot: after every apply,
    /// and when the host's mode or thresholds change. A swap starts the
    /// hysteresis over on the new account; the same account with no
    /// usage this poll keeps its verdict (#159). The first judgement
    /// after launch — `headroom` still nil, not a swap — seeds `previous`
    /// from the persisted ledger entry for this same account, so an
    /// account held before the relaunch is not read as abundant for one
    /// poll; the ledger is read at most once, since `??` only evaluates
    /// its right side while `headroom` is nil.
    func judgeHeadroom(swapped: Bool = false) {
        var next: Headroom?
        var active: Account?
        if host.priorityMode != "off", let fleet = lastFleet {
            active = fleet.accounts.first { $0.active }
            // The forecast is fleet-wide but only means anything for the
            // primary's own account, and only while it still names the
            // account this snapshot has active — a forecast built before
            // a swap must not hold the new account (#616 remainder 1).
            var fill: Headroom.Fill?
            if host.primary === self, let line = host.forecast?.active, line.email == active?.email {
                fill = line.bindsAt.map { Headroom.Fill(window: line.bindsWindow ?? "?", at: $0) }
            }
            let previous = swapped ? nil : (headroom ?? HeadroomLedger.seed(
                AppDefaults.standard.data(forKey: headroomLedgerKey), fleetKey: id, email: active?.email))
            next = Headroom.verdict(previous: previous, usage: active?.usage,
                                    lowPct: Double(host.priorityLowPct),
                                    abundantPct: Double(host.priorityAbundantPct),
                                    interrupt: host.priorityMode == "interrupt", fill: fill,
                                    now: host.forecast?.computedAt ?? Date().timeIntervalSince1970)
        }
        if headroom != next {
            headroom = next
            if let next, let email = active?.email,
               let data = HeadroomLedger.encode(fleetKey: id, email: email, headroom: next) {
                AppDefaults.standard.set(data, forKey: headroomLedgerKey)
            } else {
                AppDefaults.standard.removeObject(forKey: headroomLedgerKey)
            }
        }
    }

    /// Dead or alive as of each account's last snapshot WITH usage —
    /// the diff's memory, unaffected by a refresh that dropped the usage.
    private var knownDead: [Int: Bool] = [:]

    @discardableResult
    func apply(_ fleet: EngineFleet) -> Change {
        let list = fleet.accounts
        let previousActive = activeNumber
        // withAnimation: the pct texts carry .contentTransition(.numericText)
        // so a fresh snapshot rolls the digits (the token-burn feel)
        // instead of snapping them.
        let changed = !Self.visuallyEqual(accounts, list)
        let firstLoad = accounts.isEmpty && !list.isEmpty
        // alive -> dead diff BEFORE the state swap, against the last
        // liveness each account was SEEN with: a snapshot that carries no
        // usage for an account (#159: one refresh out of three) says
        // nothing about it — `isDead(nil)` is false for the grid, but a
        // revival needs the account's own fresh sample below the limit,
        // and the death after the glitch must not fire twice. First load
        // has no previous state, so nothing fires on launch.
        let newlyDead = list.filter {
            $0.usage != nil && AccountVitals.isDead($0.usage) && knownDead[$0.number] == false
        }.map(\.number)
        let newlyAlive = list.filter {
            $0.usage != nil && !AccountVitals.isDead($0.usage) && knownDead[$0.number] == true
        }.map(\.number)
        for account in list where account.usage != nil {
            knownDead[account.number] = AccountVitals.isDead(account.usage)
        }
        if !snapshotLoaded { snapshotLoaded = true }
        lastFleet = fleet
        // Each @Published set synchronously re-runs every observer's body
        // (#18): assign only what actually differs. `accounts` nearly
        // always does (usage age, countdown strings) — that one render
        // per refresh is the price of live labels.
        withAnimation(.easeInOut(duration: 0.6)) {
            accounts = list
            if activeNumber != fleet.activeNumber { activeNumber = fleet.activeNumber }
            if nextCandidate != fleet.nextCandidate { nextCandidate = fleet.nextCandidate }
            if candidateOrder != fleet.candidateOrder { candidateOrder = fleet.candidateOrder }
            let recovery = RecoveryMath.corrected(engine: fleet.nextRecovery, accounts: list, activeNumber: fleet.activeNumber)
            if nextRecovery != recovery { nextRecovery = recovery }
        }
        if let now = fleet.activeNumber, let previousActive,
           previousActive != now {
            switchFlashTick += 1
        }
        // The launch-cache `seed(_:)` sets `activeNumber` before the
        // first `apply`, so `previousActive` is already the cached
        // account: a same-account launch must not read as a swap, or the
        // ledger seed below would never apply (#616 remainder 2). A
        // genuinely different account on that first apply still starts
        // over — via the ledger's own email mismatch, not this flag.
        judgeHeadroom(swapped: previousActive != nil && previousActive != fleet.activeNumber)
        // The death sequence (user 2026-08-31: kill animation for
        // the last drop of any kind, "still play dead animation
        // after"): the row keeps its gauges while the killing
        // drop plays (plunge 0-1.5s, shards+shake ~1.5-2.4s), the
        // death beat lands AFTER the finisher, and only then does
        // the layout flip to the dead presentation.
        for n in newlyDead {
            dying.insert(n)
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.3) {
                self.deathTicks[n, default: 0] += 1
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 3.9) {
                self.dying.remove(n)
            }
        }
        for n in newlyAlive { reviveTicks[n, default: 0] += 1 }
        return Change(previousActive: previousActive, firstLoad: firstLoad,
                      changed: changed, newlyDead: newlyDead, newlyAlive: newlyAlive)
    }

    /// "Did anything the popup RENDERS change?" — cheap positional
    /// comparison of the fields the rows show.
    static func visuallyEqual(_ a: [Account], _ b: [Account]) -> Bool {
        guard a.count == b.count else { return false }
        for (x, y) in zip(a, b) {
            if x.number != y.number || x.active != y.active
                || x.alias != y.alias || x.disabled != y.disabled
                || x.usage?.fiveHour?.pct != y.usage?.fiveHour?.pct
                || x.usage?.sevenDay?.pct != y.usage?.sevenDay?.pct
                || x.usage?.spend?.pct != y.usage?.spend?.pct
                || (x.usage?.scoped ?? []).map(\.pct) != (y.usage?.scoped ?? []).map(\.pct) {
                return false
            }
        }
        return true
    }

    // MARK: actions — engine first, then a fresh snapshot

    /// `op` answers with the engine's snapshot when its verb already
    /// returned one (a flag edit, #1481): the refresh pass takes it instead
    /// of asking the engine again. Nil asks as usual.
    private func perform(after settle: @escaping @MainActor () -> Void = {},
                         _ op: @escaping @Sendable () async throws -> [EngineFleet]?) {
        let engineID = engineID
        Task {
            var seeded: [String: [EngineFleet]] = [:]
            var failure: String?
            do {
                if let fleets = try await op() { seeded[engineID] = fleets }
                host.lastError = nil
            } catch { failure = EngineFailure.sentence(error) }
            await host.refreshSnapshot(seeded: seeded)
            // After the refresh: a pass the primary answers clears lastError.
            if let failure { host.lastError = failure }
            settle()
        }
    }

    func switchTo(_ number: Int) {
        let engine = engine, provider = provider
        perform { try await engine.switchTo(fleet: provider, number: number); return nil }
    }

    func rotate() {
        let engine = engine, provider = provider
        perform { try await engine.rotate(fleet: provider); return nil }
    }

    /// Hold an account out of rotation / return it (engine-side flag; a
    /// held row wears the pause button and keeps its usage windows).
    func setRotation(_ number: Int, enabled: Bool) {
        let engine = engine, provider = provider
        perform { try await engine.setHold(fleet: provider, number: number, held: !enabled) }
    }

    /// A banked limit reset staged by a row's ticket mark or menu item
    /// (#1554); the popup-level alert commits it through `redeemReset`.
    @Published var pendingReset: ResetPick?

    /// Spend one of the account's banked limit resets as that account
    /// (swapd `reset <slot>`). The verb answers with the fleet after its
    /// forced fetch, so `perform` seeds it and the row shows the cleared
    /// window at once.
    func redeemReset(_ pick: ResetPick) {
        let engine = engine, provider = provider
        let name = accounts.first { $0.number == pick.number }
            .map { $0.alias ?? String($0.email.prefix(while: { $0 != "@" })) } ?? "account \(pick.number)"
        host.logEvent("other", icon: "ticket", "using a banked \(pick.kind.map { "\($0) " } ?? "")reset on \(name)")
        perform { try await engine.reset(fleet: provider, number: pick.number, kind: pick.kind) }
    }

    /// Keep-warm on/off: the engine's daemon restarts this account's 5h
    /// window whenever it has gone cold. The verb answers with the edited
    /// fleet, so `perform` seeds it and the row flips without waiting for
    /// the next poll.
    func setAutoIgnite(_ number: Int, _ on: Bool) {
        let engine = engine, provider = provider
        perform { try await engine.setAutoIgnite(fleet: provider, number: number, on) }
    }

    /// Stars flipped but not yet confirmed by the engine (the subprocess
    /// plus the snapshot refresh take a few seconds — user 2026-09-03
    /// "pressing star … is not responsive"): the row shows this at once.
    @Published var pendingPreferred: [Int: Bool] = [:]

    /// Star/unstar through the engine's own pick-first knob. Starring
    /// also lands on the account right away when it isn't the active one
    /// (user 2026-09-03 "stared P3 but it doesn't … switch to it"): the
    /// knob only orders the engine's FUTURE switches, and a star reads as
    /// "use this one" — a one-shot switch, not a second policy.
    func setPreferred(_ number: Int, _ on: Bool) {
        let engine = engine, provider = provider
        let land = on && capabilities.contains(.switch)
            && !(accounts.first { $0.number == number }?.active ?? true)
        pendingPreferred[number] = on
        perform(after: { [weak self] in self?.pendingPreferred[number] = nil }) {
            let edited = try await engine.setPreferred(fleet: provider, number: number, on)
            guard land else { return edited }
            // The switch moves the active account after the edit's reply.
            try await engine.switchTo(fleet: provider, number: number)
            return nil
        }
    }

    /// Staged by a row's Remove…; the popup-level alert commits it.
    @Published var pendingRemove: Int?

    func remove(_ number: Int) {
        let engine = engine, provider = provider
        perform { try await engine.remove(fleet: provider, number: number); return nil }
    }

    /// The in-flight rename pass from `randomizeNames`/`restoreNames`, so
    /// the two never interleave: an Undo pressed while the pass it is
    /// reverting is still running (or a Randomize pressed mid-restore)
    /// would otherwise race it — read-modify-write on the same store,
    /// last write per account wins, no error shown. `serialRename`
    /// awaits this before writing.
    private var renameRun: Task<Void, Never>?

    /// One rename pass, strictly ordered after the previous one. `pairs`
    /// runs after that wait, so it sees the fleet the pass writes to.
    private func serialRename(_ pairs: @escaping @MainActor () -> [(Int, String)]) {
        let engine = engine, provider = provider
        let priorRun = renameRun
        renameRun = Task {
            await priorRun?.value
            do {
                for (number, name) in pairs() {
                    try await engine.rename(fleet: provider, number: number, name)
                }
                host.reorderError = nil
            } catch { host.reorderError = EngineFailure.sentence(error) }
            await host.refreshSnapshot()
        }
    }

    /// Every account gets a fresh name from the theme's pool, in one
    /// pass (user 2026-09-04 "randomize account names"). Returns the
    /// aliases it is about to overwrite — an empty string where an
    /// account had none — so the pane can offer Undo instead of asking
    /// first for something this cheap to reverse.
    @discardableResult
    func randomizeNames() -> [Int: String] {
        let previous = Dictionary(uniqueKeysWithValues:
            accounts.map { ($0.number, $0.alias ?? "") })
        let names = rowTheme.randomAccountNames(count: accounts.count)
        let pairs = Array(zip(accounts.map(\.number), names))
        serialRename { pairs }
        return previous
    }

    /// Put the aliases back after a Randomize Names. An empty string
    /// clears the alias, which is exactly what the engine's rename does
    /// with one — so an account that had no name gets none back. Only
    /// numbers still in the fleet are replayed — one that left during the
    /// 30 s window is skipped rather than aborting the rest of the undo.
    /// A hand-rename made inside the window is still overwritten by this
    /// — Undo restores the pre-randomize alias unconditionally.
    func restoreNames(_ previous: [Int: String]) {
        serialRename { [self] in
            let live = Set(accounts.map(\.number))
            return previous.filter { live.contains($0.key) }.sorted { $0.key < $1.key }
        }
    }

    /// One account re-rolls its name from the theme's pool, skipping every
    /// name the fleet already wears — its own included, so it visibly
    /// changes (#145).
    func randomizeName(_ number: Int) {
        let taken = Set(accounts.compactMap(\.alias).filter { !$0.isEmpty })
        guard let name = rowTheme.randomAccountNames(count: 1, avoiding: taken).first else { return }
        rename(number, to: name)
    }

    /// Rename = set/clear the account's alias, so every frontend
    /// (TUI, CLI, popup) shows the same name.
    func rename(_ number: Int, to name: String) {
        let engine = engine, provider = provider
        Task {
            do {
                try await engine.rename(fleet: provider, number: number, name)
                host.reorderError = nil
            } catch { host.reorderError = EngineFailure.sentence(error) }
            await host.refreshSnapshot()
        }
    }

    /// Apply a drag-reorder: `order` is the account numbers in their new
    /// top-to-bottom sequence. Optimistically re-sorts the local rows so the
    /// row lands where it was dropped, then lets the snapshot confirm.
    func reorder(_ order: [Int], done: (() -> Void)? = nil) {
        let index = Dictionary(uniqueKeysWithValues: order.enumerated().map { ($1, $0) })
        accounts.sort { (index[$0.number] ?? 0) < (index[$1.number] ?? 0) }
        let engine = engine, provider = provider
        Task {
            do {
                try await engine.reorder(fleet: provider, order)
                host.reorderError = nil
            } catch { host.reorderError = EngineFailure.sentence(error) }
            await host.refreshSnapshot()
            done?()
        }
    }
}

/// The shared fleet views render off this; prefs and popup-wide state
/// are the host's, only the fleet's own rows/ticks live here.
extension FleetState: FleetModel {
    /// What the popup rows iterate: raw engine order, or the headroom
    /// sort with active + next pinned.
    var displayAccounts: [Account] {
        DisplayOrder.arrange(accounts, sort: host.popupSort, active: activeNumber,
                             next: nextCandidate, reviver: reviver?.number,
                             order: candidateOrder)
    }
    var rowTheme: RowTheme { host.rowTheme }
    var compactRows: Bool { host.compactRows }
    var reviveLead: TimeInterval { host.reviveLead }
    var burnStyle: String { host.burnStyle }
    var popupLayout: String { host.popupLayout }
    var fillScale: Double { host.fillScale }
    var isPlayground: Bool { host.isPlayground }
    var sessionsShown: Bool {
        get { host.sessionsShown }
        set { host.sessionsShown = newValue }
    }
    var engineBadge: EngineBadge? { host.engineBadge }
    var fleetLabel: FleetLabel? {
        FleetLabel(engineName: engine.displayName, provider: provider,
                   caveat: host.fleetCaveats[engineID])
    }
    var appUpdatePending: Bool { host.appUpdatePending }
    /// The ignite trio, per fleet: the rows render with a FleetState, so
    /// without these a row's ignite affordance sees the protocol's
    /// `false`/no-op defaults and quietly never appears. `igniting` is the
    /// host's single in-flight marker — one ignition at a time, fleet-wide.
    var canIgnite: Bool { capabilities.contains(.ignite) }
    var igniting: Int? { host.igniting }
    func ignite(_ number: Int) { host.ignite(number, on: self) }
    var engineMissing: Bool { host.engineMissing }
    var introTick: Int { host.introTick }
    var introStyle: String { host.introStyle }
    var introSpeed: Double { host.introSpeed }
    var introTitle: String { host.introTitle }
    var introBarDelay: Double { host.introBarDelay }

    /// An engine that takes the OAuth redirect itself (swapd's `add-oauth`,
    /// the proxy) signs in through the browser with nothing to paste; only
    /// a credential-swap engine without that runs the app's own token
    /// flow (`claude auth login` on a PTY, the code pasted back).
    func startRelogin(_ account: Account) {
        if capabilities.contains(.addOAuth) {
            host.addOAuthAccount(engineID: engineID, provider: provider, relogin: account)
        } else if capabilities.contains(.addCurrent) {
            // The in-app flow signs in Claude Code and nothing else.
            if provider == .claude { host.startRelogin(account) } else { host.adoptCurrentLogin(engine, provider) }
        }
    }
    func toggleEngine() { host.toggleEngine() }
    func relaunchApp() { host.relaunchApp() }
    func openSettings() { host.openSettings() }
    /// A second account: an OAuth engine through its browser sign-in, a
    /// credential-swap engine without one through the in-app token flow
    /// (a fresh login, not a bare `swapd add` — that would re-adopt the
    /// same account).
    func addAccount() {
        if capabilities.contains(.addOAuth) {
            host.addOAuthAccount(engineID: engineID, provider: provider)
        } else if capabilities.contains(.addCurrent) {
            if provider == .claude { host.addAccount() } else { host.adoptCurrentLogin(engine, provider) }
        }
    }
    var canAddAccount: Bool {
        capabilities.contains(.addCurrent) || capabilities.contains(.addOAuth)
    }
}

extension FleetState: UsageSource {
    func loadIfNeeded() {
        guard capabilities.contains(.costReport) else { return }
        guard report == nil else { return }
        let engine = engine
        Task {
            if let r = try? await engine.usageReport(days: 7) {
                withAnimation(.easeInOut(duration: 0.3)) { self.report = r }
            }
        }
    }
}
