import SpriteKit
import UIKit

/// Old Sack, his flour, and the far-off glimpse of him.
@MainActor
enum OldSackPainter {
    static let all: [Kind: KindPainter] = [
        .sackFar: KindPainter(everywhere: true) { s, d in s.drawSlump(d.key) },
        .flour: KindPainter { s, d in s.baked(d.key, "flour", dx: d.cx, dy: d.e.y0, z: 13) },
        .dune: KindPainter { s, d in if d.e.on && d.e.rise > 0 { s.baked(d.key, "dune", z: 7, yScale: d.e.rise) } },
        .sleeper: KindPainter { s, d in s.baked(d.key, "sleeper", dx: d.cx, z: 6) },
        .sack: KindPainter { s, d in
            let mood: String
            if d.e.dead { mood = "freed" }
            else if d.e.state == .slump { mood = "slump" }
            else if d.e.stallUntil > s.game.frame { mood = "dazed" }
            else { mood = d.e.turned ? "turned" : "fight" }
            s.baked(d.key, "sack_" + mood, dx: d.cx, dy: d.e.y0, z: 11, alpha: d.e.hurtF > 0 && !s.settings.reduceFlashing ? 0.7 : 1)
            s.hpBar(d.key, d.e)
        },
    ]
}

extension GameScene {

    /// Old Sack slumped far off on the shelves, before the pair reaches him (draw only).
    func drawSlump(_ key: String) {
        let c = "combat.sack.slump."
        let u = game.p.x - t.d(c + "fromX")
        if u <= 0 { return }
        var alpha = min(1, u / t.d(c + "fadeInKL"))
        let outFrom = t.d(c + "fadeOutFromX")
        if game.p.x > outFrom { alpha *= max(0, 1 - (game.p.x - outFrom) / (t.d(c + "fadeOutToX") - outFrom)) }
        let a = assets.art("sack_slump")
        let s = t.d(c + "widthKL") / 4.5
        let middle = game.camX + game.viewW / 2
        for (i, spot) in t[c + "spotsKL"].list.enumerated() {
            let x = middle + ((spot.num ?? 0) - middle) * (1 - t.d(c + "driftPerKL"))
            place("\(key).\(i)", a.texture, world, x: x, y: t.d(c + "shelfKL") + (a.y1 - a.y0) * s / 2,
                  w: (a.x1 - a.x0) * s, h: (a.y1 - a.y0) * s, z: 1, alpha: CGFloat(t.d(c + "alpha") * alpha))
        }
    }
}
