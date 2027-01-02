import SpriteKit
import UIKit

/// Moth Ushers.
@MainActor
enum MothPainter {
    static let all: [Kind: KindPainter] = [
        .moth: KindPainter(shadow: ContactShadow(width: 0.9, z: 11, moves: true)) { s, d in
            if d.e.state == .idle || d.e.state == .wait { return }
            let down = d.e.state == .knocked || d.e.state == .stunned
            let dd = d.e.sx - d.e.x, dive = !down && dd > 0.4 && dd <= 4.2
            let name = dive ? (dd < 1.4 ? "moth_dive_1" : "moth_dive_2")
                : (s.settings.reduceShake || down || Int(d.e.t / s.t.d("render.art.mothFlapS")) % 2 == 0 ? "moth_flap_1" : "moth_flap_2")
            let mh = d.e.h * s.t.d("level1.dress.mothArtScale")
            s.figure(d.key, name, cx: d.cx, feet: (d.e.y0 + d.e.y1) / 2 - mh / 2, height: mh, z: 12, flip: !dive,
                  alpha: d.e.hurtF > 0 && !s.settings.reduceFlashing ? 0.6 : 1, rotation: down ? -1.2 : 0)
            s.hpBar(d.key, d.e)
        },
    ]
}
