import SpriteKit
import UIKit

/// Ol' Crackle and the pieces of his fight.
@MainActor
enum CracklePainter {
    static let all: [Kind: KindPainter] = [
        .crackle: KindPainter { s, d in s.drawCrackle(d) },
        .l3mortar: KindPainter(everywhere: true) { s, d in s.drawMortar(d) },
        .l3whip: KindPainter { s, d in
            if d.e.state == .whipTell {
                let u = d.e.t / s.t.d("combat.crackle.pursuit.whipTellS")
                s.stoveArt(d.key, "whip_tell", x: d.e.x1, y: 1.3, z: 12, rotation: s.settings.reduceShake ? 0 : -0.10 * u)
            } else if d.e.state == .whipActive {
                s.stoveArt(d.key, "whip_active", x: d.e.x1, y: (d.e.y0 + d.e.y1) / 2, z: 12)
            }
        },
        .l3burner: KindPainter { s, d in
            let flip = !s.settings.reduceFlashing && Int(s.game.simT * 9) % 2 == 1
            let name = d.e.state == .burnerHot ? (flip ? "burner_hot_2" : "burner_hot_1") : (d.e.state == .burnerGlow ? "burner_glow" : "burner_off")
            s.baked(d.key, name, dx: d.cx, z: 6)
            if d.e.state == .burnerGlow { s.stoveArt(d.key + ".t", "landing", x: d.cx, y: 0.5, scale: 0.8, z: 7) }
        },
        // Laid over the HUD, which may not hide what the pair has to hit (they hang behind its corner on a phone).
        .l3knot: KindPainter { s, d in
            let a = s.assets.art("knot"), k = Double(s.sc)
            let n = s.place(d.key, a.texture, s.hud, x: (d.cx - s.game.camX) * k, y: ((d.e.y0 + d.e.y1) / 2 - s.game.camBottom) * k,
                            w: (a.x1 - a.x0) * k, h: (a.y1 - a.y0) * k, z: 110)
            s.stoveFlash(n, d.e)
        },
        .l3tray: KindPainter { s, d in
            if d.e.state != .trayUp { return }
            let since = d.e.t - s.t.d("combat.crackle.lever.trayEveryS") + s.t.d("combat.crackle.lever.trayUpS")
            s.stoveFlash(s.baked(d.key, "tray", dx: d.cx, z: 13, yScale: max(0.1, min(1, since / 0.12))), d.e)
        },
    ]
}

extension GameScene {

    private func cracklePose(_ e: Entity) -> String {
        let beat = settings.reduceShake ? 0 : Int(game.simT / t.d("render.art.crackleBobS")) % 2
        if e.dead { return "freed" }
        if e.state == .crSleep { return "wait" }
        if e.state == .crTrans { return "glow" }
        if game.stalled(e) { return "dazed" }
        if e.state == .crPursuit { return beat == 0 ? "hot_1" : "hot_2" }
        if e.phase == 3 { return beat == 0 ? "hot_2" : "roar" }
        if (0..<3).contains(where: { let v = e.num["s\($0)"]; return v == CrackleSlot.glow || v == CrackleSlot.open }) { return "load" }
        return beat == 0 ? "fight_1" : "fight_2"
    }

    func drawCrackle(_ d: Drawn) {
        let e = d.e, key = d.key
        stoveFlash(baked(key, "crackle_" + cracklePose(e), dx: d.cx, dy: e.y0, z: 11), e)
        if e.dead { return }

        for i in 0..<3 {
            let v = e.num["s\(i)"] ?? 0, x = e.x0 + 1.3 + Double(i) * 0.75, top = CrackleStage.bodyH - 0.12      // where the drawing has its slots
            if v == CrackleSlot.glow || v == CrackleSlot.open {
                // Small while it loads, tall once it has fired: the size says it as well as the colour.
                let flicker = settings.reduceFlashing ? 1 : 1 + 0.10 * sin(game.simT * 30 + Double(i))
                stoveArt("\(key).f\(i)", "slot_flame", x: x, y: top, scale: (v == CrackleSlot.glow ? 0.9 : 1.5) * flicker, z: 11.5)
            } else if v == CrackleSlot.jammed {
                stoveArt("\(key).c\(i)", "caramel", x: x, y: top - 0.1, scale: 0.8, z: 11.6)
            }
        }
        let sneeze = e.num["sneezeF"] ?? 0
        if sneeze > 0 {                                  // pepper puffs out of the vent, low on his front
            let puff = assets.art("muzzle_1").texture, u = 1 - sneeze / (t.d("combat.crackle.sneezeStallS") * game.k.fps)
            for i in 0..<3 {
                let out = 0.3 + Double(i) * 0.42 + u * 0.8, size = 0.55 + Double(i) * 0.14
                place("\(key).p\(i)", puff, world, x: e.x0 - out, y: 0.8 + Double(i) * 0.24, w: size, h: size, z: 12, alpha: CGFloat(1 - u * 0.7))
            }
        }
        if e.phase == 3 && e.state == .crStand {         // his lever, held down by three knots on cobweb
            stoveArt(key + ".l", "lever", x: e.x0 + 0.5, y: 2.6, z: 10, rotation: 0.635)
            stoveArt(key + ".w", "web", x: e.x0 - 2.7, y: 2.9, z: 10.5, alpha: 0.9)
        }
        if e.state != .crSleep { crackleBar(key, e) }
    }

    /// His hit points: butter along a brass tray, with a slice of toast where each phase ends.
    private func crackleBar(_ key: String, _ e: Entity) {
        let y = CrackleStage.bodyH + 1.05, x = e.x0 + 0.2, w = CrackleStage.bodyW - 0.4
        stoveArt(key + ".h0", "timer_top", x: e.x0 + CrackleStage.bodyW / 2, y: y, scale: 0.84, z: 25)
        let left = w * max(0, e.hp) / e.maxHp, fill = assets.art("bar_fill")
        if left > 0 { place(key + ".h1", fill.texture, world, x: x + left / 2, y: y + 0.07, w: left, h: 0.16, z: 26) }
        for (i, at) in ["phase2Frac", "phase3Frac"].enumerated() where e.hp > e.maxHp * t.d("combat.crackle." + at) {
            stoveArt("\(key).m\(i)", "bar_mark", x: x + w * t.d("combat.crackle." + at), y: y + 0.1, z: 27)
        }
    }

    /// The slice in the air on its flame, the spot it comes down on marked all the way, then the burst.
    func drawMortar(_ d: Drawn) {
        let e = d.e, tx = e.num["tx"] ?? 0
        if e.state == .mortarFly {
            let u = min(1, e.t / t.d("combat.crackle.volley.mortarFlightS"))
            let vx = tx - e.sx, vy = -(e.num["sy"] ?? 0) + 8.4 * (1 - 2 * u)
            stoveArt(d.key + ".s", "landing_shadow", x: tx, y: 0, scale: 0.5 + 0.5 * u, z: 7.5)
            stoveArt(d.key + ".a", "landing", x: tx, y: 0.1, scale: 0.6 + 0.4 * u, z: 7.6)
            stoveArt(d.key, "mortar", x: d.cx, y: (e.y0 + e.y1) / 2, z: 20, rotation: atan2(-vx, vy))
        } else if e.state == .mortarBlast {
            let late = settings.reduceFlashing || e.t > t.d("combat.crackle.volley.blastS") / 2
            baked(d.key, late ? "blast_2" : "blast_1", dx: tx, z: 20)
        }
    }
}
