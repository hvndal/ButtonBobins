import SpriteKit
import UIKit

/// Cogs, ribbons and the Purr meter, sound captions, hints and the name of a boss, outside the film filter. Inked pictures
/// straight on the scene, no boxes. Health is the bells on Bobbin's scarf.
extension GameScene {

    func drawHud() {
        let g = game, w = size.width, h = size.height
        if let c = g.card, c.kind == .opening || c.kind == .title || c.kind == .freed { return }
        let s = hudScale, left = max(safe.left, 8) + 8, top = h - safe.top - 8
        icon("cog", "ui_cog", x: left + 15 * s, y: top - 17 * s, height: 29 * s, z: 101)
        lettering("cogs", "\(g.cogs) / \(g.cogTotal)", x: left + 34 * s, y: top - 17 * s, size: 19 * s, color: Ink.cream, edge: Ink.color, z: 102, align: .left)
        for r in 0..<3 {
            icon("rib\(r)", r < g.ribbons ? "ui_ribbon" : "ui_ribbon_dim", x: left + (15 + Double(r) * 27) * s, y: top - 49 * s, height: 25 * s, z: 101)
        }
        drawPurr(x: left + 143 * s, y: top - 33 * s, side: 66 * s)
        clearCorner(right: left + 180 * s, bottom: top - 72 * s)
        if framesShown % 30 == 0 { speakHud() }
        let barH = drawBossBar(top: top)

        let plate = min(s * BBFont.textScale, w * 0.62 / 440)
        if g.frame < captionUntil && !caption.isEmpty {
            strip("cap", "ui_strip_caption", L(caption), x: w / 2, y: h - safe.top - 8 - barH - 24 * plate, scale: plate, font: 17)
        }
        drawBossName()
        if g.frame < hintUntil && !hint.isEmpty && g.card == nil {
            strip("hint", "ui_strip_hint", L(hint), x: w / 2, y: h * 0.71, scale: plate, font: 17)
        }
    }

    /// The pair shows through the corner when a jump takes it behind the cogs and the purr face.
    private func clearCorner(right: CGFloat, bottom: CGFloat) {
        let x = CGFloat(game.p.x - game.camX) * sc, head = CGFloat(game.p.y + game.k.bodyH * 1.25 - game.camBottom) * sc
        let want = x < right && head > bottom ? 0.3 : 1
        hudState.clear += (want - hudState.clear) * (framesShown < 2 ? 1 : 0.15)
        let a = CGFloat(hudState.clear)
        for key in ["cog", "rib0", "rib1", "rib2", "purr"] { pool[key]?.alpha = a }
        for key in ["cogs", "cogs.edge"] { labels[key]?.alpha = a }
    }

    /// A boss's hit points: one place for every boss, at the top beside the pause button. Gives the height it takes.
    private func drawBossBar(top: CGFloat) -> CGFloat {
        let g = game
        guard g.card == nil, let e = g.fightBoss, e.maxHp > 0, e.x0 < g.camX + g.viewW + 1, e.x1 > g.camX - 1 else { return 0 }
        let s = hudScale, w = min(size.width * 0.34, 330 * s), h = w * 60 / 640, x = controls.topRight.x - 10 * s - w / 2, y = top - h / 2 - 2 * s
        bar("bossbar", "ui_hp_big", hud, x: x, y: y, w: w, h: h, share: e.hp / e.maxHp, z: 101)
        if e.k == .crackle {                              // a slice of toast where each of his phases ends
            for (i, at) in ["phase2Frac", "phase3Frac"].enumerated() where e.hp > e.maxHp * t.d("combat.crackle." + at) {
                let at = Double(x) + barRoom(w, h) * (t.d("combat.crackle." + at) - 0.5)
                place("bossmark\(i)", assets.art("bar_mark").texture, hud, x: at, y: y, w: h * 1.05, h: h * 1.1, z: 103)
            }
        }
        speak("bossbar.0", "\(L(g.level.bossKey)), " + String(format: L("a11y.of"), Int(max(0, e.hp).rounded(.up)), Int(e.maxHp)))
        return h + 6 * s
    }

    /// The room inside a bar's frame.
    func barRoom(_ w: Double, _ h: Double) -> Double { w - h * 0.5 }

    /// A bar: the inked frame, and the painted fill in three pieces, so that its ends keep their shape at any length.
    func bar(_ key: String, _ frame: String, _ parent: SKNode, x: Double, y: Double, w: Double, h: Double, share: Double, z: CGFloat) {
        place(key + ".0", assets.art(frame).texture, parent, x: x, y: y, w: w, h: h, z: z)
        let room = barRoom(w, h), tall = h * 0.62, cap = tall / 2, long = room * min(1, max(0, share))
        if long <= 0 { return }
        let end = min(cap, long / 2), left = x - room / 2
        place(key + ".l", assets.art("ui_hp_fill_l").texture, parent, x: left + end / 2, y: y, w: end, h: tall, z: z + 1)
        place(key + ".r", assets.art("ui_hp_fill_r").texture, parent, x: left + long - end / 2, y: y, w: end, h: tall, z: z + 1)
        if long > 2 * end { place(key + ".m", assets.art("ui_hp_fill").texture, parent, x: left + long / 2, y: y, w: long - 2 * end + h * 0.01, h: tall, z: z + 1) }
    }

    /// A plate of the title's brass and black with words on it. The plates are drawn at two pixels a point.
    func strip(_ key: String, _ art: String, _ text: String, x: CGFloat, y: CGFloat, scale: CGFloat, font: CGFloat, z: CGFloat = 103, parent: SKNode? = nil) {
        let a = assets.art(art), w = a.w / 2 * scale, h = a.h / 2 * scale
        place(key + "bg", a.texture, hud, x: x, y: y, w: w, h: h, z: z)
        lettering(key, text, x: x, y: y, size: font * scale, color: Ink.cream, z: z + 1, maxWidth: w - 44 * scale, maxHeight: h - 10 * scale)
    }

    private func speakHud() {
        let g = game
        speak("cog", "\(L("hud.cogs")), " + String(format: L("a11y.of"), g.cogs, g.cogTotal))
        speak("rib0", "\(L("results.ribbons")), " + String(format: L("results.ribbons_count"), g.ribbons))
        speak("purr", "\(L("hud.purr_meter")), " + String(format: L("a11y.of"), min(g.purr.banked, g.k.pips), g.k.pips))
    }

    /// Gives a HUD picture words for VoiceOver.
    func speak(_ key: String, _ words: String) {
        guard let n = pool[key], n.accessibilityLabel != words else { return }
        n.isAccessibilityElement = true
        n.accessibilityLabel = words
        n.accessibilityTraits = .staticText
    }

    /// The cat's face in its ring of five paws. It hops when a paw lights, and purrs when all five are lit.
    private func drawPurr(x: CGFloat, y: CGFloat, side: CGFloat) {
        let g = game, banked = min(g.purr.banked, 5)
        if g.purr.banked > hudState.purr { hudState.purrF = g.frame }
        hudState.purr = g.purr.banked
        let full = g.purr.banked >= g.k.pips, dashing = g.purr.dashLeft > 0
        var grow = 1.0
        if !settings.reduceFlashing && !settings.reduceShake {
            let age = Double(g.frame - hudState.purrF) / g.k.fps
            if age >= 0 && age < 0.3 { grow += 0.22 * sin(age / 0.3 * .pi) }
            else if full || dashing { grow += 0.045 * sin(g.simT * 2 * .pi * 1.6) }
        }
        place("purr", assets.art(full || dashing ? "ui_purr_full" : "ui_purr_\(banked)").texture, hud, x: x, y: y, w: side * grow, h: side * grow, z: 102)
    }

    /// The boss's name in a burst as his fight begins (the level sets the flag "bossOn").
    private func drawBossName() {
        let g = game, on = g.flag("bossOn")
        if on && !hudState.bossOn && warpLeft == 0 && !debug.stay { hudState.bossF = g.frame }
        hudState.bossOn = on
        let age = Double(g.frame - hudState.bossF) / g.k.fps, hold = t.d("ui.bossNameS")
        guard age >= 0, age < hold, g.card == nil, !g.level.bossKey.isEmpty else { return }
        starburst("boss", L(g.level.bossKey), x: size.width / 2, y: size.height * 0.72, width: min(size.width * 0.44, 380 * hudScale), age: age, z: 105)
    }

    /// Words on the yellow burst, which pops in. Its safe middle is 330 x 104 of its 720 x 280.
    func starburst(_ key: String, _ text: String, x: CGFloat, y: CGFloat, width: CGFloat, age: Double, z: CGFloat) {
        var k = 1.0
        if !settings.reduceFlashing && !settings.reduceShake && age < 0.24 {
            let u = age / 0.24 - 1
            k = max(0.05, 1 + 2.7 * u * u * u + 1.7 * u * u)          // out, a little too far, and back
        }
        let a = assets.art("ui_burst")
        place(key + "bg", a.texture, hud, x: x, y: y, w: width * k, h: width * a.h / a.w * k, z: z)
        if k > 0.9 {
            lettering(key, text, .display, x: x, y: y, size: width * 0.1, color: Ink.color, z: z + 1, maxWidth: width * 0.47, maxHeight: width * 0.155)
        }
    }

    /// Settings changed on the pause screen, used from now on. What the simulation reads waits for a restart.
    func apply(_ new: SaveModel.Settings) {
        let refilm = settings.film != new.film || settings.reduceFlashing != new.reduceFlashing || settings.reduceShake != new.reduceShake
        settings = new
        game.take(reduceShake: new.reduceShake, reduceFlashing: new.reduceFlashing, touchPounce: new.touchPounce, autoBreakaway: new.autoBreakaway)
        controls.layout(size: size, safe: safe, leftHanded: new.leftHanded)
        if refilm { film = nil; shader = nil; layoutFilm() }
    }
}
