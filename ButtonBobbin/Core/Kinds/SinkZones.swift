import Foundation

extension Kind {
    static let glass = Kind(rawValue: "glass"), chalk = Kind(rawValue: "chalk"), suds = Kind(rawValue: "suds"), ladlebg = Kind(rawValue: "ladlebg")
}

/// Places that do something in the sink: the warp inside the glass, the chalk Swap glyph, the rising grey suds (this
/// Climb's Hush) and the far-off Ladle swinging past.
enum SinkZoneKinds {
    static let all = [
        KindDef(.glass, step: { $0.glassStep($1) }),
        KindDef(.chalk, step: { $0.chalkStep($1) }),
        KindDef(.suds, make: { g, e in e.y = -50; g.away(e) }, step: { $0.sudsStep($1) }, touch: { g, e, _ in g.sudsTouch(e) }),
        KindDef(.ladlebg, step: { $0.ladleFarStep($1) }),
    ]
}

extension Game {

    /// Once, when the pair first walks in, the picture swells and settles over glass.durationS (not under Reduce shake).
    func glassStep(_ e: Entity) {
        if !e.on && !e.done && p.x >= e.x0 && p.x <= e.x1 { e.on = true; e.f0 = frame }
        var warp = 0.0
        if e.on {
            e.u = Double(frame - e.f0) / (l2("glass.durationS") * k.fps)
            if e.u >= 1 { e.on = false; e.done = true } else { warp = sin(Double.pi * e.u) }
        }
        zoom = options.reduceShake ? 1 : 1 + l2("glass.zoom") * warp
    }

    /// Counts the falls into the wide gap; after swapGlyphTries the glyph shows (`open`).
    func chalkStep(_ e: Entity) {
        let inGap = p.x > e.x0 - 0.5 && p.x < e.x1 + 0.5, low = e.spec["thr"].num ?? 0
        if !e.on && inGap && p.y < low {
            e.n += 1; e.on = true
            if e.n >= Int(l2("swapGlyphTries")) { e.open = true }
        }
        if e.on && (p.y >= low + 0.3 || !inGap) { e.on = false }
    }

    /// `y` is the top of the suds. They rise from the moment the pair reaches trigX up to stopY; Pause Hush holds them.
    func sudsStep(_ e: Entity) {
        let stop = e.spec["stopY"].num ?? 0
        if !e.on {
            if p.x < e.spec["trigX"].num ?? 0 { return }
            e.on = true; e.y = p.y - l2("suds.startGapKL")
            sfx("hush-wave-loop")
        }
        if !options.pauseHush && e.y < stop { e.y = min(stop, e.y + l2("suds.risePtS") * k.pt * k.dt) }
        e.x0 = -10; e.x1 = 400; e.y0 = -60; e.y1 = e.y
    }

    func sudsTouch(_ e: Entity) {
        if !e.on { return }
        let lives = restarts
        hit()
        if restarts != lives { return }          // that was the last bell: the night-light has them
        if frame >= e.fGone { e.fGone = frame + Int((0.5 * k.fps).rounded()); sinkLaunch(l2("suds.pushUpPt") * k.pt) }
    }

    func ladleFarStep(_ e: Entity) {
        if !e.on && !e.done && p.x >= e.trig { e.on = true; e.f0 = frame; sfx("ladle-bell") }
        if e.on { e.u = Double(frame - e.f0) / (3 * k.fps); if e.u >= 1 { e.on = false; e.done = true } }
    }
}
