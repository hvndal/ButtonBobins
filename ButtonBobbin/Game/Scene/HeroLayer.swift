import SpriteKit
import UIKit

/// Button and Bobbin: which frame, and what they carry.
extension GameScene {

    func pose() -> String {
        let p = game.p, f = game.frame, fps = game.k.fps
        func seconds(_ key: String) -> Int { Int(t.d("render.anim." + key) * fps) }
        if f - hurtF >= 0 && f - hurtF < seconds("hurtPoseS") { return "rider_hurt_1" }
        if !p.grounded && p.lockUntil > f { return "rider_jump_2" }
        if p.flut != 0 { return Int(game.simT / t.d("render.anim.flutterFrameS")) % 2 == 0 ? "bobbin_flutter" : "bobbin_flutter_2" }
        let sinceThrow = Double(f - throwF) / fps
        if sinceThrow >= 0 && sinceThrow < 0.25 { return sinceThrow < 0.125 ? "rider_throw_2" : "rider_throw_3" }
        if p.hb.ph == 1 { return "rider_dash_\(1 + min(2, p.hb.age / max(1, seconds("dashFrameS"))))" }
        if p.pounce != 0 { return "rider_dash_3" }
        let walking = abs(p.vx) >= 1e-6
        if p.carry >= 0 { return walking ? (Int(p.phase / 2) % 2 != 0 ? "button_carry_4" : "button_carry_3") : "button_carry_1" }
        if !p.grounded { return p.vy > 0 ? "rider_jump_2" : "rider_jump_3" }
        if f - landF >= 0 && f - landF < Int(0.2 * fps) { return "rider_jump_1" }
        if game.purr.dashLeft > 0 { return "rider_dash_3" }
        if p.skid { return "rider_skid" }
        if !walking {
            let still = f - moveF - max(1, seconds("idleEaseS"))
            if still < 0 { return runPose }
            let idle = ["rider_idle_1", "rider_idle_4", "rider_idle_1", "rider_idle_4", "rider_idle_1", "rider_idle_4", "rider_idle_1", "rider_idle_3"]
            if settings.reduceShake { return idle[0] }
            let s = Double(min(still, f)) / fps
            let after = t.d("render.anim.fidgetAfterS"), every = t.d("render.anim.fidgetEveryS"), each = t.d("render.anim.fidgetFrameS")
            let fid = (s - after).truncatingRemainder(dividingBy: every)
            if fid >= 0 && fid < 4 * each { return "rider_fidget_\(1 + Int(fid / each))" }
            return idle[Int(s / t.d("render.anim.idleFrameS")) % idle.count]
        }
        return "rider_run_\(Int(p.phase) % 4 + 1)"
    }

    func drawPlayer() {
        let g = game, p = g.p, body = g.k.bodyH
        if p.grounded && abs(p.vx) >= 1e-6 { moveF = g.frame; runPose = "rider_run_\(Int(p.phase) % 4 + 1)" }
        if !p.grounded { airWas = true } else if airWas { airWas = false; landF = g.frame }
        // The sneeze carries the pair off; soft sugar sinks the feet.
        let x = p.x + g.sneezeU * t.d("combat.sack.sneeze.carryKL")
        let y = p.y - g.sink * g.k.pt + sin(g.sneezeU * .pi) * 1.2
        let flip = p.facing < 0
        let name = pose()
        var squash = 1.0
        if !settings.reduceShake && p.grounded {
            let since = Double(g.frame - landF) / g.k.fps / t.d("render.anim.squashLandS")
            if since >= 0 && since < 1 { squash = 1 + (t.d("render.anim.squashLandY") - 1) * (1 - since) * (1 - since) }
        }
        if p.leader == .bobbin && name.hasPrefix("rider_") {
            // Who leads is a warm halo behind Bobbin's head.
            place("lead", assets.disc("lead", fill: Ink.rgb(0xffecbe, 0.55), ink: 0), world,
                  x: x - p.facing * 0.2, y: y + body * 0.85, w: 0.9, h: 0.9, z: 19)
        }
        if name.hasPrefix("bobbin_flutter") {
            figure("partner", "button_hang", cx: x + 0.08, feet: y, height: body, z: 19.5, flip: flip)
            figure("pair", name, cx: x - p.facing * 0.32, feet: y + t.d("render.anim.flutterLiftKL"), height: 1, z: 20, flip: flip)
        } else if name.hasPrefix("button_carry") {
            figure("partner", "bobbin_stand", cx: x - p.facing * 0.32, feet: y, height: 1, z: 19.5, flip: flip)
            figure("pair", name, cx: x + p.facing * 0.08, feet: y, height: body, z: 20, flip: flip)
        } else {
            figure("pair", name, cx: x, feet: y, height: body, z: 20, flip: flip)
        }
        if let n = pool["pair"], squash != 1 {
            let tall = abs(n.size.height)
            n.position.y -= tall * CGFloat(1 - squash) / 2
            n.yScale = CGFloat(squash)
            n.xScale *= CGFloat(2 - squash)
        }
        for b in 0..<g.bells {
            let bx = x - p.facing * 0.32 + (Double(b) - Double(g.bells - 1) / 2) * 0.17
            place("bell\(b)", assets.disc("bell", fill: Ink.rgb(0xd7dde6), ink: 0.2), world, x: bx, y: y + body * 0.74 * squash, w: 0.15, h: 0.15, z: 21)
        }
        // The Pepper Mill: tossed by the shaker, then held in Bobbin's paws.
        let mill = assets.art("mill")
        let paws = (x: x + p.facing * 0.4, y: y + body * 0.62)
        if let w = g.wake, let shaker = g.byId("shaker") {
            let u = 1 - Double(w.left) / Double(w.total), e = u * u * (3 - 2 * u)
            let sx = (shaker.x0 + shaker.x1) / 2, sy = shaker.y1
            place("mill", mill.texture, world, x: sx + (paws.x - sx) * e, y: sy + (paws.y - sy) * e + 1.7 * sin(.pi * u),
                  w: 1.4, h: 1.4, z: 22, rotation: settings.reduceShake ? 0 : -u * 4 * .pi)
        } else if g.gunAmmo != nil && p.carry < 0 {
            let recoil = g.frame - p.recoilF, frames = Int(t.d("fx.recoil.frames"))
            let kick = !settings.reduceShake && recoil >= 0 && recoil < frames ? (1 - Double(recoil) / Double(frames)) * t.d("fx.recoil.distKL") : 0
            baked("gun", g.gunId == "crossbow" ? heldCrossbow() : "heldgun", dx: paws.x - p.facing * kick, dy: paws.y, z: 22, flip: flip)
        }
    }
}
