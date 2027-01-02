import SpriteKit
import SwiftUI

/// Root view: a small screen state machine. Menus are SwiftUI (Screens/); play is a SpriteKit GameScene over the
/// Foundation-only simulation in Core. A level is chosen by its number (Core/Levels); those not built show as coming soon. The game is paid up front, so
/// nothing is locked behind a purchase.
struct GameView: View {
    struct Results { let level, cogs, cogTotal, ribbons, hits: Int; let time: String; let best: Bool }

    @StateObject private var save = SaveModel()
    @State private var screen = Screen.title
    @State private var scene: GameScene?
    @State private var paused = false
    @State private var results: Results?
    @Environment(\.scenePhase) private var phase

    enum Screen { case title, levels, options, game, results }

    var body: some View {
        ZStack {
            switch screen {
            case .title:
                TitleView(onStart: { start(Levels.all[0].id) }, onLevels: { screen = .levels }, onOptions: { screen = .options })
            case .levels:
                LevelSelectView(save: save, onPick: { start($0) }, onBack: { screen = .title })
            case .options:
                OptionsView(save: save, onBack: { screen = .title })
            case .game:
                if let scene {
                    SpriteView(scene: scene, preferredFramesPerSecond: 120).ignoresSafeArea().id(ObjectIdentifier(scene))
                    // HUD, cards and touch buttons, clear of the film filter. Touches go through to the scene below.
                    SpriteView(scene: scene.overlay, preferredFramesPerSecond: 120, options: [.allowsTransparency])
                        .ignoresSafeArea().allowsHitTesting(false).id(ObjectIdentifier(scene.overlay))
                }
                if paused {
                    PauseView(save: save, onResume: { setPaused(false) }, onRestart: { if let scene { start(scene.game.level.id) } }, onLeave: { leave(.levels) })
                }
            case .results:
                if let results {
                    ResultsView(results: results, onRetry: { start(results.level) }, onLevels: { screen = .levels })
                }
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .preferredColorScheme(.dark)
        .onChange(of: phase) { _, new in
            if new != .active && screen == .game { setPaused(true) }
        }
        .onAppear(perform: launch)
    }

    private func setPaused(_ value: Bool) {
        paused = value
        scene?.halted = value
        AudioManager.shared.pauseMusic(value)
    }

    private func leave(_ to: Screen) {
        paused = false
        scene = nil
        AudioManager.shared.stopMusic()
        screen = to
    }

    private func launch() {
        let debug = DebugLaunch.current
        if let film = debug.film.flatMap({ SaveModel.FilmLevel(rawValue: $0) }) { save.settings.film = film }
        switch debug.screen {
        case "levels": screen = .levels
        case "options": screen = .options
        case "results":
            results = Results(level: 1, cogs: 49, cogTotal: 76, ribbons: 2, hits: 1, time: "4:35", best: true)
            screen = .results
        default: break
        }
        if let level = debug.level { start(level, debug: debug) }
        else { Task { try? await Task.sleep(for: .seconds(1)); DebugLaunch.markReady() } }
        #if DEBUG
        // A simulator boots its iPad upright and cannot be turned from a script.
        if debug.landscape {
            for case let window as UIWindowScene in UIApplication.shared.connectedScenes {
                window.requestGeometryUpdate(.iOS(interfaceOrientations: .landscapeRight))
            }
        }
        #endif
    }

    private func start(_ level: Int, debug: DebugLaunch = DebugLaunch()) {
        let cleared = Set(save.cleared.keys)
        // The debug launch argument opens any built level; the menus keep the order.
        guard let def = Levels.def(level), def.built, debug.level != nil || Levels.isOpen(level, cleared: cleared) else { return }
        guard let tuningURL = Bundle.main.url(forResource: "tuning", withExtension: "json"),
              let tuning = try? JSONValue.load(tuningURL),
              let layout = Assets.layout(level: level) else {
            assertionFailure("the level data is not in the bundle")
            return
        }
        let s = save.settings
        var run = RunStart()
        run.options = Options(extraHit: s.extraHit, autoAim: s.autoAim, pauseHush: s.pauseHush, touchPounce: s.touchPounce,
                              outlines: s.outlines, reduceShake: s.reduceShake, reduceFlashing: s.reduceFlashing)
        run.opening = debug.replayFrom == nil && (debug.level == nil || debug.opening)
        run.seenOpening = save.seenOpening && !debug.opening
        run.cleared = cleared
        if debug.level == nil { save.seenOpening = true }
        Assets.shared.open(level: level)
        // A recorded route stays in step only without the gun levels' damage.
        let numbers = debug.replayFrom == nil ? Tuning(tuning) : Tuning(tuning).withoutGunBonus()
        let game = Game(level: def, layout: layout, tuning: numbers, start: run)
        if let cogs = debug.cogs { game.cogs = cogs; game.giveGun() }
        paused = false
        results = nil
        scene = GameScene(game: game, settings: s, debug: debug, onClear: {
            let time = Int(game.simT)
            let best = save.record(level, cogs: game.cogs, ribbons: game.ribbonIds, time: game.simT, hits: game.hits)
            results = Results(level: level, cogs: game.cogs, cogTotal: game.cogTotal, ribbons: game.ribbons, hits: game.hits,
                              time: String(format: "%d:%02d", time / 60, time % 60), best: best)
            // The clear jingle plays on over the results.
            screen = .results
        }, onPause: { setPaused(true) })
        screen = .game
    }
}
