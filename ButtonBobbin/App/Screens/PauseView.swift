import SwiftUI

/// Intermission, over the stopped picture. Sound, controls, film and comfort settings count as soon as play goes on; the
/// assists that change the rules count from the next restart.
struct PauseView: View {
    @ObservedObject var save: SaveModel
    let onResume: () -> Void
    let onRestart: () -> Void
    let onLeave: () -> Void
    @State private var showSettings = false

    var body: some View {
        Group {
            if showSettings {
                MenuScreen(title: L("pause.settings"), dim: 0.72) {
                    SettingsList(save: save)
                } footer: {
                    Button(L("menu.back")) { showSettings = false }.buttonStyle(Brass())
                }
            } else {
                GeometryReader { geo in
                    FittingScroll { card(short: geo.screen.height < 500) }
                }
                .background(Palette.night.opacity(0.74).ignoresSafeArea())
            }
        }
        .accessibilityAddTraits(.isModal)
        .accessibilityAction(.escape, onResume)
    }

    private func card(short: Bool) -> some View {
        VStack(spacing: 12) {
            Heading(text: L("pause.title"))
            Button(L("pause.resume"), action: onResume).buttonStyle(Brass(primary: true, fill: true))
            // Two by two on a phone, where height is short.
            let pair = short ? AnyLayout(HStackLayout(spacing: 12)) : AnyLayout(VStackLayout(spacing: 12))
            pair {
                Button(L("pause.restart"), action: onRestart).buttonStyle(Brass(fill: true))
                Button(L("pause.settings")) { showSettings = true }.buttonStyle(Brass(fill: true))
            }
            Button(L("pause.map"), action: onLeave).buttonStyle(Brass(fill: true))
        }
        .padding(.horizontal, 34).padding(.top, 34).padding(.bottom, 28)
        .frame(maxWidth: short ? 520 : 420)
        .background { Plate(.panel) }
        .overlay(alignment: .top) { ArtIcon(name: "ui_ornament", height: 40).offset(y: -12) }
        .padding(.top, 14)
    }
}
