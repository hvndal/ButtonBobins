import Foundation

/// Launch arguments for screenshots and CI. Only in DEBUG builds; Release ignores them all.
///   -bbScreen title|levels|options|credits|results    open a menu
///   -bbLevel <n>                              start that level, cleared the one before or not
///   -bbLight <n>                              start at that night-light (Levels 4 to 15)
///   -bbStory <id>                             open that story card of the level's file (Levels 4 to 15)
///   -bbReplay <step>                          play the recorded browser route, starting at that step
///   -bbCogs <n>                               start with the gun and this many cogs, for the gun levels
///   -bbHush <KL>                              with -bbReplay: put the Hush this far behind the pair
///   -bbFilm off|soft|full, -bbStay            force the film level; freeze after the replay step
///   -bbLang handled by the system: -AppleLanguages "(ja)"
struct DebugLaunch {
    var screen: String?
    var level: Int?
    var light: Int?
    var story: String?
    var replayFrom: Int?
    var film: String?
    var cogs: Int?
    var hush: Double?
    var stay = false
    var opening = false
    var landscape = false

    static var current: DebugLaunch {
        var d = DebugLaunch()
        #if DEBUG
        let a = ProcessInfo.processInfo.arguments
        func value(_ key: String) -> String? {
            guard let i = a.firstIndex(of: key), i + 1 < a.count else { return nil }
            return a[i + 1]
        }
        d.screen = value("-bbScreen")
        d.level = value("-bbLevel").flatMap { Int($0) }
        d.light = value("-bbLight").flatMap { Int($0) }
        d.story = value("-bbStory")
        d.replayFrom = value("-bbReplay").flatMap { Int($0) }
        d.film = value("-bbFilm")
        d.cogs = value("-bbCogs").flatMap { Int($0) }
        d.hush = value("-bbHush").flatMap { Double($0) }
        d.stay = a.contains("-bbStay")
        d.opening = a.contains("-bbOpening")
        d.landscape = a.contains("-bbLandscape")
        #endif
        return d
    }

    /// Tells the capture script the screen it asked for is up (Documents/bb-ready).
    static func markReady() {
        #if DEBUG
        guard let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else { return }
        FileManager.default.createFile(atPath: dir.appendingPathComponent("bb-ready").path, contents: Data())
        #endif
    }

    /// The recorded route, copied into the app bundle by the CI workflow (never part of a shipped build).
    static func route(level: Int) -> [StepInput] {
        #if DEBUG
        guard let url = Bundle.main.url(forResource: "route\(level)", withExtension: "json"), let json = try? JSONValue.load(url) else { return [] }
        return json["steps"].list.map { s in
            let v = s.list.map { $0.num ?? 0 }
            return StepInput(mask: Int(v[0]), axisX: v[1] / 1000, axisY: v[2] / 1000, throwDir: Int(v[3]))
        }
        #else
        return []
        #endif
    }
}
