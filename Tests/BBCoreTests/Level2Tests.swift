import Foundation
import XCTest
@testable import BBCore

/// Level 2 against the browser build: its recorded route (web-playtest/tests/route2.json) must play the same, row by row
/// and event by event, as the trace tools/trace/level2.js took. Then each thing the level adds, on its own.
final class Level2Tests: XCTestCase {

    private func newGame(_ options: Options = Options()) throws -> Game {
        var start = RunStart()
        start.options = options
        return try RouteTests.newGame(start, level: Level02.def)
    }

    private func run(_ game: Game, _ n: Int, _ input: StepInput = StepInput()) { for _ in 0..<n { game.tick { input } } }

    /// Stands the pair somewhere, safe from hits unless `hurt`.
    private func put(_ game: Game, _ x: Double, _ y: Double, safe: Bool = true) {
        game.p.x = x; game.p.y = y; game.p.vy = 0; game.p.grounded = false
        if safe { game.p.graceUntil = 1_000_000 }
    }

    private func stick(_ x: Double, _ mask: Int = 0) -> StepInput {
        StepInput(mask: mask | (x > 0 ? Buttons.right : (x < 0 ? Buttons.left : 0)), axisX: x)
    }

    func testBrowserRouteClearsLevelTheSameWay() throws {
        let game = try newGame()
        let inputs = try RouteTests.load("web-playtest/tests/route2.json")["steps"].list.map { s in
            let a = s.list.map { $0.num ?? 0 }
            return StepInput(mask: Int(a[0]), axisX: a[1] / 1000, axisY: a[2] / 1000, throwDir: Int(a[3]))
        }
        let trace = try RouteTests.load("Tests/BBCoreTests/Fixtures/route2_trace.json")
        let rows = trace["rows"].list.map { $0.list.map { $0.num ?? -1 } }
        var fed = 0, ticks = 0, seen: [String] = [], hits = 0, kills = Set<Int>()
        while game.screen == .play && ticks < 40000 {
            game.tick { defer { fed += 1 }; return fed < inputs.count ? inputs[fed] : StepInput() }
            ticks += 1
            for event in game.events {
                switch event {
                case .hit: hits += 1; seen.append("\(ticks) hit")
                case .sfx("peg-lodge"): seen.append("\(ticks) peg-lodge")
                case .sfx("splash-bounce"): seen.append("\(ticks) splash-bounce")
                case .sfx("scissor-crunch"): seen.append("\(ticks) smash")
                case .sfx("tap-open"): seen.append("\(ticks) ladle-turn")
                case .sfx("jet-sweep"): seen.append("\(ticks) jet")
                case .sfx("gun-wake"): seen.append("\(ticks) gun")
                default: break
                }
            }
            game.events.removeAll()
            for (i, e) in game.ents.enumerated() where e.dead && !kills.contains(i) { kills.insert(i); seen.append("\(ticks) kill") }
            guard ticks % 60 == 0, ticks / 60 <= rows.count else { continue }
            let r = rows[ticks / 60 - 1]
            let got = [Double(ticks), game.p.x, game.p.y, Double(game.bells), Double(game.cogs), Double(game.ribbons), Double(game.purr.banked),
                       game.gunAmmo ?? -1, game.byId("ladle")!.x0, game.byId("ladle")!.hp, game.byId("suds")!.y]
            for (i, name) in ["tick", "x", "y", "bells", "cogs", "ribbons", "pips", "ammo", "ladle x", "ladle hp", "suds"].enumerated() {
                XCTAssertEqual(got[i], r[i], accuracy: 0.002, "\(name) at tick \(ticks)")
                if abs(got[i] - r[i]) > 0.002 { return }
            }
        }
        let named: Set = ["hit", "peg-lodge", "splash-bounce", "smash", "ladle-turn", "jet", "gun", "kill"]
        let want = trace["events"].list.map { ($0.list[0].num ?? 0, $0.list[1].str ?? "") }.filter { named.contains($0.1) }.map { "\(Int($0.0)) \($0.1)" }
        XCTAssertEqual(seen.sorted(), want.sorted())
        let end = trace["end"].list.map { $0.num ?? 0 }
        XCTAssertEqual(game.screen, .clear)
        XCTAssertEqual([ticks, game.cogs, game.ribbons, game.hits, game.restarts], [end[0], end[2], end[3], end[4], end[5]].map { Int($0) })
    }

    func testFloorIsNoWayOut() throws {
        let game = try newGame()
        put(game, 217, 0)
        run(game, 200, stick(1))
        XCTAssertGreaterThan(game.p.x, 218)
        XCTAssertEqual(game.screen, .play)
    }

    func testPadsAreOneWay() throws {
        let game = try newGame()
        put(game, 15.6, 0)
        run(game, 60, StepInput(mask: Buttons.jump))
        run(game, 80)
        XCTAssertEqual(game.p.y, 1.2, accuracy: 1e-6)         // up through the plate and onto it
    }

    func testCrackedTileFallsAndComesBack() throws {
        let game = try newGame()
        put(game, 74.6, 13.3)
        let tile = try XCTUnwrap(game.ents.first { $0.k == .crack })
        run(game, 20)
        XCTAssertEqual(tile.state, .active)
        run(game, 70)
        XCTAssertFalse(tile.solid)
        XCTAssertLessThan(game.p.y, 13)
        run(game, 700)
        XCTAssertEqual(tile.state, .idle)
        XCTAssertTrue(tile.solid)
    }

    func testOnlyTheDashBreaksACrust() throws {
        let game = try newGame()
        put(game, 65.5, 0)
        let crust = try XCTUnwrap(game.byId("crustL"))
        run(game, 200, stick(1))
        XCTAssertFalse(crust.hidden)
        XCTAssertLessThan(game.p.x, crust.x0)
        run(game, 30)
        run(game, 2, StepInput(mask: Buttons.special))
        run(game, 20)
        XCTAssertTrue(crust.hidden)
    }

    func testJarGivesTheCrossbowAndBoltsPierce() throws {
        let game = try newGame()
        put(game, 47.6, 11)
        run(game, 2, StepInput(mask: Buttons.down, axisY: 1))
        run(game, 60)
        XCTAssertEqual(game.gunId, "crossbow")
        XCTAssertEqual(try XCTUnwrap(game.gunAmmo), game.crossbowMagazine, accuracy: 1e-9)
        // Two bunnies in one line, one bolt: both gone (the home bonus), the third place in the bolt left over.
        put(game, 48.7, 8.4)
        let buns = ["bun1_0", "bun1_1"].compactMap { game.byId($0) }
        for (i, b) in buns.enumerated() { b.x = 50.5 + Double(i) * 1.2; b.state = .nap; game.setBox(b, b.w, b.h) }
        run(game, 20)
        run(game, 1, StepInput(mask: Buttons.throwBtn))
        run(game, 60)
        XCTAssertEqual(buns.map(\.dead), [true, true])
        XCTAssertEqual(try XCTUnwrap(game.gunAmmo), game.crossbowMagazine - 1, accuracy: 1e-9)
    }

    func testBoltsBecomePegsThatHoldThePair() throws {
        let game = try newGame()
        put(game, 65, 2.4)
        game.giveGun("crossbow")
        game.p.grounded = true
        run(game, 1, StepInput(mask: Buttons.throwBtn))
        run(game, 60)
        let peg = try XCTUnwrap(game.ents.first { $0.k == .peg && !$0.hidden })
        XCTAssertEqual(peg.x1, 67.8, accuracy: 1e-6)
        put(game, peg.x0 + 0.3, peg.y1 + 0.5)
        run(game, 60)
        XCTAssertEqual(game.p.y, peg.y1, accuracy: 1e-6)
        run(game, 480)
        XCTAssertTrue(peg.hidden)
    }

    func testBubbleCarriesThePair() throws {
        let game = try newGame()
        let bubble = try XCTUnwrap(game.byId("bubble1"))
        put(game, 89.5, bubble.y1 + 0.05)
        run(game, 240)
        XCTAssertEqual(game.p.y, bubble.y1, accuracy: 1e-6)
        XCTAssertGreaterThan(game.p.y, 13)
    }

    func testForkIsOutOnTheBeat() throws {
        let game = try newGame()
        let fork = try XCTUnwrap(game.byId("fork1"))
        var out = 0
        let period = Int((game.levelCycleBeatS * 2 * game.k.fps).rounded())
        for _ in 0..<period { run(game, 1); if fork.on { out += 1 } }
        XCTAssertEqual(Double(out) * game.k.dt, 0.4, accuracy: 0.02)
    }

    func testSudsRiseAndPauseHushHoldsThem() throws {
        for paused in [false, true] {
            var options = Options()
            options.pauseHush = paused
            let game = try newGame(options)
            put(game, 134, 26.5)
            run(game, 5)
            let suds = try XCTUnwrap(game.byId("suds")), from = suds.y
            XCTAssertTrue(suds.on)
            run(game, 120)
            XCTAssertEqual(suds.y - from, paused ? 0 : 70 * game.k.pt, accuracy: 0.01)
        }
    }

    func testSudsCostABellAndThrowThePairUp() throws {
        let game = try newGame()
        put(game, 148.2, 26, safe: false)                // over the gap past landing 3
        run(game, 2)
        let suds = try XCTUnwrap(game.byId("suds"))
        suds.y = 15
        var top = -100.0, low = 100.0
        for _ in 0..<200 { run(game, 1); if game.hits == 0 { low = game.p.y } else { top = max(top, game.p.y) } }
        XCTAssertEqual(game.hits, 1)
        XCTAssertGreaterThan(top, low + 0.9)
    }

    func testJetCannotBeDashedThrough() throws {
        for (ignore, hits) in [(true, 1), (false, 0)] {
            let game = try newGame()
            run(game, 5)
            game.p.dodgeUntil = game.frame + 10
            game.hit(ignoreDodge: ignore)
            XCTAssertEqual(game.hits, hits)
        }
    }

    func testLadleTurnsAndBowsIntoABridge() throws {
        let game = try newGame()
        put(game, 180.5, 36)
        run(game, 30)
        let ladle = try XCTUnwrap(game.byId("ladle"))
        XCTAssertEqual(ladle.state, .fight)
        game.damage(ladle, 10, "crossbow")
        XCTAssertEqual(ladle.hp, 750 - 12.5, accuracy: 1e-9)
        XCTAssertTrue(game.stalled(ladle))
        game.damage(ladle, 400, "flick")
        run(game, 600)
        XCTAssertTrue(ladle.turned)
        game.damage(ladle, 1000, "flick")
        XCTAssertFalse(try XCTUnwrap(game.byId("bridge")).hidden)
        XCTAssertTrue(game.byId("jet")!.hidden)
        put(game, 199, 34.9)
        run(game, 1300, stick(1))
        XCTAssertEqual(game.screen, .clear)
    }

    func testARetryKeepsTheCrossbow() throws {
        let game = try newGame()
        game.giveGun("crossbow")
        put(game, 56.9, 8.5)
        run(game, 60)
        XCTAssertEqual(game.currentCheckpoint, 1)
        game.gunAmmo = nil
        game.forceRestart()
        XCTAssertEqual(game.gunId, "crossbow")
        XCTAssertEqual(try XCTUnwrap(game.gunAmmo), game.crossbowMagazine, accuracy: 1e-9)
        XCTAssertEqual(game.p.y, 8.4, accuracy: 1e-6)
    }

    func testTheGlassWarpsThePictureOnceAndNotUnderReduceShake() throws {
        for calm in [false, true] {
            var options = Options()
            options.reduceShake = calm
            let game = try newGame(options)
            put(game, 104, 18.1)
            run(game, 180)
            XCTAssertEqual(game.zoom, calm ? 1 : 1.3, accuracy: 0.01)
            run(game, 200)
            XCTAssertEqual(game.zoom, 1)
        }
    }
}
