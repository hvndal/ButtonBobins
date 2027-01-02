import SpriteKit

/// Renders a GameState and feeds it touch input. Placeholder art (M3): flat coloured
/// inked shapes; one texture atlas per level lands with the art pass.
@MainActor
final class GameScene: SKScene {
    private var state: GameState
    private var world = SKNode()
    private var nodes: [UUID: SKShapeNode] = [:]
    private var hudCogs, hudRibbons, hudBells: SKLabelNode
    private var buttons: [SKShapeNode] = []
    private var held: Set<String> = []
    private let onDone: () -> Void
    private let drainEvents: () -> [String]
    private var lastUpdate = 0.0
    private var doneFired = false
    private var bossMusicStarted = false

    init(state: GameState, drainEvents: @escaping () -> [String], onDone: @escaping () -> Void) {
        self.state = state
        self.drainEvents = drainEvents
        self.onDone = onDone
        self.hudCogs = SKLabelNode(fontNamed: "AvenirNext-Bold")
        self.hudRibbons = SKLabelNode(fontNamed: "AvenirNext-Bold")
        self.hudBells = SKLabelNode(fontNamed: "AvenirNext-Bold")
        super.init(size: CGSize(width: 1194, height: 834))
        scaleMode = .resizeFill
        backgroundColor = SKColor(red: 0.10, green: 0.09, blue: 0.13, alpha: 1)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) is not supported") }

    override func didMove(to view: SKView) {
        addChild(world)
        AudioManager.shared.playMusic(state.meta.music, in: self)
        for (label, dy) in [(hudCogs, 0.0), (hudRibbons, -34.0), (hudBells, -68.0)] {
            label.fontSize = 26
            label.fontColor = SKColor(red: 1, green: 0.95, blue: 0.8, alpha: 1)
            label.horizontalAlignmentMode = .left
            label.position = CGPoint(x: 24, y: size.height - 40 + dy)
            addChild(label)
        }
        makeButtons()
    }

    private func makeButtons() {
        let defs: [(String, String, CGFloat, CGFloat)] = [("left", "◀", 110, 110), ("right", "▶", 230, 110), ("jump", "JUMP", size.width - 150, 110),
                    ("throw", "THROW", size.width - 290, 210), ("special", "★", size.width - 290, 110)]
        for (name, text, x, y) in defs {
            let b = SKShapeNode(rectOf: CGSize(width: name == "throw" ? 110 : 90, height: 90), cornerRadius: 18)
            b.name = name
            b.fillColor = SKColor(red: 1, green: 0.95, blue: 0.8, alpha: 0.35)
            b.strokeColor = SKColor(red: 0.11, green: 0.10, blue: 0.17, alpha: 1)
            b.lineWidth = 4
            b.position = CGPoint(x: x, y: y)
            let l = SKLabelNode(fontNamed: "AvenirNext-Bold")
            l.text = text; l.fontSize = 22; l.fontColor = .white
            l.verticalAlignmentMode = .center; l.horizontalAlignmentMode = .center
            b.addChild(l)
            addChild(b)
            buttons.append(b)
        }
    }

    // MARK: - touch

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches { press(t) }
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches { press(t) }
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches {
            if let n = node(at: t), let name = n.name { held.remove(name) }
        }
    }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
        held.removeAll()
    }

    private func press(_ t: UITouch) {
        guard let n = node(at: t), let name = n.name else { return }
        held.insert(name)
    }

    private func node(at t: UITouch) -> SKNode? {
        let p = t.location(in: self)
        return buttons.first { $0.frame.contains(p) }
    }

    // MARK: - frame

    override func update(_ now: TimeInterval) {
        let dt = lastUpdate == 0 ? 1 / 60 : min(0.1, now - lastUpdate)
        lastUpdate = now
        var inp = GameState.Input()
        if held.contains("left") { inp.left = true }
        if held.contains("right") { inp.right = true }
        if held.contains("jump") { inp.jump = true }
        if held.contains("throw") { inp.throwHeld = true }
        if held.contains("special") { inp.special = true }
        state.input = inp
        state.update(dt)
        for e in drainEvents() {
            let sfx = ["shot": "flick-shot", "kill": "enemy-pop", "hit": "rider-hit", "cog": "cog-pickup"][e]
            if let sfx { AudioManager.shared.playSfx(sfx, in: self) }
        }
        if state.bossAwake, !bossMusicStarted, let cue = state.meta.bossMusic {
            bossMusicStarted = true
            AudioManager.shared.playMusic(cue, in: self)
        }
        if state.done, !doneFired {
            doneFired = true
            onDone()
        }
        render()
    }

    private func render() {
        let sc = size.height / T.viewHeightKL
        let camX = state.cameraX
        let groundY = size.height * T.groundFromBottomFrac
        world.removeAllChildren()
        nodes.removeAll()

        func place(_ e: Entity, color: SKColor, h: Double? = nil) -> SKShapeNode {
            let w = e.w * sc, hh = (h ?? e.h) * sc
            let n = SKShapeNode(rectOf: CGSize(width: w, height: hh))
            n.fillColor = color
            n.strokeColor = SKColor(red: 0.11, green: 0.10, blue: 0.17, alpha: 1)
            n.lineWidth = 3
            n.position = CGPoint(x: (e.cx - camX) * sc + size.width / 2, y: groundY + e.y0 * sc)
            world.addChild(n)
            nodes[e.id] = n
            return n
        }

        for e in state.entities {
            if e.hidden { continue }
            switch e.kind {
            case .floor: place(e, color: SKColor(red: 0.36, green: 0.24, blue: 0.16, alpha: 1))
            case .ledge, .pad: place(e, color: SKColor(red: 0.85, green: 0.65, blue: 0.35, alpha: 1))
            case .wall, .bossWall: place(e, color: SKColor(red: 0.5, green: 0.35, blue: 0.5, alpha: 1))
            case .hazard: place(e, color: SKColor(red: 0.88, green: 0.40, blue: 0.31, alpha: 1))
            case .cog: place(e, color: SKColor(red: 0.95, green: 0.72, blue: 0.30, alpha: 1))
            case .ribbon: place(e, color: SKColor(red: 0.88, green: 0.40, blue: 0.31, alpha: 1))
            case .nightLight: place(e, color: SKColor(red: 1, green: 0.85, blue: 0.4, alpha: 1), h: 1.3)
            case .gunPickup: place(e, color: SKColor(red: 0.55, green: 0.35, blue: 0.2, alpha: 1), h: 1.6)
            case .bunny: place(e, color: SKColor(red: 0.75, green: 0.72, blue: 0.78, alpha: 1))
            case .heavy: place(e, color: SKColor(red: 0.62, green: 0.55, blue: 0.78, alpha: 1))
            case .moth: place(e, color: SKColor(red: 0.85, green: 0.80, blue: 0.60, alpha: 1))
            case .boss:
                let n = place(e, color: SKColor(red: 0.45, green: 0.38, blue: 0.30, alpha: 1), h: 3.2)
                n.lineWidth = 6
            case .trigger, .decor: break
            }
        }

        // The pair: Button (ginger) with Bobbin (cream) riding.
        let px = (state.player.x - camX) * sc + size.width / 2
        let py = groundY + state.player.y * sc
        let button = SKShapeNode(circleOfRadius: T.pairHeightKL * 0.5 * sc)
        button.fillColor = SKColor(red: 0.91, green: 0.47, blue: 0.18, alpha: 1)
        button.strokeColor = SKColor(red: 0.11, green: 0.10, blue: 0.17, alpha: 1)
        button.lineWidth = 4
        button.position = CGPoint(x: px, y: py + T.pairHeightKL * 0.4 * sc)
        world.addChild(button)
        let bobbin = SKShapeNode(circleOfRadius: T.pairHeightKL * 0.28 * sc)
        bobbin.fillColor = SKColor(red: 1, green: 0.94, blue: 0.84, alpha: 1)
        bobbin.strokeColor = button.strokeColor
        bobbin.lineWidth = 3
        bobbin.position = CGPoint(x: px - 0.3 * sc, y: py + T.pairHeightKL * 0.75 * sc)
        world.addChild(bobbin)

        // Shots.
        for s in state.shots {
            let n = SKShapeNode(circleOfRadius: 6)
            n.fillColor = .white
            n.position = CGPoint(x: (s.x - camX) * sc + size.width / 2, y: groundY + s.y * sc)
            world.addChild(n)
        }

        // The Hush: a grey bank from the left.
        let hush = SKShapeNode(rectOf: CGSize(width: max(0, (state.player.x - state.hushX)) * sc, height: size.height))
        hush.fillColor = SKColor(red: 0.5, green: 0.52, blue: 0.58, alpha: 0.85)
        hush.strokeColor = .clear
        hush.position = CGPoint(x: (state.hushX - camX) * sc + size.width / 2, y: size.height / 2)
        hush.zPosition = -10
        world.addChild(hush)

        hudCogs.text = "\u{2699} \(state.cogs)"
        hudRibbons.text = "🎀 \(state.ribbons.count)/3"
        hudBells.text = "🔔 \(state.player.bells)"

        // Card overlay.
        if let card = state.card {
            let panel = SKShapeNode(rectOf: CGSize(width: size.width * 0.7, height: 220), cornerRadius: 24)
            panel.fillColor = SKColor(red: 0.11, green: 0.10, blue: 0.17, alpha: 0.92)
            panel.strokeColor = SKColor(red: 0.95, green: 0.72, blue: 0.30, alpha: 1)
            panel.lineWidth = 5
            panel.position = CGPoint(x: size.width / 2, y: size.height / 2)
            panel.zPosition = 100
            addChild(panel)
            let l = SKLabelNode(fontNamed: "AvenirNext-Bold")
            l.fontSize = 44; l.fontColor = SKColor(red: 1, green: 0.95, blue: 0.8, alpha: 1)
            l.verticalAlignmentMode = .center; l.horizontalAlignmentMode = .center
            l.position = CGPoint(x: size.width / 2, y: size.height / 2)
            l.zPosition = 101
            switch card {
            case .story(let key): l.text = String(localized: String.LocalizationValue(stringLiteral: key))
            case .title: l.text = String(localized: String.LocalizationValue(stringLiteral: state.meta.titleKey))
            case .freed: l.text = String(localized: "card.freed")
            case .clear: l.text = String(localized: "results.next")
            case .actEnd: l.text = String(localized: "act.\(state.meta.act)")
            }
            addChild(l)
        }
    }
}
