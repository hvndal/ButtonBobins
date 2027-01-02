import SpriteKit
import UIKit

/// The tea bath, its sugar raft, the pots that tip their tea, the high counter of the tea set and the rolling lid.
@MainActor
enum TeapotPainter {
    static let all: [Kind: KindPainter] = [
        .teabed: KindPainter { s, d in
            s.baked(d.key + ".b", "tea_back", z: 1)
            s.baked(d.key, "teabed", z: 6)                                  // in front of the cup and the raft: they float
            for (n, x) in [0.9, 4.6, 6.7].enumerated() {
                let drift = s.settings.reduceShake ? 0.5 : (s.game.simT / 3.2 + Double(n) * 0.37).truncatingRemainder(dividingBy: 1)
                s.baked("\(d.key).s\(n)", "tea_steam", dx: d.e.x0 + x, dy: -0.35 + drift * 0.9, z: 4, alpha: CGFloat(0.8 * sin(.pi * drift)), flip: n % 2 == 1)
            }
        },
        .raft: KindPainter { s, d in
            if d.e.state == .gone { return }
            let n = 6.0, cw = (d.e.x1 - d.e.x0) / n, rh = d.e.y1 - d.e.y0
            for j in 0..<6 {
                let cu = max(0, min(1, d.e.u * 1.5 - Double(j) * 0.5 / n)), size = 1 - 0.75 * cu
                s.place("\(d.key).\(j)", s.assets.art("cube").texture, s.world, x: d.e.x0 + cw * (Double(j) + 0.5),
                        y: d.e.y0 + rh * 0.5 * (1 - cu * 0.3), w: cw * size * 1.1, h: rh * size * 1.15, z: 5, alpha: 1 - 0.4 * cu)
            }
        },
        .pour: KindPainter { s, d in s.drawPour(d) },
        .rollLid: KindPainter(shadow: ContactShadow(width: 1.1, z: 11, moves: true)) { s, d in s.baked(d.key, "lid", dx: d.e.x, dy: d.e.y0, z: 13) },
    ]
}

extension GameScene {

    /// A pot on a rope over the counter. It hangs level, leans and lets a drop fall as the warning, then tips and pours.
    func drawPour(_ d: Drawn) {
        let still = settings.reduceShake, x = d.cx
        // The pot hangs on the side with no stack of bowls under it.
        let flip = game.ents.contains { $0.k == .ledge && $0.x1 > x - 3 && $0.x1 < x }
        let on = d.e.state == .pourOn, drip = d.e.state == .drip
        let top = t.d("render.teapot.pourTopKL")
        // The rope's picture starts at the top of the handle, the one point of the pot that never moves.
        let rope = assets.art("tea_rope"), len = rope.y1 - rope.y0 - 0.01, sky = game.camBottom + game.k.viewH / game.zoom + 1
        for n in 0..<4 where rope.y0 + Double(n) * len < sky {
            baked("\(d.key).r\(n)", "tea_rope", dx: x, dy: Double(n) * len, z: 12.8, flip: flip).xScale *= 1.8        // as stout as the cups' ropes look
        }
        baked(d.key, on ? "pour_on" : (drip ? "pour_drip" : "pour_off"), dx: x, z: 13, flip: flip)
        if drip {
            let u = still ? 0.15 : Double(game.frame % 54) / 54
            baked(d.key + ".d", "tea_drop", dx: x, dy: (top - 0.45) * (1 - u * u), z: 12.9)
        }
        if on {
            let step = still ? 0 : game.frame / 10
            baked(d.key + ".s", "tea_stream_\(step % 3 + 1)", dx: x, z: 12.9)   // out of the spout, so behind it
            baked(d.key + ".c", "tea_splash_\(step % 2 + 1)", dx: x, z: 13.1)
        }
    }
}
