import SwiftUI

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
