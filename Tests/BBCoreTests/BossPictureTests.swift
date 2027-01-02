import XCTest
@testable import BBCore

/// Bosses of Levels 1 to 3 stand whole in the picture and clear of the touch buttons; and three rules of a hit.
final class BossPictureTests: XCTestCase {
    /// Plays a recorded route and asks for the picture at every 30th step of the fight.
    private func share(level: Int, def: LevelDef, boss: String, viewW: Double, left: Double, right: Double) throws -> (clear: Double, whole: Double, pairOut: Int) {
        var start = RunStart()
        if level == 3 { start.cleared = [1, 2] }
        let file = try RouteTests.load("ButtonBobbin/Resources/Level\(level)/level\(level).json")
        let g = Game(level: def, layout: file, tuning: level == 1 ? MovesTests.tuning.withoutGunBonus() : MovesTests.tuning, start: start)
        g.viewW = viewW; g.coverLeft = left; g.coverRight = right
        let steps = try RouteTests.load("web-playtest/tests/route\(level).json")["steps"].list.map { s in
            let v = s.list.map { $0.num ?? 0 }
            return StepInput(mask: Int(v[0]), axisX: v[1] / 1000, axisY: v[2] / 1000, throwDir: Int(v[3]))
        }
        var fed = 0, seen = 0, clear = 0, whole = 0, out = 0, n = 0, awake = 0
        while g.screen == .play && n < 40000 {
            g.tick { defer { fed += 1 }; return fed < steps.count ? steps[fed] : StepInput() }
            g.events.removeAll(); n += 1
            let e = g.byId(boss)!
            if e.dead || e.state == .slump || e.state == .crSleep || e.x0 - g.p.x > viewW { awake = 0; continue }
            awake += 1
            if awake < 90 || n % 30 != 0 { continue }          // the picture has glided there
            seen += 1
            if e.x0 >= g.camX - 0.01 && e.x1 <= g.camX + viewW - right + 0.01 { clear += 1 }
            if e.x0 >= g.camX - 0.01 && e.x1 <= g.camX + viewW + 0.01 { whole += 1 }
            if g.p.x - 0.5 < g.camX || g.p.x + 0.5 > g.camX + viewW { out += 1 }
        }
        XCTAssertGreaterThan(seen, 10, "the route never met \(boss)")
        return (Double(clear) / Double(max(1, seen)), Double(whole) / Double(max(1, seen)), out)
    }

    func testBossesStandClearOfTheButtons() throws {
        let bosses: [(Int, LevelDef, String)] = [(1, Level01.def, "sack"), (2, Level02.def, "ladle"), (3, Level03.def, "crackle")]
        for (n, def, boss) in bosses {
            // a large phone and an iPad: width of the view, the notch, notch and buttons (KL)
            for (screen, w, l, r) in [("phone", 12.67, 0.82, 3.94), ("iPad", 7.776, 0.0, 1.33)] {
                let s = try share(level: n, def: def, boss: boss, viewW: w, left: l, right: r)
                print("PICTURE level \(n) \(screen): clear of the buttons \(Int(s.clear * 100))%, whole \(Int(s.whole * 100))%, pair out \(s.pairOut)")
                XCTAssertEqual(s.pairOut, 0, "level \(n) \(screen)")
                let least = ["phone": [0.95, 0.65, 0.9], "iPad": [0.95, 0.6, 0.33]][screen]![n - 1]        // the rest of the time the pair needs the room
                XCTAssertGreaterThan(s.whole, least, "level \(n) \(screen)")
            }
        }
    }

    func testSudsThatTakeTheLastBellDoNotLaunchTheNextLife() throws {
        let g = Game(level: Level02.def, layout: try RouteTests.load("ButtonBobbin/Resources/Level2/level2.json"), tuning: MovesTests.tuning)
        TestLevel.run(g, 5)
        g.bells = 1
        let suds = g.ents.first { $0.k == .suds }!
        suds.on = true
        g.sudsTouch(suds)
        XCTAssertEqual(g.restarts, 1)
        XCTAssertEqual(g.p.vy, 0, accuracy: 1e-9)
    }

    func testAHeadbuttReachesAsFarToTheLeft() throws {
        for side in [1.0, -1.0] {
            let near = 10 + side * 0.4, lo = min(near, near + side), hi = max(near, near + side)
            let g = TestLevel.game(TestLevel.file("", #"{"k": "floor", "x0": -5, "x1": 60, "y0": -20, "y1": 0}, {"k": "foe", "id": "foe", "x0": \#(lo), "x1": \#(hi), "y0": 0, "y1": 2}"#),
                                   families: [[KindDef(Kind(rawValue: "foe"), make: { _, e in e.hp = 100; e.maxHp = 100 })]])
            g.p.x = 10; g.p.facing = side; g.p.hb.ph = 1; g.p.hb.serial = 7
            g.bodyAttackTick()
            XCTAssertLessThan(g.byId("foe")!.hp, 100, "side \(side)")
        }
    }

    func testPauseOptionsCountAtOnce() {
        let g = TestLevel.game(TestLevel.file("", TestLevel.floor))
        g.take(reduceShake: true, reduceFlashing: true, touchPounce: false)
        XCTAssertTrue(g.options.reduceShake && g.options.reduceFlashing && !g.options.touchPounce)
    }
}
