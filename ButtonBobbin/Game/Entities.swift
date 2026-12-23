import Foundation

/// One thing in a level: a solid, a hazard, an enemy, a pickup, a night-light, a boss.
/// Coordinates are KL, y up. Rendering is flat colour + ink outline (CLAUDE.md).
enum EntityKind: String, Codable {
    case floor, ledge, pad, wall          // solids (pad is one-way)
    case hazard                          // hurts on touch
    case cog, ribbon                     // pickups
    case nightLight                      // checkpoint
    case gunPickup                       // grants the level's gun
    case bunny, moth, heavy              // enemies
    case boss                            // arena boss (kind in `boss`)
    case bossWall                        // arena wall, appears when the boss wakes
    case trigger                         // wakes enemies / the boss when passed
    case decor                           // background only
}

final class Entity {
    let id = UUID()
    var kind: EntityKind
    var x0, x1, y0, y1: Double
    var hp: Double = 0
    var dead = false
    var hidden = false
    var boss: BossKind?
    var gun: Gun?
    var ribbonId: String?
    var nlIndex: Int = -1
    var phase = 0                       // boss phase
    var t = 0.0                          // per-entity clock (sim seconds)
    var vx = 0.0, vy = 0.0              // enemies / bosses
    var homeX = 0.0                     // moth/bunny anchor
    var wake = false
    var solid: Bool { [.floor, .ledge, .pad, .wall, .bossWall].contains(kind) }
    var oneWay: Bool { kind == .pad }

    init(kind: EntityKind, x0: Double, x1: Double, y0: Double, y1: Double) {
        self.kind = kind
        self.x0 = x0; self.x1 = x1; self.y0 = y0; self.y1 = y1
    }

    var cx: Double { (x0 + x1) / 2 }
    var cy: Double { (y0 + y1) / 2 }
    var w: Double { x1 - x0 }
    var h: Double { y1 - y0 }

    func touches(x: Double, y: Double, w: Double, h: Double) -> Bool {
        x < x1 && x + w > x0 && y < y1 && y + h > y0
    }
}
