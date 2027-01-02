import Foundation
import XCTest
@testable import BBCore

private extension Kind { static let dummy = Kind(rawValue: "dummy"), lever = Kind(rawValue: "lever"), raft = Kind(rawValue: "raft") }

/// Conditions, phases, falls, lights, story cards, awards, camera and the exit of levels with a header (LevelRun.swift).
final class LevelRunTests: XCTestCase {
    static let kinds: [KindDef] = [
        KindDef(.dummy, boss: true, make: { _, e in e.hp = 40; e.maxHp = 40 }),
        KindDef(.lever, onStrike: { g, e, deed in
            if deed != "gun:flick" && deed != "dash" { return false }
            g.announce("switch:" + e.id); return true
        }),
        KindDef(.raft, solid: true, steady: false),
    ]
    static let boss = #"{"k": "dummy", "id": "b", "x0": 24, "x1": 26, "y0": 0, "y1": 2}"#
    static let gate = #"{"k": "ledge", "id": "gate", "x0": 30, "x1": 30.5, "y0": 0, "y1": 9, "opensBy": "kill:b"}"#

    func make(_ file: JSONValue, start: RunStart = RunStart()) -> Game { TestLevel.game(file, families: [Self.kinds], start: start) }

    // MARK: the three kinds of level can be entered, failed, retried and cleared

    private func playThrough(_ g: Game, kill: Bool, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(g.p.x, g.head.startX); XCTAssertEqual(g.screen, .play)
        TestLevel.run(g, 5)
        XCTAssertEqual(g.p.y, g.head.startY, accuracy: 1e-6, "falls at the start", file: file, line: line)
        for _ in 0..<3 { g.hit(); g.p.graceUntil = 0 }
        XCTAssertEqual(g.restarts, 1, file: file, line: line); XCTAssertEqual(g.bells, g.maxBells)
        XCTAssertEqual(g.p.x, g.head.startX, accuracy: 0.01)
        g.placePair((g.head.exit!.x0 + g.head.exit!.x1) / 2, g.head.exit!.y0 + 1)
        g.tick { StepInput() }
        XCTAssertEqual(g.screen, .play, "the exit is open with the boss alive", file: file, line: line)
        if kill { g.damage(g.byId("b")!, 999, "flick") }
        for _ in 0..<2000 where g.screen == .play { g.tick { StepInput() } }
        XCTAssertEqual(g.screen, .clear, file: file, line: line)
    }

    func testStage() {
        let f = TestLevel.file(exit: #"{"x0": 38, "x1": 40, "y0": -1, "y1": 4, "gatedBy": "kill:b"}"#, [TestLevel.floor, Self.boss, Self.gate].joined(separator: ","))
        let g = make(f)
        playThrough(g, kill: true)
        XCTAssertTrue(g.byId("gate")!.hidden)
    }

    func testClimb() {
        let f = TestLevel.file(#""camera": {"mode": "climb", "x0": 0, "x1": 10.3}"#, length: 11, exit: #"{"x0": 0, "x1": 11, "y0": 20, "y1": 25, "gatedBy": "kill:b"}"#,
                               TestLevel.floor + "," + Self.boss + #", {"k": "ledge", "id": "top", "x0": 0, "x1": 10.3, "y0": 19.7, "y1": 20}"#)
        let g = make(f)
        XCTAssertTrue(g.climb)
        // Only the height counts in a Climb: walking past the old right edge ends nothing.
        g.damage(g.byId("b")!, 999, "flick")
        g.placePair(10.9, 0); TestLevel.run(g, 10)
        XCTAssertEqual(g.screen, .play)
        playThrough(make(f), kill: true)
    }

    func testBoss() {
        let f = TestLevel.file("""
        "camera": {"mode": "fixed", "screens": [{"id": "fight", "x0": 20, "y0": -0.9}]}, "pocketPick": true,
        "cards": [{"id": "mother", "kind": "story", "s": 1, "textKey": "cut.hip"}],
        "awards": [{"id": "r1", "rule": "noBells"}, {"id": "r2", "rule": "expert"}, {"id": "r3", "rule": "event:trick"}],
        "boss": {"phases": [{"id": "one"}, {"id": "two"}]}
        """, exit: #"{"x0": 38, "x1": 40, "y0": -1, "y1": 4, "gatedBy": "kill:b", "card": "mother"}"#, [TestLevel.floor, Self.boss, Self.gate].joined(separator: ","))
        let g = make(f)
        XCTAssertTrue(g.endlessAmmo); XCTAssertEqual(g.ribbonTotal, 3)
        playThrough(g, kill: true)
        XCTAssertEqual(g.ribbonIds, ["r1"], "no bell lost since the restart; not Expert; no trick")
        // The same again with the trick, after a hit.
        let h = make(f)
        h.damage(h.byId("b")!, 999, "flick"); h.hit(); h.announce("event:trick")
        h.placePair(39, 0); h.tick { StepInput() }
        XCTAssertEqual(h.card?.kind, .story); XCTAssertEqual(h.card?.id, "mother"); XCTAssertEqual(h.screen, .play)
        TestLevel.run(h, 200)
        XCTAssertEqual(h.screen, .clear); XCTAssertEqual(h.ribbonIds, ["r3"])
    }

    // MARK: conditions

    func testGatesOpenByFactsAndDeedsAndStayOpen() {
        let g = make(TestLevel.file("", TestLevel.floor + """
        , {"k": "nl", "id": "nl0", "idx": 0, "x": 2, "x0": 1.5, "x1": 2.5, "y0": 0, "y1": 1.3}
        , {"k": "ledge", "id": "web", "x0": 6, "x1": 6.3, "y0": 0, "y1": 9, "opensBy": "dash"}
        , {"k": "lever", "id": "fan", "x0": 9, "x1": 9.5, "y0": 0.3, "y1": 1}
        , {"k": "ledge", "id": "door", "x0": 12, "x1": 12.3, "y0": 0, "y1": 9, "opensBy": "switch:fan, event:never"}
        , {"k": "ledge", "id": "way", "x0": 14, "x1": 15, "y0": 1, "y1": 1.3, "hidden": true, "appearsBy": "switch:fan"}
        """))
        TestLevel.run(g, 200, x: 1)
        XCTAssertEqual(g.p.x, 6 - g.k.bodyW / 2, accuracy: 0.001, "the web holds")
        XCTAssertTrue(g.byId("way")!.hidden)
        TestLevel.run(g, 1, x: 1, Buttons.special); TestLevel.run(g, 60, x: 1)
        XCTAssertTrue(g.byId("web")!.hidden, "the dash breaks it")
        // A flick at the lever: the door goes and the way appears.
        g.placePair(7.5, 0); g.p.facing = 1
        TestLevel.run(g, 60, Buttons.throwBtn)
        XCTAssertTrue(g.happened("switch:fan")); XCTAssertTrue(g.byId("door")!.hidden); XCTAssertFalse(g.byId("way")!.hidden)
        // A restart takes the switch back, but not what has been opened.
        g.forceRestart(); TestLevel.run(g, 2)
        XCTAssertFalse(g.happened("switch:fan")); XCTAssertTrue(g.byId("way")!.hidden)
        XCTAssertTrue(g.byId("web")!.hidden); XCTAssertTrue(g.byId("door")!.hidden)
    }

    func testWonArenasAndBossesStayWon() {
        let g = make(TestLevel.file("", [TestLevel.floor, Self.boss, Self.gate].joined(separator: ",")))
        g.announce("room:a", forGood: true); g.announce("room:b")
        g.damage(g.byId("b")!, 999, "flick"); TestLevel.run(g, 2)
        g.forceRestart()
        XCTAssertTrue(g.happened("room:a")); XCTAssertFalse(g.happened("room:b"))
        XCTAssertTrue(g.byId("b")!.dead); XCTAssertTrue(g.byId("gate")!.hidden)
    }

    func testThingsComeAndGoWithThePhase() {
        let g = make(TestLevel.file(#""boss": {"phases": [{"id": "one"}, {"id": "two"}]}"#, TestLevel.floor + """
        , {"k": "ledge", "id": "a", "x0": 6, "x1": 7, "y0": 1, "y1": 1.3, "inPhase": ["one"]}
        , {"k": "ledge", "id": "b2", "x0": 8, "x1": 9, "y0": 1, "y1": 1.3, "hidden": true, "inPhase": ["two"]}
        , {"k": "ledge", "id": "g", "x0": 12, "x1": 13, "y0": 1, "y1": 1.3, "opensBy": "phaseEnd:one"}
        """))
        func here(_ id: String) -> Bool { !g.byId(id)!.hidden }
        XCTAssertTrue(here("a")); XCTAssertFalse(here("b2")); XCTAssertTrue(here("g"))
        g.checkpointHere(x: 3, y: 0)
        g.setBossPhase("two"); TestLevel.run(g, 1)
        XCTAssertFalse(here("a")); XCTAssertTrue(here("b2")); XCTAssertFalse(here("g"))
        g.forceRestart(); TestLevel.run(g, 1)
        XCTAssertEqual(g.bossPhase, "one"); XCTAssertTrue(here("a")); XCTAssertFalse(here("b2"))
        XCTAssertEqual(g.p.x, 3, accuracy: 1e-9)
    }

    // MARK: falls

    func testAFallCostsABellAndPutsThePairBackOnSteadyGround() {
        let g = make(TestLevel.file(#""pitRules": [{"x0": 10, "x1": 20, "mode": "bell", "putBack": "lastGround", "safeS": 1.2}]"#, """
        {"k": "floor", "id": "a", "x0": -5, "x1": 10, "y0": -20, "y1": 0}, {"k": "raft", "id": "r", "x0": 10, "x1": 12, "y0": -0.3, "y1": 0},
        {"k": "floor", "id": "c", "x0": 20, "x1": 60, "y0": -20, "y1": 0}
        """))
        TestLevel.run(g, 600, x: 1, until: { $0.bells < 3 })
        XCTAssertEqual(g.bells, 2); XCTAssertEqual(g.restarts, 0)
        XCTAssertEqual(g.p.x, 10 - g.k.bodyW / 2, accuracy: 0.01, "not on the raft, which is not steady")
        XCTAssertEqual(g.p.y, 0); XCTAssertGreaterThan(g.p.graceUntil, g.frame)
        // Two more falls: back to the light.
        for _ in 0..<2 { let n = g.bells; TestLevel.run(g, 600, x: 1, until: { $0.bells != n }) }
        XCTAssertEqual(g.restarts, 1); XCTAssertEqual(g.bells, 3)
        XCTAssertEqual(g.p.x, 2, accuracy: 0.3)
    }

    // MARK: lights

    func testEveryLightFillsTheGunOnce() {
        let g = make(TestLevel.file("", TestLevel.floor + (0..<3).map { #", {"k": "nl", "id": "nl\#($0)", "idx": \#($0), "x": \#(4 + $0 * 4), "x0": \#(3.5 + Double($0 * 4)), "x1": \#(4.5 + Double($0 * 4)), "y0": 0, "y1": 1.3}"# }.joined()))
        g.giveGun("crossbow"); let full = g.gunAmmo!
        g.gunAmmo = 3
        TestLevel.run(g, 400, x: 1, until: { $0.currentCheckpoint == 0 }); XCTAssertEqual(g.gunAmmo, full)
        g.gunAmmo = nil
        TestLevel.run(g, 400, x: 1, until: { $0.currentCheckpoint == 1 }); XCTAssertEqual(g.gunAmmo, full, "an empty gun comes back")
        g.gunAmmo = 1; g.forceRestart(); XCTAssertEqual(g.gunAmmo, full)
    }

    func testStartAtALight() {
        var start = RunStart(); start.startLight = 1
        let g = make(TestLevel.file("", TestLevel.floor + (0..<2).map { #", {"k": "nl", "id": "nl\#($0)", "idx": \#($0), "x": \#(4 + $0 * 4), "x0": 3, "x1": 9, "y0": 0, "y1": 1.3}"# }.joined()), start: start)
        XCTAssertEqual(g.p.x, 8); XCTAssertEqual(g.currentCheckpoint, 1); XCTAssertTrue(g.byId("nl0")!.lit)
    }

    // MARK: clock

    func testBeatNeverJumpsAndARestartTakesItBack() {
        let g = make(TestLevel.file("", TestLevel.floor))
        TestLevel.run(g, 120); XCTAssertEqual(g.beat, 2, accuracy: 1e-9)
        g.setTempo(160, over: 0.5)
        var last = g.beat
        for _ in 0..<120 { TestLevel.run(g, 1); XCTAssertLessThan(g.beat - last, 160.0 / 60 / 120 + 1e-9); XCTAssertGreaterThan(g.beat, last); last = g.beat }
        XCTAssertEqual(g.tempo, 160)
        g.forceRestart(); XCTAssertEqual(g.beat, 0); XCTAssertEqual(g.tempo, 120)
    }

    // MARK: camera

    private func sees(_ g: Game) -> (x0: Double, x1: Double, y0: Double, y1: Double) {
        let y0 = g.camBottom + g.k.groundFrac * g.k.viewH * (1 - 1 / g.zoom), cx = g.camX + g.viewW / 2
        return (cx - g.viewW / 2 / g.zoom, cx + g.viewW / 2 / g.zoom, y0, y0 + g.k.viewH / g.zoom)
    }

    func testBossPictureFitsEveryScreen() {
        for width in [7.776, 10.37, 12.64] {                       // iPad 4:3, 16:9, iPhone 19.5:9
            let g = make(TestLevel.file(#""camera": {"mode": "fixed", "screens": [{"id": "fight", "x0": 20, "y0": -0.9}]}"#, TestLevel.floor))
            g.viewW = width
            XCTAssertEqual(g.zoom, 1)
            g.hitFreeRun(to: 25); TestLevel.run(g, 400)
            let v = sees(g)
            XCTAssertLessThanOrEqual(v.x0, 20.01, "\(width)"); XCTAssertGreaterThanOrEqual(v.x1, 30.36, "\(width)")
            XCTAssertEqual(v.y0, -0.9, accuracy: 0.01); XCTAssertGreaterThanOrEqual(v.y1, 4.92)
            // Walking about inside does not move it.
            let before = g.camX; TestLevel.run(g, 100, x: 1); XCTAssertEqual(g.camX, before, accuracy: 0.01)
        }
    }

    func testClimbShowsTheWholeShaftAndArenasHoldTheHeight() {
        for width in [7.776, 12.64] {
            let g = make(TestLevel.file(#""camera": {"mode": "climb", "x0": 0, "x1": 10.3}"#, TestLevel.floor + #", {"k": "ledge", "id": "l", "x0": 0, "x1": 10.3, "y0": 11.7, "y1": 12}"#))
            g.viewW = width
            XCTAssertLessThanOrEqual(sees(g).x0, 0.05); XCTAssertGreaterThanOrEqual(sees(g).x1, 10.25)
            g.placePair(5, 12); TestLevel.run(g, 300)
            let v = sees(g); XCTAssertLessThan(v.y0, 12); XCTAssertGreaterThan(v.y1, 12 + g.k.bodyH)
            g.holdView(floorY: 12); TestLevel.run(g, 300)
            XCTAssertEqual(sees(g).y0, 12 - g.k.groundFrac * g.k.viewH, accuracy: 0.01)
        }
    }

    func testStageFollowsTheGroundButNotAFall() {
        let g = make(TestLevel.file("", """
        {"k": "floor", "id": "a", "x0": -5, "x1": 10, "y0": -20, "y1": 0}, {"k": "floor", "id": "c", "x0": 12, "x1": 60, "y0": -20, "y1": 12}
        """))
        g.placePair(20, 12); TestLevel.run(g, 300)
        XCTAssertEqual(sees(g).y0, 12 - g.k.groundFrac * g.k.viewH, accuracy: 0.02)
        g.placePair(11, 3)
        var low = 99.0
        TestLevel.run(g, 200, until: { low = min(low, self.sees($0).y0); return $0.p.y < -5 || $0.restarts > 0 })
        XCTAssertGreaterThan(low, 2, "the picture does not fall into the pit")
    }

    // MARK: the shipped files

    func testShippedHeaders() throws {
        for id in 4...15 {
            let file = try RouteTests.load("ButtonBobbin/Resources/Level\(id)/level\(id).json"), h = LevelHeader(file)
            XCTAssertTrue(h.own, "\(id)"); XCTAssertNotNil(h.exit); XCTAssertEqual(h.climb, id % 3 == 2, "\(id)")
            let boss = file["boss.entity"].str ?? ""
            XCTAssertEqual(h.exitGate, "kill:" + boss); XCTAssertTrue(file["entities"].list.contains { $0["id"].str == boss })
            XCTAssertFalse(h.screens.isEmpty, "\(id)"); XCTAssertFalse(h.moves.isEmpty); XCTAssertGreaterThanOrEqual(h.phases.count, 2)
            for s in h.screens where s.zoom == 1 && id != 12 {       // the whole arena is in the picture
                XCTAssertGreaterThanOrEqual(h.arena!.x0, s.x0 - 0.05, "\(id)"); XCTAssertLessThanOrEqual(h.arena!.x1, s.x0 + 10.45, "\(id)")
            }
            for s in h.stories where !s.textKey.isEmpty { XCTAssertGreaterThan(s.s, 0) }
        }
    }
}

private extension Game {
    /// Runs along the ground to x, whatever is in the way of a real pair.
    func hitFreeRun(to x: Double) { placePair(x, p.y) }
}
