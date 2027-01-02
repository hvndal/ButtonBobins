import SpriteKit
import UIKit

/// The tools every layer and painter draws with.
extension GameScene {

    @discardableResult
    func sprite(_ key: String, _ parent: SKNode, z: CGFloat) -> SKSpriteNode {
        used.insert(key)
        if let n = pool[key] { n.isHidden = false; return n }
        let n = SKSpriteNode()
        n.zPosition = z
        parent.addChild(n)
        pool[key] = n
        return n
    }

    /// Places a texture over the box (centre x, centre y, width, height) in the parent's units.
    @discardableResult
    func place(_ key: String, _ texture: SKTexture, _ parent: SKNode, x: Double, y: Double, w: Double, h: Double,
                       z: CGFloat, alpha: CGFloat = 1, flip: Bool = false, rotation: Double = 0) -> SKSpriteNode {
        let n = sprite(key, parent, z: z)
        if n.texture !== texture { n.texture = texture }
        n.xScale = 1; n.yScale = 1        // size is read through the scale
        n.size = CGSize(width: w, height: h)
        n.position = CGPoint(x: x, y: y)
        n.alpha = alpha
        n.xScale = flip ? -1 : 1
        n.zRotation = CGFloat(rotation)
        return n
    }

    func fill(_ key: String, _ color: UIColor, _ parent: SKNode, x0: Double, y0: Double, x1: Double, y1: Double, z: CGFloat, alpha: CGFloat = 1) {
        let n = sprite(key, parent, z: z)
        n.texture = nil
        n.color = color
        n.size = CGSize(width: max(0, x1 - x0), height: max(0, y1 - y0))
        n.position = CGPoint(x: (x0 + x1) / 2, y: (y0 + y1) / 2)
        n.alpha = alpha
    }

    /// A picture exported from the browser's painters, moved by (dx, dy).
    @discardableResult
    func baked(_ key: String, _ name: String, dx: Double = 0, dy: Double = 0, z: CGFloat, alpha: CGFloat = 1,
                       flip: Bool = false, yScale: Double = 1) -> SKSpriteNode {
        let a = assets.art(name)
        let w = a.x1 - a.x0, h = (a.y1 - a.y0) * yScale
        return place(key, a.texture, world, x: dx + (flip ? -1 : 1) * (a.x0 + a.x1) / 2, y: dy + (a.y0 * yScale) + h / 2,
                     w: w, h: h, z: z, alpha: alpha, flip: flip)
    }

    /// A kitten frame on its anchor (cx, feet), or any other sprite fitted to height `height`.
    func figure(_ key: String, _ name: String, cx: Double, feet: Double, height: Double, z: CGFloat, flip: Bool = false,
                       alpha: CGFloat = 1, rotation: Double = 0) {
        let a = assets.art(name)
        guard a.h > 0 else { return }
        if a.ref > 0 {
            let s = (a.box ? height : game.k.bodyH) / a.ref
            var x = cx + (a.w / 2 - a.ax) * s
            if flip { x = 2 * cx - x }
            place(key, a.texture, world, x: x, y: feet + (a.ay + a.h / 2) * s, w: a.w * s, h: a.h * s, z: z, alpha: alpha, flip: flip, rotation: rotation)
        } else {
            place(key, a.texture, world, x: cx, y: feet + height / 2, w: a.w * height / a.h, h: height, z: z, alpha: alpha, flip: flip, rotation: rotation)
        }
    }

    func label(_ key: String, _ text: String, _ parent: SKNode, x: CGFloat, y: CGFloat, size fontSize: CGFloat, color: UIColor,
                       z: CGFloat, font: String = BBFont.name(.body), maxWidth: CGFloat = 0, align: SKLabelHorizontalAlignmentMode = .center) {
        used.insert("L" + key)
        let n: SKLabelNode
        if let old = labels[key] { n = old } else { n = SKLabelNode(); parent.addChild(n); labels[key] = n }
        n.isHidden = false
        if n.fontName != font { n.fontName = font }
        if n.text != text { n.text = text }
        n.fontSize = fontSize; n.fontColor = color; n.zPosition = z
        n.position = CGPoint(x: x, y: y)
        n.horizontalAlignmentMode = align
        n.verticalAlignmentMode = .center
        n.numberOfLines = maxWidth > 0 ? 0 : 1
        n.preferredMaxLayoutWidth = maxWidth
    }
}
