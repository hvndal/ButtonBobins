import GameController
import SpriteKit
import UIKit

/// Touch (a floating stick and four drawn buttons, tuning.json "touch") and game controllers, merged into one input.
@MainActor
final class Controls {
    let node = SKNode()
    var pending = 0                  // taps that must reach the next step even if already let go
    private(set) var usingTouch = true
    var onPause: () -> Void = {}
    var upJumps = true

    private let tuning: JSONValue
    private var size = CGSize.zero
    private var safe = UIEdgeInsets.zero
    private var lefty = false
    private var discs: [(bit: Int, node: SKSpriteNode, radius: CGFloat)] = []
    private var pause = SKSpriteNode()
    private let ring = SKSpriteNode()
    private let knob = SKSpriteNode()
    private var stickTouch: ObjectIdentifier?
    private var stickOrigin = CGPoint.zero
    private var stick = CGVector.zero
    private var held: [ObjectIdentifier: Int] = [:]
    private var padMenuWasDown = false

    init(tuning: JSONValue) { self.tuning = tuning }

    func layout(size: CGSize, safe: UIEdgeInsets, leftHanded: Bool) {
        self.size = size; self.safe = safe; lefty = leftHanded
        node.removeAllChildren()
        discs = []
        let short = Double(size.height) < tuning.d("touch.short.belowViewHeightPx")
        let scale = short ? tuning.d("touch.short.scale") : 1
        // Drawn buttons, no words on them: the words are for VoiceOver.
        let items: [(name: String, bit: Int, art: String, key: String)] = [
            ("jump", Buttons.jump, "jump", "move.jump"), ("throw", Buttons.throwBtn, "throw", "move.throw"),
            ("special", Buttons.special, "headbutt", "move.headbutt"), ("swap", Buttons.swap, "swap", "move.swap")]
        for item in items {
            let base = "touch.buttons.\(item.name)."
            let d = CGFloat(max(tuning.d("touch.short.minDiscPx"), tuning.d(base + "sizePx") * scale))
            let right = CGFloat(tuning.d(base + "centerRight") * scale), bottom = CGFloat(tuning.d(base + "centerBottom") * scale)
            let disc = picture(item.art, d)
            disc.alpha = restAlpha
            let x = lefty ? safe.left + right : size.width - safe.right - right
            disc.position = CGPoint(x: x, y: safe.bottom + bottom)
            speak(disc, item.key)
            node.addChild(disc)
            discs.append((item.bit, disc, d / 2))
        }
        let ps = CGFloat(tuning.d("touch.pause.sizePx")), inset = CGFloat(tuning.d("touch.pause.inset"))
        pause = picture("pause", ps)
        pause.alpha = restAlpha
        pause.position = CGPoint(x: size.width - safe.right - inset - ps / 2, y: size.height - safe.top - inset - ps / 2)
        speak(pause, "touch.pause")
        node.addChild(pause)
        let r = CGFloat(tuning.d("touch.stick.ringRadiusPx")), kr = CGFloat(tuning.d("touch.stick.knobRadiusPx"))
        ring.texture = Assets.shared.art("ui_touch_stick_ring").texture
        ring.size = CGSize(width: r * 2, height: r * 2); ring.alpha = 0.7; ring.isHidden = true
        knob.texture = Assets.shared.art("ui_touch_stick_knob").texture
        knob.size = CGSize(width: kr * 2, height: kr * 2); knob.alpha = restAlpha; knob.isHidden = true
        ring.zPosition = 1; knob.zPosition = 2
        node.addChild(ring); node.addChild(knob)
    }

    private var restAlpha: CGFloat { CGFloat(tuning.d("touch.opacity")) }

    /// How much of each side of the screen the notch and the buttons cover, in points.
    var cover: (left: CGFloat, right: CGFloat) {
        guard usingTouch else { return (safe.left, safe.right) }
        let reach = discs.map { (lefty ? $0.node.position.x : size.width - $0.node.position.x) + $0.radius }.max() ?? 0
        return lefty ? (max(safe.left, reach), safe.right) : (safe.left, max(safe.right, reach))
    }

    /// The free space at the top of the screen ends here, at the pause button.
    var topRight: CGPoint { CGPoint(x: pause.position.x - pause.size.width / 2, y: pause.position.y) }

    private func picture(_ name: String, _ side: CGFloat) -> SKSpriteNode {
        SKSpriteNode(texture: Assets.shared.art("ui_touch_" + name).texture, size: CGSize(width: side, height: side))
    }

    private func speak(_ n: SKSpriteNode, _ key: String) {
        n.isAccessibilityElement = true
        n.accessibilityLabel = L(key)
        n.accessibilityTraits = .button
    }

    /// A held button is solid and a little smaller.
    private func showHeld() {
        let down = held.values.reduce(0, |)
        for d in discs {
            let on = down & d.bit != 0
            d.node.alpha = on ? 1 : restAlpha
            d.node.setScale(on ? 0.94 : 1)
        }
    }

    // MARK: touch

    func began(_ t: UITouch, at p: CGPoint) {
        usingTouch = true
        node.isHidden = false
        let id = ObjectIdentifier(t)
        if abs(p.x - pause.position.x) < 30 && abs(p.y - pause.position.y) < 30 { onPause(); return }
        if let bit = disc(at: p) { held[id] = bit; pending |= bit; showHeld(); return }
        let zone = size.width * CGFloat(tuning.d("touch.stick.zoneWidthFrac"))
        if stickTouch == nil && (lefty ? p.x > size.width - zone : p.x < zone) {
            stickTouch = id; stickOrigin = p; stick = .zero
            ring.position = p; knob.position = p; ring.isHidden = false; knob.isHidden = false
        }
    }

    func moved(_ t: UITouch, at p: CGPoint) {
        let id = ObjectIdentifier(t)
        if id == stickTouch {
            let r = CGFloat(tuning.d("touch.stick.ringRadiusPx"))
            var dx = p.x - stickOrigin.x, dy = p.y - stickOrigin.y
            let m = (dx * dx + dy * dy).squareRoot()
            if m > r { dx *= r / m; dy *= r / m }
            knob.position = CGPoint(x: stickOrigin.x + dx, y: stickOrigin.y + dy)
            let dead = CGFloat(tuning.d("touch.stick.deadPx"))
            stick = m < dead ? .zero : CGVector(dx: dx / r, dy: dy / r)
        } else if held[id] != nil {
            if let bit = disc(at: p), bit != held[id] { held[id] = bit; pending |= bit; showHeld() }
        }
    }

    func ended(_ t: UITouch) {
        let id = ObjectIdentifier(t)
        held[id] = nil
        showHeld()
        if id == stickTouch { stickTouch = nil; stick = .zero; ring.isHidden = true; knob.isHidden = true }
    }

    func releaseAll() {
        held = [:]; stickTouch = nil; stick = .zero; pending = 0
        showHeld()
        ring.isHidden = true; knob.isHidden = true
    }

    private func disc(at p: CGPoint) -> Int? {
        var best: (Int, CGFloat)? = nil
        for d in discs {
            let dx = p.x - d.node.position.x, dy = p.y - d.node.position.y, m = (dx * dx + dy * dy).squareRoot()
            if m < d.radius + 10 && (best == nil || m < best!.1) { best = (d.bit, m) }
        }
        return best?.0
    }

    // MARK: merge

    /// The buttons and sticks of every device right now, merged as the browser does.
    func read() -> StepInput {
        var buttons = held.values.reduce(0, |) | pending
        var xs = [Double(stick.dx)], ys = [Double(-stick.dy)]
        var menuDown = false
        for pad in GCController.controllers() {
            guard let g = pad.extendedGamepad else { continue }
            var b = 0
            if g.buttonA.isPressed { b |= Buttons.jump }
            if g.buttonX.isPressed || g.rightTrigger.isPressed { b |= Buttons.throwBtn }
            if g.buttonB.isPressed { b |= Buttons.special }
            if g.buttonY.isPressed { b |= Buttons.swap }
            if g.rightShoulder.isPressed { b |= Buttons.purr }
            if g.leftTrigger.isPressed { b |= Buttons.aimLock }
            if g.dpad.left.isPressed { b |= Buttons.left }
            if g.dpad.right.isPressed { b |= Buttons.right }
            if g.dpad.down.isPressed { b |= Buttons.down }
            if g.dpad.up.isPressed { b |= Buttons.up }
            let x = Double(g.leftThumbstick.xAxis.value), y = Double(-g.leftThumbstick.yAxis.value)
            if b != 0 || abs(x) > 0.5 || abs(y) > 0.5 { usingTouch = false; node.isHidden = true }
            buttons |= b
            xs.append(x); ys.append(y)
            if g.buttonMenu.isPressed { menuDown = true }
        }
        if menuDown && !padMenuWasDown { onPause() }
        padMenuWasDown = menuDown
        return StepInput.merge(buttons: buttons, sticksX: xs, sticksY: ys,
                               deadzone: tuning.d("input.deadzone"), pounceMin: tuning.d("pounce.minDownStick"), upJumps: upJumps)
    }
}
