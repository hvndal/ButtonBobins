import SpriteKit
import UIKit

/// Old Sack and his flour. The far-off glimpse of him hangs on the wall: see the level's backdrop.
@MainActor
enum OldSackPainter {
    static let all: [Kind: KindPainter] = [
                .flour: KindPainter { s, d in s.baked(d.key, "flour", dx: d.cx, dy: d.e.y0, z: 13) },
        .dune: KindPainter { s, d in if d.e.on && d.e.rise > 0 { s.baked(d.key, "dune", z: 7, yScale: d.e.rise) } },
        .sleeper: KindPainter(shadow: ContactShadow(width: 1.2)) { s, d in s.baked(d.key, "sleeper", dx: d.cx, z: 6) },
        .sack: KindPainter(shadow: ContactShadow(width: 0.55)) { s, d in
            var mood: String
            if d.e.dead { mood = "freed" }
            else if d.e.state == .slump { mood = "slump" }
            else if d.e.stallUntil > s.game.frame { mood = "dazed" }
            else { mood = d.e.turned ? "turned" : "fight" }
            // Two drawings of the fight, swapped like a held breath.
            if mood == "fight" && s.assets.has("sack_fight_2") && !s.settings.reduceShake && s.game.frame / 30 % 2 == 1 { mood = "fight_2" }
            s.baked(d.key, "sack_" + mood, dx: d.cx, dy: d.e.y0, z: 11, alpha: d.e.hurtF > 0 && !s.settings.reduceFlashing ? 0.7 : 1)
            s.hpBar(d.key, d.e)
        },
    ]
}

extension GameScene {

    /// How clearly Old Sack shows, slumped on the painted shelves, before the pair reaches him (draw only). 0 is not at all.
    var sackFarAlpha: Double {
        let c = "combat.sack.slump.", u = game.p.x - t.d(c + "fromX")
        if u <= 0 { return 0 }
        let outFrom = t.d(c + "fadeOutFromX")
        let out = game.p.x > outFrom ? max(0, 1 - (game.p.x - outFrom) / (t.d(c + "fadeOutToX") - outFrom)) : 1
        return min(1, u / t.d(c + "fadeInKL")) * out
    }
}
