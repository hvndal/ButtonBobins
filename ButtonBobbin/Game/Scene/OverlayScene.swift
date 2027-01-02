import SpriteKit

/// The clear scene over the filmed one: HUD, captions, cards and touch controls. GameScene fills and moves it, and gets
/// every touch itself (GameView turns hit testing off here; both scenes are the size of the screen).
final class OverlayScene: SKScene {
    override init(size: CGSize) {
        super.init(size: size)
        scaleMode = .resizeFill
        backgroundColor = .clear
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) is not supported") }

    override func didMove(to view: SKView) { view.ignoresSiblingOrder = true }
}
