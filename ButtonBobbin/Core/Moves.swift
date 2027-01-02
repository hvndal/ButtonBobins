import Foundation

/// The moves of Levels 4 to 15 (tuning "moves"): Rise, hovering Flutter, Tail-Spin, wall slide and kick, mantle, Claw Scramble,
/// carrier speed, gravity, heavy carry, Button alone. Ropes and zip lines: Holds.swift. Brother Toss and Breakaway: Brothers.swift.
/// Levels 1 to 3 (`head.own` false) never come here.
struct MoveState {
    /// What the picture shows when the pair is not simply running or in the air.
    enum Act: Sendable { case none, slide, cling, climb, mantle, rope, zip, tossing }
    var act = Act.none
    /// The side last kicked off, no second kick from it in one airtime.
    var kickSide = 0.0
    var stamina = 0.0
    var mantleLeft = 0, mantleX = 0.0, mantleY = 0.0
    var slideF = 0
    /// Speed brought along from a carrier, kept in the air.
    var carryV = 0.0
    /// Tail-Spin: the pair is low until there is headroom.
    var low = false
    /// In a Headbutt Rise, on the way up: it breaks web ceilings.
    var rising = false
    var clothF = -999, clothSide = 0.0
    /// On a rope: how far the hands are below its top. On a zip line: how far along.
    var along = 0.0, holdF = 0, againAt = 0
    /// From where the pair was when it grabbed to where it hangs; gone within a few steps.
    var offX = 0.0, offY = 0.0
}

/// What pushes the pair this step. Kinds add to it in their `step`; it starts empty every step. KL a second.
struct Air {
    /// Wind and pulls; together never more than tuning moves.pushCapPtS.
    var pushX = 0.0, pushY = 0.0
    /// A column that carries up: the pair rises at least this fast.
    var lift: Double?
    /// Water: falling is no faster than this.
    var fallCap: Double?
    /// Water: a thrown thing goes only this much as far.
    var throwMult = 1.0
}

extension Game {

    var mv: MoveSet { k.moves }

    /// Can the pair do this here? Levels 1 to 3: always, they have their own rules.
    func can(_ move: String) -> Bool {
        if !head.own { return true }
        if solo { return (section?.moves ?? head.moves).contains(move) }
        if let only = section?.moves, !only.contains("solo") { return only.contains(move) }
        return head.moves.contains(move)
    }

    /// Button alone (Level 14 before the reunion). It begins that way if the first section says "solo".
    func reunite() {
        solo = false
        announce("event:together")
    }

    func resetPlayerMoves() {
        p.m.stamina = rule("scrambleS") * k.fps
        p.held = -1
        toss = nil; away = nil
        if solo { p.leader = .button }
    }

    func beginMoves() {
        solo = head.sections.first { $0.area.holds(p.x, p.y) }?.moves?.contains("solo") ?? false
        grav = section?.gravity ?? 1; gravTo = grav
        resetPlayerMoves()
    }

    // MARK: - numbers of the moment

    var gRise: Double { head.own ? k.gRise * grav : k.gRise }
    var gFall: Double { head.own ? k.gFall * grav : k.gFall }

    /// Gravity for a boss's song or a level's own box; nil goes back to what the section says.
    func setGravity(_ mult: Double?) { gravityAsked = mult }

    private func gravityTick() {
        let want = gravityAsked ?? section?.gravity ?? 1
        if want != gravTo { gravTo = want; gravStep = abs(want - grav) * mv.gravityStep }
        if grav != gravTo { grav = grav < gravTo ? min(gravTo, grav + gravStep) : max(gravTo, grav - gravStep) }
    }

    /// Run speed: Button alone is faster, a heavy thing on the back slower.
    var pace: Double {
        if !head.own { return 1 }
        var v = solo || away != nil ? mv.soloRun : 1
        if p.carry >= 0 && ents[p.carry].spec["heavy"].flag { v *= mv.heavy }
        return v
    }

    var wallReach: Double { head.own ? mv.wallReach : k.wkGrace }

    // MARK: - before the step

    /// Runs first in every step of a level with a header. True: the whole step has been done here.
    func movesStep(jumpP: inout Bool, jumpH: Bool, specP: inout Bool, swapP: inout Bool, downP: inout Bool) -> Bool {
        gravityTick()
        scarfTick(swapP: &swapP)
        if p.grounded { p.m.carryV = 0; p.m.rising = false }
        if p.vy <= 0 { p.m.rising = false }
        if p.held < 0 && p.m.act != .tossing { p.m.act = .none }
        if swapP && input.throwDir == 1 && startToss() { swapP = false }
        if toss != nil {
            jumpP = false; specP = false; swapP = false; downP = false; p.stickX = 0
            if tossTick() { return true }
        }
        if p.held >= 0 {
            if swapP { swapInHold() }
            holdTick(jump: jumpP)
            return true
        }
        if p.m.low {
            if p.hb.ph != 1 && headroom() { p.m.low = false } else { swapP = false; if p.hb.ph != 1 { jumpP = false } }
        }
        return false
    }

    private func headroom() -> Bool {
        !ents.contains { $0.solid && !$0.hidden && !$0.oneWay && solidOverlapX($0) && $0.y0 < p.y + k.bodyH - 1e-6 && $0.y1 > p.y + 1e-6 }
    }

    /// Wind and pulls move the pair without changing its own speed, so letting go of the stick still stops it.
    func pushTick() {
        let s = (air.pushX * air.pushX + air.pushY * air.pushY).squareRoot()
        guard s > 0 else { return }
        let f = min(1, mv.pushCap / s) * k.dt
        pushed = (air.pushX * f, p.grounded && air.pushY < 0 ? 0 : air.pushY * f)
    }

    // MARK: - specials

    /// Up + Special: Button breaks upward, Bobbin hovers. One air special an airtime, shared with the dash.
    func upSpecial() {
        if p.hb.ph != 0 || frame < p.hbNext || (!p.grounded && p.hbAirLeft <= 0) { return }
        let left = p.grounded ? p.hbAirLeft : p.hbAirLeft - 1
        if p.leader == .button {
            guard can("rise") else { sfx("bobbin-bark"); return }
            takeoff((2 * gRise * mv.rise).squareRoot(), .bounce)
            p.hbAirLeft = left
            p.m.rising = true
            sfx("headbutt-dash")
        } else if !p.grounded {
            guard can("flutter") else { return }
            p.hbAirLeft = left
            p.flut = 3; p.hoverLeft = mv.flutterF
            sfx("flutter-hover")
        } else { sfx("bobbin-bark") }
    }

    /// The speed of what the pair jumps or walks off goes with it.
    func takeCarrierSpeed() {
        guard p.rideEnt >= 0 else { return }
        let v = ents[p.rideEnt].dx / k.dt
        if v == 0 { return }
        p.vx = max(-mv.carrierCap, min(mv.carrierCap, p.vx + v))
        p.m.carryV = abs(p.vx)
    }

    // MARK: - walls

    func isCloth(_ e: Entity) -> Bool { e.surf == "cloth" || e.k.rawValue == "cloth" }
    func hasGrip(_ e: Entity) -> Bool { e.wall || (head.own && e.k.rawValue == "cloth") }

    private func wallFace() -> (e: Entity, side: Double)? {
        for s in ents where s.solid && !s.hidden && !s.oneWay {
            if !(p.y < s.y1 && p.y + k.bodyH > s.y0) { continue }
            if abs(p.x + k.bodyW * 0.5 - s.x0) < 0.02 { return (s, 1) }
            if abs(p.x - k.bodyW * 0.5 - s.x1) < 0.02 { return (s, -1) }
        }
        return nil
    }

    /// Mantle (by itself, toward the ledge) and Claw Scramble. True: it has decided this step's height.
    func wallHang(_ vy0: inout Double, _ vy1: inout Double, _ dy: inout Double, jumpP: Bool) -> Bool {
        let full = rule("scrambleS") * k.fps
        if p.grounded { p.m.kickSide = 0; p.m.stamina = full; p.m.mantleLeft = 0; p.m.slideF = 0; return false }
        if p.m.mantleLeft > 0 {
            p.m.mantleLeft -= 1
            p.m.act = .mantle
            vy0 = 0; vy1 = 0; dy = 0
            if p.m.mantleLeft == 0 { p.y = p.m.mantleY + 1e-3; p.x = p.m.mantleX; p.vx = 0 }
            return true
        }
        guard p.hb.ph == 0, p.flut == 0, let w = wallFace(), p.stickX * w.side > 0 else { p.m.slideF = 0; return false }
        // The feet have to be close under the top: a forgiveness, never extra height for a level.
        let under = w.e.y1 - p.y
        let blocked = ents.contains { o in
            o.solid && !o.hidden && !o.oneWay && o !== w.e && o.y1 > w.e.y1 + 1e-6 && o.y0 < w.e.y1 + k.bodyH
                && o.x1 > min(p.x, p.x + w.side * k.bodyW) && o.x0 < max(p.x, p.x + w.side * k.bodyW) }
        if vy0 <= 0 && under > 0 && under <= mv.mantle && !blocked {
            p.m.mantleLeft = mv.mantleF; p.m.mantleY = w.e.y1; p.m.mantleX = p.x + w.side * k.bodyW * 0.75
            p.m.kickSide = 0; p.m.act = .mantle
            p.hbAirLeft = k.hbPerAir; vy0 = 0; vy1 = 0; dy = 0
            return true
        }
        guard isCloth(w.e), can("scramble"), !jumpP else { return false }
        let up = input.throwDir == 1
        if up && vy0 <= mv.climb {
            vy0 = p.m.stamina > 0 ? mv.climb : -mv.slip
            if p.m.stamina > 0 { p.m.stamina -= 1 }
        } else if !up && vy0 <= 0 {
            vy0 = p.m.stamina > 0 ? 0 : -mv.slip                 // holding still costs a quarter
            if p.m.stamina > 0 { p.m.stamina -= mv.holdDrain }
        } else { return false }
        p.hbAirLeft = k.hbPerAir
        p.m.act = up ? .climb : .cling
        p.m.clothF = frame; p.m.clothSide = w.side
        vy1 = vy0; dy = vy0 * k.dt
        return true
    }

    /// Claws out against a wall: how fast the pair may slide down it.
    func slideCap() -> Double? {
        guard p.vy <= 0, p.wallSide != 0, p.stickX * p.wallSide > 0, can("kick") else { p.m.slideF = 0; return nil }
        p.m.slideF += 1
        p.hbAirLeft = k.hbPerAir
        p.m.act = .slide
        return mv.slideFrom + (mv.slideTo - mv.slideFrom) * min(1, Double(p.m.slideF) / mv.slideF)
    }

    /// A jump off cloth that gives no grip for a kick: straight up, or away with the stick.
    func clothJump() -> Bool {
        guard frame - p.m.clothF <= k.wkCoyote else { return false }
        p.m.clothF = -999
        takeoff((2 * gRise * mv.clothLetGo).squareRoot(), .bounce)
        p.vx = p.stickX == 0 ? 0 : (p.stickX > 0 ? 1 : -1) * k.run
        sfx("kitten-jump")
        return true
    }

    /// A launcher, a chime, a mousetrap: throws the pair this high (pt).
    func launchPair(pt: Double) {
        takeoff((2 * gRise * pt * k.pt).squareRoot(), .bounce)
        p.m.kickSide = 0
        p.pounce = 0
    }
}
