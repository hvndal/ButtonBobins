/* Button & Bobbin browser playtest: the old-cartoon film filter (render only; the sim never sees it).
 * The shader starts from Art/Pack/06_filter/cel_filter_webgl.glsl (the owner's art pack, commit 2be086a): chroma fringe, lifted blacks,
 * warm Technicolor grade, halation, grain, vignette; dust specks, scratches and gate weave are added. Numbers: tuning.json "film".
 * A WebGL canvas sits straight after the game canvas (no z-index: under the touch discs and menus) and redraws the game picture through it.
 * Where the game canvas cannot be read (file://) or there is no WebGL, a CSS filter and a vignette stand in.
 */
(function () {
  'use strict';
  var CFG = window.BB_TUNING && window.BB_TUNING.film;
  var info = { level: 'off', path: 'off', grainFrame: 0, weave: [0, 0], width: 0, height: 0 };
  var cv = null, gl = null, loc = null, broken = false, vig = null, cssLevel = '';

  var VS = 'attribute vec2 p; varying vec2 v; void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
  function fragment() {
    return [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
      '#define TAPS ' + (CFG.bloomTaps | 0),
      'uniform sampler2D tex; uniform vec2 res, weave; uniform float seed, grade, vignette, chroma, halo, grain, neutral, scratch;',
      'uniform vec3 speck[4]; varying vec2 v;',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }',
      'float glow(vec2 p) { return pow(clamp((luma(texture2D(tex, p).rgb) - 0.58) / 0.42, 0.0, 1.0), 1.4); }',
      'void main() {',
      '  vec2 uv = v + weave, n = v * 2.0 - 1.0;',
      '  float r = length(n) / 1.41421;',
      '  vec2 off = n * 0.0042 * chroma * pow(clamp((r - 0.25) / 0.75, 0.0, 1.0), 1.3);',
      '  vec3 col = texture2D(tex, uv).rgb;',
      '  float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));',
      // pale aqua (water, tea, suds) takes little warmth, so white Bobbin still stands off it
      '  float cool = clamp((col.b - col.r) * 6.0, 0.0, 1.0) * smoothstep(0.65, 0.8, luma(col));',
      '  col.r = texture2D(tex, uv + off).r; col.b = texture2D(tex, uv - off).b;',
      // matte lifted blacks and a soft S-curve
      '  float lift = 0.055 * grade;',
      '  col = col * (1.0 - lift - 0.02 * grade) + lift;',
      '  col = clamp(col + 0.16 * grade * (col - 0.5) * (1.0 - abs(2.0 * col - 1.0)), 0.0, 1.0);',
      // three-strip split tone, held back on grey pixels so the Hush stays grey
      '  float L = luma(col);',
      '  vec3 tone = vec3(-0.085, -0.030, 0.105) * pow(1.0 - L, 1.5)',
      '    + vec3(0.056, 0.018, -0.024) * pow(clamp(1.0 - abs(L - 0.5) * 2.0, 0.0, 1.0), 1.2)',
      '    + vec3(0.105, 0.050, -0.095) * pow(L, 1.4) * (1.0 - cool);',
      '  col += grade * mix(neutral, 1.0, smoothstep(0.05, 0.22, sat)) * tone;',
      '  float g = (col.r + col.g + col.b) / 3.0;',
      '  col = clamp(g + (col - g) * (1.0 + 0.22 * grade), 0.0, 1.0);',
      // warm halation: two rings, turned and stretched per pixel so a few taps read as a soft glow, never as second copies
      '  vec2 at = floor(v * res);',
      '  float bloom = 0.0, turn = hash(at + seed), reach = 0.4 + 0.6 * hash(at.yx + 7.0);',
      '  for (int i = 0; i < TAPS; i++) {',
      '    float a = (float(i) + turn) * 6.28318 / float(TAPS);',
      '    vec2 d = vec2(cos(a), sin(a)) * reach / res * res.y / 390.0;',
      '    bloom += 0.55 * glow(uv + d * 5.0) + 0.75 * glow(uv - d * 11.0);',
      '  }',
      '  vec3 h = clamp(vec3(1.0, 0.62, 0.30) * (bloom / float(TAPS)) * 0.95 * halo * (1.0 - cool), 0.0, 1.0);',
      '  col = 1.0 - (1.0 - col) * (1.0 - h);',
      // grain, strongest in the midtones
      '  col += (hash(at + seed * 17.0) - 0.5) * 0.11 * grain * (1.0 - abs(luma(col) - 0.5) * 1.1);',
      // dust specks (x, y in px, radius) and one thin broken scratch (x in px, or off the screen)
      '  for (int i = 0; i < 4; i++) {',
      '    float d = length(at - speck[i].xy) + (hash(floor(at / 2.0) + seed) - 0.5) * 2.0;',
      '    col = mix(col, vec3(0.10, 0.07, 0.05), 0.75 * (1.0 - step(speck[i].z, d)));',
      '  }',
      '  float line = 1.0 - step(0.8, abs(at.x - scratch - sin(v.y * 9.0 + seed)));',
      '  col = mix(col, vec3(0.93, 0.87, 0.72), 0.35 * line * step(0.3, hash(vec2(floor(v.y * 23.0), seed))));',
      // projector vignette, corners kept warm
      '  col *= 1.0 - 0.52 * vignette * pow(clamp((r - 0.38) / 0.62, 0.0, 1.0), 1.7);',
      '  col.b *= 1.0 - 0.06 * vignette * clamp((r - 0.5) / 0.5, 0.0, 1.0);',
      '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
      '}'
    ].join('\n');
  }

  function place(el, game) {
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;';
    game.parentNode.insertBefore(el, game.nextSibling);
    return el;
  }

  // One try. Without force, a software renderer is refused (the CSS path is cheaper there).
  function setup(game, force) {
    var c = document.createElement('canvas');
    var g = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: !force });
    if (!g) return false;
    var ext = !force && g.getExtension('WEBGL_debug_renderer_info');
    if (!force && /swiftshader|llvmpipe|softpipe|software/i.test(g.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : g.RENDERER))) return false;
    var prog = g.createProgram();
    [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fragment()]].forEach(function (s) {
      var sh = g.createShader(s[0]); g.shaderSource(sh, s[1]); g.compileShader(sh); g.attachShader(prog, sh);
    });
    g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) return false;
    g.useProgram(prog);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);   // one triangle over the screen
    var p = g.getAttribLocation(prog, 'p');
    g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); });
    [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); });
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    loc = {};
    ['res', 'weave', 'seed', 'grade', 'vignette', 'chroma', 'halo', 'grain', 'neutral', 'scratch', 'speck'].forEach(function (n) {
      loc[n] = g.getUniformLocation(prog, n);
    });
    c.addEventListener('webglcontextlost', function () { broken = true; c.style.display = 'none'; });
    gl = g; cv = place(c, game);
    return true;
  }

  // A fixed pseudo-random number per (frame, slot): the same sim clock gives the same dust.
  function rnd(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }

  function drawGl(game, f, t, o) {
    var cssW = parseFloat(game.style.width) || game.width, k = Math.min(1, CFG.maxDpr * cssW / game.width);
    var w = Math.max(1, Math.round(game.width * k)), h = Math.max(1, Math.round(game.height * k)), px = w / cssW;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    var n = Math.floor(t * CFG.grainFps), seed = o.freeze ? 0 : n % 89;
    var wx = o.still ? 0 : f.weavePx * (0.7 * Math.sin(t * 7.3) + 0.3 * (rnd(n, 1) - 0.5));
    var wy = o.still ? 0 : f.weavePx * (0.7 * Math.sin(t * 9.1 + 1) + 0.3 * (rnd(n, 2) - 0.5));
    var specks = new Float32Array(12);
    for (var i = 0; i < 4; i++) {
      var on = i < f.dust && rnd(seed, 10 + i) < 0.6;
      specks[i * 3] = on ? rnd(seed, 20 + i) * w : -99;
      specks[i * 3 + 1] = rnd(seed, 30 + i) * h;
      specks[i * 3 + 2] = (0.8 + 2.2 * rnd(seed, 40 + i)) * px;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, game);   // throws on a tainted canvas
    gl.uniform2f(loc.res, w, h);
    gl.uniform2f(loc.weave, wx * px / w, wy * px / h);
    gl.uniform1f(loc.seed, seed);
    gl.uniform1f(loc.grade, f.grade); gl.uniform1f(loc.vignette, f.vignette); gl.uniform1f(loc.chroma, f.chroma);
    gl.uniform1f(loc.halo, f.halo); gl.uniform1f(loc.grain, f.grain); gl.uniform1f(loc.neutral, CFG.neutralTint);
    // A scratch holds for a few grain frames, then moves on.
    var run = Math.floor(n / 3);
    gl.uniform1f(loc.scratch, !o.freeze && rnd(run, 5) < f.scratch * 3 ? Math.round(rnd(run, 6) * w) : -99);
    gl.uniform3fv(loc.speck, specks);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    info.grainFrame = seed; info.weave = [wx, wy]; info.width = w; info.height = h;
  }

  function css(game, level) {
    if (level === cssLevel) return;
    cssLevel = level;
    if (!vig) { if (!level) return; vig = place(document.createElement('div'), game); }
    game.style.filter = level ? CFG[level].css : '';
    vig.style.display = level ? 'block' : 'none';
    if (level) vig.style.background = 'radial-gradient(ellipse at center, rgba(40,22,6,0) 55%, rgba(40,22,6,' + CFG[level].cssVignette + ') 100%)';
  }

  // A slow GPU: when most frames of a window run long under the overlay, the CSS filter takes over for the visit.
  var lastDraw = 0, seen = 0, slow = 0;
  function watch() {
    var now = performance.now(), d = now - lastDraw;
    lastDraw = now;
    if (d < 5 || d > 250) return;   // two draws in one frame, or the tab was away
    if (d > CFG.slowFrameMs) slow++;
    if (++seen < CFG.slowWindow) return;
    if (slow * 2 > seen) broken = true;
    seen = 0; slow = 0;
  }

  // level: 'off', 'soft' or 'full'. t: seconds for the grain. o: freeze (Reduce flashing), still (Reduce shake), force (test override).
  function draw(game, level, t, o) {
    var f = CFG && CFG[level];
    info.level = f ? level : 'off';
    if (!f) { info.path = 'off'; css(game, ''); if (cv) cv.style.display = 'none'; return; }
    if (!broken) {
      try {
        if (!gl && !setup(game, o.force)) broken = true;
        if (!broken && !gl.isContextLost()) {
          drawGl(game, f, t, o);
          cv.style.display = 'block';
          css(game, '');
          info.path = 'webgl';
          if (!o.force) watch();
          return;
        }
      } catch (e) { broken = true; }   // a tainted canvas or a driver that refuses: CSS from here on
    }
    if (cv) cv.style.display = 'none';
    css(game, level);
    info.path = 'css'; info.grainFrame = 0; info.weave = [0, 0];
  }

  window.BB_FILM = {
    draw: draw,
    info: function () { return { level: info.level, path: info.path, grainFrame: info.grainFrame, weave: info.weave.slice(), width: info.width, height: info.height }; }
  };
})();
