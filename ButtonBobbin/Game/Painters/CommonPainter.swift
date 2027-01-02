import SpriteKit
import UIKit

/// What every level has: the floor, ledges, doors, pickups, night-lights and sugar cubes.
@MainActor
enum CommonPainter {
    static let all: [Kind: KindPainter] = [
        .floor: KindPainter { s, d in s.drawFloor(d.i, d.e, d.viewL, d.viewR) },
        .ledge: KindPainter { s, d in if d.e.art.isEmpty { s.baked(d.key, "ledge_" + d.e.id, dx: d.e.x0, z: 5) } else { s.baked(d.key, "pot_" + d.e.id, z: 5) } },
        .wall: KindPainter { s, d in s.door(d.key, d.e) },
        .roomWall: KindPainter { s, d in s.baked(d.key, "wall", dx: d.e.x0, z: 9) },
        .cog: KindPainter { s, d in
            if d.e.done { return }
            let spin = Int(s.game.frame / 15) % 2 == 1
            s.figure(d.key, spin ? "cog_edge" : "cog", cx: d.e.x, feet: d.e.y - 0.28, height: 0.56, z: 15)
        },
        .ribbon: KindPainter { s, d in
            if d.e.done || (!d.e.gate.isEmpty && !s.game.flag(d.e.gate)) { return }
            s.figure(d.key, "ribbon", cx: d.e.x, feet: d.e.y - 0.36, height: 0.72, z: 15)
        },
        .nl: KindPainter { s, d in s.figure(d.key, d.e.lit ? "nightlight_lit" : "nightlight_off", cx: d.cx, feet: d.e.y0, height: d.e.y1 - d.e.y0, z: 6) },
        .box: KindPainter { s, d in s.baked(d.key, "cube", dx: d.e.x0, dy: d.e.y0, z: d.e.state == .carried ? 22 : 14) },
    ]
}

extension GameScene {

    /// The end gate: a tall dresser door, framed panels and brass knobs (game.js drawDresserDoor).
    func door(_ key: String, _ e: Entity) {
        let w = e.x1 - e.x0, h = e.y1 - e.y0, n = max(1, Int((h / 1.6).rounded())), ph = h / Double(n)
        fill(key + ".d0", Ink.color, world, x0: e.x0 - 0.05, y0: e.y0, x1: e.x1 + 0.05, y1: e.y1 + 0.05, z: 4)
        fill(key + ".d1", Ink.rgb(0xa9714f), world, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, z: 4.1)
        for i in 0..<n {
            let y = e.y0 + ph * Double(i)
            fill("\(key).p\(i)", Ink.rgb(0xc4895f), world, x0: e.x0 + w * 0.14, y0: y + ph * 0.1, x1: e.x0 + w * 0.86, y1: y + ph * 0.9, z: 4.2)
            place("\(key).k\(i)", assets.disc("knob", fill: Ink.rgb(0xe8b95a)), world, x: e.x0 + w * 0.3, y: y + ph * 0.5, w: 0.2, h: 0.2, z: 4.3)
        }
    }

    func hpBar(_ key: String, _ e: Entity) {
        if e.dead || !(e.hp > 0) || e.hp >= e.maxHp { return }
        let bw = max(0.8, min(3, e.x1 - e.x0)), x = (e.x0 + e.x1) * 0.5 - bw * 0.5, y = e.y1 + 0.12
        fill(key + ".hp0", Ink.color, world, x0: x - 0.04, y0: y - 0.04, x1: x + bw + 0.04, y1: y + 0.16, z: 25)
        fill(key + ".hp1", Ink.rgb(0xf2b233), world, x0: x, y0: y, x1: x + bw * e.hp / e.maxHp, y1: y + 0.12, z: 26)
        fill(key + ".hp2", Ink.cream, world, x0: x, y0: y, x1: x + 0.06, y1: y + 0.12, z: 27)
    }
}
