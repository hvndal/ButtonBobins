import Foundation

private let eps = 1e-6

/// Carry and throw, the flick and the Pepper Mill, EX, damage: game.js "v3 combat".
extension Game {

    // MARK: carry

    private func pickupReach(_ e: Entity) -> Bool {
        let half = (k.bodyW * k.pickMult) * 0.5
        return e.x1 > p.x - half && e.x0 < p.x + half && e.y0 < p.y + k.bodyH && e.y1 > p.y
    }

    func tryScoop(_ e: Entity, _ i: Int) {
        if e.state == .loose && p.carry < 0 && frame >= p.rescoopUntil && pickupReach(e) && (!e.cube || p.duck) {
            e.state = .carried
            p.carry = i
            p.carryAt = frame; p.carryDownRel = false
        }
    }

    func carriedPlace(_ e: Entity) {
        let w = e.x1 - e.x0, h = e.y1 - e.y0
        e.x0 = p.x - w * 0.5; e.x1 = p.x + w * 0.5
        e.y0 = p.y + k.bodyH + k.carryGap; e.y1 = e.y0 + h
    }

    /// dir 0 forward, 1 lob (45 degrees), 2 down (in the air).
    func throwCarried(_ dir: Int) {
        if p.carry < 0 { return }
        let e = ents[p.carry]
        p.carry = -1
        let fc = p.facing
        var vx = fc * k.throwV, vy = 0.0
        if dir == 1 { vx = fc * k.throwV * cos(k.lobRad); vy = k.throwV * sin(k.lobRad) }
        else if dir == 2 && !p.grounded { vx = 0; vy = -k.throwV }
        if head.own { vx *= air.throwMult }
        e.state = .flying; e.vx = vx; e.vy = vy; e.travel = 0
        fireAt = frame + k.flickGap
        p.rescoopUntil = frame + k.rescoop
        sfx("throw")
    }

    func setDownTick(_ downNow: Bool, _ downP: Bool) {
        if p.carry < 0 { return }
        if !downNow { p.carryDownRel = true; return }
        if !downP || !p.carryDownRel || !p.duck || !p.grounded || frame - p.carryAt < k.setDownMin { return }
        let e = ents[p.carry], w = e.x1 - e.x0, h = e.y1 - e.y0
        var cx = p.x + p.facing * k.setDownAhead
        for s in ents where s.solid && !s.hidden && !s.oneWay {
            if cx + w * 0.5 > s.x0 && cx - w * 0.5 < s.x1 && p.y + h > s.y0 + eps && p.y < s.y1 - eps { cx = p.x; break }
        }
        e.x0 = cx - w * 0.5; e.x1 = cx + w * 0.5; e.y0 = p.y; e.y1 = p.y + h
        e.state = .falling; e.vx = 0; e.vy = 0
        p.carry = -1
        p.rescoopUntil = frame + k.rescoop
    }

    func flyStep(_ e: Entity) {
        if e.travel >= k.throwRange { e.state = .falling; e.vx = 0; e.vy = 0; return }
        if e.cube { e.vy = max(e.vy - k.cubeG * k.dt, -k.maxFall) }
        var sx = e.vx * k.dt, sy = e.vy * k.dt
        let stepKL = (sx * sx + sy * sy).squareRoot(), left = k.throwRange - e.travel
        if stepKL > left { sx *= left / stepKL; sy *= left / stepKL }
        e.x0 += sx; e.x1 += sx; e.y0 += sy; e.y1 += sy
        e.travel += (sx * sx + sy * sy).squareRoot()
        if e.cube {
            for en in ents where enemyHit(en, e.x0, e.x1, e.y0, e.y1) {
                lastHit = ((e.x0 + e.x1) * 0.5, (e.y0 + e.y1) * 0.5)
                damage(en, k.cubeDmg, "cube"); e.hidden = true; e.state = .gone
                return
            }
        }
        if e.y0 <= 0 && e.vy <= 0 { e.y1 -= e.y0; e.y0 = 0; land(e); return }
        for s in ents where s.solid && !s.hidden {
            if e.x1 > s.x0 && e.x0 < s.x1 && e.y1 > s.y0 && e.y0 < s.y1 && e.vy <= 0 {
                let h = e.y1 - e.y0
                e.y0 = s.y1; e.y1 = e.y0 + h
                land(e); return
            }
        }
    }

    private func land(_ e: Entity) { e.state = .loose; e.vx = 0; e.vy = 0 }

    func fallStep(_ e: Entity) {
        e.vy = max(e.vy - k.gFall * k.dt, -k.maxFall)
        let ny0 = e.y0 + e.vy * k.dt
        var floorY = 0.0
        for s in ents where s.solid && !s.hidden {
            if e.x1 > s.x0 && e.x0 < s.x1 && s.y1 <= e.y0 + eps && s.y1 > floorY { floorY = s.y1 }
        }
        if ny0 <= floorY {
            let h = e.y1 - e.y0
            e.y0 = floorY; e.y1 = floorY + h
            e.state = .loose; e.vy = 0
        } else {
            e.y1 += ny0 - e.y0; e.y0 = ny0
        }
    }

    // MARK: aim and fire

    struct Aim { var s: Double; var rel: Double }

    private func aimDir() -> Aim {
        let ax = input.axisX, ay = (input.mask & Buttons.up) != 0 ? -1.0 : input.axisY
        // Claws in a wall: Bobbin has turned round and shoots away from it.
        if p.m.act == .cling || p.m.act == .climb || p.m.act == .slide {
            let side = -(p.m.act == .slide ? p.wallSide : p.m.clothSide), up = k.raw.d("aim.anglesDeg.fwdUp") * Double.pi / 180
            return Aim(s: side, rel: input.throwDir == 1 && p.m.act != .climb ? up : ay > k.aimMinStick ? -up : 0)
        }
        let h: Double = abs(ax) > k.deadzone ? (ax > 0 ? 1 : -1) : 0
        var v: Double = abs(ay) > k.aimMinStick ? (ay < 0 ? 1 : -1) : 0
        if v < 0 && ((k.raw["aim.downOnlyAirborne"].flag && p.grounded) || ay >= k.pounceMin) { v = 0 }
        let el = h == 0 ? 90 : atan2(abs(ay), abs(ax)) * 180 / Double.pi
        if v != 0 && el < k.aimSnap { v = 0 }
        func rad(_ key: String) -> Double { k.raw.d("aim.anglesDeg." + key) * Double.pi / 180 }
        if v == 0 { return Aim(s: h != 0 ? h : p.facing, rel: 0) }
        if el > 90 - k.aimCone { return Aim(s: p.facing, rel: v > 0 ? rad("up") : rad("down")) }
        return Aim(s: h, rel: v > 0 ? rad("fwdUp") : rad("fwdDown"))
    }

    private func gunMuzzle(_ s: Double) -> (x: Double, y: Double) { (p.x + s * k.bodyW * 0.4, p.y + k.bodyH * 0.5) }

    private func autoAimed(_ a: Aim) -> Aim {
        let o = gunMuzzle(a.s), dx0 = a.s * cos(a.rel), dy0 = sin(a.rel)
        var best: (dx: Double, dy: Double)? = nil, bd = 1e9
        let cone = cos(k.autoCone * Double.pi / 180)
        for t in ents where t.hp > 0 && !t.dead && !t.hidden {
            let dx = (t.x0 + t.x1) * 0.5 - o.x, dy = (t.y0 + t.y1) * 0.5 - o.y, d = (dx * dx + dy * dy).squareRoot()
            if d < 1e-6 || d > k.autoRange || d >= bd { continue }
            if (dx * dx0 + dy * dy0) / d < cone { continue }
            bd = d; best = (dx, dy)
        }
        guard let b = best else { return a }
        return Aim(s: b.dx >= 0 ? 1 : -1, rel: atan2(b.dy, abs(b.dx)))
    }

    private func aimNow() -> Aim {
        let a = aimDir()
        let auto = options.autoAim || (k.raw["aim.auto.onTouchPlant"].flag && touchSource && p.planted)
        return auto ? autoAimed(a) : a
    }

    func spawnShot(_ kind: Shot.Kind, _ aim: Aim, _ speedPt: Double, _ dmg: Double, _ lifeS: Double, _ rPt: Double, _ relOff: Double = 0, pierce: Int = 1) {
        let o = gunMuzzle(aim.s), rel = aim.rel + relOff
        shots.append(Shot(kind: kind, x: o.x, y: o.y, x0: o.x, vx: cos(rel) * aim.s * (speedPt * k.pt), vy: sin(rel) * (speedPt * k.pt),
                          dmg: dmg, r: rPt * k.pt, life: max(1, Int((lifeS * k.fps).rounded())), born: frame, level: kind == .pepper ? gunLevel : 1,
                          pierce: pierce))
        p.aimSide = aim.s; p.aimRel = aim.rel
        p.muzzleF = frame; p.muzzleX = o.x + cos(rel) * aim.s * 0.3; p.muzzleY = o.y + sin(rel) * 0.3
    }

    /// 1 to 3, from the cogs collected so far: back to 1 with them at a level start, back with them on a retry.
    var gunLevel: Int { 1 + k.gunCogs.filter { cogs >= $0 }.count }

    /// What the held Pepper Mill's level multiplies its damage by against this enemy.
    func gunLevelMult(_ e: Entity) -> Double {
        let n = gunLevel
        return n < 2 ? 1 : 1 + (e.def.boss ? k.gunBossBonus : k.gunBonus)[n - 2]
    }

    /// A full gun in the paws. The crossbow is in Crossbow.swift.
    func giveGun(_ id: String = "pepper") {
        gunId = id
        lastGun = id
        gunAmmo = gunMagazine
        if id == "pepper" { millEver = true }
    }

    private var gunMagazine: Double { gunId == "crossbow" ? crossbowMagazine : Double(k.ppMag) }

    func refillGun() {
        guard let a = gunAmmo else { return }
        gunAmmo = min(gunMagazine, a + gunMagazine * (gunId == "crossbow" ? k.raw.d("combat.crossbow.refillFrac") : k.ppRefill))
    }

    func tryFire() {
        if solo || away != nil || toss != nil { return }
        if p.carry >= 0 || frame < fireAt || (p.hb.ph != 0 && !head.own) || p.pounce != 0 || purr.dashLeft > 0 { return }
        let base = aimNow()
        if let ammo = gunAmmo, gunId == "crossbow" {
            fireCrossbow(ammo, base)
        } else if let ammo = gunAmmo {
            fireAt = frame + k.ppGap
            let n = k.ppPellets, fan = k.ppFan * Double.pi / 180
            for i in 0..<n {
                let a = n == 1 ? 0 : (Double(i) / Double(n - 1) - 0.5) * fan
                spawnShot(.pepper, base, k.ppSpeed, k.ppDmg, k.ppRange / k.ppSpeed, k.ppRadius, a)
            }
            let left = endlessAmmo ? ammo : ammo - 1
            gunAmmo = left > 0 ? left : nil
            sfx("pepper-shot")
            p.recoilF = frame
        } else {
            fireAt = frame + k.flickGap
            spawnShot(.flick, base, k.flickSpeed, k.flickDmg, k.flickLife, k.flickRadius)
            sfx("flick-shot")
            p.recoilF = frame
        }
    }

    func enemyHit(_ e: Entity, _ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double) -> Bool {
        e.hp > 0 && !e.dead && !e.hidden && x1 > e.x0 && x0 < e.x1 && y1 > e.y0 && y0 < e.y1
    }

    // MARK: damage

    func damage(_ e: Entity, _ amount: Double, _ why: String, noPips: Bool = false) {
        if !(e.hp > 0) || e.dead { return }
        var n = amount
        if why == "flick" && e.flickMult != 0 { n *= e.flickMult }
        else if why == "pepper" && e.pepperMult != 0 { n *= e.pepperMult }
        else if why == "crossbow" || why == "splinter", let mult = e.num["crossbowMult"] { n *= mult }
        let real = min(n, e.hp)
        e.hp -= n
        e.hurtF = 6
        if !noPips { dealt(real) }
        let heavy = k.heavyWhy.contains(why)
        askFreeze(e.hp <= 0 ? "kill" : (why == "headbutt" ? "headbutt" : (heavy ? "heavyHit" : "lightHit")))
        if e.hp <= 0 {
            e.hp = 0; e.dead = true
            sfx("enemy-pop")
            shakeF = frame; shakeAmp = k.shakeKill * e.def.killShake
            if head.own && !e.id.isEmpty { announce("kill:" + e.id, forGood: e.def.boss) }
            e.def.onKill?(self, e, why)
        } else {
            e.def.onDamage?(self, e, why)
        }
    }

    private func dealt(_ n: Double) {
        purr.dmg += n
        while purr.dmg >= k.puDmg { purr.dmg -= k.puDmg; addPip() }
    }

    func tryEX() -> Bool {
        if purr.dashLeft > 0 || purr.banked < k.exCost || p.carry >= 0 || solo || away != nil || toss != nil { return false }
        purr.banked -= k.exCost
        let ea = aimNow()
        if gunAmmo != nil && gunId == "crossbow" {
            splinterBolt(ea)
        } else if gunAmmo != nil {
            let cw = k.cloudW * k.pt, ch = k.cloudH * k.pt
            let cx0 = ea.s > 0 ? p.x + k.bodyW * 0.4 : p.x - k.bodyW * 0.4 - cw
            let cl = Cloud(x0: cx0, x1: cx0 + cw, y0: p.y - ch * 0.15, y1: p.y - ch * 0.15 + ch, until: frame + Int((k.cloudLife * k.fps).rounded()))
            clouds.append(cl)
            let stall = frame + Int((k.cloudStall * k.fps).rounded())
            for e in ents where e.hp > 0 && !e.dead && !e.hidden && enemyHit(e, cl.x0, cl.x1, cl.y0, cl.y1) {
                lastHit = ((cl.x0 + cl.x1) * 0.5, (cl.y0 + cl.y1) * 0.5)
                if onSneezeKnock(e) { continue }
                damage(e, k.cloudDmg * gunLevelMult(e), "ex", noPips: true)
                if !e.dead { e.stallUntil = max(e.stallUntil, stall) }
            }
            sfx("sneeze-cloud")
        } else {
            let n = k.exButtons
            for j in 0..<n {
                let a = (n == 1 ? 0 : (Double(j) / Double(n - 1) - 0.5)) * k.exButtonSpread * 2 * Double.pi / 180
                spawnShot(.button, ea, k.exButtonSpeed, k.exButtonDmg, k.flickLife, k.flickRadius, a)
            }
            sfx("flick-shot")
        }
        p.recoilF = frame
        return true
    }

    func bodyAttackTick() {
        let dashing = purr.dashLeft > 0, lunge = p.hb.ph == 1 && !(head.own && p.leader == .bobbin)      // a Tail-Spin hurts nobody
        if !dashing && !lunge { return }
        let serial = dashing ? "d\(purr.serial)" : "h\(p.hb.serial)"
        let reach = lunge ? 40 * k.pt : 0          // ahead of his head, whichever way he goes
        let x0 = p.x - k.hurtW * 0.5 - (p.facing < 0 ? reach : 0), x1 = p.x + k.hurtW * 0.5 + (p.facing > 0 ? reach : 0)
        for e in ents where enemyHit(e, x0, x1, p.y, p.y + k.hurtH) && e.bodyHit != serial {
            if lunge && !dashing && head.own && e.def.boss {          // a boss feels the head once in a while only
                if let f = e.num["dashF"], Double(frame) - f < Double(mv.bossDashF) { continue }
                e.num["dashF"] = Double(frame)
            }
            e.bodyHit = serial
            lastHit = (p.x + p.facing * k.bodyW * 0.5, p.y + k.bodyH * 0.5)
            damage(e, dashing ? k.puDashDamage : k.hbDamage, dashing ? "purr-dash" : "headbutt", noPips: dashing)
        }
    }

    /// Something that is no enemy and no wall but answers to a shot: a switch, a bell, a lamp.
    private func struckThing(_ s: Shot) -> Entity? {
        ents.first { $0.def.onStrike != nil && !$0.solid && !$0.hidden && s.x + s.r > $0.x0 && s.x - s.r < $0.x1 && s.y + s.r > $0.y0 && s.y - s.r < $0.y1 }
    }

    private func solidAt(_ x: Double, _ y: Double) -> Entity? {
        ents.first { $0.solid && !$0.hidden && !$0.oneWay && x > $0.x0 && x < $0.x1 && y > $0.y0 && y < $0.y1 }
    }

    func shotsTick() {
        let close = k.ppClose * k.pt, range = k.ppRange * k.pt
        var i = shots.count - 1
        while i >= 0 {
            var s = shots[i]
            s.x += s.vx * k.dt; s.y += s.vy * k.dt; s.life -= 1
            var dead = s.life <= 0 || s.y < -2
            var j = 0
            while j < ents.count && !dead {
                let e = ents[j], place = j
                j += 1
                if !enemyHit(e, s.x - s.r, s.x + s.r, s.y - s.r, s.y + s.r) || s.struck.contains(place) { continue }
                var n = s.dmg
                if s.kind == .pepper {
                    let d = abs(s.x - s.x0)
                    if d > close { n *= 1 - (1 - k.ppFar) * min(1, (d - close) / max(1e-6, range - close)) }
                    n *= gunLevelMult(e)
                }
                lastHit = (s.x, s.y)
                e.nudgeF = frame; e.nudgeDx = s.vx >= 0 ? 1 : -1
                damage(e, n, s.kind == .button ? "ex" : s.kind.rawValue, noPips: s.kind == .button || s.kind == .splinter)
                events.append(.impact(s.kind, x: s.x, y: s.y, on: true, kill: e.dead))
                s.struck.append(place)
                s.pierce -= 1
                dead = s.pierce <= 0
            }
            if !dead, let wall = solidAt(s.x, s.y) {
                dead = true
                events.append(.impact(s.kind, x: s.x, y: s.y, on: false, kill: false))
                if s.kind == .crossbow || s.kind == .splinter { wall.def.onBolt?(self, wall, s) }
                strike(wall, by: "gun:" + s.kind.gun)
            }
            if !dead && head.own, let e = struckThing(s), strike(e, by: "gun:" + s.kind.gun) {
                dead = true
                events.append(.impact(s.kind, x: s.x, y: s.y, on: false, kill: false))
            }
            if dead { shots.remove(at: i) } else { shots[i] = s }
            i -= 1
        }
        clouds.removeAll { $0.until <= frame }
    }
}
