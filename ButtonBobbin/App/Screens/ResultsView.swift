import SwiftUI

struct ResultsView: View {
    let results: GameView.Results
    let onRetry: () -> Void
    let onLevels: () -> Void
    var body: some View {
        MenuCard(dim: 0.8) {
            Heading(text: L("results.title"))
            Text(L("level.\(results.level)")).font(.title2).foregroundStyle(Palette.gold)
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
