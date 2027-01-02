import Foundation

enum Screen: Equatable, Sendable { case play, clear }
enum Leader: String, Sendable { case button, bobbin }
enum AirKind: Sendable { case none, jump, bounce, fall }

struct Player {
    var x = 0.0, y = 0.0, vx = 0.0, vy = 0.0, facing = 1.0, stickX = 0.0
    var moving = false, gaitRun = false, planted = false, duck = false, grounded = true, skid = false, skidOn = false
    var skidPeak = 0.0, phase = 0.0, easeF = 0, turnTo = 0.0, rescoopUntil = 0, lastGroundF = 0, jumpedSince = false
    var airKind = AirKind.none, airF = 0, bufferUntil = -1, wallSide = 0.0, wallTouchF = -999, lockUntil = 0
    var swapCool = 0, cutDone = false, leader = Leader.button, fluttersLeft = 0, hbAirLeft = 0, flut = 0, hoverLeft = 0
    var pounce = 0, pounceF = 0, rideEnt = -1, graceUntil = 0, dodgeUntil = 0, carry = -1, carryAt = 0, carryDownRel = false
    var hb = Headbutt()
    var swapAt = -999, swapFrom = Leader.button, swapHold = 0, hbNext = 0
    /// What holds the pair (a rope, a zip line, a horse), its place in `ents`; -1 when nothing does.
    var held = -1
    /// The moves of Levels 4 to 15.
    var m = MoveState()
    var pounceReact = false, pounceX0 = 0.0, pounceY0 = 0.0, touchArm = false
    // picture only
    var muzzleF = -1_000_000_000, muzzleX = 0.0, muzzleY = 0.0, recoilF = -1_000_000_000, dustF = -1_000_000_000, stepF = -1_000_000_000
    /// The last shot: which side it left on (1 right, -1 left) and its elevation in radians, before the fan.
    var aimSide = 1.0, aimRel = 0.0
}

struct Headbutt { var ph = 0, left = 0, rec = 0, age = 0, serial = 0, hold = false, speed = 0.0, dir = 1.0 }

struct Shot {
    enum Kind: String, Sendable {
        case flick, pepper, button, crossbow, splinter
        /// The gun it comes from, as level files name it ("gun:<id>").
        var gun: String { self == .splinter ? "crossbow" : self == .button ? "flick" : rawValue }
    }
    let kind: Kind
    var x, y: Double
    let x0, vx, vy, dmg, r: Double
    var life: Int
    // picture only
    let born: Int, level: Int
    /// How many more it goes through, and which (places in `ents`) it has struck.
    var pierce = 1
    var struck: [Int] = []
}

struct Cloud { let x0, x1, y0, y1: Double; let until: Int }

struct Card: Equatable {
    enum Kind: String { case opening, title, freed, sneeze, scale, cut, story, capture }
    var kind: Kind
    var f = 0
    var sel = 0
    var options: [String] = []
    /// Which story card (the level file's "cards").
    var id = ""
}

struct Purr { var banked = 0, dmg = 0.0, dashLeft = 0, serial = 0 }

struct Options: Sendable {
    var extraHit = false, autoAim = false, pauseHush = false, touchPounce = true, outlines = false
    var reduceShake = false, reduceFlashing = false
    var difficulty = Difficulty.regular
    /// Bobbin leaps off by himself when his scarf is full.
    var autoBreakaway = true
}

struct RunStart {
    var options = Options()
    var opening = false            // the painted opening and the title card
    var seenOpening = false
    var cleared: Set<Int> = []     // the levels cleared so far
    var startX = 0.0               // debug: start part-way along
    var startLight: Int?           // debug: start at this night-light (levels with a header)
    var startAt: (x: Double, y: Double)?   // debug: or right here
}

/// One run of a level at a fixed 120 Hz, a port of web-playtest/game.js. Deterministic: no random, no wall clock.
final class Game {
    let level: LevelDef
    let k: Tuning
    let lengthKL: Double
    let levelCycleBeatS: Double
    let pitY: Double
    var options: Options

    var screen = Screen.play
    var frame = 0
    var simT = 0.0
    var ents: [Entity] = []
    var index: [String: Int] = [:]
    var flags: [String: Double] = [:]
    var cogs = 0, ribbons = 0, cogTotal = 0, ribbonTotal = 0, hits = 0, restarts = 0
    var ribbonIds: [String] = []
    var hushX = 0.0, hushSlack = 0.0
    var card: Card?
    var cardQueue: [Card.Kind] = []
    var scaleDone = false, millEver = false, cleared = false, hissed = false, exitShown = false
    var refilled: Set<Int> = []
    var wake: (left: Int, total: Int)?
    var purr = Purr()
    var shots: [Shot] = []
    var clouds: [Cloud] = []
    var gunAmmo: Double? = nil                  // nil is the endless flick
    var gunId = "pepper"                        // which gun gunAmmo is for: "pepper" or "crossbow"
    var fireAt = 0, lastThrowP = -999, bells = 0, hbSerial = 0
    var slick = 1.0, slow = 1.0, sink = 0.0
    var lastHit = (x: 0.0, y: 0.0)              // where the last damage landed, set just before it: a boss reads it
    var freeze = 0, freezeAsk: Int? = nil, freezeAskKind = "", fzLast = -1_000_000_000, fzLog: [(f: Int, n: Int)] = [], fzEdge = 0, fzPrev = 0
    var hintsSeen: Set<String> = []
    var shakeF = -1_000_000_000, shakeAmp = 0.0
    var pickF = -1_000_000_000
    var pocket = "flick"
    var p = Player()
    var input = StepInput()
    var prevMask = 0, prevDown = false
    var touchSource = false                  // coyote and buffer are longer on touch
    var events: [GameEvent] = []
    var inTouch = false, touchHurtOk = true

    // levels with a header (LevelRun.swift)
    let head: LevelHeader
    var facts: Set<String> = [], kept: Set<String> = []
    var gates: [Gate] = []
    var bossPhase = ""
    /// Beats and seconds of play; a restart takes both back, so everything that moves by them is where it was.
    var beat = 0.0, clock = 0.0
    var tempo = 120.0, tempoTo = 120.0, tempoStep = 0.0
    var stand = Stand()
    /// Hits since the last start or restart.
    var lifeHits = 0
    // the moves of levels with a header (Moves.swift, Holds.swift, Brothers.swift)
    var solo = false
    var grav = 1.0, gravTo = 1.0, gravStep = 0.0, gravityAsked: Double?
    var air = Air(), pushed = (x: 0.0, y: 0.0)
    var toss: Toss?, tossAgainAt = 0
    var away: Away?, scarf = 0.0, lastSwapP = -999, lastBellF = -99_999, warnedUntil = 0
    /// The last gun that was held: a night-light fills it up again, once a run.
    var lastGun: String?

    // camera (picture and nothing else reads it)
    var viewW = 12.4 { didSet { if head.own && viewW != oldValue { resetLevelCamera() } } }
    var camMode = "", camHold: Double?, camGround = 0.0, camBase = 0.0, camSlip = 0.0, camZoom = 1.0
    var camX = 0.0, camBottom = 0.0, camLead = 0.0, camFacing = 1.0, faceHold = 0, leadS = 0.4, lockBlend = 0.0
    var zoom = 1.0
    /// What covers the sides of the picture, in KL: the notch, and the thumb's buttons. A boss is framed clear of them.
    var coverLeft = 0.0, coverRight = 0.0
    private var bossBlend = 0.0, bossX = 0.0

    private var checkpointState: Snapshot?
    private(set) var currentCheckpoint = -1
    private let pockets: [String]

    private struct Snapshot {
        var x, y: Double
        var ents: [Entity]
        var cogs, ribbons: Int
        var ribbonIds: [String]
        var flags: [String: Double]
        var hushX: Double
        var carry: Int
        var leader: Leader
        var purr: Int
        var gun: String?
        var wake: (left: Int, total: Int)?
        var facts: Set<String>, bossPhase: String, beat, clock, tempo, tempoTo: Double, stand: Stand, lifeHits: Int, solo: Bool
    }

    init(level: LevelDef, layout: JSONValue, tuning: Tuning, start: RunStart = RunStart()) {
        self.level = level
        k = tuning
        options = start.options
        pockets = Levels.pockets(cleared: start.cleared)
        lengthKL = layout.d("lengthKL")
        head = LevelHeader(layout)
        let bpm = head.bpm ?? tuning.raw.d("beat.bpmByLevel.\(level.id)")
        levelCycleBeatS = 60 / bpm
        tempo = bpm; tempoTo = bpm
        pitY = head.pitY ?? tuning.pitY
        let kinds = level.kinds
        ents = layout["entities"].list.map { Entity(spec: $0, kinds: kinds) }
        for (i, e) in ents.enumerated() where !e.id.isEmpty { index[e.id] = i }
        cogTotal = ents.filter { $0.k == .cog }.count
        ribbonTotal = ents.filter { $0.k == .ribbon }.count
        for (other, name) in level.flagsIfCleared where start.cleared.contains(other) { flags[name] = 1 }
        if head.own {
            ribbonTotal += head.awards.count
            for e in ents where e.spec["oneWay"].flag { e.oneWay = true }
        }
        for e in ents { e.def.make?(self, e) }
        findGates()
        let light = start.startLight.flatMap { n in ents.first { $0.k == .nl && $0.idx == n } }
        let sx = light?.x ?? (start.startX > 0 ? max(0, min(start.startX, lengthKL - 1)) : head.startX), sy = light?.y0 ?? head.startY
        resetPlayer(start.startAt?.x ?? sx, start.startAt?.y ?? sy)
        if start.startAt != nil { p.grounded = false }
        if head.own { p.facing = head.startFacing; p.leader = head.startLeader }
        stand = Stand(x: sx, y: sy)
        if head.own { beginMoves() }
        if let light { currentCheckpoint = light.idx; for e in ents where e.k == .nl && e.idx <= light.idx { e.lit = true } }
        bells = maxBells
        hushX = hushOff ? -1e9 : sx - k.hushStart
        checkpointState = snapshot(sx, sy)
        resetCamera()
        events.append(.music(level.music, loop: true))
        if start.opening && sx == head.startX {
            if start.seenOpening || !level.paintedOpening { openCard(.title) }
            else { cardQueue.append(.title); openCard(.opening) }
        }
    }

    // MARK: - lookups

    func byId(_ id: String) -> Entity? { index[id].map { ents[$0] } }
    func flag(_ n: String) -> Bool { (flags[n] ?? 0) != 0 }
    func sfx(_ id: String) { events.append(.sfx(id)) }
    func reveal(_ id: String) { byId(id)?.hidden = false }
    var maxBells: Int { options.extraHit ? k.bellsAssist : k.bells }

    // MARK: - lifecycle

    private func resetPlayer(_ x: Double, _ y: Double) {
        p = Player()
        p.x = x; p.y = y
        p.fluttersLeft = k.flPerAir; p.hbAirLeft = k.hbPerAir
        p.hb.speed = k.hbSpeed
        p.pounceX0 = x; p.pounceY0 = y
    }

    private func snapshot(_ x: Double, _ y: Double) -> Snapshot {
        Snapshot(x: x, y: y, ents: ents.map { $0.copy() }, cogs: cogs, ribbons: ribbons, ribbonIds: ribbonIds, flags: flags,
                 hushX: hushX, carry: p.carry, leader: p.leader, purr: purr.banked, gun: gunAmmo != nil ? gunId : nil, wake: wake,
                 facts: facts, bossPhase: bossPhase, beat: beat, clock: clock, tempo: tempo, tempoTo: tempoTo, stand: stand, lifeHits: lifeHits, solo: solo)
    }

    func saveHere(_ x: Double, _ y: Double) { checkpointState = snapshot(x, y) }

    func checkpoint(_ e: Entity) {
        currentCheckpoint = e.idx
        if !options.pauseHush { hushX = min(hushX, e.x - k.nlPush) }
        hushSlack = 0
        // A refill light: a pair that has held the Mill gets it full, once a run.
        if level.refillLights.contains(e.idx) && millEver && !refilled.contains(e.idx) { refilled.insert(e.idx); giveGun() }
        if head.own, let gun = lastGun, !refilled.contains(e.idx) { refilled.insert(e.idx); giveGun(gun) }
        checkpointState = snapshot(e.x, e.y0)
        events.append(.checkpoint)
        sfx("night-light-checkpoint")
    }

    func restoreCheckpoint() {
        guard let cp = checkpointState else { return }
        ents = cp.ents.map { $0.copy() }
        cogs = cp.cogs; ribbons = cp.ribbons; ribbonIds = cp.ribbonIds; flags = cp.flags
        hushX = cp.hushX; hushSlack = 0; hissed = false
        purr.banked = cp.purr; purr.dashLeft = 0
        freeze = 0; freezeAsk = nil; fzEdge = 0; shakeF = -1_000_000_000; shakeAmp = 0
        shots = []; clouds = []; gunAmmo = nil; fireAt = 0; pickF = -1_000_000_000
        if let gun = cp.gun { giveGun(gun) }
        wake = cp.wake
        if let w = wake { pickF = frame + w.left; flags["millF"] = Double(frame - (w.total - w.left)) }
        let keepGrace = p.graceUntil
        resetPlayer(cp.x, cp.y)
        p.graceUntil = keepGrace
        facts = cp.facts; bossPhase = cp.bossPhase; beat = cp.beat; clock = cp.clock; tempo = cp.tempo; tempoTo = cp.tempoTo
        stand = cp.stand; lifeHits = cp.lifeHits; camHold = nil
        solo = cp.solo; gravityAsked = nil; scarf = 0; warnedUntil = 0; tossAgainAt = 0
        keepWon()
        if head.own { resetPlayerMoves(); grav = section?.gravity ?? 1; gravTo = grav }
        resetCamera()
        p.carry = cp.carry; p.carryAt = frame; p.carryDownRel = false
        p.leader = cp.leader
        bells = maxBells
        restarts += 1
        sfx("respawn-night-light")
        events.append(.music("retry-jingle", loop: false))
    }

    /// Puts the pair somewhere else in the level, standing still.
    func placePair(_ x: Double, _ y: Double) {
        let was = p
        resetPlayer(x, y)
        p.leader = was.leader; p.facing = was.facing
        resetPlayerMoves()
    }

    /// For the debug launch argument and tests: die here as if the last bell went.
    func forceRestart() { restoreCheckpoint() }

    // MARK: - cards

    func openCard(_ kind: Card.Kind) {
        freeze = 0; freezeAsk = nil; fzEdge = 0
        card = Card(kind: kind, options: kind == .title ? pockets : [])
        if kind == .scale { zoom = camZoom * scaleZoom(0) }
        if kind == .sneeze { sfx("sneeze-cloud") }
    }

    private func endCard() {
        guard let c = card else { return }
        card = nil
        if c.kind == .scale { zoom = camZoom }
        if !cardQueue.isEmpty { openCard(cardQueue.removeFirst()) }
        else if c.kind == .sneeze { finishClear() }
    }

    /// Tap on a title-card Pocket or the skip of the opening, from the touch layer.
    func skipCard() {
        guard let c = card, c.kind == .opening, c.f >= Int((k.raw.d("opening.skipAfterS") * k.fps).rounded()) else { return }
        endCard()
    }

    var openingBeats: [Int] { k.raw["opening.beatsS"].list.map { Int((($0.num ?? 0) * k.fps).rounded()) } }

    /// (beat index, 0...1 through it) of the opening card.
    var openingBeat: (Int, Double) {
        var i = 0, a = 0
        let beats = openingBeats, f = card?.f ?? 0
        while i < beats.count - 1 && f >= a + beats[i] { a += beats[i]; i += 1 }
        return (i, min(1, Double(f - a) / Double(beats[i])))
    }

    private func cardStep(_ pressed: Int) {
        guard var c = card else { return }
        c.f += 1
        card = c
        let ok = (pressed & (Buttons.jump | Buttons.throwBtn | Buttons.special)) != 0 && c.f >= k.cardMin
        switch c.kind {
        case .scale:
            if c.f >= k.scaleF { endCard() } else { zoom = camZoom * scaleZoom(c.f) }
        case .opening:
            let len = openingBeats.reduce(0, +)
            if pressed != 0 && c.f >= Int((k.raw.d("opening.skipAfterS") * k.fps).rounded()) { endCard() }
            else if c.f >= len { endCard() }
        case .title:
            if c.f == Int((k.raw.d("opening.letterS") * k.fps).rounded()) { sfx("button-triumph") }
            let n = max(1, c.options.count)
            if pressed & Buttons.left != 0 { c.sel = (c.sel + n - 1) % n; card = c }
            if pressed & Buttons.right != 0 { c.sel = (c.sel + 1) % n; card = c }
            if ok {
                pocket = c.options.isEmpty ? "flick" : c.options[c.sel]
                if pocket != "flick" { giveGun(pocket) }
                checkpointState = snapshot(p.x, p.y)
                endCard()
            }
        case .freed:
            if c.f >= Int((k.raw.d("combat.crackle.cards.freedS") * k.fps).rounded()) { endCard() }
        case .sneeze:
            if c.f >= k.sneezeF { endCard() }
        case .story, .capture:
            if (ok && c.kind == .story) || c.f >= Int(((story(c.id)?.s ?? 0) * k.fps).rounded()) { endCard() }
        case .cut:
            if ok || c.f >= Int((k.raw.d("combat.crackle.cards.cutS") * k.fps).rounded()) { endCard() }
        }
    }

    private func scaleZoom(_ f: Int) -> Double {
        if options.reduceShake { return f < k.scaleF ? k.scaleZoom : 1 }
        let u = Double(min(f, k.scaleF - f)) / Double(k.scaleEase)
        if u >= 1 { return k.scaleZoom }
        if u <= 0 { return 1 }
        return 1 + (k.scaleZoom - 1) * u * u * (3 - 2 * u)
    }

    var sneezeU: Double {
        guard let c = card, c.kind == .sneeze else { return 0 }
        let u = min(1, Double(c.f) / Double(k.sneezeF))
        return u * u * (3 - 2 * u)
    }

    // MARK: - step

    /// One tick of the fixed clock. `next` is asked only when a step consumes input, so a recorded route stays in step
    /// through hit-stops; `held` polls live buttons during a freeze so a tap there is not lost.
    func tick(_ next: () -> StepInput, held: (() -> Int)? = nil) {
        guard screen == .play else { return }
        if freeze > 0 && card == nil {
            freeze -= 1
            if let held { let h = held(); fzEdge |= h & ~fzPrev; fzPrev = h }
            return
        }
        input = next()
        input.mask |= fzEdge; fzEdge = 0
        step()
        if freezeAsk != nil { commitFreeze() }
    }

    private func step() {
        let mask = input.mask
        let pressed = mask & ~prevMask
        prevMask = mask
        if card != nil { cardStep(pressed); return }

        frame += 1
        simT = Double(frame) * k.dt
        if var w = wake {
            w.left -= 1
            wake = w
            if w.left <= 0 {               // the toss lands
                wake = nil
                giveGun()
                askFreeze("pickup")
                flags["mill"] = 1
            }
        }

        let jumpP = pressed & Buttons.jump != 0, jumpH = mask & Buttons.jump != 0
        let specP = pressed & Buttons.special != 0
        let throwP = pressed & Buttons.throwBtn != 0, throwHeld = mask & Buttons.throwBtn != 0
        var swapP = pressed & Buttons.swap != 0
        let swapH = mask & Buttons.swap != 0, purrP = pressed & Buttons.purr != 0
        let downNow = mask & Buttons.down != 0
        let downP = downNow && !prevDown
        prevDown = downNow

        slick = 1; slow = 1; sink = 0
        readStick()
        if throwP && p.carry >= 0 { throwCarried(input.throwDir) }
        else if throwP {
            if frame - lastThrowP <= k.exTap && tryEX() { lastThrowP = -999 } else { lastThrowP = frame }
        }
        setDownTick(downNow, downP)
        if throwHeld { tryFire() }

        if head.own { air = Air(); pushed = (0, 0); clockTick(); updateGates() }
        updateEntities()
        purrTick()
        var spec = specP
        stepPlayer(jumpP: jumpP, jumpH: jumpH, specP: &spec, throwHeld: throwHeld, swapP: &swapP, downP: downP, swapH: swapH, purrP: purrP)
        if p.carry >= 0 { carriedPlace(ents[p.carry]) }
        bodyAttackTick()
        shotsTick()
        updateHush()
        touchEntities()
        updateCamera()

        if p.pounce == 3 && p.pounceF <= 0 { p.pounce = 0 }

        if head.own { rememberStand(); fallCheck(); scaleZones(); exitCheck() }
        else if p.y < k.pitY { restoreCheckpoint() }
        else if !cleared && p.x >= lengthKL && p.y >= level.clearMinY {
            if let card = level.exitCard, !exitShown { exitShown = true; openCard(card) } else { finishClear() }
        }
    }

    func finishClear() {
        if cleared { return }
        cleared = true
        giveAwards()
        screen = .clear
        events.append(.cleared)
        events.append(.music("level-clear-jingle", loop: false))
    }

    /// Options changed on the pause screen that count at once. Extra Hit, Auto-Aim and Pause the Hush wait for the next start.
    func take(reduceShake: Bool, reduceFlashing: Bool, touchPounce: Bool, autoBreakaway: Bool = true) {
        options.autoBreakaway = autoBreakaway
        options.reduceShake = reduceShake; options.reduceFlashing = reduceFlashing; options.touchPounce = touchPounce
    }

    // MARK: - camera

    func resetCamera() {
        if head.own { resetLevelCamera(); return }
        camFacing = p.facing; faceHold = 0; leadS = k.leadEaseS
        camLead = camTargetLead()
        camX = p.x - camLead * viewW
        camLockStep(snap: true)
        bossFrameStep(snap: true)
        let base = -k.groundFrac * k.viewH, top = base + (1 - k.vertFree) * k.viewH
        camBottom = p.y + k.bodyH > top ? p.y + k.bodyH - (1 - k.vertFree) * k.viewH : base
        if level.climb { camBottom = max(base, p.y - climbCam("feetFrac") * k.viewH) }
    }

    private func climbCam(_ key: String) -> Double { k.raw.d("camera.climb." + key) }

    private func camTargetLead() -> Double { level.climb ? climbCam("lead") : camFacing > 0 ? 1 - k.leadAhead : k.leadAhead }

    private func camLockStep(snap: Bool) {
        let lk = flags["camLockX"]
        if snap { lockBlend = lk != nil ? 1 : 0 }
        else { lockBlend = min(1, max(0, lockBlend + (lk != nil ? k.camLockBlend : -k.camLockBlend))) }
        if lockBlend > 0 {
            let b = lockBlend * lockBlend * (3 - 2 * lockBlend)
            var tgt = camX
            if let lk {
                if let hi = flags["camLockX1"] { tgt = min(max(camX, lk), max(lk, hi - viewW)) } else { tgt = lk }
            }
            camX += (tgt - camX) * b
        }
    }

    /// The boss that is awake, or nil.
    var fightBoss: Entity? {
        ents.first { $0.def.boss && $0.k != .l3tray && !$0.dead && !$0.hidden && $0.state != .slump && $0.state != .crSleep }
    }

    /// How far left and right that boss reaches.
    private func bossReach() -> (x0: Double, x1: Double)? {
        guard let e = fightBoss else { return nil }
        if e.k == .ladle { let r = ladle("swingAmpKL") + e.w / 2; return (e.cx - r, e.cx + r) }      // its whole swing, so the picture hangs still
        return (e.x0, e.x1)
    }

    /// In a fight the whole boss stands in the picture, clear of the buttons, as far as the pair is still in it too.
    private func bossFrameStep(snap: Bool) {
        let pad = k.raw.d("camera.boss.padKL"), edge = k.raw.d("camera.boss.pairEdgeKL")
        var on = false
        if let b = bossReach(), b.x0 - p.x < viewW {
            on = true
            var x = min(b.x1 + pad + coverRight - viewW, b.x0 - pad, p.x - edge - coverLeft)
            if let lk = flags["camLockX"] { x = max(x, lk - coverLeft) }          // not past the near end of the arena
            bossX = max(x, p.x + edge + coverRight - viewW)
        }
        bossBlend = snap ? (on ? 1 : 0) : min(1, max(0, bossBlend + (on ? k.camLockBlend : -k.camLockBlend)))
        if bossBlend > 0 { camX += (bossX - camX) * bossBlend * bossBlend * (3 - 2 * bossBlend) }
    }

    private func updateCamera() {
        if head.own { levelCameraStep(); return }
        if p.facing == camFacing { faceHold = 0 }
        else {
            faceHold += 1
            if faceHold >= k.turnHold { camFacing = p.facing; faceHold = 0; leadS = k.turnPanS }
        }
        let ease = 1 - exp(-k.dt * k.easeLog / max(1e-6, leadS))
        camLead += (camTargetLead() - camLead) * ease
        camX = p.x - camLead * viewW
        camLockStep(snap: false)
        bossFrameStep(snap: false)
        let base = -k.groundFrac * k.viewH
        var want = base
        let topLimit = base + (1 - k.vertFree) * k.viewH
        if p.y + k.bodyH > topLimit { want = p.y + k.bodyH - (1 - k.vertFree) * k.viewH }
        if level.climb {
            // The frame moves only when the feet leave their band of it, and never below the floor line.
            let lo = climbCam("feetFrac") * k.viewH, hi = climbCam("feetMaxFrac") * k.viewH, feet = p.y - camBottom
            want = max(base, feet < lo ? p.y - lo : (feet > hi ? p.y - hi : camBottom))
        }
        let kv = 1 - exp(-k.dt * k.easeLog / max(1e-6, k.vertSnapS))
        camBottom += (want - camBottom) * kv
    }

    // MARK: - hush

    private func updateHush() {
        if hushOff { return }
        // A Stage never creeps or chases; the leash still drags the front along.
        if !options.pauseHush {
            let near = p.x - (k.hushMax + hushSlack)
            if hushX < near { hushX = near }
        }
        if !hissed && p.x - hushX <= k.hushHiss { hissed = true; sfx("hush-wave-loop") }
        if hushX >= p.x - k.hurtW * 0.5 { hit() }
    }

    // MARK: - health

    private var safeNow: Bool { p.graceUntil > frame || p.dodgeUntil > frame }

    /// `ignoreDodge`: the Headbutt Dash cannot slip it; the safety after a hit still counts.
    func hit(ignoreDodge: Bool = false) {
        if inTouch && !touchHurtOk { return }
        if ignoreDodge ? p.graceUntil > frame : safeNow { return }
        hits += 1; lifeHits += 1
        p.graceUntil = frame + k.hitGrace
        bells -= 1
        lastBellF = frame
        shakeF = frame; shakeAmp = k.shakeHurt
        events.append(.hit(bells: bells))
        if bells > 0 { sfx("rider-hit"); askFreeze("hurt"); return }
        restoreCheckpoint()
    }

    // MARK: - hit-stop

    /// Asks of one step are merged (the longest wins) and committed when the step ends, under the budget.
    func askFreeze(_ kind: String) {
        let n = k.hitstop[kind] ?? 0
        if n <= 0 { return }
        if freezeAsk == nil || n > freezeAsk! { freezeAsk = n; freezeAskKind = kind }
    }

    private func commitFreeze() {
        guard let n = freezeAsk else { return }
        freezeAsk = nil
        if screen != .play || card != nil { return }
        if freezeAskKind != "bossPhase" {
            if frame - fzLast < k.hsGap { return }
            var sum = 0
            var i = fzLog.count - 1
            while i >= 0 {
                if frame - fzLog[i].f >= Int(k.fps) { fzLog.removeFirst(i + 1); break }
                sum += fzLog[i].n
                i -= 1
            }
            if sum + n > k.hsCap { return }
            fzLast = frame; fzLog.append((f: frame, n: n))
        }
        freeze = n
        fzPrev = input.mask
        fzEdge = 0
    }
}
