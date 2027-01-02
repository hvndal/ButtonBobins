import Foundation

extension Kind {
    static let teabed = Kind(rawValue: "teabed"), raft = Kind(rawValue: "raft")
    static let pour = Kind(rawValue: "pour"), rollLid = Kind(rawValue: "rollLid")
}

extension Phase {
    static let whole = Phase("whole"), dissolve = Phase("dissolve")
    static let pourOff = Phase("pourOff"), drip = Phase("drip"), pourOn = Phase("pourOn")
}

/// The tea bath and its dissolving sugar raft, the teapot's pour and its rolling lid.
enum TeapotKinds {
    static let all = [
        KindDef(.teabed, solid: true),
        KindDef(.raft, solid: true, make: { _, e in e.state = .whole }, step: { $0.raftStep($1) }),
        KindDef(.pour, hazard: true, make: { _, e in e.on = false; e.state = .pourOff }, step: { $0.pourStep($1) },
                touch: { g, e, _ in if e.on { g.hit() } }),
        KindDef(.rollLid, hazard: true, make: { $0.lidMake($1) }, step: { $0.lidStep($1) }, touch: { g, _, _ in g.hit() }),
    ]
}

private let eps = 1e-6

extension Game {

    func raftStep(_ e: Entity) {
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

    func placeLid(_ e: Entity, _ pos: Double) {
        e.x = e.spanX0 + pos + e.w * 0.5
        e.x0 = e.spanX0 + pos; e.x1 = e.x0 + e.w; e.y0 = e.baseY + e.lift; e.y1 = e.y0 + e.h
        e.ang = pos / (e.w * 0.5)
    }

    func pourStep(_ e: Entity) {
        let cyc = e.cycleS != 0 ? e.cycleS : l1("pour.cycleS"), off = l1("pour.offS"), drip = l1("pour.dripS")
        let u = ((simT + e.offsetS).truncatingRemainder(dividingBy: cyc) + cyc).truncatingRemainder(dividingBy: cyc)
        e.state = u < off ? .pourOff : (u < off + drip ? .drip : .pourOn)
        e.on = e.state == .pourOn
    }

    func lidStep(_ e: Entity) {
        let span = e.spanKL
        let u = ((simT * e.speedKLs + e.phaseKL).truncatingRemainder(dividingBy: 2 * span) + 2 * span).truncatingRemainder(dividingBy: 2 * span)
        let dir: Double = u < span ? 1 : -1
        placeLid(e, u < span ? u : 2 * span - u)
        if dir != e.dir { e.dir = dir; if abs(p.x - e.x) < 12 { sfx("cup-ring") } }
    }

    func lidMake(_ e: Entity) {
        let lid = "level1.finale.lid."
        e.w = t.d(lid + "widthKL"); e.h = t.d(lid + "heightKL"); e.lift = t.d(lid + "bottomAboveKL")
        e.spanKL = t.d(lid + "spanKL"); e.speedKLs = t.d(lid + "speedKLs"); e.phaseKL = 0; e.dir = 1
        placeLid(e, 0)
    }
}
