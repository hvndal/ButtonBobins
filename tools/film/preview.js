// Runs the film shader of ButtonBobbin/Game/Scene/Film.swift over pictures, in WebGL, where there is no Mac: it proves that
// the shader compiles and shows what it does. WebGL is not SpriteKit, so the app on a device has the last word.
//   BB_FILM_DUMP=/tmp/film swift test --filter FilmTests/testDump      the numbers and tiles, from Core/FilmLook.swift
//   node tools/film/preview.js /tmp/film <out dir> <picture>...        <name>-off, -soft, -full.png and -soft-boil.png
// A picture is a landscape screen with the film off. --turn for a portrait one from the simulator. --frame n picks the film frame.
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const args = process.argv.slice(2);
const turn = args.includes('--turn') && args.splice(args.indexOf('--turn'), 1).length > 0;
const at = args.indexOf('--frame'), frame = at < 0 ? 4 : Number(args.splice(at, 2)[1]);
const [dump, out, ...pictures] = args;
const ROOT = path.resolve(__dirname, '../..');

/** The GLSL in Film.swift, with the numbers Swift would put in. */
function source(taps) {
  const code = fs.readFileSync(path.join(ROOT, 'ButtonBobbin/Game/Scene/Film.swift'), 'utf8').match(/"""\n([\s\S]*?)\n\s*"""/)[1];
  return code.replace(/\\\(taps\)/g, String(taps)).replace(/\\\(turnCos\(taps\)\)/g, Math.cos(2 * Math.PI / taps).toFixed(5))
    .replace(/\\\(turnSin\(taps\)\)/g, Math.sin(2 * Math.PI / taps).toFixed(5));
}

const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#endif
varying vec2 v_tex_coord;
uniform sampler2D u_texture, u_field, u_grain;
uniform vec2 u_size, u_cam, u_weave, u_seed;
uniform vec3 u_boil, u_speck1, u_speck2;
uniform float u_tile, u_grit, u_grade, u_neutral, u_paint, u_halo, u_grit_amount, u_vignette, u_scratch;
`;

async function paint({ url, turn, head, body, tiles, uniforms }) {
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas');
  c.width = turn ? img.height : img.width; c.height = turn ? img.width : img.height;
  const flat = document.createElement('canvas'); flat.width = c.width; flat.height = c.height;
  const g2 = flat.getContext('2d');
  if (turn) { g2.translate(0, c.height); g2.rotate(-Math.PI / 2); }
  g2.drawImage(img, 0, 0);
  if (!uniforms) return flat.toDataURL('image/png');
  const g = c.getContext('webgl', { preserveDrawingBuffer: true, alpha: false });
  const prog = g.createProgram();
  for (const [type, text] of [[g.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v_tex_coord; void main() { v_tex_coord = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }'], [g.FRAGMENT_SHADER, head + body]]) {
    const s = g.createShader(type); g.shaderSource(s, text); g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error('shader: ' + g.getShaderInfoLog(s));
    g.attachShader(prog, s);
  }
  g.linkProgram(prog); g.useProgram(prog);
  g.viewport(0, 0, c.width, c.height);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const p = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
  const load = (unit, name, fill) => {
    g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture()); fill();
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR);
    g.uniform1i(g.getUniformLocation(prog, name), unit);
  };
  for (const [i, t] of tiles.entries()) load(i + 1, t.name, () => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, t.side, t.side, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(t.bytes)));
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
  load(0, 'u_texture', () => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, flat));
  const size = [390 * c.width / c.height, 390];
  for (const [name, v] of Object.entries({ ...uniforms, u_size: size })) {
    const l = g.getUniformLocation(prog, name);
    if (Array.isArray(v)) g['uniform' + v.length + 'fv'](l, v); else g.uniform1f(l, v);
  }
  g.drawArrays(g.TRIANGLES, 0, 3);
  if (g.getError()) throw new Error('WebGL error');
  return c.toDataURL('image/png');
}

(async () => {
  let pw;
  try { pw = require('playwright'); } catch (e) { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
  const film = JSON.parse(fs.readFileSync(path.join(dump, 'film.json'), 'utf8'));
  const native = JSON.parse(fs.readFileSync(path.join(ROOT, 'tuning/tuning.json'), 'utf8')).film.native;
  const tiles = ['field', 'grain'].map(n => { const b = fs.readFileSync(path.join(dump, n + '.rgba')); return { name: 'u_' + n, side: Math.sqrt(b.length / 4), bytes: [...b] }; });
  fs.mkdirSync(out, { recursive: true });
  const browser = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  for (const file of pictures) {
    const url = 'data:image/png;base64,' + fs.readFileSync(file).toString('base64');
    const shots = { off: null, soft: ['soft', frame], full: ['full', frame], 'soft-boil': ['soft', frame + 1] };
    for (const [name, pick] of Object.entries(shots)) {
      let uniforms = null, taps = 6;
      if (pick) {
        const { taps: n, frames, ...rest } = film[pick[0]];
        taps = n;
        uniforms = { ...rest, ...frames[pick[1]], u_cam: [137, 0], u_tile: native.tilePt, u_grit: native.grainTilePt };
      }
      const data = await page.evaluate(paint, { url, turn, head: HEAD, body: source(taps), tiles, uniforms });
      const to = path.join(out, path.basename(file, path.extname(file)) + '-' + name + '.png');
      fs.writeFileSync(to, Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'));
      console.log(to);
    }
  }
  await browser.close();
})().catch(e => { console.error(e.message || e); process.exit(1); });
