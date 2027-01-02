import Foundation
import Combine

/// Persisted save (UserDefaults; iCloud key-value comes later). Settings are written as soon as they change.
@MainActor
final class SaveModel: ObservableObject {
    typealias FilmLevel = SaveData.FilmLevel
    typealias Settings = SaveData.Settings
    typealias LevelResult = SaveData.LevelResult

    /// The name has been the same since version 2; the version number is inside (Core/SaveData.swift).
    private static let key = "bb.save.v2"

    @Published var cleared: [Int: LevelResult] = [:] { didSet { persist() } }
    @Published var settings = Settings() { didSet { apply(); persist() } }
    @Published var seenOpening = false { didSet { persist() } }

    private var loading = false
    private var data = SaveData()

    init() {
        loading = true
        data = SaveData.read(UserDefaults.standard.data(forKey: Self.key))
        cleared = data.cleared; settings = data.settings; seenOpening = data.seenOpening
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
        data.cleared = cleared; data.settings = settings; data.seenOpening = seenOpening
        if let d = data.written() { UserDefaults.standard.set(d, forKey: Self.key) }
    }
}
