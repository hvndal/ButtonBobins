import SpriteKit
import SwiftUI

/// Hosts the SpriteKit scene. Menus will move to SwiftUI overlays in M9.
struct GameView: View {
    var body: some View {
        SpriteView(scene: TitleScene(size: CGSize(width: 1194, height: 834)), options: [.ignoresSiblingOrder])
    }
}
