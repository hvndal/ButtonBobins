import SpriteKit
import UIKit

/// The spoon seesaw and the cups.
@MainActor
enum TeaSetPainter {
    static let all: [Kind: KindPainter] = [
        .seesaw: KindPainter { s, d in
            if d.e.id != "spoonL" { return }
            let right = s.game.byId(d.e.mate)?.tip ?? 0
            s.baked(d.key, d.e.tip < 0 ? "seesaw_left" : (right < 0 ? "seesaw_right" : "seesaw_flat"), z: 5)
        },
        .teacup: KindPainter { s, d in s.baked(d.key, "teacup", dy: d.e.y1 - d.e.top0, z: 5) },
        .swingCup: KindPainter { s, d in
            s.baked(d.key + ".r", "hung_rig", dx: d.e.x, dy: d.e.y1, z: 4.9)
            s.baked(d.key, "hung_" + d.e.id, dx: d.e.x, dy: d.e.y1, z: 5)
        },
    ]
}
