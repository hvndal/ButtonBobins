import Foundation

extension Kind { static let moth = Kind(rawValue: "moth") }

extension Phase {
    static let swoop = Phase("swoop"), knocked = Phase("knocked"), stunned = Phase("stunned"), recover = Phase("recover")
}

/// Moth Ushers: swoop past once; a sneeze cloud knocks one to the ground.
enum MothKinds {
    static let all = [
        KindDef(.moth, hazard: true, make: { $0.mothMake($1) }, step: { $0.mothStep($1) },
                touch: { g, e, _ in if !e.dead && e.state == .swoop { g.hit() } },
                onKill: { g, e, _ in g.popCog(e); e.hidden = true; e.state = .gone },
                onSneeze: { _, e in
                    if e.state != .swoop { return false }
                    e.state = .knocked; e.vy = 0; e.kt = 0; e.hurtF = 6
                    return true
                }),
    ]
}

extension Game {

    func mothBox(_ e: Entity) { e.x0 = e.x - e.w / 2; e.x1 = e.x + e.w / 2; e.y0 = e.y; e.y1 = e.y + e.h }

    func mothStep(_ e: Entity) {
        if e.dead || e.state == .gone || e.state == .wait { return }
        if e.state == .knocked || e.state == .stunned || e.state == .recover { mothKnockStep(e); return }
        if e.state == .idle {
            if p.x < e.trig || (e.band != 0 && p.x > e.trig + e.band) { return }
            e.state = .swoop; e.t = 0; e.sx = p.x + 12; e.x = e.sx; sfx("moth-whirr-loop")
        }
        if stalled(e) { mothBox(e); return }
        e.t += k.dt
        e.x -= enemy("moth.speedPtS") * k.pt * k.dt
        let dd = e.sx - e.x
        e.y = dd <= 8 ? 3.4 - 2.7 * sin(Double.pi * dd / 8) : 3.4
        if e.x < p.x - 14 { e.state = .gone; e.hidden = true; away(e) }
        mothBox(e)
    }

    func mothKnockStep(_ e: Entity) {
        e.kt += k.dt
        e.x -= enemy("moth.speedPtS") * k.pt * enemy("moth.knock.driftFrac") * k.dt
        if e.state == .knocked {
            e.vy -= enemy("moth.knock.fallKLps2") * k.dt; e.y += e.vy * k.dt
            let fl = groundAt(e.x, e.y + 0.1)
            if e.y <= fl { e.y = fl; e.vy = 0; e.state = .stunned; e.kt = 0 }
        } else if e.state == .stunned {
            if e.kt >= enemy("moth.knock.stunS") { e.state = .recover; e.kt = 0; e.y0r = e.y }
        } else {
            let u = min(1, e.kt / enemy("moth.knock.recoverS"))
            e.y = e.y0r + (enemy("moth.knock.recoverToKL") - e.y0r) * u
            if u >= 1 { e.state = .gone; e.hidden = true; away(e); return }
        }
        mothBox(e)
    }

    func mothMake(_ e: Entity) {
        e.state = !e.room.isEmpty ? .wait : .idle
        e.hp = enemy("moth.hp"); e.maxHp = e.hp; e.pepperMult = k.ppHome
        e.w = enemy("moth.hitWPt") * k.pt; e.h = enemy("moth.hitHPt") * k.pt
        e.sx = 0; e.x = 0; e.y = 3; away(e)
    }
}
