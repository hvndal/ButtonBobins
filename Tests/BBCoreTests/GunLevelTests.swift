import Foundation
import XCTest
@testable import BBCore

/// The held gun rises with the cogs collected in the level (combat.pepper.levels).
final class GunLevelTests: XCTestCase {
    private func game() throws -> Game { try RouteTests.newGame() }

    private func takeCogs(_ game: Game, _ n: Int) {
        for e in game.ents.filter({ $0.k == .cog && !$0.done }).prefix(n) { game.takeCog(e) }
    }

    /// Damage one pellet at point-blank does to an entity of this kind.
    private func pellet(_ game: Game, on kind: Kind) throws -> Double {
        let e = try XCTUnwrap(game.ents.first { $0.k == kind })
        e.hidden = false; e.dead = false; e.hp = 1e6; e.maxHp = 1e6
        if !e.def.boss { e.pepperMult = 1 }
        let x = (e.x0 + e.x1) / 2, y = (e.y0 + e.y1) / 2
        game.shots = [Shot(kind: .pepper, x: x, y: y, x0: x, vx: 0, vy: 0, dmg: game.k.ppDmg, r: 0.05, life: 10, born: 0, level: 1)]
        for other in game.ents where other !== e && other.hp > 0 { other.hidden = true }
        game.shotsTick()
        XCTAssertTrue(game.shots.isEmpty)
        return 1e6 - e.hp
    }

    func testLevelsComeFromCogs() throws {
        let game = try game()
        XCTAssertEqual(game.k.gunCogs, [25, 50])
        for (cogs, level) in [(0, 1), (24, 1), (25, 2), (49, 2), (50, 3), (76, 3)] {
            game.cogs = cogs
            XCTAssertEqual(game.gunLevel, level, "\(cogs) cogs")
        }
        XCTAssertEqual(try self.game().gunLevel, 1)        // a new level starts again
    }

    func testDamageBonusAndBossCap() throws {
        for (cogs, common, boss) in [(0, 1.0, 1.0), (25, 1.15, 1.07), (50, 1.30, 1.15)] {
            let game = try game()
            game.cogs = cogs
            XCTAssertEqual(try pellet(game, on: .dbun), game.k.ppDmg * common, accuracy: 1e-6)
            let sack = try XCTUnwrap(game.byId("sack"))
            XCTAssertEqual(try pellet(game, on: .sack), game.k.ppDmg * sack.pepperMult * boss, accuracy: 1e-6)
        }
    }

    func testFlickDoesNotRise() throws {
        let game = try game()
        game.cogs = 50
        let e = try XCTUnwrap(game.ents.first { $0.k == .dbun })
        e.hidden = false; e.hp = 100
        let x = (e.x0 + e.x1) / 2, y = (e.y0 + e.y1) / 2
        game.shots = [Shot(kind: .flick, x: x, y: y, x0: x, vx: 0, vy: 0, dmg: game.k.flickDmg, r: 0.05, life: 10, born: 0, level: 1)]
        game.shotsTick()
        XCTAssertEqual(e.hp, 100 - game.k.flickDmg, accuracy: 1e-9)
    }

    func testLevelUpIsToldOnceAndOnlyWithTheGun() throws {
        func levelUps(_ g: Game) -> [GameEvent] { g.events.filter { if case .gunLevel = $0 { return true }; return false } }
        let bare = try game()
        takeCogs(bare, 60)
        XCTAssertEqual(levelUps(bare), [])
        bare.giveGun()
        XCTAssertEqual(bare.gunLevel, 3)                   // the cogs count, whenever the gun comes
        let armed = try game()
        armed.giveGun()
        takeCogs(armed, 60)
        XCTAssertEqual(levelUps(armed), [.gunLevel(2), .gunLevel(3)])
    }

    func testRetryGoesBackToTheCogsOfTheLight() throws {
        let game = try game()
        game.giveGun()
        takeCogs(game, 30)
        XCTAssertEqual(game.gunLevel, 2)
        game.forceRestart()
        XCTAssertEqual(game.gunLevel, 1)
    }

    /// A boss left unmarked would take the full bonus. (The big dust bunny of a lock-room, 300, is not one.)
    func testBigEnemiesAreMarkedBoss() throws {
        for def in Levels.all where def.built {
            for e in try RouteTests.newGame(level: def).ents where e.hp >= 500 {
                XCTAssertTrue(e.def.boss, "level \(def.id): \(e.k.rawValue) has \(e.hp) hit points and is not marked boss")
            }
        }
    }

    func testShotsTellWhereTheyEnd() throws {
        let game = try game()
        _ = try pellet(game, on: .dbun)
        let ends = game.events.filter { if case .impact(.pepper, _, _, true, false) = $0 { return true }; return false }
        XCTAssertEqual(ends.count, 1)
    }
}
