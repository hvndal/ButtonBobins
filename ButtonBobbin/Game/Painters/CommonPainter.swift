import SpriteKit
import UIKit

/// What every level has: the floor, ledges, doors, pickups, night-lights and sugar cubes.
@MainActor
enum CommonPainter {
    static let all: [Kind: KindPainter] = [
        .floor: KindPainter { s, d in s.drawFloor(d.key, d.e, from: d.e.x0, d.viewL, d.viewR) },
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
        .nl: KindPainter(shadow: ContactShadow(width: 1.1)) { s, d in s.figure(d.key, d.e.lit ? "nightlight_lit" : "nightlight_off", cx: d.cx, feet: d.e.y0, height: d.e.y1 - d.e.y0, z: 6) },
        .box: KindPainter(shadow: ContactShadow(width: 1.15, z: 11, moves: true)) { s, d in s.baked(d.key, "cube", dx: d.e.x0, dy: d.e.y0, z: d.e.state == .carried ? 22 : 14) },
    ]
}

extension GameScene {

    /// The end gate: a tall chest of drawers that belongs to the counter. The picture is a little deeper than the wall it
    /// stands for and ends in its own shadow, both behind the gate where nobody gets.
    func door(_ key: String, _ e: Entity) {
        let a = assets.art("gate_door"), k = (e.y1 - e.y0) / (a.y1 - a.y0)
        place(key, a.texture, world, x: e.x0 + (a.x0 + a.x1) / 2 * k, y: (e.y0 + e.y1) / 2, w: (a.x1 - a.x0) * k, h: e.y1 - e.y0, z: 4)
    }

    func hpBar(_ key: String, _ e: Entity) {
        if e.dead || !(e.hp > 0) || e.hp >= e.maxHp { return }
        let boss = e.def.boss, w = boss ? 3.2 : max(0.85, min(1.4, e.x1 - e.x0)), h = boss ? 0.3 : 0.2
        let x = (e.x0 + e.x1) * 0.5, y = e.y1 + 0.12 + h / 2
        place(key + ".hp0", assets.art(boss ? "ui_hp_big" : "ui_hp_small").texture, world, x: x, y: y, w: w, h: h, z: 25)
        let room = w - h * 0.5, left = room * e.hp / e.maxHp
        place(key + ".hp1", assets.art("ui_hp_fill").texture, world, x: x - room / 2 + left / 2, y: y, w: left, h: h * 0.56, z: 26)
    }
}
