import SwiftUI

struct SettingsList: View {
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
