import SpriteKit
import UIKit

/// Level 1, The Shelf: out of the kitchen drawer, along the painted wall.
@MainActor
enum Level01Painter {
    static let painter = LevelPainter(
        families: [DustBunnyPainter.all, MothPainter.all, CounterPropPainter.all, TeaSetPainter.all, TeapotPainter.all, OldSackPainter.all],
        backdrop: { s, viewL, viewR in
            if viewR > s.t.d("level1.dress.drawerEndX") { s.drawWall() }
            s.drawDrawer(viewL, viewR)
        })
}

extension GameScene {

    func drawDrawer(_ viewL: Double, _ viewR: Double) {
        // The drawer's plum wall carries on above its painted strips when the camera rises.
        let top = (1 - game.k.groundFrac) * game.k.viewH, end = t.d("level1.dress.drawerEndX")
        if viewL < end && game.camBottom + game.k.viewH > top {
            fill("drawerTop", Ink.rgb(0x4a2a4a), world, x0: viewL - 1, y0: top - 0.05, x1: min(end, viewR + 1), y1: game.camBottom + game.k.viewH + 1, z: -29)
        }
        for i in 0..<12 where assets.has("drawer_\(i)") {
            let a = assets.art("drawer_\(i)")
            if a.x1 > viewL && a.x0 < viewR && a.x1 > a.x0 { baked("drawer\(i)", "drawer_\(i)", z: -28) }
        }
    }
}
