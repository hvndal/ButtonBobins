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
            XCTAssertFalse(def.music.isEmpty || def.bossKey.isEmpty)
            XCTAssertEqual(def.freedArt.isEmpty, def.noFreedCard, "a picture for the Freed! card, or noFreedCard")
            if def.id <= 3 { XCTAssertFalse(def.titleCardKey.isEmpty) }    // the others may show the level's own title
            for _ in 0..<120 { game.tick { StepInput() } }
            XCTAssertEqual(game.hits, 0)
        }
    }

    func testClearedLevelsOpenThings() throws {
        XCTAssertTrue(Levels.isOpen(1, cleared: []))
        if let next = Levels.all.first(where: { !$0.built }) { XCTAssertFalse(Levels.isOpen(next.id, cleared: [next.id - 1])) }
        XCTAssertEqual(Levels.pockets(cleared: []), ["flick"])
        XCTAssertEqual(Levels.pockets(cleared: [1]), ["flick", "pepper"])
        XCTAssertEqual(LevelDef(id: 11, givesPocket: ["cork", "firefly"]).givesPocket.count, 2)
        var start = RunStart()
        XCTAssertFalse(try RouteTests.newGame(start).flag("spiceRack"))
        start.cleared = [2]
        XCTAssertTrue(try RouteTests.newGame(start).flag("spiceRack"))
    }
}
