import SwiftUI

/// The house cut away: the attic on top, the kitchen at the bottom, three rooms on each floor.
struct LevelSelectView: View {
    @ObservedObject var save: SaveModel
    let onPick: (Int) -> Void
    let onBack: () -> Void
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.verticalSizeClass) private var heightClass

    var body: some View {
        MenuScreen(title: L("menu.level_select"), opensAt: UnitPoint(x: 0.5, y: Double(min(5 - act, 5 - floors)) / Double(5 - floors)), fade: 6) {
            VStack(spacing: 8) {
                ForEach(Levels.acts.reversed(), id: \.self) { floor($0) }
            }
        } footer: {
            Button(L("menu.back"), action: onBack).buttonStyle(Brass())
            HStack(spacing: 8) {
                ArtIcon(name: "ui_ribbon", height: 22)
                Text(String(format: L("map.ribbons_total"), save.cleared.values.reduce(0) { $0 + $1.ribbons.count }))
                    .font(BBFont.font(.body, 15)).foregroundStyle(Palette.gold)
            }
        }
    }

    /// As many whole floors as fit, so that no heading is cut when the list opens.
    private var floors: Int { heightClass == .compact ? 2 : 3 }

    /// The act being played: the list opens at its floor.
    private var act: Int {
        let cleared = Set(save.cleared.keys)
        let next = Levels.all.last { Levels.isOpen($0.id, cleared: cleared) }?.id ?? 1
        return min(5, (next - 1) / 3 + 1)
    }

    private func floor(_ act: Int) -> some View {
        let rooms = Levels.ids(act: act)
        return VStack(alignment: .leading, spacing: 8) {
            Text(L("act.\(act)"))
                .font(BBFont.font(.display, 18, relativeTo: .headline)).foregroundStyle(Palette.gold)
                .shadow(color: Palette.ink, radius: 0, x: 1.5, y: 1.5)
                .accessibilityAddTraits(.isHeader)
            Spacer(minLength: 4)
            // One room to a line when the letters are very large.
            if typeSize.isAccessibilitySize {
                VStack(spacing: 8) { ForEach(rooms, id: \.self) { room($0) } }
            } else {
                HStack(spacing: 10) { ForEach(rooms, id: \.self) { room($0) } }
            }
        }
        .padding(.horizontal, 12).padding(.vertical, 8)
        .frame(maxWidth: .infinity, maxHeight: typeSize.isAccessibilitySize ? nil : .infinity, alignment: .leading)
        .modifier(FloorHeight(floors: typeSize.isAccessibilitySize ? 0 : floors))
        .background {
            GeometryReader { geo in
                if let image = UIArt.image("ui_floor_\(act)") {
                    Image(uiImage: image).resizable().scaledToFill().frame(width: geo.size.width, height: geo.size.height).clipped()
                }
                Palette.ink.opacity(0.5)             // the picture is quiet under the words
            }
            .overlay(Rectangle().strokeBorder(Palette.ink, lineWidth: 3))
            .accessibilityHidden(true)
        }
        .accessibilityElement(children: .contain)
    }

    private func room(_ id: Int) -> some View {
        let open = Levels.isOpen(id, cleared: Set(save.cleared.keys))
        let result = save.cleared[id]
        return Button { AudioManager.shared.playSfx("ui-tap"); onPick(id) } label: {
            HStack(spacing: 6) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(verbatim: "\(id)  \(L("level.\(id)"))")
                        .font(BBFont.font(.body, 15, relativeTo: .subheadline)).multilineTextAlignment(.leading).minimumScaleFactor(0.85)
                    if let result {
                        HStack(spacing: 3) {
                            ForEach(0..<3, id: \.self) { ArtIcon(name: $0 < result.ribbons.count ? "ui_ribbon" : "ui_ribbon_dim", height: 17) }
                            ArtIcon(name: "ui_cog", height: 17).padding(.leading, 4)
                            Text(verbatim: "\(result.cogs)").font(BBFont.font(.body, 13, relativeTo: .caption))
                        }
                    } else if !Levels.isBuilt(id) {
                        Text(L("levels.soon")).font(BBFont.font(.body, 12, relativeTo: .caption))
                    }
                }
                Spacer(minLength: 0)
                if !open { ArtIcon(name: "ui_key", height: 24) }
            }
            .padding(.horizontal, 15).padding(.vertical, 9)
            .frame(maxWidth: .infinity, minHeight: 58, alignment: .leading)
            .foregroundStyle(open ? Palette.ink : Palette.butter)
            .background { Plate(open ? .button : .locked) }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(!open)
        .accessibilityLabel(Text(verbatim: "\(id), \(L("level.\(id)"))"))
        .accessibilityValue(Text(value(id, open: open)))
    }

    private func value(_ id: Int, open: Bool) -> String {
        if let r = save.cleared[id] {
            return "\(L("levels.cleared")), \(L("results.ribbons")) \(String(format: L("results.ribbons_count"), r.ribbons.count)), \(L("hud.cogs")) \(r.cogs)"
        }
        return open ? "" : L(Levels.isBuilt(id) ? "levels.locked" : "levels.soon")
    }
}

/// A floor takes an equal part of the page, never less than its rooms need.
private struct FloorHeight: ViewModifier {
    let floors: Int
    func body(content: Content) -> some View {
        if floors == 0 { content } else {
            content.containerRelativeFrame(.vertical) { page, _ in max(112, (page - 8 * CGFloat(floors - 1)) / CGFloat(floors)) }
        }
    }
}
