import SpriteKit
import UIKit

// Recipe code for ButtonBobbin/Game/Scene/Light.swift. NOT COMPILED: there is no Xcode on the machine that wrote it.
// Add to the GameScene class itself (stored properties cannot be in an extension):  var roomDark: CGFloat = 1   // 1 lit, 0.30 cloud over the moon
// Draw only. No box, timer, route or golden hash is touched.

/// The one sprite shader: rim light on the lit side, shade on the far side, and the boss's "black shape" fade.
/// One SKShader shared by every sprite; what differs per sprite is in attributes.
enum Lit {
    static let source = """
    void main() {
        vec4 c = SKDefaultShading();                                    // texture, tint and node alpha, premultiplied
        float u = a_dir.x <= 0.0 ? v_tex_coord.x : 1.0 - v_tex_coord.x;
        c.rgb *= mix(vec3(1.0), a_shade.rgb, smoothstep(0.35, 0.90, u) * a_shade.a);
        vec2 q = v_tex_coord + a_dir;
        float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
        float rim = clamp(texture2D(u_texture, v_tex_coord).a - texture2D(u_texture, clamp(q, 0.0, 1.0)).a * inside, 0.0, 1.0);
        c.rgb = mix(c.rgb, a_rim.rgb * c.a, rim * a_rim.a);
        c.rgb = mix(c.rgb, a_dark.rgb * c.a, a_dark.a);
        gl_FragColor = c;
    }
    """
    @MainActor static let shader: SKShader = {
        let s = SKShader(source: source)
        s.attributes = [SKAttribute(name: "a_dir", type: .vectorFloat2), SKAttribute(name: "a_rim", type: .vectorFloat4),
                        SKAttribute(name: "a_shade", type: .vectorFloat4), SKAttribute(name: "a_dark", type: .vectorFloat4)]
        return s
    }()
    static func v(_ c: UIColor, _ a: CGFloat) -> SKAttributeValue {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0
        c.getRed(&r, green: &g, blue: &b, alpha: nil)
        return SKAttributeValue(vectorFloat4: vector_float4(Float(r), Float(g), Float(b), Float(a)))
    }
}

/// Where light comes from for one sprite: a unit vector TOWARDS the light (y up) and its colour.
struct KeyLight { var x = -0.58, y = 0.81; var color = Ink.rgb(0xd4e4ff) }

extension GameScene {

    /// Call right after the sprite is placed. widthKL 0.022 for the pair and small enemies, 0.030 for bosses.
    func lit(_ key: String, _ light: KeyLight, rim: CGFloat = 0.95, widthKL: Double = 0.022, shade: UIColor = .white, shadeA: CGFloat = 0, darkA: CGFloat = 0) {
        guard let n = pool[key], n.size.width != 0 else { return }
        if n.shader == nil { n.shader = Lit.shader }
        let sx = n.xScale < 0 ? -1.0 : 1.0
        n.setValue(SKAttributeValue(vectorFloat2: vector_float2(Float(sx * light.x * widthKL / abs(n.size.width)), Float(light.y * widthKL / abs(n.size.height)))), forAttribute: "a_dir")
        n.setValue(Lit.v(light.color, rim), forAttribute: "a_rim")
        n.setValue(Lit.v(shade, shadeA), forAttribute: "a_shade")
        n.setValue(Lit.v(Ink.rgb(0x10142c), darkA), forAttribute: "a_dark")
    }

    /// Cast shadow on the wall: the sprite's own texture, tinted almost black. No extra texture memory.
    func cast(_ key: String, feet: Double, scale: Double, dx: Double, dy: Double, alpha: CGFloat) {
        guard let n = pool[key], let texture = n.texture else { return }
        let a = alpha * (1 - glass(Double(n.position.x) + dx))
        if a < 0.02 { return }
        let w = abs(n.size.width) * scale, h = abs(n.size.height) * scale
        let s = place(key + ".cast", texture, world, x: Double(n.position.x) + dx, y: feet + dy + (Double(n.position.y) - feet) * scale,
                      w: w, h: h, z: -24, alpha: a, flip: n.xScale < 0, rotation: Double(n.zRotation))
        s.color = Ink.rgb(0x050716); s.colorBlendFactor = 1
    }

    /// 1 over window glass, where no shadow can fall. wall.glass lists tile indexes.
    func glass(_ x: Double) -> Double {
        let first = assets.art("wall_0"), tw = first.x1 - first.x0
        if tw <= 0 { return 0 }
        let u = (x - game.camX + game.camX * 0.5) / tw, i = Int(u.rounded(.down)), f = u - Double(i)
        let isGlass = { (k: Int) in self.t["tone.light.glassTiles"].list.contains { Int($0.num ?? -1) == k } }
        let edge = min(1, min(f, 1 - f) / 0.12)                            // fades over 0.6 KL at the frame
        return isGlass(i) ? edge : 0
    }

    func contact(_ key: String, x: Double, top: Double, feet: Double, widthKL: Double, alpha: CGFloat = 0.85) {
        let up = min(1, max(0, (feet - top) / t.d("render.shadow.fadeKL"))), w = widthKL * (1 - 0.5 * up)
        place(key + ".foot", assets.art("shadow_contact").texture, world, x: x, y: top - 0.04, w: w * 1.28, h: w * 0.30, z: 5.6, alpha: alpha * CGFloat(1 - up))
    }

    /// Additive glow: lamp halo, shot glow, muzzle light, torch core.
    func glow(_ key: String, x: Double, y: Double, r: Double, color: UIColor, alpha: CGFloat, z: CGFloat, flickerSeed: Double? = nil, parent: SKNode? = nil) {
        let n = place(key, assets.art("light_pool").texture, parent ?? world, x: x, y: y, w: r * 2, h: r * 2, z: z, alpha: alpha * flicker(flickerSeed))
        n.blendMode = .add; n.color = color; n.colorBlendFactor = 1
    }

    /// 6 percent at about 7 Hz, held to the film's 12 drawings a second; steady with Reduce Flashing.
    func flicker(_ seed: Double?) -> CGFloat {
        guard let seed, !settings.reduceFlashing else { return 1 }
        let f = (Double(game.frame) / game.k.fps * 12).rounded(.down)
        return CGFloat(1 + 0.06 * sin(f * 3.7 + seed * 11) * cos(f * 1.3 + seed * 5))
    }

    /// Relights the painted floor in one opaque quad: 0.5 grey is no change, darker darkens, brighter brightens.
    /// Never fade it with alpha (that goes to black); change the picture instead.
    func floorLight(_ key: String, _ name: String, x0: Double, x1: Double, top: Double, h: Double) {
        place(key, assets.art(name).texture, world, x: (x0 + x1) / 2, y: top - h / 2, w: x1 - x0, h: h, z: 2.25).blendMode = .multiplyX2
    }

    /// A lamp that can be switched (the night-light): relights the painted wall behind it, up to twice as bright. Draw it only while lit.
    func wallLamp(_ key: String, x: Double, y: Double, r: Double) {
        place(key, assets.art("wall_lamp_x2").texture, world, x: x, y: y, w: r * 2, h: r * 2, z: -27).blendMode = .multiplyX2
    }

    /// Once per frame, after painter.backdrop.
    func drawRoomLight() {
        let w = Double(size.width), h = Double(size.height)
        // Coloured corners under the actors. Opaque picture, white in the middle.
        place("bgVig", assets.art("bg_vignette_mul").texture, back, x: w / 2, y: h / 2, w: w + 40, h: h + 40, z: -24).blendMode = .multiply
        // Moonlight down for a boss entrance: an opaque colour quad, white when idle (and then not drawn at all).
        if roomDark < 0.995 {
            fill("roomDark", UIColor(red: roomDark, green: roomDark, blue: min(1, roomDark * 1.25), alpha: 1), back, x0: -20, y0: -20, x1: w + 20, y1: h + 20, z: -23.5)
            pool["roomDark"]?.blendMode = .multiply
        }
        // `back` is drawn over the drawer, so the room's lights wait until the drawer has left the view.
        if game.level.id == 1 && game.camX < t.d("level1.dress.drawerEndX") { return }
        // Lights from the level's list, in wall tiles (half-speed parallax) so they stay on the painted lamp.
        let first = assets.art("wall_0"), tw = (first.x1 - first.x0) * Double(sc), off = -game.camX * Double(sc) * 0.5
        for (i, l) in t["tone.light.level\(game.level.id)"].list.enumerated() {
            let x = off + l.d("tile") * tw
            switch l["kind"].str {
            case "shaft":                                                  // starts at the outer edge of the window frame, never on the glass; one tile wide; every edge points back at the moon
                let sw = tw
                if x > w || x + sw < 0 { continue }
                let n = place("shaft\(i)", assets.art("light_shafts").texture, back, x: x + sw / 2, y: h * (1 - 0.425), w: sw, h: h * 0.85, z: -26, alpha: CGFloat(l.d("alpha")) * roomDark)
                n.blendMode = .add; n.color = Ink.rgb(0x9aa6ff); n.colorBlendFactor = 1
            case "lamp":
                let r = l.d("r") * Double(sc)
                if x + r < 0 || x - r > w { continue }
                glow("lamp\(i)", x: x, y: h * (1 - l.d("y")), r: r, color: Ink.rgb(0xffb25c), alpha: CGFloat(l.d("alpha")), z: -25, flickerSeed: Double(i), parent: back)
            default: break
            }
        }
    }
}
