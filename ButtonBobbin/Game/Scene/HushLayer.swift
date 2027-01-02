import SpriteKit
import UIKit

/// The Hush rolling in from the left, and the flash when a gun is picked up. Both are filmed.
extension GameScene {

    /// Curls of smoke from the Hush's edge back to the left of the screen, over a grey veil that drains what is behind it.
    func drawHush() {
        let k = Double(sc), edge = (game.hushX - game.camX) * k, c = "hush.smoke."
        if edge <= 0 { return }
        let veil = assets.painted("hushveil", size: CGSize(width: 128, height: 8)) { g, size in
            let grey = UIColor(red: 128 / 255, green: 136 / 255, blue: 150 / 255, alpha: 1)
            let shades = [1, 0.8, 0].map { grey.withAlphaComponent($0).cgColor } as CFArray
            guard let fade = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: shades, locations: [0, 0.55, 1]) else { return }
            g.drawLinearGradient(fade, start: .zero, end: CGPoint(x: size.width, y: 0), options: [])
        }
        let high = Double(size.height)
        place("hushveil", veil, front, x: edge / 2, y: high / 2, w: edge, h: high, z: 39, alpha: CGFloat(t.d(c + "veilAlpha")))

        let col = t.d(c + "colKL") * k, row = t.d(c + "rowKL") * k, tall = t.d(c + "sizeKL") * k
        let sway = settings.reduceShake || settings.reduceFlashing ? 0 : t.d(c + "swayKL") * k, turn = 2 * .pi / t.d(c + "swayS")
        // Every curl keeps its place behind the edge, so none pops in as the Hush rolls on.
        for i in 0..<12 {
            let x = edge - tall * 0.35 - Double(i) * col
            if x < -tall { break }
            for n in 0...Int(high / row) + 1 {
                let seed = i * 7 + n * 3, a = assets.art("hush_\(1 + seed % 2)"), phase = game.simT * turn + Double(seed) * 1.7
                let size = tall * (0.85 + 0.3 * Double(seed % 5) / 4), y = (Double(n) + (i % 2 == 0 ? 0 : 0.5)) * row
                place("hush\(i).\(n)", a.texture, front, x: x + sway * sin(phase) + row * 0.3 * Double(seed % 3 - 1), y: y + sway * cos(phase * 0.8),
                      w: size * a.w / a.h, h: size, z: 40 - CGFloat(i) * 0.05, alpha: CGFloat(i == 0 ? t.d(c + "frontAlpha") : t.d(c + "backAlpha")),
                      flip: seed % 4 > 1, rotation: sway == 0 ? 0 : 0.06 * sin(phase * 0.7))
            }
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
