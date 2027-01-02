import Foundation

extension Kind {
    static let l3gate = Kind(rawValue: "l3gate"), l3slice = Kind(rawValue: "l3slice"), l3lid = Kind(rawValue: "l3lid")
    static let l3wall = Kind(rawValue: "l3wall"), l3bowl = Kind(rawValue: "l3bowl"), l3butter = Kind(rawValue: "l3butter")
    static let l3timer = Kind(rawValue: "l3timer"), l3egg = Kind(rawValue: "l3egg")
}

extension Phase {
    static let eggUp = Phase("eggUp"), eggDown = Phase("eggDown")
}

/// Level 3's counter and stove: pot lids, the crumb wall only an EX breaks, sugar bowls that refill, butter, the egg timer
/// the pair rides, egg cups, the arena gates and the golden slice over the shaft (web-playtest/level3.js).
enum StovePropKinds {
    static let all = [
        KindDef(.l3gate, solid: true),
        KindDef(.l3slice, solid: true),
        KindDef(.l3lid, solid: true, step: { _, e in if e.n > 0 { e.n -= 1 } }, isCoral: { _ in true },
                onPounce: { g, e in e.n = 10; g.sfx("cup-ring") }),
        KindDef(.l3wall, solid: true, make: { g, e in e.hp = g.crackleT("exTeach.wallHp"); e.maxHp = e.hp },
                onDamage: { _, e, why in if why != "ex" && why != "splinter" && why != "purr-dash" { e.hp = e.maxHp } },
                onKill: { g, e, _ in e.hidden = true; e.solid = false; g.sfx("scissor-crunch") }),
        KindDef(.l3bowl, make: { _, e in e.mate = e.spec["cube"].str ?? "" }, step: { $0.stoveBowlStep($1) }),
        KindDef(.l3butter, step: { g, e in
            if g.p.grounded && g.p.x > e.x0 && g.p.x < e.x1 && g.p.y >= e.y0 - 0.06 && g.p.y <= e.y1 { g.slickBy(g.crackleT("butter.rateMult")) }
        }),
        KindDef(.l3timer, solid: true, make: { _, e in e.oneWay = true; e.dx = 0; e.hidden = true }),     // Crackle drives it
        KindDef(.l3egg, solid: true, make: { _, e in e.state = .idle; e.baseY = e.y1 }, step: { $0.stoveEggStep($1) },
                isCoral: { $0.state == .idle }, onPounce: { g, e in e.state = .eggUp; e.t = 0; g.sfx("egg-cup-spring") }),
    ]
}

extension Game {

    func crackleT(_ path: String) -> Double { t.d("combat.crackle." + path) }

    /// Puts the cube back when it is spent or has been left far away.
    func stoveBowlStep(_ e: Entity) {
        guard let c = byId(e.mate) else { return }
        if c.state == .carried || c.state == .flying || c.state == .falling { e.n = 0; return }
        let cx = (c.x0 + c.x1) / 2
        let gone = c.state == .gone || c.hidden || c.y1 < -0.5 || (c.state == .loose && abs(cx - e.x) > 2.4)
        if !gone { e.n = 0; return }
        e.n += 1
        if e.n >= Int((crackleT("cubeRespawnS") * k.fps).rounded()) {
            let size = t.d("combat.cube.sizePt") * k.pt
            e.n = 0
            c.hidden = false; c.state = .loose; c.vx = 0; c.vy = 0; c.travel = 0
            c.x0 = e.x - size / 2; c.x1 = c.x0 + size; c.y0 = 0; c.y1 = size
        }
    }

    /// A pounce springs the cup up with the pair on it; it holds, then settles back.
    func stoveEggStep(_ e: Entity) {
        e.dy = 0
        let d = crackleT("lever.cupRiseKLs") * k.dt, top = crackleT("lever.cupHeightKL")
        if e.state == .eggUp {
            if e.y1 < top { let m = min(d, top - e.y1); e.y1 += m; e.dy = m }
            else { e.t += k.dt; if e.t >= crackleT("lever.cupUpS") { e.state = .eggDown } }
        } else if e.state == .eggDown {
            let m = min(d, e.y1 - e.baseY)
            e.y1 -= m; e.dy = -m
            if e.y1 <= e.baseY + 1e-6 { e.y1 = e.baseY; e.state = .idle; e.t = 0 }
        }
    }
}
