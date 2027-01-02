import Foundation

extension Kind {
    static let floor = Kind(rawValue: "floor"), ledge = Kind(rawValue: "ledge"), wall = Kind(rawValue: "wall")
    static let roomWall = Kind(rawValue: "roomWall"), fx = Kind(rawValue: "fx"), hintSpot = Kind(rawValue: "hintSpot")
    static let cog = Kind(rawValue: "cog"), ribbon = Kind(rawValue: "ribbon"), nl = Kind(rawValue: "nl"), box = Kind(rawValue: "box")
}

/// What every level uses: ground, walls, collectibles, night-lights, carried boxes and hints. In every level's registry.
enum CommonKinds {
    static let all = [
        KindDef(.floor, solid: true),
        KindDef(.ledge, solid: true),
        KindDef(.wall, solid: true),
        KindDef(.roomWall, solid: true),
        KindDef(.fx),
        KindDef(.hintSpot, step: { $0.hintStep($1) }),
        KindDef(.cog, make: { g, e in g.centreBox(e, e.x, e.y) }, touch: { g, e, _ in g.takeCog(e) }),
        KindDef(.ribbon, make: { g, e in g.centreBox(e, e.x, e.y) }, touch: { g, e, _ in g.takeRibbon(e) }),
        KindDef(.nl, touch: { g, e, _ in g.lightUp(e) }),
        KindDef(.box, make: { _, e in e.state = e.hidden ? .hidden : .loose }, step: { $0.boxStep($1) }, touch: { $0.tryScoop($1, $2) }),
    ]
}

extension Game {

    func boxStep(_ e: Entity) {
        if e.state == .flying { flyStep(e) }
        else if e.state == .carried { carriedPlace(e) }
        else if e.state == .falling { fallStep(e) }
    }

    func hintStep(_ e: Entity) {
        if p.x >= e.x0 && p.x <= e.x1 && !hintsSeen.contains(e.hintId) {
            hintsSeen.insert(e.hintId)
            events.append(.hint(id: e.hintId, key: e.hintKey))
        }
    }

    func takeCog(_ e: Entity) {
        if e.done { return }
        e.done = true; cogs += 1; e.ringF = k.cogRing
        events.append(.cog(x: e.x, y: e.y))
        sfx("cog-pickup"); sfx("colour-returns")
        if gunAmmo != nil && gunId == "pepper" && k.gunCogs.contains(cogs) { events.append(.gunLevel(gunLevel)); sfx("gun-wake") }
    }

    func takeRibbon(_ e: Entity) {
        if e.done || (!e.gate.isEmpty && !flag(e.gate)) { return }
        e.done = true; ribbons += 1; ribbonIds.append(e.id); e.ringF = k.cogRing
        sfx("lost-ribbon-found")
    }

    func lightUp(_ e: Entity) {
        if e.lit { return }
        e.lit = true
        if e.idx > currentCheckpoint { checkpoint(e) }
        if e.scale && !scaleDone { scaleDone = true; openCard(.scale) }
    }
}
