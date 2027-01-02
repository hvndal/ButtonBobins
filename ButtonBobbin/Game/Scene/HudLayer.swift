import SpriteKit
import UIKit

/// The HUD card, sound captions and hints, outside the film filter.
extension GameScene {

    func drawHud() {
        let g = game, w = size.width, h = size.height
        if let c = g.card, c.kind == .opening || c.kind == .title { return }
        let left = Double(safe.left) + 12, top = Double(h - safe.top) - 10
        fill("hudbg", Ink.rgb(0x1f2a4d), hud, x0: left, y0: top - 82, x1: left + 190, y1: top, z: 100, alpha: 0.9)
        label("cogs", "\(L("hud.cogs"))  \(g.cogs) / \(g.cogTotal)", hud, x: left + 10, y: top - 14, size: 16, color: Ink.cream, z: 102, align: .left)
        let frac = g.cogTotal > 0 ? Double(g.cogs) / Double(g.cogTotal) : 0
        fill("cogbar0", Ink.rgb(0x2c3e6b), hud, x0: left + 10, y0: top - 36, x1: left + 180, y1: top - 27, z: 101)
        fill("cogbar1", Ink.rgb(0xd9a441), hud, x0: left + 10, y0: top - 36, x1: left + 10 + 170 * min(1, frac), y1: top - 27, z: 102)
        for r in 0..<3 {
            let x = left + 10 + Double(r) * 26
            fill("rib\(r)", r < g.ribbons ? Ink.coral : Ink.rgb(0x2c3e6b), hud, x0: x, y0: top - 54, x1: x + 20, y1: top - 42, z: 102)
        }
        label("purr", L("hud.purr_meter"), hud, x: left + 10, y: top - 68, size: 13, color: Ink.gold, z: 102, align: .left)
        for i in 0..<g.k.pips {
            let x = left + 78 + Double(i) * 21
            fill("pip\(i)", i < g.purr.banked ? Ink.gold : Ink.rgb(0x2c3e6b), hud, x0: x, y0: top - 74, x1: x + 16, y1: top - 62, z: 102)
        }
        if g.frame < captionUntil && !caption.isEmpty {
            fill("capbg", Ink.rgb(0x14204a), hud, x0: w / 2 - 130, y0: h - safe.top - 46, x1: w / 2 + 130, y1: h - safe.top - 14, z: 103, alpha: 0.85)
            label("caption", L(caption), hud, x: w / 2, y: h - safe.top - 30, size: 17, color: Ink.cream, z: 104)
        }
        if g.frame < hintUntil && !hint.isEmpty && g.card == nil {
            label("hint", L(hint), hud, x: w / 2, y: h * 0.7, size: 18, color: Ink.cream, z: 104, maxWidth: w * 0.5)
        }
    }
}
