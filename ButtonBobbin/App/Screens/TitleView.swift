import SwiftUI

/// The title: the brothers in their teacup, filling every screen. The name is part of the picture; so is the English
/// subtitle. Other languages have an empty plate there, with the words from the catalog.
struct TitleView: View {
    /// A save exists: the first button goes on with it.
    let canContinue: Bool
    let onPlay: () -> Void
    let onLevels: () -> Void
    let onOptions: () -> Void
    let onCredits: () -> Void

    private let english = BBFont.language.hasPrefix("en")

    var body: some View {
        GeometryReader { geo in
            let art = TitleArt(screen: geo.screen, side: geo.side)
            ZStack(alignment: .topLeading) {
                Palette.film
                if let image = UIArt.image(english ? "ui_title_en" : "ui_title") {
                    Image(uiImage: image).resizable()
                        .frame(width: TitleArt.width * art.scale, height: TitleArt.height * art.scale)
                        .offset(x: art.x, y: art.y)
                        .accessibilityLabel(Text(verbatim: "\(L("app.name")), \(L("app.subtitle"))"))
                        .accessibilityAddTraits(.isHeader)
                }
                if !english {
                    Text(L("app.subtitle"))
                        .font(.custom(BBFont.name(.display), fixedSize: 82 * art.scale))
                        .foregroundStyle(Palette.coral)
                        .lineLimit(1).minimumScaleFactor(0.4)
                        .frame(width: 880 * art.scale, height: 120 * art.scale)
                        .position(x: art.x + 1439 * art.scale, y: art.y + 440 * art.scale)
                        .accessibilityHidden(true)
                }
                FittingScroll { menu(large: geo.screen.height > 600) }
                .frame(width: art.menu.width, height: art.menu.height)
                .offset(x: art.menu.minX, y: art.menu.minY)
            }
            .frame(width: geo.screen.width, height: geo.screen.height, alignment: .topLeading)
            .clipped()
            .offset(x: -geo.safeAreaInsets.leading, y: -geo.safeAreaInsets.top)
        }
        .background(Palette.film.ignoresSafeArea())
    }

    private func menu(large: Bool) -> some View {
        VStack(spacing: large ? 12 : 6) {
            Button(L(canContinue ? "menu.continue" : "menu.play"), action: onPlay).buttonStyle(Brass(primary: true, fill: true, large: large))
            Button(L("menu.level_select"), action: onLevels).buttonStyle(Brass(fill: true, large: large))
            Button(L("menu.settings"), action: onOptions).buttonStyle(Brass(fill: true, large: large))
            Button(L("menu.credits"), action: onCredits).buttonStyle(Brass(fill: true, large: large))
        }
    }
}

/// Where the title picture goes. Its numbers are pixels of the picture tools/ui_art/title.py makes: 2666 x 1152, the stage's
/// middle at x 1398, the name from x 715 to 2120, free sky for the menu left of x 930 and under y 465, the lower rail at 1084.
struct TitleArt {
    static let width: CGFloat = 2666, height: CGFloat = 1152
    let scale, x, y: CGFloat
    let menu: CGRect

    init(screen: CGSize, side: CGFloat) {
        let w = screen.width, h = screen.height, edge = side + 14
        scale = max(min(h / 1110, w / 1530), h / Self.height)
        y = h / 2 - Self.height / 2 * scale
        // On a wide screen the stage moves right to make room for the menu, as far as the picture and the name allow.
        let wanted = min(260, w * 0.29)
        let centred = w / 2 - 1398 * scale
        let shift = edge + wanted - (centred + 930 * scale)
        x = centred + max(0, min(shift, -centred, w - side - 8 - (centred + 2120 * scale)))
        let top = y + 465 * scale, bottom = min(h - 8, y + 1072 * scale)
        menu = CGRect(x: edge, y: top, width: max(150, min(300, x + 930 * scale - edge)), height: bottom - top)
    }
}
