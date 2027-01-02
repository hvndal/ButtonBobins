import XCTest
@testable import BBCore

/// The greybox levels of the debug build load, hold the pair and can be finished.
final class GymTests: XCTestCase {
    func testGymLevels() throws {
        for name in ["stage", "climb", "boss"] {
            let g = Game(level: Gym.def, layout: try RouteTests.load("tools/levels/gym/gym_\(name).json"), tuning: MovesTests.tuning)
            TestLevel.run(g, 120); XCTAssertEqual(g.hits, 0, name); XCTAssertEqual(g.p.y, 0, accuracy: 1e-9, name)
            g.damage(g.byId("boss")!, 1e6, "flick"); TestLevel.run(g, 2)
            let out = g.head.exit!; g.placePair((out.x0 + out.x1) / 2, out.y0 + 1); TestLevel.run(g, 1000)
            XCTAssertEqual(g.screen, .clear, name)
        }
    }
}
