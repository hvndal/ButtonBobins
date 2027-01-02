import SpriteKit
import UIKit

/// The Hush rolling in from the left, and the flash when a gun is picked up. Both are filmed.
extension GameScene {

    func drawHush() {
        let edge = (game.hushX - game.camX) * Double(sc)
        if edge <= 0 { return }
        let offs = t["hush.bandOffsetsKL"].list.map { $0.num ?? 0 }, alphas = t["hush.bandAlphas"].list.map { $0.num ?? 0 }
        let grey = UIColor(red: 128 / 255, green: 136 / 255, blue: 150 / 255, alpha: 1)
        for (i, off) in offs.enumerated() where i < alphas.count {
            fill("hush\(i)", grey, front, x0: 0, y0: 0, x1: min(Double(size.width), edge) - off * Double(sc), y1: Double(size.height),
                 z: 40, alpha: CGFloat(alphas[i]))
        }
    }

    func drawFlash() {
        if let c = game.card, c.kind == .opening || c.kind == .title { return }
        let flashF = Int(t.d("level1.dress.pickupFlashS") * game.k.fps), since = game.frame - game.pickF
        if !settings.reduceFlashing && since >= 0 && since < flashF {
            fill("flash", Ink.rgb(0xfff4d6), front, x0: 0, y0: 0, x1: size.width, y1: size.height, z: 90,
                 alpha: CGFloat(t.d("level1.dress.pickupFlashAlpha") * (1 - Double(since) / Double(flashF))))
        }
    }
}
