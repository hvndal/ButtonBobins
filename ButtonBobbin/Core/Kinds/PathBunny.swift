import Foundation

extension Kind {
    static let l2bun = Kind(rawValue: "l2bun")
}

/// The dust bunny of Levels 2 and 3: it keeps to its own stretch of ground (px0 to px1, feet on base).
enum PathBunnyKinds {
    static let all = [
        KindDef(.l2bun, hazard: true, make: { $0.pathBunnyMake($1) }, step: { $0.pathBunnyStep($1) },
                touch: { g, e, _ in if !e.dead && e.state == .hop { g.hit() } },
                onDamage: { g, e, _ in if e.state == .nap { e.state = .hop; e.startleF = g.frame } },
                onKill: { $0.bunnyKill($1, $2) }),
    ]
}

extension Game {

    func pathBunnyMake(_ e: Entity) {
        for key in ["base", "px0", "px1"] { e.num[key] = e.spec.d(key) }
        e.state = .nap
        e.hp = t.d("combat.l2.bunnyHp"); e.maxHp = e.hp
        e.w = enemy("dustBunny.hitPt") * k.pt; e.h = e.w
        e.y = e.num["base"]!
        setBox(e, e.w, e.h)
    }

    func pathBunnyStep(_ e: Entity) {
        if e.dead { return }
        let base = e.num["base"]!
        if e.state == .nap && abs(p.x - e.x) <= enemy("dustBunny.wakeKL") && abs(p.y - base) < 3 {
            e.state = .hop; e.startleF = frame
            sfx("dust-bunny-wheeze")
        }
        if e.state == .hop && !stalled(e) {
            e.t += k.dt
            let dir: Double = p.x < e.x ? -1 : 1
            e.x = max(e.num["px0"]! + 0.4, min(e.num["px1"]! - 0.4, e.x + dir * enemy("dustBunny.walkPtS") * k.pt * k.dt))
            e.y = base + abs(sin(e.t * Double.pi / enemy("dustBunny.hopS"))) * enemy("dustBunny.hopPt") * k.pt
        }
        setBox(e, e.w, e.h)
    }
}
