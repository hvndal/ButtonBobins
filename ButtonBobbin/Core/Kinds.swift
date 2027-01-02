import Foundation

private let eps = 1e-6

/// The entity behaviours of web-playtest/level1.js (and the built-in kinds of game.js).
extension Game {

    private var t: JSONValue { k.raw }
    private func l1(_ p: String) -> Double { k.raw.d("level1." + p) }
    private func enemy(_ p: String) -> Double { k.raw.d("combat.enemy." + p) }
    private func sack(_ p: String) -> Double { k.raw.d("combat.sack." + p) }

    // MARK: - helpers

    private func setBox(_ e: Entity, _ w: Double, _ h: Double) { e.x0 = e.x - w * 0.5; e.x1 = e.x + w * 0.5; e.y0 = e.y; e.y1 = e.y + h }
    private func away(_ e: Entity) { e.x0 = -1e6; e.x1 = -1e6 + 1; e.y0 = -1e6; e.y1 = -1e6 + 1 }
    private func centreBox(_ e: Entity, _ cx: Double, _ cy: Double) {
        let i = k.itemHalf
        e.x = cx; e.y = cy; e.x0 = cx - i; e.x1 = cx + i; e.y0 = cy - i; e.y1 = cy + i
    }
    private func popCog(_ e: Entity) {
        guard !e.popId.isEmpty, let c = byId(e.popId) else { return }
        centreBox(c, (e.x0 + e.x1) * 0.5, e.y0 + 0.5)
        c.hidden = false; c.done = false
    }
    func stalled(_ e: Entity) -> Bool { e.stallUntil > frame }
    private func playerOn(_ e: Entity) -> Bool { p.grounded && p.x > e.x0 && p.x < e.x1 && abs(p.y - e.y1) < 0.03 }
    private func slickBy(_ f: Double) { if f < slick { slick = f } }
    private func slowBy(_ f: Double, _ sinkPt: Double) { if f < slow { slow = f }; if sinkPt > sink { sink = sinkPt } }
    func groundAt(_ x: Double, _ y: Double) -> Double {
        var top = 0.0
        for s in ents where s.solid && !s.hidden && x > s.x0 && x < s.x1 && s.y1 <= y + eps && s.y1 > top { top = s.y1 }
        return top
    }

    // MARK: - make

    func make(_ e: Entity) {
        switch e.k {
        case .cog, .ribbon: centreBox(e, e.x, e.y)
        case .box: e.state = e.hidden ? .hidden : .loose
        case .dbun, .dbunBig:
            let big = e.k == .dbunBig
            let sc = big ? l1("lockRoom.heavy.scale") : 1
            e.state = (e.wave || e.burp || !e.room.isEmpty) ? .wait : .nap
            e.hp = big ? l1("lockRoom.heavy.hp") : enemy("dustBunny.hp"); e.maxHp = e.hp; e.pepperMult = k.ppHome
            e.w = enemy("dustBunny.hitPt") * k.pt * sc; e.h = e.w; e.y = 0; setBox(e, e.w, e.h)
            if e.state == .wait { away(e) }
        case .moth:
            e.state = !e.room.isEmpty ? .wait : .idle
            e.hp = enemy("moth.hp"); e.maxHp = e.hp; e.pepperMult = k.ppHome
            e.w = enemy("moth.hitWPt") * k.pt; e.h = enemy("moth.hitHPt") * k.pt
            e.sx = 0; e.x = 0; e.y = 3; away(e)
        case .seesaw: e.top0 = e.y1; e.h = e.y1 - e.y0; e.tip = 0
        case .teacup: e.top0 = e.y1; e.state = .idle; e.t = 0
        case .swingCup:
            e.oneWay = true; e.w = t.d("cup.widthKL"); e.h = t.d("cup.heightKL")
            swingPlace(e, swingX(e, 0))
        case .raft: e.state = .whole
        case .pour: e.on = false; e.state = .pourOff
        case .rollLid:
            let lid = "level1.finale.lid."
            e.w = t.d(lid + "widthKL"); e.h = t.d(lid + "heightKL"); e.lift = t.d(lid + "bottomAboveKL")
            e.spanKL = t.d(lid + "spanKL"); e.speedKLs = t.d(lid + "speedKLs"); e.phaseKL = 0; e.dir = 1
            placeLid(e, 0)
        case .flour: e.age = 0; e.w = sack("cloudWidthPt") * k.pt; e.h = sack("cloudHeightPt") * k.pt; setBox(e, e.w, e.h)
        case .dune: e.on = false
        case .sack:
            e.hp = sack("hp"); e.maxHp = e.hp; e.state = .slump; e.t = 0; e.cloudT = 1.4; e.burpT = 3.0
            e.pepperMult = sack("weakMult") * k.ppBossMult
            e.flickMult = sack("flickMult")
        case .lockRoom: e.state = .idle; e.waveIdx = -1; e.waveF = 0
        default: break
        }
    }

    private func swingX(_ e: Entity, _ time: Double) -> Double {
        e.cx + t.d("cup.swingAmpKL") * sin(2 * Double.pi * time / (t.d("cup.swingBeats") * levelCycleBeatS) + e.phase)
    }
    private func swingPlace(_ e: Entity, _ x: Double) { e.x = x; e.x0 = x - e.w * 0.5; e.x1 = x + e.w * 0.5; e.y0 = e.y1 - e.h }
    private func placeLid(_ e: Entity, _ pos: Double) {
        e.x = e.spanX0 + pos + e.w * 0.5
        e.x0 = e.spanX0 + pos; e.x1 = e.x0 + e.w; e.y0 = e.baseY + e.lift; e.y1 = e.y0 + e.h
        e.ang = pos / (e.w * 0.5)
    }

    // MARK: - step

    func updateEntities() {
        var i = 0
        while i < ents.count {
            let e = ents[i]
            i += 1
            if e.hidden { continue }
            stepKind(e)
            if e.k == .box {
                if e.state == .flying { flyStep(e) }
                else if e.state == .carried { carriedPlace(e) }
                else if e.state == .falling { fallStep(e) }
            }
            if e.ringF > 0 { e.ringF -= 1 }
            if e.hurtF > 0 { e.hurtF -= 1 }
        }
    }

    private func stepKind(_ e: Entity) {
        let dt = k.dt
        switch e.k {
        case .dbun, .dbunBig: bunnyStep(e)
        case .moth: mothStep(e)
        case .hintSpot:
            if p.x >= e.x0 && p.x <= e.x1 && !hintsSeen.contains(e.hintId) {
                hintsSeen.insert(e.hintId)
                events.append(.hint(id: e.hintId, key: e.hintKey))
            }
        case .tin: if e.dentF > 0 { e.dentF -= 1 }
        case .seesaw:
            guard let other = byId(e.mate) else { return }
            let on = playerOn(e)
            var want = e.tip
            if on { want = -1 } else if other.on { want = 1 }
            e.on = on
            if want != e.tip {
                e.tipFrom = e.tip; e.tipF = frame
                e.tip = want
                e.y1 = e.top0 + e.tip * 0.45
                if e.tip == -1 { e.sfxF = frame + Int((l1("dress.seesawLateS") * k.fps).rounded()) }
            }
            if let s = e.sfxF, frame >= s { e.sfxF = nil; sfx("pounce-land") }
        case .teacup: teacupStep(e)
        case .swingCup:
            let x1 = swingX(e, simT)
            e.dx = x1 - swingX(e, simT - dt)
            swingPlace(e, x1)
            if !e.ribbon.isEmpty, let r = byId(e.ribbon) {
                let i = k.itemHalf
                r.x = e.x; r.x0 = e.x - i; r.x1 = e.x + i
                r.y = e.y1 + l1("teacupRibbon.aboveRimKL"); r.y0 = r.y - i; r.y1 = r.y + i
            }
            let on = playerOn(e)
            if on && !e.on { sfx("cup-ring") }
            e.on = on
            if on { slickBy(l1("porcelain.gripMult")) }
        case .raft: raftStep(e)
        case .pour:
            let cyc = e.cycleS != 0 ? e.cycleS : l1("pour.cycleS"), off = l1("pour.offS"), drip = l1("pour.dripS")
            let u = ((simT + e.offsetS).truncatingRemainder(dividingBy: cyc) + cyc).truncatingRemainder(dividingBy: cyc)
            e.state = u < off ? .pourOff : (u < off + drip ? .drip : .pourOn)
            e.on = e.state == .pourOn
        case .rollLid:
            let span = e.spanKL
            let u = ((simT * e.speedKLs + e.phaseKL).truncatingRemainder(dividingBy: 2 * span) + 2 * span).truncatingRemainder(dividingBy: 2 * span)
            let dir: Double = u < span ? 1 : -1
            placeLid(e, u < span ? u : 2 * span - u)
            if dir != e.dir { e.dir = dir; if abs(p.x - e.x) < 12 { sfx("cup-ring") } }
        case .flour:
            e.age += dt
            if e.y > e.restY { e.y -= sack("cloudDropPtS") * k.pt * dt; if e.y < e.restY { e.y = e.restY } }
            if e.age > 4.5 { e.hidden = true; return }
            setBox(e, e.w, e.h)
        case .dune:
            if flag("bossDown") { e.on = false; e.rise = 0; e.sink = 0; return }
            if !e.on { if flag("bossTurn") { e.on = true; e.age = 0 }; return }
            e.age += dt
            e.rise = min(1, e.age / sack("dune.riseS"))
            if e.rise >= 1 && p.grounded && p.y < 0.2 && p.x > e.x0 && p.x < e.x1 {
                slowBy(l1("raft.speedMult"), l1("raft.sinkPt"))
                e.sink += dt
                if e.sink >= sack("dune.sinkS") { e.sink = 0; hit() }
            } else { e.sink = max(0, e.sink - 2 * dt) }
        case .sack: sackStep(e)
        case .lockRoom: roomStep(e)
        default: break
        }
    }

    private func bunnyStep(_ e: Entity) {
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

    private func mothBox(_ e: Entity) { e.x0 = e.x - e.w / 2; e.x1 = e.x + e.w / 2; e.y0 = e.y; e.y1 = e.y + e.h }

    private func mothStep(_ e: Entity) {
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

    private func mothKnockStep(_ e: Entity) {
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

    private func teacupStep(_ e: Entity) {
        let on = playerOn(e)
        e.dy = 0
        if on { slickBy(l1("porcelain.gripMult")) }
        rattleWatch(e)
        if e.state == .idle && on { e.state = .ring; e.t = 0; sfx("cup-ring") }
        if e.state == .ring { e.t += k.dt; if e.t >= l1("teacupTip.ringS") { e.state = .tip; e.t = 0 } }
        else if e.state == .tip {
            e.t += k.dt
            if e.t >= l1("teacupTip.tipS") { e.state = .idle; e.y1 = e.top0; e.backF = frame }
            else {
                let ny = e.top0 - dipAt(e.t)
                if e.t < l1("teacupTip.easeInS") { e.dy = ny - e.y1 }
                e.y1 = ny
            }
        }
    }

    private func dipAt(_ time: Double) -> Double {
        let dip = l1("teacupTip.dipKL"), tipS = l1("teacupTip.tipS"), ease = l1("teacupTip.easeInS"), ret = l1("teacupTip.returnS")
        let r0 = tipS - ret
        if time < ease { let u = time / ease; return dip * u * u }
        if time < r0 { return dip }
        let v = min(1, (time - r0) / ret)
        return dip * (1 - v * v * (3 - 2 * v))
    }

    private func rattleWatch(_ e: Entity) {
        if p.grounded && !e.pg && abs((e.x0 + e.x1) * 0.5 - p.x) <= (e.x1 - e.x0) * 0.5 + l1("teacupTip.rattleNearKL") && abs(p.y - e.y1) <= 3 {
            e.ratF = frame + max(1, Int((l1("teacupTip.rattleDelayS") * k.fps).rounded()))
        }
        e.pg = p.grounded
    }

    private func raftStep(_ e: Entity) {
        let hw = k.bodyW * 0.5
        let overlapX = p.x + hw > e.x0 && p.x - hw < e.x1
        let f = frame
        if e.state == .gone {
            let inside = overlapX && p.y < e.y1 - eps && p.y + k.bodyH > e.y0 + eps
            if f - e.fGone >= max(1, Int((l1("raft.reformS") * k.fps).rounded())) && !inside { e.state = .whole; e.solid = true; e.u = 0 }
            return
        }
        let on = p.grounded && overlapX && abs(p.y - e.y1) < 0.03
        if on { slowBy(l1("raft.speedMult"), l1("raft.sinkPt")) }
        if e.state == .whole && on { e.state = .dissolve; e.f0 = f }
        if e.state == .dissolve {
            let total = max(1, Int((l1("raft.dissolveS") * k.fps).rounded()))
            e.u = min(1, Double(f - e.f0) / Double(total))
            if f - e.f0 >= total { e.state = .gone; e.solid = false; e.fGone = f; e.u = 1 }
        }
    }

    // MARK: Old Sack

    private func sackStep(_ e: Entity) {
        if e.dead { return }
        let lockX = sack("arena.lockX"), wakeX = sack("arena.wakeX"), right = sack("arena.rightX0")
        if e.state == .slump {
            if p.x >= wakeX && p.x <= wakeX + sack("arena.bandKL") {
                e.state = .fight; sfx("boss-telegraph"); flags["bossOn"] = 1
                reveal("arenaL"); reveal("arenaR"); flags["camLockX"] = lockX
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

    // MARK: lock-rooms

    private func roomAlive(_ e: Entity, _ w: Int) -> Int {
        e.waves[w].reduce(0) { n, id in n + ((byId(id).map { !$0.dead } ?? false) ? 1 : 0) }
    }

    private func mothSend(_ m: Entity) {
        m.hidden = false
        m.state = .swoop; m.t = 0; m.sx = p.x + l1("lockRoom.mothOffKL"); m.x = m.sx; m.y = 3.4
        mothBox(m)
    }

    private func roomSend(_ e: Entity, _ w: Int) {
        let lo = e.x0 + 1.2, hi = e.x1 - 1.2, minSpawn = l1("lockRoom.minSpawnKL")
        var nSide = [0.0, 0.0]
        for id in e.waves[w] {
            guard let m = byId(id), !m.dead else { continue }
            m.hidden = false
            if m.k == .moth { mothSend(m); sfx("moth-whirr-loop"); continue }
            var sg: Double = m.side < 0 ? -1 : 1
            let off = m.k == .dbunBig ? l1("lockRoom.heavyOffKL") : l1("lockRoom.spawnOffKL")
            var si = sg < 0 ? 0 : 1
            var x = min(hi, max(lo, p.x + sg * (off + nSide[si] * 1.6)))
            if abs(x - p.x) < minSpawn {
                sg = -sg; si = 1 - si
                x = min(hi, max(lo, p.x + sg * (off + nSide[si] * 1.6)))
                if abs(x - p.x) < minSpawn { x = hi - p.x > p.x - lo ? hi : lo }
            }
            nSide[si] += 1
            m.state = .hop; m.t = 0; m.x = x; m.y = 0; m.x0 = x - m.w / 2; m.x1 = x + m.w / 2; m.y0 = 0; m.y1 = m.h
            sfx("dust-bunny-wheeze")
        }
    }

    private func roomStep(_ e: Entity) {
        if e.state == .done { return }
        let fr = frame
        if e.state == .idle {
            let enter = l1("lockRoom.enterKL")
            if p.x < e.x0 + enter || p.x > e.x0 + enter + l1("lockRoom.enterBandKL") { return }
            e.state = .active; e.waveIdx = 0; e.waveF = fr
            reveal(e.id + "L"); reveal(e.id + "R")
            flags["camLockX"] = e.x0; flags["camLockX1"] = e.x1
            if t["level1.lockRoom.refillMill"].flag && flag("mill") { giveGun() }
            sfx("boss-telegraph")
            roomSend(e, 0)
            return
        }
        for w in 0...e.waveIdx {
            for id in e.waves[w] {
                if let m = byId(id), m.k == .moth, !m.dead, m.state == .gone { mothSend(m) }
            }
        }
        let last = e.waves.count - 1
        if e.waveIdx < last {
            let since = fr - e.waveF, gap = Int((e.minGapS * k.fps).rounded())
            if since >= gap && (roomAlive(e, e.waveIdx) <= Int(l1("lockRoom.nextWaveLeft")) || since >= Int((l1("lockRoom.nextWaveS") * k.fps).rounded())) {
                e.waveIdx += 1; e.waveF = fr; roomSend(e, e.waveIdx)
            }
            return
        }
        var left = 0
        for q in 0...last { left += roomAlive(e, q) }
        if left == 0 {
            e.state = .done
            byId(e.id + "L")?.hidden = true; byId(e.id + "R")?.hidden = true
            flags["camLockX"] = nil; flags["camLockX1"] = nil
            sfx("unlock-door")
        }
    }

    // MARK: - damage reactions

    func onDamage(_ e: Entity, _ why: String) {
        switch e.k {
        case .dbun, .dbunBig: if e.state == .nap { e.state = .hop; e.startleF = frame }
        case .sack:
            if !e.staggered && why == "pepper" && e.state == .fight {
                e.staggered = true; e.stallUntil = max(e.stallUntil, frame + Int((sack("staggerS") * k.fps).rounded()))
            }
        default: break
        }
    }

    func onKill(_ e: Entity, _ why: String) {
        switch e.k {
        case .dbun, .dbunBig:
            popCog(e); e.hidden = true
            events.append(.burst(x: (e.x0 + e.x1) * 0.5, y: e.y0, h: e.y1 - e.y0, pepper: why == "pepper", big: e.k == .dbunBig))
        case .moth: popCog(e); e.hidden = true; e.state = .gone
        case .sack:
            flags["bossDown"] = 1
            byId("gate")?.hidden = true
            for i in 0..<3 { byId("flour\(i)")?.hidden = true }
            for j in 0..<4 { byId("burp\(j)")?.hidden = true }
            if let du = byId("dune") { du.on = false; du.rise = 0; du.sink = 0 }
            openCard(.freed)
            cardQueue.append(.sneeze)
        default: break
        }
    }

    func onSneezeKnock(_ e: Entity) -> Bool {
        if e.k != .moth || e.state != .swoop { return false }
        e.state = .knocked; e.vy = 0; e.kt = 0; e.hurtF = 6
        return true
    }

    // MARK: - pounce

    func isCoral(_ e: Entity) -> Bool {
        switch e.k {
        case .bowl: return !e.cracked
        case .tin: return !e.open
        case .shaker: return !e.awake
        default: return false
        }
    }

    func onPounce(_ e: Entity) -> Bool {
        if !isCoral(e) { return false }
        switch e.k {
        case .bowl:
            e.cracked = true
            for id in e.reveals { reveal(id) }
        case .tin:
            e.n += 1; e.dentF = Int((0.25 * k.fps).rounded())
            sfx("pounce-land")
            if e.n >= Int(l1("tin.pounces")) { e.open = true; for id in e.reveals { reveal(id) } }
        case .shaker:
            e.awake = true
            // The gun is granted when the toss lands, shakerGagS from now.
            if wake == nil {
                let n = max(1, Int((l1("dress.shakerGagS") * k.fps).rounded()))
                wake = (left: n, total: n)
                flags["millF"] = Double(frame)
                pickF = frame + n
            }
            sfx("gun-wake")
        default: return false
        }
        return true
    }

    // MARK: - touch

    func touchEntities() {
        let bodyW = k.bodyW, hurtW = k.hurtW
        let touchH = p.duck && p.grounded ? k.duckH : k.bodyH
        let hitH = p.duck && p.grounded ? k.hurtDuckH : k.hurtH
        let px0 = p.x - bodyW * 0.5, px1 = p.x + bodyW * 0.5, py0 = p.y, py1 = p.y + touchH
        let hx0 = p.x - hurtW * 0.5, hx1 = p.x + hurtW * 0.5, hy1 = p.y + hitH
        var i = 0
        while i < ents.count {
            let e = ents[i]
            let idx = i
            i += 1
            if e.hidden { continue }
            if !(px1 > e.x0 && px0 < e.x1 && py1 > e.y0 && py0 < e.y1) { continue }
            touchHurtOk = hx1 > e.x0 && hx0 < e.x1 && hy1 > e.y0 && py0 < e.y1
            inTouch = true
            touch(e, idx)
            inTouch = false; touchHurtOk = true
        }
    }

    private func touch(_ e: Entity, _ i: Int) {
        switch e.k {
        case .cog:
            if e.done { return }
            e.done = true; cogs += 1; e.ringF = k.cogRing
            events.append(.cog(x: e.x, y: e.y))
            sfx("cog-pickup"); sfx("colour-returns")
        case .ribbon:
            if e.done || (!e.gate.isEmpty && !flag(e.gate)) { return }
            e.done = true; ribbons += 1; ribbonIds.append(e.id); e.ringF = k.cogRing
            sfx("lost-ribbon-found")
        case .nl:
            if e.lit { return }
            e.lit = true
            if e.idx > currentCheckpoint { checkpoint(e) }
            if e.scale && !scaleDone { scaleDone = true; openCard(.scale) }
        case .box: tryScoop(e, i)
        case .dbun, .dbunBig: if !e.dead && e.state != .wait && e.state != .nap { hit() }
        case .moth: if !e.dead && e.state == .swoop { hit() }
        case .pour: if e.on { hit() }
        case .rollLid: hit()
        case .flour: hit()
        default: break
        }
    }
}
