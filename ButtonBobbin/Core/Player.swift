import Foundation

private let eps = 1e-6

/// Movement, jump, flutter, pounce, headbutt, swap, purr: game.js "player physics".
extension Game {

    func readStick() {
        let ax = input.axisX, m = abs(ax)
        p.moving = p.moving ? m >= k.deadzoneRel : m > k.deadzone
        p.gaitRun = p.moving && (p.gaitRun ? m >= k.stickRel : m >= k.stickFrom)
        p.stickX = p.moving ? ax : 0
        p.planted = p.moving && !p.gaitRun
        p.duck = p.grounded && input.axisY > 0.5 && p.hb.ph == 0 && p.pounce == 0 && !p.gaitRun
        if p.stickX != 0 && p.hb.ph == 0 && p.lockUntil <= frame && purr.dashLeft <= 0 && (input.mask & Buttons.aimLock) == 0 {
            p.facing = p.stickX > 0 ? 1 : -1
        }
    }

    func solidOverlapX(_ s: Entity) -> Bool { p.x + k.bodyW * 0.5 > s.x0 + eps && p.x - k.bodyW * 0.5 < s.x1 - eps }

    private func moveToward(_ vx: Double, _ vt: Double) -> Double {
        let grounded = p.grounded
        var rate: Double
        let st: Double = vt == 0 ? 0 : (vt < 0 ? -1 : 1)
        let sameWay = st == 0 || vx == 0 || (vx < 0) == (vt < 0)
        if !sameWay { p.turnTo = st }
        else if p.turnTo != st { p.turnTo = 0 }
        if p.easeF > 0 && sameWay && abs(vx) > abs(vt) + eps { rate = (abs(vx) - abs(vt)) / Double(p.easeF) }
        else if vt == 0 { rate = grounded ? k.dRate : k.rRate }
        else if p.turnTo != 0 { rate = grounded ? k.tRate : k.tAir }
        else if abs(vt) > abs(vx) { rate = grounded ? k.aRate : k.aRate * k.airCtrl }
        else { rate = grounded ? k.dRate : k.rRate }
        if p.easeF > 0 { p.easeF -= 1 }
        if grounded && slick < 1 { rate *= slick }
        let d = vt - vx
        if d > rate { return vx + rate }
        if d < -rate { return vx - rate }
        p.turnTo = 0
        return vt
    }

    func takeoff(_ v: Double, _ kind: AirKind) {
        if head.own && p.grounded { takeCarrierSpeed() }
        p.vy = v
        p.grounded = false
        p.airKind = kind
        p.airF = 0
        p.cutDone = false
        p.jumpedSince = true
        p.bufferUntil = -1
        p.flut = 0
        p.touchArm = kind == .jump && options.touchPounce && touchSource
        p.fluttersLeft = k.flPerAir
        p.hbAirLeft = k.hbPerAir
    }

    private func landed() {
        let fall = -p.vy
        p.grounded = true
        p.vy = 0
        if fall > k.raw.d("fx.dust.minFallKLs") { p.dustF = frame }
        p.airKind = .none
        p.touchArm = false
        p.fluttersLeft = k.flPerAir
        p.hbAirLeft = k.hbPerAir
        p.flut = 0
        p.jumpedSince = false
        p.lastGroundF = frame
    }

    private func pounceInCone(_ x: Double, _ feetY: Double) -> Bool {
        let dx = abs(x - p.pounceX0), dy = p.pounceY0 - feetY
        return dy < k.pounceMinDrop || dx <= dy * k.pounceAngle + 1e-9
    }

    /// The solid a pounce would answer right under the feet (touch auto-pounce).
    private func coralBelow() -> Bool {
        var best = -1e9, found: Entity? = nil
        for s in ents where s.solid && !s.hidden && solidOverlapX(s) {
            if p.y >= s.y1 - eps && s.y1 > best { best = s.y1; found = s }
        }
        guard let s = found, p.y - s.y1 >= k.raw.d("pounce.touchAuto.minDropKL") else { return false }
        return isCoral(s)
    }

    private func touchPounceNow(_ throwHeld: Bool) -> Bool {
        if !p.touchArm || !options.touchPounce || !touchSource { return false }
        if p.grounded || p.pounce != 0 || p.vy >= 0 || p.hb.ph != 0 || p.flut != 0 || purr.dashLeft > 0 { return false }
        if throwHeld && p.carry >= 0 { return false }
        if !coralBelow() { return false }
        p.touchArm = false
        return true
    }

    // MARK: swap, flutter, headbutt, purr

    private func tryFlutter() {
        if p.leader != .bobbin || p.fluttersLeft <= 0 || p.grounded || p.pounce != 0 { return }
        p.fluttersLeft -= 1
        p.flut = 1
        p.vy = (2 * k.gRise * k.flRise).squareRoot()
        sfx("flutter-hover")
    }

    private func doSwap() {
        if head.own && (solo || !can("swap")) { return }
        swapLeader()
    }

    func swapLeader() {
        if frame < p.swapCool { return }
        p.swapFrom = p.leader
        p.leader = p.leader == .button ? .bobbin : .button
        p.swapAt = frame
        p.swapCool = frame + k.swapCool
        if p.leader != .button { cancelHeadbutt() }
        sfx("swap-brothers")
    }

    func cancelHeadbutt() { p.hb.ph = 0; p.hb.left = 0; p.hb.rec = 0; p.hb.hold = false }

    private func special() {
        if p.pounce != 0 { return }
        if head.own && input.throwDir == 1 { upSpecial(); return }
        if p.leader == .button || head.own {
            if head.own && !can(p.leader == .button ? "dash" : "tailspin") { return }
            if p.hb.ph != 0 || frame < p.hbNext { return }
            if !p.grounded { if p.hbAirLeft <= 0 { return }; p.hbAirLeft -= 1 }
            hbSerial += 1
            p.hb.ph = 1; p.hb.left = k.hbActive; p.hb.rec = 0; p.hb.age = 0; p.hb.serial = hbSerial
            p.hb.hold = !p.grounded
            p.hbNext = frame + k.hbGap
            p.dodgeUntil = max(p.dodgeUntil, frame + (head.own ? Int((rule("dodgeS") * k.fps).rounded()) : k.hbDodge))
            if head.own && p.leader == .bobbin { p.m.low = true }
            p.hb.speed = k.hbSpeed
            p.flut = 0
            if p.hb.hold { p.vy = 0 }
            p.lockUntil = 0; p.easeF = 0
            p.hb.dir = p.facing
            p.vx = p.hb.dir * p.hb.speed
            sfx("headbutt-dash")
            return
        }
        if !p.grounded { tryFlutter() } else { sfx("bobbin-bark") }
    }

    private func hbTick() {
        if p.hb.ph == 0 { return }
        p.hb.age += 1
        if p.hb.ph == 1 && p.hb.left <= 0 { p.hb.ph = 3; p.hb.rec = k.hbRec; p.vx = p.hb.dir * k.hbFollow; p.easeF = k.hbRec }
        if p.hb.ph == 3 { if p.hb.rec <= 0 { p.hb.ph = 0 } else { p.hb.rec -= 1 } }
    }

    private func hbBonk() {
        p.hb.ph = 3; p.hb.rec = max(0, k.hbBonkRec - 1); p.hb.hold = false
        p.vx = 0
        sfx("pounce-land")
    }

    func addPip() {
        if purr.dashLeft > 0 || purr.banked >= k.pips { return }
        purr.banked += 1
        if purr.banked >= k.pips { sfx("purr-meter-full") }
    }

    private func startPurrDash() {
        if p.swapHold > 0 && p.swapAt >= frame - p.swapHold + 1 && p.swapAt < frame {
            p.leader = p.swapFrom; p.swapCool = 0
            if p.leader != .button { cancelHeadbutt() }
        }
        if p.hb.speed > k.puSpeed { p.hb.speed = k.puSpeed }
        if abs(p.vx) > k.puSpeed { p.vx = (p.vx < 0 ? -1 : 1) * k.puSpeed }
        p.easeF = 0
        purr.banked = 0; purr.dashLeft = k.puDashF; purr.serial += 1
        p.dodgeUntil = max(p.dodgeUntil, frame + k.puSafe)
        hushX -= k.puPush
        hushSlack += k.puPush
        sfx("purr-dash")
    }

    func purrTick() {
        if purr.dashLeft <= 0 { return }
        purr.dashLeft -= 1
        if purr.dashLeft <= 0 { p.easeF = k.puEase }
    }

    // MARK: the step

    func stepPlayer(jumpP: Bool, jumpH: Bool, specP: inout Bool, throwHeld: Bool, swapP: inout Bool, downP: Bool, swapH: Bool, purrP: Bool) {
        var downP = downP
        let f = frame
        let dt = k.dt, bodyW = k.bodyW
        var jumpP = jumpP
        if head.own && movesStep(jumpP: &jumpP, jumpH: jumpH, specP: &specP, swapP: &swapP, downP: &downP) { return }
        if p.grounded && p.rideEnt >= 0 {            // ride moving platforms
            let rd = ents[p.rideEnt]
            p.x += rd.dx; p.y += rd.dy
        }

        p.swapHold = swapH ? p.swapHold + 1 : 0
        if purr.banked >= k.pips && purr.dashLeft <= 0 {
            let chord = specP && swapH
            if purrP || chord || (swapH && p.swapHold == k.puHold) {
                startPurrDash()
                if chord { swapP = false; specP = false }
            }
        }
        if swapP { doSwap() }
        if specP { special() }
        hbTick()
        let bodyH = p.m.low ? mv.lowH : k.bodyH

        let sx = p.stickX
        var vt: Double
        if p.hb.ph == 1 { vt = p.hb.dir * p.hb.speed }
        else if purr.dashLeft > 0 {
            var v = p.facing * k.puSpeed
            if sx != 0 && (sx > 0) != (p.facing > 0) { v = p.facing * k.run }
            vt = v
        } else {
            vt = (sx == 0 || !p.gaitRun) ? 0 : (sx > 0 ? 1.0 : -1.0) * k.run * (p.leader == .bobbin ? k.bobbinMult : 1) * slow * pace
        }

        if jumpP { p.bufferUntil = f + (touchSource ? k.bufferT : k.bufferC) }
        if p.grounded {
            if f <= p.bufferUntil { takeoff(k.v0, .jump); sfx("kitten-jump") }
        } else if jumpP && !p.jumpedSince && (f - p.lastGroundF) <= (touchSource ? k.coyoteT : k.coyoteC) {
            takeoff(k.v0, .jump); sfx("kitten-jump")
        } else if jumpP && p.wallSide != 0 && (f - p.wallTouchF) <= k.wkCoyote && (!head.own || (p.m.kickSide != p.wallSide && can("kick"))) {
            let away = -p.wallSide * (head.own ? mv.wallAway : k.wkAway)
            p.m.kickSide = p.wallSide
            takeoff(head.own ? mv.wallUp : k.v0, .jump)
            p.vx = away
            p.facing = away > 0 ? 1 : -1
            p.lockUntil = f + (head.own ? mv.wallLock : k.wkLock)
            cancelHeadbutt()
            sfx("kitten-jump")
        } else if jumpP && head.own { _ = clothJump() }

        // The speed of a carrier is kept in the air, as long as the stick goes along.
        if p.m.carryV > 0 && !p.grounded && vt * p.vx > 0 { vt = (vt > 0 ? 1 : -1) * max(abs(vt), min(p.m.carryV, abs(p.vx))) }

        if !downP && touchPounceNow(throwHeld) { downP = true }
        if downP && !p.grounded && p.pounce == 0 && !(throwHeld && p.carry >= 0) {
            p.pounce = 1; p.pounceF = k.pounceHang; p.flut = 0
            p.pounceX0 = p.x; p.pounceY0 = p.y
            cancelHeadbutt()
        }

        if p.hb.ph == 1 { smashAhead() }        // before the move, so what breaks does not block it

        let vxOld = p.vx
        if p.hb.ph == 1 { p.vx = vt }
        else if p.lockUntil <= f { p.vx = moveToward(p.vx, vt) }
        var dxStep = (vxOld + p.vx) * 0.5 * dt
        if head.own { pushTick(); dxStep += pushed.x }
        p.x += dxStep
        if p.grounded && p.pounce == 0 && p.hb.ph == 0 && abs(p.vx) > k.raw.d("fx.step.minVxKLs")
            && frame - p.stepF >= Int(k.raw.d("fx.step.everyFrames")) {
            p.stepF = frame
            sfx("steps-wood-loop")
        }
        let av = abs(p.vx), avOld = abs(vxOld)
        p.phase += av * dt * 12 / k.run
        if av < avOld - eps || vxOld * p.vx < 0 { if !p.skidOn { p.skidOn = true; p.skidPeak = avOld } }
        else { p.skidOn = false; p.skidPeak = av }
        p.skid = p.grounded && p.skidOn && p.hb.ph == 0 && purr.dashLeft <= 0 && p.skidPeak >= k.skidFrac * k.run - eps

        // push out of solids sideways
        let prevX = p.x - dxStep
        var bonked = false
        for s in ents where s.solid && !s.hidden && !s.oneWay {
            if !(p.y + bodyH > s.y0 + eps && p.y < s.y1 - eps) { continue }
            if !solidOverlapX(s) { continue }
            if prevX + bodyW * 0.5 <= s.x0 + eps {
                p.x = s.x0 - bodyW * 0.5
                if p.vx > 0 { p.vx = 0 }
                if p.hb.ph == 1 && p.hb.dir > 0 { bonked = true }
            } else if prevX - bodyW * 0.5 >= s.x1 - eps {
                p.x = s.x1 + bodyW * 0.5
                if p.vx < 0 { p.vx = 0 }
                if p.hb.ph == 1 && p.hb.dir < 0 { bonked = true }
            }
        }
        if p.x < bodyW * 0.5 { p.x = bodyW * 0.5; if p.vx < 0 { p.vx = 0 } }
        if p.hb.ph == 1 { p.hb.left -= 1; if bonked { hbBonk() } }

        if !p.grounded { p.airF += 1 }

        // vertical
        var vy0 = p.vy, vy1 = 0.0, dy = 0.0
        if p.hb.ph == 1 && p.hb.hold {
            vy0 = 0; vy1 = 0; dy = 0
        } else if p.pounce == 1 {
            p.pounceF -= 1
            vy0 = 0; vy1 = 0
            if p.pounceF <= 0 { p.pounce = 2 }
        } else if p.pounce == 2 {
            vy1 = -k.pounceDrop
            dy = (vy0 + vy1) * 0.5 * dt
        } else if p.pounce == 3 {
            p.pounceF -= 1
            vy0 = 0; vy1 = 0
            if p.pounceF <= 0 {
                p.pounce = 0
                let h = head.own ? (jumpH ? mv.pounceHeld : mv.pounceFree) : (jumpH ? k.bounceHeld : k.bounce)
                takeoff((2 * gRise * h).squareRoot(), .bounce)
                p.m.kickSide = 0
                p.dustF = frame
                if p.pounceReact { addPip(); refillGun() }
                p.pounceReact = false
                vy0 = p.vy
                vy1 = max(vy0 - gRise * dt, -k.maxFall)
                dy = (vy0 + vy1) * 0.5 * dt
            }
        } else if head.own && wallHang(&vy0, &vy1, &dy, jumpP: jumpP) {
            // the mantle or the claws have decided
        } else if p.flut == 3 {
            vy0 = mv.flutterV; vy1 = vy0; dy = vy0 * dt
            p.hoverLeft -= 1
            if p.hoverLeft <= 0 { p.flut = 0; vy1 = 0; p.airKind = .fall }
        } else if p.flut == 2 {
            vy1 = -k.flFall
            p.hoverLeft -= 1
            if p.hoverLeft <= 0 { p.flut = 0 }
            dy = (vy0 + vy1) * 0.5 * dt
        } else if !p.grounded {
            if p.airKind == .jump && !p.cutDone && !jumpH && p.airF > k.cutMin && vy0 > 0 { vy0 *= k.cut; p.cutDone = true }
            let g: Double
            if p.flut == 1 && vy0 > 0 { g = gRise }
            else if vy0 < 0 { g = gFall }
            else if p.airKind == .jump && jumpH && abs(vy0) < k.floatVy && k.raw["jump.apexFloat.enabled"].flag { g = gRise * k.floatMult }
            else { g = gRise }
            var cap = input.axisY > 0.5 ? k.maxFallDown : k.maxFall
            if head.own {
                if let c = slideCap() { cap = min(cap, c) }
                if let c = air.fallCap { cap = min(cap, c) }
            }
            vy1 = max(vy0 - g * dt, -cap)
            if let up = air.lift, vy1 < up { vy1 = min(up, vy0 + gRise * dt) }
            if p.flut == 1 && vy1 <= 0 { p.flut = 2; p.hoverLeft = k.flHover; vy1 = -k.flFall }
            dy = (vy0 + vy1) * 0.5 * dt
        }
        p.vy = vy1
        if head.own { dy += pushed.y }

        let prevFeet = p.y, newFeet = prevFeet + dy
        var landIdx = -1
        if dy <= 0 {
            var best = -1e9
            for (j, s) in ents.enumerated() where s.solid && !s.hidden && solidOverlapX(s) {
                if prevFeet >= s.y1 - eps && newFeet <= s.y1 + eps && s.y1 > best { best = s.y1; landIdx = j }
            }
            p.y = landIdx >= 0 ? best : newFeet
        } else {
            let head = p.y + bodyH, newHead = head + dy
            var ceil = 1e9, bonk = false
            for s in ents where s.solid && !s.hidden && !s.oneWay && solidOverlapX(s) {
                if head <= s.y0 + eps && newHead >= s.y0 - eps && s.y0 < ceil {
                    if p.m.rising && strike(s, by: "rise") { sfx("scissor-crunch"); shakeF = frame; shakeAmp = k.shakeKill; continue }
                    ceil = s.y0; bonk = true
                }
            }
            if bonk { p.y = ceil - bodyH; p.vy = 0 } else { p.y = newFeet }
        }

        if landIdx >= 0 {
            if p.pounce == 2 {
                p.pounce = 3; p.pounceF = k.pounceStop; p.vy = 0
                let ls = ents[landIdx]
                p.pounceReact = pounceInCone(p.x, p.y) && onPounce(ls)
                sfx("pounce-land")
            } else if p.pounce == 0 {
                if !p.grounded { landed() }
                p.rideEnt = landIdx
            }
        } else if p.grounded && p.pounce != 3 {
            var sup = -1
            for (m, s) in ents.enumerated() where s.solid && !s.hidden && solidOverlapX(s) {
                if abs(s.y1 - p.y) < 1e-4 { sup = m; break }
            }
            if sup >= 0 { p.rideEnt = sup }
            else { if head.own { takeCarrierSpeed() }; p.grounded = false; p.rideEnt = -1; p.airKind = .fall; p.airF = 0; p.vy = 0 }
        }

        // wall contact
        p.wallSide = 0
        let reach = wallReach
        for s in ents where s.solid && !s.hidden && hasGrip(s) {
            if s.y1 - s.y0 < k.wkMinH { continue }
            if !(p.y + k.wkContact < s.y1 && p.y + bodyH - k.wkContact > s.y0) { continue }
            if abs(p.x + bodyW * 0.5 - s.x0) <= reach + eps { p.wallSide = 1; p.wallTouchF = f; break }
            if abs(p.x - bodyW * 0.5 - s.x1) <= reach + eps { p.wallSide = -1; p.wallTouchF = f; break }
        }
        if p.grounded { p.lastGroundF = f }
    }
}
