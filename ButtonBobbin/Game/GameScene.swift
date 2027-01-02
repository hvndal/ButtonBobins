import SpriteKit
import UIKit

/// Draws one Game and feeds it input. Nodes are persistent and keyed by name: each frame places what exists and hides
/// the rest. World nodes are in KL (y up), scaled so the view is physics.viewHeightKL tall.
@MainActor
final class GameScene: SKScene {
    let game: Game
    private let settings: SaveModel.Settings
    private let debug: DebugLaunch
    private let assets = Assets.shared
    private let controls: Controls
    private let onClear: () -> Void
    private let onPause: () -> Void
    var halted = false { didSet { if halted { controls.releaseAll() }; last = 0 } }

    private let camera2 = SKNode()            // shake and the scale moment's zoom
    private let back = SKNode()               // the wall, in points
    private let world = SKNode()              // KL
    private let front = SKNode()              // the Hush, HUD, cards, in points
    private var pool: [String: SKSpriteNode] = [:]
    private var labels: [String: SKLabelNode] = [:]
    private var used: Set<String> = []

    private var sc: CGFloat = 1
    private var safe = UIEdgeInsets.zero
    private var acc = 0.0
    private var last = 0.0
    private var clearSent = false
    private var caption = "", captionUntil = 0
    private var hint = "", hintUntil = 0
    private var landF = -999, airWas = false, moveF = -999, throwF = -999, hurtF = -999
    private var runPose = "rider_run_1"
    private var lastCarry = -1
    private var replay: [StepInput] = []
    private var replayIndex = 0
    private var warpLeft = 0
    private var framesShown = 0
    private let haptic = UIImpactFeedbackGenerator(style: .medium)
    private let t: JSONValue

    init(game: Game, settings: SaveModel.Settings, debug: DebugLaunch, onClear: @escaping () -> Void, onPause: @escaping () -> Void) {
        self.game = game
        self.settings = settings
        self.debug = debug
        self.onClear = onClear
        self.onPause = onPause
        t = game.k.raw
        controls = Controls(tuning: game.k.raw)
        super.init(size: CGSize(width: 844, height: 390))
        scaleMode = .resizeFill
        backgroundColor = Ink.rgb(0xd79c98)
        addChild(camera2)
        camera2.addChild(back)
        camera2.addChild(world)
        addChild(front)
        controls.node.zPosition = 300
        addChild(controls.node)
        controls.onPause = onPause
        if let from = debug.replayFrom {
            replay = DebugLaunch.route()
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

    private func relayout() {
        guard size.width > 0, size.height > 0 else { return }
        safe = view?.window?.safeAreaInsets ?? .zero
        sc = size.height / CGFloat(game.k.viewH)
        game.viewW = Double(size.width / sc)
        controls.layout(size: size, safe: safe, leftHanded: settings.leftHanded)
        if settings.film != .off {
            shader = Film.shader(size: size)
            let level = "film.\(settings.film.rawValue).grade"
            shader?.uniformNamed("u_strength")?.floatValue = Float(t.d(level))
            shouldEnableEffects = true
        }
    }

    // MARK: - debug replay

    /// Fast-forwards the recorded route a slice per frame, so the app stays responsive while it does.
    private func warp() {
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
                if card.kind == .title && card.options.count > 1 && abs(p.y - size.height * 0.28) < 30 {
                    controls.pending |= p.x < size.width / 2 ? Buttons.left : Buttons.right
                } else if card.kind == .opening { game.skipCard() }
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
        if warpLeft > 0 {
            warp()
        } else {
            if !halted && !(debug.stay && debug.replayFrom != nil) { advance(dt) }
            framesShown += 1
            if framesShown == 20 { DebugLaunch.markReady() }
        }
        drainEvents()
        render()
        if game.screen == .clear && !clearSent {
            clearSent = true
            onClear()
        }
    }

    private func advance(_ dt: Double) {
        acc += dt
        while acc >= game.k.dt {
            acc -= game.k.dt
            if !replay.isEmpty {
                game.tick { defer { replayIndex += 1 }; return replayIndex < replay.count ? replay[replayIndex] : StepInput() }
            } else {
                let input = controls.read()
                game.touchSource = controls.usingTouch
                game.tick({
                    controls.pending = 0
                    return input
                }, held: { input.mask })
            }
        }
    }

    private func drainEvents() {
        for event in game.events {
            switch event {
            case .sfx(let name):
                AudioManager.shared.playSfx(name)
                if settings.captions, let key = Captions.key(name) { caption = key; captionUntil = game.frame + Int(t.d("ui.captionS") * game.k.fps) }
                if name == "throw" { throwF = game.frame }
            case .music(let name, let loop): AudioManager.shared.playMusic(name, loop: loop)
            case .burst(let x, let y, let h, let pepper, let big): burst(x, y + h / 2, pepper: pepper, big: big)
            case .cog(let x, let y): ring(x, y)
            case .hit:
                hurtF = game.frame
                if settings.haptics { haptic.impactOccurred() }
            case .hint(_, let key):
                let touch = ["tutorial.keys_flick": "tutorial.touch_throw", "tutorial.keys_cube": "tutorial.touch_cube",
                             "tutorial.keys_pounce": "tutorial.touch_pounce"]
                hint = controls.usingTouch ? (touch[key] ?? key) : "tutorial.controller"
                if !controls.usingTouch { hint = "" }
                hintUntil = game.frame + game.k.hintFrames
            case .checkpoint: if settings.haptics { haptic.impactOccurred(intensity: 0.6) }
            case .cleared: break
            }
        }
        game.events.removeAll()
    }

    // MARK: - node pool

    @discardableResult
    private func sprite(_ key: String, _ parent: SKNode, z: CGFloat) -> SKSpriteNode {
        used.insert(key)
        if let n = pool[key] { n.isHidden = false; return n }
        let n = SKSpriteNode()
        n.zPosition = z
        parent.addChild(n)
        pool[key] = n
        return n
    }

    /// Places a texture over the box (centre x, centre y, width, height) in the parent's units.
    @discardableResult
    private func place(_ key: String, _ texture: SKTexture, _ parent: SKNode, x: Double, y: Double, w: Double, h: Double,
                       z: CGFloat, alpha: CGFloat = 1, flip: Bool = false, rotation: Double = 0) -> SKSpriteNode {
        let n = sprite(key, parent, z: z)
        if n.texture !== texture { n.texture = texture }
        n.xScale = 1; n.yScale = 1        // size is read through the scale
        n.size = CGSize(width: w, height: h)
        n.position = CGPoint(x: x, y: y)
        n.alpha = alpha
        n.xScale = flip ? -1 : 1
        n.zRotation = CGFloat(rotation)
        return n
    }

    private func fill(_ key: String, _ color: UIColor, _ parent: SKNode, x0: Double, y0: Double, x1: Double, y1: Double, z: CGFloat, alpha: CGFloat = 1) {
        let n = sprite(key, parent, z: z)
        n.texture = nil
        n.color = color
        n.size = CGSize(width: max(0, x1 - x0), height: max(0, y1 - y0))
        n.position = CGPoint(x: (x0 + x1) / 2, y: (y0 + y1) / 2)
        n.alpha = alpha
    }

    /// A picture exported from the browser's painters, moved by (dx, dy).
    @discardableResult
    private func baked(_ key: String, _ name: String, dx: Double = 0, dy: Double = 0, z: CGFloat, alpha: CGFloat = 1,
                       flip: Bool = false, yScale: Double = 1) -> SKSpriteNode {
        let a = assets.art(name)
        let w = a.x1 - a.x0, h = (a.y1 - a.y0) * yScale
        return place(key, a.texture, world, x: dx + (flip ? -1 : 1) * (a.x0 + a.x1) / 2, y: dy + (a.y0 * yScale) + h / 2,
                     w: w, h: h, z: z, alpha: alpha, flip: flip)
    }

    /// A kitten frame on its anchor (cx, feet), or any other sprite fitted to height `height`.
    private func figure(_ key: String, _ name: String, cx: Double, feet: Double, height: Double, z: CGFloat, flip: Bool = false,
                       alpha: CGFloat = 1, rotation: Double = 0) {
        let a = assets.art(name)
        guard a.h > 0 else { return }
        if a.ref > 0 {
            let s = game.k.bodyH / a.ref
            var x = cx + (a.w / 2 - a.ax) * s
            if flip { x = 2 * cx - x }
            place(key, a.texture, world, x: x, y: feet + (a.ay + a.h / 2) * s, w: a.w * s, h: a.h * s, z: z, alpha: alpha, flip: flip, rotation: rotation)
        } else {
            place(key, a.texture, world, x: cx, y: feet + height / 2, w: a.w * height / a.h, h: height, z: z, alpha: alpha, flip: flip, rotation: rotation)
        }
    }

    private func label(_ key: String, _ text: String, _ parent: SKNode, x: CGFloat, y: CGFloat, size fontSize: CGFloat, color: UIColor,
                       z: CGFloat, font: String = "AvenirNext-Heavy", maxWidth: CGFloat = 0, align: SKLabelHorizontalAlignmentMode = .center) {
        used.insert("L" + key)
        let n: SKLabelNode
        if let old = labels[key] { n = old } else { n = SKLabelNode(); parent.addChild(n); labels[key] = n }
        n.isHidden = false
        if n.fontName != font { n.fontName = font }
        if n.text != text { n.text = text }
        n.fontSize = fontSize; n.fontColor = color; n.zPosition = z
        n.position = CGPoint(x: x, y: y)
        n.horizontalAlignmentMode = align
        n.verticalAlignmentMode = .center
        n.numberOfLines = maxWidth > 0 ? 0 : 1
        n.preferredMaxLayoutWidth = maxWidth
    }

    // MARK: - render

    private func render() {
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
        world.setScale(sc)
        world.position = CGPoint(x: -CGFloat(g.camX) * sc, y: -CGFloat(g.camBottom) * sc)

        let viewL = g.camX - g.viewW * 0.5 * (1 / g.zoom - 1), viewR = g.camX + g.viewW * 0.5 * (1 + 1 / g.zoom)
        drawBackdrop(viewL, viewR)
        for (i, e) in g.ents.enumerated() { drawEntity(i, e, viewL, viewR) }
        drawShots()
        drawPlayer()
        drawHush()
        drawHud()
        drawCard()

        for (key, node) in pool where !used.contains(key) { node.isHidden = true }
        for (key, node) in labels where !used.contains("L" + key) { node.isHidden = true }

        if let film = shader {
            let fps = t.d("film.grainFps")
            let grain = settings.reduceFlashing ? 0 : Float(floor(last * fps).truncatingRemainder(dividingBy: 97))
            film.uniformNamed("u_frame")?.floatValue = grain
        }
    }

    private func drawBackdrop(_ viewL: Double, _ viewR: Double) {
        // The painted wall moves at half the camera's speed.
        if viewR > t.d("level1.dress.drawerEndX") {
            let first = assets.art("wall_0")
            let tw = (first.x1 - first.x0) * Double(sc)
            if tw > 0 {
                let off = -game.camX * Double(sc) * 0.5
                var i = max(0, Int(floor(-off / tw)))
                while off + Double(i) * tw < Double(size.width) {
                    if assets.has("wall_\(i)") {
                        let a = assets.art("wall_\(i)")
                        place("wall\(i)", a.texture, back, x: off + Double(i) * tw + tw / 2, y: Double(size.height) / 2,
                              w: tw + 1, h: Double(size.height), z: -30)
                    }
                    i += 1
                }
            }
        }
        // The drawer's plum wall carries on above its painted strips when the camera rises.
        let top = (1 - game.k.groundFrac) * game.k.viewH, end = t.d("level1.dress.drawerEndX")
        if viewL < end && game.camBottom + game.k.viewH > top {
            fill("drawerTop", Ink.rgb(0x4a2a4a), world, x0: viewL - 1, y0: top - 0.05, x1: min(end, viewR + 1), y1: game.camBottom + game.k.viewH + 1, z: -29)
        }
        for i in 0..<12 where assets.has("drawer_\(i)") {
            let a = assets.art("drawer_\(i)")
            if a.x1 > viewL && a.x0 < viewR && a.x1 > a.x0 { baked("drawer\(i)", "drawer_\(i)", z: -28) }
        }
    }

    private func drawFloor(_ i: Int, _ e: Entity, _ viewL: Double, _ viewR: Double) {
        let x0 = max(e.x0, viewL - 1), x1 = min(e.x1, viewR + 1)
        if x1 <= x0 { return }
        fill("floor\(i)", Ink.rgb(0x21494f), world, x0: x0, y0: game.camBottom - 1, x1: x1, y1: e.y1, z: 2)
        fill("floorK\(i)", Ink.rgb(0x142c33), world, x0: x0, y0: e.y1 - 1.3, x1: x1, y1: e.y1 - 1.0, z: 2.1)
        let a = assets.art("counter_strip")
        let cut = 5.0, sw = a.w - 10, tw = sw / a.h
        var n = Int(floor(x0 / tw))
        while Double(n) * tw < x1 {
            let lo = max(Double(n) * tw, e.x0), hi = min(Double(n + 1) * tw, e.x1)
            if hi > lo {
                let u0 = (cut + (lo - Double(n) * tw) / tw * sw) / a.w, uw = (hi - lo) / tw * sw / a.w
                let texture = pool["strip\(i).\(n)"]?.texture ?? SKTexture(rect: CGRect(x: u0, y: 0, width: uw, height: 1), in: a.texture)
                place("strip\(i).\(n)", texture, world, x: (lo + hi) / 2, y: e.y1 - 0.5, w: hi - lo + 0.01, h: 1, z: 2.2)
            }
            n += 1
        }
        fill("floorI\(i)", Ink.color, world, x0: x0, y0: e.y1 - 0.02, x1: x1, y1: e.y1 + 0.02, z: 2.3)
    }

    private func bunnyPose(_ e: Entity) -> String {
        if e.state == .nap { return "bunny_nap" }
        if let s = e.startleF, Double(game.frame - s) < t.d("level1.dress.startleS") * game.k.fps { return "bunny_wake" }
        let hop = e.k == .dbunBig ? t.d("level1.lockRoom.heavy.hopS") : t.d("combat.enemy.dustBunny.hopS")
        let u = (e.t / hop).truncatingRemainder(dividingBy: 1), land = t.d("render.art.bunnyLandFrac")
        return (u < land || u > 1 - land) ? "bunny_land" : "bunny_hop"
    }

    private func drawEntity(_ i: Int, _ e: Entity, _ viewL: Double, _ viewR: Double) {
        let g = game
        if e.k == .floor { drawFloor(i, e, viewL, viewR); return }
        if e.hidden || (e.k != .sackFar && (e.x1 < viewL - 3 || e.x0 > viewR + 3)) { return }
        let key = "e\(i)", cx = (e.x0 + e.x1) / 2
        let calm = settings.reduceShake
        // Hazard Outlines: a dark halo behind whatever hurts.
        if settings.outlines && [.dbun, .dbunBig, .moth, .flour, .pour, .rollLid].contains(e.k) && !e.dead && e.state != .idle && e.state != .wait {
            place(key + ".o", assets.disc("halo", fill: Ink.color.withAlphaComponent(0.45)), world,
                  x: cx, y: (e.y0 + e.y1) / 2, w: (e.x1 - e.x0) * 1.35, h: (e.y1 - e.y0) * 1.35, z: 8)
        }
        switch e.k {
        case .ledge: if e.art.isEmpty { baked(key, "ledge_" + e.id, dx: e.x0, z: 5) } else { baked(key, "pot_" + e.id, z: 5) }
        case .wall: door(key, e)
        case .sackFar: drawSlump(key)
        case .roomWall: baked(key, "wall", dx: e.x0, z: 9)
        case .cog:
            if e.done { return }
            let spin = Int(g.frame / 15) % 2 == 1
            figure(key, spin ? "cog_edge" : "cog", cx: e.x, feet: e.y - 0.28, height: 0.56, z: 15)
        case .ribbon:
            if e.done || (!e.gate.isEmpty && !g.flag(e.gate)) { return }
            figure(key, "ribbon", cx: e.x, feet: e.y - 0.36, height: 0.72, z: 15)
        case .nl:
            figure(key, e.lit ? "nightlight_lit" : "nightlight_off", cx: cx, feet: e.y0, height: e.y1 - e.y0, z: 6)
        case .box: baked(key, "cube", dx: e.x0, dy: e.y0, z: e.state == .carried ? 22 : 14)
        case .dbun, .dbunBig:
            if e.state == .wait { return }
            baked(key, bunnyPose(e) + (e.k == .dbunBig ? "_big" : ""), dx: cx, dy: e.y0, z: 12,
                  alpha: e.hurtF > 0 && !settings.reduceFlashing ? 0.6 : 1, flip: e.state != .nap && g.p.x < cx)
            hpBar(key, e)
        case .moth:
            if e.state == .idle || e.state == .wait { return }
            let down = e.state == .knocked || e.state == .stunned
            let dd = e.sx - e.x, dive = !down && dd > 0.4 && dd <= 4.2
            let name = dive ? (dd < 1.4 ? "moth_dive_1" : "moth_dive_2")
                : (calm || down || Int(e.t / t.d("render.art.mothFlapS")) % 2 == 0 ? "moth_flap_1" : "moth_flap_2")
            let mh = e.h * t.d("level1.dress.mothArtScale")
            figure(key, name, cx: cx, feet: (e.y0 + e.y1) / 2 - mh / 2, height: mh, z: 12, flip: !dive,
                  alpha: e.hurtF > 0 && !settings.reduceFlashing ? 0.6 : 1, rotation: down ? -1.2 : 0)
            hpBar(key, e)
        case .seesaw:
            if e.id != "spoonL" { return }
            let right = g.byId(e.mate)?.tip ?? 0
            baked(key, e.tip < 0 ? "seesaw_left" : (right < 0 ? "seesaw_right" : "seesaw_flat"), z: 5)
        case .bowl: baked(key, e.cracked ? "set_bowl_cracked" : "set_bowl", z: 5)
        case .tin: baked(key, e.open ? "set_tin_open" : "set_tin", dy: e.dentF > 0 ? -0.1 : 0, z: 5)
        case .shaker: baked(key, e.awake ? "set_shaker" : "set_shaker_asleep", z: 5)
        case .teacup: baked(key, "teacup", dy: e.y1 - e.top0, z: 5)
        case .swingCup: baked(key, "hung_" + e.id, dx: e.x, dy: e.y1, z: 5)
        case .teabed: baked(key, "teabed", z: 3)
        case .raft:
            if e.state == .gone { return }
            let n = 6.0, cw = (e.x1 - e.x0) / n, rh = e.y1 - e.y0
            for j in 0..<6 {
                let cu = max(0, min(1, e.u * 1.5 - Double(j) * 0.5 / n)), s = 1 - 0.75 * cu
                place("\(key).\(j)", assets.art("cube").texture, world, x: e.x0 + cw * (Double(j) + 0.5),
                      y: e.y0 + rh * 0.5 * (1 - cu * 0.3), w: cw * s * 1.1, h: rh * s * 1.15, z: 5, alpha: 1 - 0.4 * cu)
            }
        case .pour: baked(key, e.state == .pourOn ? "pour_on" : (e.state == .drip ? "pour_drip" : "pour_off"), dx: cx, z: 13)
        case .rollLid: baked(key, "lid", dx: e.x, dy: e.y0, z: 13)
        case .flour: baked(key, "flour", dx: cx, dy: e.y0, z: 13)
        case .dune: if e.on && e.rise > 0 { baked(key, "dune", z: 7, yScale: e.rise) }
        case .sleeper: baked(key, "sleeper", dx: cx, z: 6)
        case .sack:
            let mood: String
            if e.dead { mood = "freed" }
            else if e.state == .slump { mood = "slump" }
            else if e.stallUntil > g.frame { mood = "dazed" }
            else { mood = e.turned ? "turned" : "fight" }
            baked(key, "sack_" + mood, dx: cx, dy: e.y0, z: 11, alpha: e.hurtF > 0 && !settings.reduceFlashing ? 0.7 : 1)
            hpBar(key, e)
        default: break
        }
    }

    /// The end gate: a tall dresser door, framed panels and brass knobs (game.js drawDresserDoor).
    private func door(_ key: String, _ e: Entity) {
        let w = e.x1 - e.x0, h = e.y1 - e.y0, n = max(1, Int((h / 1.6).rounded())), ph = h / Double(n)
        fill(key + ".d0", Ink.color, world, x0: e.x0 - 0.05, y0: e.y0, x1: e.x1 + 0.05, y1: e.y1 + 0.05, z: 4)
        fill(key + ".d1", Ink.rgb(0xa9714f), world, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, z: 4.1)
        for i in 0..<n {
            let y = e.y0 + ph * Double(i)
            fill("\(key).p\(i)", Ink.rgb(0xc4895f), world, x0: e.x0 + w * 0.14, y0: y + ph * 0.1, x1: e.x0 + w * 0.86, y1: y + ph * 0.9, z: 4.2)
            place("\(key).k\(i)", assets.disc("knob", fill: Ink.rgb(0xe8b95a)), world, x: e.x0 + w * 0.3, y: y + ph * 0.5, w: 0.2, h: 0.2, z: 4.3)
        }
    }

    /// Old Sack slumped far off on the shelves, before the pair reaches him (draw only).
    private func drawSlump(_ key: String) {
        let c = "combat.sack.slump."
        let u = game.p.x - t.d(c + "fromX")
        if u <= 0 { return }
        var alpha = min(1, u / t.d(c + "fadeInKL"))
        let outFrom = t.d(c + "fadeOutFromX")
        if game.p.x > outFrom { alpha *= max(0, 1 - (game.p.x - outFrom) / (t.d(c + "fadeOutToX") - outFrom)) }
        let a = assets.art("sack_slump")
        let s = t.d(c + "widthKL") / 4.5
        let middle = game.camX + game.viewW / 2
        for (i, spot) in t[c + "spotsKL"].list.enumerated() {
            let x = middle + ((spot.num ?? 0) - middle) * (1 - t.d(c + "driftPerKL"))
            place("\(key).\(i)", a.texture, world, x: x, y: t.d(c + "shelfKL") + (a.y1 - a.y0) * s / 2,
                  w: (a.x1 - a.x0) * s, h: (a.y1 - a.y0) * s, z: 1, alpha: CGFloat(t.d(c + "alpha") * alpha))
        }
    }

    private func hpBar(_ key: String, _ e: Entity) {
        if e.dead || !(e.hp > 0) || e.hp >= e.maxHp { return }
        let bw = max(0.8, min(3, e.x1 - e.x0)), x = (e.x0 + e.x1) * 0.5 - bw * 0.5, y = e.y1 + 0.12
        fill(key + ".hp0", Ink.color, world, x0: x - 0.04, y0: y - 0.04, x1: x + bw + 0.04, y1: y + 0.16, z: 25)
        fill(key + ".hp1", Ink.rgb(0xf2b233), world, x0: x, y0: y, x1: x + bw * e.hp / e.maxHp, y1: y + 0.12, z: 26)
        fill(key + ".hp2", Ink.cream, world, x0: x, y0: y, x1: x + 0.06, y1: y + 0.12, z: 27)
    }

    private func drawShots() {
        for (i, s) in game.shots.enumerated() {
            let color: UIColor = s.kind == .pepper ? Ink.rgb(0x5a3a2a) : (s.kind == .button ? Ink.gold : Ink.rgb(0xffe9c4))
            let r = max(s.r, 0.07) * (s.kind == .flick ? 1.1 : 1)
            place("shot\(i)", assets.disc("shot." + s.kind.rawValue, fill: color), world, x: s.x, y: s.y, w: r * 2.2, h: r * 2.2, z: 24)
        }
        for (i, c) in game.clouds.enumerated() {
            let life = max(1, t.d("combat.pepper.cloud.lifeS") * game.k.fps)
            let k = max(0, Double(c.until - game.frame) / life)
            let cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2, r = (c.x1 - c.x0) * 0.25
            for n in 0..<5 {
                let a = Double(n) * 1.26 + (settings.reduceShake ? 0 : Double(game.frame) * 0.05)
                place("cloud\(i).\(n)", assets.disc("cloud", fill: Ink.rgb(0xd9b98a), ink: 0.06), world,
                      x: cx + cos(a) * r, y: cy + sin(a) * r * 0.9, w: r * 1.6, h: r * 1.6, z: 23, alpha: CGFloat(0.35 + 0.5 * k))
            }
        }
        let mf = game.frame - game.p.muzzleF, frames = Int(t.d("fx.muzzle.frames"))
        if mf >= 0 && mf < frames {
            let mu = 1 - Double(mf) / Double(frames), r = t.d("fx.muzzle.radiusKL") * (0.55 + 0.45 * mu)
            let a = assets.art(mf < frames / 2 ? "muzzle_2" : "muzzle_1")
            place("muzzle", a.texture, world, x: game.p.muzzleX, y: game.p.muzzleY, w: r * 2, h: r * 2, z: 24, flip: game.p.facing < 0)
        }
        let dust = game.frame - game.p.dustF, df = Int(t.d("fx.dust.frames"))
        if !settings.reduceShake && dust >= 0 && dust < df {
            let du = 1 - Double(dust) / Double(df)
            for j in 0..<5 {
                let an = Double(j) / 5 * 2 * .pi + Double(dust) * 0.35, rr = (0.12 + 0.55 * (1 - du)) * 0.8 + 0.06
                let s = 2 * (0.05 + 0.06 * (1 - du))
                place("dust\(j)", assets.disc("dust", fill: Ink.rgb(0xd9c9a8), ink: 0.1), world,
                      x: game.p.x + cos(an) * rr, y: game.p.y + 0.05 + abs(sin(an)) * rr * 0.45, w: s, h: s, z: 19, alpha: CGFloat(du * 0.85))
            }
        }
    }

    // MARK: pair

    private func pose() -> String {
        let p = game.p, f = game.frame, fps = game.k.fps
        func seconds(_ key: String) -> Int { Int(t.d("render.anim." + key) * fps) }
        if f - hurtF >= 0 && f - hurtF < seconds("hurtPoseS") { return "rider_hurt_1" }
        if !p.grounded && p.lockUntil > f { return "rider_jump_2" }
        if p.flut != 0 { return Int(game.simT / t.d("render.anim.flutterFrameS")) % 2 == 0 ? "bobbin_flutter" : "bobbin_flutter_2" }
        let sinceThrow = Double(f - throwF) / fps
        if sinceThrow >= 0 && sinceThrow < 0.25 { return sinceThrow < 0.125 ? "rider_throw_2" : "rider_throw_3" }
        if p.hb.ph == 1 { return "rider_dash_\(1 + min(2, p.hb.age / max(1, seconds("dashFrameS"))))" }
        if p.pounce != 0 { return "rider_dash_3" }
        let walking = abs(p.vx) >= 1e-6
        if p.carry >= 0 { return walking ? (Int(p.phase / 2) % 2 != 0 ? "button_carry_4" : "button_carry_3") : "button_carry_1" }
        if !p.grounded { return p.vy > 0 ? "rider_jump_2" : "rider_jump_3" }
        if f - landF >= 0 && f - landF < Int(0.2 * fps) { return "rider_jump_1" }
        if game.purr.dashLeft > 0 { return "rider_dash_3" }
        if p.skid { return "rider_skid" }
        if !walking {
            let still = f - moveF - max(1, seconds("idleEaseS"))
            if still < 0 { return runPose }
            let idle = ["rider_idle_1", "rider_idle_4", "rider_idle_1", "rider_idle_4", "rider_idle_1", "rider_idle_4", "rider_idle_1", "rider_idle_3"]
            if settings.reduceShake { return idle[0] }
            let s = Double(min(still, f)) / fps
            let after = t.d("render.anim.fidgetAfterS"), every = t.d("render.anim.fidgetEveryS"), each = t.d("render.anim.fidgetFrameS")
            let fid = (s - after).truncatingRemainder(dividingBy: every)
            if fid >= 0 && fid < 4 * each { return "rider_fidget_\(1 + Int(fid / each))" }
            return idle[Int(s / t.d("render.anim.idleFrameS")) % idle.count]
        }
        return "rider_run_\(Int(p.phase) % 4 + 1)"
    }

    private func drawPlayer() {
        let g = game, p = g.p, body = g.k.bodyH
        if p.grounded && abs(p.vx) >= 1e-6 { moveF = g.frame; runPose = "rider_run_\(Int(p.phase) % 4 + 1)" }
        if !p.grounded { airWas = true } else if airWas { airWas = false; landF = g.frame }
        // The sneeze carries the pair off; soft sugar sinks the feet.
        let x = p.x + g.sneezeU * t.d("combat.sack.sneeze.carryKL")
        let y = p.y - g.sink * g.k.pt + sin(g.sneezeU * .pi) * 1.2
        let flip = p.facing < 0
        let name = pose()
        var squash = 1.0
        if !settings.reduceShake && p.grounded {
            let since = Double(g.frame - landF) / g.k.fps / t.d("render.anim.squashLandS")
            if since >= 0 && since < 1 { squash = 1 + (t.d("render.anim.squashLandY") - 1) * (1 - since) * (1 - since) }
        }
        if p.leader == .bobbin && name.hasPrefix("rider_") {
            // Who leads is a warm halo behind Bobbin's head.
            place("lead", assets.disc("lead", fill: Ink.rgb(0xffecbe, 0.55), ink: 0), world,
                  x: x - p.facing * 0.2, y: y + body * 0.85, w: 0.9, h: 0.9, z: 19)
        }
        if name.hasPrefix("bobbin_flutter") {
            figure("partner", "button_hang", cx: x + 0.08, feet: y, height: body, z: 19.5, flip: flip)
            figure("pair", name, cx: x - p.facing * 0.32, feet: y + t.d("render.anim.flutterLiftKL"), height: 1, z: 20, flip: flip)
        } else if name.hasPrefix("button_carry") {
            figure("partner", "bobbin_stand", cx: x - p.facing * 0.32, feet: y, height: 1, z: 19.5, flip: flip)
            figure("pair", name, cx: x + p.facing * 0.08, feet: y, height: body, z: 20, flip: flip)
        } else {
            figure("pair", name, cx: x, feet: y, height: body, z: 20, flip: flip)
        }
        if let n = pool["pair"], squash != 1 {
            let tall = abs(n.size.height)
            n.position.y -= tall * CGFloat(1 - squash) / 2
            n.yScale = CGFloat(squash)
            n.xScale *= CGFloat(2 - squash)
        }
        for b in 0..<g.bells {
            let bx = x - p.facing * 0.32 + (Double(b) - Double(g.bells - 1) / 2) * 0.17
            place("bell\(b)", assets.disc("bell", fill: Ink.rgb(0xd7dde6), ink: 0.2), world, x: bx, y: y + body * 0.74 * squash, w: 0.15, h: 0.15, z: 21)
        }
        // The Pepper Mill: tossed by the shaker, then held in Bobbin's paws.
        let mill = assets.art("mill")
        let paws = (x: x + p.facing * 0.4, y: y + body * 0.62)
        if let w = g.wake, let shaker = g.byId("shaker") {
            let u = 1 - Double(w.left) / Double(w.total), e = u * u * (3 - 2 * u)
            let sx = (shaker.x0 + shaker.x1) / 2, sy = shaker.y1
            place("mill", mill.texture, world, x: sx + (paws.x - sx) * e, y: sy + (paws.y - sy) * e + 1.7 * sin(.pi * u),
                  w: 1.4, h: 1.4, z: 22, rotation: settings.reduceShake ? 0 : -u * 4 * .pi)
        } else if g.gunAmmo != nil && p.carry < 0 {
            let recoil = g.frame - p.recoilF, frames = Int(t.d("fx.recoil.frames"))
            let kick = !settings.reduceShake && recoil >= 0 && recoil < frames ? (1 - Double(recoil) / Double(frames)) * t.d("fx.recoil.distKL") : 0
            place("mill", mill.texture, world, x: paws.x - p.facing * kick, y: paws.y - 0.08, w: 0.72, h: 0.72, z: 22, rotation: -p.facing * .pi / 2)
        }
    }

    // MARK: effects

    private func burst(_ x: Double, _ y: Double, pepper: Bool, big: Bool) {
        let n = pepper ? 9 : 4, reach = (pepper ? 1.7 : 0.7) * (big ? 1.7 : 1)
        let texture = assets.disc(pepper ? "puffP" : "puff", fill: Ink.rgb(pepper ? 0xd8c9ee : 0xc9b6e4), ink: 0.1)
        for k in 0..<n {
            let a = .pi * (Double(k) + 0.5) / Double(n)
            let puff = SKSpriteNode(texture: texture, size: CGSize(width: 0.3, height: 0.3))
            puff.position = CGPoint(x: x, y: y)
            puff.zPosition = 26
            world.addChild(puff)
            let move = SKAction.moveBy(x: cos(a) * reach, y: sin(a) * reach * 0.8, duration: pepper ? 0.5 : 0.3)
            move.timingMode = .easeOut
            puff.run(.sequence([.group([move, .fadeOut(withDuration: pepper ? 0.5 : 0.3)]), .removeFromParent()]))
        }
    }

    private func ring(_ x: Double, _ y: Double) {
        let r = SKSpriteNode(texture: assets.disc("cogring", fill: Ink.rgb(0xffd27a, 0.35), ink: 0), size: CGSize(width: 1, height: 1))
        r.position = CGPoint(x: x, y: y)
        r.zPosition = 16
        world.addChild(r)
        let grow = settings.reduceFlashing ? SKAction.wait(forDuration: 0.4) : SKAction.scale(to: 2.4, duration: 0.4)
        r.run(.sequence([.group([grow, .fadeOut(withDuration: 0.4)]), .removeFromParent()]))
    }

    // MARK: - screen space

    private func drawHush() {
        let edge = (game.hushX - game.camX) * Double(sc)
        if edge <= 0 { return }
        let offs = t["hush.bandOffsetsKL"].list.map { $0.num ?? 0 }, alphas = t["hush.bandAlphas"].list.map { $0.num ?? 0 }
        let grey = UIColor(red: 128 / 255, green: 136 / 255, blue: 150 / 255, alpha: 1)
        for (i, off) in offs.enumerated() where i < alphas.count {
            fill("hush\(i)", grey, front, x0: 0, y0: 0, x1: min(Double(size.width), edge) - off * Double(sc), y1: Double(size.height),
                 z: 40, alpha: CGFloat(alphas[i]))
        }
    }

    private func drawHud() {
        let g = game, w = size.width, h = size.height
        if let c = g.card, c.kind == .opening || c.kind == .title { return }
        let left = Double(safe.left) + 12, top = Double(h - safe.top) - 10
        fill("hudbg", Ink.rgb(0x1f2a4d), front, x0: left, y0: top - 82, x1: left + 190, y1: top, z: 100, alpha: 0.9)
        label("cogs", "\(L("hud.cogs"))  \(g.cogs) / \(g.cogTotal)", front, x: left + 10, y: top - 14, size: 16, color: Ink.cream, z: 102, align: .left)
        let frac = g.cogTotal > 0 ? Double(g.cogs) / Double(g.cogTotal) : 0
        fill("cogbar0", Ink.rgb(0x2c3e6b), front, x0: left + 10, y0: top - 36, x1: left + 180, y1: top - 27, z: 101)
        fill("cogbar1", Ink.rgb(0xd9a441), front, x0: left + 10, y0: top - 36, x1: left + 10 + 170 * min(1, frac), y1: top - 27, z: 102)
        for r in 0..<3 {
            let x = left + 10 + Double(r) * 26
            fill("rib\(r)", r < g.ribbons ? Ink.coral : Ink.rgb(0x2c3e6b), front, x0: x, y0: top - 54, x1: x + 20, y1: top - 42, z: 102)
        }
        label("purr", L("hud.purr_meter"), front, x: left + 10, y: top - 68, size: 13, color: Ink.gold, z: 102, align: .left)
        for i in 0..<g.k.pips {
            let x = left + 78 + Double(i) * 21
            fill("pip\(i)", i < g.purr.banked ? Ink.gold : Ink.rgb(0x2c3e6b), front, x0: x, y0: top - 74, x1: x + 16, y1: top - 62, z: 102)
        }
        if g.frame < captionUntil && !caption.isEmpty {
            fill("capbg", Ink.rgb(0x14204a), front, x0: w / 2 - 130, y0: h - safe.top - 46, x1: w / 2 + 130, y1: h - safe.top - 14, z: 103, alpha: 0.85)
            label("caption", L(caption), front, x: w / 2, y: h - safe.top - 30, size: 17, color: Ink.cream, z: 104)
        }
        if g.frame < hintUntil && !hint.isEmpty && g.card == nil {
            label("hint", L(hint), front, x: w / 2, y: h * 0.7, size: 18, color: Ink.cream, z: 104, maxWidth: w * 0.5)
        }
        let flashF = Int(t.d("level1.dress.pickupFlashS") * g.k.fps), since = g.frame - g.pickF
        if !settings.reduceFlashing && since >= 0 && since < flashF {
            fill("flash", Ink.rgb(0xfff4d6), front, x0: 0, y0: 0, x1: w, y1: h, z: 90,
                 alpha: CGFloat(t.d("level1.dress.pickupFlashAlpha") * (1 - Double(since) / Double(flashF))))
        }
    }

    private func drawCard() {
        controls.node.isHidden = game.card != nil && game.card?.kind != .scale || !controls.usingTouch
        guard let card = game.card else { return }
        let w = size.width, h = size.height
        switch card.kind {
        case .opening:
            let beat = game.openingBeat.0
            let texture = assets.art("opening_\(beat)").texture
            fill("cardbg", Ink.color, front, x0: 0, y0: 0, x1: w, y1: h, z: 200)
            let aspect = 1560.0 / 720.0
            let pw = max(Double(w), Double(h) * aspect)
            place("opening", texture, front, x: w / 2, y: h / 2, w: pw, h: pw / aspect, z: 201)
            let keys = ["opening.tiptoe", "opening.dare", "opening.shrink", "opening.key", "opening.hush", "opening.steam"]
            fill("opbg", Ink.color, front, x0: w * 0.14, y0: safe.bottom + 10, x1: w * 0.86, y1: safe.bottom + 74, z: 202, alpha: 0.82)
            label("opcap", L(keys[min(beat, 5)]), front, x: w / 2, y: safe.bottom + 42, size: 18, color: Ink.cream, z: 203, maxWidth: w * 0.68)
        case .title:
            fill("cardbg", Ink.rgb(0x14204a), front, x0: 0, y0: 0, x1: w, y1: h, z: 200, alpha: 0.86)
            label("t1", L("level.1"), front, x: w / 2, y: h * 0.76, size: 22, color: Ink.gold, z: 201)
            label("t2", L("card.shelf"), front, x: w / 2, y: h * 0.56, size: min(40, w / 22), color: Ink.cream, z: 201, maxWidth: w * 0.8)
            if card.options.count > 1 {
                label("t3", L("pocket.title"), front, x: w / 2, y: h * 0.37, size: 15, color: Ink.gold, z: 201)
                label("t4", "<  " + L("gun." + card.options[card.sel]) + "  >", front, x: w / 2, y: h * 0.28, size: 22, color: Ink.cream, z: 201)
            }
            label("t5", L("title.press_to_start"), front, x: w / 2, y: h * 0.13, size: 18, color: Ink.coral, z: 201)
        case .freed:
            fill("cardbg", Ink.rgb(0x14204a), front, x0: 0, y0: 0, x1: w, y1: h, z: 200, alpha: 0.86)
            label("t1", L("card.freed"), front, x: w / 2, y: h * 0.82, size: 44, color: Ink.gold, z: 201)
            let a = assets.art("sack_freed")
            let ph = Double(h) * 0.55
            place("freed", a.texture, front, x: w / 2, y: h * 0.46, w: ph * (a.x1 - a.x0) / max(0.01, a.y1 - a.y0), h: ph, z: 201)
            label("t2", L("char.sack"), front, x: w / 2, y: h * 0.12, size: 24, color: Ink.cream, z: 201)
        case .sneeze, .scale:
            break
        }
    }
}
