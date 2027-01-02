import SpriteKit
import UIKit

/// The brothers in the moves of Levels 4 to 15, from the single drawings there are: hanging, clinging, a Toss, a Breakaway,
/// Button alone. The simulation says what they do (`p.m.act`, `toss`, `away`, `solo`); better drawings come in under the same names.
extension GameScene {

    /// Draws the brothers if they are in one of those moves. False: HeroLayer draws the pair as usual.
    func drawMoves(x: Double, y: Double, body: Double) -> Bool {
        let g = game, p = g.p, flip = p.facing < 0, still = settings.reduceShake
        guard g.head.own else { return false }
        if let t = g.toss { drawToss(t, x: x, y: y, body: body); return true }
        if g.solo || g.away != nil {
            drawButtonAlone(x: x, y: y, body: body)
            if let a = g.away { drawAway(a) }
            return true
        }
        switch p.m.act {
        case .rope, .zip, .cling, .climb, .slide, .mantle:
            let moving = p.m.act == .climb || (p.m.act == .rope && abs(p.vy) + abs(p.m.offY) > 0)
            let bob = still || !moving ? 0 : 0.05 * sin(g.simT * 18)
            let lean = p.m.act == .zip ? -0.25 * p.facing : 0
            figure("pair", "button_hang", cx: x, feet: y + bob, height: body, z: 20, flip: flip, rotation: lean)
            figure("partner", "bobbin_hop", cx: x - p.facing * 0.3, feet: y + 0.45 + bob, height: 1, z: 19.5, flip: !flip && p.m.act != .zip && p.m.act != .rope)
            return true
        default: return false
        }
    }

    private func drawButtonAlone(x: Double, y: Double, body: Double) {
        let p = game.p, flip = p.facing < 0
        let name: String
        if p.held >= 0 || p.m.act == .climb || p.m.act == .cling || p.m.act == .mantle || p.m.act == .slide || !p.grounded { name = "button_hang" }
        else if abs(p.vx) > 1e-6 { name = Int(p.phase) % 2 == 0 ? "button_walk_1" : "button_walk_2" }
        else { name = "button_dare_1" }
        figure("pair", name, cx: x, feet: y, height: body, z: 20, flip: flip, rotation: p.hb.ph == 1 ? -0.9 * p.facing : 0)
    }

    private func drawToss(_ t: Toss, x: Double, y: Double, body: Double) {
        let flip = game.p.facing < 0
        switch t.ph {
        case .climb:
            // Bobbin holds on above, his scarf hangs down, Button climbs it.
            fill("scarf", Ink.coral, world, x0: t.fromX - 0.07, y0: y + body * 0.6, x1: t.fromX + 0.07, y1: t.y + 0.3, z: 19.2)
            figure("partner", "bobbin_tug_1", cx: t.x, feet: t.y, height: 1, z: 19.5, flip: flip)
            figure("pair", "button_hang", cx: x, feet: y, height: body, z: 20, flip: flip)
        case .up, .back:
            figure("pair", "button_carry_1", cx: x, feet: y, height: body, z: 20, flip: flip)
            figure("partner", t.ph == .up ? "bobbin_hop" : "bobbin_flutter", cx: t.x, feet: t.y, height: 1, z: 20.5, flip: flip)
        }
    }

    private func drawAway(_ a: Away) {
        let g = game, since = Double(g.frame - a.hitF) / g.k.fps
        let turn = settings.reduceShake || a.left < 51 ? 0 : g.simT * 14
        figure("partner", "bobbin_flutter", cx: a.x, feet: a.y - 0.5, height: 1, z: 24, flip: g.ents[a.target].x0 < g.p.x, rotation: turn)
        if since >= 0 && since < 0.16 { placed("awayhit", "fx_hit_\(1 + min(3, Int(since / 0.04)))", x: a.x, y: a.y, z: 25, scale: 1.3, alpha: settings.reduceFlashing ? 0.6 : 1) }
    }
}
