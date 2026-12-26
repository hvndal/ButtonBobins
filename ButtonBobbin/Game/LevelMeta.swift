import Foundation

/// Static metadata for the 15 levels and 5 acts. Mirrors `web-playtest/levels-meta.js`;
/// titles resolve through the string catalog keys `level.N`, `act.N`, `act.N.label`.
/// Layout itself is generated in `LevelBuilder.swift` from the design-v3 scripts.

enum LevelType: String, Codable {
    case stage, climb, boss
}

struct LevelMeta: Identifiable, Codable {
    let id: Int
    let act: Int
    let type: LevelType
    let titleKey: String
    let actKey: String
    let music: String
    let bossMusic: String?
    let bpm: Int
    let lengthKL: Double
    let clearMinY: Double      // climbs need height as well as distance
    let gun: Gun?             // the gun the level teaches (picked up mid-level)
    let boss: BossKind?       // boss levels
    let midBoss: BossKind?    // stage/climb levels end on a mid-boss arena
    let storyKey: String?     // card shown before the level when set

    var isBoss: Bool { type == .boss }
}

enum BossKind: String, Codable {
    case oldSack, ladle, crackle, pincushion, dressForm, snipSnap, mangle, maestroVox, countCobweb

    var hp: Double {
        switch self {
        case .oldSack, .ladle: return 750
        case .pincushion: return 800
        case .dressForm: return 850
        case .crackle: return 2400
        case .snipSnap: return 2600
        case .mangle, .maestroVox: return 2200
        case .countCobweb: return 3000
        }
    }
    var cardKey: String {
        switch self {
        case .oldSack: return "card.shelf"
        case .crackle: return "card.crackle"
        case .snipSnap: return "card.snipsnap"
        case .mangle: return "card.mangle"
        case .maestroVox: return "card.vox"
        case .countCobweb: return "card.cobweb"
        default: return "card.freed"
        }
    }
}

enum Levels {
    static let all: [LevelMeta] = [
        // Act I · The Kitchen
        LevelMeta(id: 1, act: 1, type: .stage, titleKey: "level.1", actKey: "act.1", music: "act-i-kitchen-foxtrot", bossMusic: nil, bpm: 112, lengthKL: 540, clearMinY: 0, gun: .pepper, boss: nil, midBoss: .oldSack, storyKey: "opening.tiptoe"),
        LevelMeta(id: 2, act: 1, type: .climb, titleKey: "level.2", actKey: "act.1", music: "act-i-kitchen-foxtrot", bossMusic: nil, bpm: 96, lengthKL: 218, clearMinY: 30, gun: .crossbow, boss: nil, midBoss: .ladle, storyKey: nil),
        LevelMeta(id: 3, act: 1, type: .boss, titleKey: "level.3", actKey: "act.1", music: "act-i-kitchen-foxtrot", bossMusic: "boss-ol-crackle", bpm: 140, lengthKL: 340, clearMinY: 0, gun: nil, boss: .crackle, midBoss: nil, storyKey: nil),
        // Act II · The Sewing Room
        LevelMeta(id: 4, act: 2, type: .stage, titleKey: "level.4", actKey: "act.2", music: "act-ii-sewing-room-rag", bossMusic: nil, bpm: 168, lengthKL: 560, clearMinY: 0, gun: .pin, boss: nil, midBoss: .pincushion, storyKey: "act.2"),
        LevelMeta(id: 5, act: 2, type: .climb, titleKey: "level.5", actKey: "act.2", music: "act-ii-sewing-room-rag", bossMusic: nil, bpm: 150, lengthKL: 240, clearMinY: 32, gun: .thread, boss: nil, midBoss: .dressForm, storyKey: nil),
        LevelMeta(id: 6, act: 2, type: .boss, titleKey: "level.6", actKey: "act.2", music: "act-ii-sewing-room-rag", bossMusic: "boss-snip-and-snap", bpm: 120, lengthKL: 360, clearMinY: 0, gun: nil, boss: .snipSnap, midBoss: nil, storyKey: nil),
        // Act III · The Waterworks
        LevelMeta(id: 7, act: 3, type: .stage, titleKey: "level.7", actKey: "act.3", music: "act-iii-waterworks-jug-band", bossMusic: nil, bpm: 128, lengthKL: 560, clearMinY: 0, gun: .soap, boss: nil, midBoss: nil, storyKey: "act.3"),
        LevelMeta(id: 8, act: 3, type: .climb, titleKey: "level.8", actKey: "act.3", music: "act-iii-waterworks-jug-band", bossMusic: nil, bpm: 76, lengthKL: 250, clearMinY: 34, gun: .soap, boss: nil, midBoss: nil, storyKey: nil),
        LevelMeta(id: 9, act: 3, type: .boss, titleKey: "level.9", actKey: "act.3", music: "act-iii-waterworks-jug-band", bossMusic: "boss-the-mangle", bpm: 130, lengthKL: 360, clearMinY: 0, gun: nil, boss: .mangle, midBoss: nil, storyKey: nil),
        // Act IV · The Parlour and Nursery
        LevelMeta(id: 10, act: 4, type: .stage, titleKey: "level.10", actKey: "act.4", music: "act-iv-parlour-stride", bossMusic: nil, bpm: 132, lengthKL: 560, clearMinY: 0, gun: .soap, boss: nil, midBoss: nil, storyKey: "act.4"),
        LevelMeta(id: 11, act: 4, type: .climb, titleKey: "level.11", actKey: "act.4", music: "act-iv-parlour-stride", bossMusic: nil, bpm: 116, lengthKL: 260, clearMinY: 34, gun: .pin, boss: nil, midBoss: nil, storyKey: nil),
        LevelMeta(id: 12, act: 4, type: .boss, titleKey: "level.12", actKey: "act.4", music: "act-iv-parlour-stride", bossMusic: "boss-maestro-vox", bpm: 90, lengthKL: 360, clearMinY: 0, gun: nil, boss: .maestroVox, midBoss: nil, storyKey: nil),
        // Act V · The Attic and the Clock
        LevelMeta(id: 13, act: 5, type: .stage, titleKey: "level.13", actKey: "act.5", music: "act-v-count-cobwebs-tango", bossMusic: nil, bpm: 104, lengthKL: 560, clearMinY: 0, gun: .thread, boss: nil, midBoss: nil, storyKey: "act.5"),
        LevelMeta(id: 14, act: 5, type: .climb, titleKey: "level.14", actKey: "act.5", music: "act-v-count-cobwebs-tango", bossMusic: nil, bpm: 120, lengthKL: 280, clearMinY: 36, gun: .pin, boss: nil, midBoss: nil, storyKey: nil),
        LevelMeta(id: 15, act: 5, type: .boss, titleKey: "level.15", actKey: "act.5", music: "act-v-count-cobwebs-tango", bossMusic: "act-v-count-cobwebs-tango", bpm: 120, lengthKL: 380, clearMinY: 0, gun: nil, boss: .countCobweb, midBoss: nil, storyKey: nil),
    ]

    static func meta(_ id: Int) -> LevelMeta? { all.first { $0.id == id } }
}
