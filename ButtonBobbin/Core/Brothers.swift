import Foundation

/// What the brothers do apart: Brother Toss (Up + Swap, from Level 11) and Bobbin Breakaway (by itself, when his scarf is full).
struct Toss {
    enum Ph: Sendable { case up, climb, back }
    var ph = Ph.up
    /// Bobbin's feet.
    var x, y: Double
    var vy: Double
    /// The climb: from where to where, and how long it has run.
    var fromX = 0.0, fromY = 0.0, toX = 0.0, toY = 0.0, f = 0
}

struct Away {
    var left: Int
    /// The next strike, 0 first; the last one is the finisher.
    var strike = 0
    /// Where Bobbin is, for the picture, and whom he is at (place in `ents`).
    var x, y: Double
    var target: Int
    var hitF = -999
}

extension Game {

    // MARK: - Brother Toss

    var canToss: Bool {
        can("toss") && !solo && away == nil && toss == nil && p.grounded && p.leader == .button && p.held < 0 && p.carry < 0
            && p.hb.ph == 0 && p.pounce == 0 && frame >= tossAgainAt
    }

    func startToss() -> Bool {
        guard canToss else { return false }
        toss = Toss(x: p.x, y: p.y, vy: (2 * k.gRise * mv.toss * 1.01).squareRoot())
        p.vx = 0; p.duck = false; p.skidOn = false
        p.m.act = .tossing
        sfx("throw")
        return true
    }

    /// Nothing can hurt the brothers until Button's feet are on the ledge. True while he is climbing: that step is done here.
    func tossTick() -> Bool {
        guard var t = toss else { return false }
        p.graceUntil = max(p.graceUntil, frame + 1)
        p.m.act = .tossing
        defer { if toss != nil { toss = t } }
        switch t.ph {
        case .up:
            let was = t.y
            t.vy -= k.gRise * k.dt
            t.y += t.vy * k.dt
            takeOnTheWay(t)
            if let ring = ceiling(t) {
                if ring.spec["opensBy"].str != nil && strike(ring, by: "toss") { sfx("unlock-door") }
                t.y = min(t.y, ring.y0 - mv.tossH); t.vy = 0; t.ph = .back
            } else if let top = ledge(t, from: was) {
                t.ph = .climb; t.f = 0; t.fromX = p.x; t.fromY = p.y; t.toX = top.x; t.toY = top.y; t.x = top.x; t.y = top.y
                p.grounded = false; p.rideEnt = -1
                sfx("bobbin-happy-chirp")
            } else if t.vy <= 0 { t.ph = .back }
        case .back:
            // He flutters down to his brother, wherever that one has been carried.
            t.vy = max(t.vy - k.gRise * k.dt, -k.maxFall * 0.6)
            t.y += t.vy * k.dt
            t.x += (p.x - t.x) * min(1, 10 * k.dt)
            if t.y <= p.y + k.bodyH * 0.4 { endToss() }
        case .climb:
            t.f += 1
            let u = min(1, Double(t.f) / Double(mv.tossClimbF))
            // Up the scarf first, then over the edge.
            let up = min(1, u / 0.8), over = max(0, (u - 0.7) / 0.3)
            p.y = t.fromY + (t.toY - t.fromY) * up
            p.x = t.fromX + (t.toX - t.fromX) * over
            p.vx = 0; p.vy = 0
            if t.f >= mv.tossClimbF {
                p.x = t.toX; p.y = t.toY
                p.airKind = .fall; p.airF = 0
                endToss()
            }
            return true
        }
        return false
    }

    private func endToss() {
        toss = nil
        tossAgainAt = frame + mv.tossAgainF
        p.m.act = .none
    }

    private func takeOnTheWay(_ t: Toss) {
        let half = mv.tossW * 0.5
        for e in ents where !e.hidden && (e.k == .cog || e.k == .ribbon) && e.x1 > t.x - half && e.x0 < t.x + half && e.y1 > t.y && e.y0 < t.y + mv.tossH {
            if e.k == .cog { takeCog(e) } else { takeRibbon(e) }
        }
    }

    private func ceiling(_ t: Toss) -> Entity? {
        let half = mv.tossW * 0.5, head = t.y + mv.tossH
        return ents.first { $0.solid && !$0.hidden && !$0.oneWay && $0.x1 > t.x - half && $0.x0 < t.x + half && head > $0.y0 && t.y < $0.y0 }
    }

    /// The top of something within reach whose edge Bobbin's paws pass now, with room for both on it.
    private func ledge(_ t: Toss, from was: Double) -> (x: Double, y: Double)? {
        let half = k.bodyW * 0.5
        var best: (x: Double, y: Double)?
        for s in ents where s.solid && !s.hidden && s.y1 > was - 1e-6 && s.y1 <= t.y + 0.03 && s.y1 - p.y >= mv.tossMin {
            guard t.x >= s.x0 - mv.tossReach - half, t.x <= s.x1 + mv.tossReach + half else { continue }
            let x = s.x1 - s.x0 > 2 * half ? min(s.x1 - half, max(s.x0 + half, t.x)) : (s.x0 + s.x1) * 0.5
            let room = !ents.contains { $0.solid && !$0.hidden && !$0.oneWay && $0.x1 > x - half + 1e-6 && $0.x0 < x + half - 1e-6 && $0.y1 > s.y1 + 1e-6 && $0.y0 < s.y1 + k.bodyH - 1e-6 }
            if room && s.y1 > best?.y ?? -1e9 { best = (x, s.y1) }
        }
        return best
    }

    // MARK: - Breakaway

    /// Full at 1. He goes by himself unless `options.autoBreakaway` is off; then, or sooner, on a double tap of Swap.
    var scarfFull: Bool { scarf >= 1 }

    /// Things only a Breakaway breaks: coral targets, and whatever the file marks.
    private func waitsForBreakaway(_ e: Entity) -> Bool {
        e.k.rawValue == "coralTarget" || e.spec["needsBreakaway"].flag || e.spec["breakaway"].flag
    }

    private func far(_ e: Entity) -> Double {
        let dx = (e.x0 + e.x1) * 0.5 - p.x, dy = (e.y0 + e.y1) * 0.5 - (p.y + k.bodyH * 0.5)
        return (dx * dx + dy * dy).squareRoot()
    }

    /// A coral target in reach comes first, then the nearest enemy.
    private func awayTarget() -> Int? {
        var best: Int?, bd = mv.awayReach, coral = false
        for (i, e) in ents.enumerated() where !e.hidden {
            let target = waitsForBreakaway(e) && !e.open && e.num["struck"] == nil
            guard target || (e.hp > 0 && !e.dead) else { continue }
            let d = far(e)
            if d <= mv.awayReach && (target && !coral || (target == coral && d < bd)) { best = i; bd = d; coral = target }
        }
        return best
    }

    /// Every real level has it (they have a boss); test levels ask for it by name.
    private var hasBreakaway: Bool { !solo && (!head.phases.isEmpty || head.moves.contains("breakaway")) }

    func scarfTick(swapP: inout Bool) {
        if away != nil { swapP = false; awayTick(); return }
        guard hasBreakaway else { return }
        if swapP {
            let twice = frame - lastSwapP <= mv.awayTapF
            lastSwapP = frame
            if twice && scarfFull && leap() { swapP = false; return }
        }
        if !scarfFull {
            // It fills while there is somebody to fight, faster for a while after a lost bell.
            guard ents.contains(where: { $0.hp > 0 && !$0.dead && !$0.hidden && far($0) < mv.awayReach }) else { return }
            let fast = frame - lastBellF < mv.awayFastF && lastBellF >= 0
            scarf = min(1, scarf + (fast ? mv.awayFast : 1) / (rule("breakawayS") * k.fps))
            if scarfFull { sfx("purr-meter-full") }
        } else if options.autoBreakaway && p.grounded && p.rideEnt >= 0 && ents[p.rideEnt].dx == 0 && toss == nil && p.hb.ph == 0 && p.pounce == 0 && frame >= warnedUntil {
            _ = leap()
        }
    }

    /// A boss says so while an attack is being announced: Bobbin does not leave in the middle of a warning.
    func warn(until f: Int) { warnedUntil = max(warnedUntil, f) }

    private func leap() -> Bool {
        guard p.held < 0, toss == nil, let i = awayTarget() else { return false }
        // The first tap of a double tap may just have put Bobbin in front: he swaps back without waiting.
        if p.leader == .bobbin { p.swapCool = 0; swapLeader() }
        scarf = 0
        p.m.low = false
        away = Away(left: mv.awayF, x: p.x, y: p.y + k.bodyH * 0.7, target: i)
        events.append(.breakaway(x: p.x, y: p.y + k.bodyH * 0.7))
        sfx("bobbin-happy-chirp")
        return true
    }

    private func awayTick() {
        guard var a = away else { return }
        a.left -= 1
        defer { away = a.left > 0 ? a : nil }
        var e = ents[a.target]
        if e.hidden || (!waitsForBreakaway(e) && (e.dead || !(e.hp > 0))) || e.num["struck"] != nil {
            guard let next = awayTarget() else { a.x += (p.x - a.x) * 0.08; a.y += (p.y + k.bodyH * 0.7 - a.y) * 0.08; return }
            a.target = next; e = ents[next]
        }
        // Six strikes and a finisher, evenly over the time; he is at the target a moment before the first.
        let n = mv.awayStrikes + 1, each = mv.awayF / (n + 1), age = mv.awayF - a.left
        let cx = (e.x0 + e.x1) * 0.5, cy = (e.y0 + e.y1) * 0.5, home = a.left < each
        let tx = home ? p.x : cx + (a.strike % 2 == 0 ? -0.5 : 0.5), ty = home ? p.y + k.bodyH * 0.7 : cy
        a.x += (tx - a.x) * 0.16; a.y += (ty - a.y) * 0.16
        guard a.strike < n, age >= each * (a.strike + 1) else { return }
        let last = a.strike == n - 1
        a.strike += 1; a.hitF = frame
        lastHit = (cx, cy)
        if waitsForBreakaway(e) {
            if !strike(e, by: "breakaway") { e.num["struck"] = Double(frame) }
            announce("breakaway:" + e.id)
            askFreeze("headbutt"); sfx("scissor-crunch")
        } else {
            damage(e, last ? mv.awayFinish : mv.awayDamage, "breakaway", noPips: true)
        }
    }
}
