// What the exporters share: the browser build in a headless page, and writing one resource folder.
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const WEB = path.join(ROOT, 'web-playtest');
const PPK = 190;   // pixels per KL of the baked pictures (1080 / 5.832 rounded up)

/** Opens the browser build on one level and gives { page, close }. Needs Playwright with Chromium. */
async function openLevel(level) {
  let pw;
  try { pw = require('playwright'); } catch (e) { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
  // Served over http: a file:// page may not read its own canvases back.
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
  const server = http.createServer((req, res) => {
    const file = path.join(WEB, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(WEB) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 600 } });
  await page.addInitScript(() => {
    let eng;
    Object.defineProperty(window, 'BBENG', {
      configurable: true,
      get() { return eng; },
      set(v) {
        const orig = v.defineKind;
        window.__K = {};
        v.defineKind = (n, d) => { window.__K[n] = d; orig(n, d); };
        eng = v;
      }
    });
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html');
  await page.waitForTimeout(2500);
  await page.evaluate(n => window.BB.start(n, { testMode: true }), level);
  await page.waitForTimeout(2500);
  const painters = [extract('level1.js', 'drawMill'), extract('level1.js', 'ink'), extract('game.js', 'paintCubeFaces')];
  await page.evaluate(require('./page_kit.js'), { level, ppk: PPK, painters });
  return { page, close: async () => { await browser.close(); server.close(); } };
}

function extract(file, name) {
  const m = fs.readFileSync(path.join(WEB, file), 'utf8').match(new RegExp('\\n  function ' + name + '\\([\\s\\S]*?\\n  }\\n'));
  if (!m) throw new Error('no function ' + name + ' in ' + file);
  return m[0];
}

/** Empties what an export owns in a folder. Packages (packs/) are somebody else's and stay. */
function clear(out) {
  for (const d of ['art', 'baked', 'audio', 'art.json']) fs.rmSync(path.join(out, d), { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
}

/** Copies the browser sprites whose manifest name matches. Names must be unique. */
async function copySprites(page, wanted, out, art) {
  const manifest = await page.evaluate(() => window.BB_ART_MANIFEST);
  const seen = {};
  for (const [name, a] of Object.entries(manifest)) {
    if (!wanted.test(name)) continue;
    const base = name + path.extname(a.src);
    if (seen[base]) throw new Error('duplicate art name ' + base);
    seen[base] = true;
    fs.mkdirSync(path.join(out, 'art'), { recursive: true });
    fs.copyFileSync(path.join(WEB, a.src), path.join(out, 'art', base));
    art[name] = { file: 'art/' + base, w: a.w, h: a.h, ref: a.ref || 0, ax: a.ax || 0, ay: a.ay || 0, box: a.box || 0 };
  }
}

/** Runs a paint function in the page (it may use only its argument, the kit of page_kit.js) and saves its pictures. */
async function bake(page, paint, out, art) {
  const baked = await page.evaluate(`(async () => { const X = window.__X; X.out = {}; await (${paint.toString()})(X); return X.out; })()`);
  for (const [name, b] of Object.entries(baked)) {
    const file = 'baked/' + name + '.' + b.ext;
    fs.mkdirSync(path.join(out, 'baked'), { recursive: true });
    fs.writeFileSync(path.join(out, file), Buffer.from(b.url.slice(b.url.indexOf(',') + 1), 'base64'));
    art[name] = { file, x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 };
  }
}

/** Copies the sound effects named in these browser files, and the music, leaving out what `skip` already has. */
function copyAudio(sources, music, out, skip) {
  const code = sources.map(f => fs.readFileSync(path.join(WEB, f), 'utf8')).join('\n');
  const files = fs.readdirSync(path.join(WEB, 'assets/sfx')).filter(f => code.includes(f.replace('.mp3', ''))).map(f => 'sfx/' + f)
    .concat(music.map(f => 'music/' + f)).filter(f => !skip || !fs.existsSync(path.join(skip, path.basename(f))));
  if (files.length) fs.mkdirSync(path.join(out, 'audio'), { recursive: true });
  for (const f of files) fs.copyFileSync(path.join(WEB, 'assets', f), path.join(out, 'audio', path.basename(f)));
  return files.length;
}

module.exports = { ROOT, openLevel, clear, copySprites, bake, copyAudio };
