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

    // MARK: - aiming

    /// The pair's frame with Bobbin's paws out: "aim_<pose>_<aim>". The legs are those of the pose, so they keep running.
    struct Aimed { var frame = "", aim = "fwd", side = 1.0, recent = false }

    /// How the pair aims in this pose, or nil when it does not: hurt, dashing, carrying, throwing, fluttering.
    func aimed(_ name: String) -> Aimed? {
        let p = game.p, since = Double(game.frame - p.recoilF) / game.k.fps
        let gun = game.gunAmmo != nil && game.wake == nil
        let recent = since >= 0 && since < t.d(gun ? "render.hero.aimHoldS" : "render.hero.flickHoldS")
        guard (gun || recent) && p.carry < 0 && name.hasPrefix("rider_") else { return nil }
        var pose = String(name.dropFirst(6))
        if pose.hasPrefix("fidget") || pose == "idle_3" { pose = "idle_1" }
        var a = Aimed(side: p.facing, recent: recent)
        if recent {
            let deg = p.aimRel * 180 / .pi
            if deg > 72.5 { a.aim = "up" }
            else if deg > 27.5 { a.aim = "upfwd" }
            else if p.grounded || deg > -22.5 { a.aim = "fwd" }
            else { a.aim = deg > -70 ? "downfwd" : "down" }
            // A pair standing still turns to what the aim assist found behind it.
            if abs(p.vx) < 1e-6 { a.side = p.aimSide }
        }
        // Falling, Bobbin leans so far over Button that only the level aim clears both faces: the others use the rise.
        if pose == "jump_3" && a.aim != "fwd" { pose = "jump_2" }
        a.frame = "aim_\(pose)_\(a.aim)"
        return assets.has(a.frame) ? a : nil
    }

    /// The gun's drawn elevation, radians: the true angle as far as the arms allow.
    private func gunAngle(_ a: Aimed) -> Double {
        let turn = "render.hero.gunTurnDeg."
        let deg = game.p.aimRel * 180 / .pi
        let drawn: Double
        switch a.aim {
        case "up": drawn = 90
        case "upfwd": drawn = min(t.d(turn + "diagonalUp"), max(t.d(turn + "diagonalDown"), deg))
        case "downfwd": drawn = -62
        case "down": drawn = -90
        default: drawn = a.recent ? min(t.d(turn + "levelUp"), max(t.d(turn + "levelDown"), deg)) : 0
        }
        return drawn * .pi / 180
    }

    /// The gun between the paws and their fingers, and where its muzzle is. Without a gun the paws are the muzzle.
    private func drawAim(_ a: Aimed, x: Double, y: Double, squash: Double) {
        let g = game, p = g.p, frame = assets.art(a.frame)
        let gx = x + a.side * frame.gx * (2 - squash), gy = y + frame.gy * squash
        let up = gunAngle(a), dx = a.side * cos(up), dy = sin(up)
        var reach = 0.1
        if g.gunAmmo != nil && g.wake == nil {
            if marks["volleyAt"] != p.recoilF { marks["volleyAt"] = p.recoilF; marks["volley", default: 0] += 1 }
            let recoil = g.frame - p.recoilF, frames = Int(t.d("fx.recoil.frames"))
            let kick = !settings.reduceShake && recoil >= 0 && recoil < frames ? (1 - Double(recoil) / Double(frames)) * t.d("fx.recoil.distKL") : 0
            // The crank goes round with the volleys.
            let bow = g.gunId == "crossbow"
            let name = bow ? heldCrossbow() : "mill_lv\(g.gunLevel)_\((marks["volley"] ?? 0) % 2 == 0 ? "a" : "b")"
            var pop = 1.0
            let age = Double(g.frame - (marks["gunLevel"] ?? -999_999)) / g.k.fps / t.d("render.hero.levelUpS")
            if !bow && age >= 0 && age < 1 {
                if !settings.reduceShake { pop += t.d("render.hero.levelUpPop") * (1 - age) }
                let n = settings.reduceFlashing ? 4 : 1 + Int(age * 4)
                placed("levelup", "fx_collect_\(n)", x: gx + dx * 0.2, y: gy + dy * 0.2, z: 26, scale: 1.5, alpha: CGFloat(min(1, 2 * (1 - age))))
            }
            placed("gun", name, x: gx - dx * kick, y: gy - dy * kick, z: 20.4, rotation: a.side * up, flip: a.side < 0, scale: pop)
            placed("paws", "aim_paws_" + a.aim, x: gx - dx * kick, y: gy - dy * kick, z: 20.6, flip: a.side < 0)
            reach = bow ? assets.art(name).x1 : assets.art(name).gx * pop
        }
        spots["muzzle"] = CGPoint(x: gx + dx * reach, y: gy + dy * reach)
    }

    // MARK: - the pair

    /// Lamplight: bright in the middle, gone at the edge.
    private var glow: SKTexture {
        assets.painted("glow", size: CGSize(width: 96, height: 96)) { c, size in
            let warm = Ink.rgb(0xffdc96)
            let shades = [0.6, 0.34, 0.1, 0].map { warm.withAlphaComponent($0).cgColor } as CFArray
            guard let fade = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: shades, locations: [0, 0.35, 0.7, 1]) else { return }
            let middle = CGPoint(x: size.width / 2, y: size.height / 2)
            c.drawRadialGradient(fade, startCenter: middle, startRadius: 0, endCenter: middle, endRadius: size.width / 2, options: [])
        }
    }

    func drawPlayer() {
        let g = game, p = g.p, body = g.k.bodyH
        if p.grounded && abs(p.vx) >= 1e-6 { moveF = g.frame; runPose = "rider_run_\(Int(p.phase) % 4 + 1)" }
        if !p.grounded { airWas = true } else if airWas { airWas = false; landF = g.frame }
        // The sneeze carries the pair off; soft sugar sinks the feet.
        let x = p.x + g.sneezeU * t.d("combat.sack.sneeze.carryKL")
        let y = p.y - g.sink * g.k.pt + sin(g.sneezeU * .pi) * 1.2
        let plain = pose(), aim = aimed(plain)
        let name = aim?.frame ?? plain, side = aim?.side ?? p.facing
        let flip = side < 0
        var squash = 1.0
        if !settings.reduceShake && p.grounded {
            let since = Double(g.frame - landF) / g.k.fps / t.d("render.anim.squashLandS")
            if since >= 0 && since < 1 { squash = 1 + (t.d("render.anim.squashLandY") - 1) * (1 - since) * (1 - since) }
        }
        if p.leader == .bobbin && plain.hasPrefix("rider_") {
            // Who leads is a warm glow behind Bobbin's head.
            place("lead", glow, world, x: x - side * 0.2, y: y + body * 0.85, w: 1.5, h: 1.5, z: 19)
        }
        let moved = drawMoves(x: x, y: y, body: body)
        if moved {
            // MovesLayer has drawn them
        } else if name.hasPrefix("bobbin_flutter") {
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
        // On a wall or a rope Bobbin hangs further back: the bells go with him, off Button's face.
        let hung = moved && g.toss == nil && !g.solo && g.away == nil
        let bellX = x - (moved ? p.facing : side) * (hung ? 0.75 : 0.32)
        for b in 0..<g.bells {
            let bx = bellX + (Double(b) - Double(g.bells - 1) / 2) * 0.15
            placed("bell\(b)", "hero_bell", x: bx, y: y + body * 0.74 * squash, z: 21)
        }
        if g.purr.dashLeft > 0 {
            let n = settings.reduceShake ? 2 : 1 + Int(g.simT * t.d("render.hero.twosHz")) % 4
            placed("dash", "fx_dash_\(n)", x: x - side * 0.55, y: y + body * 0.45, z: 19.8, flip: flip)
        }
        // The Pepper Mill: tossed by the shaker, then held in Bobbin's paws.
        spots["muzzle"] = nil
        if let w = g.wake, let shaker = g.byId("shaker") {
            let u = 1 - Double(w.left) / Double(w.total), e = u * u * (3 - 2 * u)
            let to = assets.art("aim_idle_1_fwd")
            let tx = x + side * to.gx, ty = y + to.gy, sx = (shaker.x0 + shaker.x1) / 2, sy = shaker.y1
            placed("gun", "mill_lv\(g.gunLevel)_a", x: sx + (tx - sx) * e, y: sy + (ty - sy) * e + 1.7 * sin(.pi * u), z: 22,
                   rotation: settings.reduceShake ? 0 : -side * u * 4 * .pi, flip: flip, scale: 1 + 0.4 * (1 - u))
        } else if let aim, !moved {
            drawAim(aim, x: x, y: y, squash: squash)
        }
    }
}
