import Foundation

/// Hanging from something: the hook that lets a kind hold the pair (KindDef `hold`), and the two holds every act uses.
/// A kind takes the pair with `grab(e)`; from then on its `hold` says each step where it is (sets `p.x`, `p.y`) until `letGo`.
struct HoldInput: Sendable {
    /// -1, 0 or 1; `y` up is positive.
    let x, y: Double
    let jump: Bool
}

extension Game {

    /// True if the pair hangs on it now. `move`: what the level must have taught ("rope", "zip").
    @discardableResult
    func grab(_ e: Entity, move: String) -> Bool {
        guard p.held < 0, toss == nil, can(move), frame >= p.m.againAt, p.pounce == 0, p.hb.ph != 1, p.m.mantleLeft == 0,
              !(p.carry >= 0 && ents[p.carry].spec["heavy"].flag), let i = ents.firstIndex(where: { $0 === e }) else { return false }
        p.held = i
        p.m.holdF = 0; p.m.kickSide = 0; p.m.low = false; p.m.carryV = 0
        p.m.stamina = rule("scrambleS") * k.fps
        p.hbAirLeft = k.hbPerAir; p.fluttersLeft = k.flPerAir
        p.grounded = false; p.rideEnt = -1; p.airKind = .none; p.jumpedSince = true; p.flut = 0; p.lockUntil = 0; p.easeF = 0
        p.vx = 0; p.vy = 0
        cancelHeadbutt()
        sfx("bobbin-happy-chirp")
        return true
    }

    /// Lets go: up by `height` KL (0: just falls), with this sideways speed.
    func letGo(height: Double = 0, vx: Double = 0) {
        guard p.held >= 0 else { return }
        p.held = -1
        p.m.act = .none
        p.m.againAt = frame + mv.againF
        if height > 0 { takeoff((2 * gRise * height).squareRoot(), .bounce); sfx("kitten-jump") }
        else { p.airKind = .fall; p.airF = 0; p.vy = 0 }
        p.vx = vx
        p.m.carryV = abs(vx) > k.run ? abs(vx) : 0
        if vx != 0 { p.facing = vx > 0 ? 1 : -1 }
    }

    func holdTick(jump: Bool) {
        let e = ents[p.held]
        guard !e.hidden, let hold = e.def.hold else { letGo(); return }
        let x = p.stickX == 0 ? 0 : (p.stickX > 0 ? 1.0 : -1.0)
        let y = input.throwDir == 1 || input.axisY < -0.5 ? 1.0 : (input.axisY > 0.5 || input.mask & Buttons.down != 0 ? -1.0 : 0)
        let x0 = p.x, y0 = p.y
        hold(self, e, HoldInput(x: x, y: y, jump: jump))
        guard p.held >= 0 else { return }
        if p.m.holdF == 0 { p.m.offX = x0 - p.x; p.m.offY = y0 - p.y }
        p.m.offX *= 0.8; p.m.offY *= 0.8
        p.x += p.m.offX; p.y += p.m.offY
        p.m.holdF += 1
    }

    func swapInHold() { if can("swap") { swapLeader() } }

    private func blocked(_ x: Double, _ y: Double) -> Bool {
        let half = k.bodyW * 0.5 - 1e-6
        return ents.contains { $0.solid && !$0.hidden && !$0.oneWay && $0.x1 > x - half && $0.x0 < x + half && $0.y1 > y + 1e-6 && $0.y0 < y + k.bodyH - 1e-6 }
    }

    // MARK: - rope, thread, chain, ladder
    // Fields: x, y0, y1; swingS (left out: it hangs still); beltPtS (it runs, and carries the pair along).

    func ropeMake(_ e: Entity) { e.x0 = e.x - 0.05; e.x1 = e.x + 0.05 }

    /// Swings on by itself when nobody holds it.
    func ropeStep(_ e: Entity) {
        guard let s = e.spec["swingS"].num, s > 0, e.num["ang"] ?? 0 != 0 || e.num["turn"] ?? 0 != 0 else { return }
        if p.held >= 0 && ents[p.held] === e { return }
        ropeSwing(e, s, push: 0, depth: 1, damp: 1.6)
    }

    private func ropeSwing(_ e: Entity, _ periodS: Double, push: Double, depth: Double, damp: Double) {
        let w = 2 * Double.pi / periodS
        var a = e.num["ang"] ?? 0, v = e.num["turn"] ?? 0
        v += (-w * w * sin(a) + push / max(0.5, depth) - damp * v) * k.dt
        let top = mv.swingMax / max(0.5, depth)
        v = max(-top, min(top, v))
        a += v * k.dt
        if push == 0 && abs(a) < 1e-4 && abs(v) < 1e-3 { a = 0; v = 0 }
        e.num["ang"] = a; e.num["turn"] = v
    }

    /// The pair's box touches it: in the air it grabs by itself, from the ground with Up.
    func ropeTouch(_ e: Entity) {
        if p.grounded ? input.throwDir != 1 : p.y + k.bodyH * 0.5 > e.y1 { return }
        let vx = p.vx
        guard grab(e, move: "rope") else { return }
        let depth = max(0, e.y1 - (p.y + k.bodyH * 0.5))
        p.m.along = depth
        // Arriving with speed sets it swinging.
        if e.spec["swingS"].num != nil { e.num["turn"] = (e.num["turn"] ?? 0) + max(-mv.swingMax, min(mv.swingMax, vx)) * 0.6 / max(0.5, depth) }
    }

    func ropeHold(_ e: Entity, _ h: HoldInput) {
        p.m.act = .rope
        let long = e.y1 - e.y0, period = e.spec["swingS"].num ?? 0
        let a0 = e.num["ang"] ?? 0, d0 = p.m.along
        var d = d0 - (h.y > 0 ? mv.ropeUp : h.y < 0 ? -mv.ropeDown : 0) * k.dt - (e.spec["beltPtS"].num ?? 0) * k.pt * k.dt
        let end = long + k.bodyH * 0.1
        if h.y < 0 && d > end && d0 >= end { letGo(); return }        // off the lower end
        d = max(0, min(end, d))
        if period > 0 { ropeSwing(e, period, push: h.x * mv.swingPush, depth: max(0.5, d), damp: h.x == 0 ? mv.swingDamp : 0) }
        if h.x != 0 { p.facing = h.x }
        func place(_ depth: Double, _ ang: Double) -> (x: Double, y: Double) { (e.x + sin(ang) * depth, e.y1 - cos(ang) * depth - k.bodyH * 0.5) }
        let ang = e.num["ang"] ?? 0, side = (e.num["turn"] ?? 0) * d * cos(ang)
        if h.jump {
            let vx = max(-mv.swingMax, min(mv.swingMax, side + h.x * k.run))
            letGo(height: h.y < 0 ? 0 : mv.ropeLetGo, vx: vx)
            return
        }
        var to = place(d, ang)
        if blocked(to.x, to.y) {                                  // a ceiling or a wall: stay where there is room
            to = place(d, a0)
            if blocked(to.x, to.y) { d = d0; to = place(d0, a0) }
            e.num["ang"] = a0; e.num["turn"] = 0
        }
        // Climbing or sinking down onto a floor ends the climb.
        if to.y <= p.y, let floor = ents.filter({ $0.solid && !$0.hidden && solidOverlapX($0) && $0.y1 <= p.y + 1e-6 && $0.y1 >= to.y - 1e-6 }).map(\.y1).max(), p.m.holdF > 0 {
            p.x = to.x; p.y = floor
            letGo()
            return
        }
        p.m.along = d
        p.x = to.x; p.y = to.y
    }

    // MARK: - zip line
    // Fields: x0, y0 where it begins, x1, y1 where it ends, wherever that is. The box of the entity becomes what it covers.

    func zipMake(_ e: Entity) {
        e.num["ax"] = e.x0; e.num["ay"] = e.y0; e.num["bx"] = e.x1; e.num["by"] = e.y1
        let xs = (min(e.x0, e.x1), max(e.x0, e.x1)), ys = (min(e.y0, e.y1), max(e.y0, e.y1))
        e.x0 = xs.0; e.x1 = xs.1; e.y0 = ys.0; e.y1 = ys.1
    }

    private func zipLine(_ e: Entity) -> (ax: Double, ay: Double, dx: Double, dy: Double, long: Double) {
        let ax = e.num["ax"] ?? 0, ay = e.num["ay"] ?? 0, dx = (e.num["bx"] ?? 0) - ax, dy = (e.num["by"] ?? 0) - ay, l = (dx * dx + dy * dy).squareRoot()
        return (ax, ay, dx / l, dy / l, l)
    }

    func zipTouch(_ e: Entity) {
        guard !p.grounded else { return }
        let z = zipLine(e), at = (p.x - z.ax) * z.dx + (p.y + k.bodyH - z.ay) * z.dy
        guard at >= -mv.wallReach, at <= z.long * 0.9 else { return }
        let off = abs((p.x - z.ax) * z.dy - (p.y + k.bodyH - z.ay) * z.dx)
        let was = p.vx
        guard off <= 0.35, grab(e, move: "zip") else { return }
        p.m.along = max(0, at)
        e.num["v"] = min(mv.zipTo, max(mv.zipFrom, was * z.dx))
        sfx("throw")
    }

    func zipHold(_ e: Entity, _ h: HoldInput) {
        p.m.act = .zip
        let z = zipLine(e)
        let v = min(mv.zipTo, (e.num["v"] ?? mv.zipFrom) + (mv.zipTo - mv.zipFrom) / mv.zipOver * k.dt)
        e.num["v"] = v
        p.facing = z.dx >= 0 ? 1 : -1
        if h.jump { letGo(height: mv.zipLetGo, vx: v * z.dx); return }
        p.m.along += v * k.dt
        let s = min(z.long, p.m.along), x = z.ax + z.dx * s, y = z.ay + z.dy * s - k.bodyH
        if blocked(x, y) { letGo(); return }
        p.x = x; p.y = y
        if p.m.along >= z.long { letGo(vx: v * z.dx) }
    }
}
