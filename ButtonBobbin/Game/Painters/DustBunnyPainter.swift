import SpriteKit
import UIKit

/// Dust bunnies.
@MainActor
enum DustBunnyPainter {
    static let all: [Kind: KindPainter] = [.dbun: bunny(1.25), .dbunBig: bunny(1.15)]

    private static func bunny(_ shadow: Double) -> KindPainter { KindPainter(shadow: ContactShadow(width: shadow, z: 11, moves: true)) { s, d in
        if d.e.state == .wait { return }
        s.baked(d.key, s.bunnyPose(d.e) + (d.e.k == .dbunBig ? "_big" : ""), dx: d.cx, dy: d.e.y0, z: 12,
              alpha: d.e.hurtF > 0 && !s.settings.reduceFlashing ? 0.6 : 1, flip: d.e.state != .nap && s.game.p.x < d.cx)
        s.hpBar(d.key, d.e)
    } }
}

extension GameScene {

    func bunnyPose(_ e: Entity) -> String {
        if e.state == .nap { return "bunny_nap" }
        if let s = e.startleF, Double(game.frame - s) < t.d("level1.dress.startleS") * game.k.fps { return "bunny_wake" }
        let hop = e.k == .dbunBig ? t.d("level1.lockRoom.heavy.hopS") : t.d("combat.enemy.dustBunny.hopS")
        let u = (e.t / hop).truncatingRemainder(dividingBy: 1), land = t.d("render.art.bunnyLandFrac")
        return (u < land || u > 1 - land) ? "bunny_land" : "bunny_hop"
    }
}
