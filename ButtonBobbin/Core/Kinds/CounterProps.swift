import Foundation

extension Kind {
    static let bowl = Kind(rawValue: "bowl"), tin = Kind(rawValue: "tin"), shaker = Kind(rawValue: "shaker")
}

/// Coral things on the counter that answer a pounce: sugar bowls, the biscuit tin, the sleeping pepper shaker.
enum CounterPropKinds {
    static let all = [
        KindDef(.bowl, solid: true, isCoral: { !$0.cracked }, onPounce: { g, e in
            e.cracked = true
            for id in e.reveals { g.reveal(id) }
        }),
        KindDef(.tin, solid: true, step: { _, e in if e.dentF > 0 { e.dentF -= 1 } }, isCoral: { !$0.open }, onPounce: { $0.tinPounce($1) }),
        KindDef(.shaker, solid: true, isCoral: { !$0.awake }, onPounce: { $0.shakerPounce($1) }),
    ]
}

extension Game {

    func tinPounce(_ e: Entity) {
        e.n += 1; e.dentF = Int((0.25 * k.fps).rounded())
        sfx("pounce-land")
        if e.n >= Int(l1("tin.pounces")) { e.open = true; for id in e.reveals { reveal(id) } }
    }

    func shakerPounce(_ e: Entity) {
        e.awake = true
        // The gun is granted when the toss lands, shakerGagS from now.
        if wake == nil {
            let n = max(1, Int((l1("dress.shakerGagS") * k.fps).rounded()))
            wake = (left: n, total: n)
            flags["millF"] = Double(frame)
            pickF = frame + n
        }
        sfx("gun-wake")
    }
}
