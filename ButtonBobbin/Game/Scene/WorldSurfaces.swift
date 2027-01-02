import SpriteKit
import UIKit

/// The painted wall behind a level and the floor it stands on.
extension GameScene {

    /// The painted wall (art `wall_0`, `wall_1`, ...) moves at half the camera's speed.
    func drawWall() {
        let first = assets.art("wall_0")
        let tw = (first.x1 - first.x0) * Double(sc)
        if tw > 0 {
            let off = -game.camX * Double(sc) * 0.5
            var i = max(0, Int(floor(-off / tw)))
            while off + Double(i) * tw < Double(size.width) {
                if assets.has("wall_\(i)") {
                    let a = assets.art("wall_\(i)")
                    place("wall\(i)", a.texture, back, x: off + Double(i) * tw + tw / 2, y: Double(size.height) / 2,
                          w: tw + 1, h: Double(size.height), z: -30)
                }
                i += 1
            }
        }
    }

    func drawFloor(_ i: Int, _ e: Entity, _ viewL: Double, _ viewR: Double) {
        let x0 = max(e.x0, viewL - 1), x1 = min(e.x1, viewR + 1)
        if x1 <= x0 { return }
        fill("floor\(i)", Ink.rgb(0x21494f), world, x0: x0, y0: game.camBottom - 1, x1: x1, y1: e.y1, z: 2)
        fill("floorK\(i)", Ink.rgb(0x142c33), world, x0: x0, y0: e.y1 - 1.3, x1: x1, y1: e.y1 - 1.0, z: 2.1)
        let a = assets.art("counter_strip")
        let cut = 5.0, sw = a.w - 10, tw = sw / a.h
        var n = Int(floor(x0 / tw))
        while Double(n) * tw < x1 {
            let lo = max(Double(n) * tw, e.x0), hi = min(Double(n + 1) * tw, e.x1)
            if hi > lo {
                let u0 = (cut + (lo - Double(n) * tw) / tw * sw) / a.w, uw = (hi - lo) / tw * sw / a.w
                let texture = pool["strip\(i).\(n)"]?.texture ?? SKTexture(rect: CGRect(x: u0, y: 0, width: uw, height: 1), in: a.texture)
                place("strip\(i).\(n)", texture, world, x: (lo + hi) / 2, y: e.y1 - 0.5, w: hi - lo + 0.01, h: 1, z: 2.2)
            }
            n += 1
        }
        fill("floorI\(i)", Ink.color, world, x0: x0, y0: e.y1 - 0.02, x1: x1, y1: e.y1 + 0.02, z: 2.3)
    }
}
