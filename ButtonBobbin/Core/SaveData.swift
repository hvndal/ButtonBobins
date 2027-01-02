import Foundation

/// The saved game as it lies in storage. It has a version number and is read part by part: what is missing gets its default,
/// one damaged part does not take the others with it, and what a newer app wrote is carried along unread, so an older app on
/// another device does not wipe it.
///
/// To add something: give it a default here. Put new things at the top level (only there unknown parts are carried along). To change the meaning of something: raise `version`, and translate the old form
/// in `init(from:)` by `was`.
struct SaveData: Codable, Equatable, Sendable {
    static let version = 3                       // 2 was the last one without a number in the file

    enum FilmLevel: String, Codable, CaseIterable, Sendable { case off, soft, full }

    struct Settings: Codable, Equatable, Sendable {
        var reduceShake = false
        var reduceFlashing = false
        var extraHit = false
        var autoAim = false
        var pauseHush = false
        var outlines = false
        var captions = false
        var touchPounce = true
        var autoBreakaway = true
        var leftHanded = false
        var haptics = true
        var sfx = true
        var music = true
        var film = FilmLevel.soft
        var difficulty = Difficulty.regular
    }

    struct LevelResult: Codable, Equatable, Sendable {
        var cogs = 0
        var ribbons: [String] = []
        var time = 0.0
        var hits = 0
    }

    var cleared: [Int: LevelResult] = [:]
    var settings = Settings()
    var seenOpening = false
    /// The version that wrote the file, and the parts of it this app does not know.
    private(set) var was = SaveData.version
    private(set) var unknown: [String: JSONValue] = [:]

    init() {}

    /// Anything readable, never a failure: an empty or broken file is a new game.
    static func read(_ data: Data?) -> SaveData {
        data.flatMap { try? JSONDecoder().decode(SaveData.self, from: $0) } ?? SaveData()
    }

    func written() -> Data? {
        let e = JSONEncoder()
        e.outputFormatting = .sortedKeys
        return try? e.encode(self)
    }

    // MARK: - reading and writing

    private struct Key: CodingKey {
        let stringValue: String
        var intValue: Int? { nil }
        init(_ s: String) { stringValue = s }
        init?(stringValue: String) { self.stringValue = stringValue }
        init?(intValue: Int) { nil }
    }
    private static let known: Set<String> = ["version", "cleared", "settings", "seenOpening"]

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Key.self)
        was = (try? c.decode(Int.self, forKey: Key("version"))) ?? 2
        cleared = Self.readResults(c)
        settings = (try? c.decode(Settings.self, forKey: Key("settings"))) ?? Settings()
        seenOpening = (try? c.decode(Bool.self, forKey: Key("seenOpening"))) ?? false
        for key in c.allKeys where !Self.known.contains(key.stringValue) { unknown[key.stringValue] = try? c.decode(JSONValue.self, forKey: key) }
    }

    /// Swift writes a dictionary with number keys as an object with text keys. One bad row costs that row only.
    private static func readResults(_ c: KeyedDecodingContainer<Key>) -> [Int: LevelResult] {
        guard let rows = try? c.nestedContainer(keyedBy: Key.self, forKey: Key("cleared")) else { return [:] }
        var out: [Int: LevelResult] = [:]
        for key in rows.allKeys { if let level = Int(key.stringValue), let r = try? rows.decode(LevelResult.self, forKey: key) { out[level] = r } }
        return out
    }

    func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: Key.self)
        for (key, value) in unknown { try c.encode(value, forKey: Key(key)) }
        try c.encode(max(was, Self.version), forKey: Key("version"))
        var rows = c.nestedContainer(keyedBy: Key.self, forKey: Key("cleared"))
        for (level, r) in cleared { try rows.encode(r, forKey: Key(String(level))) }
        try c.encode(settings, forKey: Key("settings"))
        try c.encode(seenOpening, forKey: Key("seenOpening"))
    }
}

extension SaveData.Settings {
    init(from decoder: Decoder) throws {
        self.init()
        let c = try decoder.container(keyedBy: CodingKeys.self)
        func bool(_ key: CodingKeys, _ now: Bool) -> Bool { (try? c.decode(Bool.self, forKey: key)) ?? now }
        reduceShake = bool(.reduceShake, reduceShake); reduceFlashing = bool(.reduceFlashing, reduceFlashing)
        extraHit = bool(.extraHit, extraHit); autoAim = bool(.autoAim, autoAim); pauseHush = bool(.pauseHush, pauseHush)
        outlines = bool(.outlines, outlines); captions = bool(.captions, captions); touchPounce = bool(.touchPounce, touchPounce)
        autoBreakaway = bool(.autoBreakaway, autoBreakaway)
        leftHanded = bool(.leftHanded, leftHanded); haptics = bool(.haptics, haptics); sfx = bool(.sfx, sfx); music = bool(.music, music)
        film = (try? c.decode(SaveData.FilmLevel.self, forKey: .film)) ?? film
        difficulty = (try? c.decode(Difficulty.self, forKey: .difficulty)) ?? difficulty
    }
}

extension SaveData.LevelResult {
    init(from decoder: Decoder) throws {
        self.init()
        let c = try decoder.container(keyedBy: CodingKeys.self)
        cogs = (try? c.decode(Int.self, forKey: .cogs)) ?? 0
        ribbons = (try? c.decode([String].self, forKey: .ribbons)) ?? []
        time = (try? c.decode(Double.self, forKey: .time)) ?? 0
        hits = (try? c.decode(Int.self, forKey: .hits)) ?? 0
    }
}
