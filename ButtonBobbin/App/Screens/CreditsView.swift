import SwiftUI

/// Who and what made the game, and the licences that must travel with it. Scrolls by hand so that VoiceOver can read it.
struct CreditsView: View {
    let onBack: () -> Void
    @State private var showLicence = false

    var body: some View {
        if showLicence {
            MenuScreen(title: L("credits.fonts"), dim: 0.72) {
                LazyVStack(alignment: .leading, spacing: 22) {
                    ForEach(BBFont.licences(), id: \.name) { Text($0.text).font(.footnote).textSelection(.enabled) }
                }
                .padding(28)
                .background { Plate(.panel) }
            } footer: {
                Button(L("menu.back")) { showLicence = false }.buttonStyle(Brass())
            }
        } else {
            MenuScreen(title: L("menu.credits"), maxWidth: 560) {
                VStack(spacing: 16) {
                    VStack(spacing: 2) {
                        Text(L("app.name")).font(BBFont.font(.display, 24, relativeTo: .title2))
                        Text(L("app.subtitle")).font(BBFont.font(.display, 17, relativeTo: .headline)).foregroundStyle(Palette.coral)
                    }
                    part("credits.artwork", L("credits.artwork_by"))
                    part("credits.music", L("credits.music_by"))
                    part("credits.fonts", Self.typefaces)
                    Text(L("credits.fonts_note")).font(BBFont.font(.body, 14, relativeTo: .footnote)).multilineTextAlignment(.center)
                    Button(L("credits.view_license")) { showLicence = true }.buttonStyle(Brass())
                }
                .padding(.horizontal, 34).padding(.vertical, 26)
                .frame(maxWidth: .infinity)
                .background { Plate(.panel) }
            } footer: {
                Button(L("menu.back"), action: onBack).buttonStyle(Brass())
            }
        }
    }

    /// Names of typefaces, the same in every language.
    private static let typefaces = ["Fraunces", "Jost", "Kaisei Decol", "Zen Maru Gothic", "Hahmlet", "Gowun Dodum"].joined(separator: "\n")

    private func part(_ key: String, _ text: String) -> some View {
        VStack(spacing: 2) {
            Text(L(key)).font(BBFont.font(.body, 14, relativeTo: .footnote)).foregroundStyle(Palette.gold)
            Text(text).font(BBFont.font(.body, 18)).multilineTextAlignment(.center)
        }
        .accessibilityElement(children: .combine)
    }
}
