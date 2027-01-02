import SpriteKit
import UIKit

/// Tile ledges, copper rails, loose tiles, burnt crusts, the bubble, the jar, the sponge and its pegs.
@MainActor
enum SinkRackPainter {
    static let all: [Kind: KindPainter] = [
        .pad: KindPainter { s, d in
            s.sinkLedge(d, "slab", x0: d.e.x0, x1: d.e.x1, top: d.e.y1)
            // A long one is the top of a dresser: its drawers go down out of the picture.
            if d.e.x1 - d.e.x0 > 9 {
                s.drawUnder(d.key, x0: d.e.x0 + 0.12, x1: d.e.x1 - 0.12, top: d.e.y1 - 0.38, viewL: d.viewL - 1, viewR: d.viewR + 1)
                return
            }
            s.baked(d.key + ".bl", "bracket_l", dx: d.e.x0 + 0.7, dy: d.e.y1 - 0.26, z: 4)
            s.baked(d.key + ".br", "bracket_r", dx: d.e.x1 - 0.7, dy: d.e.y1 - 0.26, z: 4)
        },
        .plate: KindPainter { s, d in
            // It rings: a short shiver after the pair lands on it.
            let ring = s.settings.reduceShake ? 0 : sin(Double(d.e.n) * 1.4) * Double(d.e.n) / 14 * 0.05
            s.sinkLedge(d, "rail", x0: d.e.x0, x1: d.e.x1, top: d.e.y1 - abs(ring))
            // It hangs on two brackets, and its shadow lies on the wall.
            s.baked(d.key + ".bl", "bracket_l", dx: d.e.x0 + 0.5, dy: d.e.y1 - 0.3, z: 4)
            s.baked(d.key + ".br", "bracket_r", dx: d.e.x1 - 0.5, dy: d.e.y1 - 0.3, z: 4)
            s.place(d.key + ".sh", s.assets.art("ui_pad").texture, s.world, x: d.cx + 0.12, y: d.e.y1 - 0.62, w: (d.e.x1 - d.e.x0) * 1.12, h: 0.85, z: 3.5, alpha: 0.6)
        },
        .rack: KindPainter { s, d in
            let a = s.assets.art("post_m"), n = max(1, Int(((d.e.y1 - d.e.y0) / (a.y1 - a.y0)).rounded())), h = (d.e.y1 - d.e.y0) / Double(n)
            for i in 0..<n {
                s.place("\(d.key).\(i)", a.texture, s.world, x: d.cx, y: d.e.y0 + h * (Double(i) + 0.5), w: a.x1 - a.x0, h: h + 0.01, z: 5)
            }
        },
        .crack: KindPainter { s, d in
            let e = d.e
            if e.state == .idle { s.baked(d.key, "tile_whole", dx: d.cx, dy: e.y1, z: 5); return }
            let shiver = e.state == .active && !s.settings.reduceShake ? sin(e.t * 90) * 0.04 : 0
            let fall = e.state == .gone ? 12 * e.t * e.t : 0
            if fall < 6 { s.baked(d.key, "tile_falling", dx: d.cx + shiver, dy: e.y1 - fall, z: 5) }
        },
        .burnt: KindPainter { s, d in s.baked(d.key, "crust", dx: d.cx, dy: d.e.y0, z: 6) },
        .bubble: KindPainter(everywhere: true) { s, d in
            let e = d.e, x = ((e.num["x0"] ?? 0) + (e.num["x1"] ?? 0)) / 2
            if x < d.viewL - 3 || x > d.viewR + 3 { return }
            if e.state == .gone {
                // Popped: a burst where it ended.
                if e.t < 0.3 { s.baked(d.key + ".pop", "bubble_pop", dx: x, dy: e.baseY + e.rise - 1, z: 6, alpha: CGFloat(1 - e.t / 0.3)) }
                return
            }
            let stood = s.game.playerOn(e) ? 0.06 : 0
            s.baked(d.key, "bubble", dx: x, dy: e.y1 - 1.06 - stood, z: 6, alpha: 0.92)
        },
        .jar: KindPainter { s, d in
            let e = d.e
            s.sinkLedge(d, "slab", x0: e.x0, x1: e.x1, top: e.y0 + 0.42, z: 5.5)
            s.baked(d.key, e.awake ? "jar_awake" : "jar_asleep", dx: d.cx, dy: e.y0 + 0.38, z: 6)
            if e.awake { return }
            s.baked(d.key + ".web", "jar_web", dx: d.cx, dy: e.y0 + 0.62, z: 6.5)
            let bob = s.settings.reduceShake ? 0 : sin(s.game.simT * 2) * 0.05
            s.baked(d.key + ".z", "zzz", dx: d.cx + 0.5, dy: e.y0 + 1.25 + bob, z: 7)
        },
        .sponge: KindPainter { s, d in
            let n = max(1, Int(((d.e.x1 - d.e.x0) / 1.34).rounded())), w = (d.e.x1 - d.e.x0) / Double(n)
            for i in 0..<n { s.baked("\(d.key).\(i)", "sponge", dx: d.e.x0 + w * (Double(i) + 0.5), dy: d.e.y0, z: 5 + CGFloat(i % 2) * 0.1, flip: i % 2 == 1) }
        },
        .peg: KindPainter { s, d in
            // Two toothpicks side by side make the step; they blink before they let go.
            let left = Double(d.e.fGone) / s.game.k.fps
            let alpha: CGFloat = left < 0.8 && !s.settings.reduceFlashing && Int(left * 10) % 2 == 0 ? 0.45 : 1
            let a = s.assets.art("peg"), h = d.e.y1 - d.e.y0
            for i in 0..<2 {
                s.place("\(d.key).\(i)", a.texture, s.world, x: d.cx + Double(i) * 0.05 * -d.e.side, y: d.e.y1 - h * (0.25 + 0.5 * Double(i)), w: d.e.x1 - d.e.x0, h: h * 0.62,
                        z: 4.9, alpha: alpha, flip: d.e.side > 0)
            }
        },
    ]
}
