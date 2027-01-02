import XCTest
@testable import BBCore

/// The twelve layouts of Levels 4 to 15 in the real engine, with bare stand-ins for kinds that are not built yet: the pair
/// stands at the start and at every light, and the picture shows it there.
final class LayoutTests: XCTestCase {
    static let solid: Set<String> = ["billow", "bossWall", "bowl", "chimeHammer", "cloth", "crumble", "crust", "cutPiece", "door", "drumRib", "horse", "latchCase", "launcher", "minuteHand", "mover", "page", "pickup", "quack", "raft", "sag", "seesaw", "shaker", "sinkKey", "spinner", "strip", "tape", "teabed", "teacup", "tickGear", "tin"]
    static let oneWay: Set<String> = ["feed", "flashPad", "pad", "pinRain", "rewindPad", "swingCup", "tightrope", "webDisc", "webStrand"]

    static func bare(_ file: JSONValue) -> [KindDef] {
        let common = Set(CommonKinds.all.map(\.kind.rawValue))
        return Set(file["entities"].list.compactMap { $0["k"].str }).subtracting(common).sorted().map { name in
            let top = oneWay.contains(name)
            return KindDef(Kind(rawValue: name), solid: top || solid.contains(name), make: { _, e in if top { e.oneWay = true } })
        }
    }

    func testThePairStandsAtEveryStart() throws {
        for id in 4...15 {
            let file = try RouteTests.load("ButtonBobbin/Resources/Level\(id)/level\(id).json"), kinds = Self.bare(file)
            let lights = file["entities"].list.filter { $0["k"].str == "nl" }.compactMap { $0["idx"].num.map { Int($0) } }
            for light in [nil] + lights.map(Optional.init) {
                var start = RunStart(); start.startLight = light
                let g = Game(level: LevelDef(id: id, families: [kinds]), layout: file, tuning: MovesTests.tuning, start: start)
                let at = "Level \(id) at \(light.map { "light \($0)" } ?? "the start")", x = g.p.x, y = g.p.y
                TestLevel.run(g, 120)
                XCTAssertTrue(g.p.grounded, at); XCTAssertEqual(g.p.y, y, accuracy: 0.02, at); XCTAssertEqual(g.p.x, x, accuracy: 0.02, at)
                XCTAssertEqual(g.hits + g.restarts, 0, at); XCTAssertEqual(g.screen, .play, at)
                for width in [7.776, 10.37, 12.64] {
                    g.viewW = width
                    let low = g.camBottom + g.k.groundFrac * g.k.viewH * (1 - 1 / g.zoom), mid = g.camX + width / 2
                    XCTAssertGreaterThan(g.p.y, low, at); XCTAssertLessThan(g.p.y + g.k.bodyH, low + g.k.viewH / g.zoom, at)
                    XCTAssertLessThan(abs(g.p.x - mid) + 0.4, width / 2 / g.zoom + 0.01, at)
                }
                // Dying and coming back is the same place.
                g.forceRestart(); TestLevel.run(g, 5); XCTAssertEqual(g.p.y, y, accuracy: 0.02, at)
            }
        }
    }
}
