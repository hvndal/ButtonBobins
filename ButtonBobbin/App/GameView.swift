import SpriteKit
import SwiftUI

/// Root view: a small screen state machine. Menus are SwiftUI (Menus.swift); gameplay is
/// a SpriteKit GameScene driven by GameState. All 15 levels across the 5 acts are
/// playable; Acts II-V sit behind the one non-consumable unlock (StoreManager).
struct GameView: View {
    @StateObject private var save = SaveModel()
    @State private var screen: Screen = .title
    @State private var scene: GameScene?
    @State private var levelId = 1
    @State private var lastCogs = 0
    @State private var lastRibbons = 0
    @State private var lastTime = "0:00"

    enum Screen { case title, menu, levels, options, game, results }

    var body: some View {
        ZStack {
            switch screen {
            case .title:
                TitleView { screen = .menu }
            case .menu:
                MenuView(onPlay: { startLevel(min((save.cleared.keys.max() ?? 0) + 1, 15)) },
                         onLevels: { screen = .levels },
                         onOptions: { screen = .options })
            case .levels:
                LevelSelectView(save: save, onPick: { startLevel($0) }, onBack: { screen = .menu })
            case .options:
                OptionsView(save: save, onBack: { screen = .menu })
            case .game:
                if let scene {
                    SpriteView(scene: scene).ignoresSafeArea()
                }
            case .results:
                if let meta = Levels.meta(levelId) {
                    ResultsView(level: meta, cogs: lastCogs, ribbons: lastRibbons, time: lastTime,
                                isLast: levelId == 15,
                                onNext: { startLevel(levelId + 1) },
                                onRetry: { startLevel(levelId) },
                                onMenu: { screen = .levels })
                }
            }
        }
        .onChange(of: screen) { _, new in
            if new != .game { AudioManager.shared.stopMusic() }
        }
    }

    private func startLevel(_ id: Int) {
        guard let meta = Levels.meta(id), meta.act == 1 || save.unlocked else { return }
        levelId = id
        let state = GameState(meta: meta) { event in
            switch event {
            case "shot": AudioManager.shared.playSfx("flick-shot")
            case "kill": AudioManager.shared.playSfx("enemy-pop")
            case "hit": AudioManager.shared.playSfx("rider-hit")
            case "cog": AudioManager.shared.playSfx("cog-pickup")
            default: break
            }
        }
        scene = GameScene(state: state) { [weak self] in
            guard let self else { return }
            lastCogs = state.cogs
            lastRibbons = state.ribbons.count
            let s = Int(state.simT)
            lastTime = String(format: "%d:%02d", s / 60, s % 60)
            save.recordClear(levelId, cogs: state.cogs, ribbons: state.ribbons.count)
            screen = .results
        }
        screen = .game
    }
}
