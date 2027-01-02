#if DEBUG
/// A greybox level with every move and every engine rule of Levels 4 to 15 in it, for screenshots and for trying things out
/// (launch argument -bbGym, files in tools/levels/gym). Never in a shipped build. The kinds are bare stand-ins: the real
/// families have their own.
enum Gym {
    static let def = LevelDef(id: 15, built: true, families: [kinds], bossKey: "char.tempo", noFreedCard: true)

    static func kind(_ name: String) -> Kind { Kind(rawValue: name) }

    static let kinds: [KindDef] = [
        KindDef(kind("rope"), make: { $0.ropeMake($1) }, step: { $0.ropeStep($1) }, touch: { g, e, _ in g.ropeTouch(e) }, hold: { $0.ropeHold($1, $2) }),
        KindDef(kind("zip"), make: { $0.zipMake($1) }, touch: { g, e, _ in g.zipTouch(e) }, hold: { $0.zipHold($1, $2) }),
        KindDef(kind("cloth"), solid: true),
        KindDef(kind("gate"), solid: true),
        KindDef(kind("mover"), solid: true, make: { _, e in e.oneWay = true; e.num["x0"] = e.x0 }, step: { g, e in
            // There and back over `beats` beats.
            let w = e.x1 - e.x0, u = (g.beat / e.spec.d("beats")).truncatingRemainder(dividingBy: 1)
            let x = (e.num["x0"] ?? 0) + e.spec.d("far") * (u < 0.5 ? 2 * u : 2 - 2 * u)
            e.dx = x - e.x0; e.x0 = x; e.x1 = x + w
        }),
        KindDef(kind("fan"), step: { g, e in
            if g.p.x > e.x0 && g.p.x < e.x1 && g.p.y < e.y1 && g.p.y >= e.y0 - 0.1 { g.air.pushX += e.spec.d("pxPtS") * g.k.pt }
        }),
        KindDef(kind("coralTarget"), make: { g, e in g.centreBox(e, e.x, e.y) }),
        // A boss that only stands there: half his health is a phase.
        KindDef(kind("dummy"), boss: true, make: { _, e in e.hp = e.spec["hp"].num ?? 200; e.maxHp = e.hp }, onDamage: { g, e, _ in
            if e.hp <= e.maxHp / 2, let second = g.head.phases.dropFirst().first { g.setBossPhase(second) }
        }),
    ]
}
#endif
