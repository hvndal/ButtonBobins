#if DEBUG
import SpriteKit
import UIKit

/// The greybox level in flat inked boxes (Core/Kinds/Gym.swift). Only in debug builds.
@MainActor
enum GymPainter {
    static let painter = LevelPainter(families: [boxes], backdrop: { s, _, _ in
        s.fill("gymwall", Ink.rgb(0x3a4468), s.back, x0: 0, y0: 0, x1: s.size.width, y1: s.size.height, z: 0)
    })

    private static func box(_ color: UInt32) -> KindPainter {
        KindPainter { s, d in
            s.fill(d.key + "i", Ink.color, s.world, x0: d.e.x0 - 0.05, y0: d.e.y0 - 0.05, x1: d.e.x1 + 0.05, y1: d.e.y1 + 0.05, z: 4)
            s.fill(d.key, Ink.rgb(color), s.world, x0: d.e.x0, y0: d.e.y0, x1: d.e.x1, y1: d.e.y1, z: 5)
        }
    }

    private static func line(_ s: GameScene, _ key: String, _ ax: Double, _ ay: Double, _ bx: Double, _ by: Double, _ color: UInt32) {
        let dx = bx - ax, dy = by - ay
        for (k, w, c, z) in [("i", 0.16, Ink.color, 4.0), ("", 0.08, Ink.rgb(color), 5.0)] {
            let n = s.sprite(key + k, s.world, z: CGFloat(z))
            n.texture = nil; n.color = c
            n.size = CGSize(width: (dx * dx + dy * dy).squareRoot(), height: w)
            n.position = CGPoint(x: (ax + bx) / 2, y: (ay + by) / 2)
            n.zRotation = CGFloat(atan2(dy, dx))
        }
    }

    private static let boxes: [Kind: KindPainter] = [
        .floor: box(0xc9a06a), .ledge: box(0xd9c08c), .wall: box(0x7f8fb0),
        Gym.kind("cloth"): box(0xb0637a), Gym.kind("gate"): box(0x6f6f86), Gym.kind("mover"): box(0x8fb58a), Gym.kind("dummy"): KindPainter { s, d in
            if d.e.dead { return }
            s.fill(d.key + "i", Ink.color, s.world, x0: d.e.x0 - 0.05, y0: d.e.y0, x1: d.e.x1 + 0.05, y1: d.e.y1 + 0.05, z: 7)
            s.fill(d.key, Ink.rgb(0x8c4a8a), s.world, x0: d.e.x0, y0: d.e.y0, x1: d.e.x1, y1: d.e.y1, z: 8)
            s.hpBar(d.key, d.e)
        },
        Gym.kind("rope"): KindPainter(everywhere: true) { s, d in
            let a = d.e.num["ang"] ?? 0, l = d.e.y1 - d.e.y0
            line(s, d.key, d.e.x, d.e.y1, d.e.x + sin(a) * l, d.e.y1 - cos(a) * l, 0xf2d9a0)
        },
        Gym.kind("zip"): KindPainter(everywhere: true) { s, d in
            line(s, d.key, d.e.num["ax"] ?? 0, d.e.num["ay"] ?? 0, d.e.num["bx"] ?? 0, d.e.num["by"] ?? 0, 0xff7a6b)
        },
        Gym.kind("coralTarget"): box(0xff7a6b),
    ]
}
#endif
