import Foundation

/// What a level file of schema 2 asks of the engine besides its kinds: conditions, boss phases, the beat clock, falls, story
/// cards, awards and the exit box. Nothing here runs in Levels 1 to 3 (`head.own` is false).
extension Game {

    var climb: Bool { level.climb || head.climb }
    var hushOff: Bool { level.hushOff || head.own }
    /// A gun never runs out (boss levels).
    var endlessAmmo: Bool { level.endlessAmmo || head.pocketPick }

    // MARK: - facts and gates

    /// Something has happened and stays true: "kill:pin", "room:roomA", "switch:fan", "pounce:bell", "event:rollDrop".
    /// Gates that wait for it open on the next step. `forGood`: a restart does not take it back.
    func announce(_ fact: String, forGood: Bool = false) {
        facts.insert(fact)
        if forGood { kept.insert(fact) }
    }

    func happened(_ fact: String) -> Bool { facts.contains(fact) }

    /// A condition of a level file: one fact, or several with commas of which any will do.
    static func conditions(_ text: String?) -> [String] {
        (text ?? "").split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
    }

    struct Gate { let i: Int, opens, appears, phases: [String] }

    func findGates() {
        guard head.own else { return }
        bossPhase = head.phases.first ?? ""
        for (i, e) in ents.enumerated() {
            let g = Gate(i: i, opens: Self.conditions(e.spec["opensBy"].str), appears: Self.conditions(e.spec["appearsBy"].str),
                         phases: e.spec["inPhase"].list.compactMap(\.str))
            if g.opens.isEmpty && g.appears.isEmpty && g.phases.isEmpty { continue }
            gates.append(g)
            if g.appears.isEmpty && g.phases.isEmpty { continue }
            let here = isDue(g)
            e.num["here"] = here ? 1 : 0
            e.hidden = !here
        }
    }

    private func isDue(_ g: Gate) -> Bool {
        (g.phases.isEmpty || g.phases.contains(bossPhase)) && (g.appears.isEmpty || g.appears.contains(where: facts.contains))
    }

    /// Once a step: what is due appears or goes, and gates whose fact has come open.
    func updateGates() {
        for g in gates {
            let e = ents[g.i]
            if !g.appears.isEmpty || !g.phases.isEmpty {
                let here = isDue(g)
                if here != (e.num["here"] == 1) {
                    e.num["here"] = here ? 1 : 0
                    e.hidden = !here
                    if here { e.def.onShow?(self, e) }
                }
            }
            if !g.opens.isEmpty && !e.open && g.opens.contains(where: facts.contains) { openGate(e) }
        }
    }

    /// Opens a gate for good. A kind with `onOpen` decides what that looks like, any other thing is gone.
    func openGate(_ e: Entity) {
        if e.open { return }
        e.open = true
        // A restart begins the fight again, and with it the gates that its phases open.
        let phase = Self.conditions(e.spec["opensBy"].str).contains { $0.hasPrefix("phaseEnd:") }
        if !e.id.isEmpty && !phase { kept.insert("open:" + e.id) }
        if let open = e.def.onOpen { open(self, e) } else { e.hidden = true }
    }

    /// A deed done to this very thing: "dash", "rise", "toss", "gun:<id>", "carry:<what>", "pounce". True if it answered.
    @discardableResult
    func strike(_ e: Entity, by deed: String) -> Bool {
        guard head.own, !e.hidden else { return false }
        if !e.open && Self.conditions(e.spec["opensBy"].str).contains(deed) { openGate(e); return true }
        return e.def.onStrike?(self, e, deed) ?? false
    }

    /// After a restart the entities are as they were at the light: what has been won for good is done again.
    func keepWon() {
        guard head.own else { return }
        facts.formUnion(kept)
        for fact in kept {
            if fact.hasPrefix("open:"), let e = byId(String(fact.dropFirst(5))), !e.open { openGate(e) }
            if fact.hasPrefix("kill:"), let e = byId(String(fact.dropFirst(5))) { e.dead = true; e.hp = 0; e.num["freed"] = 1 }
        }
        updateGates()
    }

    // MARK: - the boss's phases

    /// The next phase begins: "phaseEnd:<the last one>" is a fact, and things come and go by their `inPhase`.
    func setBossPhase(_ id: String) {
        if id == bossPhase { return }
        announce("phaseEnd:" + bossPhase)
        bossPhase = id
        updateGates()
    }

    /// From now on a restart comes back here, as everything is now. Main bosses call it as the fight begins, Story at each phase.
    func checkpointHere(x: Double, y: Double) { saveHere(x, y) }

    // MARK: - the beat clock

    /// Seconds one beat takes now.
    var beatS: Double { 60 / max(1, tempo) }

    /// Eases to another tempo. The beat never jumps: the clock counts beats, not seconds.
    func setTempo(_ bpm: Double, over s: Double = 0) {
        tempoTo = bpm
        tempoStep = s > 0 ? abs(bpm - tempo) / (s * k.fps) : .infinity
    }

    func clockTick() {
        clock += k.dt
        if tempo != tempoTo { tempo = tempo < tempoTo ? min(tempoTo, tempo + tempoStep) : max(tempoTo, tempo - tempoStep) }
        beat += tempo / 60 * k.dt
    }

    // MARK: - difficulty

    /// A rule every level shares, from tuning.json "difficulty".
    func rule(_ key: String) -> Double { k.raw.d("difficulty.\(options.difficulty.rawValue).\(key)") }

    /// A number this level changes by mode; `.null` if it does not.
    func levelRule(_ key: String) -> JSONValue {
        let own = head.difficulty["\(options.difficulty.rawValue).\(key)"]
        if case .null = own { return head.difficulty["regular.\(key)"] }
        return own
    }

    // MARK: - where the pair is

    var section: LevelHeader.Section? { head.sections.first { $0.area.holds(p.x, p.y) } }

    /// The last steady place the pair stood: not a mover, not something that falls.
    struct Stand { var x = 0.0, y = 0.0, i = -1 }

    func rememberStand() {
        guard p.grounded, p.rideEnt >= 0, p.pounce == 0 else { return }
        let e = ents[p.rideEnt]
        if !e.def.steady || e.dx != 0 || e.dy != 0 { return }
        stand = Stand(x: p.x, y: e.y1, i: p.rideEnt)
    }

    /// Too low: back to the light, or where the file says so one bell and back up.
    func fallCheck() {
        let pit = head.pits.first { p.x >= $0.x0 && p.x <= $0.x1 && ($0.phase.isEmpty || $0.phase == bossPhase) }
        guard p.y < pit?.y ?? pitY else { return }
        guard let pit else { restoreCheckpoint(); return }
        hits += 1; lifeHits += 1; bells -= 1; lastBellF = frame
        shakeF = frame; shakeAmp = k.shakeHurt
        events.append(.hit(bells: bells))
        if bells <= 0 { restoreCheckpoint(); return }
        sfx("rider-hit")
        putBack(pit.putBack)
        p.graceUntil = frame + Int((pit.safeS * k.fps).rounded())
    }

    /// Puts the pair on the last steady stand, or the nearest one if that is gone, or on the named thing.
    func putBack(_ where_: String) {
        let half = k.bodyW * 0.5
        func on(_ e: Entity, near x: Double) -> Stand {
            Stand(x: e.x1 - e.x0 > 2 * half ? min(e.x1 - half, max(e.x0 + half, x)) : (e.x0 + e.x1) * 0.5, y: e.y1, i: -1)
        }
        var to = stand
        if where_ != "lastGround", let e = byId(where_) { to = on(e, near: (e.x0 + e.x1) * 0.5) }
        else if stand.i >= 0 && !(ents[stand.i].solid && !ents[stand.i].hidden) {
            var best = 1e9
            for e in ents where e.solid && !e.hidden && e.def.steady && e.y1 > pitY && e.y1 - e.y0 < 1e3 {
                let at = on(e, near: stand.x), far = abs(at.x - stand.x) + abs(at.y - stand.y)
                if far < best && hasRoom(at) { best = far; to = at }
            }
        } else if stand.i >= 0 { to = on(ents[stand.i], near: stand.x) }
        if p.carry >= 0 { ents[p.carry].state = .falling; p.carry = -1 }
        placePair(to.x, to.y)
    }

    private func hasRoom(_ at: Stand) -> Bool {
        let half = k.bodyW * 0.5 - 1e-6
        return !ents.contains { $0.solid && !$0.hidden && !$0.oneWay && $0.x1 > at.x - half && $0.x0 < at.x + half && $0.y1 > at.y + 1e-6 && $0.y0 < at.y + k.bodyH }
    }

    // MARK: - story cards

    /// Stops play for a picture of the level file's "cards". A story ends on any press after a moment, a capture runs its time.
    func openStory(_ id: String) {
        guard let s = head.stories.first(where: { $0.id == id }) else { return }
        openCard(s.kind == "capture" ? .capture : .story)
        card?.id = id
    }

    func story(_ id: String) -> LevelHeader.Story? { head.stories.first { $0.id == id } }

    // MARK: - the way out

    func exitCheck() {
        guard !cleared, let exit = head.exit, exit.holds(p.x, p.y), head.exitGate.isEmpty || happened(head.exitGate) else { return }
        if !head.exitStory.isEmpty && !exitShown { exitShown = true; openStory(head.exitStory); return }
        finishClear()
    }

    /// Ribbons for deeds: no bells lost (since the last start), Expert, or something that happened.
    func giveAwards() {
        for a in head.awards where !ribbonIds.contains(a.id) {
            let won: Bool
            switch a.rule {
            case "noBells": won = lifeHits == 0
            case "expert": won = options.difficulty == .expert
            default: won = happened(a.rule)
            }
            if won { ribbons += 1; ribbonIds.append(a.id) }
        }
    }
}
