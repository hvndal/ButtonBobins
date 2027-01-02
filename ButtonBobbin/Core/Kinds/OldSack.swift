import Foundation

extension Kind {
    static let flour = Kind(rawValue: "flour"), dune = Kind(rawValue: "dune"), sack = Kind(rawValue: "sack")
    static let sackFar = Kind(rawValue: "sackFar"), sleeper = Kind(rawValue: "sleeper")
}

extension Phase {
    static let slump = Phase("slump"), fight = Phase("fight")
}

/// Old Sack, the mid-boss of Level 1, with his flour clouds, the flour dune and the far-off glimpse of him.
enum OldSackKinds {
    static let all = [
        KindDef(.flour, hazard: true, make: { $0.flourMake($1) }, step: { $0.flourStep($1) }, touch: { g, _, _ in g.hit() }),
        KindDef(.dune, make: { _, e in e.on = false }, step: { $0.duneStep($1) }),
        KindDef(.sack, boss: true, make: { $0.sackMake($1) }, step: { $0.sackStep($1) },
                onDamage: { $0.sackHurt($1, $2) }, onKill: { g, _, _ in g.sackKill() }),
        KindDef(.sackFar),
        KindDef(.sleeper),
    ]
}

extension Game {

    func sack(_ p: String) -> Double { k.raw.d("combat.sack." + p) }

    func sackStep(_ e: Entity) {
        if e.dead { return }
        let lockX = sack("arena.lockX"), wakeX = sack("arena.wakeX"), right = sack("arena.rightX0")
        if e.state == .slump {
            if p.x >= wakeX && p.x <= wakeX + sack("arena.bandKL") {
                e.state = .fight; sfx("boss-telegraph"); flags["bossOn"] = 1
                reveal("arenaL"); reveal("arenaR"); flags["camLockX"] = lockX
                flags["camLockX1"] = sack("arena.rightX1")          // a narrow screen follows the pair inside the arena
            }
            return
        }
        if !e.turned && e.hp <= e.maxHp * sack("turnFrac") { e.turned = true; sfx("boss-telegraph"); flags["bossTurn"] = 1; askFreeze("bossPhase") }
        if stalled(e) { return }
        let f: Double = e.turned ? 0.6 : 1
        e.cloudT -= k.dt; e.burpT -= k.dt
        if e.cloudT <= 0 {
            e.cloudT = sack("cloudEveryS") * f; e.n += 1
            let fx = min(right - 0.8, max(lockX + 1.2, p.x + (e.n % 2 != 0 ? 1.6 : -1.6)))
            if let fl = byId("flour\(e.n % 3)") {
                fl.hidden = false; fl.age = 0; fl.x = fx; fl.restY = sack("cloudHangKL"); fl.y = 3.8; setBox(fl, fl.w, fl.h)
            }
        }
        if e.burpT <= 0 {
            e.burpT = e.turned ? sack("burpEveryTurnS") : sack("burpEveryS")
            if let b = byId("burp\(e.n % 4)"), b.state == .wait || b.dead {
                b.hidden = false; b.state = .hop; b.dead = false; b.hp = b.maxHp; b.x = e.x0 - 1; b.y = 0; b.t = 0
                setBox(b, b.w, b.h); sfx("dust-bunny-wheeze")
            }
        }
    }

    func flourStep(_ e: Entity) {
        let dt = k.dt
        e.age += dt
        if e.y > e.restY { e.y -= sack("cloudDropPtS") * k.pt * dt; if e.y < e.restY { e.y = e.restY } }
        if e.age > 4.5 { e.hidden = true; return }
        setBox(e, e.w, e.h)
    }

    func duneStep(_ e: Entity) {
        let dt = k.dt
        if flag("bossDown") { e.on = false; e.rise = 0; e.sink = 0; return }
        if !e.on { if flag("bossTurn") { e.on = true; e.age = 0 }; return }
        e.age += dt
        e.rise = min(1, e.age / sack("dune.riseS"))
        if e.rise >= 1 && p.grounded && p.y < 0.2 && p.x > e.x0 && p.x < e.x1 {
            slowBy(l1("raft.speedMult"), l1("raft.sinkPt"))
            e.sink += dt
            if e.sink >= sack("dune.sinkS") { e.sink = 0; hit() }
        } else { e.sink = max(0, e.sink - 2 * dt) }
    }

    func flourMake(_ e: Entity) { e.age = 0; e.w = sack("cloudWidthPt") * k.pt; e.h = sack("cloudHeightPt") * k.pt; setBox(e, e.w, e.h) }

    func sackMake(_ e: Entity) {
        e.hp = sack("hp"); e.maxHp = e.hp; e.state = .slump; e.t = 0; e.cloudT = 1.4; e.burpT = 3.0
        e.pepperMult = sack("weakMult") * k.ppBossMult
        e.flickMult = sack("flickMult")
    }

    func sackHurt(_ e: Entity, _ why: String) {
        if !e.staggered && why == "pepper" && e.state == .fight {
            e.staggered = true; e.stallUntil = max(e.stallUntil, frame + Int((sack("staggerS") * k.fps).rounded()))
        }
    }

    func sackKill() {
        flags["bossDown"] = 1
        byId("gate")?.hidden = true
        for i in 0..<3 { byId("flour\(i)")?.hidden = true }
        for j in 0..<4 { byId("burp\(j)")?.hidden = true }
        if let du = byId("dune") { du.on = false; du.rise = 0; du.sink = 0 }
        openCard(.freed)
        cardQueue.append(.sneeze)
    }
}
