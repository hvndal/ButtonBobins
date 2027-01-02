private let eps = 1e-6

/// What the Headbutt Dash breaks.
extension Game {

    /// Breaks every smashable in front of the head, the way the lunge goes.
    func smashAhead() {
        let front = p.x + p.hb.dir * k.bodyW * 0.5, reach = max(k.hbReach, p.hb.speed * k.dt)
        func ahead(_ e: Entity) -> Bool {
            p.y + k.bodyH > e.y0 + eps && p.y < e.y1 - eps
                && (p.hb.dir > 0 ? e.x1 > front - eps && e.x0 < front + reach : e.x0 < front + eps && e.x1 > front - reach)
        }
        if head.own {
            if p.leader == .bobbin { return }              // the Tail-Spin slips through, it breaks nothing
            let serial = "s\(p.hb.serial)"
            for e in ents where !e.hidden && e.bodyHit != serial && ahead(e) && (e.def.onStrike != nil || e.spec["opensBy"].str != nil) && strike(e, by: "dash") {
                e.bodyHit = serial
                askFreeze("headbutt")
                sfx("scissor-crunch")
                shakeF = frame; shakeAmp = k.shakeKill
            }
        }
        for e in ents where e.def.smashable && !e.hidden && ahead(e) {
            e.hidden = true
            e.num["smashF"] = Double(frame)      // the crumbs are drawn from here
            popCog(e)
            for id in e.reveals { reveal(id) }
            askFreeze("headbutt")
            e.def.onSmash?(self, e)
            sfx("scissor-crunch")
            shakeF = frame; shakeAmp = k.shakeKill
        }
    }
}
