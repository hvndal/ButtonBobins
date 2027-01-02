import SpriteKit
import UIKit

/// The soft shadow where a thing meets what it stands on.
struct ContactShadow {
    /// Width against the box of the thing, or in KL when `fixed`.
    var width: Double
    var fixed = false
    /// Just under the thing it belongs to.
    var z: CGFloat = 4.8
    /// Things that hop or fly: the shadow stays on the ground below, smaller and fainter the higher they are.
    var moves = false
}

/// Numbers are in tuning `render.shadow`; the pictures carry their own colour: cool on wood, warm on the cream tiles.
extension GameScene {

    func drawShadows(_ viewL: Double, _ viewR: Double) {
        let solids = game.ents.filter { $0.solid && !$0.hidden && $0.x1 > viewL - 4 && $0.x0 < viewR + 4 }
        for (i, e) in game.ents.enumerated() where !e.hidden && e.x1 > viewL - 2 && e.x0 < viewR + 2 {
            guard let s = painter.kinds[e.k]?.shadow, !(s.moves && (e.state == .wait || e.state == .idle || e.state == .carried || e.dead)) else { continue }
            shadow("s\(i)", x: (e.x0 + e.x1) / 2, feet: e.y0, width: s.fixed ? s.width : (e.x1 - e.x0) * s.width, z: s.z, moves: s.moves, solids, except: e)
        }
        // The sneeze throws the pair in an arc of its own (HeroLayer); they have no shadow while it does.
        if game.sneezeU == 0 { shadow("s.pair", x: game.p.x, feet: game.p.y, width: t.d("render.shadow.pairKL"), z: 11, moves: true, solids) }
    }

    private func shadow(_ key: String, x: Double, feet: Double, width: Double, z: CGFloat, moves: Bool, _ solids: [Entity], except: Entity? = nil) {
        var ground = feet, tiles = false, found = false
        for s in solids where s !== except && s.x0 <= x && s.x1 >= x && s.y1 <= feet + 0.1 && (!found || s.y1 > ground) {
            ground = s.y1; tiles = s.k == .floor; found = true
        }
        if moves && !found { return }
        let up = moves ? max(0, feet - ground) / t.d("render.shadow.fadeKL") : 0
        if up >= 1 { return }
        let w = width * max(t.d("render.shadow.minScale"), 1 - up)
        place(key, assets.art(tiles ? "shadow_contact_warm" : "shadow_contact").texture, world, x: x, y: ground,
              w: w, h: min(w * t.d("render.shadow.squash"), 0.42), z: z, alpha: CGFloat(1 - up))
    }
}
