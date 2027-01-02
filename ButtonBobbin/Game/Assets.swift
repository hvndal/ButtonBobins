import SpriteKit
import UIKit

/// The art exported from the browser build (tools/export_swift_assets.js), loaded from the Level1 folder in the bundle.
@MainActor
final class Assets {
    static let shared = Assets()

    struct Art {
        let texture: SKTexture
        /// Baked pictures: the world box they cover, KL, y up.
        var x0 = 0.0, x1 = 0.0, y0 = 0.0, y1 = 0.0
        /// Sprite frames: pixel size and, for kitten frames, the anchor (ref is the body height in pixels).
        var w = 0.0, h = 0.0, ref = 0.0, ax = 0.0, ay = 0.0
        /// The frame is scaled to the box it is drawn on, not to the kitten body.
        var box = false
    }

    private var info: JSONValue = .null
    private var cache: [String: Art] = [:]

    private init() {
        if let url = Self.url("art.json"), let json = try? JSONValue.load(url) { info = json }
    }

    nonisolated static func url(_ path: String) -> URL? {
        guard let base = Bundle.main.resourceURL?.appendingPathComponent("Level1/" + path),
              FileManager.default.fileExists(atPath: base.path) else { return nil }
        return base
    }

    func has(_ name: String) -> Bool { info[name]["file"].str != nil }

    func art(_ name: String) -> Art {
        if let a = cache[name] { return a }
        let e = info[name]
        var texture = SKTexture()
        if case .string(let file) = e["file"], let url = Self.url(file), let image = UIImage(contentsOfFile: url.path) {
            texture = SKTexture(image: image)
        } else {
            assertionFailure("missing art \(name)")
        }
        var a = Art(texture: texture)
        a.x0 = e["x0"].num ?? 0; a.x1 = e["x1"].num ?? 0; a.y0 = e["y0"].num ?? 0; a.y1 = e["y1"].num ?? 0
        a.w = e["w"].num ?? 0; a.h = e["h"].num ?? 0; a.ref = e["ref"].num ?? 0; a.ax = e["ax"].num ?? 0; a.ay = e["ay"].num ?? 0
        a.box = (e["box"].num ?? 0) != 0
        cache[name] = a
        return a
    }

    /// Flat inked shapes drawn once with Core Graphics (shots, bells, puffs), so they stay sharp in KL space.
    func disc(_ key: String, fill: UIColor, ink: CGFloat = 0.18) -> SKTexture {
        if let a = cache["disc:" + key] { return a.texture }
        let size = CGSize(width: 64, height: 64)
        let image = UIGraphicsImageRenderer(size: size).image { ctx in
            let r = CGRect(origin: .zero, size: size).insetBy(dx: 64 * ink / 2 + 1, dy: 64 * ink / 2 + 1)
            fill.setFill(); ctx.cgContext.fillEllipse(in: r)
            if ink > 0 {
                Ink.color.setStroke(); ctx.cgContext.setLineWidth(64 * ink); ctx.cgContext.strokeEllipse(in: r)
            }
        }
        let t = SKTexture(image: image)
        cache["disc:" + key] = Art(texture: t)
        return t
    }

    /// A texture painted in points, cached by key.
    func painted(_ key: String, size: CGSize, _ paint: (CGContext, CGSize) -> Void) -> SKTexture {
        if let a = cache["paint:" + key] { return a.texture }
        let image = UIGraphicsImageRenderer(size: size).image { paint($0.cgContext, size) }
        let t = SKTexture(image: image)
        cache["paint:" + key] = Art(texture: t)
        return t
    }
}

enum Ink {
    static let color = UIColor(red: 0.11, green: 0.10, blue: 0.17, alpha: 1)
    static let cream = UIColor(red: 1, green: 0.96, blue: 0.88, alpha: 1)
    static let gold = UIColor(red: 0.95, green: 0.82, blue: 0.48, alpha: 1)
    static let coral = UIColor(red: 1.0, green: 0.48, blue: 0.42, alpha: 1)
    static func rgb(_ hex: UInt32, _ alpha: CGFloat = 1) -> UIColor {
        UIColor(red: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: alpha)
    }
}
