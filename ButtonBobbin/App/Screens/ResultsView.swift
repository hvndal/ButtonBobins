import SwiftUI

struct ResultsView: View {
    let results: GameView.Results
    /// nil when there is no next level to play yet.
    let onNext: (() -> Void)?
    let onRetry: () -> Void
    let onLevels: () -> Void

    var body: some View {
        MenuScreen(title: L("results.title"), maxWidth: 620, dim: 0.15, backdrop: "card_curtain") {
            HStack(spacing: 18) {
                ArtIcon(name: "rider_victory_2", height: 150)
                VStack(spacing: 2) {
                    Text(L("level.\(results.level)")).font(BBFont.font(.display, 19, relativeTo: .headline)).foregroundStyle(Palette.gold)
                        .multilineTextAlignment(.center)
                    row("ui_cog", "results.cogs", "\(results.cogs) / \(results.cogTotal)")
                    row("ui_ribbon", "results.ribbons", String(format: L("results.ribbons_count"), results.ribbons))
                    row("ui_time", "results.time", results.time)
                    row("ui_bell", "results.hits", "\(results.hits)")
                    if results.best {
                        Text(L("results.new_best")).font(BBFont.font(.display, 19, relativeTo: .headline)).foregroundStyle(Palette.coral)
                    }
                }
                .padding(.horizontal, 30).padding(.vertical, 18)
                .frame(maxWidth: .infinity)
                .background { Plate(.panel) }
            }
        } footer: {
            if let onNext { Button(L("results.next"), action: onNext).buttonStyle(Brass(primary: true)) }
            Button(L("results.retry"), action: onRetry).buttonStyle(Brass())
            Button(L("menu.level_select"), action: onLevels).buttonStyle(Brass())
        }
    }

    private func row(_ icon: String, _ key: String, _ value: String) -> some View {
        HStack(spacing: 10) {
            ArtIcon(name: icon, height: 25).frame(width: 30)
            Text(L(key))
            Spacer(minLength: 12)
            Text(value).monospacedDigit()
        }
        .font(BBFont.font(.body, 18))
        .frame(minHeight: 30)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(verbatim: "\(L(key)), \(value)"))
    }
}
