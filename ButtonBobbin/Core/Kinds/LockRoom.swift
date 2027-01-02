import Foundation

extension Kind { static let lockRoom = Kind(rawValue: "lockRoom") }

/// A room that shuts until its waves of bunnies and moths are gone. Needs DustBunnyKinds and MothKinds in the level.
enum LockRoomKinds {
    static let all = [
        KindDef(.lockRoom, make: { _, e in e.state = .idle; e.waveIdx = -1; e.waveF = 0 }, step: { $0.roomStep($1) }),
    ]
}

extension Game {

    func roomAlive(_ e: Entity, _ w: Int) -> Int {
        e.waves[w].reduce(0) { n, id in n + ((byId(id).map { !$0.dead } ?? false) ? 1 : 0) }
    }

    func mothSend(_ m: Entity) {
        m.hidden = false
        m.state = .swoop; m.t = 0; m.sx = p.x + l1("lockRoom.mothOffKL"); m.x = m.sx; m.y = 3.4
        mothBox(m)
    }

    func roomSend(_ e: Entity, _ w: Int) {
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

    func roomStep(_ e: Entity) {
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
}
