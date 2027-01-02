import SpriteKit
import UIKit

/// Level 2, Sink or Swim: the plate rack and tile ledges over the sink, in front of the wet wall, up to the window.
@MainActor
enum Level02Painter {
    static let painter = LevelPainter(
        families: [SinkRackPainter.all, SinkFoePainter.all, SinkZonePainter.all, LadlePainter.all],
        backdrop: { s, _, _ in
            s.drawSinkWall()
            s.drawSinkCrumbs()
        })
}

extension GameScene {

    /// The painted wall: four pictures wide, which repeat, and four high. It moves at half the camera's speed across, and
    /// up by as much as brings the window row into the frame at the Ladle's ledge.
    func drawSinkWall() {
        let first = assets.art("sinkwall_0_0"), tw = first.x1 - first.x0, th = first.y1 - first.y0, rows = 4, cols = 4
        let ground = game.k.groundFrac * game.k.viewH
        let ledge = game.byId("ladle")?.baseY ?? 30, feet = t.d("camera.climb.feetFrac") * game.k.viewH
        let left = game.camX * 0.5, low = max(0, game.camBottom + ground) * (Double(rows - 1) * th / (ledge - feet + ground))
        let i0 = Int(floor(left / tw)), j0 = min(rows - 1, Int(floor(low / th)))
        for j in j0...min(rows - 1, j0 + 1) {
            var i = i0
            while Double(i) * tw < left + game.viewW {
                let a = assets.art("sinkwall_\(j)_\(((i % cols) + cols) % cols)"), k = Double(sc)
                place("sinkwall\(j).\(i - i0)", a.texture, back, x: (Double(i) * tw + tw / 2 - left) * k, y: (Double(j) * th + th / 2 - low) * k,
                      w: tw * k + 1, h: th * k + 1, z: -30)
                i += 1
            }
        }
    }

    /// A burnt crust flying apart after the Headbutt Dash went through it.
    func drawSinkCrumbs() {
        let life = t.d("headbutt.crumbFrames") * 4
        for (i, e) in game.ents.enumerated() where e.k == .burnt && e.hidden {
            let age = Double(game.frame) - (e.num["smashF"] ?? -1e9)
            if age < 0 || age >= life { continue }
            let u = age / life, seconds = age / game.k.fps
            for n in 0..<12 {
                // A fixed fan, so a replay looks the same each time.
                let spread = (Double(n * 7 % 12) + 0.5) / 12, side = Double(n * 5 % 12) / 11 - 0.5
                let x = (e.x0 + e.x1) / 2 + side * (e.x1 - e.x0) + game.p.hb.dir * (2 + 4 * spread) * seconds
                let y = e.y0 + (e.y1 - e.y0) * spread + (3 + 2 * side) * seconds - 11 * seconds * seconds
                let a = assets.art("crumb_\(n % 3)"), size = n < 4 ? 1.5 : 1.0
                place("crumb\(i).\(n)", a.texture, world, x: x, y: y, w: (a.x1 - a.x0) * size, h: (a.y1 - a.y0) * size, z: 21,
                      alpha: CGFloat(min(1, 3 * (1 - u))), rotation: settings.reduceShake ? 0 : age * 0.12 * (side < 0 ? -1 : 1))
            }
        }
    }

    /// A ledge of any length from three pictures: a left end, a piece that repeats, a right end. Only what is in view.
    func sinkLedge(_ d: Drawn, _ name: String, x0: Double, x1: Double, top: Double, z: CGFloat = 5, thick: Double = 1) {
        let l = assets.art(name + "_l"), m = assets.art(name + "_m"), r = assets.art(name + "_r")
        let lw = l.x1 - l.x0, mw = m.x1 - m.x0, rw = r.x1 - r.x0
        let n = max(1, Int(((x1 - x0 - lw - rw) / mw).rounded())), k = (x1 - x0) / (lw + Double(n) * mw + rw)
        func piece(_ key: String, _ a: Assets.Art, _ from: Double, _ w: Double) {
            if from > d.viewR + 1 || from + w < d.viewL - 1 { return }
            place("\(d.key).\(key)", a.texture, world, x: from + w / 2, y: top + (a.y0 + a.y1) / 2 * thick, w: w + 0.01, h: (a.y1 - a.y0) * thick, z: z)
        }
        piece("l", l, x0, lw * k)
        for i in 0..<n { piece("m\(i)", m, x0 + (lw + Double(i) * mw) * k, mw * k) }
        piece("r", r, x1 - rw * k, rw * k)
    }
}
