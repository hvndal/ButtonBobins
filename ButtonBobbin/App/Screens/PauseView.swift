import SwiftUI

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
