import SpriteKit
import UIKit

// ButtonBobbin/Game/Scene/ShaderPack.swift. Extra shaders for the filmed world. Draw only: no box, timer, route or golden
// hash is touched. NOT COMPILED against the iOS SDK (no Mac here): type-checked with stand-ins for SpriteKit, and every
// shader below was compiled and looked at in WebGL. INTEGRATE.md says where each one is called.
//
//   room    in the scene's one pass (Film's, or the plain one when Film is off)   the Hush eats colour, colour floods back,
//           heat over the stove, water bends what is behind it                     0 more reads in Film, 2 without Film
//   smoke   the grey veil behind the Hush's drawn curls, now moving smoke          3 reads
//   hit     ink on paper for two drawings when a foe is hit, and a small wobble    1 read (none more inside Lit)
//   glints  light through water on the wall of the glass                           2 reads
//   sway    moon shafts lean and breathe                                           1 read
//   iris    an ink blot opens and closes on the pair                               1 read
//
// Rules kept by all: everything is in main() (in Metal other functions cannot see the uniforms); time is the game's, so a
// pause holds the picture; colours are premultiplied; a_rect is the texture's place in its atlas.

@MainActor
final class ShaderPack {

    enum Effect: String, CaseIterable { case drain, smoke, flood, heat, water, hit, glints, sway, iris }

    /// The master switch. Off: every call here does nothing and takes its shader off the node.
    var enabled: Bool
    private let t: JSONValue
    private let off: Set<Effect>
    private let calm, still: Bool

    /// Make one per scene, and a new one when the settings change. `calm` is Reduce flashing, `still` is Reduce shake or
    /// the system's Reduce Motion. tuning "shaders.off" is a list of effect names to leave out.
    init(tuning: JSONValue, calm: Bool, still: Bool, enabled: Bool = true) {
        t = tuning; self.calm = calm; self.still = still; 
        if case .object = tuning["shaders"] { self.enabled = enabled } else { self.enabled = false }
        off = Set(tuning["shaders.off"].list.compactMap { $0.str.flatMap(Effect.init(rawValue:)) })
    }

    /// What may run now. The comfort options are read here and nowhere else.
    func has(_ e: Effect) -> Bool {
        guard enabled, !off.contains(e) else { return false }
        switch e {
        case .heat, .water: return !still            // these only move the picture
        default: return true                         // these hold still or soften instead; see each call
        }
    }

    func d(_ key: String) -> Double { t.d("shaders." + key) }

    // MARK: - time

    /// Seconds, in steps of 1/hz, and starting again after 1000: every speed in the shaders is a whole number of
    /// thousandths, so nothing jumps there.
    nonisolated static func clock(_ seconds: Double, hz: Double) -> Double {
        let s = hz > 0 ? (seconds * hz).rounded(.down) / hz : seconds
        return s.truncatingRemainder(dividingBy: 1000)
    }

    /// Once per frame, before the sprites. `cam` is the camera in points, already wrapped to whole tiles.
    func tick(_ simT: Double, camX: Double, camY: Double) {
        guard enabled else { return }
        let time = still || calm ? 0 : simT
        for (shader, hz) in [(smoke, 0.0), (glints, d("glints.hz")), (sway, 0.0)] {
            shader.uniformNamed("u_clock")?.floatValue = Float(Self.clock(time, hz: hz))
            shader.uniformNamed("u_cam")?.vectorFloat2Value = vector_float2(Float(camX), Float(camY))
        }
    }

    // MARK: - the shaders, made once

    private(set) lazy var smoke = Self.make(Self.smokeSource, moving: true, ["a_box": .vectorFloat4, "a_veil": .vectorFloat4])
    private(set) lazy var glints = Self.make(Self.glintsSource, moving: true, ["a_box": .vectorFloat4])
    private(set) lazy var sway = Self.make(Self.swaySource, moving: true, ["a_rect": .vectorFloat4, "a_sway": .vectorFloat4])
    private(set) lazy var hit = Self.make(Self.hitSource, moving: false, ["a_rect": .vectorFloat4, "a_hit": .vectorFloat3])
    private(set) lazy var iris = Self.make(Self.irisSource, moving: false, ["a_box": .vectorFloat4, "a_iris": .vectorFloat4])

    /// Film's own noise tile (Core/FilmLook.swift): no new art in the app. It repeats, so it is read through fract().
    static let field: SKTexture = {
        let side = FilmLook.fieldSide
        let texture = SKTexture(data: Data(FilmLook.fieldTile()), size: CGSize(width: side, height: side))
        texture.filteringMode = .linear
        return texture
    }()

    private static func make(_ source: String, moving: Bool, _ attributes: [String: SKAttributeType]) -> SKShader {
        let shader = SKShader(source: source)
        shader.attributes = attributes.sorted { $0.key < $1.key }.map { SKAttribute(name: $0.key, type: $0.value) }
        var uniforms: [SKUniform] = []
        if moving { uniforms += [SKUniform(name: "u_clock", float: 0), SKUniform(name: "u_cam", vectorFloat2: vector_float2(0, 0))] }
        shader.uniforms = uniforms
        return shader
    }

    static func v4(_ x: Double, _ y: Double, _ z: Double, _ w: Double) -> SKAttributeValue {
        SKAttributeValue(vectorFloat4: vector_float4(Float(x), Float(y), Float(z), Float(w)))
    }

    /// Where a texture lies in its sheet: (0, 0, 1, 1) for one that stands alone.
    static func rect(_ texture: SKTexture?) -> SKAttributeValue {
        let r = texture?.textureRect() ?? CGRect(x: 0, y: 0, width: 1, height: 1)
        return v4(Double(r.minX), Double(r.minY), Double(r.width), Double(r.height))
    }

    /// Takes a shader of this pack off a node (pooled nodes live on), and leaves anybody else's alone.
    func clear(_ n: SKSpriteNode, _ mine: SKShader) { if n.shader === mine { n.shader = nil } }

    // MARK: - GLSL: the Hush's smoke (the quad's own texture is the noise tile)

    /// a_box: size of the quad, x of the true edge in it, how far wisps may stray (points).
    /// a_veil: how thick, width of the soft edge, tile size (points), not used.
    nonisolated static let smokeSource = """
    void main() {
        vec2 pt = v_tex_coord * a_box.xy;
        vec2 p = (pt + u_cam) / a_veil.z;
        vec2 push = texture2D(u_texture, fract(p * 0.35 + vec2(0.011, -0.017) * u_clock)).rg - 0.5;
        float big = texture2D(u_texture, fract(p * 0.7 + push * 0.55 + vec2(-0.021, 0.014) * u_clock)).b;
        float fine = texture2D(u_texture, fract(p * 1.7 + push * 0.9 + vec2(-0.043, 0.029) * u_clock)).b;
        float n = clamp((big * 0.62 + fine * 0.38 - 0.5) * 2.2 + 0.5, 0.0, 1.0);
        float deep = a_box.z - pt.x;
        float wall = smoothstep(0.0, a_veil.y, deep + (n - 0.5) * a_veil.y * 0.8);
        float wisp = smoothstep(0.45, 0.95, n) * clamp(1.0 + deep / a_box.w, 0.0, 1.0) * 0.45;
        float a = a_veil.x * clamp(max(wall * (0.72 + 0.5 * n), wisp), 0.0, 1.0);
        vec3 col = mix(vec3(0.235, 0.255, 0.310), vec3(0.435, 0.465, 0.530), smoothstep(0.25, 0.45, n));
        col = mix(col, vec3(0.635, 0.665, 0.720), smoothstep(0.62, 0.80, n));
        gl_FragColor = vec4(col * a, a) * v_color_mix.a;
    }
    """

    // MARK: - GLSL: a hit

    /// a_hit: how much of the flash, the wobble (share of the sprite), its phase.
    nonisolated static func hitMove(rect: String) -> String { """
        vec2 w_at = (v_tex_coord - \(rect).xy) / \(rect).zw;
        vec2 w_hold = clamp(min(w_at, 1.0 - w_at) * 7.0, 0.0, 1.0);
        w_at += a_hit.y * w_hold.x * w_hold.y * vec2(sin(w_at.y * 11.0 + a_hit.z), 0.6 * sin(w_at.x * 8.0 - a_hit.z));
        vec2 w_uv = \(rect).xy + clamp(w_at, 0.0, 1.0) * \(rect).zw;
    """ }

    /// Paper where the sprite is light, ink where its lines are. Alpha is untouched, so the outline keeps its shape.
    nonisolated static let hitInk = """
        float w_light = dot(c.rgb, vec3(0.299, 0.587, 0.114)) / max(c.a, 0.001);
        vec3 w_ink = mix(vec3(0.11, 0.10, 0.17), vec3(1.0, 0.96, 0.88), smoothstep(0.10, 0.34, w_light));
        c.rgb = mix(c.rgb, w_ink * c.a, clamp(a_hit.x, 0.0, 1.0));
    """

    nonisolated static let hitSource = """
    void main() {
    \(hitMove(rect: "a_rect"))
        vec4 c = texture2D(u_texture, w_uv) * v_color_mix;
    \(hitInk)
        gl_FragColor = c;
    }
    """

    /// Set to true by whoever puts lit(_:) in Lit.shader.
    static let litCarriesHit = false

    /// Lit's source with the hit inside it, because a node has room for one shader. Add a_hit (.vectorFloat3) to its
    /// attributes. nil when Lit no longer has the two lines this looks for.
    nonisolated static func lit(_ source: String) -> String? {
        let take = "vec4 c = SKDefaultShading();", give = "gl_FragColor = c;"
        guard source.contains(take), source.contains(give) else { return nil }
        return source.replacingOccurrences(of: "v_tex_coord", with: "w_uv")
            .replacingOccurrences(of: take, with: "\n" + hitMove(rect: "vec4(0.0, 0.0, 1.0, 1.0)") + "\n    vec4 c = texture2D(u_texture, w_uv) * v_color_mix;")
            .replacingOccurrences(of: "rim * a_rim.a", with: "rim * a_rim.a * (1.0 - clamp(a_hit.x, 0.0, 1.0))")      // no rim on the ink drawing
            .replacingOccurrences(of: give, with: "\n" + hitInk + "\n    " + give)
    }

    // MARK: - GLSL: light through water (additive; the quad's own texture is the noise tile)

    /// a_box: size of the quad (points), tile size (points), how far the light fades in from the sides (points).
    nonisolated static let glintsSource = """
    void main() {
        vec2 pt = v_tex_coord * a_box.xy;
        vec2 p = pt / a_box.z;
        float one = texture2D(u_texture, fract(p * vec2(0.62, 0.84) + vec2(0.017, 0.023) * u_clock)).r;
        float two = texture2D(u_texture, fract(p * vec2(0.71, 0.93) + vec2(-0.019, 0.013) * u_clock + 0.37)).g;
        float web = clamp(1.0 - abs(one - two) * 7.0, 0.0, 1.0);
        vec2 side = clamp(min(pt, a_box.xy - pt) / a_box.w, 0.0, 1.0);
        float s = web * web * web * side.x * side.y * (0.45 + 0.55 * v_tex_coord.y) * v_color_mix.a;
        gl_FragColor = vec4(vec3(0.48, 0.84, 0.86) * s, s);
    }
    """

    // MARK: - GLSL: moon shafts (additive)

    /// a_sway: lean (share of the width), phase, how deep it breathes, not used.
    nonisolated static let swaySource = """
    void main() {
        vec2 at = (v_tex_coord - a_rect.xy) / a_rect.zw;
        float turn = 6.28318 * u_clock;
        float lean = a_sway.x * (1.0 - at.y) * (0.7 * sin(turn * 0.045 + a_sway.y) + 0.3 * sin(turn * 0.113 + a_sway.y * 2.0));
        vec2 to = a_rect.xy + clamp(vec2(at.x + lean, at.y), 0.002, 0.998) * a_rect.zw;
        vec4 beam = texture2D(u_texture, to) * v_color_mix;
        float breath = 1.0 - a_sway.z * (0.5 + 0.5 * sin(turn * 0.071 + a_sway.y * 3.0));
        gl_FragColor = beam * breath;
    }
    """

    // MARK: - GLSL: the ink iris (the quad's own texture is the noise tile)

    /// a_box: size (points), x and y of the middle of the hole. a_iris: its radius (points), how ragged, turn of the blot, 1.
    nonisolated static let irisSource = """
    void main() {
        vec2 to = v_tex_coord * a_box.xy - a_box.zw;
        float far = length(to);
        vec2 way = to / max(far, 0.001);
        float n = texture2D(u_texture, fract(way * 0.23 + a_iris.z)).b - 0.5;
        float gap = far - a_iris.x * (1.0 + n * a_iris.y);
        float a = smoothstep(-0.8, 0.8, gap) * v_color_mix.a;
        gl_FragColor = vec4(vec3(0.045, 0.040, 0.075) * a, a);
    }
    """

    // MARK: - GLSL: the room, two pieces for the scene's pass

    /// Before the picture is read: how far this point looks aside. Needs pt (points from the lower left).
    nonisolated static let roomPush = """
        vec2 r_push = vec2(0.0);
        if (u_warp.x > 0.0) {
            vec2 h1 = (pt - u_heat1.xy) / u_heat1.zw;
            vec2 h2 = (pt - u_heat2.xy) / u_heat2.zw;
            float hot = max(smoothstep(0.0, 0.5, 1.0 - abs(h1.x)) * smoothstep(0.0, 0.10, h1.y) * (1.0 - smoothstep(0.35, 1.0, h1.y)),
                            smoothstep(0.0, 0.5, 1.0 - abs(h2.x)) * smoothstep(0.0, 0.10, h2.y) * (1.0 - smoothstep(0.35, 1.0, h2.y)));
            float rise = 6.28318 * u_warp.z;
            r_push.x += hot * u_warp.x * (0.62 * sin(pt.y * 0.26 - rise * 1.9 + pt.x * 0.05) + 0.38 * sin(pt.y * 0.47 - rise * 3.1 - pt.x * 0.09));
        }
        if (u_warp.y > 0.0) {
            vec2 w1 = clamp(min(pt - u_water.xy, u_water.zw - pt) / 14.0, 0.0, 1.0);
            float wave = 6.28318 * u_warp.z;
            r_push += w1.x * w1.y * u_warp.y * vec2(sin(pt.y * 0.090 + wave * 0.5) + 0.4 * sin(pt.y * 0.21 - wave * 0.8), 0.6 * sin(pt.x * 0.075 - wave * 0.4));
        }
    """

    /// After it: colour leaves. Needs pt, col, grey and body (slow noise, -0.5 to 0.5). Light stays as it was, so nothing
    /// hides and nothing flashes. Only the Hush uses this grey, or the place it is being driven out of.
    nonisolated static let roomDrain = """
        float r_dry = u_hush.y * smoothstep(-u_hush.z, 0.0, u_hush.x - pt.x + body * u_hush.w);
        if (u_flood.w > 0.0) {
            float ring = length(pt - u_flood.xy) + body * u_flow.x - u_flood.z;
            r_dry = max(r_dry, u_flood.w * smoothstep(0.0, u_flow.y, ring));
            col += vec3(1.0, 0.80, 0.50) * u_flow.z * max(0.0, 1.0 - abs(ring) / u_flow.y) * (0.25 + dot(col, grey));
        }
        col = mix(col, dot(col, grey) * vec3(0.95, 0.99, 1.07), clamp(r_dry, 0.0, 1.0));
    """

    /// Film's source with the room in it: no more reads. nil when Film no longer has the lines this looks for; Film then
    /// stays as it is and the room's effects are off.
    nonisolated static func filmed(_ source: String) -> String? {
        let look = "vec2 uv = clamp(v_tex_coord + (bend * 2.0 * u_boil.z + u_weave) / u_size, 0.0, 1.0);"
        let thick = "float body = texture2D(u_field, fract(cell * 0.73)).b - 0.5;"
        guard source.contains(look), source.contains(thick), source.contains("vec2 pt ="), source.contains("vec3 grey =") else { return nil }
        return source
            .replacingOccurrences(of: look, with: "\n" + roomPush + "\n    vec2 uv = clamp(v_tex_coord + (bend * 2.0 * u_boil.z + u_weave + r_push) / u_size, 0.0, 1.0);")
            .replacingOccurrences(of: thick, with: thick + "\n" + roomDrain)
    }

    /// The same room for Film = Off: the scene's only pass, and only while there is something to show.
    nonisolated static let roomSource = """
    void main() {
        vec2 pt = v_tex_coord * u_size;
        vec3 grey = vec3(0.299, 0.587, 0.114);
    \(roomPush)
        vec4 base = texture2D(u_texture, clamp(v_tex_coord + r_push / u_size, 0.0, 1.0));
        vec3 col = base.rgb;
        float body = texture2D(u_field, fract((pt + u_cam) / u_tile * 0.73)).b - 0.5;
    \(roomDrain)
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), base.a);
    }
    """

    /// No effect. The soft edges stay above 0, because smoothstep needs two different ends.
    private static func idle(_ name: String) -> vector_float4 {
        name == "u_hush" ? vector_float4(0, 0, 1, 0) : name == "u_flow" ? vector_float4(0, 1, 0, 0) : vector_float4(0, 0, 0, 0)
    }

    /// What the room needs besides Film's own uniforms.
    static func roomUniforms() -> [SKUniform] {
        ["u_hush", "u_flood", "u_flow", "u_heat1", "u_heat2", "u_water", "u_warp"].map { SKUniform(name: $0, vectorFloat4: idle($0)) }
    }

    private(set) lazy var plainRoom: SKShader = {
        let shader = SKShader(source: Self.roomSource)
        shader.uniforms = Self.roomUniforms() + [SKUniform(name: "u_field", texture: Self.field), SKUniform(name: "u_tile", float: 220),
                                                 SKUniform(name: "u_size", vectorFloat2: vector_float2(1, 1)), SKUniform(name: "u_cam", vectorFloat2: vector_float2(0, 0))]
        return shader
    }()

    /// The room at one moment, in points.
    struct Room {
        /// Edge of the Hush; 0 or less is none.
        var hush = 0.0
        /// The colour flood: middle, radius, how drained the rest is, how bright its front is.
        var flood = (x: 0.0, y: 0.0, r: 0.0, grey: 0.0, glow: 0.0)
        /// Columns of heat: middle, foot, half width, height. Two at most.
        var heat: [(x: Double, y: Double, half: Double, h: Double)] = []
        /// A box of water: left, bottom, right, top.
        var water: (x0: Double, y0: Double, x1: Double, y1: Double)?
        var active: Bool { hush > 0 || flood.grey > 0 || flood.glow > 0 || !heat.isEmpty || water != nil }
    }

    func show(_ room: Room, on shader: SKShader, simT: Double, scale: Double) {
        func set(_ name: String, _ x: Double, _ y: Double, _ z: Double, _ w: Double) {
            shader.uniformNamed(name)?.vectorFloat4Value = vector_float4(Float(x), Float(y), Float(z), Float(w))
        }
        guard enabled else {
            for u in shader.uniforms where ["u_hush", "u_flood", "u_flow", "u_warp"].contains(u.name) { u.vectorFloat4Value = Self.idle(u.name) }
            return
        }
        set("u_hush", room.hush, has(.drain) && room.hush > 0 ? d("drain.strength") : 0, d("drain.softPt") * scale, d("drain.roughPt") * scale)
        set("u_flood", room.flood.x, room.flood.y, room.flood.r, has(.flood) ? room.flood.grey : 0)
        set("u_flow", d("flood.roughPt") * scale, d("flood.softPt") * scale, has(.flood) ? room.flood.glow : 0, 0)
        let away = (x: -9999.0, y: -9999.0, half: 1.0, h: 1.0), h1 = room.heat.first ?? away, h2 = room.heat.dropFirst().first ?? away
        set("u_heat1", h1.x, h1.y, h1.half, h1.h)
        set("u_heat2", h2.x, h2.y, h2.half, h2.h)
        let w = room.water ?? (x0: 0, y0: 0, x1: 0, y1: 0)
        set("u_water", w.x0, w.y0, w.x1, w.y1)
        set("u_warp", has(.heat) && !room.heat.isEmpty ? d("heat.pushPt") * scale : 0, has(.water) && room.water != nil ? d("water.pushPt") * scale : 0,
            Self.clock(simT, hz: d("heat.hz")), 0)
    }

    // MARK: - curves, free of SpriteKit so that they can be tested

    /// The flood `age` seconds after the boss falls: how grey the room is, how far the colour has come (0...1), the glow.
    /// The grey comes in, holds a moment, then the colour runs out from the boss.
    nonisolated static func flood(age: Double, dryS: Double, holdS: Double, runS: Double) -> (grey: Double, reach: Double, glow: Double) {
        if age < 0 || age >= dryS + holdS + runS { return (0, 1, 0) }
        let u = max(0, min(1, (age - dryS - holdS) / max(0.001, runS)))
        return (min(1, age / max(0.001, dryS)), u * u * (2 - u) , u > 0 ? (1 - u) : 0)
    }

    /// Flash and wobble `age` steps after a hit that was allowed to show.
    nonisolated static func hit(age: Int, flashSteps: Int, wobbleSteps: Int) -> (flash: Double, wobble: Double) {
        guard age >= 0 else { return (0, 0) }
        let left = max(0, 1 - Double(age) / Double(max(1, wobbleSteps)))
        return (age < flashSteps ? 1 : 0, left * left)
    }

    /// Radius of the iris as a share of the way to the far corner: closes with a last pause on the pair, as the old films do.
    nonisolated static func iris(_ u: Double) -> Double {
        let x = max(0, min(1, u))
        return x < 0.72 ? 1 - (1 - 0.16) * (1 - pow(1 - x / 0.72, 2)) : x < 0.84 ? 0.16 : 0.16 * (1 - (x - 0.84) / 0.16)
    }
}

// MARK: - the scene

/// The calls INTEGRATE.md places. GameScene needs one stored property: `var fx: ShaderPack?`.
extension GameScene {

    /// First line of layoutFilm(), so a new size or new settings make a new pack.
    func layoutShaders() {
        if let old = fx {
            if shader === old.plainRoom { shader = nil; shouldEnableEffects = false }
            for n in pool.values { for s in [old.smoke, old.glints, old.sway, old.hit, old.iris] { old.clear(n, s) } }
        }
        fx = ShaderPack(tuning: t, calm: settings.reduceFlashing, still: settings.reduceShake || UIAccessibility.isReduceMotionEnabled)
    }

    /// Points on a 390-point screen to points here.
    private var fxScale: Double { Double(size.height) / 390 }

    private func wrapped(_ kl: Double) -> Double { (kl * Double(sc)).truncatingRemainder(dividingBy: 220 * fxScale * 100) }

    /// A place in the world, in points on the screen, with the camera's zoom and shake.
    private func onScreen(_ x: Double, _ y: Double) -> CGPoint {
        let z = camera2.xScale
        return CGPoint(x: camera2.position.x + z * CGFloat(x - game.camX) * sc, y: camera2.position.y + z * CGFloat(y - game.camBottom) * sc)
    }

    /// First thing in render() after the camera is set.
    func stepShaders() { fx?.tick(game.simT, camX: wrapped(game.camX), camY: wrapped(game.camBottom)) }

    /// In drawHush(), in place of the "hushveil" gradient. False: draw the old veil.
    func drawSmoke(edge: Double) -> Bool {
        guard let fx, fx.has(.smoke) else { return false }
        let high = Double(size.height), stray = fx.d("smoke.strayKL") * Double(sc), from = -stray
        let w = edge + stray - from
        let n = place("hushsmoke", ShaderPack.field, front, x: from + w / 2, y: high / 2, w: w, h: high, z: 39)
        n.shader = fx.smoke
        n.setValue(ShaderPack.v4(w, high, edge - from, stray), forAttribute: "a_box")
        n.setValue(ShaderPack.v4(fx.d("smoke.alpha"), fx.d("smoke.softKL") * Double(sc), 220 * fxScale, 0), forAttribute: "a_veil")
        if settings.outlines {          // Hazard Outlines: the true edge, over the curls
            fill("hushink", Ink.color, front, x0: edge - 3.5, y0: 0, x1: edge, y1: high, z: 41)
            fill("hushline", Ink.cream, front, x0: edge - 1, y0: 0, x1: edge + 1, y1: high, z: 41.1)
        }
        return true
    }

    /// After a foe's sprite is placed: the inked hit in place of its old, mild flash.
    func inked(_ key: String, _ e: Entity) {
        if let n = pool[key], hitInk(n, e) { n.alpha = 1; n.colorBlendFactor = 0 }
    }

    /// The sim's hurtF is above 0 just after a hit. Returns false when the old flash should show: for hits between two
    /// inked ones, and always when this is off.
    @discardableResult
    func hitInk(_ n: SKSpriteNode, _ e: Entity) -> Bool {
        guard let fx, fx.has(.hit) else { return false }
        let f = game.frame, own = "ink.\(ObjectIdentifier(n).hashValue)", gap = Int(fx.d("hit.gapS") * game.k.fps)
        // One clock for all foes: never more than three flashes in a second, however fast the gun.
        if e.hurtF > 0 && !e.dead && f - (marks["ink"] ?? -999_999) >= gap { marks["ink"] = f; marks[own] = f }
        let wobbleSteps = Int(fx.d("hit.wobbleS") * game.k.fps)
        let age = f - (marks[own] ?? -999_999)
        let now = ShaderPack.hit(age: age, flashSteps: Int(fx.d("hit.flashSteps")), wobbleSteps: wobbleSteps)
        let flash = settings.reduceFlashing ? 0 : now.flash
        let still = settings.reduceShake || UIAccessibility.isReduceMotionEnabled
        let wobble = still ? 0 : now.wobble * fx.d("hit.wobblePt") * fxScale / Double(max(1, abs(n.size.width) * (n.parent === world ? sc : 1)))
        if flash == 0 && wobble == 0 {
            fx.clear(n, fx.hit)
            if n.shader != nil && ShaderPack.litCarriesHit { n.setValue(SKAttributeValue(vectorFloat3: vector_float3(0, 0, 0)), forAttribute: "a_hit") }
            return age < 12
        }
        if n.shader == nil { n.shader = fx.hit }
        // Lit holds the node and cannot show a hit: the old fade does.
        if n.shader !== fx.hit && !ShaderPack.litCarriesHit { return false }
        n.setValue(ShaderPack.rect(n.texture), forAttribute: "a_rect")
        n.setValue(SKAttributeValue(vectorFloat3: vector_float3(Float(flash), Float(wobble), Float(Double(age) * 0.42))), forAttribute: "a_hit")
        return age < 12
    }

    /// In the glass's painter: light through the water, on the wall behind everything that can be touched.
    func drawGlints(_ key: String, x0: Double, y0: Double, x1: Double, y1: Double, z: CGFloat) {
        guard let fx, fx.has(.glints) else { return }
        if x1 < game.camX || x0 > game.camX + game.viewW { return }
        let n = place(key, ShaderPack.field, world, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, z: z, alpha: CGFloat(fx.d("glints.alpha")))
        n.shader = fx.glints
        n.blendMode = .add
        n.setValue(ShaderPack.v4((x1 - x0) * Double(sc), (y1 - y0) * Double(sc), 220 * fxScale, fx.d("glints.fadePt") * fxScale), forAttribute: "a_box")
    }

    /// In drawRoomLight(), on each "shaft" node.
    func swayShaft(_ n: SKSpriteNode, seed: Int) {
        guard let fx, fx.has(.sway) else { return }
        n.shader = fx.sway
        n.setValue(ShaderPack.rect(n.texture), forAttribute: "a_rect")
        n.setValue(ShaderPack.v4(fx.d("sway.lean"), Double(seed) * 1.9 + 0.4, fx.d("sway.breath"), 0), forAttribute: "a_sway")
    }

    /// Seconds since the boss of this level fell, or nil. The sim stands still under the Freed! card, so its clock counts there.
    var bossFallAge: Double? {
        if let c = game.card { return c.kind == .freed ? Double(c.f) / game.k.fps : nil }
        guard let f = game.flags["bossDown"], f > 1 else { return nil }          // Old Sack only sets 1
        let age = Double(game.frame) - f
        return age >= 0 && age < 10 * game.k.fps ? age / game.k.fps : nil
    }

    private func floodNow() -> (grey: Double, reach: Double, glow: Double)? {
        guard let fx, fx.has(.flood), let age = bossFallAge else { return nil }
        let f = ShaderPack.flood(age: age, dryS: fx.d(settings.reduceFlashing ? "flood.calmDryS" : "flood.dryS"), holdS: fx.d("flood.holdS"), runS: fx.d("flood.runS"))
        return f.grey > 0 ? f : nil
    }

    /// In drawFreed(): the card waits for the colour. Seconds to take off the card's clock, or nil while it is too early.
    func freedCardDelay(_ card: Card) -> Double? {
        guard let fx, fx.has(.flood) else { return 0 }
        let s = fx.d(settings.reduceFlashing ? "flood.calmDryS" : "flood.dryS") + fx.d("flood.holdS") + fx.d("flood.runS")
        return Double(card.f) / game.k.fps < s ? nil : s
    }

    /// Last thing in render(), before stepFilm(). One pass for the scene, never two: Film's, or the plain one.
    func stepRoom() {
        guard let fx else { return }
        var room = ShaderPack.Room()
        let k = Double(sc) * Double(camera2.xScale), over = game.card?.kind == .opening || game.card?.kind == .title
        if !over {
            if fx.has(.drain) { room.hush = max(0, (game.hushX - game.camX) * Double(sc)) }
            for e in game.ents where !e.hidden && !e.dead {
                switch e.k {
                case .crackle where e.state != .crSleep && e.state != .crFreed:
                    let p = onScreen((e.x0 + e.x1) / 2, e.y1 - 0.1)
                    if fx.has(.heat) { room.heat.append((Double(p.x), Double(p.y), (e.x1 - e.x0) * 0.62 * k, fx.d("heat.bossKL") * k)) }
                case .glass:
                    let a = onScreen(e.x0, (e.spec["floorY"].num ?? 0)), b = onScreen(e.x1, (e.spec["floorY"].num ?? 0) + fx.d("water.glassKL"))
                    if fx.has(.water) && b.x > 0 && a.x < size.width { room.water = (Double(a.x), Double(a.y), Double(b.x), Double(b.y)) }
                default: break
                }
            }
            // The lit burners share one column: they stand side by side.
            let lit = game.ents.filter { $0.k == .l3burner && $0.state == .burnerHot && !$0.hidden }
            if fx.has(.heat), let l = lit.map(\.x0).min(), let r = lit.map(\.x1).max() {
                let p = onScreen((l + r) / 2, 0.35)
                room.heat.append((Double(p.x), Double(p.y), ((r - l) / 2 + 0.35) * k, fx.d("heat.burnerKL") * k))
            }
            if let f = floodNow() {
                let boss = game.ents.filter { $0.def.boss && !$0.hidden }.max { $0.maxHp < $1.maxHp }      // not the tray
                let p = boss.map { onScreen(($0.x0 + $0.x1) / 2, ($0.y0 + $0.y1) / 2) } ?? CGPoint(x: size.width / 2, y: size.height / 2)
                let far = Double(hypot(max(p.x, size.width - p.x), max(p.y, size.height - p.y))) + (fx.d("flood.roughPt") + fx.d("flood.softPt")) * fxScale
                // The radius starts well below nothing, so that not even the middle has colour until it runs.
                room.flood = (Double(p.x), Double(p.y), f.reach * (far + 60 * fxScale) - 60 * fxScale, f.grey, settings.reduceFlashing ? 0 : f.glow * fx.d("flood.glow"))
            }
        }
        if settings.film != .off {
            if let shader { fx.show(room, on: shader, simT: game.simT, scale: fxScale) }
            return
        }
        // Film is off: the pass is there only while it is needed.
        if room.active && fx.enabled {
            let plain = fx.plainRoom
            plain.uniformNamed("u_size")?.vectorFloat2Value = vector_float2(Float(size.width), Float(size.height))
            plain.uniformNamed("u_cam")?.vectorFloat2Value = vector_float2(Float(wrapped(game.camX)), Float(wrapped(game.camBottom)))
            plain.uniformNamed("u_tile")?.floatValue = Float(220 * fxScale)
            fx.show(room, on: plain, simT: game.simT, scale: fxScale)
            if shader !== plain { shader = plain }
            if !shouldEnableEffects { shouldEnableEffects = true }
        } else if shader === fx.plainRoom {
            shader = nil
            shouldEnableEffects = false
        }
    }

    /// The iris, in the overlay over the HUD. `shut` 0 is open and 1 is black. It closes on the pair.
    /// Reduce shake (or Reduce Motion) gets a plain fade.
    func drawIris(_ shut: Double) {
        guard let fx, fx.has(.iris), shut > 0 else { return }
        let w = Double(size.width), h = Double(size.height), still = settings.reduceShake || UIAccessibility.isReduceMotionEnabled
        let n = place("iris", ShaderPack.field, hud, x: w / 2, y: h / 2, w: w, h: h, z: 400, alpha: still ? CGFloat(min(1, shut)) : 1)
        n.shader = fx.iris
        // Where drawPlayer() has the pair: the sneeze carries them off to the right.
        let p = onScreen(game.p.x + game.sneezeU * t.d("combat.sack.sneeze.carryKL"), game.p.y + game.k.bodyH * 0.5), x = min(max(Double(p.x), 0), w), y = min(max(Double(p.y), 0), h)
        let ragged = fx.d("iris.ragged"), far = hypot(max(x, w - x), max(y, h - y)) / (1 - ragged / 2)
        n.setValue(ShaderPack.v4(w, h, x, y), forAttribute: "a_box")
        n.setValue(ShaderPack.v4(still ? -2 : far * ShaderPack.iris(shut) - (shut >= 1 ? 2 : 0), ragged, 0.31, 1), forAttribute: "a_iris")
    }

    /// How shut the iris is now, from clocks the game already has: open on the first moments of play, shut over the end of
    /// the sneeze that leaves Level 1. Nothing waits for it.
    func irisNow() -> Double {
        guard let fx, fx.has(.iris) else { return 0 }
        let s = fx.d("iris.s")
        if let c = game.card {
            guard c.kind == .sneeze else { return 0 }
            return max(0, min(1, 1 - (Double(game.k.sneezeF - c.f) / game.k.fps - 0.05) / s))
        }
        let age = Double(game.frame) / game.k.fps
        return game.restarts == 0 && age < s ? 1 - age / s : 0
    }
}
