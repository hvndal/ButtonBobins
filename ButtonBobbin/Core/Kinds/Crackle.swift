import Foundation

extension Kind {
    static let crackle = Kind(rawValue: "crackle"), l3mortar = Kind(rawValue: "l3mortar"), l3whip = Kind(rawValue: "l3whip")
    static let l3burner = Kind(rawValue: "l3burner"), l3knot = Kind(rawValue: "l3knot"), l3tray = Kind(rawValue: "l3tray")
}

extension Phase {
    static let crSleep = Phase("sleep"), crFight = Phase("crFight"), crTrans = Phase("trans"), crPursuit = Phase("pursuit")
    static let crStand = Phase("stand"), crFreed = Phase("freed")
    static let mortarFly = Phase("mortarFly"), mortarBlast = Phase("mortarBlast")
    static let whipTell = Phase("whipTell"), whipActive = Phase("whipActive")
    static let burnerGlow = Phase("burnerGlow"), burnerHot = Phase("burnerHot")
    static let trayDown = Phase("trayDown"), trayUp = Phase("trayUp")
}

/// Ol' Crackle, the toaster (web-playtest/level3.js). Popping Mad: toast mortars from three slots, and a cube or an EX into an
/// open slot jams him. Hot Pursuit: ride the egg timer behind him and jump the cord. The Lever: burners 1, 2, 3, egg cups to
/// ride up, three knots to headbutt and a crumb tray that a thrown cube knocks down. Pepper in the vent makes him sneeze away
/// his next move, once a phase. Freed, the golden slice covers the shaft.
///
/// Idle mortars, whip and burners are `.idle`, which is also what keeps Hazard Outlines off them.
enum CrackleKinds {
    static let all = [
        KindDef(.crackle, solid: true, killShake: 3, boss: true, make: { $0.crackleMake($1) }, step: { $0.crackleStep($1) },
                onDamage: { $0.crackleHurt($1, $2) }, onKill: { g, e, _ in g.crackleFreed(e) }),
        KindDef(.l3mortar, hazard: true, make: { _, e in e.state = .idle; e.hidden = true }, step: { $0.mortarStep($1) },
                touch: { g, e, _ in if e.state == .mortarBlast { g.hit() } }),
        KindDef(.l3whip, hazard: true, make: { _, e in e.state = .idle; e.hidden = true },
                touch: { g, e, _ in if e.state == .whipActive { g.hit() } }),
        KindDef(.l3burner, hazard: true, make: { _, e in e.state = .idle }, touch: { g, e, _ in if e.state == .burnerHot { g.hit() } }),
        KindDef(.l3knot, make: { _, e in e.hp = 100; e.maxHp = 100 },
                onDamage: { g, e, why in
                    if why == "headbutt" || why == "purr-dash" { g.damage(e, e.hp, "knot", noPips: true) } else { e.hp = e.maxHp }
                }, onKill: { g, e, _ in g.knotCut(e) }),
        KindDef(.l3tray, solid: true, boss: true, make: { $0.trayMake($1) }, step: { $0.trayStep($1) }, onDamage: { $0.trayHurt($1, $2) }),
    ]
}

/// Where things stand, in KL: layout anchors of level3.js, which the level JSON does not carry (Level3Tests checks them
/// against its gates and floors).
enum CrackleStage {
    static let a1 = 205.0, a3 = a1 + 106.6          // left edges of the first arena and of the stove
    static let body1 = a1 + 6.1, body3 = a3 + 6.4   // his left edge in each
    static let bodyW = 4.0, bodyH = 3.1, arenaW = 10.4
    static func slotX(_ e: Entity, _ i: Int) -> Double { e.x0 + 0.9 + Double(i) * 1.1 }
}

/// A slot of the toaster, kept in `num` as s0 to s2.
enum CrackleSlot { static let shut = 0.0, glow = 1.0, open = 2.0, jammed = 3.0 }

extension Entity {
    /// A number that is 0 until it is set.
    fileprivate func n(_ key: String) -> Double { num[key] ?? 0 }
}

extension Game {

    private typealias Stage = CrackleStage
    private func cr(_ s: Double) -> Double { (s * k.fps).rounded() }
    private func cs(_ path: String) -> Double { cr(crackleT(path)) }
    private var crackleP2: Double { (crackleT("hp") * crackleT("phase2Frac")).rounded() }
    private var crackleP3: Double { (crackleT("hp") * crackleT("phase3Frac")).rounded() }
    private var knotTotal: Int { Int(crackleT("lever.knots")) }

    private func crackleBox(_ e: Entity) { e.x1 = e.x0 + Stage.bodyW; e.y0 = 0; e.y1 = Stage.bodyH }
    /// Holds the camera on an arena from its left edge; a screen narrower than the arena (iPad) follows the pair inside it.
    private func crackleLock(_ x: Double?) { flags["camLockX"] = x; flags["camLockX1"] = x.map { $0 + Stage.arenaW } }
    private func crackleGate(_ id: String, _ on: Bool) { byId(id)?.hidden = !on }

    // MARK: - Crackle

    func crackleMake(_ e: Entity) {
        e.hp = crackleT("hp"); e.maxHp = e.hp; e.pepperMult = crackleT("weakMult")
        e.state = .crSleep; e.phase = 1
        e.num = ["floorHp": crackleP2, "lastJam": -1e9]
        e.x0 = Stage.body1
        crackleBox(e)
    }

    private func crackleVolleys(_ e: Entity) -> Bool { e.state == .crFight || (e.state == .crStand && e.phase == 2) }

    func crackleStep(_ e: Entity) {
        let timer = byId("timer")
        timer?.dx = 0
        if e.dead { return }
        if e.n("sneezeF") > 0 { e.num["sneezeF"]! -= 1 }

        // Wake at the first arena. A start part-way along, past it, meets him at the stove.
        if e.state == .crSleep {
            if p.x >= Stage.a1 + 0.2 && p.x < Stage.a1 + 9 {
                e.state = .crFight; e.phase = 1; e.x0 = Stage.body1; e.num["vt"] = 1.2; e.num["floorHp"] = max(crackleP2, 1)
                crackleLock(Stage.a1); crackleGate("gate1", true); crackleGate("gate2", true)
                sfx("boss-telegraph")
            } else if p.x >= Stage.a3 + 0.4 {
                e.state = .crStand; e.phase = 2; e.x0 = Stage.body3; e.num["vt"] = 1.2; e.num["floorHp"] = crackleP3; e.solid = true
                crackleLock(Stage.a3); crackleGate("gate3", true)
            }
            crackleBox(e)
            return
        }

        if e.state == .crFight && e.phase == 1 && e.hp <= crackleP2 {
            e.state = .crTrans
            crackleTo(e, phase: 2)
            e.num["floorHp"] = crackleP3; e.solid = false; e.num["go"] = 0
            crackleLock(nil); crackleGate("gate1", false); crackleGate("gate2", false)
        }
        let atStove = p.x >= Stage.a3 + 0.4
        if e.state == .crStand && e.phase == 2 && e.hp <= crackleP3 && atStove {
            e.state = .crTrans
            crackleTo(e, phase: 3)
            e.num["floorHp"] = crackleP3
            crackleLock(Stage.a3); crackleGate("gate3", true)
        }
        if e.state == .crStand && e.phase == 2 && atStove && !flag("camLockX") { crackleLock(Stage.a3); crackleGate("gate3", true) }
        let held = stalled(e)

        if e.state == .crTrans {
            e.t += k.dt
            if e.t >= crackleT("transitionS") {
                e.t = 0
                if e.phase == 2 { pursuitBegin(e, timer) } else { leverBegin(e) }
            }
            crackleBox(e)
            return
        }

        if crackleVolleys(e) && !held {
            e.num["vt", default: 0] -= k.dt
            if e.n("vt") <= 0 {
                e.num["vt"] = crackleT("volley.everyS")
                if e.n("skip") != 0 { e.num["skip"] = 0 } else { volleyBegin(e) }
            }
            slotsTick(e)
        }
        if e.state == .crPursuit { pursuitTick(e, timer, held) }

        if let timer, !timer.hidden {                    // the pats ride the timer's top
            for (q, off) in [0.6, 3.3].enumerated() {
                guard let pat = byId("pat\(q)") else { continue }
                pat.x0 = timer.x0 + off; pat.x1 = pat.x0 + crackleT("pursuit.butterPatWKL"); pat.y0 = timer.y1; pat.y1 = timer.y1 + 0.1
            }
        }

        if e.state == .crStand && e.phase == 3 {
            if !held { burnersTick(e) }
            if e.hp < e.n("floorHp") && e.hp > 0 { e.hp = e.n("floorHp") }
        }
        crackleBox(e)
    }

    private func crackleTo(_ e: Entity, phase: Double) {
        e.phase = phase; e.t = 0; e.num["skip"] = 0
        for i in 0..<3 { e.num["s\(i)"] = 0; e.num["d\(i)"] = 0 }
        askFreeze("bossPhase")
        sfx("boss-telegraph")
    }

    func crackleHurt(_ e: Entity, _ why: String) {
        if why == "cube" || why == "ex" || why == "splinter" { crackleJam(e) }
        if why == "pepper" { crackleSneeze(e) }
        if e.hp < e.n("floorHp") { e.hp = e.n("floorHp") }
    }

    func crackleFreed(_ e: Entity) {
        e.state = .crFreed; e.solid = false; e.hp = 0
        crackleLock(nil)
        for id in ["gate1", "gate2", "gate3"] { crackleGate(id, false) }
        for i in 0..<3 {
            byId("burn\(i + 1)")?.state = .idle
            byId("knot\(i)")?.hidden = true
            if let m = byId("mortar\(i)") { m.state = .idle; m.hidden = true; away(m) }
        }
        if let tray = byId("tray") { trayDrop(tray) }
        flags["trayOn"] = nil
        byId("slice")?.hidden = false
        if hits == 0 { reveal("r_nobells") }
        if flag("jam3") { reveal("r_jam3") }
        sfx("toaster-ding")
        openCard(.freed)
    }

    // MARK: - the slots

    private func volleyBegin(_ e: Entity) {
        e.num["jamN"] = 0
        for i in 0..<3 { e.num["s\(i)"] = CrackleSlot.shut; e.num["d\(i)"] = cr(Double(i) * crackleT("volley.slotStaggerS")) + 1 }
    }

    private func slotsTick(_ e: Entity) {
        for i in 0..<3 {
            let s = e.n("s\(i)")
            if s == CrackleSlot.shut && e.n("d\(i)") > 0 {
                e.num["d\(i)"]! -= 1
                if e.n("d\(i)") == 0 { e.num["s\(i)"] = CrackleSlot.glow; e.num["t\(i)"] = cs("volley.glowS") }
            } else if s == CrackleSlot.glow {
                e.num["t\(i)"]! -= 1
                if e.n("t\(i)") <= 0 { mortarFire(e, i); e.num["s\(i)"] = CrackleSlot.open; e.num["t\(i)"] = cs("volley.openAfterFireS") }
            } else if s == CrackleSlot.open {
                e.num["t\(i)"]! -= 1
                if e.n("t\(i)") <= 0 { e.num["s\(i)"] = CrackleSlot.shut }
            }
        }
    }

    private func crackleJam(_ e: Entity) {
        if !crackleVolleys(e) || Double(frame) - e.n("lastJam") < cr(0.35) { return }
        if lastHit.y < e.y0 + 0.9 { return }             // the slots are along the top: a hit on his feet does not reach them
        func first(_ s: Double) -> Int? { (0..<3).first { e.n("s\($0)") == s } }
        guard let slot = first(CrackleSlot.glow) ?? first(CrackleSlot.open) else { return }
        e.num["lastJam"] = Double(frame)
        e.num["s\(slot)"] = CrackleSlot.jammed
        e.stallUntil = frame + Int(cs("jamS"))
        e.num["jamN", default: 0] += 1
        sfx("caramel-jam")
        if e.n("jamN") >= 3 { flags["jam3"] = 1 }
    }

    private func crackleSneeze(_ e: Entity) {
        let key = "sz\(Int(e.phase))"
        if e.n(key) != 0 { return }
        if lastHit.x > e.x0 + 1.4 || lastHit.y < 0.2 || lastHit.y > Stage.bodyH - 0.5 { return }     // the vent is low on his front
        e.num[key] = 1; e.num["skip"] = 1
        e.stallUntil = frame + Int(cs("sneezeStallS")); e.num["sneezeF"] = cs("sneezeStallS")
        sfx("sneeze-cloud")
    }

    private func mortarFire(_ e: Entity, _ i: Int) {
        guard let m = byId("mortar\(i)"), m.state == .idle else { return }
        m.hidden = false; m.state = .mortarFly; m.t = 0
        m.sx = Stage.slotX(e, i); m.num["sy"] = Stage.bodyH + 0.2; m.num["tx"] = p.x
        sfx("toast-mortar")
    }

    /// Flies to where the pair stood when it was fired, its shadow on the landing all the way, then bursts.
    func mortarStep(_ e: Entity) {
        let tx = e.n("tx"), sy = e.n("sy")
        if e.state == .mortarFly {
            e.t += k.dt
            let u = min(1, e.t / crackleT("volley.mortarFlightS"))
            let x = e.sx + (tx - e.sx) * u, y = sy * (1 - u) + 4.2 * u * (1 - u) * 2
            e.x0 = x - 0.4; e.x1 = x + 0.4; e.y0 = y - 0.3; e.y1 = y + 0.3
            if u >= 1 { e.state = .mortarBlast; e.t = 0 }
        } else if e.state == .mortarBlast {
            e.t += k.dt
            let r = crackleT("volley.blastRadiusKL")
            e.x0 = tx - r; e.x1 = tx + r; e.y0 = 0; e.y1 = 1.5
            if e.t >= crackleT("volley.blastS") { e.state = .idle; e.hidden = true; away(e) }
        }
    }

    // MARK: - the pursuit

    private func pursuitBegin(_ e: Entity, _ timer: Entity?) {
        e.state = .crPursuit
        e.num["go"] = 0; e.num["vt"] = 0; e.num["wt"] = crackleT("pursuit.whipEveryS") * 0.6
        if let timer {
            let top = crackleT("pursuit.timerTopKL")
            timer.hidden = false
            timer.x1 = e.x0 - crackleT("pursuit.gapAheadKL"); timer.x0 = timer.x1 - crackleT("pursuit.timerLenKL")
            timer.y1 = top; timer.y0 = top - 0.4
        }
        byId("pat0")?.hidden = false; byId("pat1")?.hidden = false
    }

    /// He runs for the stove once the pair is on the timer, with the timer in tow.
    private func pursuitTick(_ e: Entity, _ timer: Entity?, _ held: Bool) {
        let riding = timer != nil && p.rideEnt >= 0 && ents[p.rideEnt] === timer && p.grounded
        if e.n("go") == 0 && (riding || e.t > 3) { e.num["go"] = 1 }
        e.t += k.dt
        if e.n("go") == 0 || held { return }
        let fin = Stage.body3, whip = byId("whip")
        e.x0 = min(fin, e.x0 + crackleT("pursuit.timerSpeedKLs") * k.dt)
        if let timer {
            let x1 = min(Stage.a3 - 1.1, e.x0 - crackleT("pursuit.gapAheadKL"))
            timer.dx = x1 - timer.x1; timer.x1 = x1; timer.x0 = x1 - crackleT("pursuit.timerLenKL")
            if p.x < timer.x0 - 10 && e.x0 < fin {       // left behind: back onto the timer, for a bell
                let lives = restarts
                hit()
                if restarts != lives { return }          // that was the last bell: the night-light has them
                p.x = timer.x0 + 1; p.y = timer.y1; p.vx = 0; p.vy = 0
            }
        }
        // The cord: a tell overhead, then a low band along the counter.
        e.num["wt"]! -= k.dt
        if e.n("wph") == 0 && e.n("wt") <= 0 {
            e.num["wt"] = crackleT("pursuit.whipEveryS")
            if e.n("skip") != 0 { e.num["skip"] = 0 } else { e.num["wph"] = 1; e.num["wp"] = 0; sfx("cord-whip") }
        }
        if e.n("wph") > 0 {
            e.num["wp", default: 0] += k.dt
            if e.n("wph") == 1 && e.n("wp") >= crackleT("pursuit.whipTellS") { e.num["wph"] = 2; e.num["wp"] = 0 }
            else if e.n("wph") == 2 && e.n("wp") >= crackleT("pursuit.whipActiveS") { e.num["wph"] = 0 }
        }
        if let whip {
            let ph = e.n("wph"), top = crackleT("pursuit.whipHeightKL")
            whip.hidden = ph == 0; whip.state = ph == 0 ? .idle : (ph == 1 ? .whipTell : .whipActive); whip.t = e.n("wp")
            whip.x0 = e.x0 - crackleT("pursuit.whipReachKL"); whip.x1 = e.x0; whip.y0 = top - 0.6; whip.y1 = top
        }
        if e.x0 >= fin {
            e.state = .crStand; e.solid = true; e.num["vt"] = 1.5; e.num["wph"] = 0
            whip?.hidden = true; whip?.state = .idle
        }
    }

    // MARK: - the lever

    private func leverBegin(_ e: Entity) {
        e.state = .crStand; e.num["vt"] = 1; flags["trayOn"] = 1
        for i in 0..<knotTotal { byId("knot\(i)")?.hidden = false }
        e.num["bn"] = 0; e.num["bs"] = 0; e.num["bt"] = 0
    }

    private func burnersTick(_ e: Entity) {
        e.num["bt", default: 0] += k.dt
        let lit = byId("burn\(Int(e.n("bn")) + 1)"), stage = Int(e.n("bs"))
        if e.n("bt") == k.dt && stage == 0 && lit != nil { lit?.state = .burnerGlow; sfx("burner-on") }
        if e.n("bt") >= crackleT(["lever.burnerGlowS", "lever.burnerOnS", "lever.burnerGapS"][stage]) {
            e.num["bt"] = 0
            switch stage {
            case 0: e.num["bs"] = 1; lit?.state = .burnerHot
            case 1: e.num["bs"] = 2; lit?.state = .idle
            default: e.num["bs"] = 0; e.num["bn"] = Double((Int(e.n("bn")) + 1) % 3)
            }
        }
    }

    /// Each knot takes its share of his last hit points; the last one frees him.
    func knotCut(_ e: Entity) {
        e.hidden = true
        guard let c = byId("crackle") else { return }
        c.num["knots", default: 0] += 1
        sfx("scissor-crunch")
        let total = Double(knotTotal), cut = c.n("knots")
        c.num["floorHp"] = (crackleP3 * (total - cut) / total).rounded(.up)
        if cut >= total { c.hp = 1; damage(c, 1, "knot", noPips: true) } else { c.hp = c.n("floorHp") }
    }

    func trayMake(_ e: Entity) {
        e.hp = 1e6; e.maxHp = 1e6
        e.num = ["bx0": e.x0, "bx1": e.x1, "by1": e.y1]
        trayDrop(e)
    }

    private func trayDrop(_ e: Entity) { e.state = .trayDown; e.solid = false; away(e) }

    func trayStep(_ e: Entity) {
        if !flag("trayOn") { return }
        e.t += k.dt
        let every = crackleT("lever.trayEveryS"), up = crackleT("lever.trayUpS")
        if e.state == .trayDown && e.t >= every - up && !e.on {
            e.on = true
            if let c = byId("crackle"), c.n("skip") != 0 { c.num["skip"] = 0 }
            else {
                e.state = .trayUp; e.solid = true
                e.x0 = e.n("bx0"); e.x1 = e.n("bx1"); e.y0 = 0; e.y1 = e.n("by1")
                sfx("crumb-tray")
            }
        }
        if e.t >= every {
            e.t = 0; e.on = false
            if e.state == .trayUp { trayDrop(e) }
        }
    }

    /// Only a thrown cube knocks it down.
    func trayHurt(_ e: Entity, _ why: String) {
        e.hp = e.maxHp
        if why == "cube" && e.state == .trayUp { trayDrop(e); sfx("crumb-tray") }
    }
}
