import Foundation
import XCTest
@testable import BBCore

private extension Kind { static let rope = Kind(rawValue: "rope"), zip = Kind(rawValue: "zip"), cloth = Kind(rawValue: "cloth"), belt = Kind(rawValue: "belt"), fan = Kind(rawValue: "fan"), coralTarget = Kind(rawValue: "coralTarget"), foe = Kind(rawValue: "foe") }

/// One small room for each move of Levels 4 to 15, in the real simulation.
final class MoveRoomTests: XCTestCase {
    static let kinds: [KindDef] = [
        KindDef(.rope, make: { $0.ropeMake($1) }, step: { $0.ropeStep($1) }, touch: { g, e, _ in g.ropeTouch(e) }, hold: { $0.ropeHold($1, $2) }),
        KindDef(.zip, make: { $0.zipMake($1) }, touch: { g, e, _ in g.zipTouch(e) }, hold: { $0.zipHold($1, $2) }),
        KindDef(.cloth, solid: true),
        KindDef(.belt, solid: true, steady: false, step: { g, e in e.dx = e.spec.d("v") * g.k.pt * g.k.dt; e.x0 += e.dx; e.x1 += e.dx }),
        KindDef(.fan, step: { g, e in g.air.pushX += e.spec.d("v") * g.k.pt }),
        KindDef(.coralTarget, make: { g, e in g.centreBox(e, e.x, e.y) }),
        KindDef(.foe, make: { _, e in e.hp = e.spec["hp"].num ?? 300; e.maxHp = e.hp }),
    ]
    typealias M = MovesTests
    static let pt = MovesTests.PT

    private func room(_ e: [String], moves: [String] = TestLevel.all.filter { $0 != "breakaway" }, head: String = "", start: (Double, Double) = (2, 0), sections: String = "") -> Game {
        TestLevel.game(TestLevel.file(([head, sections].filter { !$0.isEmpty }).joined(separator: ","), length: 300, moves: moves, start: start, e.joined(separator: ",")), families: [Self.kinds])
    }
    private func box(_ k: String, _ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double, _ more: String = "") -> String { M.ent(k, x0, x1, y0, y1, more) }
    private let floor = TestLevel.floor
    private func h(_ g: Game) -> Double { g.p.y / Self.pt }

    // MARK: walls

    func testWallKickIs320UpAnd300Away() {
        let g = room([floor, box("wall", 60, 80, 0.5, 400, #""wall": true"#)])
        g.placePair(60 - g.k.bodyW / 2, 0)
        for i in 0..<60 { g.tick { M.input(M.Act(stick: 1, jump: i < 40)) } }
        let x0 = g.p.x, y0 = g.p.y
        var top = y0, far = x0, n = 0
        while !g.p.grounded && n < 400 { g.tick { M.input(M.Act(stick: 0, jump: true)) }; top = max(top, g.p.y); far = min(far, g.p.x); n += 1 }
        XCTAssertEqual((top - y0) / Self.pt, 320, accuracy: 2); XCTAssertEqual((x0 - far) / Self.pt, 300, accuracy: 3)
    }

    /// Presses Jump anew at every wall contact and steers back. Returns the height gained a kick.
    private func kicks(_ width: Double?) -> Double? {
        var e = [floor, box("wall", 60, 80, 0.3, 400, #""wall": true"#)]
        if let w = width { e.append(box("wall", 40, 60 - w * Self.pt, 0.3, 400, #""wall": true"#)) }
        let g = room(e)
        g.placePair(60 - (width ?? 300) * Self.pt / 2, 0)
        var dir = 1.0, held = false, ys: [Double] = [], away = 0
        for i in 0..<3000 {
            away -= 1
            if i > 5 && !g.p.grounded && g.p.wallSide == dir && away <= 0 {
                if held { held = false; g.tick { M.input(M.Act(stick: dir)) }; continue }
                ys.append(h(g)); held = true; away = 12
                if width != nil { dir = -dir }
                if ys.count == 9 { return (ys[8] - ys[2]) / 6 }
                g.tick { M.input(M.Act(stick: dir, jump: true)) }
                continue
            }
            if g.p.grounded && i > 5 { if i > 200 { return nil }; held = i % 2 == 0 }
            g.tick { M.input(M.Act(stick: dir, jump: held)) }
        }
        return nil
    }

    func testTwoWallsAreAChimneyAndOneWallIsNoLadder() {
        XCTAssertEqual(kicks(420) ?? 0, 307, accuracy: 8); XCTAssertEqual(kicks(560) ?? 0, 205, accuracy: 8)
        XCTAssertLessThan(kicks(nil) ?? 0, 1)
    }

    func testSlideStartsSlowAndMantleTakesThePlainJumpTo408() {
        let g = room([floor, box("wall", 60, 80, 0, 400, #""wall": true"#)])
        g.placePair(59, 0)
        for i in 0..<60 { g.tick { M.input(M.Act(jump: i < 50)) } }
        var fastest = 0.0
        for _ in 0..<60 { g.tick { M.input(M.Act()) }; fastest = max(fastest, -g.p.vy / Self.pt) }
        XCTAssertLessThan(fastest, 241)
        func onto(_ pt: Double) -> Bool {
            let g = room([floor, box("ledge", 60, 200, 0, pt * Self.pt)]); g.placePair(59, 0)
            for i in 0..<400 { g.tick { M.input(M.Act(jump: i > 40)) }; if g.p.grounded && g.p.y > 0.5 { return true } }
            return false
        }
        XCTAssertTrue(onto(400)); XCTAssertFalse(onto(416))
    }

    func testScrambleNeedsClothAndTires() {
        func climb(_ kind: String, _ more: String = "") -> Double {
            let g = room([floor, box(kind, 60, 80, 0, 400, more)]); g.placePair(59.2, 0)
            var top = 0.0
            for i in 0..<700 { g.tick { M.input(M.Act(stick: 1, jump: i > 20 && i < 70, up: i >= 70)) }; top = max(top, h(g)) }
            return top
        }
        XCTAssertEqual(climb("cloth"), 722, accuracy: 4); XCTAssertEqual(climb("ledge", #""surf": "cloth""#), 722, accuracy: 4)
        XCTAssertLessThan(climb("ledge", #""surf": "wood""#), 345)
    }

    func testHoldingStillOnClothCostsAQuarter() {
        let g = room([floor, box("cloth", 60, 80, 0, 400)]); g.placePair(59.2, 0)
        for i in 0..<60 { g.tick { M.input(M.Act(stick: 1, jump: i < 50)) } }
        TestLevel.run(g, 60, x: 1); XCTAssertEqual(g.p.m.act, .cling)
        let y = g.p.y, s = g.p.m.stamina
        TestLevel.run(g, 100, x: 1)
        XCTAssertEqual(g.p.y, y, accuracy: 1e-6); XCTAssertEqual(s - g.p.m.stamina, 25, accuracy: 0.01)
        // Bobbin shoots behind them while they cling.
        TestLevel.run(g, 20, x: 1, Buttons.throwBtn)
        XCTAssertLessThan(g.shots.first?.vx ?? 1, 0)
    }

    // MARK: specials

    func testOneAirSpecialAnAirtime() {
        let g = room([floor])
        for i in 0..<30 { g.tick { M.input(M.Act(stick: 0, jump: i < 30)) } }
        g.tick { M.input(M.Act(stick: 0, jump: true, spec: true, up: true)) }
        XCTAssertTrue(g.p.m.rising); let v = g.p.vy
        TestLevel.run(g, 1); g.tick { M.input(M.Act(stick: 0, spec: true, up: true)) }
        XCTAssertLessThan(g.p.vy, v, "no second Rise"); TestLevel.run(g, 1); g.tick { M.input(M.Act(stick: 1, spec: true)) }
        XCTAssertEqual(g.p.hb.ph, 0, "and no dash after it")
    }

    func testRiseBreaksAWebCeilingAndNothingElseDoes() {
        func up(_ web: String, rise: Bool) -> Double {
            let g = room([floor, box("ledge", 0, 20, 2.4, 2.6, #""id": "web", "opensBy": "\#(web)""#)]); var top = 0.0
            for i in 0..<160 { g.tick { M.input(M.Act(stick: 0, jump: i < 60, spec: rise && i == 10, up: rise && i == 10)) }; top = max(top, g.p.y) }
            return top
        }
        XCTAssertEqual(up("rise", rise: false), 2.4 - 1.35, accuracy: 0.01); XCTAssertEqual(up("dash", rise: true), 2.4 - 1.35, accuracy: 0.01)
        XCTAssertGreaterThan(up("rise", rise: true), 1.6)
    }

    func testTailSpinSlipsALowGapAndTheHeadbuttDoesNot() {
        func through(_ leader: Leader) -> Double {
            let g = room([floor, box("wall", 10, 11, 160 * Self.pt, 20)]); g.placePair(8.5, 0); g.p.leader = leader
            TestLevel.run(g, 20, x: 1); TestLevel.run(g, 1, x: 1, Buttons.special); TestLevel.run(g, 80, x: 1)
            return g.p.x
        }
        XCTAssertGreaterThan(through(.bobbin), 11.4); XCTAssertEqual(through(.button), 10 - 0.4, accuracy: 0.01)
        // Ending under a low ceiling the pair stays low until it is out.
        let g = room([floor, box("wall", 10, 15, 160 * Self.pt, 20)]); g.placePair(8.5, 0); g.p.leader = .bobbin
        TestLevel.run(g, 20, x: 1); TestLevel.run(g, 1, x: 1, Buttons.special); TestLevel.run(g, 60, x: 1)
        XCTAssertTrue(g.p.m.low); XCTAssertLessThan(g.p.x, 15)
        TestLevel.run(g, 200, x: 1); XCTAssertFalse(g.p.m.low); XCTAssertGreaterThan(g.p.x, 15.3)
    }

    func testMovesThatAreNotTaughtDoNothing() {
        let g = room([floor], moves: ["pounce", "mantle"])
        TestLevel.run(g, 1, x: 1, Buttons.special); XCTAssertEqual(g.p.hb.ph, 0)
        TestLevel.run(g, 1, Buttons.swap); XCTAssertEqual(g.p.leader, .button)
    }

    // MARK: what the world does

    func testCarrierSpeedGoesAlongUpTo832() {
        func off(_ v: Double) -> Double {
            let g = room([box("belt", 0, 12, -0.3, 0, #""v": \#(v)"#), box("floor", -50, -40, -1, 0)]); g.placePair(4, 0)
            TestLevel.run(g, 60, x: 1); TestLevel.run(g, 1, x: 1, Buttons.jump)
            TestLevel.run(g, 20, x: 1, Buttons.jump)
            return g.p.vx / Self.pt
        }
        XCTAssertEqual(off(0.001), 520, accuracy: 1); XCTAssertEqual(off(200), 720, accuracy: 3); XCTAssertEqual(off(500), 832, accuracy: 1)
    }

    func testWindPushesButLettingGoStillStops() {
        let g = room([floor, M.ent("fan", 0, 1, 0, 1, #""v": -400"#)]); g.placePair(20, 0)
        TestLevel.run(g, 120)
        XCTAssertEqual((20 - g.p.x) / Self.pt, 210, accuracy: 1, "never more than 210 a second"); XCTAssertEqual(g.p.vx, 0)
    }

    func testGravityComesAndGoesInHalfASecond() {
        let g = room([floor], sections: #""sections": [{"id": "a", "x0": -9, "x1": 10}, {"id": "b", "x0": 10, "x1": 99, "gravity": 0.7}]"#)
        XCTAssertEqual(g.grav, 1)
        g.p.x = 20; TestLevel.run(g, 30); XCTAssertEqual(g.grav, 0.85, accuracy: 0.01); TestLevel.run(g, 40); XCTAssertEqual(g.grav, 0.7)
        g.setGravity(1.3); TestLevel.run(g, 61); XCTAssertEqual(g.grav, 1.3)
        var top = 0.0; for _ in 0..<80 { TestLevel.run(g, 1, Buttons.jump); top = max(top, h(g)) }
        XCTAssertEqual(top, 261, accuracy: 1)
    }

    func testAHeavyThingSlowsAndButtonAloneIsFast() {
        let g = room([floor, box("box", 5, 6, 0, 1, #""heavy": true"#)])
        g.ents[1].state = .carried; g.p.carry = 1; TestLevel.run(g, 60, x: 1); XCTAssertEqual(g.p.vx / Self.pt, 416, accuracy: 1)
        let solo = room([floor], sections: #""sections": [{"id": "a", "x0": -9, "x1": 99, "moves": ["solo", "dash", "rise"]}]"#)
        XCTAssertTrue(solo.solo); TestLevel.run(solo, 60, x: 1); XCTAssertEqual(solo.p.vx / Self.pt, 570, accuracy: 1)
        TestLevel.run(solo, 60, Buttons.throwBtn); XCTAssertTrue(solo.shots.isEmpty, "no flick without Bobbin")
        TestLevel.run(solo, 1, Buttons.swap); XCTAssertEqual(solo.p.leader, .button)
        solo.reunite(); TestLevel.run(solo, 1); TestLevel.run(solo, 1, Buttons.swap); XCTAssertEqual(solo.p.leader, .bobbin)
        solo.forceRestart(); XCTAssertTrue(solo.solo, "the light was before they met")
    }

    // MARK: ropes and zip lines

    func testRope() {
        let g = room([floor, #"{"k": "rope", "id": "r", "x": 20, "y0": 1, "y1": 8, "swingS": 1.6}"#, #"{"k": "rope", "id": "still", "x": 40, "y0": 1, "y1": 8}"#])
        g.placePair(40, 1.5); g.p.grounded = false
        TestLevel.run(g, 2); XCTAssertEqual(g.p.held, g.index["still"]); XCTAssertEqual(g.p.x, 40, accuracy: 1e-6)
        let y = g.p.y; TestLevel.run(g, 60, y: -1); XCTAssertEqual((g.p.y - y) / Self.pt, 140, accuracy: 3)
        let y2 = g.p.y; TestLevel.run(g, 30, y: 1); XCTAssertEqual((y2 - g.p.y) / Self.pt, 90, accuracy: 3)
        // Shooting while hanging, then a jump 250 up with the run.
        TestLevel.run(g, 10, Buttons.throwBtn); XCTAssertFalse(g.shots.isEmpty)
        let y3 = g.p.y; var top = 0.0
        TestLevel.run(g, 1, x: 1, Buttons.jump); XCTAssertEqual(g.p.held, -1)
        for _ in 0..<60 { TestLevel.run(g, 1, x: 1); top = max(top, g.p.y) }
        XCTAssertEqual((top - y3) / Self.pt, 250, accuracy: 6); XCTAssertGreaterThan(g.p.x, 41)
        // Down to the floor: standing.
        g.placePair(40, 1); g.p.grounded = false; TestLevel.run(g, 2); TestLevel.run(g, 200, y: 1)
        XCTAssertTrue(g.p.grounded); XCTAssertEqual(g.p.y, 0)
        // Pumping makes it swing, never faster than 700.
        g.placePair(20, 2); g.p.grounded = false; TestLevel.run(g, 2); XCTAssertEqual(g.p.held, g.index["r"])
        var far = 0.0, fast = 0.0, last = g.p.x
        for i in 0..<960 { TestLevel.run(g, 1, x: (i / 96) % 2 == 0 ? 1 : -1); far = max(far, abs(g.p.x - 20)); fast = max(fast, abs(g.p.x - last) * 120 / Self.pt); last = g.p.x }
        XCTAssertGreaterThan(far, 0.9); XCTAssertGreaterThan(fast, 500); XCTAssertLessThan(fast, 720)
    }

    func testZipLine() {
        let g = room([box("floor", -5, 5, -20, 0), box("floor", 16, 60, -20, 0), #"{"k": "zip", "id": "z", "x0": 5.5, "y0": 2.3, "x1": 15.5, "y1": 1.6}"#])
        g.placePair(3, 0)
        var fast = 0.0, hung = false
        TestLevel.run(g, 400, x: 1, until: { g in if g.p.x > 4.2 && g.p.grounded && g.p.x < 6 { return true }; return false })
        for i in 0..<400 where !(hung && g.p.grounded) {
            let x = g.p.x; TestLevel.run(g, 1, x: 1, i < 30 ? Buttons.jump : 0); if g.p.held >= 0 { hung = true; if g.p.m.holdF > 12 { fast = max(fast, (g.p.x - x) * 120 / Self.pt) } }
        }
        XCTAssertTrue(hung); XCTAssertGreaterThan(g.p.x, 16); XCTAssertEqual(g.bells, 3); XCTAssertEqual(g.restarts, 0)
        XCTAssertGreaterThan(fast, 650); XCTAssertLessThan(fast, 840)
    }

    // MARK: Brother Toss

    func testTossToALedgeIsSafeAndQuick() {
        let g = room([floor, box("ledge", 1, 6, 420 * Self.pt - 0.3, 420 * Self.pt, #""oneWay": true"#)])
        TestLevel.run(g, 1, y: -1, Buttons.swap)
        XCTAssertNotNil(g.toss); XCTAssertEqual(g.p.leader, .button)
        var n = 0
        while g.toss != nil && n < 400 { g.hit(); TestLevel.run(g, 1, x: 1); n += 1 }
        XCTAssertEqual(g.bells, 3, "safe from the throw to the ledge"); XCTAssertLessThan(n, 121, "at most a second")
        TestLevel.run(g, 2); XCTAssertEqual(g.p.y / Self.pt, 420, accuracy: 0.1); XCTAssertTrue(g.p.grounded)
    }

    func testTossWithNothingInReachComesBack() {
        let g = room([floor, box("ledge", 1, 6, 500 * Self.pt - 0.3, 500 * Self.pt, #""oneWay": true"#)])
        TestLevel.run(g, 1, y: -1, Buttons.swap)
        let n = TestLevel.run(g, 400, until: { $0.toss == nil })
        XCTAssertLessThan(n, 150); XCTAssertEqual(g.p.y, 0)
        TestLevel.run(g, 1); TestLevel.run(g, 1, y: -1, Buttons.swap); XCTAssertNil(g.toss, "not twice within 0.6 s")
    }

    func testTossPullsARingHatchAndTakesARibbonUpAFlue() {
        // The flue is 93 pt wide: Bobbin fits, the pair does not. The loft above has no room for both.
        let g = room([floor, box("door", 1, 3.5, 2.4, 2.7, #""id": "hatch", "opensBy": "toss""#).replacingOccurrences(of: #""door""#, with: #""ledge""#),
                      box("ledge", 9, 9.75, 1.6, 2), box("ledge", 10.25, 11, 1.6, 2), box("ledge", 9, 11, 3.1, 3.4), #"{"k": "ribbon", "id": "r1", "x": 10, "y": 2.5}"#])
        TestLevel.run(g, 1, y: -1, Buttons.swap); TestLevel.run(g, 300, until: { $0.toss == nil })
        XCTAssertTrue(g.byId("hatch")!.hidden)
        g.placePair(10, 0); TestLevel.run(g, 80); TestLevel.run(g, 1, y: -1, Buttons.swap); TestLevel.run(g, 300, until: { $0.toss == nil })
        XCTAssertEqual(g.ribbonIds, ["r1"]); XCTAssertEqual(g.p.y, 0)
    }

    // MARK: Breakaway

    func testBreakawayFillsWhileFightingAndHits160() {
        let g = room([floor, M.ent("foe", 8, 9, 0, 1, #""id": "e""#)], moves: TestLevel.all)
        let n = TestLevel.run(g, 120 * 40, until: { $0.away != nil })
        XCTAssertEqual(Double(n) / 120, 35, accuracy: 0.1)
        TestLevel.run(g, 120); XCTAssertTrue(g.shots.isEmpty)
        TestLevel.run(g, 30, x: 1, Buttons.throwBtn); XCTAssertTrue(g.shots.isEmpty, "Bobbin is away: no shots"); XCTAssertEqual(g.p.vx / Self.pt, 570, accuracy: 1)
        TestLevel.run(g, 400, until: { $0.away == nil })
        XCTAssertEqual(300 - g.byId("e")!.hp, 160, accuracy: 1e-9); XCTAssertEqual(g.scarf, 0, accuracy: 0.01)
    }

    func testBreakawayBreaksCoralTargetsFirstAndOnlyItDoes() {
        let g = room([floor, M.ent("foe", 4, 5, 0, 1, #""id": "e""#), #"{"k": "coralTarget", "id": "dial", "x": 6, "y": 3}"#, #"{"k": "ledge", "id": "way", "x0": 9, "x1": 10, "y0": 0, "y1": 2, "opensBy": "breakaway:dial"}"#], moves: TestLevel.all)
        g.scarf = 1; TestLevel.run(g, 200)
        XCTAssertTrue(g.happened("breakaway:dial")); XCTAssertTrue(g.byId("way")!.hidden)
        TestLevel.run(g, 200); XCTAssertLessThan(g.byId("e")!.hp, 300, "then the enemy")
    }

    func testBreakawayWaitsForTheWarningAndForTheSetting() {
        let g = room([floor, M.ent("foe", 8, 9, 0, 1, #""id": "e""#)], moves: TestLevel.all)
        g.scarf = 1; g.warn(until: 50); TestLevel.run(g, 49); XCTAssertNil(g.away); TestLevel.run(g, 3); XCTAssertNotNil(g.away)
        let m = room([floor, M.ent("foe", 8, 9, 0, 1, #""id": "e""#)], moves: TestLevel.all)
        m.options.autoBreakaway = false; m.scarf = 1; TestLevel.run(m, 60); XCTAssertNil(m.away)
        TestLevel.run(m, 1, Buttons.swap); TestLevel.run(m, 10); TestLevel.run(m, 1, Buttons.swap); XCTAssertNotNil(m.away)
    }

    // MARK: restart

    func testARestartInTheMiddleOfAnyMoveIsClean() {
        let g = room([floor, #"{"k": "rope", "id": "r", "x": 2, "y0": 1, "y1": 8}"#, box("ledge", 1, 6, 420 * Self.pt - 0.3, 420 * Self.pt, #""oneWay": true"#)])
        g.placePair(2, 1); g.p.grounded = false; TestLevel.run(g, 3); XCTAssertGreaterThanOrEqual(g.p.held, 0)
        g.forceRestart(); XCTAssertEqual(g.p.held, -1)
        g.placePair(4, 0); TestLevel.run(g, 2); TestLevel.run(g, 1, y: -1, Buttons.swap); XCTAssertNotNil(g.toss)
        g.forceRestart(); XCTAssertNil(g.toss); TestLevel.run(g, 30); XCTAssertEqual(g.p.y, 0); XCTAssertEqual(g.p.x, 2, accuracy: 0.01)
    }
}
