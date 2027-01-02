import SpriteKit
import UIKit

/// Cogs, ribbons and the Purr meter, sound captions, hints and the name of a boss, outside the film filter. Inked pictures
/// straight on the scene, each on a soft shadow, no boxes. Health is the bells on Bobbin's scarf.
extension GameScene {

    func drawHud() {
        let g = game, w = size.width, h = size.height
        if let c = g.card, c.kind == .opening || c.kind == .title || c.kind == .freed { return }
        let s = hudScale, left = max(safe.left, 8) + 8, top = h - safe.top - 8
        let pad = assets.art("ui_pad").texture
        place("pad", pad, hud, x: left + 84 * s, y: top - 33 * s, w: 270 * s, h: 118 * s, z: 99, alpha: 0.85)

        icon("cog", "ui_cog", x: left + 15 * s, y: top - 17 * s, height: 29 * s, z: 101)
        lettering("cogs", "\(g.cogs) / \(g.cogTotal)", x: left + 34 * s, y: top - 17 * s, size: 19 * s, color: Ink.cream, edge: Ink.color, z: 102, align: .left)
        for r in 0..<3 {
            icon("rib\(r)", r < g.ribbons ? "ui_ribbon" : "ui_ribbon_dim", x: left + (15 + Double(r) * 27) * s, y: top - 49 * s, height: 25 * s, z: 101)
        }
        drawPurr(x: left + 143 * s, y: top - 33 * s, side: 66 * s)
        if framesShown % 30 == 0 { speakHud() }

        let plate = min(s * BBFont.textScale, w * 0.62 / 440)
        if g.frame < captionUntil && !caption.isEmpty {
            strip("cap", "ui_strip_caption", L(caption), x: w / 2, y: h - safe.top - 8 - 24 * plate, scale: plate, font: 17)
        }
        drawBossName()
        if g.frame < hintUntil && !hint.isEmpty && g.card == nil {
            strip("hint", "ui_strip_hint", L(hint), x: w / 2, y: h * 0.71, scale: plate, font: 17)
        }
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
        game.take(reduceShake: new.reduceShake, reduceFlashing: new.reduceFlashing, touchPounce: new.touchPounce)
        controls.layout(size: size, safe: safe, leftHanded: new.leftHanded)
        if refilm { film = nil; shader = nil; layoutFilm() }
    }
}
