import Foundation

// MARK: - Multi-engine seam (#8)
//
// One protocol every account engine speaks — cswap (subprocess),
// CLIProxyAPI (HTTP), later Codex. The popup renders `EngineFleet`s and
// gates its affordances on `capabilities`, never on which engine it is.
// Portable: no AppKit, no Process — an HTTP engine can run on iOS.

/// Whose accounts a fleet holds.
public enum Provider: String, Codable, Sendable, CaseIterable {
    case claude, codex, gemini, antigravity, kiro, other

    public var displayName: String {
        switch self {
        case .claude: return "Claude"
        case .codex: return "Codex"
        case .gemini: return "Gemini"
        case .antigravity: return "Antigravity"
        case .kiro: return "Kiro"
        case .other: return "Other"
        }
    }
}

/// What an engine can do; the UI hides what it can't.
public struct EngineCapabilities: OptionSet, Sendable, Codable, Hashable {
    public let rawValue: Int
    public init(rawValue: Int) { self.rawValue = rawValue }

    public static let `switch`    = EngineCapabilities(rawValue: 1 << 0)
    public static let rotate      = EngineCapabilities(rawValue: 1 << 1)
    public static let reorder     = EngineCapabilities(rawValue: 1 << 2)
    public static let hold        = EngineCapabilities(rawValue: 1 << 3)
    public static let rename      = EngineCapabilities(rawValue: 1 << 4)
    public static let remove      = EngineCapabilities(rawValue: 1 << 5)
    public static let addCurrent  = EngineCapabilities(rawValue: 1 << 6)
    public static let addToken    = EngineCapabilities(rawValue: 1 << 7)
    public static let addOAuth    = EngineCapabilities(rawValue: 1 << 8)
    public static let autoSwitch  = EngineCapabilities(rawValue: 1 << 9)
    public static let costReport  = EngineCapabilities(rawValue: 1 << 10)
    public static let history     = EngineCapabilities(rawValue: 1 << 11)
    public static let settings    = EngineCapabilities(rawValue: 1 << 12)
    public static let notify      = EngineCapabilities(rawValue: 1 << 13)
    /// Pick-first is the ENGINE's knob (user 2026-09-03: no second policy
    /// app-side): cswap `autoswitch.preferred`, the proxy's priority tier.
    public static let prefer      = EngineCapabilities(rawValue: 1 << 14)
    /// Start an account's 5h clock with one tiny request, without
    /// switching the fleet (#7 igniter). cswap: `cswap run`. The proxy
    /// has no "one request as credential X" verb yet — its cloaking
    /// lives in its executor, so nothing app-side can imitate it safely.
    public static let ignite      = EngineCapabilities(rawValue: 1 << 15)
    // 1 << 16 was `.backup` (swapd `export` / `import` behind a file
    // panel); it retired with the Mac's Settings window.
    /// Force ONE account's usage fetch now, past whatever serve floor the
    /// engine polls on, and answer with the fleet that follows — swapd
    /// `refresh --slot n`. cswap has no per-account force (its list serves
    /// what its policy last fetched), which is why this is not in `.all`.
    public static let refreshAccount = EngineCapabilities(rawValue: 1 << 17)
    /// Keep an account's 5h window running: the engine's own daemon
    /// ignites it whenever the window has gone cold — swapd `auto-ignite
    /// <slot> on|off`, reported back per account as `Account.autoIgnite`.
    /// Not in `.all`: cswap and the proxies have no such flag.
    public static let autoIgnite = EngineCapabilities(rawValue: 1 << 18)
    /// Spend one of an account's banked limit resets (Claude's `/reset`,
    /// swapd `reset <slot>`); the bank rides per account as
    /// `Account.resets`. Not in `.all`: only swapd reads and spends it.
    public static let reset = EngineCapabilities(rawValue: 1 << 19)

    public static let all: EngineCapabilities = [
        .switch, .rotate, .reorder, .hold, .rename, .remove, .addCurrent,
        .addToken, .addOAuth, .autoSwitch, .costReport, .history,
        .settings, .notify, .prefer, .ignite,
    ]
}

/// One provider's accounts as one engine sees them — the unit the popup
/// renders and the launch cache stores.
public struct EngineFleet: Codable, Sendable {
    public let engineID: String
    public let provider: Provider
    public let accounts: [Account]
    public let activeNumber: Int?
    public let nextCandidate: Int?
    /// The engine's whole advisory ranking (AccountList.candidateOrder);
    /// nil from an engine that only names the next one.
    public let candidateOrder: [Int]?
    public let nextRecovery: NextRecovery?
    /// Verbatim engine bytes when the engine has a native JSON form
    /// (cswap: `list --json`) — the mirror exporter forwards them so the
    /// phone keeps decoding `AccountList` untouched.
    public let raw: Data?
    /// What the engine can do to these accounts, stamped on the mirrored
    /// copy so the phone gates its actions the way the popup does. Nil
    /// from an older Mac: the phone then offers nothing.
    public let capabilities: EngineCapabilities?

    public init(engineID: String, provider: Provider, accounts: [Account],
                activeNumber: Int? = nil, nextCandidate: Int? = nil,
                candidateOrder: [Int]? = nil,
                nextRecovery: NextRecovery? = nil, raw: Data? = nil,
                capabilities: EngineCapabilities? = nil) {
        self.engineID = engineID
        self.provider = provider
        self.accounts = accounts
        self.activeNumber = activeNumber
        self.nextCandidate = nextCandidate
        self.candidateOrder = candidateOrder
        self.nextRecovery = nextRecovery
        self.raw = raw
        self.capabilities = capabilities
    }

    /// The same fleet with its engine's capabilities attached.
    public func with(capabilities: EngineCapabilities) -> EngineFleet {
        EngineFleet(engineID: engineID, provider: provider, accounts: accounts,
                    activeNumber: activeNumber, nextCandidate: nextCandidate,
                    candidateOrder: candidateOrder, nextRecovery: nextRecovery, raw: raw,
                    capabilities: capabilities)
    }

    /// The same fleet with its account rows replaced (the stale
    /// marking a failed refresh leaves behind, `StaleMarking`).
    public func with(accounts: [Account]) -> EngineFleet {
        EngineFleet(engineID: engineID, provider: provider, accounts: accounts,
                    activeNumber: activeNumber, nextCandidate: nextCandidate,
                    candidateOrder: candidateOrder, nextRecovery: nextRecovery, raw: raw,
                    capabilities: capabilities)
    }

    /// Registry key: one FleetState per (engine, provider).
    public var key: String { "\(engineID)/\(provider.rawValue)" }

    /// Which of `engineID`'s held fleet keys its snapshot no longer
    /// reports — a provider whose last account was deleted. Nil (the
    /// snapshot failed) drops nothing; a peer's fleets are the desktop's
    /// to drop (`PeerFleetsModel`).
    public static func dropped(held: [String], engineID: String, snapshot: [EngineFleet]?) -> Set<String> {
        guard let snapshot, !PeerFleets.isPeer(engineID: engineID) else { return [] }
        return Set(held).subtracting(snapshot.map(\.key))
    }
}

public enum EngineError: Error, Sendable, Equatable {
    case unsupported(String)
    case unreachable(String)
    /// The management API refused us — wrong key, or no key configured.
    case unauthorized
    case remote(status: Int, body: String)
}

extension EngineError: LocalizedError {
    public var errorDescription: String? {
        switch self {
        case .unsupported(let what): return "\(what) is not supported by this engine"
        case .unreachable(let why): return "engine unreachable: \(why)"
        case .unauthorized: return "management API refused the key (401/404)"
        case .remote(let status, let body):
            let trimmed = body.trimmingCharacters(in: .whitespacesAndNewlines)
            return "engine answered \(status)" + (trimmed.isEmpty ? "" : ": \(trimmed.prefix(200))")
        }
    }
}

public protocol AccountEngine: Sendable {
    var id: String { get }
    var displayName: String { get }
    var capabilities: EngineCapabilities { get }
    /// What this engine can do for one provider's fleet: `capabilities`,
    /// less what that provider has no verb for.
    func capabilities(for fleet: Provider) -> EngineCapabilities

    /// One fleet per provider the engine holds (the proxy pools several).
    func snapshot() async throws -> [EngineFleet]
    /// Usage other engines fetched this refresh, by email (see SharedUsage).
    func offerSharedUsage(_ byEmail: [String: SharedUsage]) async

    /// Fetch account n's usage NOW, past the engine's own serve floor, and
    /// return the provider's fleet as it reads afterwards — what the ignite
    /// path publishes so a just-started window shows its real reset
    /// instead of a guess (#338). Only with `.refreshAccount`.
    func refresh(fleet: Provider, number: Int) async throws -> EngineFleet
    func switchTo(fleet: Provider, number: Int) async throws
    func rotate(fleet: Provider) async throws
    /// The flag edits (`reorder`, hold, star, keep-warm, rename) answer
    /// with the engine's snapshot as it reads afterwards when the engine
    /// already has it — swapd returns the board with every edit — so the
    /// caller's refresh pass takes that instead of asking the engine
    /// again (#1481: one keep-warm press ran two engine passes). `nil`
    /// means the pass asks as usual.
    @discardableResult
    func reorder(fleet: Provider, _ numbers: [Int]) async throws -> [EngineFleet]?
    @discardableResult
    func setHold(fleet: Provider, number: Int, held: Bool) async throws -> [EngineFleet]?
    /// Star/unstar: the engine lands on starred accounts first when it
    /// switches. Reported back per account as `Account.preferred`.
    @discardableResult
    func setPreferred(fleet: Provider, number: Int, _ on: Bool) async throws -> [EngineFleet]?
    /// Keep-warm on/off: the engine's daemon ignites the account whenever
    /// its 5h window has gone cold. Only with `.autoIgnite`.
    @discardableResult
    func setAutoIgnite(fleet: Provider, number: Int, _ on: Bool) async throws -> [EngineFleet]?
    /// One tiny request as account n so its 5h window starts now; the
    /// fleet's active account is untouched. Returns when the request is
    /// done (seconds).
    func ignite(fleet: Provider, number: Int) async throws
    /// Spend one of account n's banked limit resets as that account; the
    /// active account is untouched. Answers like the flag edits, with the
    /// fleet as it reads after the forced fetch that follows the claim.
    /// Only with `.reset`. `kind` names one of `AccountResets.kinds` to
    /// spend (a Fable reset beside a weekly one); nil spends the grant the
    /// provider names next.
    @discardableResult
    func reset(fleet: Provider, number: Int, kind: String?) async throws -> [EngineFleet]?
    @discardableResult
    func rename(fleet: Provider, number: Int, _ name: String) async throws -> [EngineFleet]?
    func remove(fleet: Provider, number: Int) async throws
    /// Adopt the login the provider's own CLI holds right now.
    func addCurrent(fleet: Provider) async throws
    func addToken(_ token: String) async throws
    /// OAuth add: returns the URL to open; `awaitOAuthAdd` polls to completion.
    func beginOAuthAdd(fleet: Provider) async throws -> URL
    func awaitOAuthAdd() async throws
    func usageReport(days: Int) async throws -> UsageReport
}

/// Every action is opt-in: the defaults throw so a UI that ignored
/// `capabilities` fails loudly instead of silently doing nothing.
/// Usage another engine already fetched for an account, keyed by email
/// when offered — so an engine holding the same account does not poll
/// Anthropic's usage endpoint again (two fleets, one 429 budget).
public struct SharedUsage: Sendable {
    public let usage: Usage
    public let at: Date
    public init(usage: Usage, at: Date) {
        self.usage = usage
        self.at = at
    }

    /// How much a reading is worth as a donation, richest first.
    /// Two engines can hold the same email, and whichever finished its
    /// snapshot first used to win — a race, so the row's numbers flipped
    /// between engines from one refresh to the next. Rank instead: a
    /// reading that carries the weekly pace signal beats one that does
    /// not, then one with more windows, so a shared row shows the same
    /// engine's copy every time.
    var richness: (Int, Int) {
        let weekly = [usage.sevenDay].compactMap { $0 } + (usage.scoped ?? [])
        let pace = weekly.contains { $0.expectedPct != nil } ? 1 : 0
        let windows = weekly.count + (usage.fiveHour == nil ? 0 : 1)
        return (pace, windows)
    }

    /// The donation to keep for one email: `self` unless `other` is
    /// strictly richer. Ties keep `self`, so the walk's order still
    /// decides only between equals.
    public func richest(with other: SharedUsage) -> SharedUsage {
        other.richness > richness ? other : self
    }
}

public extension AccountEngine {
    func capabilities(for fleet: Provider) -> EngineCapabilities { capabilities }
    /// Default: engines that read usage from their own store ignore it.
    func offerSharedUsage(_ byEmail: [String: SharedUsage]) async {}
    func refresh(fleet: Provider, number: Int) async throws -> EngineFleet {
        throw EngineError.unsupported("refresh")
    }
    func switchTo(fleet: Provider, number: Int) async throws { throw EngineError.unsupported("switch") }
    func rotate(fleet: Provider) async throws { throw EngineError.unsupported("rotate") }
    func reorder(fleet: Provider, _ numbers: [Int]) async throws -> [EngineFleet]? { throw EngineError.unsupported("reorder") }
    func setHold(fleet: Provider, number: Int, held: Bool) async throws -> [EngineFleet]? { throw EngineError.unsupported("hold") }
    func setPreferred(fleet: Provider, number: Int, _ on: Bool) async throws -> [EngineFleet]? { throw EngineError.unsupported("prefer") }
    func setAutoIgnite(fleet: Provider, number: Int, _ on: Bool) async throws -> [EngineFleet]? { throw EngineError.unsupported("auto-ignite") }
    func ignite(fleet: Provider, number: Int) async throws { throw EngineError.unsupported("ignite") }
    func reset(fleet: Provider, number: Int, kind: String?) async throws -> [EngineFleet]? { throw EngineError.unsupported("reset") }
    func rename(fleet: Provider, number: Int, _ name: String) async throws -> [EngineFleet]? { throw EngineError.unsupported("rename") }
    func remove(fleet: Provider, number: Int) async throws { throw EngineError.unsupported("remove") }
    func addCurrent(fleet: Provider) async throws { throw EngineError.unsupported("addCurrent") }
    func addToken(_ token: String) async throws { throw EngineError.unsupported("addToken") }
    func beginOAuthAdd(fleet: Provider) async throws -> URL { throw EngineError.unsupported("addOAuth") }
    func awaitOAuthAdd() async throws { throw EngineError.unsupported("addOAuth") }
    func usageReport(days: Int) async throws -> UsageReport { throw EngineError.unsupported("costReport") }
}
