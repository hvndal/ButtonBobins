import SpriteKit
import UIKit

/// The film look: one pass over the finished world that makes drawings from many hands read as one hand-made cartoon.
/// Lines boil a little on twos, paint lies thick and thin, then grain, a warm print, a soft glow round the lights, a
/// vignette, gate weave and the odd speck. The HUD, captions and cards are in the scene above and are never filmed.
/// Numbers: tuning.json "film". When and where: Core/FilmLook.swift. Cost: docs/film-look.md.
///
/// Everything is in main(): SpriteKit turns this into Metal, where other functions cannot see the uniforms.
/// tools/film/preview.js compiles it on any machine.
enum Film {
    static func source(taps: Int) -> String { """
    void main() {
        vec2 pt = v_tex_coord * u_size;
        vec2 cell = (pt + u_cam) / u_tile;
        // The line: this drawing's bend of the picture, fixed to the world so that it does not swim when the camera moves.
        vec2 bend = texture2D(u_field, fract(cell + u_boil.xy)).rg - 0.5;
        vec2 uv = clamp(v_tex_coord + (bend * 2.0 * u_boil.z + u_weave) / u_size, 0.0, 1.0);
        vec4 base = texture2D(u_texture, uv);
        vec3 col = base.rgb;
        vec3 grey = vec3(0.299, 0.587, 0.114);
        vec3 dice = texture2D(u_grain, fract(pt / u_grit + u_seed)).rgb;

        // Cel paint, a little thick and thin. Light only, so a colour keeps its hue and the Hush stays grey.
        float body = texture2D(u_field, fract(cell * 0.73)).b - 0.5;
        col *= 1.0 + body * u_paint;

        // A matte print: blacks stay where the paint has them, a soft S, cool shadows and warm lights. Grey takes little of it (the Hush must
        // read grey) and pale aqua takes no warmth (Bobbin must stand off water and steam).
        float L = dot(col, grey);
        float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
        float cool = clamp((col.b - col.r) * 6.0, 0.0, 1.0) * smoothstep(0.65, 0.8, L);
        float lift = 0.012 * u_grade;
        col = col * (1.0 - lift - 0.02 * u_grade) + lift;
        col = clamp(col + 0.16 * u_grade * (col - 0.5) * (1.0 - abs(2.0 * col - 1.0)), 0.0, 1.0);
        L = dot(col, grey);
        float dark = 1.0 - L;
        float mid = clamp(1.0 - abs(L - 0.5) * 2.0, 0.0, 1.0);
        vec3 tone = vec3(-0.050, -0.022, 0.050) * dark * dark
                  + vec3(0.056, 0.018, -0.024) * mid
                  + vec3(0.060, 0.028, -0.055) * L * L * (1.0 - cool);
        col += u_grade * mix(u_neutral, 1.0, smoothstep(0.05, 0.22, sat)) * tone;
        float g = (col.r + col.g + col.b) / 3.0;
        col = clamp(g + (col - g) * (1.0 + 0.10 * u_grade), 0.0, 1.0);

        // Halation: light creeping into the film round bright things. The ring is turned and stretched by the grain, so a
        // few looks make a soft glow and never a second copy.
        if (u_halo > 0.0) {
            float turn = dice.g * 6.28318;
            vec2 d = vec2(cos(turn), sin(turn)) * (3.0 + 10.0 * dice.b) * u_size.y / 390.0 / u_size;
            float glow = 0.0;
            for (int i = 0; i < \(taps); i++) {
                float lum = clamp((dot(texture2D(u_texture, clamp(uv + d, 0.0, 1.0)).rgb, grey) - 0.62) / 0.38, 0.0, 1.0);
                glow += lum * lum;
                d = vec2(d.x * \(turnCos(taps)) - d.y * \(turnSin(taps)) * u_size.y / u_size.x, d.x * \(turnSin(taps)) * u_size.x / u_size.y + d.y * \(turnCos(taps)));
            }
            vec3 halo = vec3(1.0, 0.66, 0.36) * glow / \(taps).0 * u_halo * (1.0 - cool);
            col = 1.0 - (1.0 - col) * (1.0 - clamp(halo, 0.0, 1.0));
        }

        // Grain, strongest in the middle tones.
        col += (dice.r - 0.5) * 0.16 * u_grit_amount * (1.0 - abs(dot(col, grey) - 0.5) * 1.1);

        // A speck of dust or two, ragged at the edge, and a thin broken scratch.
        float s1 = length(pt - u_speck1.xy) + (dice.g - 0.5) * 0.8;
        float s2 = length(pt - u_speck2.xy) + (dice.b - 0.5) * 0.8;
        float dirt = max(1.0 - smoothstep(u_speck1.z - 0.4, u_speck1.z + 0.4, s1), 1.0 - smoothstep(u_speck2.z - 0.4, u_speck2.z + 0.4, s2));
        col = mix(col, vec3(0.13, 0.09, 0.07), 0.6 * dirt);
        float hair = 1.0 - smoothstep(0.2, 0.7, abs(pt.x - u_scratch - bend.x * 2.0));
        col = mix(col, vec3(0.93, 0.87, 0.74), 0.28 * hair * step(0.45, body + 0.5));

        // The lamp is weaker at the corners, and the paper behind it all is cream: no pure white.
        vec2 n = v_tex_coord * 2.0 - 1.0;
        float corner = clamp(dot(n, n) * 0.5 - 0.16, 0.0, 1.0);
        col = clamp(col, 0.0, 1.0) * (1.0 - 0.52 * u_vignette * corner);
        col *= mix(vec3(1.0), vec3(0.992, 0.978, 0.950), min(1.0, u_grade * 2.0));
        gl_FragColor = vec4(col, base.a);
    }
    """ }

    private static func turnCos(_ taps: Int) -> String { String(format: "%.5f", cos(2 * Double.pi / Double(taps))) }
    private static func turnSin(_ taps: Int) -> String { String(format: "%.5f", sin(2 * Double.pi / Double(taps))) }

    @MainActor private static let field = tile(FilmLook.fieldTile(), FilmLook.fieldSide)
    @MainActor private static let grain = tile(FilmLook.grainTile(), FilmLook.grainSide)

    private static func tile(_ bytes: [UInt8], _ side: Int) -> SKTexture {
        let texture = SKTexture(data: Data(bytes), size: CGSize(width: side, height: side))
        texture.filteringMode = .linear
        return texture
    }

    @MainActor
    static func shader(_ look: FilmLook, size: CGSize, tuning: JSONValue) -> SKShader {
        func number(_ name: String, _ value: Double) -> SKUniform { SKUniform(name: name, float: Float(value)) }
        func pair(_ name: String) -> SKUniform { SKUniform(name: name, vectorFloat2: vector_float2(0, 0)) }
        func triple(_ name: String) -> SKUniform { SKUniform(name: name, vectorFloat3: vector_float3(0, 0, 0)) }
        let scale = Double(size.height) / tuning.d("film.native.refHeightPt")
        let shader = SKShader(source: source(taps: look.taps))
        shader.uniforms = [
            SKUniform(name: "u_field", texture: field), SKUniform(name: "u_grain", texture: grain),
            SKUniform(name: "u_size", vectorFloat2: vector_float2(Float(size.width), Float(size.height))),
            number("u_tile", tuning.d("film.native.tilePt") * scale), number("u_grit", tuning.d("film.native.grainTilePt") * scale),
            number("u_grade", look.grade), number("u_neutral", look.neutralTint), number("u_paint", look.paint),
            number("u_halo", look.halo), number("u_grit_amount", look.grain), number("u_vignette", look.vignette),
            number("u_scratch", FilmLook.Frame.away),
            pair("u_cam"), pair("u_weave"), pair("u_seed"), triple("u_boil"), triple("u_speck1"), triple("u_speck2"),
        ]
        return shader
    }
}

extension GameScene {

    /// The filter is the shader of the whole scene. What must stay crisp is in `overlay`.
    func layoutFilm() {
        if settings.film == .off { film = nil; shader = nil; shouldEnableEffects = false; return }
        let look = FilmLook(tuning: t, level: settings.film.rawValue, height: Double(size.height), calm: settings.reduceFlashing,
                            still: settings.reduceShake || UIAccessibility.isReduceMotionEnabled)
        film = look
        shader = Film.shader(look, size: size, tuning: t)
        shouldEnableEffects = true
    }

    /// Puts this moment's drawing, grain, weave and dust in the shader.
    func stepFilm() {
        guard let shader, let look = film else { return }
        let f = look.frame(at: last, width: Double(size.width), height: Double(size.height))
        func set(_ name: String, _ x: Double, _ y: Double) { shader.uniformNamed(name)?.vectorFloat2Value = vector_float2(Float(x), Float(y)) }
        func set(_ name: String, _ x: Double, _ y: Double, _ z: Double) {
            shader.uniformNamed(name)?.vectorFloat3Value = vector_float3(Float(x), Float(y), Float(z))
        }
        // The tiles lie on the world. Whole turns of the slower of the two samples are dropped to keep the numbers small.
        let turn = t.d("film.native.tilePt") * Double(size.height) / t.d("film.native.refHeightPt") * 100
        set("u_cam", (game.camX * Double(sc)).truncatingRemainder(dividingBy: turn), (game.camBottom * Double(sc)).truncatingRemainder(dividingBy: turn))
        set("u_boil", f.boilX, f.boilY, look.boil)
        set("u_seed", f.grainX, f.grainY)
        set("u_weave", f.weaveX, f.weaveY)
        set("u_speck1", f.specks[0][0], f.specks[0][1], f.specks[0][2])
        set("u_speck2", f.specks[1][0], f.specks[1][1], f.specks[1][2])
        shader.uniformNamed("u_scratch")?.floatValue = Float(f.scratch)
    }

    /// Lets go of the glow on a device that cannot keep up. A simulator is always slow and always shows it all.
    func watchFilm(_ seconds: Double) {
        #if !targetEnvironment(simulator)
        if film?.keepsUp(frameMs: seconds * 1000) == false { shader?.uniformNamed("u_halo")?.floatValue = 0 }
        #endif
    }
}
