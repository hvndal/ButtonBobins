import SwiftUI

/// SwiftUI menus: a 1930s cinema programme (ink-blue card, butter and gold, coral). Every word comes from the catalog,
/// every control is a real Button or Toggle so VoiceOver reads it, and text follows the system text size.

/// Looks a runtime-built key up in the string catalog.
func L(_ key: String) -> String { String(localized: String.LocalizationValue(key)) }

private enum Palette {
    static let night = Color(red: 0.08, green: 0.12, blue: 0.29)
    static let ink = Color(red: 0.11, green: 0.10, blue: 0.17)
    static let butter = Color(red: 1.0, green: 0.96, blue: 0.88)
    static let gold = Color(red: 0.95, green: 0.82, blue: 0.48)
    static let coral = Color(red: 1.0, green: 0.48, blue: 0.42)
}

private struct Brass: ButtonStyle {
    var dim = false
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(.title3, design: .rounded, weight: .heavy))
            .foregroundStyle(Palette.ink)
            .padding(.horizontal, 24).padding(.vertical, 10)
            .frame(minWidth: 220, minHeight: 44)
            .background(dim ? Palette.gold.opacity(0.45) : Palette.gold, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Palette.ink, lineWidth: 3))
            .offset(y: configuration.isPressed ? 2 : 0)
    }
}

/// The painted night window behind every menu, and room to scroll at large text sizes.
private struct MenuCard<Content: View>: View {
    var dim = 0.55
    @ViewBuilder var content: Content
    var body: some View {
        GeometryReader { geo in
            ScrollView {
                VStack(spacing: 14) { content }
                    .padding(.horizontal, 44).padding(.vertical, 20)
                    .frame(maxWidth: .infinity, minHeight: geo.size.height)
            }
        }
        .background {
            ZStack {
                Palette.night
                if let url = Assets.url("art/bg_window.png"), let image = UIImage(contentsOfFile: url.path) {
                    Image(uiImage: image).resizable().scaledToFill().accessibilityHidden(true)
                }
                Palette.night.opacity(dim)
            }
            .ignoresSafeArea()
        }
    }
}

private struct Heading: View {
    let text: String
    var body: some View {
        Text(text)
            .font(.system(.largeTitle, design: .serif, weight: .black))
            .foregroundStyle(Palette.butter)
            .shadow(color: Palette.ink, radius: 0, x: 3, y: 3)
            .multilineTextAlignment(.center)
            .accessibilityAddTraits(.isHeader)
    }
}

struct TitleView: View {
    let onStart: () -> Void
    let onLevels: () -> Void
    let onOptions: () -> Void
    var body: some View {
        MenuCard(dim: 0.4) {
            Heading(text: L("app.name"))
            Text(L("app.subtitle")).font(.system(.title2, design: .serif)).foregroundStyle(Palette.gold)
            Button(L("menu.play"), action: onStart).buttonStyle(Brass())
            Button(L("menu.level_select"), action: onLevels).buttonStyle(Brass())
            Button(L("menu.settings"), action: onOptions).buttonStyle(Brass())
        }
    }
}

struct LevelSelectView: View {
    @ObservedObject var save: SaveModel
    let onPick: (Int) -> Void
    let onBack: () -> Void
    var body: some View {
        MenuCard(dim: 0.75) {
            Heading(text: L("menu.level_select"))
            // The house cut away: the attic on top, the kitchen at the bottom.
            ForEach(Levels.acts.reversed(), id: \.self) { act in
                VStack(alignment: .leading, spacing: 6) {
                    Text(L("act.\(act)")).font(.headline).foregroundStyle(Palette.gold)
                    HStack(spacing: 10) {
                        ForEach(Levels.ids(act: act), id: \.self) { room($0) }
                    }
                }
            }
            Button(L("menu.back"), action: onBack).buttonStyle(Brass())
        }
    }

    private func room(_ id: Int) -> some View {
        let open = Levels.isBuilt(id)
        let locked = id > 3 && !save.unlocked
        let result = save.cleared[id]
        return Button { onPick(id) } label: {
            VStack(alignment: .leading, spacing: 4) {
                Text("\(id)  \(L("level.\(id)"))").font(.subheadline.bold()).multilineTextAlignment(.leading)
                if let result {
                    Text("\(L("levels.cleared"))  \(L("hud.cogs")) \(result.cogs)  \(L("results.ribbons")) \(result.ribbons.count)/3").font(.caption)
                } else if locked {
                    Label(L("levels.locked"), systemImage: "lock.fill").font(.caption)
                } else if !open {
                    Text(L("levels.soon")).font(.caption)
                }
            }
            .padding(10)
            .frame(maxWidth: .infinity, minHeight: 64, alignment: .leading)
            .foregroundStyle(open ? Palette.ink : Palette.butter)
            .background(open ? Palette.gold : Palette.night, in: RoundedRectangle(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(open ? Palette.ink : Palette.gold.opacity(0.6), lineWidth: 2))
        }
        .disabled(!open || locked)
    }
}

private struct SettingsList: View {
    @ObservedObject var save: SaveModel
    var body: some View {
        VStack(spacing: 8) {
            row("settings.music", $save.settings.music)
            row("settings.sfx", $save.settings.sfx)
            row("settings.haptics", $save.settings.haptics)
            row("settings.sound_captions", $save.settings.captions)
            row("settings.left_handed", $save.settings.leftHanded)
            row("settings.touch_pounce", $save.settings.touchPounce)
            HStack {
                Text(L("settings.film"))
                Spacer()
                Picker(L("settings.film"), selection: $save.settings.film) {
                    Text(L("settings.off")).tag(SaveModel.FilmLevel.off)
                    Text(L("settings.film_soft")).tag(SaveModel.FilmLevel.soft)
                    Text(L("settings.film_full")).tag(SaveModel.FilmLevel.full)
                }
                .pickerStyle(.segmented)
                .frame(maxWidth: 260)
            }
            Text(L("settings.assist")).font(.headline).foregroundStyle(Palette.gold).padding(.top, 8)
            Text(L("settings.assist_note")).font(.caption)
            row("settings.extra_hit", $save.settings.extraHit)
            row("settings.auto_aim", $save.settings.autoAim)
            row("settings.pause_hush", $save.settings.pauseHush)
            row("settings.outlines", $save.settings.outlines)
            row("settings.reduce_flash", $save.settings.reduceFlashing)
            row("settings.reduce_shake", $save.settings.reduceShake)
        }
        .foregroundStyle(Palette.butter)
        .tint(Palette.coral)
        .frame(maxWidth: 520)
    }
    private func row(_ key: String, _ value: Binding<Bool>) -> some View { Toggle(L(key), isOn: value) }
}

struct OptionsView: View {
    @ObservedObject var save: SaveModel
    let onBack: () -> Void
    var body: some View {
        MenuCard(dim: 0.8) {
            Heading(text: L("menu.settings"))
            SettingsList(save: save)
            Button(L("menu.back"), action: onBack).buttonStyle(Brass())
        }
    }
}

/// Over the paused scene. Settings changed here apply when the level is restarted.
struct PauseView: View {
    @ObservedObject var save: SaveModel
    let onResume: () -> Void
    let onRestart: () -> Void
    let onLeave: () -> Void
    @State private var showSettings = false
    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                Heading(text: L("pause.title"))
                if showSettings {
                    SettingsList(save: save)
                    Button(L("menu.back")) { showSettings = false }.buttonStyle(Brass())
                } else {
                    Button(L("pause.resume"), action: onResume).buttonStyle(Brass())
                    Button(L("pause.restart"), action: onRestart).buttonStyle(Brass())
                    Button(L("pause.settings")) { showSettings = true }.buttonStyle(Brass())
                    Button(L("pause.map"), action: onLeave).buttonStyle(Brass())
                }
            }
            .frame(maxWidth: .infinity)
            .padding(32)
        }
        .background(Palette.night.opacity(0.88).ignoresSafeArea())
        .accessibilityAddTraits(.isModal)
    }
}

struct ResultsView: View {
    let results: GameView.Results
    let onRetry: () -> Void
    let onLevels: () -> Void
    var body: some View {
        MenuCard(dim: 0.8) {
            Heading(text: L("results.title"))
            Text(L("level.1")).font(.title2).foregroundStyle(Palette.gold)
            Grid(alignment: .leading, horizontalSpacing: 40, verticalSpacing: 8) {
                GridRow { Text(L("results.cogs")); Text("\(results.cogs) / \(results.cogTotal)") }
                GridRow { Text(L("results.ribbons")); Text(String(format: L("results.ribbons_count"), results.ribbons)) }
                GridRow { Text(L("results.time")); Text(results.time) }
                GridRow { Text(L("results.hits")); Text("\(results.hits)") }
            }
            .font(.system(.title3, design: .rounded, weight: .bold))
            .foregroundStyle(Palette.butter)
            if results.best { Text(L("results.new_best")).font(.headline).foregroundStyle(Palette.coral) }
            HStack(spacing: 16) {
                Button(L("results.retry"), action: onRetry).buttonStyle(Brass())
                Button(L("menu.level_select"), action: onLevels).buttonStyle(Brass())
            }
        }
    }
}
