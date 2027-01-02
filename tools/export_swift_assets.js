// Writes ButtonBobbin/Resources/Level1 from the browser build: the level layout, its art and audio, and the
// pictures the browser paints on canvas (set pieces, the drawer and wall, the opening), rendered by its own painters.
// Run from the repo root: node tools/export_swift_assets.js   (needs Playwright with Chromium)
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const http = require('http');
let pw;
try { pw = require('playwright'); } catch (e) { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }

const ROOT = path.resolve(__dirname, '..');
const WEB = path.join(ROOT, 'web-playtest');
const OUT = path.join(ROOT, 'ButtonBobbin/Resources/Level1');
const PPK = 190;   // pixels per KL of the baked pictures (1080 / 5.832 rounded up)

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  for (const d of ['art', 'baked', 'audio']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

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
  await page.evaluate(() => window.BB.start(1, { testMode: true }));
  await page.waitForTimeout(2500);

  const level = await page.evaluate(() => JSON.parse(JSON.stringify(
    { lengthKL: window.BB_LEVELS[1].lengthKL, entities: window.BB_LEVELS[1].entities }, (k, v) => typeof v === 'function' ? undefined : v)));
  fs.writeFileSync(path.join(OUT, 'level1.json'), JSON.stringify(level));

  // Art files: every sprite the manifest names that the level and its kittens can draw. Names must be unique.
  const manifest = await page.evaluate(() => window.BB_ART_MANIFEST);
  const wanted = /^(rider_|button_|bobbin_|bunny_|moth_|muzzle_|cog|ribbon|nightlight_|bg_window|counter_strip|shelf_|tin_cookie|bowl|shaker|cup|saucer|matchbox|spoon|fork|cream_jug|brewster_)/;
  const art = {};
  const seen = {};
  for (const [name, a] of Object.entries(manifest)) {
    if (!wanted.test(name)) continue;
    const base = name + path.extname(a.src);
    if (seen[base]) throw new Error('duplicate art name ' + base);
    seen[base] = true;
    fs.copyFileSync(path.join(WEB, a.src), path.join(OUT, 'art', base));
    art[name] = { file: 'art/' + base, w: a.w, h: a.h, ref: a.ref || 0, ax: a.ax || 0, ay: a.ay || 0, box: a.box || 0 };
  }

  const extract = (file, name) => {
    const src = fs.readFileSync(path.join(WEB, file), 'utf8');
    const m = src.match(new RegExp('\\n  function ' + name + '\\([\\s\\S]*?\\n  }\\n'));
    if (!m) throw new Error('no function ' + name + ' in ' + file);
    return m[0];
  };
  const painters = [extract('level1.js', 'drawMill'), extract('level1.js', 'ink'), extract('game.js', 'paintCubeFaces')];

  const baked = await page.evaluate(async ({ ppk, painters }) => {
    const K = window.__K, TU = window.BB_TUNING, L = window.BB_LEVELS[1], M = window.BB_ART_MANIFEST;
    const imgs = {};
    await Promise.all(Object.entries(M).map(([n, a]) => new Promise(res => {
      const i = new Image(); i.onload = () => { imgs[n] = i; res(); }; i.onerror = res; i.src = a.src;
    })));
    const BODY_H = TU.body.heightKL;
    let g;
    const fit = (name, box) => {
      const a = M[name], H = box.y1 - box.y0, cx = (box.x0 + box.x1) / 2;
      if (!a || !imgs[name] || !(H > 0)) return null;
      if (a.ref) { const k = (a.box ? H : BODY_H) / a.ref; return { x0: cx - a.ax * k, x1: cx + (a.w - a.ax) * k, y0: box.y0 + a.ay * k, y1: box.y0 + (a.ay + a.h) * k }; }
      const W = a.w * H / a.h; return { x0: cx - W / 2, x1: cx + W / 2, y0: box.y0, y1: box.y1 };
    };
    const tinted = (name, color, tintA) => {
      const i = imgs[name], c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const cg = c.getContext('2d'); cg.drawImage(i, 0, 0); cg.globalCompositeOperation = 'source-atop';
      cg.globalAlpha = tintA; cg.fillStyle = color; cg.fillRect(0, 0, c.width, c.height); return c;
    };
    const blit = (img, r) => { g.save(); g.translate(r.x0, r.y1); g.scale(1, -1); g.drawImage(img, 0, 0, r.x1 - r.x0, r.y1 - r.y0); g.restore(); };
    let ents = [];
    const E = {
      tuning: TU, noteDraw() {}, option() { return false; }, t() { return 0; }, frame() { return 0; },
      player() { return { x: -1000, y: 0, grounded: false, facing: 1 }; }, flag() { return false; }, flagVal() {}, stalled() { return false; },
      sneezeU() { return 0; }, pounceTell() { return null; }, beatS() { return 60 / 112; },
      hazardInk() { return 0.07; }, inkPx(n) { return n / ppk; }, ents() { return ents; }, byId(id) { return ents.find(e => e.id === id); },
      spriteRect: fit,
      sprite(name, box) { const r = fit(name, box); if (!r) return false; blit(imgs[name], r); return true; },
      spriteTint(name, box, color, tintA, drawA) { const r = fit(name, box); if (!r) return false; g.save(); if (drawA < 1) g.globalAlpha = Math.max(0, drawA); blit(tinted(name, color, tintA), r); g.restore(); return true; },
      spriteBox(name, x0, y0, w, H, color, tintA) { if (!imgs[name]) return false; g.save(); g.translate(x0, y0 + H); g.scale(1, -1); g.drawImage(color ? tinted(name, color, tintA) : imgs[name], 0, 0, w, H); g.restore(); return true; },
      baked(key, x, y, box, paint) { g.save(); g.translate(x, y); paint(g); g.restore(); },
    };
    const inkW = px => px / ppk;
    const view = { sc: ppk };
    const local = new Function('g0', 'inkW', 'view', 'DR', 'drawBaked', `let g = g0; const CUBE_FACES = [['#f6e7c4', 246, 231, 196], ['#fcf2d8', 252, 242, 216], ['#ddc69c', 221, 198, 156]];
      ${painters.join('\n')}
      return { set(c) { g = c; }, drawMill, cube: paintCubeFaces };`)(null, inkW, view, TU.level1.dress);
    const out = {};
    // Draws paint() into a canvas covering the world box [x0, x1] x [y0, y1] (KL, y up).
    const shot = (name, x0, x1, y0, y1, paint, scale = ppk, type = 'image/png', quality) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil((x1 - x0) * scale); c.height = Math.ceil((y1 - y0) * scale);
      g = c.getContext('2d'); g.setTransform(scale, 0, 0, -scale, -x0 * scale, y1 * scale);
      g.lineJoin = 'round'; local.set(g);
      paint(g);
      out[name] = { url: c.toDataURL(type, quality), x0, x1: x0 + c.width / scale, y0: y1 - c.height / scale, y1, ext: type === 'image/png' ? 'png' : 'jpg' };
    };
    const mk = (spec, extra) => { const e = Object.assign({}, JSON.parse(JSON.stringify(spec)), extra || {}); if (K[e.k] && K[e.k].make) K[e.k].make(e, E); Object.assign(e, extra || {}); return e; };
    const spec = id => L.entities.find(e => e.id === id);
    const draw = e => K[e.k].draw(g, e, E);

    // Old Sack in every mood, about a centre of x 0.
    const sack = mk(spec('sack'), { x0: -2.25, x1: 2.25 });
    for (const [name, extra] of [['slump', { state: 'slump' }], ['fight', { state: 'fight' }], ['turned', { state: 'fight', turned: true }], ['dazed', { state: 'fight' }], ['freed', { dead: true }]]) {
      E.stalled = () => name === 'dazed';
      shot('sack_' + name, -3.2, 3.2, -0.4, 4.4, () => draw(Object.assign({}, sack, extra)));
    }
    E.stalled = () => false;

    const dbun = window.BB_ACT1;
    for (const pose of ['bunny_nap', 'bunny_wake', 'bunny_hop', 'bunny_land']) {
      for (const big of [false, true]) {
        const sc = big ? TU.level1.lockRoom.heavy.scale : 1, s = TU.combat.enemy.dustBunny.hitPt * (TU.body.heightKL / 250) * sc;
        const H = s * TU.level1.dress.bunnyArtScale;
        shot(pose + (big ? '_big' : ''), -s, s, -0.2 * sc, H * 1.5, () => dbun.bunnyArt(g, E, pose, { x0: -s / 2, x1: s / 2, y0: 0, y1: H }, false, sc, big, false));
      }
    }

    // Spoon seesaw: level, left down, right down.
    for (const [name, l, r] of [['flat', 0, 0], ['left', -1, 1], ['right', 1, -1]]) {
      const a = mk(spec('spoonL'), { tip: l }), b = mk(spec('spoonR'), { tip: r });
      a.y1 = a.top0 + l * 0.45; b.y1 = b.top0 + r * 0.45;
      ents = [a, b];
      shot('seesaw_' + name, 29.4, 38.4, -0.3, 2.0, () => { draw(a); draw(b); });
    }
    ents = [];
    for (const [name, extra] of [['bowl', {}], ['bowl_cracked', { cracked: 1 }]]) {
      const s1 = spec('bowl1'), w = s1.x1 - s1.x0;
      const b = mk(s1, Object.assign({ x0: -w / 2, x1: w / 2 }, extra));
      shot('set_' + name, -w / 2 - 0.5, w / 2 + 0.5, -0.1, b.y1 + 0.5, () => draw(b));
    }
    for (const [name, extra] of [['tin', {}], ['tin_open', { open: 1 }]]) {
      const b = mk(spec('tin'), extra);
      shot('set_' + name, b.x0 - 0.6, b.x1 + 0.6, -0.1, b.y1 + 0.8, () => draw(b));
    }
    for (const [name, extra] of [['shaker_asleep', {}], ['shaker', { awake: 1 }]]) {
      const b = mk(spec('shaker'), extra);
      shot('set_' + name, b.x0 - 0.6, b.x1 + 0.6, b.y0 - 0.2, b.y1 + 0.8, () => draw(b));
    }
    const cup = mk(spec('cupT'));
    shot('teacup', cup.x0 - 0.5, cup.x1 + 0.5, -0.6, cup.y1 + 0.6, () => draw(cup));
    for (const id of ['cupA', 'cupH', 'cupC']) {
      const c = mk(spec(id));
      c.x0 = -c.w / 2; c.x1 = c.w / 2; c.cx = 0;
      shot('hung_' + id, -1.8, 1.8, c.y1 - 2.2, c.y1 + 3.6, () => draw(c));
      out['hung_' + id].y0 -= c.y1; out['hung_' + id].y1 -= c.y1;   // relative to the rim
    }
    const bed = mk(spec('teaBed'));
    shot('teabed', bed.x0 - 0.1, bed.x1 + 0.1, -1.6, 0.9, () => draw(bed));
    const raft = mk(spec('raft'));
    // The teapot, its spout and the saucer stacks.
    for (const id of ['spout1', 'spout2', 'teapot', 'saucer0', 'saucer1', 'saucer2']) {
      const e = mk(spec(id));
      shot('pot_' + id, e.x0 - 1.6, e.x1 + 1.6, -0.3, e.y1 + 0.9, () => L.paintLedge(g, e, E));
    }
    const pour = mk(spec('pour1'));
    for (const ph of ['off', 'drip', 'on']) {
      const e = Object.assign({}, pour, { phase: ph, x0: -0.35, x1: 0.35 });
      shot('pour_' + ph, -0.9, 0.9, -0.2, TU.render.teapot.pourTopKL + 0.4, () => draw(e));
    }
    const lid = mk(spec('lid'));
    lid.x0 = -lid.w / 2; lid.x1 = lid.w / 2; lid.x = 0; lid.y0 = 0; lid.y1 = lid.h; lid.ang = 0;
    shot('lid', -lid.w / 2 - 0.15, lid.w / 2 + 0.15, -0.15, lid.h + 0.15, () => draw(lid));
    const flour = mk(spec('flour0'), {});
    flour.x0 = -flour.w / 2; flour.x1 = flour.w / 2; flour.y0 = 0; flour.y1 = flour.h; flour.hidden = false;
    shot('flour', -flour.w / 2 - 0.2, flour.w / 2 + 0.2, -0.2, flour.h + 0.2, () => draw(flour));
    const dune = mk(spec('dune')); dune.on = true; dune.rise = 1;
    shot('dune', dune.x0 - 0.3, dune.x1 + 0.3, -0.15, 1.0, () => draw(dune));
    const wall = mk(spec('arenaL'), { x0: 0, x1: 0.4, y0: 0, y1: 9, hidden: false });
    shot('wall', -0.15, 0.55, -0.1, 9.1, () => draw(wall), 120);
    const sleeper = mk(spec('sleeper'), { x0: -0.6, x1: 0.6 });
    shot('sleeper', -0.8, 1.1, -0.1, 1.4, () => draw(sleeper));
    const s = TU.combat.cube.sizePt * (TU.body.heightKL / 250);
    shot('cube', -0.05, s + 0.05, -0.05, s + 0.05, () => { g.lineJoin = 'round'; local.cube(0, 0, s, s, 0); });
    shot('mill', -0.7, 0.7, -0.7, 0.7, () => local.drawMill(g, 0, 0, 0));
    // The Pepper Mill in Bobbin's paws (game.js drawHeldGun: the small barrel, facing right, drawn 1.3 times).
    shot('heldgun', -0.45, 0.45, -0.25, 0.4, () => {
      g.scale(1.3, 1.3); g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.035; g.lineJoin = 'round'; g.lineCap = 'round';
      const path = pts => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); g.stroke(); };
      g.fillStyle = '#8a5a34'; path([-0.17, -0.1, 0.22, -0.07, 0.22, 0.07, -0.17, 0.1]);
      g.fillStyle = '#c9a36a'; g.beginPath(); g.ellipse(-0.19, 0, 0.06, 0.12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#5a3a2a'; path([0.22, -0.075, 0.29, -0.075, 0.29, 0.075, 0.22, 0.075]);
      g.fillStyle = '#f3d27a'; g.beginPath(); g.moveTo(-0.05, 0.09); g.lineTo(-0.05, 0.19); g.stroke();
      g.beginPath(); g.arc(-0.05, 0.2, 0.04, 0, Math.PI * 2); g.fill(); g.stroke();
    });

    // Wooden plank ledges (game.js drawLedge): one picture per size used by a plain ledge.
    const PLANK = { y: 1, h: 42, l: 1, cap: 19, mid: 20, midW: 295, r: 315 }, D = TU.render.ledge;
    const ledge = (e, w) => {
      const ph = Math.min(D.plankKL, e.y1 - e.y0), top = e.y1 - ph, h = top - e.y0;
      g.save(); g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.05;
      if (h > 0) {
        const pwid = Math.min(D.postKL, w * 0.3), inset = pwid * 0.35;
        g.fillStyle = '#7a4a3a'; g.fillRect(inset, e.y0, w - inset * 2, h); g.strokeRect(inset, e.y0, w - inset * 2, h);
        g.fillStyle = '#4f2e2c'; g.fillRect(inset, top - Math.min(0.12, h), w - inset * 2, Math.min(0.12, h));
        g.fillStyle = '#b97e52';
        for (let i = 0; i < 2; i++) { const px = i ? w - pwid - 0.03 : 0.03; g.fillRect(px, e.y0, pwid, h); g.strokeRect(px, e.y0, pwid, h); }
      }
      const a = imgs.shelf_short, k = D.plankKL / PLANK.h, cw = Math.min(PLANK.cap * k, w * 0.5), mw = PLANK.midW * k;
      g.translate(0, e.y1); g.scale(1, -1);
      g.drawImage(a, PLANK.l, PLANK.y, PLANK.cap, PLANK.h, 0, 0, cw, ph);
      for (let x = cw; x < w - cw - 1e-6; x += mw) { const dw = Math.min(mw, w - cw - x); g.drawImage(a, PLANK.mid, PLANK.y, dw / k, PLANK.h, x, 0, dw + Math.min(0.006, w - cw - x - dw), ph); }
      g.drawImage(a, PLANK.r, PLANK.y, PLANK.cap, PLANK.h, w - cw, 0, cw, ph);
      g.restore();
    };
    for (const e of L.entities.filter(e => e.k === 'ledge' && !e.art)) shot('ledge_' + e.id, -0.05, e.x1 - e.x0 + 0.05, -0.05, e.y1 + 0.1, () => ledge(e, e.x1 - e.x0));

    // The wall behind the level: the painted window, mirrored every other tile, with what the level fixes to it. It moves at half speed.
    const vw = 12.4, vh = TU.physics.viewHeightKL, bg = imgs.bg_window, wKL = bg.width * vh / bg.height, ground = TU.camera.groundFromBottomFrac * vh;
    const tiles = Math.ceil((L.lengthKL * 0.5 + vw * 1.5) / wKL) + 1;
    for (let i = 0; i < tiles; i++) {
      const X = (2 * i + 1) * wKL - vw / 2;
      const kind = L.backdropPanel && L.backdropPanel.kind ? L.backdropPanel.kind(i, wKL, vw) : (i & 1 ? 'mirror' : 'window');
      shot('wall_' + i, 0, wKL, -ground, vh - ground, () => {
        g.save(); g.translate(0, vh - ground); g.scale(1, -1);
        if (kind.indexOf('panel') === 0) L.backdropPanel.paint(g, kind, bg, wKL, vh, ppk * 0.5, vh - ground);
        else if (kind === 'mirror') { g.translate(wKL, 0); g.scale(-1, 1); g.drawImage(bg, 0, 0, wKL, vh); }
        else g.drawImage(bg, 0, 0, wKL, vh);
        g.restore();
        if (L.paintWallTile) L.paintWallTile(g, E, { i, kind, wKL, X });
      }, 110, 'image/jpeg', 0.86);
    }
    // The drawer (world-locked): its back in strips, with the moon patch, cutlery and end wall.
    for (let i = 0, x = -6; x < TU.level1.dress.drawerEndX + 2; i++, x += 8) {
      shot('drawer_' + i, x, x + 8, -ground, vh - ground, () => L.paintBackdrop(g, E, { x0: x, x1: x + 8, y0: -ground, y1: vh - ground }), 140);
    }

    // The painted opening: one still per beat.
    const openSprite = (name, cx, bottom, h, sx, sy) => {
      const a = M[name]; if (!a || !imgs[name]) return false;
      const k = h / (a.ref || a.h), ax = a.ref ? a.ax : a.w / 2, ay = a.ay || 0;
      g.save(); g.translate(cx, bottom); g.scale(sx || 1, sy || 1); g.drawImage(imgs[name], -ax * k, -(a.h + ay) * k, a.w * k, a.h * k); g.restore();
      return true;
    };
    for (let b = 0; b < 6; b++) {
      const c = document.createElement('canvas'); c.width = 1560; c.height = 720;
      g = c.getContext('2d');
      window.BB_OPENING.paint(g, 1560, 720, b, 0.85, { t: b * 2, still: true, sprite: openSprite });
      out['opening_' + b] = { url: c.toDataURL('image/jpeg', 0.86), x0: 0, x1: 0, y0: 0, y1: 0, ext: 'jpg' };
    }
    return out;
  }, { ppk: PPK, painters });

  for (const [name, b] of Object.entries(baked)) {
    const file = 'baked/' + name + '.' + b.ext;
    fs.writeFileSync(path.join(OUT, file), Buffer.from(b.url.slice(b.url.indexOf(',') + 1), 'base64'));
    art[name] = { file, x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 };
  }
  fs.writeFileSync(path.join(OUT, 'art.json'), JSON.stringify(art));

  // Audio: the sounds the level's code plays, and its music.
  const code = ['game.js', 'level1.js', 'audio.js'].map(f => fs.readFileSync(path.join(WEB, f), 'utf8')).join('\n');
  const wantSfx = fs.readdirSync(path.join(WEB, 'assets/sfx')).filter(f => code.includes(f.replace('.mp3', '')));
  for (const f of wantSfx) fs.copyFileSync(path.join(WEB, 'assets/sfx', f), path.join(OUT, 'audio', f));
  for (const f of ['act-i-kitchen-foxtrot.mp3', 'level-clear-jingle.mp3', 'retry-jingle.mp3']) fs.copyFileSync(path.join(WEB, 'assets/music', f), path.join(OUT, 'audio', f));

  await browser.close();
  server.close();
  console.log('art', Object.keys(art).length, 'sfx', wantSfx.length);
})().catch(e => { console.error(e); process.exit(1); });
