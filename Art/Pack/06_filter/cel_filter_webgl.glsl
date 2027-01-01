// cel_filter_webgl.glsl  -  1930s cel filter v2 (fragment shader)
// For web-playtest, which renders with the Canvas 2D API (getContext('2d')).
// Use this on a WebGL overlay canvas placed on top of the 2D game canvas.
//
// Drop-in notes for web-playtest:
//  1. Put a second <canvas id="celOverlay"> over the game canvas (same size,
//     position:absolute, pointer-events:none).
//  2. Each frame, after game.js finishes drawing, upload the 2D canvas to the
//     overlay as a texture: gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
//     gl.UNSIGNED_BYTE, gameCanvas). texImage2D accepts a canvas directly.
//  3. Draw a full-screen quad with this fragment shader. Pass u_time in seconds
//     so the grain shimmers every frame or two (u_time = Math.floor(t*15)/15).
//  4. Hide the original 2D canvas visually (visibility) but keep it as the
//     draw target. If WebGL is unavailable, fall back to CSS:
//     filter: sepia(.18) saturate(1.2) contrast(1.08) on the game canvas, plus
//     a vignette div (radial-gradient) and a tiled noise PNG at ~6% opacity.
//  5. u_strength 1.0 matches cel_filter_v2.py. Lower it for menus if wanted.

precision mediump float;
uniform sampler2D u_texture;
uniform vec2  u_resolution;   // canvas size in pixels
uniform float u_time;         // seconds
uniform float u_strength;     // 1.0 = full distinct look
varying vec2 v_texCoord;      // 0..1

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

void main() {
  float s = u_strength;
  vec2 uv = v_texCoord;
  vec2 n = uv * 2.0 - 1.0;                  // -1..1 from centre
  float r = length(n) / 1.41421;

  // chromatic aberration, stronger toward edges
  float edge = pow(clamp((r - 0.25) / 0.75, 0.0, 1.0), 1.3);
  vec2 off = n * 0.0042 * s * edge;
  vec3 col;
  col.r = texture2D(u_texture, clamp(uv + off, 0.0, 1.0)).r;
  col.g = texture2D(u_texture, uv).g;
  col.b = texture2D(u_texture, clamp(uv - off, 0.0, 1.0)).b;

  // matte lifted blacks + soft S-curve
  float lift = 0.055 * s;
  col = col * (1.0 - lift - 0.02) + lift;
  col = col + 0.16 * s * (col - 0.5) * (1.0 - abs(2.0 * col - 1.0));
  col = clamp(col, 0.0, 1.0);

  // 3-strip Technicolor separation
  float L = luma(col);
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

  // warm halation: cheap 12-tap ring blur of bright areas
  float bloom = 0.0;
  vec2 px = 1.0 / u_resolution;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5236;
    vec2 d1 = vec2(cos(a), sin(a));
    vec3 c1 = texture2D(u_texture, uv + d1 * px * 6.0).rgb;
    vec3 c2 = texture2D(u_texture, uv + d1 * px * 18.0).rgb;
    bloom += 0.55 * pow(clamp((luma(c1) - 0.58) / 0.42, 0.0, 1.0), 1.4)
           +  0.75 * pow(clamp((luma(c2) - 0.58) / 0.42, 0.0, 1.0), 1.4);
  }
  bloom /= 12.0;
  vec3 halo = clamp(vec3(bloom, bloom * 0.62, bloom * 0.30) * 0.95 * s, 0.0, 1.0);
  col = 1.0 - (1.0 - col) * (1.0 - halo);

  // 35mm grain, strongest in midtones, shimmering over time
  float grain = hash(floor(uv * u_resolution) + floor(u_time * 15.0) * 17.0) - 0.5;
  float lm = (col.r + col.g + col.b) / 3.0;
  col += grain * 0.11 * s * (1.0 - abs(lm - 0.5) * 1.1);

  // projector vignette, corners kept warm
  float vig = 1.0 - 0.52 * s * pow(clamp((r - 0.38) / 0.62, 0.0, 1.0), 1.7);
  col *= vig;
  col.b *= 1.0 - 0.06 * s * clamp((r - 0.5) / 0.5, 0.0, 1.0);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
