import SpriteKit

/// The old-cartoon film filter, from the art pack's CelFilter.fsh (Art/Pack/06_filter): chroma fringe, lifted blacks,
/// three-strip tone, warm halation, grain and vignette, each scaled by the Soft or Full numbers in tuning.json "film".
enum Film {
    static let source = """
    void main() {
        float s = u_grade;
        vec2 uv = v_tex_coord;
        vec2 n = uv * 2.0 - 1.0;
        float r = length(n) / 1.41421;
        float edge = pow(clamp((r - 0.25) / 0.75, 0.0, 1.0), 1.3);
        vec2 off = n * 0.0042 * u_chroma * edge;
        vec4 base = texture2D(u_texture, uv);
        vec3 col;
        col.r = texture2D(u_texture, clamp(uv + off, 0.0, 1.0)).r;
        col.g = base.g;
        col.b = texture2D(u_texture, clamp(uv - off, 0.0, 1.0)).b;
        float lift = 0.055 * s;
        col = col * (1.0 - lift - 0.02 * s) + lift;
        col = clamp(col + 0.16 * s * (col - 0.5) * (1.0 - abs(2.0 * col - 1.0)), 0.0, 1.0);
        float L = dot(col, vec3(0.299, 0.587, 0.114));
        float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
        float keep = mix(0.25, 1.0, smoothstep(0.05, 0.22, sat));
        col += s * keep * (vec3(-0.085, -0.030, 0.105) * pow(1.0 - L, 1.5)
              + vec3(0.056, 0.018, -0.024) * pow(clamp(1.0 - abs(L - 0.5) * 2.0, 0.0, 1.0), 1.2)
              + vec3(0.105, 0.050, -0.095) * pow(L, 1.4));
        float g = (col.r + col.g + col.b) / 3.0;
        col = clamp(g + (col - g) * (1.0 + 0.22 * s), 0.0, 1.0);
        float bloom = 0.0;
        vec2 px = 1.0 / max(u_size, vec2(1.0));
        for (int i = 0; i < 6; i++) {
            float a = float(i) * 1.0472;
            vec2 d = vec2(cos(a), sin(a));
            vec3 c1 = texture2D(u_texture, uv + d * px * 5.0).rgb;
            vec3 c2 = texture2D(u_texture, uv - d * px * 11.0).rgb;
            bloom += 0.55 * pow(clamp((dot(c1, vec3(0.299, 0.587, 0.114)) - 0.58) / 0.42, 0.0, 1.0), 1.4)
                   + 0.75 * pow(clamp((dot(c2, vec3(0.299, 0.587, 0.114)) - 0.58) / 0.42, 0.0, 1.0), 1.4);
        }
        vec3 halo = clamp(vec3(1.0, 0.62, 0.30) * (bloom / 6.0) * 0.95 * u_halo, 0.0, 1.0);
        col = 1.0 - (1.0 - col) * (1.0 - halo);
        float grain = fract(sin(dot(floor(uv * u_size) + u_frame * 17.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        float lm = (col.r + col.g + col.b) / 3.0;
        col += grain * 0.11 * u_grain * (1.0 - abs(lm - 0.5) * 1.1);
        col *= 1.0 - 0.52 * u_vignette * pow(clamp((r - 0.38) / 0.62, 0.0, 1.0), 1.7);
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), base.a);
    }
    """

    @MainActor
    static func shader(size: CGSize, tuning: JSONValue, level: String) -> SKShader {
        let s = SKShader(source: source)
        func amount(_ key: String) -> SKUniform { SKUniform(name: "u_" + key, float: Float(tuning.d("film.\(level).\(key)"))) }
        s.uniforms = ["grade", "chroma", "halo", "grain", "vignette"].map(amount) + [
            SKUniform(name: "u_frame", float: 0),
            SKUniform(name: "u_size", vectorFloat2: vector_float2(Float(size.width), Float(size.height))),
        ]
        return s
    }
}

extension GameScene {

    /// The filter is the shader of the whole scene. What must stay crisp is in `overlay`.
    func layoutFilm() {
        if settings.film == .off { return }
        shader = Film.shader(size: size, tuning: t, level: settings.film.rawValue)
        shouldEnableEffects = true
    }

    /// New grain a few times a second; still with Reduce flashing.
    func stepFilm() {
        guard let film = shader else { return }
        let fps = t.d("film.grainFps")
        film.uniformNamed("u_frame")?.floatValue = settings.reduceFlashing ? 0 : Float(floor(last * fps).truncatingRemainder(dividingBy: 97))
    }
}
