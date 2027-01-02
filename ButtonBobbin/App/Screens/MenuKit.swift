import SwiftUI
import UIKit

/// The pieces of every menu: a 1930s cinema programme of painted pictures, brass frames and cream plates. Every word comes
/// from the catalog, every control is a real Button or Toggle so VoiceOver reads it, and text follows the system text size.

enum Palette {
    static let night = Color(red: 0.06, green: 0.10, blue: 0.24)
    static let ink = Color(red: 0.11, green: 0.10, blue: 0.17)
    static let film = Color(red: 0.03, green: 0.03, blue: 0.05)
    static let butter = Color(red: 1.0, green: 0.94, blue: 0.84)
    static let gold = Color(red: 0.95, green: 0.82, blue: 0.48)
    static let coral = Color(red: 1.0, green: 0.48, blue: 0.42)
    static let velvet = Color(red: 0.66, green: 0.20, blue: 0.17)
}

/// Pictures of the art folder for SwiftUI, at a chosen number of pixels to the point.
@MainActor
enum UIArt {
    private static var cache: [String: UIImage] = [:]

    static func image(_ name: String, scale: CGFloat = 2) -> UIImage? {
        let key = "\(name)@\(scale)"
        if let hit = cache[key] { return hit }
        guard let url = Assets.shared.file(name), let raw = UIImage(contentsOfFile: url.path), let pixels = raw.cgImage else { return nil }
        let image = UIImage(cgImage: pixels, scale: scale, orientation: .up)
        cache[key] = image
        return image
    }

    /// Before a level starts: the menus' pictures are large.
    static func drop() { cache = [:] }
}

/// A picture fitted to a height. Decoration: VoiceOver skips it.
struct ArtIcon: View {
    let name: String
    let height: CGFloat
    var body: some View {
        if let image = UIArt.image(name) {
            Image(uiImage: image).resizable().scaledToFit().frame(height: height).accessibilityHidden(true)
        }
    }
}

/// A drawn plate that stretches to what is on it, its corners kept.
struct Plate: View {
    enum Kind { case button, pressed, track, panel, locked }
    let kind: Kind
    init(_ kind: Kind) { self.kind = kind }

    var body: some View {
        switch kind {
        case .button: nine("ui_button", scale: 3, x: 56, y: 52, mode: .stretch)
        case .pressed: nine("ui_button_down", scale: 3, x: 56, y: 52, mode: .stretch)
        case .track: nine("ui_button_down", scale: 4.5, x: 56, y: 52, mode: .stretch)
        case .panel: nine("ui_panel", scale: 2, x: 86, y: 86, mode: .tile)
        case .locked: nine("ui_room_locked", scale: 2.4, x: 43, y: 43, mode: .tile)
        }
    }

    @ViewBuilder
    private func nine(_ name: String, scale: CGFloat, x: CGFloat, y: CGFloat, mode: Image.ResizingMode) -> some View {
        if let image = UIArt.image(name, scale: scale) {
            Image(uiImage: image)
                .resizable(capInsets: EdgeInsets(top: y / scale, leading: x / scale, bottom: y / scale, trailing: x / scale), resizingMode: mode)
                .accessibilityHidden(true)
        }
    }
}

/// The cream and brass button.
struct Brass: ButtonStyle {
    var primary = false
    var fill = false                 // as wide as it may be
    var large = false                // on the title of an iPad
    func makeBody(configuration: Configuration) -> some View { Face(configuration: configuration, primary: primary, fill: fill, k: large ? 1.15 : 1) }

    private struct Face: View {
        let configuration: ButtonStyleConfiguration
        let primary: Bool, fill: Bool, k: CGFloat
        @Environment(\.isEnabled) private var enabled
        var body: some View {
            configuration.label
                .font(primary ? BBFont.font(.display, 21 * k, relativeTo: .title3) : BBFont.font(.body, 17 * k, relativeTo: .body))
                .multilineTextAlignment(.center)
                .foregroundStyle(primary ? Palette.velvet : Palette.ink)
                .padding(.horizontal, 20).padding(.vertical, 8)
                .frame(minWidth: 120, maxWidth: fill ? .infinity : nil, minHeight: (primary ? 50 : 44) * k)
                .background { Plate(configuration.isPressed ? .pressed : .button) }
                .opacity(enabled ? 1 : 0.5)
                .offset(y: configuration.isPressed ? 2 : 0)
                .contentShape(Rectangle())
                .onChange(of: configuration.isPressed) { _, down in if down { AudioManager.shared.playSfx("ui-tap") } }
        }
    }
}

struct Heading: View {
    let text: String
    var size: CGFloat = 29
    var body: some View {
        Text(text)
            .font(BBFont.font(.display, size, relativeTo: .title))
            .foregroundStyle(Palette.butter)
            .shadow(color: Palette.ink, radius: 0, x: 2, y: 2)
            .multilineTextAlignment(.center)
            .minimumScaleFactor(0.7)
            .accessibilityAddTraits(.isHeader)
    }
}

/// The brass frame of the title screen around the whole screen: clear of the notch on both sides alike, black beyond it.
struct ScreenFrame: View {
    let size: CGSize                 // the whole screen
    let side: CGFloat                // the larger of the two side insets
    var body: some View {
        let scale = 280 / (max(1, size.height) * 0.2)
        ZStack(alignment: .top) {
            HStack(spacing: 0) {
                Palette.film.frame(width: side)
                Spacer(minLength: 0)
                Palette.film.frame(width: side)
            }
            if let image = UIArt.image("ui_frame", scale: scale) {
                Image(uiImage: image)
                    .resizable(capInsets: EdgeInsets(top: 280 / scale, leading: 208 / scale, bottom: 280 / scale, trailing: 208 / scale), resizingMode: .stretch)
                    .padding(.horizontal, side)
            }
            ArtIcon(name: "ui_ornament", height: size.height * 0.095).padding(.top, size.height * 0.012)
        }
        .frame(width: size.width, height: size.height)
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }
}

/// The size of the whole screen and its insets, from inside the safe area.
extension GeometryProxy {
    var screen: CGSize {
        CGSize(width: size.width + safeAreaInsets.leading + safeAreaInsets.trailing, height: size.height + safeAreaInsets.top + safeAreaInsets.bottom)
    }
    var side: CGFloat { max(safeAreaInsets.leading, safeAreaInsets.trailing) }
}

/// Centred while it fits, scrolling when it does not.
struct FittingScroll<Content: View>: View {
    var opensAt = UnitPoint.top
    @ViewBuilder var content: Content
    var body: some View {
        GeometryReader { geo in
            ScrollView { content.frame(maxWidth: .infinity, minHeight: geo.size.height) }
                .scrollBounceBehavior(.basedOnSize)
                .defaultScrollAnchor(opensAt)
        }
    }
}

/// A framed screen: heading, scrolling content, and actions that stay put under it.
struct MenuScreen<Content: View, Footer: View>: View {
    let title: String
    var maxWidth: CGFloat = 860
    var dim = 0.62
    var opensAt = UnitPoint.top      // where a long page starts
    @ViewBuilder var content: Content
    @ViewBuilder var footer: Footer

    var body: some View {
        GeometryReader { geo in
            let screen = geo.screen
            ZStack {
                VStack(spacing: 6) {
                    Heading(text: title)
                    FittingScroll(opensAt: opensAt) { content.frame(maxWidth: maxWidth) }
                    ViewThatFits(in: .horizontal) {
                        HStack(spacing: 14) { footer }
                        VStack(spacing: 6) { footer }
                    }
                }
                .padding(.top, max(4, screen.height * 0.112 - geo.safeAreaInsets.top))
                .padding(.bottom, max(4, screen.height * 0.095 - geo.safeAreaInsets.bottom))
                .padding(.horizontal, screen.height * 0.1)
            }
            .frame(width: geo.size.width, height: geo.size.height)
            .background {
                ZStack {
                    Palette.night
                    if let image = UIArt.image("bg_window") {
                        Image(uiImage: image).resizable().scaledToFill().frame(width: screen.width, height: screen.height).clipped()
                    }
                    Palette.night.opacity(dim)
                    ScreenFrame(size: screen, side: geo.side)
                }
                .accessibilityHidden(true)
                .ignoresSafeArea()
            }
        }
        .foregroundStyle(Palette.butter)
        .font(BBFont.font(.body, 17))
    }
}
