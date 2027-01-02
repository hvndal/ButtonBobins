import SpriteKit
import UIKit

/// The Ladle on its handle, its suds, the tap, the jet, and the bridge it makes when freed.
@MainActor
enum LadlePainter {
    static let all: [Kind: KindPainter] = [
        .ladle: KindPainter { s, d in
            let e = d.e
            if e.dead { return }
            let mood = e.state == .slump ? "slump" : (s.game.stalled(e) ? "dazed" : (e.turned ? "turned" : "fight"))
            let cy = (e.y0 + e.y1) / 2, angle = atan2(d.cx - e.cx, e.baseY + 9 - cy)      // it hangs from 9 KL over the ledge
            let bowl = s.assets.art("ladle_" + mood), handle = s.assets.art("ladle_handle")
            let reach = 0.3 + (handle.y1 - handle.y0) / 2
            s.place(d.key + ".h", handle.texture, s.world, x: d.cx - sin(angle) * reach, y: cy + cos(angle) * reach, w: handle.x1 - handle.x0, h: handle.y1 - handle.y0,
                    z: 10.9, rotation: angle)
            s.place(d.key, bowl.texture, s.world, x: d.cx, y: cy, w: bowl.x1 - bowl.x0, h: bowl.y1 - bowl.y0, z: 11,
                    alpha: e.hurtF > 0 && !s.settings.reduceFlashing ? 0.7 : 1, rotation: angle)
            s.hpBar(d.key, e)
        },
        .fling: KindPainter { s, d in
            let a = s.assets.art("fling")
            s.place(d.key, a.texture, s.world, x: d.cx, y: (d.e.y0 + d.e.y1) / 2, w: a.x1 - a.x0, h: a.y1 - a.y0, z: 13, rotation: s.settings.reduceShake ? 0 : -d.e.u * 5)
        },
        .jet: KindPainter { s, d in
            let bob = s.settings.reduceShake ? 0 : 0.04 * sin(Double(s.game.frame) * 0.5)
            s.baked(d.key, "jet", dx: d.e.x0, dy: d.e.y0 + bob, z: 13)
        },
        .tap: KindPainter { s, d in
            let strain = s.game.flag("tapShake"), shake = strain && !s.settings.reduceShake ? 0.05 * sin(Double(s.game.frame) * 1.3) : 0
            s.baked(d.key, strain ? "tap_strain" : "tap", dx: d.e.x0 + 0.5 + shake, dy: d.e.y0, z: 5.5)
        },
        .bridge: KindPainter { s, d in
            // It bows down into place over the gap, then smiles there.
            let since = (Double(s.game.frame) - (s.game.flags["bossDown"] ?? 0)) / s.game.k.fps
            let drop = s.settings.reduceShake ? 0 : max(0, 1 - since / 0.4)
            s.sinkLedge(d, "rail", x0: d.e.x0, x1: d.e.x1, top: d.e.y1 + drop * drop * 2, thick: 1.16)
            s.baked(d.key + ".bowl", "ladle_freed", dx: d.e.x0 + 1.7, dy: d.e.y1 - 1.2 + drop * drop * 2, z: 4.8)
        },
    ]
}
