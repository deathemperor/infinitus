#if !os(iOS)
import XCTest
@testable import InfinitusCore

/// The swapd adapter (#8, phase 1): `list --json` → neutral fleets.
/// The fixture IS swapd's own `contract.rs` snapshot of the spec §4
/// example, so a contract change breaks this test before it reaches a row.
final class SwapdMappingTests: XCTestCase {
    /// 01:00 UTC on the fixture's day — countdowns are then exact numbers
    /// instead of "whenever the suite ran".
    let now = WeeklyRoll.parse("2026-09-09T01:00:00Z")!

    func fixture(_ name: String) throws -> Data {
        let url = Bundle.module.url(forResource: "Fixtures/\(name)", withExtension: nil)!
        return try Data(contentsOf: url)
    }

    func list(_ json: String) throws -> SwapdList {
        try JSONDecoder().decode(SwapdList.self, from: Data(json.utf8))
    }

    func testContractFixtureMapsToOneClaudeFleet() throws {
        let list = try JSONDecoder().decode(SwapdList.self, from: fixture("swapd-list.json"))
        XCTAssertEqual(list.schemaVersion, 1)
        let fleets = SwapdMapping.fleets(from: list, now: now)
        XCTAssertEqual(fleets.count, 1)
        let fleet = fleets[0]
        XCTAssertEqual(fleet.key, "swapd/claude")
        XCTAssertEqual(fleet.activeNumber, 2)
        XCTAssertEqual(fleet.nextCandidate, 1)
        XCTAssertEqual(fleet.nextRecovery, NextRecovery(number: 8, at: "2026-09-09T03:29:59Z"))
        // The engine's list is not `AccountList` bytes.
        XCTAssertNil(fleet.raw)

        let account = fleet.accounts[0]
        XCTAssertEqual(account.number, 1, "slot is the app's number")
        XCTAssertEqual(account.email, "you@example.com")
        XCTAssertEqual(account.organizationName, "Example Org")
        XCTAssertEqual(account.alias, "death2")
        XCTAssertEqual(account.icon, "🩸")
        XCTAssertEqual(account.plan, "Max 20x")
        XCTAssertEqual(account.usageStatus, "ok")
        XCTAssertNil(account.stale, "a plain ok row is not stale")
        XCTAssertEqual(account.disabled, false)
        XCTAssertEqual(account.preferred, false)
        XCTAssertNil(account.autoIgnite, "a 0.2 list carries no keep-warm flag, so the control is hidden")
        XCTAssertEqual(account.usageFetchedAt, "2026-09-09T01:11:03Z")
        XCTAssertEqual(account.usageAgeSeconds, 7.6)

        XCTAssertEqual(account.usage?.fiveHour?.pct, 0)
        XCTAssertEqual(account.usage?.fiveHour?.resetsAt, "2026-09-09T05:59:59Z")
        // Countdown/clock are NOT in the contract — the app formats them.
        XCTAssertEqual(account.usage?.fiveHour?.countdown, "4h 59m")
        XCTAssertNotNil(account.usage?.fiveHour?.clock)
        XCTAssertNil(account.usage?.fiveHour?.name, "name rides scoped windows only")
        XCTAssertEqual(account.usage?.sevenDay?.pct, 19)
        XCTAssertEqual(account.usage?.sevenDay?.expectedPct, 20.3)
        XCTAssertEqual(account.usage?.sevenDay?.aheadOfPace, true)
        XCTAssertEqual(account.usage?.sevenDay?.willLastToReset, true)
        XCTAssertNil(account.usage?.sevenDay?.projectedExhaustionAt, "absent, not null")
        XCTAssertEqual(account.usage?.scoped?.map(\.name), ["Fable"])
        XCTAssertEqual(account.usage?.scoped?.first?.pct, 29)
        // `lastGood` with no windows is a fetch that carried nothing.
        XCTAssertEqual(account.lastGoodFetchedAt, "2026-09-09T01:11:03Z")
        XCTAssertNil(account.lastGoodUsage)
        // The engine's own list rides along, in its report order, each
        // window named — `UsageWindow` has no `kind` to name them by.
        XCTAssertEqual(account.windows?.map(\.name), ["5h", "7d", "Fable"])
        XCTAssertEqual(account.windows?.map(\.pct), [0, 19, 29])
    }

    /// The payload a fresh install prints (probed against the real binary):
    /// absent optionals and no accounts. It still yields a fleet (#1319) —
    /// that fleet IS what `add` / `signin-begin` and the fork's Accounts
    /// page resolve the first sign-in against.
    func testInstalledProviderWithNoAccountsStillYieldsItsFleet() throws {
        let list = try list(#"{"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[]}]}"#)
        XCTAssertNil(list.providers[0].activeSlot)
        let fleets = SwapdMapping.fleets(from: list, now: now)
        XCTAssertEqual(fleets.map(\.key), ["swapd/claude"])
        XCTAssertTrue(fleets[0].accounts.isEmpty)
        XCTAssertNil(fleets[0].activeNumber)
    }

    /// A provider swapd knows about but neither manages accounts for nor
    /// finds a CLI for has nothing to say, and no first sign-in to offer.
    func testUninstalledProviderWithNoAccountsYieldsNoFleet() throws {
        let list = try list(#"{"schemaVersion":1,"providers":[{"provider":"codex","installed":false,"accounts":[]}]}"#)
        XCTAssertTrue(SwapdMapping.fleets(from: list, now: now).isEmpty)
    }

    func testUnknownProviderLandsInOtherOnlyOnce() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[
          {"provider":"grok","installed":true,"accounts":[\(Self.account(slot: 1))]},
          {"provider":"mystery","installed":true,"accounts":[\(Self.account(slot: 1))]},
          {"provider":"codex","installed":true,"accounts":[\(Self.account(slot: 1))]}]}
        """)
        // One state per (engine, provider) key: a second `.other` would
        // collide on "swapd/other", so the first one wins.
        XCTAssertEqual(SwapdMapping.fleets(from: list, now: now).map(\.provider), [.other, .codex])
    }

    /// swapd's Gemini driver reports one provider beside Claude; its usage
    /// is only scoped per-model buckets (no 5h/7d window), which render as
    /// named gauges. Nothing Gemini-specific lives in the adapter.
    func testAGeminiProviderBecomesItsOwnFleetWithScopedGauges() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[
          {"provider":"claude","installed":true,"activeSlot":1,"accounts":[\(Self.account(slot: 1))]},
          {"provider":"gemini","installed":true,"activeSlot":2,"accounts":[
            {"slot":2,"email":"g@example.com","organizationName":"","organizationUuid":"","active":true,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[
               {"kind":"scoped","name":"gemini-2.5-pro","pct":75,"resetsAt":"2026-09-11T00:00:00Z"},
               {"kind":"scoped","name":"gemini-2.5-flash","pct":10}]}]}]}
        """)
        let fleets = SwapdMapping.fleets(from: list, now: now)
        XCTAssertEqual(fleets.map(\.provider), [.claude, .gemini])
        XCTAssertEqual(fleets[1].activeNumber, 2)
        XCTAssertEqual(fleets[1].accounts.map(\.email), ["g@example.com"])
        XCTAssertEqual(fleets[1].accounts[0].usage?.scoped?.map(\.name), ["gemini-2.5-pro", "gemini-2.5-flash"])
        XCTAssertEqual(fleets[1].accounts[0].usage?.scoped?.first?.pct, 75)
    }

    /// Antigravity's two model groups: Gemini's windows are the account's
    /// gauges, the other group's are named beside them.
    func testAntigravityIsAFleetOfItsOwn() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[
          {"provider":"claude","installed":true,"activeSlot":1,"accounts":[\(Self.account(slot: 1))]},
          {"provider":"antigravity","installed":true,"activeSlot":1,"accounts":[
            {"slot":1,"email":"g@example.com","organizationName":"","organizationUuid":"","active":true,
             "disabled":false,"preferred":false,"autoIgnite":false,"usageStatus":"ok","windows":[
               {"kind":"7d","pct":25,"resetsAt":"2026-12-15T03:45:20Z"},
               {"kind":"5h","pct":10,"resetsAt":"2026-12-08T08:45:20Z"},
               {"kind":"scoped","name":"Claude/GPT","pct":50},
               {"kind":"scoped","name":"Claude/GPT 5h","pct":0}]}]}]}
        """)
        let fleets = SwapdMapping.fleets(from: list, now: now)
        XCTAssertEqual(fleets.map(\.key), ["swapd/claude", "swapd/antigravity"])
        let usage = try XCTUnwrap(fleets[1].accounts[0].usage)
        XCTAssertEqual(usage.fiveHour?.pct, 10)
        XCTAssertEqual(usage.sevenDay?.pct, 25)
        XCTAssertEqual(usage.scoped?.map(\.name), ["Claude/GPT", "Claude/GPT 5h"])
    }

    /// swapd 0.3's `autoIgnite` rides along per account; the control
    /// server refuses the verb for a row that carries none.
    func testAutoIgniteFlagIsCarriedWhenTheEngineReportsIt() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[
          {"provider":"claude","installed":true,"activeSlot":1,"accounts":[
            {"slot":1,"email":"a@example.com","organizationName":"","organizationUuid":"","active":true,
             "disabled":false,"preferred":false,"autoIgnite":true,"usageStatus":"ok","windows":[]}]}]}
        """)
        let fleets = SwapdMapping.fleets(from: list, now: now)
        XCTAssertEqual(fleets[0].accounts[0].autoIgnite, true)
    }

    /// A `limit-hit` report (swapd `reportedLimitAt` / `reportedLimitResetsAt`)
    /// rides along; the reset can be absent while the report is present.
    func testReportedLimitFieldsAreCarried() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[
          {"provider":"claude","installed":true,"activeSlot":1,"accounts":[
            {"slot":1,"email":"a@example.com","organizationName":"","organizationUuid":"","active":true,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[],
             "reportedLimitAt":"2026-11-11T10:00:00Z","reportedLimitResetsAt":"2026-11-11T14:00:00Z"},
            {"slot":2,"email":"b@example.com","organizationName":"","organizationUuid":"","active":false,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[],
             "reportedLimitAt":"2026-11-11T10:00:00Z"},
            {"slot":3,"email":"c@example.com","organizationName":"","organizationUuid":"","active":false,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}]}]}
        """)
        let accounts = SwapdMapping.fleets(from: list, now: now)[0].accounts
        XCTAssertEqual(accounts[0].reportedLimitAt, "2026-11-11T10:00:00Z")
        XCTAssertEqual(accounts[0].reportedLimitResetsAt, "2026-11-11T14:00:00Z")
        XCTAssertEqual(accounts[1].reportedLimitAt, "2026-11-11T10:00:00Z")
        XCTAssertNil(accounts[1].reportedLimitResetsAt)
        XCTAssertNil(accounts[2].reportedLimitAt)
    }

    /// swapd's `resets` (#1554) rides along per account, verbatim; a row
    /// without it carries nil, so every host hides the control.
    func testBankedResetsAreCarriedWhenTheEngineReportsThem() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[
          {"provider":"claude","installed":true,"activeSlot":1,"accounts":[
            {"slot":1,"email":"a@example.com","organizationName":"","organizationUuid":"","active":true,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[],
             "resets":{"available":1,"total":1,"nextGrantId":"launch","label":"Launch: one reset",
                       "endsAt":"2026-10-22T16:00:00Z","hold":{"reason":"notAtLimit"}}},
            {"slot":2,"email":"b@example.com","organizationName":"","organizationUuid":"","active":false,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[],
             "resets":{"available":1,"total":2,"nextGrantId":"full-reset-2611","kinds":[
               {"kind":"weekly","available":1,"total":1,"nextGrantId":"full-reset-2611"},
               {"kind":"fable","available":0,"total":1}]}},
            {"slot":3,"email":"c@example.com","organizationName":"","organizationUuid":"","active":false,
             "disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}]}]}
        """)
        let fleets = SwapdMapping.fleets(from: list, now: now)
        let resets = try XCTUnwrap(fleets[0].accounts[0].resets)
        XCTAssertEqual(resets.available, 1)
        XCTAssertEqual(resets.nextGrantId, "launch")
        XCTAssertEqual(resets.label, "Launch: one reset")
        XCTAssertEqual(resets.hold, AccountResets.Hold(reason: "notAtLimit"))
        // An engine that does not split the bank offers it as one pick.
        XCTAssertEqual(resets.picks.map(\.kind), [nil])
        XCTAssertEqual(resets.picks.first?.hold, AccountResets.Hold(reason: "notAtLimit"))
        // Split by kind (Claude's Fable and weekly resets), a spent kind is
        // not offered and the rest are offered by name.
        let split = try XCTUnwrap(fleets[0].accounts[1].resets)
        XCTAssertEqual(split.kinds?.map(\.kind), ["weekly", "fable"])
        XCTAssertEqual(split.picks.map(\.kind), ["weekly"])
        XCTAssertEqual(split.picks.first?.title, "Weekly")
        XCTAssertNil(fleets[0].accounts[2].resets)
    }


    /// The shape the engine ACTUALLY emits (`collect.rs account_view`:
    /// every non-`ok` status empties `windows` and moves the measurement
    /// into `lastGood`) — not the shape spec §4's prose describes. A
    /// stale row has no sentinel note to show, so it must still show
    /// numbers; served from `lastGood`, it does.
    func testStaleWithEmptyWindowsIsServedFromLastGood() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"","active":true,
           "disabled":false,"preferred":false,"usageStatus":"stale","windows":[],
           "lastGood":{"fetchedAt":"2026-09-09T00:00:00Z","ageSeconds":900,
                       "windows":[{"kind":"5h","pct":41,"resetsAt":"2026-09-09T05:59:59Z"}]}}]}]}
        """)
        let account = SwapdMapping.fleets(from: list, now: now)[0].accounts[0]
        XCTAssertEqual(account.usageStatus, "ok")
        // No `lastError`: the reading is old because the engine's own
        // cadence spaced the polls, not because a fetch failed.
        XCTAssertNil(account.stale, "cadence-stale is not a failed refresh")
        XCTAssertNil(SentinelNotes.note(for: account.usageStatus), "stale is not a sentinel")
        // Without this the row would be both noteless and dataless, and
        // `usage == nil` drops an account out of liveness and revival.
        XCTAssertEqual(account.usage?.fiveHour?.pct, 41)
        XCTAssertEqual(account.windows?.map(\.name), ["5h"])
        // The age shown is the fetch's, not this pass's.
        XCTAssertEqual(account.usageFetchedAt, "2026-09-09T00:00:00Z")
        XCTAssertEqual(account.usageAgeSeconds, 900)
        XCTAssertEqual(account.lastGoodUsage?.fiveHour?.pct, 41)
        XCTAssertEqual(account.lastGoodAgeSeconds, 900)
    }

    /// The shape spec §4's prose describes — `windows` IS the last good
    /// fetch. Read as is, so either emitter renders the same row.
    func testStaleWithItsOwnWindowsIsServedAsIs() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"","active":true,
           "disabled":false,"preferred":false,"usageStatus":"stale",
           "fetchedAt":"2026-09-09T00:00:00Z","ageSeconds":900,
           "windows":[{"kind":"5h","pct":41,"resetsAt":"2026-09-09T05:59:59Z"}]}]}]}
        """)
        let account = SwapdMapping.fleets(from: list, now: now)[0].accounts[0]
        XCTAssertEqual(account.usageStatus, "ok")
        XCTAssertNil(account.stale, "cadence-stale is not a failed refresh")
        XCTAssertEqual(account.usage?.fiveHour?.pct, 41)
        XCTAssertEqual(account.usageAgeSeconds, 900)
    }

    /// swapd calls any reading older than 300 s `stale`, failed fetch or
    /// not: an exhausted candidate is polled every 600 s on purpose
    /// (`poll_policy.rs EXHAUSTED_INTERVAL_S`) and reads stale for the
    /// second half of every cycle. Only `lastError` — set by a failed
    /// fetch, cleared by the next good one — says the collector could
    /// not refresh, so only that row wears the flag, with the reason.
    func testStaleIsAFailedRefreshOnlyWhenTheEngineNamesTheError() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"","active":true,
           "disabled":false,"preferred":false,"usageStatus":"stale","windows":[],
           "lastError":"http-429","backoffUntil":"2026-09-09T01:10:00Z",
           "lastGood":{"fetchedAt":"2026-09-09T00:00:00Z","ageSeconds":900,
                       "windows":[{"kind":"5h","pct":41,"resetsAt":"2026-09-09T05:59:59Z"}]}}]}]}
        """)
        let account = SwapdMapping.fleets(from: list, now: now)[0].accounts[0]
        XCTAssertEqual(account.stale, true)
        XCTAssertEqual(account.staleReason, "http-429")
        XCTAssertEqual(account.usage?.fiveHour?.pct, 41, "the last good numbers still show")
        XCTAssertEqual(account.usageAgeSeconds, 900)
    }

    /// A fetch that failed after a still-fresh success (an active row is
    /// polled every 180 s) leaves `lastError` on an `ok` row. The numbers
    /// are current enough for the engine, so the row is not flagged.
    func testAFreshRowWithALeftoverErrorIsNotStale() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"","active":true,
           "disabled":false,"preferred":false,"usageStatus":"ok",
           "fetchedAt":"2026-09-09T00:57:00Z","ageSeconds":180,"lastError":"timeout",
           "windows":[{"kind":"5h","pct":41,"resetsAt":"2026-09-09T05:59:59Z"}]}]}]}
        """)
        let account = SwapdMapping.fleets(from: list, now: now)[0].accounts[0]
        XCTAssertNil(account.stale)
        XCTAssertNil(account.staleReason)
    }

    /// A sentinel keeps `usage` nil even though the engine parked a
    /// measurement in `lastGood`: its NOTE is the row (cswap's sentinel
    /// rows read the same), and serving numbers under "re-login needed"
    /// would say the account works.
    func testASentinelShowsItsNoteRatherThanTheParkedMeasurement() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"","active":true,
           "disabled":false,"preferred":false,"usageStatus":"relogin-required","windows":[],
           "lastGood":{"fetchedAt":"2026-09-08T00:00:00Z","ageSeconds":90000,
                       "windows":[{"kind":"5h","pct":41}]}}]}]}
        """)
        let account = SwapdMapping.fleets(from: list, now: now)[0].accounts[0]
        XCTAssertEqual(account.usageStatus, "relogin_required")
        XCTAssertNil(account.stale)
        XCTAssertNil(account.usage)
        XCTAssertNil(account.windows)
        XCTAssertNotNil(SentinelNotes.note(for: account.usageStatus))
        // Kept for a display that wants to say how stale the last read was.
        XCTAssertEqual(account.lastGoodUsage?.fiveHour?.pct, 41)
        XCTAssertEqual(account.lastGoodAgeSeconds, 90000)
    }

    func testSentinelStatusesTakeTheAppsSpelling() {
        XCTAssertEqual(SwapdMapping.usageStatus("relogin-required"), "relogin_required")
        XCTAssertEqual(SwapdMapping.usageStatus("token-expired"), "token_expired")
        XCTAssertEqual(SwapdMapping.usageStatus("no-credentials"), "no_credentials")
        XCTAssertEqual(SwapdMapping.usageStatus("api-key"), "api_key")
        // …because every surface renders the note keyed on that spelling.
        XCTAssertEqual(SentinelNotes.short(for: SwapdMapping.usageStatus("relogin-required")),
                       "re-login needed")
        XCTAssertNotNil(SentinelNotes.note(for: SwapdMapping.usageStatus("api-key")))
        // A status this build predates still reads as a note, never a crash.
        XCTAssertEqual(SwapdMapping.usageStatus("unsupported"), "unsupported")
    }

    func testSpendNeedsItsMoneyAndUnknownKindsBecomeNamedGauges() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"","active":true,
           "disabled":false,"preferred":false,"usageStatus":"ok","windows":[
             {"kind":"spend","pct":25,"used":5,"limit":20,"currency":"USD","resetsAt":"2026-10-01T00:00:00Z"},
             {"kind":"monthly","pct":12},
             {"kind":"daily","pct":3}]},
          {"slot":2,"email":"d@b.c","organizationName":"","organizationUuid":"","active":false,
           "disabled":false,"preferred":false,"usageStatus":"ok","windows":[
             {"kind":"spend","pct":25,"used":5}]}]}]}
        """)
        let accounts = SwapdMapping.fleets(from: list, now: now)[0].accounts
        XCTAssertEqual(accounts[0].usage?.spend?.used, 5)
        XCTAssertEqual(accounts[0].usage?.spend?.limit, 20)
        XCTAssertEqual(accounts[0].usage?.spend?.currency, "USD")
        // daily/monthly have no home of their own: shown, never dropped.
        XCTAssertEqual(accounts[0].usage?.scoped?.map(\.name), ["monthly", "daily"])
        // A spend pool with no limit or currency renders nothing.
        XCTAssertNil(accounts[1].usage?.spend)
        XCTAssertNil(accounts[1].usage, "no window left to show")
    }

    /// Mapping alone, with no memory to carry from: `activeUnreadable`
    /// without `activeSlot` says WHY it's missing, but that's not enough
    /// on its own to say who was active.
    func testAnUnreadableActiveWithoutMemoryStaysNil() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,
          "activeUnreadable":"switch-in-progress","accounts":[
          {"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"",
           "active":false,"disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}]}]}
        """)
        let fleet = SwapdMapping.fleets(from: list, now: now)[0]
        XCTAssertNil(fleet.activeNumber)
        XCTAssertFalse(fleet.accounts[0].active)
    }

    /// A stale memory pointing at a slot that no longer exists (removed,
    /// or never real) must not resurrect it as active.
    func testACarriedActiveMustStillExist() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,
          "activeUnreadable":"switch-in-progress","accounts":[
          {"slot":7,"email":"a@b.c","organizationName":"","organizationUuid":"",
           "active":false,"disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}]}]}
        """)
        let fleet = SwapdMapping.fleets(from: list, now: now, carriedActive: { _ in 3 })[0]
        XCTAssertNil(fleet.activeNumber)
        XCTAssertFalse(fleet.accounts[0].active)
    }

    /// swapd #28: while its engine lock is held, swapd names the slot it
    /// last saw active (`lastKnownActiveSlot`) — enough on the very first
    /// poll, with no app memory to carry from, and it outranks memory.
    func testSwapdsLastKnownActiveSlotCarriesWithoutMemory() throws {
        let list = try list("""
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,
          "activeUnreadable":"switch-in-progress","lastKnownActiveSlot":7,"accounts":[
          {"slot":3,"email":"a@b.c","organizationName":"","organizationUuid":"",
           "active":false,"disabled":false,"preferred":false,"usageStatus":"ok","windows":[]},
          {"slot":7,"email":"d@b.c","organizationName":"","organizationUuid":"",
           "active":false,"disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}]}]}
        """)
        let fresh = SwapdMapping.fleets(from: list, now: now)[0]
        XCTAssertEqual(fresh.activeNumber, 7)
        XCTAssertTrue(fresh.accounts[1].active)
        XCTAssertFalse(fresh.accounts[0].active)
        let remembered = SwapdMapping.fleets(from: list, now: now, carriedActive: { _ in 3 })[0]
        XCTAssertEqual(remembered.activeNumber, 7, "swapd's word outranks the app's memory")
    }

    static func account(slot: Int) -> String {
        """
        {"slot":\(slot),"email":"a\(slot)@b.c","organizationName":"","organizationUuid":"",
         "active":true,"disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}
        """
    }
}

/// The subprocess side: what the engine actually runs, and what it makes
/// of the answers. A stub `swapd` script stands in for the binary — the
/// only engine touchpoint is `swapd … --json`, so the stub is the whole
/// contract surface.
final class SwapdEngineTests: XCTestCase {
    var dir: URL!

    override func setUpWithError() throws {
        dir = URL(fileURLWithPath: NSTemporaryDirectory())
            .appendingPathComponent("swapd-tests-\(UUID().uuidString)")
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    }

    override func tearDownWithError() throws {
        try? FileManager.default.removeItem(at: dir)
    }

    /// `list` answers with one healthy account; `refresh`/`ignite` answer
    /// with the same account carrying the window the fetch just saw;
    /// anything else answers the error envelope on stdout and exits 1,
    /// the way swapd's `--json` failures do.
    func makeEngine() throws -> SwapdEngine {
        let argv = dir.appendingPathComponent("argv").path
        func payload(_ resets: String?) -> String {
            let window = resets.map { #"{"kind":"5h","pct":3,"resetsAt":"\#($0)"}"# } ?? ""
            return """
            {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,"activeSlot":1,\
            "accounts":[{"slot":1,"email":"a@b.c","organizationName":"","organizationUuid":"",\
            "active":true,"disabled":false,"preferred":false,"usageStatus":"ok","windows":[\(window)]}]}]}
            """
        }
        let script = """
        #!/bin/sh
        echo "$@" >> "\(argv)"
        case "$1" in
          list|prefer|auto-ignite|alias|reset) echo '\(payload(nil))' ;;
          refresh|ignite) echo '\(payload("2026-09-09T05:59:59Z"))' ;;
          *) echo '{"schemaVersion":1,"error":{"code":"no-such-slot","message":"no slot 9 for claude"}}'; exit 1 ;;
        esac
        """
        let binary = dir.appendingPathComponent("swapd")
        try script.write(to: binary, atomically: true, encoding: .utf8)
        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: binary.path)
        return SwapdEngine(cli: SwapdCLI(binaryPath: binary.path))
    }

    func argv() throws -> [String] {
        let text = try String(contentsOf: dir.appendingPathComponent("argv"), encoding: .utf8)
        return text.split(separator: "\n").map(String.init)
    }

    /// A stub `add-oauth`: the URL line at once, then — after the marker
    /// file appears, standing in for the redirect — the add envelope, or
    /// the error envelope + exit 1 when `FAIL` is set. `refused` answers
    /// the error envelope before any URL, the way a held port does.
    func makeOAuthEngine(refused: Bool = false, fail: Bool = false) throws -> SwapdEngine {
        let argv = dir.appendingPathComponent("argv").path
        let redirect = dir.appendingPathComponent("redirect").path
        let after = fail
            ? #"echo '{"schemaVersion":1,"error":{"code":"invalid-input","message":"the sign-in was refused (access_denied)"}}'; exit 1"#
            : #"echo '{"schemaVersion":1,"slot":2,"email":"b@b.c","created":true}'"#
        let script = refused ? """
        #!/bin/sh
        echo "$@" >> "\(argv)"
        echo '{"schemaVersion":1,"error":{"code":"io","message":"port 54545 is already in use"}}'
        exit 1
        """ : """
        #!/bin/sh
        echo "$@" >> "\(argv)"
        echo '{"schemaVersion":1,"url":"https://claude.ai/oauth/authorize?state=s-1","port":54545}'
        while [ ! -e "\(redirect)" ]; do sleep 0.05; done
        \(after)
        """
        let binary = dir.appendingPathComponent("swapd")
        try script.write(to: binary, atomically: true, encoding: .utf8)
        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: binary.path)
        return SwapdEngine(cli: SwapdCLI(binaryPath: binary.path))
    }

    func redirectLands() throws {
        try Data().write(to: dir.appendingPathComponent("redirect"))
    }

    /// `add-oauth` answers in two lines: the URL comes back with the
    /// engine still running, and `await` returns once the envelope does.
    func testOAuthAddHandsBackTheURLBeforeTheRedirectLands() async throws {
        let engine = try makeOAuthEngine()
        let url = try await engine.beginOAuthAdd(fleet: .claude)
        XCTAssertEqual(url.absoluteString, "https://claude.ai/oauth/authorize?state=s-1")
        XCTAssertEqual(try argv(), ["add-oauth --provider claude --json"])
        let waiting = Task { try await engine.awaitOAuthAdd() }
        try await Task.sleep(nanoseconds: 100_000_000)
        try redirectLands()
        try await waiting.value
    }

    /// The engine's own sentence when the sign-in fails after the URL,
    /// not "exited 1".
    func testOAuthAddReportsTheEnginesRefusalAfterTheURL() async throws {
        let engine = try makeOAuthEngine(fail: true)
        _ = try await engine.beginOAuthAdd(fleet: .claude)
        try redirectLands()
        do {
            try await engine.awaitOAuthAdd()
            XCTFail("expected the refusal")
        } catch let error as CLIError {
            XCTAssertEqual(error.message, "the sign-in was refused (access_denied)")
        }
    }

    /// A refusal before any URL (the port held) surfaces from `begin`.
    func testOAuthAddRefusedBeforeTheURLThrowsFromBegin() async throws {
        let engine = try makeOAuthEngine(refused: true)
        do {
            _ = try await engine.beginOAuthAdd(fleet: .claude)
            XCTFail("expected the refusal")
        } catch let error as CLIError {
            XCTAssertEqual(error.message, "port 54545 is already in use")
        }
    }

    /// Cancelling the wait kills the engine, so the loopback port is free
    /// for the next attempt rather than held by an orphan.
    func testCancellingTheWaitTerminatesTheEngine() async throws {
        let engine = try makeOAuthEngine()
        _ = try await engine.beginOAuthAdd(fleet: .claude)
        let waiting = Task { try await engine.awaitOAuthAdd() }
        try await Task.sleep(nanoseconds: 100_000_000)
        waiting.cancel()
        let started = Date()
        do {
            try await waiting.value
            XCTFail("a terminated engine is a failed wait")
        } catch {
            // The stub loops until the redirect file exists; only a kill
            // ends it this soon.
            XCTAssertLessThan(Date().timeIntervalSince(started), 5)
        }
    }

    func testSnapshotIsOneListCallStampedWithTheEngineID() async throws {
        let fleets = try await makeEngine().snapshot()
        XCTAssertEqual(try argv(), ["list --json"], "one subprocess, no per-account calls")
        XCTAssertEqual(fleets.map(\.key), ["swapd/claude"])
        XCTAssertEqual(fleets[0].accounts.map(\.number), [1])
    }

    /// #1481: an edit's reply is the engine's next snapshot, so the refresh
    /// pass that follows costs no second `list`.
    func testAnEditAnswersWithTheSnapshotOnceAListHasBeenRead() async throws {
        let engine = try makeEngine()
        let early = try await engine.setAutoIgnite(fleet: .claude, number: 1, true)
        XCTAssertNil(early, "nothing to lay the reply over before the first list")
        _ = try await engine.snapshot()
        let fleets = try await engine.setAutoIgnite(fleet: .claude, number: 1, true)
        XCTAssertEqual(fleets?.map(\.key), ["swapd/claude"])
        XCTAssertEqual(try argv().filter { $0.hasPrefix("list") }, ["list --json"], "no second list")
    }

    /// A single-provider verb answers with that provider alone; the others
    /// keep their last reading instead of vanishing from the snapshot.
    func testAnEditsReplyIsLaidOverTheLastFullList() throws {
        func list(_ providers: String) throws -> SwapdList {
            try JSONDecoder().decode(SwapdList.self, from: Data(#"{"schemaVersion":1,"providers":[\#(providers)]}"#.utf8))
        }
        func view(_ provider: String, slot: Int) -> String {
            #"{"provider":"\#(provider)","installed":true,"accounts":[\#(SwapdMappingTests.account(slot: slot))]}"#
        }
        let memory = SwapdActiveMemory()
        XCTAssertNil(memory.merged(with: try list(view("claude", slot: 1))))
        memory.keep(try list(view("claude", slot: 1) + "," + view("gemini", slot: 5)))
        let merged = try XCTUnwrap(memory.merged(with: try list(view("claude", slot: 2))))
        XCTAssertEqual(merged.providers.map(\.provider), ["claude", "gemini"])
        XCTAssertEqual(merged.providers.map { $0.accounts.map(\.slot) }, [[2], [5]])
    }

    func testResetIsTheEnginesOwnVerb() async throws {
        let engine = try makeEngine()
        try await engine.reset(fleet: .claude, number: 1, kind: nil)
        try await engine.reset(fleet: .claude, number: 1, kind: "fable")
        XCTAssertEqual(try argv(), ["reset 1 --provider claude --json",
                                    "reset 1 --kind fable --provider claude --json"])
    }

    func testAntigravityOffersOnlyWhatItsDriverHasAVerbFor() async throws {
        let engine = try makeEngine()
        XCTAssertEqual(engine.capabilities(for: .claude), engine.capabilities)
        let offered = engine.capabilities(for: .antigravity)
        XCTAssertTrue(offered.isSuperset(of: [.switch, .hold, .rename, .remove, .addCurrent]))
        XCTAssertTrue(offered.isDisjoint(with: [.addOAuth, .addToken, .autoSwitch, .ignite, .autoIgnite, .reset]))
        // The stub engine has no `add`; what it was asked is the point.
        try? await engine.addCurrent(fleet: .antigravity)
        XCTAssertEqual(try argv(), ["add --provider antigravity --json"])
    }

    func testAutoIgniteIsTheEnginesOwnVerb() async throws {
        let engine = try makeEngine()
        try await engine.setAutoIgnite(fleet: .claude, number: 1, true)
        try await engine.setAutoIgnite(fleet: .claude, number: 1, false)
        XCTAssertEqual(try argv(), ["auto-ignite 1 on --provider claude --json",
                                    "auto-ignite 1 off --provider claude --json"])
    }

    /// The ignite path's second half: the reset the popup announces comes
    /// from the fetch this call forced, not from the next poll (#338).
    func testRefreshForcesTheSlotAndAnswersWithThatProvidersFleet() async throws {
        let engine = try makeEngine()
        let fleet = try await engine.refresh(fleet: .claude, number: 1)
        XCTAssertEqual(try argv(), ["refresh --slot 1 --provider claude --json"])
        XCTAssertEqual(fleet.provider, .claude)
        XCTAssertEqual(fleet.accounts[0].usage?.fiveHour?.resetsAt, "2026-09-09T05:59:59Z")
        // `refresh` remembers the active slot the same way `snapshot` does
        // (#476) — the carry the popup relies on works down both paths.
        XCTAssertEqual(engine.memory.last(.claude), 1)
    }

    /// A stub `swapd` that answers `list` with one payload per call, in
    /// order (the last payload repeats past the end) — a switch's before,
    /// during, and after across three consecutive polls.
    func makeSequencedEngine(_ payloads: [String]) throws -> SwapdEngine {
        for (index, payload) in payloads.enumerated() {
            try payload.write(to: dir.appendingPathComponent("payload-\(index)"),
                              atomically: true, encoding: .utf8)
        }
        let counter = dir.appendingPathComponent("count").path
        let binary = dir.appendingPathComponent("swapd")
        let body = """
        #!/bin/sh
        n=$(cat "\(counter)" 2>/dev/null || echo 0)
        echo $((n+1)) > "\(counter)"
        last=\(payloads.count - 1)
        [ "$n" -gt "$last" ] && n=$last
        cat "\(dir.path)/payload-$n"
        """
        try body.write(to: binary, atomically: true, encoding: .utf8)
        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: binary.path)
        return SwapdEngine(cli: SwapdCLI(binaryPath: binary.path))
    }

    /// One account view per poll: `activeSlot` when given, `activeUnreadable`
    /// when given, two accounts (3 and 5) so `active` differs per slot.
    func provider(activeSlot: Int?, unreadable: String? = nil) -> String {
        let slotField = activeSlot.map { "\"activeSlot\":\($0)," } ?? ""
        let unreadableField = unreadable.map { "\"activeUnreadable\":\"\($0)\"," } ?? ""
        func account(_ slot: Int) -> String {
            """
            {"slot":\(slot),"email":"a\(slot)@b.c","organizationName":"","organizationUuid":"",
             "active":\(activeSlot == slot),"disabled":false,"preferred":false,"usageStatus":"ok","windows":[]}
            """
        }
        return """
        {"schemaVersion":1,"providers":[{"provider":"claude","installed":true,\
        \(slotField)\(unreadableField)"accounts":[\(account(3)),\(account(5))]}]}
        """
    }

    /// The scenario #476 fixes: a switch mid-flight (`activeUnreadable`,
    /// no `activeSlot`) carries the previous poll's active slot forward
    /// instead of flashing "no active account", and a later real slot
    /// both wins and becomes the new memory.
    func testASwitchInFlightCarriesThePreviousActiveForward() async throws {
        let engine = try makeSequencedEngine([
            provider(activeSlot: 3),
            provider(activeSlot: nil, unreadable: "switch-in-progress"),
            provider(activeSlot: 5),
        ])
        let f1 = try await engine.snapshot()
        XCTAssertEqual(f1[0].activeNumber, 3)

        let f2 = try await engine.snapshot()
        XCTAssertEqual(f2[0].activeNumber, 3, "carried forward while unreadable")
        XCTAssertEqual(f2[0].accounts.first(where: { $0.number == 3 })?.active, true)

        let f3 = try await engine.snapshot()
        XCTAssertEqual(f3[0].activeNumber, 5)
        XCTAssertEqual(engine.memory.last(.claude), 5)
    }

    /// `refresh` reads the same memory `snapshot` writes: a switch caught
    /// mid-flight by the forced fetch still answers with the previous
    /// active slot instead of nil.
    func testRefreshCarriesTheSameMemorySnapshotDoes() async throws {
        let engine = try makeSequencedEngine([
            provider(activeSlot: 3),
            provider(activeSlot: nil, unreadable: "switch-in-progress"),
        ])
        _ = try await engine.snapshot()
        let fleet = try await engine.refresh(fleet: .claude, number: 3)
        XCTAssertEqual(fleet.activeNumber, 3, "refresh carries the same memory snapshot does")
    }

    /// A poll with neither field IS a genuine "no active account" — the
    /// memory must forget, not keep serving the old slot forever.
    func testAGenuineNoActiveForgetsTheMemory() async throws {
        let engine = try makeSequencedEngine([
            provider(activeSlot: 3),
            provider(activeSlot: nil),
            provider(activeSlot: nil, unreadable: "switch-in-progress"),
        ])
        let f1 = try await engine.snapshot()
        XCTAssertEqual(f1[0].activeNumber, 3)

        let f2 = try await engine.snapshot()
        XCTAssertNil(f2[0].activeNumber, "genuinely no active account")

        let f3 = try await engine.snapshot()
        XCTAssertNil(f3[0].activeNumber, "memory was forgotten — nothing left to carry")
    }

    func testAFailedVerbThrowsTheEnginesOwnMessage() async throws {
        do {
            try await makeEngine().remove(fleet: .claude, number: 9)
            XCTFail("a refusal must throw")
        } catch let error as CLIError {
            // The envelope rides STDOUT with a non-zero exit — "exited 1"
            // would tell the user nothing.
            XCTAssertEqual(error.message, "no slot 9 for claude")
        }
        XCTAssertEqual(try argv(), ["remove 9 --yes --provider claude --json"],
                       "--yes is the confirmation swapd demands")
    }

    /// swapd's schema is additive-stable: a BUMP means a shape this build
    /// cannot read, and reading it anyway would render wrong numbers.
    func testANewerSchemaIsRefusedInsteadOfRendered() throws {
        let cli = try makeEngine().cli
        XCTAssertNoThrow(try cli.decodeList(Data(#"{"schemaVersion":1,"providers":[]}"#.utf8)))
        do {
            _ = try cli.decodeList(Data(#"{"schemaVersion":2,"providers":[]}"#.utf8))
            XCTFail("a bumped schema must be refused")
        } catch let error as EngineError {
            XCTAssertEqual(error, .unsupported("swapd speaks schema v2; this build reads v1"))
        }
    }

    func testWritesCarryTheProviderAndAnUnknownOneIsRefused() async throws {
        let engine = try makeEngine()
        try await engine.setPreferred(fleet: .claude, number: 2, true)
        try await engine.rename(fleet: .claude, number: 2, "  ")
        do {
            try await engine.switchTo(fleet: .other, number: 1)
            XCTFail("`.other` has no id to send back")
        } catch let error as EngineError {
            XCTAssertEqual(error, .unsupported(
                "that provider (swapd calls it something this build doesn't know)"))
        }
        XCTAssertEqual(try argv(), ["prefer 2 on --provider claude --json",
                                    "alias 2 --unset --provider claude --json"])
    }

    func testCapabilitiesOmitWhatSwapdHasNoVerbFor() async throws {
        let engine = try makeEngine()
        XCTAssertTrue(engine.capabilities.contains(.refreshAccount))
        XCTAssertTrue(engine.capabilities.contains(.addOAuth), "`add-oauth` (swapd 0.2)")
        for missing in [EngineCapabilities.costReport, .notify] {
            XCTAssertFalse(engine.capabilities.contains(missing))
        }
        do {
            _ = try await engine.usageReport(days: 7)
            XCTFail("no cost report")
        } catch let error as EngineError {
            XCTAssertEqual(error, .unsupported("costReport"))
        }
    }
}
#endif
