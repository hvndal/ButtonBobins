// CelFilter.fsh  -  1930s cel filter v2 for SpriteKit (ButtonBobbin iOS)
//
// Usage: put the whole scene's content under one SKEffectNode (shouldRasterize = true)
// and assign this shader, or set scene.shader if the scene itself is the effect node.
//
//   let fx = SKEffectNode()
//   fx.shouldRasterize = true
//   fx.shader = SKShader(fileNamed: "CelFilter")
//   fx.shader?.uniforms = [
//     SKUniform(name: "u_strength", float: 1.0),
//     SKUniform(name: "u_time", float: 0.0),
//     SKUniform(name: "u_size", vectorFloat2: vector_float2(Float(size.width), Float(size.height)))
//   ]
//   // move existing children of the scene into fx, add fx to the scene
//   // in update(_:): fx.shader?.uniformNamed("u_time")?.floatValue = Float(currentTime)
//
// SpriteKit provides v_tex_coord and u_texture. u_time drives grain shimmer.

void main() {
    float s = u_strength;
    vec2 uv = v_tex_coord;
    vec2 n = uv * 2.0 - 1.0;
    float r = length(n) / 1.41421;

    float edge = pow(clamp((r - 0.25) / 0.75, 0.0, 1.0), 1.3);
    vec2 off = n * 0.0042 * s * edge;
    vec4 base = texture2D(u_texture, uv);
    vec3 col;
    col.r = texture2D(u_texture, clamp(uv + off, 0.0, 1.0)).r;
    col.g = base.g;
    col.b = texture2D(u_texture, clamp(uv - off, 0.0, 1.0)).b;

    float lift = 0.055 * s;
    col = col * (1.0 - lift - 0.02) + lift;
    col = col + 0.16 * s * (col - 0.5) * (1.0 - abs(2.0 * col - 1.0));
    col = clamp(col, 0.0, 1.0);

    float L = dot(col, vec3(0.299, 0.587, 0.114));
    float sw = pow(1.0 - L, 1.5);
    float hw = pow(L, 1.4);
    float mw = pow(clamp(1.0 - abs(L - 0.5) * 2.0, 0.0, 1.0), 1.2);
    col += s * (vec3(-0.085, -0.030, 0.105) * sw
              + vec3( 0.070,  0.022, -0.030) * mw * 0.8
              + vec3( 0.105,  0.050, -0.095) * hw);
    float g = (col.r + col.g + col.b) / 3.0;
    col = g + (col - g) * (1.0 + 0.22 * s);
    col.r *= 1.0 + 0.035 * s;
    col.b *= 1.0 - 0.02 * s;
    col = clamp(col, 0.0, 1.0);

    float bloom = 0.0;
    vec2 px = 1.0 / max(u_size, vec2(1.0));
    for (int i = 0; i < 12; i++) {
        float a = float(i) * 0.5236;
        vec2 d1 = vec2(cos(a), sin(a));
        vec3 c1 = texture2D(u_texture, uv + d1 * px * 6.0).rgb;
        vec3 c2 = texture2D(u_texture, uv + d1 * px * 18.0).rgb;
        bloom += 0.55 * pow(clamp((dot(c1, vec3(0.299, 0.587, 0.114)) - 0.58) / 0.42, 0.0, 1.0), 1.4)
               +  0.75 * pow(clamp((dot(c2, vec3(0.299, 0.587, 0.114)) - 0.58) / 0.42, 0.0, 1.0), 1.4);
    }
    bloom /= 12.0;
    vec3 halo = clamp(vec3(bloom, bloom * 0.62, bloom * 0.30) * 0.95 * s, 0.0, 1.0);
    col = 1.0 - (1.0 - col) * (1.0 - halo);

    float grain = fract(sin(dot(floor(uv * u_size) + floor(u_time * 15.0) * 17.0, vec2(127.1, 311.7))) * 43758.5453) - 0.5;
    float lm = (col.r + col.g + col.b) / 3.0;
    col += grain * 0.11 * s * (1.0 - abs(lm - 0.5) * 1.1);

    float vig = 1.0 - 0.52 * s * pow(clamp((r - 0.38) / 0.62, 0.0, 1.0), 1.7);
    col *= vig;
    col.b *= 1.0 - 0.06 * s * clamp((r - 0.5) / 0.5, 0.0, 1.0);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), base.a);
}
