import Foundation

extension Kind {
    static let usher = Kind(rawValue: "usher"), ubolt = Kind(rawValue: "ubolt")
    static let fork = Kind(rawValue: "fork"), drip = Kind(rawValue: "drip")
}

extension Phase {
    static let aim = Phase("aim"), dropping = Phase("dropping"), splash = Phase("splash")
}

/// What hurts on the way up the sink, besides the bunnies (PathBunny.swift): Usher snipers and their bolts, forks that jab
/// on the beat, and the tap's drips, whose splash throws the pair up.
enum SinkFoeKinds {
    static let all = [
        KindDef(.usher, hazard: true, make: { $0.sniperMake($1) }, step: { $0.sniperStep($1) },
                touch: { g, e, _ in if !e.dead { g.hit() } },
                onKill: { g, e, why in g.sinkPop(e, why); e.hidden = true; g.byId(e.id + "b")?.hidden = true }),
        KindDef(.ubolt, hazard: true, step: { $0.sniperBoltStep($1) }, touch: { g, e, _ in g.hit(); e.hidden = true }),
        KindDef(.fork, hazard: true, make: { g, e in e.baseY = e.spec["base"].num ?? 0; e.offsetS = e.spec["off"].num ?? 0; g.away(e) },
                step: { $0.forkStep($1) }, touch: { g, e, _ in if e.on { g.hit() } }),
        KindDef(.drip, hazard: true, make: { $0.dripMake($1) }, step: { $0.dripStep($1) }, touch: { g, e, _ in g.dripTouch(e) }),
    ]
}

extension Game {

    func sinkPop(_ e: Entity, _ why: String) {
        events.append(.burst(x: (e.x0 + e.x1) / 2, y: e.y0, h: e.y1 - e.y0, pepper: why == "pepper", big: false))
    }

    func sniperMake(_ e: Entity) {
        e.state = .idle; e.hp = l2("usherHp"); e.maxHp = e.hp
        e.num["crossbowMult"] = t.d("combat.crossbow.homeMult")
        e.num["cool"] = 1.2
        e.w = 1; e.h = 0.8
        e.x = e.spec["px"].num ?? 0; e.baseY = e.spec["py"].num ?? 0; e.y = e.baseY
        setBox(e, e.w, e.h)
    }

    /// Hovers at its post. With the pair in range it raises its wings (`open`), then sends one slow bolt where they stand.
    func sniperStep(_ e: Entity) {
        if e.dead { return }
        e.t += k.dt
        e.y = e.baseY + 0.22 * sin(e.t * 2.4)
        setBox(e, e.w, e.h)
        if stalled(e) { return }
        if e.state == .idle {
            if !(abs(p.x - e.x) < 12 && abs(p.y - e.baseY) < 7) { return }
            e.state = .aim
        }
        var cool = (e.num["cool"] ?? 0) - k.dt
        if cool <= l2("usherWingS") { e.open = true }
        if cool <= 0 {
            cool = l2("usherEveryS"); e.open = false
            if let b = byId(e.id + "b"), b.hidden {
                let sx = (e.x0 + e.x1) / 2, sy = e.y0 + 0.4, dx = p.x - sx, dy = p.y + 0.7 - sy
                let d = max(0.5, (dx * dx + dy * dy).squareRoot()), v = l2("usherBoltPtS") * k.pt
                b.hidden = false; b.x = sx; b.y = sy; b.vx = dx / d * v; b.vy = dy / d * v
                b.fGone = Int((3.5 * k.fps).rounded())
                sniperBoltBox(b)
                sfx("suds-fling")
            }
        }
        e.num["cool"] = cool
    }

    private func sniperBoltBox(_ b: Entity) { b.x0 = b.x - 0.2; b.x1 = b.x + 0.2; b.y0 = b.y - 0.2; b.y1 = b.y + 0.2 }

    func sniperBoltStep(_ e: Entity) {
        e.x += e.vx * k.dt; e.y += e.vy * k.dt; e.fGone -= 1
        sniperBoltBox(e)
        if e.fGone <= 0 { e.hidden = true }
    }

    /// Out (`on`) at the top of every second beat; `open` is the 0.3 s lift that tells it.
    func forkStep(_ e: Entity) {
        let period = levelCycleBeatS * l2("forkBeats"), now = (Double(frame) * k.dt + e.offsetS).truncatingRemainder(dividingBy: period)
        e.on = now < l2("forkOutS")
        e.open = !e.on && now > period - 0.3
        if e.on { e.x0 = e.x - 0.3; e.x1 = e.x + 0.3; e.y0 = e.baseY; e.y1 = e.baseY + 1.5 } else { away(e) }
    }

    func dripMake(_ e: Entity) {
        e.state = .idle; e.waveIdx = -1
        e.baseY = e.spec["base"].num ?? 0; e.lift = e.spec["topH"].num ?? 0; e.offsetS = e.spec["off"].num ?? 0
        away(e)
    }

    /// Falls from `lift` above its pad, splashes there, waits. `waveF` numbers the drop and `waveIdx` is the last one used.
    func dripStep(_ e: Entity) {
        let every = l2("dripEveryS"), fall = l2("dripFallS"), now = Double(frame) * k.dt + e.offsetS
        e.waveF = Int((now / every).rounded(.down))
        let u = now - Double(e.waveF) * every
        if u < fall {
            e.state = .dropping
            e.y = e.baseY + e.lift - e.lift * (u / fall) * (u / fall)
            e.x0 = e.x - 0.25; e.x1 = e.x + 0.25; e.y0 = e.y - 0.3; e.y1 = e.y + 0.3
        } else if u < fall + l2("dripSplashS") {
            e.state = .splash; e.u = (u - fall) / l2("dripSplashS")
            e.x0 = e.x - 0.9; e.x1 = e.x + 0.9; e.y0 = e.baseY; e.y1 = e.baseY + 0.5
        } else { e.state = .idle; away(e) }
    }

    func dripTouch(_ e: Entity) {
        if e.state == .dropping { hit(); return }
        if e.state == .splash && e.waveIdx != e.waveF {
            e.waveIdx = e.waveF
            sinkLaunch(k.v0 * k.v0 / (2 * k.gRise) * l2("splashMult"))
            sfx("splash-bounce")
        }
    }

    /// Sends the pair up to a height from where they are, as a bounce does.
    func sinkLaunch(_ height: Double) { takeoff((2 * k.gRise * height).squareRoot(), .bounce) }
}
