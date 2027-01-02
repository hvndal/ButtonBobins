import Foundation

extension Kind {
    static let ladle = Kind(rawValue: "ladle"), fling = Kind(rawValue: "fling"), jet = Kind(rawValue: "jet")
    static let tap = Kind(rawValue: "tap"), bridge = Kind(rawValue: "bridge")
}

/// The Ladle, the mid-boss of Level 2, with the suds it flings, the tap it slams open at half health, the jet from it, and
/// the bridge it bows into when freed.
enum LadleKinds {
    static let all = [
        KindDef(.ladle, hazard: true, killShake: 3, boss: true, make: { $0.ladleMake($1) }, step: { $0.ladleStep($1) },
                touch: { g, e, _ in if !e.dead && e.state == .fight { g.hit() } },
                onDamage: { $0.ladleHurt($1, $2) }, onKill: { g, _, _ in g.ladleFreed() }),
        KindDef(.fling, hazard: true, step: { $0.flingStep($1) }, touch: { g, e, _ in g.hit(); e.hidden = true }),
        KindDef(.jet, hazard: true, step: { $0.jetStep($1) }, touch: { g, _, _ in g.hit(ignoreDodge: true) }),
        KindDef(.tap),
        KindDef(.bridge, solid: true),
    ]
}

extension Game {

    func ladle(_ p: String) -> Double { k.raw.d("combat.ladle." + p) }

    func ladleMake(_ e: Entity) {
        e.hp = ladle("hp"); e.maxHp = e.hp; e.num["crossbowMult"] = ladle("weakMult")
        e.state = .slump
        e.num["flingT"] = 1.6; e.num["jetT"] = ladle("jet.everyS")
        e.w = 2.6; e.h = 1.9; e.x = e.cx; e.y = e.baseY + 0.15
        setBox(e, e.w, e.h)
    }

    func ladleStep(_ e: Entity) {
        if e.dead { return }
        if e.state == .slump {
            if p.x >= e.spec["wakeX"].num ?? 0 { e.state = .fight; flags["bossOn"] = 1; sfx("boss-telegraph") }
            return
        }
        let tell = ladle("jet.telegraphS")
        if !e.turned && e.hp <= e.maxHp * ladle("turnFrac") {
            e.turned = true; e.num["jetT"] = tell + 0.4
            flags["bossTurn"] = 1; sfx("tap-open"); askFreeze("bossPhase")
        }
        if stalled(e) { setBox(e, e.w, e.h); return }
        e.t += k.dt
        // A bell's swing; `open` is the clang at each end.
        e.u = sin(2 * Double.pi * e.t / (ladle("swingBeats") * levelCycleBeatS))
        e.x = e.cx + ladle("swingAmpKL") * e.u; e.y = e.baseY + 0.15 + 1.2 * e.u * e.u
        setBox(e, e.w, e.h)
        if abs(e.u) > 0.97 && !e.open { e.open = true; sfx("ladle-bell") } else if abs(e.u) < 0.9 { e.open = false }
        // After the turn the jet and the flings take turns.
        let jet = byId("jet")
        var flingT = e.num["flingT"] ?? 0, jetT = e.num["jetT"] ?? 0
        if e.turned && (jetT <= tell + 0.8 || jet?.hidden == false) { flingT = max(flingT, 0.3) }
        flingT -= k.dt
        if flingT <= 0 {
            flingT = e.turned ? ladle("flingEveryTurnS") : ladle("flingEveryS"); e.n += 1
            if let f = byId("fling\(e.n % 3)"), f.hidden {
                f.hidden = false; f.u = 0; f.sx = e.x; f.cx = e.y + 0.9; f.dx = p.x; f.dy = p.y + 0.6
                f.x0 = f.sx - 0.45; f.x1 = f.sx + 0.45; f.y0 = f.cx - 0.45; f.y1 = f.cx + 0.45
                e.f0 = frame                     // the throwing pose
                sfx("suds-fling")
            }
        }
        if e.turned {
            jetT -= k.dt
            if jetT <= tell { flags["tapShake"] = 1 }
            if jetT <= 0 {
                jetT = ladle("jet.everyS"); flags["tapShake"] = nil
                if let jet, jet.hidden { jet.hidden = false; jet.x = jet.spec["startX"].num ?? 0; sfx("jet-sweep") }
            }
        }
        e.num["flingT"] = flingT; e.num["jetT"] = jetT
    }

    /// The first toothpick pins its handle.
    func ladleHurt(_ e: Entity, _ why: String) {
        if !e.staggered && (why == "crossbow" || why == "splinter") {
            e.staggered = true; e.stallUntil = frame + Int((ladle("staggerS") * k.fps).rounded())
        }
    }

    func ladleFreed() {
        flags["bossDown"] = Double(frame); flags["tapShake"] = nil
        reveal("bridge")
        for i in 0..<3 { byId("fling\(i)")?.hidden = true }
        byId("jet")?.hidden = true
        sfx("ladle-bell")
    }

    /// From (sx, cx) in an arc to (dx, dy), where the pair stood.
    func flingStep(_ e: Entity) {
        e.u += k.dt / ladle("flingFlightS")
        if e.u >= 1 { e.hidden = true; return }
        e.x = e.sx + (e.dx - e.sx) * e.u; e.y = e.cx + (e.dy - e.cx) * e.u + 4 * 3.6 * e.u * (1 - e.u)
        let r = ladle("flingRadiusKL") * 0.5
        e.x0 = e.x - r; e.x1 = e.x + r; e.y0 = e.y - r; e.y1 = e.y + r
    }

    func jetStep(_ e: Entity) {
        let floor = e.spec["fy"].num ?? 0
        e.x += ladle("jet.speedKLs") * k.dt
        e.x0 = e.x; e.x1 = e.x + ladle("jet.widthKL"); e.y0 = floor; e.y1 = floor + ladle("jet.heightKL")
        if e.x > e.spec["endX"].num ?? 0 { e.hidden = true }
    }
}
