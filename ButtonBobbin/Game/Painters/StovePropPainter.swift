import SpriteKit
import UIKit

/// Level 3's counter and stove things. Every picture is in Resources/Level3/packs/stove, cut from the project's drawings.
@MainActor
enum StovePropPainter {
    static let all: [Kind: KindPainter] = [
        .l3gate: KindPainter { s, d in
            let n = s.baked(d.key, "gate3", dx: d.cx, dy: d.e.y0, z: 9)
            n.color = Ink.color; n.colorBlendFactor = 0.45          // a post of the dark room, not a bright plank
        },
        .l3slice: KindPainter { s, d in
            s.baked(d.key, "slice3", dx: d.e.x0, dy: d.e.y1, z: 3)
            s.baked(d.key + ".b", "slice_butter", dx: d.cx, dy: d.e.y1, z: 3.5)
        },
        .l3lid: KindPainter { s, d in s.baked(d.key, "lid3", dx: d.cx, dy: d.e.y0, z: 5, yScale: d.e.n > 0 ? 0.8 : 1) },
        .l3wall: KindPainter { s, d in
            let n = s.baked(d.key, "toastwall", dx: d.cx, dy: d.e.y0, z: 7)
            s.stoveFlash(n, d.e)
            // Two taps of the throw button: what breaks it.
            if abs(s.game.p.x - d.e.x0) < 14 {
                let beat = s.settings.reduceShake ? 1 : 1 + 0.12 * sin(s.game.simT * 7)
                s.stoveArt(d.key + ".t0", "tap", x: d.e.x0 - 1.3, y: 2.6, scale: beat, z: 8)
                s.stoveArt(d.key + ".t1", "tap", x: d.e.x0 - 0.75, y: 2.6, scale: 2 - beat, z: 8)
            }
        },
        .l3bowl: KindPainter { s, d in s.baked(d.key, "bowl3", dx: d.e.x, dy: d.e.y0, z: 15) },          // its rim is in front of the cube
        .l3butter: KindPainter { s, d in
            let w = d.e.x1 - d.e.x0
            s.baked(d.key, w > 4 ? "butter_44" : (w > 2 ? "butter_30" : "butter_11"), dx: d.cx, dy: d.e.y0, z: 7)
        },
        .l3timer: KindPainter { s, d in
            s.baked(d.key, "timer_top", dx: d.cx, dy: d.e.y1, z: 6)
            for (i, x) in [d.e.x0 + 0.75, d.e.x1 - 0.75].enumerated() {
                s.stoveArt("\(d.key).w\(i)", "timer_wheel", x: x, y: 0.46, z: 6.2, rotation: -x / 0.47)
            }
        },
        .l3egg: KindPainter { s, d in
            let base = 0.33, top = d.e.y1 - 0.42, turn = s.assets.art("egg_spring").y1
            s.baked(d.key + ".b", "egg_base", dx: d.cx, z: 4)
            if top > base + 0.05 {
                let n = max(1, Int(((top - base) / turn).rounded())), h = (top - base) / Double(n)
                for i in 0..<n { s.baked("\(d.key).s\(i)", "egg_spring", dx: d.cx, dy: base + h * Double(i), z: 4.1, yScale: h / turn) }
            }
            s.baked(d.key, "egg_top", dx: d.cx, dy: d.e.y1, z: 4.2)
        },
    ]
}

extension GameScene {

    /// A picture about its own origin: put at (x, y), scaled and turned round it.
    @discardableResult
    func stoveArt(_ key: String, _ name: String, x: Double, y: Double, scale: Double = 1, z: CGFloat, rotation: Double = 0,
                  alpha: CGFloat = 1) -> SKSpriteNode {
        let a = assets.art(name)
        let mx = (a.x0 + a.x1) / 2 * scale, my = (a.y0 + a.y1) / 2 * scale
        return place(key, a.texture, world, x: x + mx * cos(rotation) - my * sin(rotation), y: y + mx * sin(rotation) + my * cos(rotation),
                     w: (a.x1 - a.x0) * scale, h: (a.y1 - a.y0) * scale, z: z, alpha: alpha, rotation: rotation)
    }

    /// A hit shows as it does on every other foe. Reduce flashing leaves it out.
    func stoveFlash(_ n: SKSpriteNode, _ e: Entity) {
        if e.hurtF > 0 && !settings.reduceFlashing { n.alpha *= 0.7 }
    }
}
