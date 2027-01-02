import Foundation

/// The camera of levels with a header: a Stage that keeps to the ground the pair walks on, a Climb pinned to its shaft, and
/// pinned boss pictures. Nothing in the simulation reads it. Where a narrow screen (iPad) cannot show the 10.37 KL of a shaft
/// or a boss picture, the view steps back until it does and shows more wall above.
extension Game {

    static let screenW = 10.37

    /// What the camera wants: the centre across, the bottom line of the picture, the zoom, and which of its modes this is.
    struct View { var cx = 0.0, bottom = 0.0, zoom = 1.0, mode = "" }

    private func cam(_ key: String) -> Double { k.raw.d("camera.own." + key) }
    /// A landing arena holds the height of the picture while it runs: its floor, or nil to let go.
    func holdView(floorY: Double?) { camHold = floorY }

    private func screenNow() -> LevelHeader.Screen? {
        head.screens.first { s in
            (s.phase.isEmpty || s.phase == bossPhase) && p.x >= s.x0 && p.x <= s.x0 + Self.screenW / s.zoom
                && p.y >= s.y0 && p.y <= s.y1 + k.viewH / s.zoom
        }
    }

    private func wanted() -> View {
        let fit = min(1, viewW / Self.screenW)
        if let s = screenNow() {
            var y = s.y0
            if s.y1 > s.y0 { y = min(s.y1, max(s.y0, p.y - s.feetAt * k.viewH / s.zoom)) }
            return View(cx: s.x0 + Self.screenW / s.zoom * 0.5, bottom: y, zoom: s.zoom * fit, mode: "screen " + s.id)
        }
        let ground = k.groundFrac * k.viewH
        if head.climb {
            let tall = k.viewH / fit
            var y = band(tall)
            if let floor = camHold { y = floor - ground }
            return View(cx: (head.shaftX0 + head.shaftX1) * 0.5, bottom: max(-ground, y), zoom: fit, mode: camHold == nil ? "climb" : "arena")
        }
        // A Stage. Across: as in Level 1, with the pair behind the middle on the side it came from.
        let zone = head.zones.first { $0.area.holds(p.x, p.y) }
        var v = View(cx: p.x + (0.5 - camLead) * viewW, bottom: camGround - ground, zoom: 1, mode: "stage")
        if let lead = zone?.leadPt { v.cx = p.x + camFacing * lead * k.pt; v.mode = "ahead" }
        let top = v.bottom + (1 - k.vertFree) * k.viewH
        if p.y + k.bodyH > top { v.bottom = p.y + k.bodyH - (1 - k.vertFree) * k.viewH }
        if zone?.followY == true { v.bottom = band(k.viewH) }
        if let floor = camHold { v.bottom = floor - ground }
        if let b = zone?.bottom { v.bottom = b }
        return v
    }

    /// Keeps the feet in a band of the picture: it moves only when they leave it.
    private func band(_ tall: Double) -> Double {
        let lo = k.raw.d("camera.climb.feetFrac") * tall, hi = k.raw.d("camera.climb.feetMaxFrac") * tall, feet = p.y - camBase
        return feet < lo ? p.y - lo : (feet > hi ? p.y - hi : camBase)
    }

    /// The ground the pair is on, or about to be on: a pit has none, so the picture does not follow a fall into it.
    private func followGround() {
        if p.grounded || p.held >= 0 { camGround = p.y; return }
        if p.y < camGround - cam("fallPt") * k.pt {
            let under = supportUnder(p.x, p.y)
            if under > pitY { camGround = min(camGround, max(under, p.y)) }
        }
    }

    private func supportUnder(_ x: Double, _ y: Double) -> Double {
        var top = -1e9
        for s in ents where s.solid && !s.hidden && x > s.x0 && x < s.x1 && s.y1 <= y + 1e-6 && s.y1 > top { top = s.y1 }
        return top
    }

    func resetLevelCamera() {
        camFacing = p.facing; faceHold = 0; leadS = k.leadEaseS
        camLead = camFacing > 0 ? 1 - k.leadAhead : k.leadAhead
        camGround = p.y; camBase = p.y - k.raw.d("camera.climb.feetFrac") * k.viewH
        camSlip = 0
        let v = wanted()
        camMode = v.mode; camBase = v.bottom; camZoom = v.zoom
        showView(v.cx)
    }

    func levelCameraStep() {
        if p.facing == camFacing { faceHold = 0 }
        else {
            faceHold += 1
            if faceHold >= k.turnHold { camFacing = p.facing; faceHold = 0; leadS = k.turnPanS }
        }
        camLead += ((camFacing > 0 ? 1 - k.leadAhead : k.leadAhead) - camLead) * (1 - exp(-k.dt * k.easeLog / max(1e-6, leadS)))
        followGround()
        let v = wanted(), before = camX + viewW * 0.5
        if v.mode != camMode { camMode = v.mode; camSlip = before - v.cx }       // another mode: glide over, do not cut
        let glide = 1 - exp(-k.dt * k.easeLog / cam("glideS"))
        camSlip -= camSlip * glide
        camBase += (v.bottom - camBase) * (v.mode == "stage" || v.mode == "climb" ? 1 - exp(-k.dt * k.easeLog / max(1e-6, k.vertSnapS)) : glide)
        camZoom += (v.zoom - camZoom) * glide
        showView(v.cx + camSlip)
    }

    /// From the picture's centre, bottom line and zoom to what the scene reads: it zooms about a point `groundFrac` up.
    private func showView(_ cx: Double) {
        camX = cx - viewW * 0.5
        if card?.kind != .scale { zoom = camZoom }
        camBottom = camBase - k.groundFrac * k.viewH * (1 - 1 / camZoom)
    }

    /// A one-time pull-back the first time the pair enters a zone with `holdS`.
    func scaleZones() {
        guard !scaleDone, head.zones.contains(where: { $0.holdS != nil && $0.area.holds(p.x, p.y) }) else { return }
        scaleDone = true
        openCard(.scale)
    }
}
