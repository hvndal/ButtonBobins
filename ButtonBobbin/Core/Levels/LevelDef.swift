import Foundation

/// A level as data: which kinds its JSON may use and what the engine and the cards need to know about it. Its layout is
/// Resources/LevelN/levelN.json, its pictures Resources/LevelN. One file per level; only that level's work edits it.
struct LevelDef: Sendable {
    let id: Int
    /// Playable: shown as open in Level Select.
    var built = false
    /// The loop, a file name without extension in audio/.
    var music = ""
    /// The kind families of the level, besides CommonKinds.
    var families: [[KindDef]] = []
    /// The painted opening plays before the first run.
    var paintedOpening = false
    /// Night-lights (idx) that fill the gun up, once a run.
    var refillLights: Set<Int> = []
    /// Flags set from the start when another level has been cleared.
    var flagsIfCleared: [Int: String] = [:]
    /// The guns that clearing this level adds to the Pocket choice on title cards.
    var givesPocket: [String] = []
    /// Catalog keys: the big line of the title card (empty: the level's own title), and the name on the Freed! card.
    var titleCardKey = ""
    var bossKey = ""
    /// The picture on the Freed! card.
    var freedArt = ""
    /// The boss is not freed here (Level 13: he wins). No card, no picture.
    var noFreedCard = false
    /// The Hush stays away for the whole level. (Levels with a schema 2 file: always. There it is scenery, or a kind.)
    var hushOff = false
    /// A Climb: the frame holds the pair in the middle and follows its feet up and down (tuning camera.climb).
    var climb = false
    /// How high the pair must be at the level's end to clear it, so the floor below a Climb is no way out.
    var clearMinY = -1e9
    /// A gun never runs out.
    var endlessAmmo = false
    /// Shown when the pair walks out at the end, before the results.
    var exitCard: Card.Kind?
    /// DEBUG replays: the recorded route starts on the title card, not on the floor.
    var replayFromTitle = false

    var kinds: [Kind: KindDef] {
        Dictionary((families + [CommonKinds.all]).joined().map { ($0.kind, $0) }, uniquingKeysWith: { a, _ in
            preconditionFailure("kind \(a.kind.rawValue) is in two families of level \(id)")
        })
    }
}

/// The fifteen rooms, five acts of three (web-playtest/levels-meta.js). Titles are the catalog keys level.N.
enum Levels {
    static let all: [LevelDef] = [
        Level01.def, Level02.def, Level03.def, Level04.def, Level05.def,
        Level06.def, Level07.def, Level08.def, Level09.def, Level10.def,
        Level11.def, Level12.def, Level13.def, Level14.def, Level15.def,
    ]
    static let acts = [1, 2, 3, 4, 5]
    static func ids(act: Int) -> [Int] { [1, 2, 3].map { (act - 1) * 3 + $0 } }
    static func def(_ id: Int) -> LevelDef? { all.first { $0.id == id } }
    static func isBuilt(_ id: Int) -> Bool { def(id)?.built ?? false }
    /// Paid up front, so nothing is locked: every level that is built is open. The one to play next is the first not yet cleared.
    static func next(cleared: Set<Int>) -> Int { all.first { $0.built && !cleared.contains($0.id) }?.id ?? all[0].id }
    static func pockets(cleared: Set<Int>) -> [String] { ["flick"] + all.filter { cleared.contains($0.id) }.flatMap(\.givesPocket) }
}
