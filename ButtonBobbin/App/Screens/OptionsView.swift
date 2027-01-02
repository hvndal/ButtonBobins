import SwiftUI

/// A switch of brass on a cream track, with the word beside it so that it does not rest on colour or position alone.
struct BrassToggle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle(); AudioManager.shared.playSfx("ui-tap") } label: {
            HStack(spacing: 10) {
                configuration.label.multilineTextAlignment(.leading)
                Spacer(minLength: 6)
                Text(L(configuration.isOn ? "settings.on" : "settings.off"))
                    .font(BBFont.font(.body, 14, relativeTo: .footnote))
                    .foregroundStyle(configuration.isOn ? Palette.gold : Palette.butter)
                Plate(.track)
                    .frame(width: 56, height: 28)
                    .opacity(configuration.isOn ? 1 : 0.5)
                    .overlay(alignment: configuration.isOn ? .trailing : .leading) { ArtIcon(name: "ui_touch_stick_knob", height: 30) }
            }
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label }.toggleStyle(.switch) }
    }
}

/// Every setting, in plates: side by side on a wide screen, one under the other when the letters are large.
struct SettingsList: View {
    @ObservedObject var save: SaveModel
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let columns = typeSize.isAccessibilitySize ? AnyLayout(VStackLayout(spacing: 12)) : AnyLayout(HStackLayout(alignment: .top, spacing: 12))
        columns {
            VStack(spacing: 12) {
                card("settings.audio") {
                    row("settings.music", $save.settings.music)
                    row("settings.sfx", $save.settings.sfx)
                    row("settings.haptics", $save.settings.haptics)
                    row("settings.sound_captions", $save.settings.captions)
                }
                card("settings.controls") {
                    row("settings.left_handed", $save.settings.leftHanded)
                    row("settings.touch_pounce", $save.settings.touchPounce)
                    row("settings.auto_breakaway", $save.settings.autoBreakaway)
                }
                card("settings.film") {
                    HStack(spacing: 8) {
                        film(.off, "settings.off"); film(.soft, "settings.film_soft"); film(.full, "settings.film_full")
                    }
                }
            }
            card("settings.assist") {
                Text(L("settings.assist_note")).font(BBFont.font(.body, 14, relativeTo: .footnote)).foregroundStyle(Palette.butter)
                    .fixedSize(horizontal: false, vertical: true)
                row("settings.extra_hit", $save.settings.extraHit)
                row("settings.auto_aim", $save.settings.autoAim)
                row("settings.pause_hush", $save.settings.pauseHush)
                row("settings.outlines", $save.settings.outlines)
                row("settings.reduce_flash", $save.settings.reduceFlashing)
                row("settings.reduce_shake", $save.settings.reduceShake)
            }
        }
    }

    private func card<C: View>(_ key: String, @ViewBuilder _ content: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(L(key)).font(BBFont.font(.display, 18, relativeTo: .headline)).foregroundStyle(Palette.gold).accessibilityAddTraits(.isHeader)
            content()
        }
        .padding(.horizontal, 28).padding(.vertical, 22)
        .frame(maxWidth: .infinity, minHeight: 90, alignment: .leading)
        .background { Plate(.panel) }
    }

    private func row(_ key: String, _ value: Binding<Bool>) -> some View {
        Toggle(isOn: value) { Text(L(key)).font(BBFont.font(.body, 16)) }.toggleStyle(BrassToggle())
    }

    private func film(_ level: SaveModel.FilmLevel, _ key: String) -> some View {
        let on = save.settings.film == level
        return Button { save.settings.film = level; AudioManager.shared.playSfx("ui-tap") } label: {
            Text(L(key)).font(BBFont.font(.body, 15)).lineLimit(1).minimumScaleFactor(0.85)
                .foregroundStyle(on ? Palette.ink : Palette.butter)
                .underline(on)
                .padding(.horizontal, 10)
                .frame(maxWidth: .infinity, minHeight: 44)
                .background { Plate(on ? .button : .locked) }
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(Text(verbatim: "\(L("settings.film")), \(L(key))"))
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}

struct OptionsView: View {
    @ObservedObject var save: SaveModel
    let onBack: () -> Void
    var body: some View {
        MenuScreen(title: L("menu.settings")) {
            SettingsList(save: save)
        } footer: {
            Button(L("menu.back"), action: onBack).buttonStyle(Brass())
        }
    }
}
