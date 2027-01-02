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
        .sack: KindPainter { s, d in s.drawSack(d) },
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
        hpBar(d.key, e)
    }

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
