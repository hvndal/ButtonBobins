import Foundation

/// Builds the entity list for a level from its meta, following the design-v3 script
/// for that act (docs/design-v3.md "Act I" to "Act V"). Deterministic: no random.
enum LevelBuilder {

    static func build(_ meta: LevelMeta) -> [Entity] {
        var ents: [Entity] = []
        let len = meta.lengthKL

        // Night-lights every ~90 KL, never inside the arena (design v3: every 45-75 s of play).
        var nlIdx = 0
        var nlX = 18.0
        while nlX < len - 60 {
            let y = meta.type == .climb ? climbPadY(at: nlX, len: len) : 0
            let e = Entity(kind: .nightLight, x0: nlX - 0.5, x1: nlX + 0.5, y0: y, y1: y + 1.3)
            e.nlIndex = nlIdx
            ents.append(e)
            nlIdx += 1
            nlX += 90
        }

        switch meta.type {
        case .stage: buildStage(meta, &ents, len)
        case .climb: buildClimb(meta, &ents, len)
        case .boss: buildBossLevel(meta, &ents, len)
        }
        return ents
    }

    // MARK: - Stage

    private static func buildStage(_ meta: LevelMeta, _ ents: inout [Entity], _ len: Double) {
        // Floor with two pits (jumpable).
        let pits: [(Double, Double)] = [(len * 0.35, len * 0.35 + 3.2), (len * 0.62, len * 0.62 + 3.2)]
        var segStart = 0.0
        for (p0, p1) in pits {
            if p0 > segStart { ents.append(floor(segStart, p0)) }
            segStart = p1
        }
        ents.append(floor(segStart, len))
        // Ledges over the pits for the ribbons.
        for (p0, _) in pits {
            ents.append(Entity(kind: .ledge, x0: p0 - 1, x1: p0 + 5, y0: 2.6, y1: 3.0))
        }
        scatter(meta, &ents, len)
        // Mid-boss arena at the end.
        if let mid = meta.midBoss { arena(meta, &ents, len, boss: mid, mid: true) }
    }

    // MARK: - Climb

    private static func climbPadY(at x: Double, len: Double) -> Double {
        // The diagonal staircase: pads rise about 1.2 KL per 6 KL of x, up to ~30+ KL.
        let t = min(1, x / len)
        return 2 + t * 34
    }

    private static func buildClimb(_ meta: LevelMeta, _ ents: inout [Entity], _ len: Double) {
        var x = 8.0
        var y = 1.2
        var n = 0
        while x < len - 30 {
            let w = 4.0
            let pad = Entity(kind: .pad, x0: x, x1: x + w, y0: y - 0.4, y1: y)
            ents.append(pad)
            n += 1
            if n % 4 == 0 { // a landing
                ents.append(Entity(kind: .ledge, x0: x - 1, x1: x + w + 2, y0: y - 0.4, y1: y))
            }
            x += 6.5
            y += 1.15
        }
        ents.append(floor(0, 8)) // start floor
        scatter(meta, &ents, len)
        if let mid = meta.midBoss { arena(meta, &ents, len, boss: mid, mid: true) }
    }

    // MARK: - Boss level

    private static func buildBossLevel(_ meta: LevelMeta, _ ents: inout [Entity], _ len: Double) {
        ents.append(floor(0, len))
        // A few enemies on the approach.
        spawnWave(&ents, at: len * 0.25, kind: .bunny, count: 3)
        spawnWave(&ents, at: len * 0.45, kind: .moth, count: 2)
        if let boss = meta.boss { arena(meta, &ents, len, boss: boss, mid: false) }
    }

    // MARK: - Shared pieces

    private static func floor(_ x0: Double, _ x1: Double) -> Entity {
        Entity(kind: .floor, x0: x0, x1: x1, y0: -20, y1: 0)
    }

    private static func scatter(_ meta: LevelMeta, _ ents: inout [Entity], _ len: Double) {
        // Cogs in arcs, ribbons (3 per level), the gun pickup, enemy waves, a hazard strip.
        var x = 30.0
        while x < len - 80 {
            for i in 0..<5 { ents.append(cog(x + Double(i) * 1.1, y: 0.7 + sin(Double(i) * 1.3) * 0.5)) }
            x += 24
        }
        // Ribbons: one high, one behind a hazard, one near the end.
        ents.append(ribbon(len * 0.2, 3.4, "r1"))
        ents.append(ribbon(len * 0.55, 1.2, "r2"))
        ents.append(ribbon(len * 0.85, 1.2, "r3"))
        // The level's gun on a webbed stand mid-level.
        if let gun = meta.gun {
            let g = Entity(kind: .gunPickup, x0: len * 0.42 - 0.8, x1: len * 0.42 + 0.8, y0: 0, y1: 1.6)
            g.gun = gun
            ents.append(g)
        }
        // Enemy waves.
        spawnWave(&ents, at: len * 0.3, kind: .bunny, count: 4)
        spawnWave(&ents, at: len * 0.5, kind: .moth, count: 3)
        spawnWave(&ents, at: len * 0.68, kind: .bunny, count: 3)
        if meta.type != .boss { spawnWave(&ents, at: len * 0.78, kind: .heavy, count: 1) }
        // A hazard strip to pounce over / duck under.
        let hz = Entity(kind: .hazard, x0: len * 0.55 - 3, x1: len * 0.55 + 3, y0: 0, y1: 0.5)
        ents.append(hz)
    }

    private static func spawnWave(_ ents: inout [Entity], at x: Double, kind: EntityKind, count: Int) {
        for i in 0..<count {
            let e = Entity(kind: kind, x0: x + Double(i) * 2.2 - 1, x1: x + Double(i) * 2.2 + 1,
                           y0: kind == .moth ? 2.5 : 0, y1: (kind == .moth ? 2.5 : 0) + (kind == .heavy ? 2.3 : 1.15))
            e.hp = kind == .heavy ? 300 : (kind == .moth ? 8 : 12)
            e.homeX = e.cx
            ents.append(e)
        }
    }

    private static func cog(_ x: Double, y: Double) -> Entity {
        Entity(kind: .cog, x0: x - 0.4, x1: x + 0.4, y0: y - 0.4, y1: y + 0.4)
    }

    private static func ribbon(_ x: Double, _ y: Double, _ id: String) -> Entity {
        let e = Entity(kind: .ribbon, x0: x - 0.5, x1: x + 0.5, y0: y - 0.5, y1: y + 0.5)
        e.ribbonId = id
        return e
    }

    /// The boss arena: walls at both ends, the boss between them, a wake trigger.
    private static func arena(_ meta: LevelMeta, _ ents: inout [Entity], _ len: Double, boss: BossKind, mid: Bool) {
        let ax0 = len - (mid ? 24 : 60)
        let ax1 = len - 4
        for x in [ax0, ax1] {
            let w = Entity(kind: .bossWall, x0: x - 0.6, x1: x + 0.6, y0: -20, y1: 8)
            w.hidden = true
            ents.append(w)
        }
        let b = Entity(kind: .boss, x0: (ax0 + ax1) / 2 - 2, x1: (ax0 + ax1) / 2 + 2, y0: 0, y1: 3.2)
        b.boss = boss
        b.hp = boss.hp
        ents.append(b)
        let tr = Entity(kind: .trigger, x0: ax0 - 6, x1: ax0 - 5.9, y0: -1, y1: 8)
        ents.append(tr)
    }
}
