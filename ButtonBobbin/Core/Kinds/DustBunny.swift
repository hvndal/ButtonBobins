import Foundation

extension Kind {
    static let dbun = Kind(rawValue: "dbun"), dbunBig = Kind(rawValue: "dbunBig")
}

extension Phase {
    static let nap = Phase("nap"), hop = Phase("hop")
}

/// Dust bunnies: nap, wake, hop at the pair. The big one belongs to the lock-rooms.
enum DustBunnyKinds {
    static let all = [bunny(.dbun, shake: 1), bunny(.dbunBig, shake: 3)]

    private static func bunny(_ kind: Kind, shake: Double) -> KindDef {
        KindDef(kind, hazard: true, killShake: shake, make: { $0.bunnyMake($1) }, step: { $0.bunnyStep($1) },
                touch: { g, e, _ in if !e.dead && e.state != .wait && e.state != .nap { g.hit() } },
                onDamage: { g, e, _ in if e.state == .nap { e.state = .hop; e.startleF = g.frame } },
                onKill: { $0.bunnyKill($1, $2) })
    }
}

extension Game {

    func bunnyStep(_ e: Entity) {
        if e.dead { return }
        let big = e.k == .dbunBig
        if e.state == .wait {
            if e.wave, let mf = flags["millF"], Double(frame) >= mf + t.d("combat.pepper.bunniesAfterS") * k.fps, p.x >= e.x - 14 {
                e.state = .hop; e.x = p.x + 11 + e.slot * 2.2; setBox(e, e.w, e.h)
                sfx("dust-bunny-wheeze")
            }
            return
        }
        if e.state == .nap && abs(p.x - e.x) <= enemy("dustBunny.wakeKL") { e.state = .hop; e.startleF = frame; sfx("dust-bunny-wheeze") }
        if e.state == .hop && !stalled(e) {
            e.t += k.dt
            let dir: Double = p.x < e.x ? -1 : 1
            e.x += dir * (big ? l1("lockRoom.heavy.walkPtS") : enemy("dustBunny.walkPtS")) * k.pt * k.dt
            let hopS = big ? l1("lockRoom.heavy.hopS") : enemy("dustBunny.hopS")
            let hopPt = big ? l1("lockRoom.heavy.hopPt") : enemy("dustBunny.hopPt")
            e.y = groundAt(e.x, 1.6) + abs(sin(e.t * Double.pi / hopS)) * hopPt * k.pt
        }
        setBox(e, e.w, e.h)
    }

    func bunnyMake(_ e: Entity) {
        let big = e.k == .dbunBig
        let sc = big ? l1("lockRoom.heavy.scale") : 1
        e.state = (e.wave || e.burp || !e.room.isEmpty) ? .wait : .nap
        e.hp = big ? l1("lockRoom.heavy.hp") : enemy("dustBunny.hp"); e.maxHp = e.hp; e.pepperMult = k.ppHome
        e.w = enemy("dustBunny.hitPt") * k.pt * sc; e.h = e.w; e.y = 0; setBox(e, e.w, e.h)
        if e.state == .wait { away(e) }
    }

    func bunnyKill(_ e: Entity, _ why: String) {
        popCog(e); e.hidden = true
        events.append(.burst(x: (e.x0 + e.x1) * 0.5, y: e.y0, h: e.y1 - e.y0, pepper: why == "pepper", big: e.k == .dbunBig))
    }
}
