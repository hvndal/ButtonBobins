import CoreText
import SwiftUI
import UIKit

/// The two typefaces of the game, chosen by language (docs: design system, "Type"). Display is for titles and cards, body
/// for everything else. The files are in Resources/Shared/fonts, built by tools/ui_art/fonts.py, and all under the SIL Open
/// Font License 1.1 (the licence texts are beside them and on the Credits screen). A character they lack falls back to the
/// system font.
enum BBFont {
    enum Face { case display, body }

    static let language = Bundle.main.preferredLocalizations.first ?? "en"
    static let folder = Bundle.main.resourceURL?.appendingPathComponent("Shared/fonts")

    /// PostScript names; the files have the same names and are registered the first time a font is asked for.
    private static let names: (display: String, body: String) = {
        let pick: (display: String, body: String)
        switch String(language.prefix(2)) {
        case "ja": pick = ("KaiseiDecol-Bold", "ZenMaruGothic-Bold")
        case "ko": pick = ("BBDisplayKR-ExtraBold", "GowunDodum-Regular")
        default: pick = ("BBDisplay-Black", "BBBody-SemiBold")
        }
        for name in [pick.display, pick.body] {
            if let url = folder?.appendingPathComponent(name + ".ttf") { CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil) }
        }
        return pick
    }()

    /// Japanese and Korean letters fill their square, so they are set a little smaller.
    private static let trim: CGFloat = ["ja", "ko"].contains(String(language.prefix(2))) ? 0.92 : 1

    /// The face of every button. Japanese and Korean keep to one weight: their two faces differ too much side by side.
    static let button: Face = trim < 1 ? .display : .body

    static func name(_ face: Face) -> String { face == .display ? names.display : names.body }

    /// Menus are set larger on an iPad.
    @MainActor private static let menuScale: CGFloat = UIDevice.current.userInterfaceIdiom == .pad ? 1.22 : 1

    /// For SwiftUI: follows the system text size.
    @MainActor static func font(_ face: Face, _ size: CGFloat, relativeTo style: Font.TextStyle = .body) -> Font {
        .custom(name(face), size: size * trim * menuScale, relativeTo: style)
    }

    /// For SpriteKit, which does not follow the system text size by itself: see textScale.
    static func uiFont(_ face: Face, _ size: CGFloat) -> UIFont {
        UIFont(name: name(face), size: size * trim) ?? .systemFont(ofSize: size * trim, weight: .bold)
    }

    /// The system text size as a factor for captions, hints and cards in the game, held where the plates still fit.
    @MainActor static var textScale: CGFloat { min(1.35, max(1, UIFontMetrics.default.scaledValue(for: 100) / 100)) }

    /// The licence texts, as (file name, text).
    static func licences() -> [(name: String, text: String)] {
        guard let folder, let files = try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil) else { return [] }
        return files.filter { $0.pathExtension == "txt" }.sorted { $0.lastPathComponent < $1.lastPathComponent }
            .compactMap { url in (try? String(contentsOf: url, encoding: .utf8)).map { (url.deletingPathExtension().lastPathComponent, $0) } }
    }
}
