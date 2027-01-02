// SKETCH against ButtonBobbin/Game on origin/claude/festive-noether-kynuml. Type-checked against stubs only, never run.
//
// Where things go
//   staging/{button,bobbin,gun,blink}, art.json, rig.json  ->  ButtonBobbin/Resources/Shared/packs/kittens4/
//   this file                                              ->  ButtonBobbin/Game/Scene/HeroRig.swift
//   staging/fx/muzzle4_*.png come with the same pack (art.json lists them).
// Edits in existing files
//   Core/Combat.swift    `struct Aim`, `aimDir()`, `aimNow()` and `autoAimed(_:)`: drop `private`. They only read state, so the sim and the
//                        recorded routes do not change.
//   GameScene.swift      one stored property: `var hero = HeroRigState()`
//   HeroLayer.swift      in drawPlayer(), in place of the figure("pair", ...) branches: `let rigged = drawRig(x: x, y: y, squash: squash)`; when it is
//                        false run the old branches. Skip the yScale squash on "pair" and the held-gun block when rigged; bells and the tossed mill stay.
//   EffectsLayer.swift   `if !drawRigFlash() { ...the old muzzle block... }`, and ease new shots from the barrel (see shotOffset).
//   Assets.swift         `func json(_ name: String) -> JSONValue?` that looks through `folders` from the last to the first.
// The rig covers run, idle, rise, fall, land, skid and flutter. Hurt, wall lock, dash, pounce, purr dash, carry and the idle fidget keep the baked frames.
// The run uses rig.cycle indexed by Int(p.phase) % 4, so phase 0 is now the gather drawing. blink/ is optional: without it nothing is drawn.

import SpriteKit

struct HeroRigState {
    var rig: JSONValue?
    var button = "", drawingF = 0, lag = 0.0, ease = (x: 0.0, y: 0.0)
    var barrel = (side: 1.0, deg: 0.0)
    var muzzle: (x: Double, y: Double)?
    var fireF = -999, volley = 0
}

extension GameScene {

    /// Button's drawing, or nil where the pair is still one baked frame.
    private func rigButton() -> String? {
        let p = game.p, f = game.frame, fps = game.k.fps
        if f - hurtF >= 0 && f - hurtF < Int(t.d("render.anim.hurtPoseS") * fps) { return nil }
        if p.hb.ph == 1 || p.pounce != 0 || p.carry >= 0 || game.purr.dashLeft > 0 { return nil }
        if !p.grounded { return p.lockUntil > f ? nil : (p.vy > 0 ? "rise" : "fall") }
        if f - landF >= 0 && f - landF < Int(0.2 * fps) { return "land" }
        if p.skid { return "skid" }
        let ran = f - moveF                                          // drawPlayer() sets moveF on every running frame
        if abs(p.vx) < 1e-6 && ran < Int(t.d("render.anim.idleEaseS") * fps) && hero.button.hasPrefix("run_") { return hero.button }
        if abs(p.vx) >= 1e-6 {
            let cycle = hero.rig?["rig.cycle"].list ?? []
            return cycle.isEmpty ? nil : cycle[Int(p.phase) % cycle.count].str
        }
        if settings.reduceShake { return "idle_1" }
        if game.gunAmmo == nil {                                     // bored with empty paws: the baked fidget, as in pose()
            let s = Double(ran) / fps - t.d("render.anim.idleEaseS")
            let fid = (s - t.d("render.anim.fidgetAfterS")).truncatingRemainder(dividingBy: max(0.1, t.d("render.anim.fidgetEveryS")))
            if fid >= 0 && fid < 4 * t.d("render.anim.fidgetFrameS") { return nil }
        }
        return Int(game.simT / t.d("render.anim.idleFrameS")) % 2 == 0 ? "idle_1" : "idle_2"
    }

    private func pair(_ v: JSONValue) -> (x: Double, y: Double) {
        let l = v.list
        return l.count > 1 ? (l[0].num ?? 0, l[1].num ?? 0) : (0, 0)
    }

    /// A frame of the rig on its anchor, turned about that anchor. figure() turns about the sprite's middle, so the middle is moved.
    private func rigFigure(_ key: String, _ name: String, x: Double, y: Double, z: CGFloat, flip: Bool, deg: Double = 0, sx: Double = 1, sy: Double = 1) {
        let a = assets.art(name)
        guard a.ref > 0 else { return }
        let s = game.k.bodyH / a.ref, d: Double = flip ? -1 : 1, r = d * deg * .pi / 180
        let mx = d * (a.w / 2 - a.ax) * s * sx, my = (a.ay + a.h / 2) * s * sy
        place(key, a.texture, world, x: x + mx * cos(r) - my * sin(r), y: y + mx * sin(r) + my * cos(r),
              w: a.w * s * sx, h: a.h * s * sy, z: z, flip: flip, rotation: r)
    }

    /// Draws Button, Bobbin and the gun. Returns false when this moment still uses a baked pair frame.
    func drawRig(x: Double, y: Double, squash: Double) -> Bool {
        if hero.rig == nil { hero.rig = assets.json("rig") }
        guard let root = hero.rig else { return false }
        let R = root["rig"], p = game.p, f = game.frame, fps = game.k.fps, still = settings.reduceShake
        let hurt = f - hurtF >= 0 && f - hurtF < Int(t.d("render.anim.hurtPoseS") * fps)
        let fluttering = p.flut != 0 && !hurt && p.lockUntil <= f
        guard fluttering || rigButton() != nil else { hero.muzzle = nil; return false }

        // Who aims where. Bobbin shows an aim while he holds a gun and for a moment after a bare flick; else he sits and holds on.
        let armed = game.gunAmmo != nil, a = game.aimNow()
        if p.recoilF != hero.fireF { hero.fireF = p.recoilF; hero.volley += 1 }
        let since = Double(f - p.recoilF) / fps
        let aiming = armed || fluttering || (since >= 0 && since < t.d("render.anim.rigAimHoldS"))
        let firing = since >= 0 && since < t.d("render.anim.rigFireS")
        var deg = a.rel * 180 / .pi
        if p.grounded { deg = max(deg, -22) }                       // the down poses are for the air
        var aim = "fwd"
        for name in ["down", "downfwd", "fwd", "upfwd", "up"] {
            let s = pair(R["autoAim.sectorsDeg." + name])
            if deg >= s.x && deg <= s.y { aim = name; break }
        }
        let side: Double = aiming ? (a.s < 0 ? -1 : 1) : p.facing   // world side Bobbin looks to
        let back = side != p.facing, flip = side < 0
        let off = abs(deg - R.d("anglesDeg." + aim))
        let autoLift = aiming ? min(R.d("autoAim.liftMax"), off * R.d("autoAim.liftPerDeg." + aim)) : 0
        let frames = t.d("fx.recoil.frames"), u = Double(f - p.recoilF)
        let kick = !still && u >= 0 && u < frames ? 1 - u / frames : 0

        let rad = deg * .pi / 180, push = aiming ? kick * R.d("kick.bobbinKL") : 0
        // Only the two down aims have a shooting face. The others keep their open eyes: kick and flash carry the shot.
        let shout = firing && R["firePoses"].list.contains { $0.str == aim }

        var bx = x, by = y, turn = 0.0, tall = 1.0, pose = "seat_1"
        if fluttering {
            let q = R["flutter.poses." + aim], beat = R["flutter.beat"].list
            let b = still || beat.isEmpty ? JSONValue.null : beat[Int(game.simT / t.d("render.anim.flutterFrameS")) % beat.count]
            let at = pair(q[back ? "back" : "at"])
            bx += p.facing * at.x; by += at.y + autoLift + (b["dy"].num ?? 0)
            turn = (q["rot"].num ?? 0) + (b["rot"].num ?? 0); tall = b["sy"].num ?? 1
            pose = q["pose"].str ?? "flutter_aim_fwd"
            let hang = R["flutter.partner"]
            rigFigure("partner", hang["art"].str ?? "button_hang", x: x + p.facing * (hang["dx"].num ?? 0), y: y, z: 20, flip: p.facing < 0)
            hero.button = ""
        } else if let name = rigButton() {
            let B = R["button." + name]
            let key = !aiming ? "seat" : (!back ? aim : (aim.hasPrefix("down") ? "back_" + aim : "back"))
            func seat(_ n: String) -> (x: Double, y: Double)? {
                let m = R["nudge." + n + "." + key]
                guard !m.list.isEmpty else { return nil }            // the down aims exist for rise and fall only
                let s = pair(R["button." + n + ".saddle"])
                return (s.x + pair(m).x, s.y + pair(m).y)
            }
            guard let s = seat(name) else { return false }
            if name != hero.button {
                hero.lag = 0; hero.ease = (0, 0)
                if !still, !hero.button.isEmpty, let old = seat(hero.button) {
                    let air = ["rise", "fall"]
                    if air.contains(name) && air.contains(hero.button) { hero.ease = (old.x - s.x, old.y - s.y) }   // the top of a jump: glide, no hop
                    else { hero.lag = max(R.d("lag.min"), min(R.d("lag.max"), (old.y - s.y) * R.d("lag.frac"))) }
                }
                hero.button = name; hero.drawingF = f
            } else if f - hero.drawingF >= Int(fps / 12) { hero.lag = 0 }
            let e = max(0, 1 - Double(f - hero.drawingF) / fps / max(0.001, R.d("airEaseS")))
            let lean = (aim == "down" && aiming ? R.d("tiltDown") : (B["tilt"].num ?? 0)) * (back ? -1 : 1)
            turn = lean
            if aiming { pose = (shout ? "fire_" : "aim_") + aim }
            else if Int(game.simT / 0.7) % 4 == 3 { pose = "seat_2" }
            let shift = pair(R["bobbin." + pose + ".shift"])
            bx += p.facing * (s.x + hero.ease.x * e) * (2 - squash) + side * shift.x
            by += (s.y + shift.y + hero.lag + hero.ease.y * e + autoLift) * squash
            rigFigure("partner", B["art"].str ?? "", x: x, y: y, z: 20, flip: p.facing < 0, sx: 2 - squash, sy: squash)
            let blink = game.simT.truncatingRemainder(dividingBy: t.d("render.anim.rigBlinkEveryS"))
            if blink < t.d("render.anim.rigBlinkS"), let lid = B["blink"].str {
                rigFigure("lid", lid, x: x, y: y, z: 20.1, flip: p.facing < 0, sx: 2 - squash, sy: squash)
            }
            if blink > 1.1 && blink < 1.1 + t.d("render.anim.rigBlinkS"), let lid = R["bobbin." + pose + ".blink"].str {   // not in step with Button
                rigFigure("lidB", lid, x: bx, y: by, z: 19.6, flip: flip, deg: turn)
            }
        }

        bx -= side * cos(rad) * push; by -= sin(rad) * push
        // Behind Button's head for every aim that passes it, in front only when he shoots straight down past Button's side.
        let front = !fluttering && R["layer." + (back ? "back." : "side.") + aim].str == "front"
        let P = R["bobbin." + pose]
        rigFigure("pair", P["body"].str ?? "", x: bx, y: by, z: 19.5, flip: flip, deg: turn, sy: tall)
        hero.muzzle = nil
        guard aiming, let arms = P["arms"].str else { return true }
        let g = pair(P["grip"]), r = turn * .pi / 180
        let gx = g.x * cos(r) - g.y * tall * sin(r), gy = g.x * sin(r) + g.y * tall * cos(r)
        let slide = (R["gun.mill.gripShift." + aim].num ?? 0) - kick * R.d("kick.gunKL")
        let hx = bx + side * (gx + cos(rad) * slide), hy = by + gy + sin(rad) * slide
        var reach = 0.1                                              // bare paws: the flick leaves from the fists
        if armed {
            let drawings = R["gun.mill.frames"].list
            if !drawings.isEmpty, let mill = drawings[hero.volley % drawings.count].str {
                rigFigure("gun", mill, x: hx, y: hy, z: front ? 22 : 19.7, flip: flip, deg: deg)
            }
            reach = pair(R["gun.mill.muzzle"]).x
        }
        rigFigure("arms", arms, x: bx, y: by, z: front ? 22.1 : 19.8, flip: flip, deg: turn, sy: tall)
        hero.barrel = (side, deg)
        hero.muzzle = (hx + side * cos(rad) * reach, hy + sin(rad) * reach)
        return true
    }

    /// The muzzle flash on the drawn barrel, turned to the aim. Returns false when the pair is a baked frame: then draw the old one.
    /// The art points right, so flip it when Bobbin looks left. rig.flash.tailKL is how far its ring overlaps the barrel.
    func drawRigFlash() -> Bool {
        guard let m = hero.muzzle, let F = hero.rig?["rig.flash"] else { return false }
        let age = game.frame - game.p.muzzleF, frames = max(2, Int(t.d("fx.muzzle.frames"))), names = F["frames"].list
        guard age >= 0, age < frames, names.count > 1 else { return true }
        let early = age < (frames + 1) / 2
        let a = assets.art(names[early ? 0 : 1].str ?? ""), w = F.d("widthKL") * (early ? 1 : 0.6)
        guard a.w > 0 else { return false }
        let r = hero.barrel.deg * .pi / 180, out = w / 2 - F.d("tailKL"), side = hero.barrel.side
        place("muzzle", a.texture, world, x: m.x + side * cos(r) * out, y: m.y + sin(r) * out, w: w, h: w * a.h / a.w, z: 24, flip: side < 0, rotation: side * r)
        return true
    }

    /// Shots start lower than the drawn barrel. Keep the sim and only draw the shot on a line from the barrel to its true path:
    /// add this to s.x and s.y for the first `over` frames of its life.
    func shotOffset(age: Int, over: Int = 8) -> (x: Double, y: Double) {
        guard let m = hero.muzzle, age >= 0, age < over else { return (0, 0) }
        let k = 1 - Double(age) / Double(over)
        return ((m.x - game.p.muzzleX) * k, (m.y - game.p.muzzleY) * k)
    }
}

// New tuning keys, all render.anim: rigAimHoldS 0.35, rigFireS 0.125 (down aims only), rigBlinkEveryS 3.4, rigBlinkS 0.12.
// fx.muzzle.frames is 5 (0.04 s, two or three drawn pictures). The proof shows the flash for 10 (0.085 s), which reads better.
// Reduce shake: no lag, no glide, no kick, no flap beat, one idle drawing.
