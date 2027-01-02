import SpriteKit
import UIKit

/// The painted wall behind a level and the counter it stands on. All of it is pictures: a level changes the look by
/// putting its own `wall_N`, `counter_strip`, `counter_under` or caps in its folder or a package.
extension GameScene {

    /// The painted wall (art `wall_0`, `wall_1`, ... over and over) moves at half the camera's speed.
    /// `each` may hang something on a tile: it gets the tile's number, its left edge and its width in points.
    func drawWall(each: ((Int, Double, Double) -> Void)? = nil) {
        let first = assets.art("wall_0")
        let tw = (first.x1 - first.x0) * Double(sc)
        guard tw > 0 else { return }
        var count = 1
        while assets.has("wall_\(count)") { count += 1 }
        let off = -game.camX * Double(sc) * 0.5
        var i = Int(floor(-off / tw))                       // below 0 where the camera starts left of the wall
        while off + Double(i) * tw < Double(size.width) {
            place("wall\(i)", assets.art("wall_\((i % count + count) % count)").texture, back, x: off + Double(i) * tw + tw / 2, y: Double(size.height) / 2,
                  w: tw + 1, h: Double(size.height), z: -30)
            each?(i, off + Double(i) * tw, tw)
            i += 1
        }
    }

    /// The lowest point on the screen, KL, also while the scale moment has the view pulled back.
    var viewBottom: Double { game.camBottom + game.k.groundFrac * game.k.viewH * (1 - 1 / game.zoom) }

    /// Repeats a strip from x0 to x1 with its top at `top`, `h` KL high. The joins fall on `origin` plus whole strips.
    func tiled(_ key: String, _ name: String, x0: Double, x1: Double, top: Double, h: Double, z: CGFloat,
               origin: Double? = nil, viewL: Double, viewR: Double) {
        let a = assets.art(name)
        guard a.h > 0, x1 > x0 else { return }
        let tw = a.w / a.h * h, from = origin ?? x0
        var n = Int(floor((max(x0, viewL) - from) / tw))
        while from + Double(n) * tw < min(x1, viewR) {
            let left = from + Double(n) * tw, lo = max(left, x0), hi = min(left + tw, x1)
            if hi > lo {
                let k = "\(key).\(n)", whole = hi - lo > tw - 1e-6
                let texture = whole ? a.texture : (pool[k]?.texture
                    ?? SKTexture(rect: CGRect(x: (lo - left) / tw, y: 0, width: (hi - lo) / tw, height: 1), in: a.texture))
                place(k, texture, world, x: (lo + hi) / 2, y: top - h / 2, w: hi - lo + 0.01, h: h, z: z)
            }
            n += 1
        }
    }

    /// The counter: tiles and drawers 1 KL deep, darker drawers below them to the bottom of the screen. A cut end shows
    /// the counter's own rounded end.
    func drawFloor(_ key: String, _ e: Entity, from x0: Double, _ viewL: Double, _ viewR: Double) {
        let L = viewL - 1, R = viewR + 1
        if e.x1 < L || x0 > R { return }
        let ends = e.x1 - x0 > 3              // a shorter piece has no room for them
        var left = x0, right = e.x1, origin = x0
        if ends && e.x1 < game.lengthKL - 1e-6 && assets.has("counter_cap_right") {
            let a = assets.art("counter_cap_right"), w = a.w / a.h
            right = e.x1 - w; origin = right
            place(key + ".r", a.texture, world, x: e.x1 - w / 2, y: e.y1 - 0.5, w: w, h: 1, z: 2.2)
        }
        if ends && x0 == e.x0 && x0 > 0 && assets.has("counter_cap_left") {
            let a = assets.art("counter_cap_left"), w = a.w / a.h
            left = x0 + w; origin = left
            place(key + ".l", a.texture, world, x: x0 + w / 2, y: e.y1 - 0.5, w: w, h: 1, z: 2.2)
        }
        tiled(key, "counter_strip", x0: left, x1: right, top: e.y1, h: 1, z: 2.2, origin: origin, viewL: L, viewR: R)
        drawUnder(key, x0: x0, x1: e.x1, top: e.y1 - 0.96, viewL: L, viewR: R)
    }

    /// The dark drawers below a floor.
    func drawUnder(_ key: String, x0: Double, x1: Double, top: Double, viewL: Double, viewR: Double) {
        let strip = assets.art("counter_strip"), a = assets.art("counter_under")
        guard strip.h > 0 else { return }
        let h = a.h / strip.h
        var y = top, row = 0
        while y > viewBottom && h > 0 {
            tiled("\(key).u\(row)", "counter_under", x0: x0 + 0.03, x1: x1 - 0.03, top: y, h: h + 0.01, z: 2, viewL: viewL, viewR: viewR)
            y -= h; row += 1
        }
    }
}
