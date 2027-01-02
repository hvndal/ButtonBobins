import Foundation

extension Kind {
    static let pad = Kind(rawValue: "pad"), plate = Kind(rawValue: "plate"), rack = Kind(rawValue: "rack"), crack = Kind(rawValue: "crack")
    static let burnt = Kind(rawValue: "burnt"), bubble = Kind(rawValue: "bubble"), jar = Kind(rawValue: "jar")
    static let sponge = Kind(rawValue: "sponge"), peg = Kind(rawValue: "peg")
}


/// What the pair climbs over the sink: one-way pads and rack plates, cracked tiles, burnt crusts, the bubble lift, the
/// sponge that takes bolts as pegs, and the webbed jar that wakes as the Toothpick Crossbow.
enum SinkRackKinds {
    static let all = [
        KindDef(.pad, solid: true, make: { $0.rackOneWay($1) }),
        KindDef(.plate, solid: true, make: { $0.rackOneWay($1) }, step: { $0.plateStep($1) }),
        KindDef(.rack, solid: true),
        KindDef(.crack, solid: true, make: { $0.crackMake($1) }, step: { $0.crackStep($1) }),
        KindDef(.burnt, solid: true, smashable: true),
        KindDef(.bubble, solid: true, make: { $0.bubbleMake($1) }, step: { $0.bubbleStep($1) }),
        KindDef(.jar, solid: true, isCoral: { !$0.awake }, onPounce: { $0.jarWake($1) }),
        KindDef(.sponge, solid: true, onBolt: { $0.spongeTakeBolt($1, $2) }),
        KindDef(.peg, solid: true, step: { _, e in e.fGone -= 1; if e.fGone <= 0 { e.hidden = true } }),
    ]
}

extension Game {

    func l2(_ p: String) -> Double { k.raw.d("combat.l2." + p) }

    func rackOneWay(_ e: Entity) { e.oneWay = e.spec["oneWay"].flag }

    /// Plates ring when stepped on. `n` counts the ring down, for the picture.
    func plateStep(_ e: Entity) {
        if e.n > 0 { e.n -= 1 }
        let on = playerOn(e)
        if on && !e.on { e.n = 14; sfx("cup-ring") }
        e.on = on
    }

    func crackMake(_ e: Entity) { rackOneWay(e); e.state = .idle }

    /// Falls tileFallS after the pair stands on it and comes back once the pair is clear of its place.
    func crackStep(_ e: Entity) {
        if e.state == .idle {
            if playerOn(e) { e.state = .active; e.t = 0; sfx("tile-crack") }
            return
        }
        e.t += k.dt
        if e.state == .active {
            if e.t >= l2("tileFallS") { e.state = .gone; e.t = 0; e.solid = false }
        } else if e.t >= l2("tileRespawnS") && !(p.x > e.x0 - 0.4 && p.x < e.x1 + 0.4 && p.y > e.y0 - 1.4 && p.y < e.y1 + 0.1) {
            e.state = .idle; e.solid = true
        }
    }

    func bubbleMake(_ e: Entity) {
        e.state = .active; e.baseY = e.y1; e.h = e.y1 - e.y0
        e.num["x0"] = e.x0; e.num["x1"] = e.x1
        e.rise = e.spec["rise"].num ?? l2("bubble.heightKL")
    }

    /// Rises with whatever stands on it, pops, and starts again from its place.
    func bubbleStep(_ e: Entity) {
        e.dy = 0
        if e.state == .active {
            e.dy = l2("bubble.riseKLs") * k.dt
            e.y0 += e.dy; e.y1 += e.dy
            if e.y1 >= e.baseY + e.rise { e.state = .gone; e.t = 0; e.solid = false; e.dy = 0; away(e); sfx("bubble-lift") }
        } else {
            e.t += k.dt
            if e.t >= l2("bubble.respawnS") {
                e.state = .active; e.solid = true
                e.x0 = e.num["x0"] ?? 0; e.x1 = e.num["x1"] ?? 0; e.y1 = e.baseY; e.y0 = e.baseY - e.h
            }
        }
    }

    func jarWake(_ e: Entity) {
        e.awake = true
        flags["xbow"] = 1
        giveGun("crossbow")
        pickF = frame                            // the picture's pickup flash
        sfx("gun-wake")
    }

    /// The bolt lodges in the face it struck as a peg to stand on. With all pegs in use the oldest one moves.
    func spongeTakeBolt(_ e: Entity, _ shot: Shot) {
        func bow(_ p: String) -> Double { k.raw.d("combat.crossbow." + p) }
        let name = e.spec["pegs"].str ?? ""
        let pegs = (0..<Int(bow("pegPool"))).compactMap { byId(name + "\($0)") }
        guard let peg = pegs.first(where: { $0.hidden }) ?? pegs.min(by: { $0.f0 < $1.f0 }) else { return }
        let w = bow("pegWidthPt") * k.pt, thick = bow("pegThickPt") * k.pt, left = shot.vx > 0
        peg.hidden = false; peg.f0 = frame; peg.fGone = Int((bow("pegS") * k.fps).rounded())
        peg.side = left ? -1 : 1
        peg.x0 = left ? e.x0 - w : e.x1; peg.x1 = left ? e.x0 : e.x1 + w
        peg.y1 = max(e.y0 + thick + 0.1, min(e.y1 - 0.05, shot.y + thick * 0.5)); peg.y0 = peg.y1 - thick
        sfx("peg-lodge")
    }
}
