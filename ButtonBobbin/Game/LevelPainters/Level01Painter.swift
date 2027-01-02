import SpriteKit
import UIKit

/// Level 1, The Shelf: out of the kitchen drawer, along the painted wall.
@MainActor
enum Level01Painter {
    static let painter = LevelPainter(
        families: [DustBunnyPainter.all, MothPainter.all, CounterPropPainter.all, TeaSetPainter.all, TeapotPainter.all, OldSackPainter.all, surfaces],
        backdrop: { s, viewL, viewR in
            if viewR > s.t.d("level1.dress.drawerEndX") { s.drawShelfWall() }
            s.drawDrawer(viewL, viewR)
        })

    /// The drawer has a wooden floor; the tea set stands on a counter of its own, two rows of drawers high.
    private static let surfaces: [Kind: KindPainter] = [
        .sackFar: KindPainter { _, _ in },                       // drawn by the wall he sits on
        .floor: KindPainter { s, d in
            let end = s.t.d("level1.dress.drawerEndX")
            if d.e.x0 < end {
                s.tiled(d.key + ".w", "drawer_floor_strip", x0: d.e.x0 - 2, x1: end, top: d.e.y1, h: 1, z: 2.3, viewL: d.viewL - 1, viewR: d.viewR + 1)
                s.drawUnder(d.key + ".v", x0: d.e.x0 - 2, x1: end, top: d.e.y1 - 0.96, viewL: d.viewL - 1, viewR: d.viewR + 1)
            }
            s.drawFloor(d.key, d.e, from: max(d.e.x0, end), d.viewL, d.viewR)
        },
        .ledge: KindPainter(shadow: ContactShadow(width: 1.02)) { s, d in
            switch d.e.art {
            case "": s.baked(d.key, "ledge_" + d.e.id, dx: d.e.x0, z: 5)
            case "spout2": return                                // the left end of the high counter
            case "teapot": s.drawTeaCounter(d)
            default: s.baked(d.key, "pot_" + d.e.id, z: 5)
            }
        },
    ]

    /// Where Old Sack sits on the painted wall: wall tile, pixels from the tile's left edge and from its top (660 x 718).
    static let sackShelves: [(tile: Int, x: Double, y: Double)] = [(12, 220, 298), (3, 330, 362)]
}

extension GameScene {

    func drawShelfWall() {
        let alpha = sackFarAlpha
        drawWall { i, left, width in
            guard alpha > 0, let spot = Level01Painter.sackShelves.first(where: { $0.tile == i % 16 }) else { return }
            let a = self.assets.art("sack_far"), h = (a.y1 - a.y0) * Double(self.sc), w = (a.x1 - a.x0) * Double(self.sc)
            self.place("sackFar\(i)", a.texture, self.back, x: left + width * spot.x / 660, y: Double(self.size.height) * (1 - spot.y / 718) + h / 2,
                       w: w, h: h, z: -29, alpha: CGFloat(alpha))
        }
    }

    func drawDrawer(_ viewL: Double, _ viewR: Double) {
        for i in 0..<12 where assets.has("drawer_\(i)") {
            let a = assets.art("drawer_\(i)")
            guard a.x1 > viewL && a.x0 < viewR && a.x1 > a.x0 else { continue }
            baked("drawer\(i)", "drawer_\(i)", z: -28)
            // When the camera rises the planks carry on: the same picture, upside down, on top.
            if game.camBottom + game.k.viewH > a.y1 {
                place("drawerUp\(i)", a.texture, world, x: (a.x0 + a.x1) / 2, y: a.y1 + (a.y1 - a.y0) / 2 - 0.01, w: a.x1 - a.x0, h: a.y1 - a.y0, z: -28.1).yScale = -1
            }
        }
    }

    /// The high counter under the tea set, and on it the great pot whose lid has rolled off.
    func drawTeaCounter(_ d: Drawn) {
        let x0 = game.byId("spout2")?.x0 ?? d.e.x0, h = d.e.y1 - d.e.y0
        let l = assets.art("tea_counter_left"), r = assets.art("tea_counter_right")
        let lw = l.w / l.h * h, rw = r.w / r.h * h, y = (d.e.y0 + d.e.y1) / 2
        place(d.key + ".l", l.texture, world, x: x0 + lw / 2, y: y, w: lw, h: h, z: 5)
        place(d.key + ".r", r.texture, world, x: d.e.x1 - rw / 2, y: y, w: rw, h: h, z: 5.1)
        // Two cabinets to a dresser, then its end and the next one's: one picture over and over would show.
        let a = assets.art("tea_counter"), tw = a.w / a.h * h, last = d.e.x1 - rw + 0.02
        var x = x0 + lw, n = 0
        while x < last - 0.01 {
            if n % 3 == 1 && last - x > rw + lw + tw / 2 {
                place("\(d.key).e\(n)", r.texture, world, x: x + rw / 2, y: y, w: rw + 0.01, h: h, z: 5.1)
                place("\(d.key).b\(n)", l.texture, world, x: x + rw + lw / 2, y: y, w: lw + 0.01, h: h, z: 5.05)
                x += rw + lw
            } else {
                let end = min(x + tw, last)
                tiled("\(d.key).t\(n)", "tea_counter", x0: x, x1: end, top: d.e.y1, h: h, z: 5, viewL: d.viewL - 1, viewR: d.viewR + 1)
                x = end
            }
            n += 1
        }
        let pot = assets.art("tea_pot_far")
        baked(d.key + ".p", "tea_pot_far", dx: d.e.x1 - 1 - pot.x1, dy: d.e.y1, z: 1)
    }
}
