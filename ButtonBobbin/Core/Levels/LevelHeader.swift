/// A box in the level, in KL.
struct Area: Equatable, Sendable {
    var x0 = 0.0, x1 = 0.0, y0 = 0.0, y1 = 0.0

    init(x0: Double, x1: Double, y0: Double, y1: Double) { self.x0 = x0; self.x1 = x1; self.y0 = y0; self.y1 = y1 }

    /// Sides that the file leaves out are open.
    init(_ v: JSONValue) {
        self.init(x0: v["x0"].num ?? -1e9, x1: v["x1"].num ?? 1e9, y0: v["y0"].num ?? -1e9, y1: v["y1"].num ?? 1e9)
    }

    func holds(_ x: Double, _ y: Double) -> Bool { x >= x0 && x <= x1 && y >= y0 && y <= y1 }
}

/// What a level file of schema 2 says about the whole level (docs/production/acts/SCHEMA.md). Levels 1 to 3 have no such
/// header: `own` is false and the engine keeps to their LevelDef and tuning.json.
struct LevelHeader: Sendable {

    struct Section: Sendable { let id: String, area: Area, moves: Set<String>?, gravity: Double, heavy: Bool }
    /// A pinned picture, 10.37 x 5.83 KL from its lower left corner.
    struct Screen: Sendable { let id, phase: String, x0, y0, y1, zoom, feetAt: Double }
    struct Zone: Sendable { let id: String, area: Area, bottom: Double?, followY: Bool, leadPt: Double?, holdS: Double? }
    struct Pit: Sendable { let x0, x1: Double, y: Double?, phase, putBack: String, safeS: Double }
    struct Award: Sendable { let id, rule: String }
    struct Story: Sendable { let id, kind, textKey, art: String, s: Double }

    let own: Bool
    let type: String
    let bpm: Double?
    let pitY: Double?
    let startX, startY, startFacing: Double
    let startLeader: Leader
    let exit: Area?
    let exitGate, exitStory: String
    let climb: Bool
    let shaftX0, shaftX1: Double
    let pocketPick: Bool
    /// What the pair can do in this level; a section may say otherwise for its box.
    let moves: Set<String>
    let sections: [Section]
    let screens: [Screen]
    let zones: [Zone]
    let pits: [Pit]
    let awards: [Award]
    let stories: [Story]
    /// The boss's phases in order, and the box he is fought in.
    let phases: [String]
    let arena: Area?
    let difficulty: JSONValue

    init(_ file: JSONValue) {
        own = (file["schema"].num ?? 0) >= 2
        type = file["type"].str ?? ""
        bpm = own ? file["bpm"].num : nil
        pitY = own ? file["pitY"].num : nil
        let start = file["start"]
        startX = own ? start.d("x") : 0; startY = own ? start.d("y") : 0
        startFacing = start["facing"].num ?? 1
        startLeader = Leader(rawValue: start["leader"].str ?? "") ?? .button
        let way = file["exit"]
        exit = own ? Area(way) : nil
        exitGate = way["gatedBy"].str ?? ""; exitStory = way["card"].str ?? ""
        let cam = file["camera"]
        climb = own && cam["mode"].str == "climb"
        shaftX0 = cam["x0"].num ?? 0; shaftX1 = cam["x1"].num ?? 0
        pocketPick = own && file["pocketPick"].flag
        func words(_ v: JSONValue) -> Set<String> { Set(v.list.compactMap(\.str)) }
        moves = words(file["moves"])
        sections = !own ? [] : file["sections"].list.map { s in
            Section(id: s["id"].str ?? "", area: Area(s), moves: s["moves"].list.isEmpty ? nil : words(s["moves"]), gravity: s["gravity"].num ?? 1, heavy: s["carryHeavy"].flag)
        }
        screens = !own ? [] : cam["screens"].list.map { s in
            let y0 = s.d("y0")
            return Screen(id: s["id"].str ?? "", phase: s["phase"].str ?? "", x0: s.d("x0"), y0: y0, y1: s["y1"].num ?? y0, zoom: s["zoom"].num ?? 1, feetAt: s["feetAt"].num ?? 0.3)
        }
        zones = !own ? [] : cam["zones"].list.map { z in
            Zone(id: z["id"].str ?? "", area: Area(z), bottom: z["bottom"].num, followY: z["followY"].flag, leadPt: z["leadPt"].num, holdS: z["holdS"].num)
        }
        pits = !own ? [] : file["pitRules"].list.map { p in
            Pit(x0: p.d("x0"), x1: p.d("x1"), y: p["yKL"].num, phase: p["phase"].str ?? "", putBack: p["putBack"].str ?? "", safeS: p["safeS"].num ?? 0)
        }
        awards = file["awards"].list.map { Award(id: $0["id"].str ?? "", rule: $0["rule"].str ?? "") }
        stories = file["cards"].list.map { c in
            Story(id: c["id"].str ?? "", kind: c["kind"].str ?? "story", textKey: c["textKey"].str ?? "", art: c["art"].str ?? "", s: c.d("s"))
        }
        phases = file["boss"]["phases"].list.compactMap { $0["id"].str }
        arena = own && file["boss"]["arena"]["x0"].num != nil ? Area(file["boss"]["arena"]) : nil
        difficulty = file["difficulty"]
    }
}

/// How hard the whole game is. The rules every boss shares are tuning.json "difficulty"; a level file adds its own.
enum Difficulty: String, Codable, CaseIterable, Sendable { case story, regular, expert }
