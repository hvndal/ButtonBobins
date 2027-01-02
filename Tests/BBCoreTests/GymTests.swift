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

    /// The steps at which tools/shots/gym.txt freezes the picture show the move it is there for.
    func testGymShotsCatchTheMove() throws {
        func play(_ at: (Double, Double), hold: StepInput, after: Int, stop: Int) throws -> Game {
            var run = RunStart(); run.startAt = at
            let g = Game(level: Gym.def, layout: try RouteTests.load("tools/levels/gym/gym_stage.json"), tuning: MovesTests.tuning, start: run)
            while g.frame < stop { let i = g.frame < after ? StepInput() : hold; g.tick({ i }, held: { i.mask }) }
            return g
        }
        XCTAssertEqual(try play((19.6, 1.2), hold: StepInput(), after: 0, stop: 60).p.m.act, .zip)
        let toss = try play((76, 0.1), hold: StepInput(mask: 128, axisX: 0, axisY: -1, throwDir: 1), after: 50, stop: 130)
        XCTAssertEqual(toss.toss?.ph, .climb)
    }
}
