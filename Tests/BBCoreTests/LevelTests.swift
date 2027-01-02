import Foundation
import XCTest
@testable import BBCore

/// The level list, and that every built level's layout uses only kinds it has.
final class LevelTests: XCTestCase {
    func testFifteenLevelsInOrder() {
        XCTAssertEqual(Levels.all.map(\.id), Array(1...15))
        XCTAssertEqual(Levels.acts.flatMap(Levels.ids(act:)), Array(1...15))
        for def in Levels.all { XCTAssertNotNil(def.kinds[.floor], "level \(def.id)") }    // traps on a kind in two families
    }

    func testBuiltLevelsLoadAndStandStill() throws {
        for def in Levels.all where def.built {
            let game = try RouteTests.newGame(level: def)       // traps on an unknown kind
            XCTAssertGreaterThan(game.cogTotal, 0)
            XCTAssertEqual(Set(game.ents.map(\.id).filter { !$0.isEmpty }).count, game.index.count)
            XCTAssertFalse(def.music.isEmpty || def.titleCardKey.isEmpty || def.bossKey.isEmpty || def.freedArt.isEmpty)
            for _ in 0..<120 { game.tick { StepInput() } }
            XCTAssertEqual(game.hits, 0)
        }
    }

    func testClearedLevelsOpenThings() throws {
        XCTAssertTrue(Levels.isOpen(1, cleared: []))
        XCTAssertFalse(Levels.isOpen(2, cleared: [1]))          // not built yet
        XCTAssertEqual(Levels.pockets(cleared: []), ["flick"])
        XCTAssertEqual(Levels.pockets(cleared: [1]), ["flick", "pepper"])
        var start = RunStart()
        XCTAssertFalse(try RouteTests.newGame(start).flag("spiceRack"))
        start.cleared = [2]
        XCTAssertTrue(try RouteTests.newGame(start).flag("spiceRack"))
    }
}
