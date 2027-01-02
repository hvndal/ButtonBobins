import SpriteKit
import UIKit

/// Sugar bowls, the biscuit tin and the pepper shaker.
@MainActor
enum CounterPropPainter {
    static let all: [Kind: KindPainter] = [
        .bowl: KindPainter { s, d in s.baked(d.key, d.e.cracked ? "set_bowl_cracked" : "set_bowl", dx: d.cx, z: 5) },
        .tin: KindPainter { s, d in s.baked(d.key, d.e.open ? "set_tin_open" : "set_tin", dy: d.e.dentF > 0 ? -0.1 : 0, z: 5) },
        .shaker: KindPainter { s, d in s.baked(d.key, d.e.awake ? "set_shaker" : "set_shaker_asleep", z: 5) },
    ]
}
