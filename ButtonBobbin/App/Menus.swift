import SwiftUI

/// SwiftUI menus over the SpriteKit game: 1930s cinema-programme look (ink-blue panels,
/// butter and gold, coral accents). Every word comes from the string catalog.

/// Looks a runtime-built key up in the string catalog.
func L(_ key: String) -> String { String(localized: String.LocalizationValue(key)) }

struct Palette {
    static let ink = Color(red: 0.11, green: 0.10, blue: 0.17)
    static let panel = Color(red: 0.16, green: 0.14, blue: 0.23)
    static let butter = Color(red: 1.0, green: 0.95, blue: 0.80)
    static let gold = Color(red: 0.95, green: 0.72, blue: 0.30)
    static let coral = Color(red: 0.88, green: 0.40, blue: 0.31)
}

struct TitleView: View {
    let onStart: () -> Void
    var body: some View {
        ZStack {
            Palette.ink.ignoresSafeArea()
            VStack(spacing: 24) {
                Text(String(localized: "app.name"))
                    .font(.system(size: 72, weight: .black))
                    .foregroundStyle(Palette.butter)
                Text(String(localized: "app.subtitle"))
                    .font(.title3)
                    .foregroundStyle(Palette.gold)
                Button(action: onStart) {
                    Text(String(localized: "menu.continue"))
                        .font(.title2.bold())
                        .padding(.horizontal, 48).padding(.vertical, 16)
                        .background(Palette.coral).foregroundStyle(Palette.butter)
                        .clipShape(RoundedRectangle(cornerRadius: 18))
                }
            }
        }
    }
}

struct MenuView: View {
    let onPlay: () -> Void
    let onLevels: () -> Void
    let onOptions: () -> Void
    var body: some View {
        ZStack {
            Palette.ink.ignoresSafeArea()
            VStack(spacing: 18) {
                Text(String(localized: "app.name")).font(.system(size: 44, weight: .black)).foregroundStyle(Palette.butter)
                menuButton("menu.new_game", onPlay)
                menuButton("menu.level_select", onLevels)
                menuButton("menu.settings", onOptions)
            }
        }
    }
    private func menuButton(_ key: String.LocalizationValue, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(String(localized: key)).font(.title3.bold())
                .frame(width: 320).padding(.vertical, 14)
                .background(Palette.panel).foregroundStyle(Palette.butter)
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(Palette.gold, lineWidth: 3))
        }
    }
}

struct LevelSelectView: View {
    @ObservedObject var save: SaveModel
    let onPick: (Int) -> Void
    let onBack: () -> Void
    var body: some View {
        ZStack {
            Palette.ink.ignoresSafeArea()
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    ForEach(1...5, id: \.self) { act in
                        Text(L("act.\(act)"))
                            .font(.title.bold()).foregroundStyle(Palette.gold)
                        HStack(spacing: 16) {
                            ForEach(Levels.all.filter { $0.act == act }) { lv in
                                let cleared = save.isCleared(lv.id)
                                Button {
                                    if save.unlocked || lv.act == 1 { onPick(lv.id) }
                                } label: {
                                    VStack(spacing: 6) {
                                        Text(L(lv.titleKey)).font(.headline)
                                        if cleared {
                                            Text("\u{2699} \(save.result(lv.id)?.cogs ?? 0)  \u{1F380} \(save.result(lv.id)?.ribbons ?? 0)")
                                                .font(.caption)
                                        } else if lv.act > 1 && !save.unlocked {
                                            Image(systemName: "lock.fill")
                                        }
                                    }
                                    .frame(width: 180, height: 90)
                                    .background(cleared ? Palette.coral : Palette.panel)
                                    .foregroundStyle(Palette.butter)
                                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(Palette.gold, lineWidth: 2))
                                }
                            }
                        }
                    }
                    Button(String(localized: "menu.back"), action: onBack).foregroundStyle(Palette.gold)
                }.padding()
            }
        }
    }
}

struct OptionsView: View {
    @ObservedObject var save: SaveModel
    let onBack: () -> Void
    var body: some View {
        ZStack {
            Palette.ink.ignoresSafeArea()
            VStack(spacing: 16) {
                Text(String(localized: "menu.settings")).font(.title.bold()).foregroundStyle(Palette.butter)
                Toggle(String(localized: "settings.reduce_shake"), isOn: $save.settings.reduceShake).foregroundStyle(Palette.butter)
                Toggle(String(localized: "settings.reduce_flash"), isOn: $save.settings.reduceFlashing).foregroundStyle(Palette.butter)
                Toggle(String(localized: "settings.extra_hit"), isOn: $save.settings.extraHit).foregroundStyle(Palette.butter)
                Toggle(String(localized: "settings.auto_aim"), isOn: $save.settings.autoAim).foregroundStyle(Palette.butter)
                Button(String(localized: "menu.back"), action: onBack).foregroundStyle(Palette.gold)
            }
            .padding()
            .onDisappear { save.persist() }
        }
    }
}

struct ResultsView: View {
    let level: LevelMeta
    let cogs: Int
    let ribbons: Int
    let time: String
    let isLast: Bool
    let onNext: () -> Void
    let onRetry: () -> Void
    let onMenu: () -> Void
    var body: some View {
        ZStack {
            Palette.ink.opacity(0.92).ignoresSafeArea()
            VStack(spacing: 14) {
                Text(L(level.titleKey)).font(.system(size: 40, weight: .black)).foregroundStyle(Palette.butter)
                Text("\(String(localized: "results.cogs")) \(cogs)   \(String(localized: "results.ribbons_count")) \(ribbons)/3   \(String(localized: "results.time")) \(time)")
                    .font(.title3).foregroundStyle(Palette.gold)
                if !isLast { menuButton("results.next", onNext) }
                menuButton("results.retry", onRetry)
                menuButton("menu.level_select", onMenu)
            }
        }
    }
    private func menuButton(_ key: String.LocalizationValue, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(String(localized: key)).font(.title3.bold())
                .frame(width: 300).padding(.vertical, 12)
                .background(Palette.coral).foregroundStyle(Palette.butter)
                .clipShape(RoundedRectangle(cornerRadius: 14))
        }
    }
}
