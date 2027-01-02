import SwiftUI

/// SwiftUI menus: a 1930s cinema programme (ink-blue card, butter and gold, coral). Every word comes from the catalog,
/// every control is a real Button or Toggle so VoiceOver reads it, and text follows the system text size.

enum Palette {
    static let night = Color(red: 0.08, green: 0.12, blue: 0.29)
    static let ink = Color(red: 0.11, green: 0.10, blue: 0.17)
    static let butter = Color(red: 1.0, green: 0.96, blue: 0.88)
    static let gold = Color(red: 0.95, green: 0.82, blue: 0.48)
    static let coral = Color(red: 1.0, green: 0.48, blue: 0.42)
}

struct Brass: ButtonStyle {
    var dim = false
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(.title3, design: .rounded, weight: .heavy))
            .foregroundStyle(Palette.ink)
            .padding(.horizontal, 24).padding(.vertical, 10)
            .frame(minWidth: 220, minHeight: 44)
            .background(dim ? Palette.gold.opacity(0.45) : Palette.gold, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Palette.ink, lineWidth: 3))
            .offset(y: configuration.isPressed ? 2 : 0)
    }
}

/// The painted night window behind every menu, and room to scroll at large text sizes.
struct MenuCard<Content: View>: View {
    var dim = 0.55
    @ViewBuilder var content: Content
    var body: some View {
        GeometryReader { geo in
            ScrollView {
                VStack(spacing: 14) { content }
                    .padding(.horizontal, 44).padding(.vertical, 20)
                    .frame(maxWidth: .infinity, minHeight: geo.size.height)
            }
        }
        .background {
            ZStack {
                Palette.night
                if let url = Assets.shared.file("bg_window"), let image = UIImage(contentsOfFile: url.path) {
                    Image(uiImage: image).resizable().scaledToFill().accessibilityHidden(true)
                }
                Palette.night.opacity(dim)
            }
            .ignoresSafeArea()
        }
    }
}

struct Heading: View {
    let text: String
    var body: some View {
        Text(text)
            .font(.system(.largeTitle, design: .serif, weight: .black))
            .foregroundStyle(Palette.butter)
            .shadow(color: Palette.ink, radius: 0, x: 3, y: 3)
            .multilineTextAlignment(.center)
            .accessibilityAddTraits(.isHeader)
    }
}
