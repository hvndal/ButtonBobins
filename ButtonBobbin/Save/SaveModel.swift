import Foundation
import Combine

/// Persisted save (UserDefaults; iCloud key-value comes later). Settings are written as soon as they change.
@MainActor
final class SaveModel: ObservableObject {
    enum FilmLevel: String, Codable, CaseIterable { case off, soft, full }

    struct Settings: Codable, Equatable {
        var reduceShake = false
        var reduceFlashing = false
        var extraHit = false
        var autoAim = false
        var pauseHush = false
        var outlines = false
        var captions = false
        var touchPounce = true
        var leftHanded = false
        var haptics = true
        var sfx = true
        var music = true
        var film = FilmLevel.soft
    }
    struct LevelResult: Codable {
        var cogs: Int
        var ribbons: [String]
        var time: Double
        var hits: Int
    }

    private static let key = "bb.save.v2"

    @Published var cleared: [Int: LevelResult] = [:] { didSet { persist() } }
    @Published var settings = Settings() { didSet { apply(); persist() } }
    @Published var seenOpening = false { didSet { persist() } }
    /// The one non-consumable (com.hermanify.buttonbobbin.unlock). Nothing sets it until the purchase flow is built.
    @Published var unlocked = false { didSet { persist() } }

    private var loading = false

    private struct Snapshot: Codable {
        var cleared: [Int: LevelResult]
        var settings: Settings
        var unlocked: Bool
        var seenOpening: Bool
    }

    init() {
        loading = true
        if let d = UserDefaults.standard.data(forKey: Self.key), let s = try? JSONDecoder().decode(Snapshot.self, from: d) {
            cleared = s.cleared; settings = s.settings; unlocked = s.unlocked; seenOpening = s.seenOpening
        }
        loading = false
        apply()
    }

    func record(_ level: Int, cogs: Int, ribbons: [String], time: Double, hits: Int) -> Bool {
        let prev = cleared[level]
        let all = Set(prev?.ribbons ?? []).union(ribbons)
        cleared[level] = LevelResult(cogs: max(prev?.cogs ?? 0, cogs), ribbons: all.sorted(),
                                     time: min(prev?.time ?? time, time), hits: min(prev?.hits ?? hits, hits))
        guard let prev else { return false }
        return cogs > prev.cogs || time < prev.time
    }

    private func apply() {
        AudioManager.shared.musicOn = settings.music
        AudioManager.shared.sfxOn = settings.sfx
    }

    private func persist() {
        if loading { return }
        let snap = Snapshot(cleared: cleared, settings: settings, unlocked: unlocked, seenOpening: seenOpening)
        if let d = try? JSONEncoder().encode(snap) { UserDefaults.standard.set(d, forKey: Self.key) }
    }
}
