import SpriteKit
import UIKit

/// The full-screen cards of a level file's "cards": a picture on ink and one line under it. The picture is `art` of the entry,
/// else "story_<level>_<id>", else "story_<id>"; without one the line stands alone.
extension GameScene {

    func drawStoryCard(_ card: Card) {
        guard let s = game.story(card.id) else { return }
        let w = Double(size.width), h = Double(size.height), age = Double(card.f) / game.k.fps
        fill("storybg", Ink.color, hud, x0: 0, y0: 0, x1: w, y1: h, z: 200)
        let name = [s.art, "story_\(game.level.id)_\(s.id)", "story_\(s.id)"].first { !$0.isEmpty && assets.has($0) }
        if let name {
            let a = assets.art(name), lean = settings.reduceShake ? 1 : 1 + 0.03 * min(1, age / max(0.1, s.s))
            let k = max(w / a.w, h / a.h) * lean
            place("story", a.texture, hud, x: w / 2, y: h / 2, w: a.w * k, h: a.h * k, z: 201, alpha: CGFloat(min(1, age / 0.5)))
        }
        if !s.textKey.isEmpty {
            let k = min(hudScale, size.width * 0.8 / 600)
            strip("storycap", "ui_strip_opening", L(s.textKey), x: size.width / 2, y: name == nil ? size.height / 2 : max(safe.bottom, 8) + 4 + 37 * k, scale: k,
                  font: 19 * min(BBFont.textScale, 1.2), z: 203)
        }
    }
}
