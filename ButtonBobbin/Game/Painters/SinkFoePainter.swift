import SpriteKit
import UIKit

/// The bunnies on their pads, Usher snipers and their suds, forks and drips.
@MainActor
enum SinkFoePainter {
    static let all: [Kind: KindPainter] = DustBunnyPainter.all.merging([
        .l2bun: KindPainter { s, d in DustBunnyPainter.all[.dbun]?.draw(s, d) },
        .usher: KindPainter { s, d in
            // Wings beating at its post, the torch up through the wind-up; it turns to face the pair.
            let e = d.e, beat = !s.settings.reduceShake && Int(e.t / s.t.d("render.art.mothFlapS")) % 2 == 1
            let h = e.h * s.t.d("level1.dress.mothArtScale")
            s.figure(d.key, e.open ? "moth_torch" : (beat ? "moth_flap_2" : "moth_flap_1"), cx: d.cx, feet: e.y0 + 0.4 - h / 2, height: h, z: 12,
                     flip: s.game.p.x < d.cx, alpha: e.hurtF > 0 && !s.settings.reduceFlashing ? 0.6 : 1)
            s.hpBar(d.key, e)
        },
        .ubolt: KindPainter { s, d in s.baked(d.key, "sud_shot", dx: d.e.x, dy: d.e.y, z: 13) },
        // Forks and drips wait with no box at all, so they look at the view themselves.
        .fork: KindPainter(everywhere: true) { s, d in
            let e = d.e
            if e.x < d.viewL - 1 || e.x > d.viewR + 1 { return }
            s.baked(d.key, e.on ? "fork" : (e.open ? "fork_tell" : "fork_low"), dx: e.x, dy: e.baseY - 0.02, z: 4.5)
        },
        .drip: KindPainter(everywhere: true) { s, d in
            let e = d.e
            if e.x < d.viewL - 2 || e.x > d.viewR + 2 { return }
            if e.state == .dropping { s.baked(d.key, "drop", dx: e.x, dy: e.y, z: 13) }
            else if e.state == .splash { s.baked(d.key + ".s", e.u < 0.6 ? "splash_0" : "splash_1", dx: e.x, dy: e.baseY, z: 13) }
            else { s.baked(d.key + ".h", "drop_hang", dx: e.x, dy: e.baseY + e.lift, z: 13) }
        },
    ], uniquingKeysWith: { _, new in new })
}
