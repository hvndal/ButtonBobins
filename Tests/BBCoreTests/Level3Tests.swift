import Foundation
import XCTest
@testable import BBCore

/// Level 3 and Ol' Crackle: the recorded route against the browser, then each rule of the fight on its own.
final class Level3Tests: XCTestCase {
    private static let hz = 120

    private func game(at x: Double = 0, hp: Double? = nil, pepper: Bool = false, extraHit: Bool = true) throws -> Game {
        var start = RunStart()
        start.startX = x
        start.options.extraHit = extraHit
        let g = try RouteTests.newGame(start, level: Level03.def)
        if pepper { g.giveGun() }
        run(g, 4)
        if let hp { boss(g).hp = hp }
        return g
    }

    private func boss(_ g: Game) -> Entity { g.byId("crackle")! }
    private func slots(_ g: Game) -> [Double] { (0..<3).map { boss(g).num["s\($0)"] ?? 0 } }
    private func run(_ g: Game, _ n: Int, _ input: StepInput = StepInput(), until done: () -> Bool = { false }) {
        for _ in 0..<n { if done() { return }; g.tick { input } }
    }
    private func drainSfx(_ g: Game) -> [String] {
        defer { g.events.removeAll() }
        return g.events.compactMap { if case .sfx(let s) = $0 { return s } else { return nil } }
    }

    // MARK: - the route

    func testBrowserRouteFreesCrackleTheSameWay() throws {
        var start = RunStart()
        start.opening = true
        start.cleared = [1, 2]                                    // the route picks the Pepper Mill on the title card
        let g = try RouteTests.newGame(start, level: Level03.def, onRoute: true)
        XCTAssertEqual(g.card?.kind, .title)
        let steps = try RouteTests.load("web-playtest/tests/route3.json")["steps"].list.map { s in
            let a = s.list.map { $0.num ?? 0 }
            return StepInput(mask: Int(a[0]), axisX: a[1] / 1000, axisY: a[2] / 1000, throwDir: Int(a[3]))
        }
        let trace = try RouteTests.load("Tests/BBCoreTests/Fixtures/route3_trace.json")
        let names: [String: Phase] = ["sleep": .crSleep, "fight": .crFight, "trans": .crTrans, "pursuit": .crPursuit, "stand": .crStand, "freed": .crFreed]
        var fed = 0, cards: [Card.Kind] = []
        for row in trace["rows"].list.map(\.list) {
            if row[12].str == "cut" || row[12].str == "act" { break }      // the browser adds an unlock card after the cut: not in this game
            while fed < Int(row[0].num!) && g.screen == .play {        // the browser counts steps, which a hit-stop does not use up
                g.tick { defer { fed += 1 }; return fed < steps.count ? steps[fed] : StepInput() }
                g.events.removeAll()
                if let c = g.card?.kind, cards.last != c { cards.append(c) }
            }
            let c = boss(g), at = "at step \(fed)"
            XCTAssertEqual(g.p.x, row[1].num!, accuracy: 0.002, "x " + at)
            XCTAssertEqual(g.p.y, row[2].num!, accuracy: 0.002, "y " + at)
            XCTAssertEqual(c.x0, row[7].num!, accuracy: 0.002, "Crackle " + at)
            XCTAssertEqual(c.hp, row[8].num!, accuracy: 0.002, "hp " + at)
            XCTAssertEqual(c.state, names[row[9].str!], "state " + at)
            XCTAssertEqual([g.bells, g.cogs, g.ribbons, g.purr.banked, Int(c.phase), Int(c.num["knots"] ?? 0)],
                           [3, 4, 5, 6, 10, 11].map { Int(row[$0].num!) }, at)
            if abs(g.p.x - row[1].num!) > 0.002 || abs(c.hp - row[8].num!) > 0.002 { return }
        }
        while g.screen == .play && fed < 40000 {
            g.tick { fed += 1; return StepInput(mask: Buttons.right, axisX: 1) }
            if let c = g.card?.kind, cards.last != c { cards.append(c) }
        }
        let end = trace["end"].list
        XCTAssertEqual(g.screen, .clear)
        XCTAssertEqual([g.cogs, g.ribbons, g.hits, g.restarts], [2, 3, 4, 5].map { Int(end[$0].num!) })
        XCTAssertEqual(cards, [.title, .freed, .cut])
        XCTAssertEqual(g.gunAmmo, Double(g.k.ppMag), "the Pocket gun never runs out")
    }

    // MARK: - layout

    func testStageAnchorsMatchTheLayout() throws {
        let g = try game()
        XCTAssertEqual(g.byId("gate1")!.x0, CrackleStage.a1 - 0.5, accuracy: 1e-9)
        XCTAssertEqual(g.byId("gate3")!.x1, CrackleStage.a3, accuracy: 1e-9)
        XCTAssertEqual(boss(g).x0, CrackleStage.body1)
        XCTAssertEqual(g.ribbonTotal, 2)
        for kind in Level03.def.kinds.keys where kind.rawValue.hasPrefix("l3") || kind == .crackle {
            XCTAssertTrue(g.ents.contains { $0.k == kind }, "\(kind.rawValue) is not in the level")
        }
    }

    /// On an iPad the arena is wider than the screen: the camera follows the pair and never shows past either end.
    func testNarrowScreenKeepsTheArenaInView() throws {
        let g = try game(at: 205.5)
        g.viewW = 7.8
        run(g, 2 * Self.hz)
        XCTAssertEqual(g.camX, CrackleStage.a1, accuracy: 0.2)
        run(g, 2 * Self.hz, StepInput(mask: Buttons.right, axisX: 1))
        XCTAssertEqual(g.camX + g.viewW, CrackleStage.a1 + CrackleStage.arenaW, accuracy: 0.8)
        g.viewW = 12.4
        run(g, 2)
        XCTAssertEqual(g.camX, CrackleStage.a1, accuracy: 1e-9)
    }

    // MARK: - the counter

    func testOnlyAnExBreaksTheCrumbWall() throws {
        let g = try game(at: 36)
        let wall = g.byId("exwall")!
        run(g, 3 * Self.hz, StepInput(mask: Buttons.throwBtn))
        XCTAssertFalse(wall.dead)
        run(g, 1)
        g.purr.banked = 2
        XCTAssertTrue(g.tryEX())
        run(g, Self.hz)
        XCTAssertTrue(wall.hidden)
    }

    func testButterCutsTheSpeedChangeRate() throws {
        func speeds(_ x: Double) throws -> [Double] {
            let g = try game(at: x)
            return (0..<6).map { _ in run(g, 1, StepInput(mask: Buttons.right, axisX: 1)); return g.p.vx }
        }
        let plain = try speeds(99), butter = try speeds(103), rate = try game().crackleT("butter.rateMult")
        for (a, b) in zip(butter, plain) { XCTAssertEqual(a / b, rate, accuracy: 0.005) }
    }

    func testBowlGivesItsCubeBack() throws {
        let g = try game(at: 12), cube = g.byId("cube1")!, home = cube.x0
        cube.hidden = true; cube.state = .gone
        run(g, Int(g.crackleT("cubeRespawnS")) * Self.hz - 2)
        XCTAssertTrue(cube.hidden)
        run(g, 4)
        XCTAssertFalse(cube.hidden)
        XCTAssertEqual(cube.x0, home, accuracy: 1e-9)
    }

    // MARK: - Popping Mad

    private func waitForGlow(_ g: Game) { run(g, 900) { self.slots(g).contains(CrackleSlot.glow) } }

    func testACubeJamsTheGlowingSlotAndItNeverFires() throws {
        let g = try game(at: 207.6)
        waitForGlow(g)
        let c = boss(g)
        g.lastHit = (c.x0 + 0.5, 2)
        g.damage(c, 50, "cube")
        XCTAssertEqual(slots(g)[0], CrackleSlot.jammed)
        XCTAssertEqual(c.stallUntil - g.frame, Int(g.crackleT("jamS")) * Self.hz)
        run(g, 3 * Self.hz)
        XCTAssertEqual(g.byId("mortar0")!.t, 0)
    }

    func testFlickPepperAndLowHitsDoNotJam() throws {
        let g = try game(at: 207.6)
        waitForGlow(g)
        let c = boss(g)
        g.lastHit = (c.x0 + 0.5, 2)
        g.damage(c, 4, "flick")
        g.damage(c, 4, "pepper")
        g.lastHit = (c.x0 + 0.5, 0.4)
        g.damage(c, 50, "cube")
        XCTAssertFalse(slots(g).contains(CrackleSlot.jammed))
    }

    func testThreeJamsInOneVolleyEarnTheRibbon() throws {
        let g = try game(at: 207.6), c = boss(g)
        run(g, 900) { c.num["jamN"] != nil }
        for _ in 0..<3 {
            run(g, 600) { g.frame > c.stallUntil && self.slots(g).contains(CrackleSlot.glow) && Double(g.frame) - c.num["lastJam"]! > 60 }
            g.lastHit = (c.x0 + 0.5, 2)
            g.damage(c, 1, "ex")
        }
        XCTAssertTrue(g.flag("jam3"))
    }

    func testPepperSneezesOnceAPhaseAndSkipsAVolley() throws {
        let g = try game(at: 209.6, pepper: true), c = boss(g)
        run(g, 2 * Self.hz)
        _ = drainSfx(g)
        run(g, 10 * Self.hz, StepInput(mask: Buttons.throwBtn))
        XCTAssertEqual(drainSfx(g).filter { $0 == "sneeze-cloud" }.count, 1)
        XCTAssertEqual(c.num["skip"], 0)
        XCTAssertLessThan(c.hp, c.maxHp - 100)
    }

    // MARK: - phases

    func testPhasesSwitchAt1560And720() throws {
        let g = try game(at: 209.6, hp: 1640)
        run(g, 8 * Self.hz, StepInput(mask: Buttons.throwBtn)) { self.boss(g).state == .crTrans }
        XCTAssertEqual(boss(g).hp, 1560)
        XCTAssertEqual(boss(g).phase, 2)
        XCTAssertTrue(g.byId("gate2")!.hidden)
        XCTAssertNil(g.flags["camLockX"])

        let s = try game(at: 315.2, hp: 840)
        XCTAssertEqual(boss(s).state, .crStand)
        run(s, 10 * Self.hz, StepInput(mask: Buttons.throwBtn)) { self.boss(s).state == .crTrans }
        XCTAssertEqual(boss(s).hp, 720)
        XCTAssertEqual(boss(s).phase, 3)
    }

    func testBurnersLightOneTwoThree() throws {
        let g = try game(at: 312.5, hp: 720)
        var order: [Int] = [], last = -1
        for _ in 0..<20 * Self.hz {
            run(g, 1)
            let on = (0..<3).filter { g.byId("burn\($0 + 1)")!.state != .idle }
            XCTAssertLessThanOrEqual(on.count, 1)
            if let i = on.first, i != last { order.append(i); last = i }
        }
        XCTAssertGreaterThanOrEqual(order.count, 5)
        for (i, b) in order.enumerated() { XCTAssertEqual(b, i % 3) }
    }

    func testTrayFallsToACubeOnly() throws {
        let g = try game(at: 312.5, hp: 720), tray = g.byId("tray")!
        run(g, 8 * Self.hz) { tray.state == .trayUp }
        XCTAssertTrue(tray.solid)
        g.damage(tray, 60, "ex")
        XCTAssertEqual(tray.state, .trayUp)
        g.damage(tray, 50, "cube")
        XCTAssertEqual(tray.state, .trayDown)
        XCTAssertFalse(tray.solid)
    }

    func testThreeHeadbuttedKnotsFreeHimAndTheSliceHolds() throws {
        let g = try game(at: 312.5, hp: 720), c = boss(g), slice = g.byId("slice")!
        run(g, 4 * Self.hz) { !g.byId("knot0")!.hidden }
        XCTAssertTrue(slice.hidden)
        g.damage(g.byId("knot0")!, 60, "ex")
        XCTAssertFalse(g.byId("knot0")!.hidden, "only the headbutt and the Purr Dash cut a knot")
        for (i, hp) in [480.0, 240, 0].enumerated() {
            g.damage(g.byId("knot\(i)")!, 10, "headbutt")
            XCTAssertEqual(c.hp, hp)
        }
        XCTAssertEqual(c.state, .crFreed)
        XCTAssertEqual(g.card?.kind, .freed)
        XCTAssertFalse(slice.hidden)
        XCTAssertTrue(slice.solid)
        XCTAssertFalse(g.byId("r_nobells")!.hidden)
        XCTAssertTrue(g.byId("r_jam3")!.hidden)
    }

    /// Left behind on the last bell, the pair wakes at a night-light and not on the timer of the lost run.
    func testLeftBehindOnTheLastBell() throws {
        let g = try game(at: 209.6, hp: 1560, extraHit: false)
        run(g, 20 * Self.hz) { self.boss(g).num["go"] == 1 }
        g.bells = 1
        run(g, 30 * Self.hz) { g.restarts > 0 }
        XCTAssertEqual(g.restarts, 1)
        XCTAssertEqual(g.p.x, 209.6, accuracy: 0.1)
    }
}
