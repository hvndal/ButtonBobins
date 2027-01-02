import SpriteKit
import UIKit

/// The cards: the painted opening (filmed, its words are not), the title card with Bobbin's Pocket, and Freed!. All share
/// the brass frame of the title screen. Touch controls are away while any card is up.
extension GameScene {

    func drawCard() {
        controls.node.isHidden = game.card != nil || !controls.usingTouch
        guard let card = game.card else { return }
        if card.kind != .opening && hudState.openingShown {
            hudState.openingShown = false
            for i in 0..<6 { assets.forget("opening_\(i)"); pool["opening\(i)"]?.texture = nil }
        }
        switch card.kind {
        case .opening: drawOpening(card)
        case .title: drawTitleCard(card)
        case .freed: drawFreed(card)
        case .cut: drawCutCard(card)
        case .story, .capture: drawStoryCard(card)
        case .sneeze, .scale: break
        }
    }

    // MARK: the opening

    private func drawOpening(_ card: Card) {
        hudState.openingShown = true
        let w = size.width, h = size.height, s = min(hudScale, w * 0.8 / 600)
        let (beat, u) = game.openingBeat
        let i = min(beat, 5), a = assets.art("opening_\(i)")
        fill("openingbg", Ink.color, front, x0: 0, y0: 0, x1: w, y1: h, z: 200)
        // The picture fills the screen, and the camera leans in a little.
        let lean = settings.reduceShake ? 1.02 : 1.02 + 0.045 * u
        let cover = max(Double(w) / a.w, Double(h) / a.h) * lean
        place("opening\(i)", a.texture, front, x: w / 2, y: h / 2, w: a.w * cover, h: a.h * cover, z: 201)
        // A dip to ink at each cut.
        let beats = t["opening.beatsS"].list.map { $0.num ?? 0 }, length = i < beats.count ? beats[i] : 1
        let dip = max(0, 1 - min(u, 1 - u) * length / max(0.01, t.d("opening.fadeS")))
        if dip > 0 && !settings.reduceFlashing { fill("openingdip", Ink.color, front, x0: 0, y0: 0, x1: w, y1: h, z: 202, alpha: dip) }

        let keys = ["opening.tiptoe", "opening.dare", "opening.shrink", "opening.key", "opening.hush", "opening.steam"]
        strip("op", "ui_strip_opening", L(keys[i]), x: w / 2, y: max(safe.bottom, 8) + 4 + 37 * s, scale: s, font: 19 * min(BBFont.textScale, 1.2), z: 203)
        if Double(card.f) / game.k.fps > t.d("opening.skipAfterS") {
            lettering("opskip", L("opening.skip_hint"), x: w - max(safe.right, 8) - 14, y: h - safe.top - 24 * s, size: 15 * s, color: Ink.cream, edge: Ink.color, z: 203, align: .right)
        }
    }

    // MARK: the framed cards

    /// A night-blue scrim and the brass frame, clear of the notch; the strips beside it are black, like the edge of a film.
    private func drawFrame() -> CGRect {
        let w = size.width, h = size.height, side = max(safe.left, safe.right)
        fill("cardbg", Ink.rgb(0x101a3c), hud, x0: 0, y0: 0, x1: w, y1: h, z: 200, alpha: 0.8)
        let box = CGRect(x: side, y: 0, width: w - 2 * side, height: h)
        if side > 0 {
            let edge = Ink.rgb(0x08080c)
            fill("cardl", edge, hud, x0: 0, y0: 0, x1: side + 1, y1: h, z: 200.5)
            fill("cardr", edge, hud, x0: w - side - 1, y0: 0, x1: w, y1: h, z: 200.5)
        }
        let k = h * 0.2 / 280
        ninePatch("frame", "ui_frame", box, inset: CGSize(width: 208, height: 280), k: k, z: 201)
        let fan = h * 0.095
        icon("fan", "ui_ornament", x: w / 2, y: h - fan * 0.62, height: fan, z: 202)
        return box
    }

    private func drawTitleCard(_ card: Card) {
        let box = drawFrame(), s = hudScale, big = s * min(BBFont.textScale, 1.2)
        let pick = card.options.count > 1, x = box.midX, h = size.height
        // A level without a film title of its own shows its plain title, large.
        let film = game.level.titleCardKey
        if !film.isEmpty { lettering("t1", L("level.\(game.level.id)"), x: x, y: h * (pick ? 0.8 : 0.7), size: 19 * big, color: Ink.gold, z: 203, maxWidth: box.width * 0.7, maxHeight: h * 0.09) }
        lettering("t2", L(film.isEmpty ? "level.\(game.level.id)" : film), .display, x: x, y: h * (pick ? 0.65 : 0.5), size: 38 * s, color: Ink.cream, edge: Ink.color, z: 203,
                  maxWidth: box.width * 0.72, maxHeight: h * (pick ? 0.2 : 0.3))
        if pick {
            let panel = assets.art("ui_panel_pocket"), pw = panel.w / 2 * s, ph = panel.h / 2 * s, y = h * 0.37
            place("pocket", panel.texture, hud, x: x, y: y, w: pw, h: ph, z: 202.5)
            lettering("t3", L("pocket.title"), x: x, y: y + ph * 0.34, size: 14 * s, color: Ink.gold, z: 203, maxWidth: pw * 0.8, maxHeight: ph * 0.2)
            for (i, gun) in card.options.enumerated() {
                let gx = pocketX(i, of: card.options.count), on = i == card.sel
                if on { icon("pick", "ui_pocket_select", x: gx, y: y - 2 * s, height: 62 * s, z: 202.7) }
                let art = "ui_pocket_" + gun
                if assets.has(art) {
                    let a = assets.art(art), long = a.w > a.h * 1.3
                    icon("gun\(i)", art, x: gx, y: y - 2 * s, height: (long ? 24 : 36) * s, z: 203, alpha: on ? 1 : 0.7, rotation: long ? 0.6 : 0)
                }
                lettering("gunname\(i)", L("gun." + gun), x: gx, y: y - ph * 0.37, size: 13 * s, color: on ? Ink.gold : Ink.cream, z: 203,
                          maxWidth: pw * 0.9 / CGFloat(card.options.count), maxHeight: ph * 0.2)
            }
        }
        if card.f >= game.k.cardMin {
            lettering("t5", L("title.press_to_start"), x: x, y: h * 0.135, size: 17 * big, color: Ink.cream, z: 203, maxWidth: box.width * 0.6, maxHeight: h * 0.08)
        }
    }

    private func pocketX(_ i: Int, of n: Int) -> CGFloat {
        let step = min(124, 250 / CGFloat(max(1, n - 1))) * hudScale
        return size.width / 2 + (CGFloat(i) - CGFloat(n - 1) / 2) * step
    }

    /// What a tap on the title card presses: toward another gun, or start (also a tap on the gun that is already chosen).
    func titleCardTap(_ p: CGPoint) -> Int {
        guard let card = game.card, card.options.count > 1, abs(p.y - size.height * 0.37) < 62 * hudScale else { return Buttons.jump }
        let n = card.options.count
        guard let i = (0..<n).min(by: { abs(pocketX($0, of: n) - p.x) < abs(pocketX($1, of: n) - p.x) }), abs(pocketX(i, of: n) - p.x) < 62 * hudScale else { return Buttons.jump }
        return i == card.sel ? Buttons.jump : (i < card.sel ? Buttons.left : Buttons.right)
    }

    private func drawFreed(_ card: Card) {
        let box = drawFrame(), h = size.height, s = hudScale
        let a = assets.art(game.level.freedArt)
        // World pictures give their shape in KL, sprites in pixels.
        let aw = a.x1 > a.x0 ? a.x1 - a.x0 : a.w, ah = a.y1 > a.y0 ? a.y1 - a.y0 : a.h
        let ph = Double(h) * 0.44
        place("freed", a.texture, hud, x: box.midX, y: h * 0.53, w: ph * aw / max(0.01, ah), h: ph, z: 203)
        lettering("t1", L("card.freed"), .display, x: box.midX, y: h * 0.825, size: 42 * s, color: Ink.gold, edge: Ink.color, z: 204, maxWidth: box.width * 0.6, maxHeight: h * 0.16)
        starburst("freedname", L(game.level.bossKey), x: box.midX, y: h * 0.19, width: min(box.width * 0.42, 330 * s), age: Double(card.f) / game.k.fps - 0.15, z: 205)
    }
}
