import SpriteKit
import UIKit

/// The cards: the painted opening (filmed, its caption is not), the title card and Freed!.
extension GameScene {

    func drawCard() {
        controls.node.isHidden = game.card != nil && game.card?.kind != .scale || !controls.usingTouch
        guard let card = game.card else { return }
        let w = size.width, h = size.height
        switch card.kind {
        case .opening:
            let beat = game.openingBeat.0
            let texture = assets.art("opening_\(beat)").texture
            fill("openingbg", Ink.color, front, x0: 0, y0: 0, x1: w, y1: h, z: 200)
            let aspect = 1560.0 / 720.0
            let pw = max(Double(w), Double(h) * aspect)
            place("opening", texture, front, x: w / 2, y: h / 2, w: pw, h: pw / aspect, z: 201)
            let keys = ["opening.tiptoe", "opening.dare", "opening.shrink", "opening.key", "opening.hush", "opening.steam"]
            fill("opbg", Ink.color, hud, x0: w * 0.14, y0: safe.bottom + 10, x1: w * 0.86, y1: safe.bottom + 74, z: 202, alpha: 0.82)
            label("opcap", L(keys[min(beat, 5)]), hud, x: w / 2, y: safe.bottom + 42, size: 18, color: Ink.cream, z: 203, maxWidth: w * 0.68)
        case .title:
            fill("cardbg", Ink.rgb(0x14204a), hud, x0: 0, y0: 0, x1: w, y1: h, z: 200, alpha: 0.86)
            label("t1", L("level.\(game.level.id)"), hud, x: w / 2, y: h * 0.76, size: 22, color: Ink.gold, z: 201)
            label("t2", L(game.level.titleCardKey), hud, x: w / 2, y: h * 0.56, size: min(40, w / 22), color: Ink.cream, z: 201, maxWidth: w * 0.8)
            if card.options.count > 1 {
                label("t3", L("pocket.title"), hud, x: w / 2, y: h * 0.37, size: 15, color: Ink.gold, z: 201)
                label("t4", "<  " + L("gun." + card.options[card.sel]) + "  >", hud, x: w / 2, y: h * 0.28, size: 22, color: Ink.cream, z: 201)
            }
            label("t5", L("title.press_to_start"), hud, x: w / 2, y: h * 0.13, size: 18, color: Ink.coral, z: 201)
        case .freed:
            fill("cardbg", Ink.rgb(0x14204a), hud, x0: 0, y0: 0, x1: w, y1: h, z: 200, alpha: 0.86)
            label("t1", L("card.freed"), hud, x: w / 2, y: h * 0.82, size: 44, color: Ink.gold, z: 201)
            let a = assets.art(game.level.freedArt)
            let ph = Double(h) * 0.55
            place("freed", a.texture, hud, x: w / 2, y: h * 0.46, w: ph * (a.x1 - a.x0) / max(0.01, a.y1 - a.y0), h: ph, z: 201)
            label("t2", L(game.level.bossKey), hud, x: w / 2, y: h * 0.12, size: 24, color: Ink.cream, z: 201)
        case .cut: drawCutCard(card)
        case .sneeze, .scale:
            break
        }
    }
}
