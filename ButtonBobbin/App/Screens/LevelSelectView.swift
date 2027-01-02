import SwiftUI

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
        let open = Levels.isOpen(id, cleared: Set(save.cleared.keys))
        let result = save.cleared[id]
        return Button { onPick(id) } label: {
            VStack(alignment: .leading, spacing: 4) {
                Text("\(id)  \(L("level.\(id)"))").font(.subheadline.bold()).multilineTextAlignment(.leading)
                if let result {
                    Text("\(L("levels.cleared"))  \(L("hud.cogs")) \(result.cogs)  \(L("results.ribbons")) \(result.ribbons.count)/3").font(.caption)
                } else if !Levels.isBuilt(id) {
                    Text(L("levels.soon")).font(.caption)
                }
            }
            .padding(10)
            .frame(maxWidth: .infinity, minHeight: 64, alignment: .leading)
            .foregroundStyle(open ? Palette.ink : Palette.butter)
            .background(open ? Palette.gold : Palette.night, in: RoundedRectangle(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(open ? Palette.ink : Palette.gold.opacity(0.6), lineWidth: 2))
        }
        .disabled(!open)
    }
}
