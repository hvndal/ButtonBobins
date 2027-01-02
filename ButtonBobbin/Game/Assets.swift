import SpriteKit
import UIKit

/// Pictures and sounds from the bundle: the Shared folder, and over it the folder of the level being played.
/// A folder has art.json (name -> file and size), the pictures it names and audio/. It may also hold packages,
/// packs/<name>/ with the same inside. Names in a level win over Shared, names in a package win over the folder it is
/// in, and a later package (by name) wins over an earlier one, so new art replaces old by taking its name.
/// Written by tools/export_swift_assets.js.
@MainActor
final class Assets {
    static let shared = Assets()

    struct Art {
        let texture: SKTexture
        /// Baked pictures: the world box they cover, KL, y up.
        var x0 = 0.0, x1 = 0.0, y0 = 0.0, y1 = 0.0
        /// Sprite frames: pixel size and, for kitten frames, the anchor (ref is the body height in pixels).
        var w = 0.0, h = 0.0, ref = 0.0, ax = 0.0, ay = 0.0
        /// A point on the picture, KL from its anchor: the grip of an aim frame, the muzzle of a gun.
        var gx = 0.0, gy = 0.0
        /// The frame is scaled to the box it is drawn on, not to the kitten body.
        var box = false
    }

    private var folders: [URL] = []                                 // searched from the last to the first
    private var info: [String: (folder: URL, entry: JSONValue)] = [:]
    private var cache: [String: Art] = [:]
    private var level = 0

    private init() { index(["Shared"]) }

    /// Makes a level's art and sounds findable and lets go of the last level's textures.
    func open(level: Int) {
        if level == self.level { return }
        self.level = level
        index(["Shared", "Level\(level)"])
    }

    private func index(_ names: [String]) {
        folders = []; info = [:]; cache = [:]
        let files = FileManager.default
        for name in names {
            guard let base = Bundle.main.resourceURL?.appendingPathComponent(name), files.fileExists(atPath: base.path) else { continue }
            let packs = (try? files.contentsOfDirectory(at: base.appendingPathComponent("packs"), includingPropertiesForKeys: nil)) ?? []
            folders += [base] + packs.sorted { $0.lastPathComponent < $1.lastPathComponent }
        }
        for folder in folders {
            guard case .object(let entries)? = try? JSONValue.load(folder.appendingPathComponent("art.json")) else { continue }
            for (name, entry) in entries { info[name] = (folder, entry) }
        }
    }

    /// The layout of a level, whether or not it is the one being played.
    static func layout(level: Int) -> JSONValue? {
        guard let base = Bundle.main.resourceURL else { return nil }
        return try? JSONValue.load(base.appendingPathComponent("Level\(level)/level\(level).json"))
    }

    #if DEBUG
    /// A greybox level (tools/levels/gym); the screenshot script copies them into its copy of the app.
    static func gym(_ name: String) -> JSONValue? {
        Bundle.main.url(forResource: "gym_" + name, withExtension: "json").flatMap { try? JSONValue.load($0) }
    }
    #endif

    func sound(_ name: String) -> URL? {
        folders.reversed().map { $0.appendingPathComponent("audio/\(name).mp3") }.first { FileManager.default.fileExists(atPath: $0.path) }
    }

    /// The picture's file, for SwiftUI.
    func file(_ name: String) -> URL? {
        guard let (folder, entry) = info[name], let file = entry["file"].str else { return nil }
        return folder.appendingPathComponent(file)
    }

    func has(_ name: String) -> Bool { info[name] != nil }

    /// Lets go of a large picture that will not be shown again soon.
    func forget(_ name: String) { cache[name] = nil }

    func art(_ name: String) -> Art {
        if let a = cache[name] { return a }
        let e = info[name]?.entry ?? .null
        var texture = SKTexture()
        if let url = file(name), let image = UIImage(contentsOfFile: url.path) {
            texture = SKTexture(image: image)
        } else {
            assertionFailure("missing art \(name)")
        }
        var a = Art(texture: texture)
        a.x0 = e["x0"].num ?? 0; a.x1 = e["x1"].num ?? 0; a.y0 = e["y0"].num ?? 0; a.y1 = e["y1"].num ?? 0
        a.w = e["w"].num ?? 0; a.h = e["h"].num ?? 0; a.ref = e["ref"].num ?? 0; a.ax = e["ax"].num ?? 0; a.ay = e["ay"].num ?? 0
        a.gx = e["gx"].num ?? 0; a.gy = e["gy"].num ?? 0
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
