import Foundation

/// The fixed-step simulation for one run of one level. 120 Hz sim (T.fixedHz), KL units,
/// y up. Deterministic: no random, no wall clock. Rendering lives in GameScene.
final class GameState {
    struct Input {
        var left = false, right = false, down = false, jump = false
        var throwHeld = false, special = false, swap = false
    }

    enum Card { case story(String), title, freed, clear, actEnd }

    let meta: LevelMeta
    var entities: [Entity]
    var input = Input()
    var player: (x: Double, y: Double, vx: Double, vy: Double, facing: Double, grounded: Bool,
                 coyoteUntil: Double, jumpBufferUntil: Double, bells: Int, graceUntil: Double,
                 purr: Int, gun: Gun?, ammo: Int, carryGun: Bool)
    var shots: [(x: Double, y: Double, vx: Double, vy: Double, dmg: Double, life: Double, pierce: Int)]
    var cameraX: Double
    var hushX: Double
    var simT = 0.0
    var cogs = 0
    var ribbons: [String] = []
    var hits = 0
    var checkpoint: (x: Double, y: Double, idx: Int)?
    var card: Card?
    var cardT = 0.0
    var done = false
    var bossAwake = false
    var freeze = 0.0
    let onEvent: (String) -> Void

    init(meta: LevelMeta, onEvent: @escaping (String) -> Void) {
        self.meta = meta
        self.entities = LevelBuilder.build(meta)
        self.onEvent = onEvent
        let startY = 0.0
        self.player = (0, startY, 0, 0, 1, true, 0, 0, T.bells, 0, 0, .flick, .max, false)
        self.shots = []
        self.cameraX = 0
        self.hushX = -T.hushStartBehindKL
        self.checkpoint = (0, startY, 0)
        self.card = meta.storyKey.map { .story($0) } ?? .title
    }

    // MARK: - main step

    func update(_ rawDt: Double) {
        // Card up: sim frozen, card advances on wall time.
        if let c = card {
            cardT += rawDt
            if case .story = c, cardT > 1.0, (input.jump || input.throwHeld || input.left || input.right) { card = nil }
            else if case .story = c, cardT > 12 { card = nil }
            else if cardT > 2.2, case .title = c { card = nil }
            else if cardT > 2.4, case .freed = c { card = nil; finishBossClear() }
            else if cardT > 3.0, case .clear = c { done = true }
            return
        }
        if freeze > 0 { freeze -= T.dt; return }

        var steps = max(1, Int((rawDt / T.dt).rounded()))
        while steps > 0 { step(); steps -= 1 }
    }

    private func step() {
        simT += T.dt
        let p = player
        // --- horizontal
        let target: Double = input.left ? -T.runKLs : (input.right ? T.runKLs : 0)
        let rate = target == 0 ? T.runKLs / T.stopS : T.runKLs / T.accelS
        var vx = p.vx + max(-rate * T.dt, min(rate * T.dt, target - p.vx))
        if !p.grounded { vx = p.vx + (target - p.vx) * min(1, T.dt / 0.1) * 0.65 }
        if vx != 0 { player.facing = vx > 0 ? 1 : -1 }
        player.vx = vx
        // --- jump (buffer + coyote), variable height cut
        if input.jump, !jumpWasDown { player.jumpBufferUntil = simT + T.bufferS }
        jumpWasDown = input.jump
        if player.jumpBufferUntil > simT, (p.grounded || p.coyoteUntil > simT) {
            player.vy = T.jumpLaunchKLs
            player.grounded = false
            player.jumpBufferUntil = 0
            player.coyoteUntil = 0
            onEvent("jump")
        }
        if !input.jump, p.vy > 0, !p.grounded { player.vy *= pow(T.cutFactor, T.dt * 60) }
        let g = p.vy > 0 ? T.gravityRise : T.gravityFall
        player.vy = max(player.vy - g * T.dt, -T.fallCapKLs)
        // --- integrate + collide
        player.x += vx * T.dt
        player.x = max(0, min(player.x, meta.lengthKL - 0.1))
        let prevY = p.y
        player.y += player.vy * T.dt
        player.grounded = false
        if player.vy <= 0 {
            for e in entities where e.solid && !e.hidden && !e.dead {
                if player.x + T.pairWidthKL * 0.7 > e.x0 && player.x - T.pairWidthKL * 0.7 < e.x1 {
                    let top = e.oneWay ? (p.vy <= 0 && prevY >= e.y1 - 0.01 ? e.y1 : -1e9) : e.y1
                    if top > -1e8, player.y <= top + 0.001, prevY >= top - 0.001 {
                        player.y = top
                        player.vy = 0
                        player.grounded = true
                        player.coyoteUntil = simT + T.coyoteS
                    }
                }
            }
            if player.y <= 0, solidFloor(at: player.x) {
                player.y = 0; player.vy = 0; player.grounded = true; player.coyoteUntil = simT + T.coyoteS
            }
        }
        // --- fire
        if input.throwHeld, simT > fireAt {
            fire()
        }
        // --- shots
        for i in (0..<shots.count).reversed() {
            var s = shots[i]
            s.x += s.vx * T.dt; s.y += s.vy * T.dt; s.life -= T.dt
            var dead = s.life <= 0 || s.y < -2
            for e in entities where (e.kind == .bunny || e.kind == .moth || e.kind == .heavy || e.kind == .boss) && !e.dead && !e.hidden {
                if e.touches(x: s.x - 0.1, y: s.y - 0.1, w: 0.2, h: 0.2) {
                    damage(e, s.dmg)
                    s.pierce -= 1
                    if s.pierce < 0 { dead = true }
                    break
                }
            }
            if dead { shots.remove(at: i) } else { shots[i] = s }
        }
        // --- enemies
        for e in entities where !e.dead && !e.hidden {
            e.t += T.dt
            switch e.kind {
            case .bunny, .heavy:
                if e.wake || abs(player.x - e.cx) < 10 {
                    e.wake = true
                    let dir = player.x >= e.cx ? 1.0 : -1.0
                    e.vx = dir * 0.8
                    e.x0 += e.vx * T.dt; e.x1 += e.vx * T.dt
                    if e.t.truncatingRemainder(dividingBy: 0.5) < T.dt { e.vy = 0.65 } // hop
                    e.y0 += e.vy * T.dt; e.y1 += e.vy * T.dt
                    if e.y0 < 0 { e.y0 = 0; e.y1 = e.h; e.vy = 0 }
                }
            case .moth:
                if e.wake || abs(player.x - e.cx) < 12 {
                    e.wake = true
                    let dx = player.x - e.cx
                    e.x0 += sign(dx) * 2.2 * T.dt; e.x1 += sign(dx) * 2.2 * T.dt
                    e.y0 = 2.5 + sin(e.t * 2.2) * 1.2
                    e.y1 = e.y0 + 1.15
                }
            case .boss:
                if bossAwake { bossStep(e) }
            default: break
            }
            // contact hit
            if (e.kind == .bunny || e.kind == .moth || e.kind == .heavy || e.kind == .boss || e.kind == .hazard),
               e.touches(x: player.x - 0.3, y: player.y, w: 0.6, h: T.pairHeightKL * 0.85) {
                hit(e.kind == .hazard ? "hazard" : "enemy")
            }
        }
        // --- pickups
        for e in entities where !e.hidden {
            switch e.kind {
            case .cog:
                if e.touches(x: player.x - 0.4, y: player.y, w: 0.8, h: T.pairHeightKL) { e.hidden = true; cogs += 1; onEvent("cog") }
            case .ribbon:
                if let rid = e.ribbonId, e.touches(x: player.x - 0.5, y: player.y, w: 1.0, h: T.pairHeightKL) {
                    e.hidden = true; ribbons.append(rid); onEvent("ribbon")
                }
            case .nightLight:
                if e.touches(x: player.x - 0.5, y: player.y, w: 1.0, h: T.pairHeightKL), checkpoint?.idx != e.nlIndex {
                    checkpoint = (e.cx, e.y0, e.nlIndex)
                    hushX = min(hushX, e.cx - T.nlPushKL)
                    onEvent("checkpoint")
                }
            case .gunPickup:
                if let g = e.gun, e.touches(x: player.x - 0.8, y: player.y, w: 1.6, h: T.pairHeightKL) {
                    e.hidden = true; player.gun = g; player.ammo = g.magazine; onEvent("gun")
                }
            case .trigger:
                if !bossAwake, player.x > e.x0 { bossAwake = true; wakeArena(); onEvent("boss") }
            default: break
            }
        }
        // --- hush
        if meta.type != .boss {
            hushX = max(hushX, player.x - T.hushMaxBehindKL)
            hushX += T.hushCreepKLs * T.dt
            if hushX > player.x - 2 { hit("hush") }
        }
        // --- camera
        let lead = player.facing * T.camLeadFrac * 2
        cameraX += (player.x + lead - cameraX) * min(1, T.dt / 0.4)
        cameraX = max(6, min(cameraX, meta.lengthKL - 6))
        // --- clear
        if player.x >= meta.lengthKL - 0.2, player.y >= meta.clearMinY {
            if let boss = entities.first(where: { $0.kind == .boss }), !boss.dead {
                // boss levels clear only when the boss is freed
            } else {
                card = .clear; cardT = 0
            }
        }
    }

    private var fireAt = 0.0
    private var jumpWasDown = false

    private func fire() {
        guard let g = player.gun else { return }
        fireAt = simT + 1.0 / g.perS
        if g != .flick {
            player.ammo -= 1
            if player.ammo <= 0 { player.gun = .flick }
        }
        let n = g.pellets
        let fan = g.fanDeg * .pi / 180
        for i in 0..<n {
            let a = n == 1 ? 0 : (Double(i) / Double(n - 1) - 0.5) * fan
            let dir = player.facing
            shots.append((player.x + dir * 0.5, player.y + 0.7,
                          cos(a) * dir * g.speedKLs, sin(a) * g.speedKLs, g.damage, g.lifeS, g == .crossbow ? 3 : 1))
        }
        onEvent("shot")
    }

    private func damage(_ e: Entity, _ n: Double) {
        e.hp -= n
        if e.hp <= 0 {
            e.dead = true
            freeze = max(freeze, 0.066)
            onEvent("kill")
            if e.kind == .boss { card = .freed; cardT = 0 }
        }
    }

    private func hit(_ why: String) {
        if simT < player.graceUntil { return }
        hits += 1
        player.bells -= 1
        player.graceUntil = simT + T.hitGraceS
        freeze = max(freeze, 0.1)
        onEvent("hit")
        if player.bells <= 0 {
            // restart at the last night-light
            if let cp = checkpoint {
                player.x = cp.x; player.y = cp.y; player.vx = 0; player.vy = 0
                player.bells = T.bells
                for e in entities where e.kind == .boss { e.hp = e.boss?.hp ?? e.hp; e.dead = false }
                bossAwake = false
            }
        }
    }

    private func wakeArena() {
        for e in entities where e.kind == .bossWall { e.hidden = false }
    }

    private func bossStep(_ e: Entity) {
        guard let boss = e.boss else { return }
        let frac = e.hp / boss.hp
        e.phase = frac > 0.66 ? 0 : (frac > 0.33 ? 1 : 2)
        // Simple readable pattern: drift toward the player, hop, and at lower phases lunge.
        let dir = player.x >= e.cx ? 1.0 : -1.0
        e.x0 += dir * (e.phase == 2 ? 2.6 : 1.4) * T.dt
        e.x1 += dir * (e.phase == 2 ? 2.6 : 1.4) * T.dt
        if e.t.truncatingRemainder(dividingBy: 1.1) < T.dt { e.vy = 3.2 }
        e.y0 = max(0, e.y0 + e.vy * T.dt)
        if e.y0 == 0 { e.vy = 0 }
        e.y1 = e.y0 + e.h
    }

    private func finishBossClear() {
        for e in entities where e.kind == .bossWall { e.hidden = true }
    }

    private func solidFloor(at x: Double) -> Bool {
        entities.contains { e in
            (e.kind == .floor || e.kind == .ledge) && !e.hidden && !e.dead && x > e.x0 && x < e.x1 && e.y1 <= 0.01
        }
    }

    private func sign(_ v: Double) -> Double { v >= 0 ? 1 : -1 }
}
