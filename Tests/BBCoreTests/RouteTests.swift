import Foundation
import XCTest
@testable import BBCore

/// Replays the browser build's recorded Level 1 route (web-playtest/tests/route1.json) through the Swift
/// simulation and compares it, second by second, with a trace taken from the browser.
final class RouteTests: XCTestCase {
    static let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()

    static func load(_ path: String) throws -> JSONValue { try JSONValue.load(root.appendingPathComponent(path)) }

    /// `onRoute` leaves the gun levels' damage out, which the browser the route comes from does not have.
    static func newGame(_ start: RunStart = RunStart(), level: LevelDef = Level01.def, onRoute: Bool = false) throws -> Game {
        var tuning = Tuning(try load("tuning/tuning.json"))
        if onRoute { tuning = tuning.withoutGunBonus() }
        return Game(level: level, layout: try load("ButtonBobbin/Resources/Level\(level.id)/level\(level.id).json"), tuning: tuning, start: start)
    }

    static func route() throws -> [StepInput] {
        try load("web-playtest/tests/route1.json")["steps"].list.map { s in
            let a = s.list.map { $0.num ?? 0 }
            return StepInput(mask: Int(a[0]), axisX: a[1] / 1000, axisY: a[2] / 1000, throwDir: Int(a[3]))
        }
    }

    func testBrowserRouteClearsLevelTheSameWay() throws {
        let game = try Self.newGame(onRoute: true)
        let inputs = try Self.route()
        var fed = 0, ticks = 0, row = 0
        let trace = try Self.load("Tests/BBCoreTests/Fixtures/route1_trace.json")
        let rows = trace["out"].list.map { $0.list }
        while game.screen == .play && ticks < 60000 {
            game.tick { defer { fed += 1 }; return fed < inputs.count ? inputs[fed] : StepInput() }
            game.events.removeAll()
            ticks += 1
            if ticks % 60 == 0 && row < rows.count {
                let r = rows[row]
                row += 1
                XCTAssertEqual(game.p.x, r[2].num!, accuracy: 0.002, "x at tick \(ticks)")
                XCTAssertEqual(game.p.y, r[3].num!, accuracy: 0.002, "y at tick \(ticks)")
                XCTAssertEqual(game.bells, Int(r[4].num!), "bells at tick \(ticks)")
                XCTAssertEqual(game.cogs, Int(r[5].num!), "cogs at tick \(ticks)")
                if abs(game.p.x - r[2].num!) > 0.002 || abs(game.p.y - r[3].num!) > 0.002 || game.bells != Int(r[4].num!) { break }
            }
        }
        let end = trace["end"].list
        XCTAssertEqual(game.screen, .clear, "stopped at x \(game.p.x), tick \(ticks)")
        XCTAssertEqual(ticks, Int(end[0].num!))
        XCTAssertEqual(game.cogs, Int(end[2].num!))
        XCTAssertEqual(game.ribbons, Int(end[3].num!))
        XCTAssertEqual(game.hits, Int(end[4].num!))
    }

    /// docs/design-v3.md Spec v3: a held jump rises about 340 pt.
    func testHeldJumpApex() throws {
        let game = try Self.newGame()
        var top = 0.0
        for _ in 0..<200 {
            game.tick { StepInput(mask: Buttons.jump) }
            top = max(top, game.p.y)
        }
        XCTAssertEqual(top / game.k.pt, 340, accuracy: 15)
    }

    func testHoldingJumpDoesNotBunnyHop() throws {
        let game = try Self.newGame()
        for _ in 0..<400 { game.tick { StepInput(mask: Buttons.jump) } }
        XCTAssertTrue(game.p.grounded)
    }

    func testOpeningThenTitleThenPlay() throws {
        var start = RunStart()
        start.opening = true
        let game = try Self.newGame(start)
        XCTAssertEqual(game.card?.kind, .opening)
        var n = 0
        while game.card?.kind == .opening { game.tick { StepInput() }; n += 1; XCTAssertLessThan(n, 20000) }
        XCTAssertEqual(game.card?.kind, .title)
        for _ in 0..<100 { game.tick { StepInput() } }
        game.tick { StepInput(mask: Buttons.jump) }
        XCTAssertNil(game.card)
    }
}
