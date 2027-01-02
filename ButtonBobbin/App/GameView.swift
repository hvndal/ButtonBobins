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

    enum Screen { case title, levels, options, credits, game, results }

    var body: some View {
        ZStack {
            switch screen {
            case .title:
                TitleView(canContinue: !save.cleared.isEmpty, onPlay: { start(nextLevel) }, onLevels: { screen = .levels },
                          onOptions: { screen = .options }, onCredits: { screen = .credits })
            case .levels:
                LevelSelectView(save: save, onPick: { start($0) }, onBack: { screen = .title })
            case .options:
                OptionsView(save: save, onBack: { screen = .title })
            case .credits:
                CreditsView(onBack: { screen = .title })
            case .game:
                if let scene {
                    SpriteView(scene: scene, preferredFramesPerSecond: 120).ignoresSafeArea().id(ObjectIdentifier(scene))
                        .accessibilityHidden(paused)
                    // HUD, cards and touch buttons, clear of the film filter. Touches go through to the scene below.
                    SpriteView(scene: scene.overlay, preferredFramesPerSecond: 120, options: [.allowsTransparency])
                        .ignoresSafeArea().allowsHitTesting(false).id(ObjectIdentifier(scene.overlay))
                        .accessibilityHidden(paused)
                        // The two-finger double tap of VoiceOver pauses.
                        .accessibilityAction(.magicTap) { setPaused(!paused) }
                }
                if paused {
                    PauseView(save: save, onResume: { setPaused(false) }, onRestart: { if let scene { start(scene.game.level.id) } }, onLeave: { leave(.levels) })
                }
            case .results:
                if let results {
                    ResultsView(results: results, onNext: next(after: results.level), onRetry: { start(results.level) }, onLevels: { screen = .levels })
                }
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility3)
        .preferredColorScheme(.dark)
        .onChange(of: phase) { _, new in
            if new != .active && screen == .game { setPaused(true) }
        }
        .onAppear(perform: launch)
    }

    private func setPaused(_ value: Bool) {
        paused = value
        if !value, let scene, scene.settings != save.settings { scene.apply(save.settings) }
        scene?.halted = value
        AudioManager.shared.pauseMusic(value)
    }

    /// The first open room not cleared yet, or the first of all.
    private var nextLevel: Int {
        let cleared = Set(save.cleared.keys)
        return Levels.all.first { Levels.isOpen($0.id, cleared: cleared) && !cleared.contains($0.id) }?.id ?? Levels.all[0].id
    }

    private func next(after level: Int) -> (() -> Void)? {
        guard Levels.isOpen(level + 1, cleared: Set(save.cleared.keys)) else { return nil }
        return { start(level + 1) }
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
        if debug.outlines { save.settings.outlines = true }
        switch debug.screen {
        case "levels": screen = .levels
        case "options": screen = .options
        case "credits": screen = .credits
        case "results":
            results = Results(level: 1, cogs: 49, cogTotal: 76, ribbons: 2, hits: 1, time: "4:35", best: true)
            screen = .results
        default: break
        }
        if let level = debug.level ?? (debug.gym == nil ? nil : 15) { start(level, debug: debug) }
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
        var chosen = Levels.def(level), file = Assets.layout(level: level)
        #if DEBUG
        if let gym = debug.gym { chosen = Gym.def; file = Assets.gym(gym) }
        #endif
        guard let def = chosen, def.built, debug.level != nil || debug.gym != nil || Levels.isOpen(level, cleared: cleared) else { return }
        guard let tuningURL = Bundle.main.url(forResource: "tuning", withExtension: "json"),
              let tuning = try? JSONValue.load(tuningURL),
              let layout = file else {
            assertionFailure("the level data is not in the bundle")
            return
        }
        let s = save.settings
        var run = RunStart()
        run.options = Options(extraHit: s.extraHit, autoAim: s.autoAim, pauseHush: s.pauseHush, touchPounce: s.touchPounce,
                              outlines: s.outlines, reduceShake: s.reduceShake, reduceFlashing: s.reduceFlashing,
                              difficulty: s.difficulty, autoBreakaway: s.autoBreakaway)
        run.opening = debug.replayFrom == nil ? (debug.level == nil && debug.gym == nil) || debug.opening : def.replayFromTitle
        run.seenOpening = save.seenOpening && !debug.opening
        run.startLight = debug.light
        run.startAt = debug.at
        run.cleared = debug.level == nil ? cleared : cleared.union(1..<level)
        if debug.level == nil && debug.gym == nil { save.seenOpening = true }
        UIArt.drop()
        Assets.shared.open(level: level)
        // A recorded route stays in step only without the gun levels' damage.
        let numbers = debug.replayFrom == nil ? Tuning(tuning) : Tuning(tuning).withoutGunBonus()
        let game = Game(level: def, layout: layout, tuning: numbers, start: run)
        if let cogs = debug.cogs {
            game.cogs = cogs
            if debug.replayFrom == nil { game.giveGun() }          // the route finds its own, and stays in step
        }
        if let phase = debug.phase { game.setBossPhase(phase) }
        if let story = debug.story { game.openStory(story) }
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
