import SpriteKit

/// M1 placeholder: shows the localized app name. Replaced by the real title screen in M9.
@MainActor
final class TitleScene: SKScene {
    override init(size: CGSize) {
        super.init(size: size)
        scaleMode = .resizeFill
        backgroundColor = SKColor(red: 0.08, green: 0.07, blue: 0.10, alpha: 1)
    }

    @available(*, unavailable)
    required init?(coder aDecoder: NSCoder) {
        fatalError("init(coder:) is not supported")
    }

    override func didMove(to view: SKView) {
        let label = SKLabelNode(fontNamed: "AvenirNext-Bold")
        label.text = String(localized: "app.name")
        label.fontSize = 56
        label.fontColor = .white
        label.verticalAlignmentMode = .center
        label.horizontalAlignmentMode = .center
        label.position = CGPoint(x: size.width / 2, y: size.height / 2)
        addChild(label)
    }
}
