import SpriteKit
import UIKit

/// Old Sack and his flour. The far-off glimpse of him hangs on the wall: see the level's backdrop.
@MainActor
enum OldSackPainter {
    static let all: [Kind: KindPainter] = [
        .flour: KindPainter { s, d in
            // It puffs up and down on twos, so that it does not read as scenery.
            let puff = s.settings.reduceShake || Int(s.game.simT * s.t.d("render.hero.twosHz") / 2) % 2 == 0 ? 1.0 : 1.12
            if s.settings.outlines {
                let n = s.placed(d.key + ".k", "flour", x: d.cx, y: d.e.y0 - 0.04, z: 12.9, scale: puff * 1.08)
                n.color = Ink.color; n.colorBlendFactor = 1
            }
            s.placed(d.key, "flour", x: d.cx, y: d.e.y0, z: 13, scale: puff)
        },
        .dune: KindPainter { s, d in if d.e.on && d.e.rise > 0 { s.baked(d.key, "dune", z: 7, yScale: d.e.rise) } },
        .sleeper: KindPainter(shadow: ContactShadow(width: 1.2)) { s, d in s.baked(d.key, "sleeper", dx: d.cx, z: 6) },
        .sack: KindPainter(shadow: ContactShadow(width: 0.55)) { s, d in s.drawSack(d) },
    ]
}

extension GameScene {

    /// Old Sack in the arena, drawn on twos: his drawing comes from what he is about to do, his squash from the drawing.
    func drawSack(_ d: Drawn) {
        let g = game, e = d.e, r = "render.sack."
        let hz = t.d("render.hero.twosHz"), now = Double(Int(g.simT * hz)) / hz
        if !e.turned { marks["sackTurn"] = nil } else if marks["sackTurn"] == nil { marks["sackTurn"] = g.frame }
        let sinceTurn = Double(g.frame - (marks["sackTurn"] ?? -999_999)) / g.k.fps
        let haste = e.turned ? 0.6 : 1.0                                              // sackStep's
        let sinceCloud = e.n > 0 ? t.d("combat.sack.cloudEveryS") * haste - e.cloudT : 9

        var name = "sack_idle_\(1 + Int(now / t.d(r + "beatS")) % 2)"
        var stretch = 1 + t.d(r + "breath") * sin(now / t.d(r + "breathS") * 2 * .pi)
        if e.dead { name = "sack_freed" }
        else if e.state == .slump { name = "sack_slump" }
        else if e.stallUntil > g.frame || sinceTurn < t.d(r + "turnS") { name = "sack_hurt" }
        else if sinceCloud >= 0 && sinceCloud < t.d(r + "slamS") {       // negative for a moment when he rips
            name = "sack_slam"
            let u = Double(Int(sinceCloud * hz)) / hz / t.d(r + "slamS")
            stretch = 1 - t.d(r + "slamSquash") * max(0, 1 - u * 1.6)
        } else if e.cloudT < t.d(r + "windupS") {
            name = "sack_windup"
            let up = 1 - max(0, e.cloudT) / t.d(r + "windupS")
            stretch = 1 + t.d(r + "slamSquash") * 0.5 * Double(Int(up * 4)) / 4
        }
        if e.hurtF > 0 && !e.dead { stretch -= t.d(r + "hitSquash") }
        if settings.reduceShake { stretch = 1 }
        let n = placed(d.key, name, x: d.cx, y: e.y0, z: 11, flip: !e.dead && g.p.x > e.x1, stretch: stretch)
        n.color = Ink.cream
        n.colorBlendFactor = e.hurtF > 0 && !e.dead && !settings.reduceFlashing ? 0.35 : 0
        if name == "sack_hurt" {
            placed(d.key + ".stars", "fx_stars", x: d.cx - 0.9, y: e.y1 - 0.2, z: 11.5, rotation: settings.reduceShake ? 0 : sin(now * 5) * 0.15)
        } else if name == "sack_windup" && e.cloudT > t.d(r + "windupS") - 0.25 {
            placed(d.key + ".tell", "fx_tell", x: d.cx - 1.15, y: e.y1 - 0.3, z: 11.5)
        }
    }

    /// How clearly Old Sack shows, slumped on the painted shelves, before the pair reaches him (draw only). 0 is not at all.
    var sackFarAlpha: Double {
        let c = "combat.sack.slump.", u = game.p.x - t.d(c + "fromX")
        if u <= 0 { return 0 }
        let outFrom = t.d(c + "fadeOutFromX")
        let out = game.p.x > outFrom ? max(0, 1 - (game.p.x - outFrom) / (t.d(c + "fadeOutToX") - outFrom)) : 1
        return min(1, u / t.d(c + "fadeInKL")) * out
    }
}
