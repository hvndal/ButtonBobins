import SpriteKit
import UIKit

/// The tea bath, its sugar raft, the pour and the rolling lid.
@MainActor
enum TeapotPainter {
    static let all: [Kind: KindPainter] = [
        .teabed: KindPainter { s, d in s.baked(d.key, "teabed", z: 3) },
        .raft: KindPainter { s, d in
            if d.e.state == .gone { return }
            let n = 6.0, cw = (d.e.x1 - d.e.x0) / n, rh = d.e.y1 - d.e.y0
            for j in 0..<6 {
                let cu = max(0, min(1, d.e.u * 1.5 - Double(j) * 0.5 / n)), size = 1 - 0.75 * cu
                s.place("\(d.key).\(j)", s.assets.art("cube").texture, s.world, x: d.e.x0 + cw * (Double(j) + 0.5),
                      y: d.e.y0 + rh * 0.5 * (1 - cu * 0.3), w: cw * size * 1.1, h: rh * size * 1.15, z: 5, alpha: 1 - 0.4 * cu)
            }
        },
        .pour: KindPainter { s, d in s.baked(d.key, d.e.state == .pourOn ? "pour_on" : (d.e.state == .drip ? "pour_drip" : "pour_off"), dx: d.cx, z: 13) },
        .rollLid: KindPainter { s, d in s.baked(d.key, "lid", dx: d.e.x, dy: d.e.y0, z: 13) },
    ]
}
