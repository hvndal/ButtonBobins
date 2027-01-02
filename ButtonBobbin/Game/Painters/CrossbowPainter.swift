import SpriteKit
import UIKit

/// The Toothpick Crossbow in the paws, and its bolts.
extension GameScene {

    /// Which drawing of the held crossbow: loosed just after a shot, drawn while the next one is due, then loaded.
    func heldCrossbow() -> String {
        let since = game.frame - game.p.recoilF, gap = Int((game.k.fps / t.d("combat.crossbow.perS")).rounded())
        if since < 0 || since >= gap { return "held_crossbow" }
        return since < gap / 4 ? "held_crossbow_loose" : "held_crossbow_draw"
    }

    /// `dx`, `dy`: how far the bolt still is from its true line, having left from the drawn crossbow.
    func drawBolt(_ i: Int, _ s: Shot, dx: Double = 0, dy: Double = 0) {
        let a = assets.art("splinter"), k = s.kind == .splinter ? 1.25 : 0.95, w = (a.x1 - a.x0) * k, h = (a.y1 - a.y0) * k
        let way = atan2(s.vy, s.vx)
        // The same drawing in ink a little larger behind it: its edge, so that it stands off any wall.
        let edge = place("bolt\(i).o", a.texture, world, x: s.x + dx, y: s.y + dy, w: w + 0.07, h: h * 1.35, z: 23.9, rotation: way)
        edge.color = Ink.color; edge.colorBlendFactor = 1
        place("bolt\(i)", a.texture, world, x: s.x + dx, y: s.y + dy, w: w, h: h, z: 24, rotation: way)
    }
}
