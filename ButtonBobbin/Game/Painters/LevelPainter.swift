import SpriteKit

/// One entity to draw this frame.
struct Drawn {
    let i: Int
    /// Starts the key of every node it draws.
    let key: String
    let e: Entity
    let viewL, viewR: Double
    var cx: Double { (e.x0 + e.x1) / 2 }
}

/// How a kind looks.
struct KindPainter {
    /// Drawn even when its box is off screen.
    var everywhere = false
    /// The soft shadow on the ground under it.
    var shadow: ContactShadow?
    let draw: @MainActor (GameScene, Drawn) -> Void

    init(everywhere: Bool = false, shadow: ContactShadow? = nil, _ draw: @escaping @MainActor (GameScene, Drawn) -> Void) {
        self.everywhere = everywhere
        self.shadow = shadow
        self.draw = draw
    }
}

/// How a level looks: a painter for each of its kinds and the backdrop behind them. A kind without one is not drawn.
@MainActor
struct LevelPainter {
    let kinds: [Kind: KindPainter]
    /// (scene, left and right edge of the view in KL)
    let backdrop: @MainActor (GameScene, Double, Double) -> Void

    init(families: [[Kind: KindPainter]] = [], backdrop: @escaping @MainActor (GameScene, Double, Double) -> Void = { s, _, _ in s.drawWall() }) {
        // A level may paint a common kind its own way.
        kinds = families.reduce(into: CommonPainter.all) { all, family in all.merge(family) { _, new in new } }
        self.backdrop = backdrop
    }

    static func of(_ level: Int) -> LevelPainter {
        switch level {
        case 1: return Level01Painter.painter
        case 2: return Level02Painter.painter
        case 3: return Level03Painter.painter
        case 4: return Level04Painter.painter
        case 5: return Level05Painter.painter
        case 6: return Level06Painter.painter
        case 7: return Level07Painter.painter
        case 8: return Level08Painter.painter
        case 9: return Level09Painter.painter
        case 10: return Level10Painter.painter
        case 11: return Level11Painter.painter
        case 12: return Level12Painter.painter
        case 13: return Level13Painter.painter
        case 14: return Level14Painter.painter
        case 15: return Level15Painter.painter
        default: return LevelPainter()
        }
    }
}
