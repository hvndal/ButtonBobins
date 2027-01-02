import SpriteKit
import UIKit

/// Draws one Game and feeds it input: this file is the frame loop, the other files of Scene/ the layers, Painters/ what
/// each kind of thing looks like. Nodes are persistent and keyed by name: each frame places what exists and hides the
/// rest. World nodes are in KL (y up), scaled so the view is physics.viewHeightKL tall.
///
/// The film filter is this scene's shader, so everything in this scene is filmed: the world, the Hush, the painted
/// opening. The HUD, captions, cards and touch controls are in `overlay`, a clear scene that GameView lays on top.
@MainActor
final class GameScene: SKScene {
    let game: Game
    var settings: SaveModel.Settings  // replaced by apply(_:) after the pause screen
    let hudState = HudState()
    let debug: DebugLaunch
    let assets = Assets.shared
    let controls: Controls
    let painter: LevelPainter
    let onClear: () -> Void
    let onPause: () -> Void
    var halted = false { didSet { if halted { controls.releaseAll() }; last = 0 } }

    let camera2 = SKNode()            // shake and the scale moment's zoom
    let back = SKNode()               // the wall, in points
    let world = SKNode()              // KL
    let front = SKNode()              // the Hush, the pickup flash, the painted opening, in points
    let overlay = OverlayScene(size: CGSize(width: 844, height: 390))
    let hud = SKNode()                // HUD, captions and cards, in points, in the overlay
    var pool: [String: SKSpriteNode] = [:]
    var labels: [String: SKLabelNode] = [:]
    var used: Set<String> = []

    var sc: CGFloat = 1
    var safe = UIEdgeInsets.zero
    var acc = 0.0
    var last = 0.0
    var clearSent = false
    var caption = "", captionUntil = 0, warningUntil = 0
    var hint = "", hintUntil = 0
    var landF = -999, airWas = false, moveF = -999, throwF = -999, hurtF = -999
    var film: FilmLook?
    var runPose = "rider_run_1"
    var lastCarry = -1
    var marks: [String: Int] = [:]        // the frame a picture-only moment began, by name
    var spots: [String: CGPoint] = [:]    // where it is, or how far off, KL
    var replay: [StepInput] = []
    var replayIndex = 0
    var warpLeft = 0
    var framesShown = 0
    let haptic = UIImpactFeedbackGenerator(style: .medium)
    let t: JSONValue

    init(game: Game, settings: SaveModel.Settings, debug: DebugLaunch, onClear: @escaping () -> Void, onPause: @escaping () -> Void) {
        self.game = game
        self.settings = settings
        self.debug = debug
        self.onClear = onClear
        self.onPause = onPause
        t = game.k.raw
        #if DEBUG
        painter = debug.gym == nil ? LevelPainter.of(game.level.id) : GymPainter.painter
        #else
        painter = LevelPainter.of(game.level.id)
        #endif
        controls = Controls(tuning: game.k.raw)
        controls.upJumps = !game.head.own
        super.init(size: CGSize(width: 844, height: 390))
        scaleMode = .resizeFill
        backgroundColor = Ink.rgb(0xd79c98)
        addChild(camera2)
        back.zPosition = -1
        addChild(back)
        camera2.addChild(world)
        addChild(front)
        overlay.addChild(hud)
        controls.node.zPosition = 300
        overlay.addChild(controls.node)
        controls.onPause = onPause
        if let from = debug.replayFrom {
            replay = DebugLaunch.route(level: game.level.id)
            warpLeft = replay.isEmpty ? 0 : from
        }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) is not supported") }

    override func didMove(to view: SKView) {
        view.isMultipleTouchEnabled = true
        view.ignoresSiblingOrder = true
        relayout()
    }

    override func didChangeSize(_ oldSize: CGSize) { relayout() }

    func relayout() {
        guard size.width > 0, size.height > 0 else { return }
        safe = view?.window?.safeAreaInsets ?? .zero
        sc = size.height / CGFloat(game.k.viewH)
        game.viewW = Double(size.width / sc)
        controls.layout(size: size, safe: safe, leftHanded: settings.leftHanded)
        shareCover()
        layoutFilm()
    }

    /// Tells the camera what the notch and the buttons hide, so that a boss stands clear of them.
    private func shareCover() {
        guard sc > 0 else { return }
        let c = controls.cover
        game.coverLeft = Double(c.left / sc); game.coverRight = Double(c.right / sc)
    }

    // MARK: - debug replay

    /// Fast-forwards the recorded route a slice per frame, so the app stays responsive while it does.
    func warp() {
        var budget = min(warpLeft, 1200)
        warpLeft -= budget
        while budget > 0 && game.screen == .play {
            game.tick { defer { replayIndex += 1 }; return replayIndex < replay.count ? replay[replayIndex] : StepInput() }
            budget -= 1
            // Only the latest music change still matters: every other sound is in the past.
            game.events.removeAll { if case .music = $0 { return false }; return true }
        }
    }

    // MARK: - touches

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        for touch in touches {
            let p = touch.location(in: self)
            if let card = game.card {
                if card.kind == .title { controls.pending |= titleCardTap(p) }
                else if card.kind == .opening { game.skipCard() }
                else { controls.pending |= Buttons.jump }
                continue
            }
            controls.began(touch, at: p)
        }
    }

    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        for touch in touches { controls.moved(touch, at: touch.location(in: self)) }
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        for touch in touches { controls.ended(touch) }
    }

    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
        for touch in touches { controls.ended(touch) }
    }

    // MARK: - frame

    override func update(_ now: TimeInterval) {
        let dt = last == 0 ? 0 : min(t.d("physics.maxFrameS"), now - last)
        last = now
        watchFilm(dt)
        if warpLeft > 0 {
            warp()
            if let gap = debug.hush, warpLeft == 0 { game.hushX = game.p.x - gap }
        } else {
            if !halted && !(debug.stay && debug.replayFrom != nil) { advance(dt) }
            framesShown += 1
            if framesShown == 20 { DebugLaunch.markReady() }
        }
        drainEvents()
        shareCover()
        if !halted { AudioManager.shared.resumeAfterJingle() }
        render()
        if game.screen == .clear && !clearSent {
            clearSent = true
            onClear()
        }
    }

    func advance(_ dt: Double) {
        acc += dt
        while acc >= game.k.dt {
            acc -= game.k.dt
            if game.frame >= debug.holdStop { continue }
            if !replay.isEmpty {
                game.tick { defer { replayIndex += 1 }; return replayIndex < replay.count ? replay[replayIndex] : StepInput() }
            } else {
                let input = debug.hold.map { game.frame < debug.holdAfter ? StepInput() : $0 } ?? controls.read()
                game.touchSource = controls.usingTouch
                game.tick({
                    controls.pending = 0
                    return input
                }, held: { input.mask })
            }
        }
    }

    func drainEvents() {
        for event in game.events {
            switch event {
            case .sfx(let name):
                AudioManager.shared.playSfx(name)
                // A warning keeps its place for its whole time: a step or a shot may not push it out.
                let warns = Captions.warns(name)
                if settings.captions, let key = Captions.key(name), warns || game.frame >= warningUntil {
                    caption = key; captionUntil = game.frame + Int(t.d("ui.captionS") * game.k.fps)
                    if warns { warningUntil = captionUntil }
                }
                if name == "throw" { throwF = game.frame }
            case .music(let name, let loop): AudioManager.shared.playMusic(name, loop: loop)
            case .burst(let x, let y, let h, let pepper, let big): burst(x, y + h / 2, pepper: pepper, big: big)
            case .cog(let x, let y): ring(x, y)
            case .impact(let kind, let x, let y, let on, let kill): impact(kind, x, y, on: on, kill: kill)
            case .gunLevel:
                marks["gunLevel"] = game.frame
                if settings.haptics { haptic.impactOccurred() }
            case .hit:
                hurtF = game.frame
                if settings.haptics { haptic.impactOccurred() }
            case .hint(_, let key):
                hint = hintKey(key)
                hintUntil = game.frame + game.k.hintFrames
            case .checkpoint: if settings.haptics { haptic.impactOccurred(intensity: 0.6) }
            case .breakaway(let x, let y):
                burst(x, y, pepper: false, big: true)
                if settings.haptics { haptic.impactOccurred() }
            case .cleared: break
            }
        }
        game.events.removeAll()
    }

    /// Hints that name keys ("tutorial.keys_...") have a twin for touch, "tutorial.touch_...". With a controller they stay away.
    /// Any other hint names no button and is the same for all.
    private func hintKey(_ key: String) -> String {
        let keys = "tutorial.keys_"
        guard key.hasPrefix(keys) else { return key }
        if !controls.usingTouch { return "" }
        let what = key.dropFirst(keys.count)
        return "tutorial.touch_" + (what == "flick" ? "throw" : what)
    }

    // MARK: - render

    func render() {
        guard sc > 0, size.width > 0 else { return }
        used = []
        let g = game
        let w = size.width, h = size.height
        // camera, zoom and shake
        var shake = CGPoint.zero
        let age = g.frame - g.shakeF
        if !settings.reduceShake && age >= 0 && age < g.k.shakeFrames {
            let amp = CGFloat(g.shakeAmp * (1 - Double(age) / Double(g.k.shakeFrames))) * h / 1080
            shake = CGPoint(x: amp * CGFloat(sin(Double(age) * 2.3)), y: amp * CGFloat(cos(Double(age) * 1.7)))
        }
        let z = CGFloat(g.zoom), pivot = CGPoint(x: w / 2, y: h * CGFloat(g.k.groundFrac))
        camera2.setScale(z)
        camera2.position = CGPoint(x: pivot.x * (1 - z) + shake.x, y: pivot.y * (1 - z) + shake.y)
        back.position = shake
        world.setScale(sc)
        world.position = CGPoint(x: -CGFloat(g.camX) * sc, y: -CGFloat(g.camBottom) * sc)

        let viewL = g.camX - g.viewW * 0.5 * (1 / g.zoom - 1), viewR = g.camX + g.viewW * 0.5 * (1 + 1 / g.zoom)
        painter.backdrop(self, viewL, viewR)
        for (i, e) in g.ents.enumerated() { drawEntity(i, e, viewL, viewR) }
        drawShadows(viewL, viewR)
        drawPlayer()          // first: the shots leave from the muzzle it finds
        drawShots()
        drawHush()
        drawFlash()
        drawHud()
        drawCard()

        for (key, node) in pool where !used.contains(key) { node.isHidden = true }
        for (key, node) in labels where !used.contains("L" + key) { node.isHidden = true }

        stepFilm()
    }
    /// Culls, adds the hazard outline, and hands the entity to its kind's painter. Painters are in the level's list.
    func drawEntity(_ i: Int, _ e: Entity, _ viewL: Double, _ viewR: Double) {
        let paint = painter.kinds[e.k]
        if e.hidden || (paint?.everywhere != true && (e.x1 < viewL - 3 || e.x0 > viewR + 3)) { return }
        let d = Drawn(i: i, key: "e\(i)", e: e, viewL: viewL, viewR: viewR)
        // Hazard Outlines: a dark halo behind whatever hurts.
        if settings.outlines && e.def.hazard && !e.dead && e.state != .idle && e.state != .wait {
            place(d.key + ".o", assets.disc("halo", fill: Ink.color.withAlphaComponent(0.45)), world,
                  x: d.cx, y: (e.y0 + e.y1) / 2, w: (e.x1 - e.x0) * 1.35, h: (e.y1 - e.y0) * 1.35, z: 8)
        }
        paint?.draw(self, d)
    }
}
