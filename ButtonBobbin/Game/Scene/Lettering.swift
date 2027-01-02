import SpriteKit
import UIKit

/// What the HUD and the cards remember between frames. Nothing here reaches the simulation.
@MainActor
final class HudState {
    var fits: [String: CGFloat] = [:]
    var slices: [String: [SKTexture]] = [:]
    var purr = 0, purrF = -9999
    var bossOn = false, bossF = -9999
    var openingShown = false
    var clear = 1.0                  // the corner fades while the pair is behind it
}

/// Words in the game's typefaces, and plates cut in nine, for the HUD and the cards.
extension GameScene {

    /// How much larger the HUD and the plates are than on a phone.
    var hudScale: CGFloat { min(1.6, max(1, size.height / 430)) }

    /// Places words centred on y, in the largest size up to `size` that fits maxWidth x maxHeight (0: one line, no limit).
    /// `edge` draws an outline behind them, for words that stand on the moving picture.
    func lettering(_ key: String, _ text: String, _ face: BBFont.Face = .body, x: CGFloat, y: CGFloat, size wanted: CGFloat, color: UIColor,
                   edge: UIColor? = nil, z: CGFloat, maxWidth: CGFloat = 0, maxHeight: CGFloat = .greatestFiniteMagnitude,
                   align: SKLabelHorizontalAlignmentMode = .center) {
        let fit = fitted(text, face, wanted, maxWidth, maxHeight)
        if let edge { words(key + ".edge", text, face, fit, edge, 22, x, y, z - 0.5, maxWidth, align) }
        words(key, text, face, fit, color, 0, x, y, z, maxWidth, align)
    }

    private func words(_ key: String, _ text: String, _ face: BBFont.Face, _ fontSize: CGFloat, _ color: UIColor, _ stroke: CGFloat,
                       _ x: CGFloat, _ y: CGFloat, _ z: CGFloat, _ maxWidth: CGFloat, _ align: SKLabelHorizontalAlignmentMode) {
        used.insert("L" + key)
        let n: SKLabelNode
        if let old = labels[key] { n = old } else { n = SKLabelNode(); hud.addChild(n); labels[key] = n }
        n.isHidden = false
        n.zPosition = z
        n.position = CGPoint(x: x, y: y)
        let signature = "\(text)|\(fontSize)|\(color.hash)|\(maxWidth)"
        if n.name == signature { return }
        n.name = signature
        n.horizontalAlignmentMode = align
        n.verticalAlignmentMode = .center
        n.numberOfLines = maxWidth > 0 ? 0 : 1
        n.preferredMaxLayoutWidth = maxWidth
        var style: [NSAttributedString.Key: Any] = [.font: BBFont.uiFont(face, fontSize), .foregroundColor: color, .paragraphStyle: paragraph(align)]
        if stroke > 0 { style[.strokeWidth] = stroke; style[.strokeColor] = color }
        n.attributedText = NSAttributedString(string: text, attributes: style)
    }

    private func paragraph(_ align: SKLabelHorizontalAlignmentMode) -> NSParagraphStyle {
        let p = NSMutableParagraphStyle()
        p.alignment = align == .left ? .left : align == .right ? .right : .center
        p.lineBreakMode = .byWordWrapping
        p.lineBreakStrategy = BBFont.language.hasPrefix("ko") ? .hangulWordPriority : .standard
        return p
    }

    private func fitted(_ text: String, _ face: BBFont.Face, _ wanted: CGFloat, _ maxWidth: CGFloat, _ maxHeight: CGFloat) -> CGFloat {
        if maxWidth <= 0 { return wanted }
        let key = "\(text)|\(face)|\(wanted)|\(maxWidth)|\(maxHeight)"
        if let s = hudState.fits[key] { return s }
        let words = text.split(separator: " ").map(String.init)
        var s = wanted
        while s > 11 {
            let font = BBFont.uiFont(face, s)
            let box = NSAttributedString(string: text, attributes: [.font: font, .paragraphStyle: paragraph(.center)])
                .boundingRect(with: CGSize(width: maxWidth, height: .greatestFiniteMagnitude), options: [.usesLineFragmentOrigin, .usesFontLeading], context: nil)
            let longest = words.map { ($0 as NSString).size(withAttributes: [.font: font]).width }.max() ?? 0
            // A long word must not be cut in two; Japanese has no spaces and may break anywhere.
            if box.height <= maxHeight && (longest <= maxWidth || BBFont.language.hasPrefix("ja")) { break }
            s -= 1
        }
        hudState.fits[key] = s
        return s
    }

    /// A picture from the art folder fitted to a height, in the overlay.
    func icon(_ key: String, _ name: String, x: CGFloat, y: CGFloat, height: CGFloat, z: CGFloat, alpha: CGFloat = 1, rotation: Double = 0) {
        let a = assets.art(name)
        place(key, a.texture, hud, x: x, y: y, w: height * a.w / max(1, a.h), h: height, z: z, alpha: alpha, rotation: rotation)
    }

    /// A frame whose corners keep their shape: `inset` is the corner in the picture's pixels, `k` points per pixel.
    func ninePatch(_ key: String, _ name: String, _ box: CGRect, inset: CGSize, k: CGFloat, z: CGFloat) {
        let a = assets.art(name)
        let u = inset.width / a.w, v = inset.height / a.h
        let parts = hudState.slices[name] ?? {
            let xs = [(0, u), (u, 1 - 2 * u), (1 - u, u)], ys = [(0, v), (v, 1 - 2 * v), (1 - v, v)]
            let cut = ys.flatMap { y in xs.map { x in SKTexture(rect: CGRect(x: x.0, y: y.0, width: x.1, height: y.1), in: a.texture) } }
            hudState.slices[name] = cut
            return cut
        }()
        let cw = min(inset.width * k, box.width / 2), ch = min(inset.height * k, box.height / 2)
        let xs = [(box.minX, cw), (box.minX + cw, box.width - 2 * cw), (box.maxX - cw, cw)]
        let ys = [(box.minY, ch), (box.minY + ch, box.height - 2 * ch), (box.maxY - ch, ch)]
        for (j, y) in ys.enumerated() {
            for (i, x) in xs.enumerated() where x.1 > 0 && y.1 > 0 && !(i == 1 && j == 1) {
                place("\(key).\(i)\(j)", parts[j * 3 + i], hud, x: x.0 + x.1 / 2, y: y.0 + y.1 / 2, w: x.1, h: y.1, z: z)
            }
        }
    }
}
