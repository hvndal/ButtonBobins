// Runs in the page, so it may use nothing from Node. Sets window.__X: the browser's own painters behind a stand-in
// engine, with shot() to photograph one of them. The level plug-ins get it as X.
'use strict';
module.exports = async ({ level, ppk, painters }) => {
  const K = window.__K, TU = window.BB_TUNING, L = window.BB_LEVELS[level], M = window.BB_ART_MANIFEST;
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
  // Draws paint() into a canvas covering the world box [x0, x1] x [y0, y1] (KL, y up).
  const shot = (name, x0, x1, y0, y1, paint, scale = ppk, type = 'image/png', quality) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil((x1 - x0) * scale); c.height = Math.ceil((y1 - y0) * scale);
    g = c.getContext('2d'); g.setTransform(scale, 0, 0, -scale, -x0 * scale, y1 * scale);
    g.lineJoin = 'round'; local.set(g);
    paint(g);
    X.out[name] = { url: c.toDataURL(type, quality), x0, x1: x0 + c.width / scale, y0: y1 - c.height / scale, y1, ext: type === 'image/png' ? 'png' : 'jpg' };
  };
  const mk = (spec, extra) => { const e = Object.assign({}, JSON.parse(JSON.stringify(spec)), extra || {}); if (K[e.k] && K[e.k].make) K[e.k].make(e, E); Object.assign(e, extra || {}); return e; };
  const spec = id => L.entities.find(e => e.id === id);
  const draw = e => K[e.k].draw(g, e, E);
  const X = window.__X = { K, TU, L, M, E, imgs, ppk, BODY_H, out: {}, shot, mk, spec, draw, drawMill: local.drawMill, cube: local.cube,
    setEnts(list) { ents = list; },
    // A finished canvas as it is, without a world box.
    picture(name, c) { X.out[name] = { url: c.toDataURL('image/jpeg', 0.86), x0: 0, x1: 0, y0: 0, y1: 0, ext: 'jpg' }; } };
};
