import Combine
import Foundation

/// Persisted save (UserDefaults; iCloud key-value lands with M12). Cleared levels,
/// best cogs/ribbons, settings, and the one non-consumable unlock flag.
@MainActor
final class SaveModel: ObservableObject {
    struct Settings: Codable {
        var reduceShake = false
        var reduceFlashing = false
        var extraHit = false
        var autoAim = false
        var sfx = true
        var music = true
    }
    struct LevelResult: Codable {
        var cogs: Int
        var ribbons: Int
    }

    private static let key = "bb.save.v1"

    @Published var cleared: [Int: LevelResult] = [:]
    @Published var settings = Settings()
    @Published var unlocked = false   // com.hermanify.buttonbobbin.unlock (Acts II-V)

    init() { load() }

    func isCleared(_ level: Int) -> Bool { cleared[level] != nil }
    func result(_ level: Int) -> LevelResult? { cleared[level] }

    func recordClear(_ level: Int, cogs: Int, ribbons: Int) {
        let prev = cleared[level]
        cleared[level] = LevelResult(cogs: max(prev?.cogs ?? 0, cogs), ribbons: max(prev?.ribbons ?? 0, ribbons))
        persist()
    }

    private func load() {
        guard let d = UserDefaults.standard.data(forKey: Self.key), let s = try? JSONDecoder().decode(Snapshot.self, from: d) else { return }
        cleared = s.cleared.mapValues { LevelResult(cogs: $0.cogs, ribbons: $0.ribbons) }
        settings = s.settings
        unlocked = s.unlocked
    }

    func persist() {
        let snap = Snapshot(cleared: cleared.mapValues { .init(cogs: $0.cogs, ribbons: $0.ribbons) }, settings: settings, unlocked: unlocked)
        if let d = try? JSONEncoder().encode(snap) { UserDefaults.standard.set(d, forKey: Self.key) }
    }

    private struct Snapshot: Codable {
        var cleared: [Int: LevelResult]
        var settings: Settings
        var unlocked: Bool
    }
}
