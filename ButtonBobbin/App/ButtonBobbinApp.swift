import SwiftUI

@main
struct ButtonBobbinApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .persistentSystemOverlays(.hidden)
                .statusBarHidden()
        }
    }
}
