import SpriteKit
import UIKit

/// The tumbler, the chalk Swap glyph, the grey suds and the Ladle far off.
@MainActor
enum SinkZonePainter {
    static let all: [Kind: KindPainter] = [
        .glass: KindPainter { s, d in s.baked(d.key, "glass", dx: d.e.x0, dy: d.e.spec["floorY"].num ?? 0, z: -5) },
        .chalk: KindPainter { s, d in if d.e.open { s.baked(d.key, "chalk", dx: d.cx, dy: d.e.spec["gy"].num ?? 0, z: 3) } },
        .suds: KindPainter { s, d in
            if !d.e.on { return }
            let top = s.assets.art("suds_top"), body = s.assets.art("suds_body"), w = top.x1 - top.x0, h = body.y1 - body.y0
            var i = Int(floor(d.viewL / w))
            while Double(i) * w < d.viewR {
                let x = Double(i) * w, slot = ((i % 8) + 8) % 8
                let bob = s.settings.reduceShake ? 0 : 0.05 * sin(s.game.simT * 1.6 + Double(slot) * 2.1)
                if s.settings.outlines {
                    // Hazard Outlines: the crest's own shape in ink, just above it.
                    let n = s.baked("\(d.key).o\(slot)", "suds_top", dx: x, dy: d.e.y + bob + 0.09, z: 23.8)
                    n.color = Ink.color; n.colorBlendFactor = 1
                }
                var y = d.e.y + top.y0 + 0.12, row = 0        // tucked under the crest
                while y > s.game.camBottom && row < 4 {
                    s.baked("\(d.key).b\(slot).\(row)", "suds_body", dx: x, dy: y, z: 23.9)
                    y -= h - 0.02; row += 1
                }
                s.baked("\(d.key).t\(slot)", "suds_top", dx: x, dy: d.e.y + bob, z: 24)
                i += 1
            }
        },
        .ladlebg: KindPainter(everywhere: true) { s, d in
            if !d.e.on { return }
            let a = s.assets.art("ladle_far"), h = a.y1 - a.y0, angle = sin(d.e.u * 2 * .pi) * 0.5
            // It is far behind the wall of pads, so it hangs by the frame, not by a place in the level.
            let px = s.game.camX + s.game.viewW * 0.6, py = s.game.camBottom + s.game.k.viewH * 0.38 + h
            s.place(d.key, a.texture, s.world, x: px + sin(angle) * h / 2, y: py - cos(angle) * h / 2, w: a.x1 - a.x0, h: h, z: -4, alpha: 0.85, rotation: angle)
        },
    ]
}
