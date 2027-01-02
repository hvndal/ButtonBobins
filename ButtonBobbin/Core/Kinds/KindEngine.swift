import Foundation

private let eps = 1e-6

/// Runs the kinds of a level (Kind.swift) and holds the small tools their files share.
extension Game {

    // MARK: - tuning shortcuts

    var t: JSONValue { k.raw }
    func l1(_ p: String) -> Double { k.raw.d("level1." + p) }
    func enemy(_ p: String) -> Double { k.raw.d("combat.enemy." + p) }

    // MARK: - tools

    func setBox(_ e: Entity, _ w: Double, _ h: Double) { e.x0 = e.x - w * 0.5; e.x1 = e.x + w * 0.5; e.y0 = e.y; e.y1 = e.y + h }
    func away(_ e: Entity) { e.x0 = -1e6; e.x1 = -1e6 + 1; e.y0 = -1e6; e.y1 = -1e6 + 1 }
    func centreBox(_ e: Entity, _ cx: Double, _ cy: Double) {
        let i = k.itemHalf
        e.x = cx; e.y = cy; e.x0 = cx - i; e.x1 = cx + i; e.y0 = cy - i; e.y1 = cy + i
    }
    func popCog(_ e: Entity) {
        guard !e.popId.isEmpty, let c = byId(e.popId) else { return }
        centreBox(c, (e.x0 + e.x1) * 0.5, e.y0 + 0.5)
        c.hidden = false; c.done = false
    }
    func stalled(_ e: Entity) -> Bool { e.stallUntil > frame }
    func playerOn(_ e: Entity) -> Bool { p.grounded && p.x > e.x0 && p.x < e.x1 && abs(p.y - e.y1) < 0.03 }
    func slickBy(_ f: Double) { if f < slick { slick = f } }
    func slowBy(_ f: Double, _ sinkPt: Double) { if f < slow { slow = f }; if sinkPt > sink { sink = sinkPt } }
    func groundAt(_ x: Double, _ y: Double) -> Double {
        var top = 0.0
        for s in ents where s.solid && !s.hidden && x > s.x0 && x < s.x1 && s.y1 <= y + eps && s.y1 > top { top = s.y1 }
        return top
    }

    // MARK: - the step

    func updateEntities() {
        var i = 0
        while i < ents.count {
            let e = ents[i]
            i += 1
            if e.hidden { continue }
            e.def.step?(self, e)
            if e.ringF > 0 { e.ringF -= 1 }
            if e.hurtF > 0 { e.hurtF -= 1 }
        }
    }

    func touchEntities() {
        let bodyW = k.bodyW, hurtW = k.hurtW
        let low = p.duck && p.grounded || p.m.low
        let touchH = low ? k.duckH : k.bodyH
        let hitH = low ? k.hurtDuckH : k.hurtH
        let px0 = p.x - bodyW * 0.5, px1 = p.x + bodyW * 0.5, py0 = p.y, py1 = p.y + touchH
        let hx0 = p.x - hurtW * 0.5, hx1 = p.x + hurtW * 0.5, hy1 = p.y + hitH
        var i = 0
        while i < ents.count {
            let e = ents[i]
            let idx = i
            i += 1
            if e.hidden { continue }
            if !(px1 > e.x0 && px0 < e.x1 && py1 > e.y0 && py0 < e.y1) { continue }
            touchHurtOk = hx1 > e.x0 && hx0 < e.x1 && hy1 > e.y0 && py0 < e.y1
            inTouch = true
            e.def.touch?(self, e, idx)
            inTouch = false; touchHurtOk = true
        }
    }

    // MARK: - what the pair does to them

    func isCoral(_ e: Entity) -> Bool { e.def.isCoral?(e) ?? false }

    func onPounce(_ e: Entity) -> Bool {
        if !isCoral(e) { return false }
        e.def.onPounce?(self, e)
        if head.own && !e.id.isEmpty { announce("pounce:" + e.id); strike(e, by: "pounce") }
        return true
    }

    func onSneezeKnock(_ e: Entity) -> Bool { e.def.onSneeze?(self, e) ?? false }
}
