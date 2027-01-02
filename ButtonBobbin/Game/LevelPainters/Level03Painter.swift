import SpriteKit
import UIKit

/// Level 3, Toast of the Town: painted bays of the kitchen at half speed, the hearth behind each fight, the dumbwaiter shaft.
@MainActor
enum Level03Painter {
    static let painter = LevelPainter(families: [PathBunnyPainter.all, StovePropPainter.all, CracklePainter.all],
                                      backdrop: { s, _, _ in
                                          s.drawKitchenBays()
                                          s.baked("shaft3", "shaft3", dx: 322, z: 1)
                                      })

    /// The bays from the left. The two hearths after the double planks stand behind the arenas.
    static let bays = ["pantry", "planks", "crocks", "planks", "nook", "planks", "pantry", "planks", "hearth", "planks", "crocks", "planks",
                       "planks", "hearth", "planks", "nook", "planks", "pantry", "planks", "planks", "hearth", "planks", "crocks", "planks"]
}

extension GameScene {

    func drawKitchenBays() {
        let h = Double(size.height), perKL = h / game.k.viewH, n = Level03Painter.bays.count
        func bay(_ i: Int) -> String { Level03Painter.bays[(i % n + n) % n] }
        var x = -game.camX * perKL * 0.5, i = 0
        while x > 0 {                                               // the camera starts left of the first bay
            i -= 1
            let a = assets.art("wall3_" + bay(i))
            x -= (a.x1 - a.x0) * perKL
        }
        let post = assets.art("wall3_post"), pw = (post.x1 - post.x0) * perKL
        while x < Double(size.width) {
            let a = assets.art("wall3_" + bay(i)), w = (a.x1 - a.x0) * perKL
            if x + w > 0 {
                place("bay\(i)", a.texture, back, x: x + w / 2, y: h / 2, w: w + 1, h: h, z: -30)
                place("post\(i)", post.texture, back, x: x + w, y: h / 2, w: pw, h: h, z: -29)       // over the join
            }
            x += w
            i += 1
        }
    }

    /// The end of Act I: Mother asleep by the stove, and the Hush's grey stripe coming up on her.
    func drawCutCard(_ card: Card) {
        let w = Double(size.width), h = Double(size.height), pw = max(w, h * 13 / 6)
        let u = min(1, Double(card.f) / (t.d("combat.crackle.cards.cutS") * game.k.fps * 0.8))
        fill("cutbg", Ink.color, hud, x0: 0, y0: 0, x1: w, y1: h, z: 200)
        place("cut1", assets.art("cut_mother_1").texture, hud, x: w / 2, y: h / 2, w: pw, h: pw * 6 / 13, z: 201)
        place("cut2", assets.art("cut_mother_2").texture, hud, x: w / 2, y: h / 2, w: pw, h: pw * 6 / 13, z: 202, alpha: CGFloat(u))
        let k = min(hudScale, size.width * 0.8 / 600)
        strip("cutcap", "ui_strip_opening", L("cut.stripe"), x: size.width / 2, y: max(safe.bottom, 8) + 4 + 37 * k, scale: k,
              font: 19 * min(BBFont.textScale, 1.2), z: 203)
    }
}
