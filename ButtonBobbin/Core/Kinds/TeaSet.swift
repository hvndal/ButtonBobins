import Foundation

extension Kind {
    static let seesaw = Kind(rawValue: "seesaw"), teacup = Kind(rawValue: "teacup"), swingCup = Kind(rawValue: "swingCup")
}

extension Phase {
    static let ring = Phase("ring"), tip = Phase("tip")
}

/// The tea set to climb on: the spoon seesaw, the tipping teacup, the cups that swing on their hooks.
enum TeaSetKinds {
    static let all = [
        KindDef(.seesaw, solid: true, make: { _, e in e.top0 = e.y1; e.h = e.y1 - e.y0; e.tip = 0 }, step: { $0.seesawStep($1) }),
        KindDef(.teacup, solid: true, make: { _, e in e.top0 = e.y1; e.state = .idle; e.t = 0 }, step: { $0.teacupStep($1) }),
        KindDef(.swingCup, solid: true, make: { g, e in
            e.oneWay = true; e.w = g.k.raw.d("cup.widthKL"); e.h = g.k.raw.d("cup.heightKL")
            g.swingPlace(e, g.swingX(e, 0))
        }, step: { $0.swingStep($1) }),
    ]
}

extension Game {

    func swingX(_ e: Entity, _ time: Double) -> Double {
        e.cx + t.d("cup.swingAmpKL") * sin(2 * Double.pi * time / (t.d("cup.swingBeats") * levelCycleBeatS) + e.phase)
    }

    func swingPlace(_ e: Entity, _ x: Double) { e.x = x; e.x0 = x - e.w * 0.5; e.x1 = x + e.w * 0.5; e.y0 = e.y1 - e.h }

    func teacupStep(_ e: Entity) {
        let on = playerOn(e)
        e.dy = 0
        if on { slickBy(l1("porcelain.gripMult")) }
        rattleWatch(e)
        if e.state == .idle && on { e.state = .ring; e.t = 0; sfx("cup-ring") }
        if e.state == .ring { e.t += k.dt; if e.t >= l1("teacupTip.ringS") { e.state = .tip; e.t = 0 } }
        else if e.state == .tip {
            e.t += k.dt
            if e.t >= l1("teacupTip.tipS") { e.state = .idle; e.y1 = e.top0; e.backF = frame }
            else {
                let ny = e.top0 - dipAt(e.t)
                if e.t < l1("teacupTip.easeInS") { e.dy = ny - e.y1 }
                e.y1 = ny
            }
        }
    }

    func dipAt(_ time: Double) -> Double {
        let dip = l1("teacupTip.dipKL"), tipS = l1("teacupTip.tipS"), ease = l1("teacupTip.easeInS"), ret = l1("teacupTip.returnS")
        let r0 = tipS - ret
        if time < ease { let u = time / ease; return dip * u * u }
        if time < r0 { return dip }
        let v = min(1, (time - r0) / ret)
        return dip * (1 - v * v * (3 - 2 * v))
    }

    func rattleWatch(_ e: Entity) {
        if p.grounded && !e.pg && abs((e.x0 + e.x1) * 0.5 - p.x) <= (e.x1 - e.x0) * 0.5 + l1("teacupTip.rattleNearKL") && abs(p.y - e.y1) <= 3 {
            e.ratF = frame + max(1, Int((l1("teacupTip.rattleDelayS") * k.fps).rounded()))
        }
        e.pg = p.grounded
    }

    func seesawStep(_ e: Entity) {
        guard let other = byId(e.mate) else { return }
        let on = playerOn(e)
        var want = e.tip
        if on { want = -1 } else if other.on { want = 1 }
        e.on = on
        if want != e.tip {
            e.tipFrom = e.tip; e.tipF = frame
            e.tip = want
            e.y1 = e.top0 + e.tip * 0.45
            if e.tip == -1 { e.sfxF = frame + Int((l1("dress.seesawLateS") * k.fps).rounded()) }
        }
        if let s = e.sfxF, frame >= s { e.sfxF = nil; sfx("pounce-land") }
    }

    func swingStep(_ e: Entity) {
        let dt = k.dt
        let x1 = swingX(e, simT)
        e.dx = x1 - swingX(e, simT - dt)
        swingPlace(e, x1)
        if !e.ribbon.isEmpty, let r = byId(e.ribbon) {
            let i = k.itemHalf
            r.x = e.x; r.x0 = e.x - i; r.x1 = e.x + i
            r.y = e.y1 + l1("teacupRibbon.aboveRimKL"); r.y0 = r.y - i; r.y1 = r.y + i
        }
        let on = playerOn(e)
        if on && !e.on { sfx("cup-ring") }
        e.on = on
        if on { slickBy(l1("porcelain.gripMult")) }
    }
}
