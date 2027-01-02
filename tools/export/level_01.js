// Resources/Level1: the set pieces, ledges, wall and drawer of The Shelf, and Old Sack.
// A plug-in: copy its shape for another level. `paint` runs in the page, so it may use only X (page_kit.js).
'use strict';
module.exports = {
  sprites: /^(shelf_|tin_cookie|bowl|shaker|cup|saucer|matchbox|spoon|fork|cream_jug|brewster_)/,
  soundsIn: ['level1.js'],
  music: [],
  paint: async X => {
    const { TU, L, E, imgs, ppk, shot, mk, spec, draw, setEnts } = X;
    // Old Sack in every mood, about a centre of x 0.
    const sack = mk(spec('sack'), { x0: -2.25, x1: 2.25 });
    for (const [name, extra] of [['slump', { state: 'slump' }], ['fight', { state: 'fight' }], ['turned', { state: 'fight', turned: true }], ['dazed', { state: 'fight' }], ['freed', { dead: true }]]) {
      E.stalled = () => name === 'dazed';
      shot('sack_' + name, -3.2, 3.2, -0.4, 4.4, () => draw(Object.assign({}, sack, extra)));
    }
    E.stalled = () => false;

    // Spoon seesaw: level, left down, right down.
    for (const [name, l, r] of [['flat', 0, 0], ['left', -1, 1], ['right', 1, -1]]) {
      const a = mk(spec('spoonL'), { tip: l }), b = mk(spec('spoonR'), { tip: r });
      a.y1 = a.top0 + l * 0.45; b.y1 = b.top0 + r * 0.45;
      setEnts([a, b]);
      shot('seesaw_' + name, 29.4, 38.4, -0.3, 2.0, () => { draw(a); draw(b); });
    }
    setEnts([]);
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
      X.out['hung_' + id].y0 -= c.y1; X.out['hung_' + id].y1 -= c.y1;   // relative to the rim
    }
    const bed = mk(spec('teaBed'));
    shot('teabed', bed.x0 - 0.1, bed.x1 + 0.1, -1.6, 0.9, () => draw(bed));
    const raft = mk(spec('raft'));
    // The teapot, its spout and the saucer stacks.
    for (const id of ['spout1', 'spout2', 'teapot', 'saucer0', 'saucer1', 'saucer2']) {
      const e = mk(spec(id));
      shot('pot_' + id, e.x0 - 1.6, e.x1 + 1.6, -0.3, e.y1 + 0.9, g => L.paintLedge(g, e, E));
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
    const sleeper = mk(spec('sleeper'), { x0: -0.6, x1: 0.6 });
    shot('sleeper', -0.8, 1.1, -0.1, 1.4, () => draw(sleeper));

    // Wooden plank ledges (game.js drawLedge): one picture per size used by a plain ledge.
    const PLANK = { y: 1, h: 42, l: 1, cap: 19, mid: 20, midW: 295, r: 315 }, D = TU.render.ledge;
    const ledge = (g, e, w) => {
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
    for (const e of L.entities.filter(e => e.k === 'ledge' && !e.art)) shot('ledge_' + e.id, -0.05, e.x1 - e.x0 + 0.05, -0.05, e.y1 + 0.1, g => ledge(g, e, e.x1 - e.x0));

    // The wall behind the level: the painted window, mirrored every other tile, with what the level fixes to it. It moves at half speed.
    const vw = 12.4, vh = TU.physics.viewHeightKL, bg = imgs.bg_window, wKL = bg.width * vh / bg.height, ground = TU.camera.groundFromBottomFrac * vh;
    const tiles = Math.ceil((L.lengthKL * 0.5 + vw * 1.5) / wKL) + 1;
    for (let i = 0; i < tiles; i++) {
      const X = (2 * i + 1) * wKL - vw / 2;
      const kind = L.backdropPanel && L.backdropPanel.kind ? L.backdropPanel.kind(i, wKL, vw) : (i & 1 ? 'mirror' : 'window');
      shot('wall_' + i, 0, wKL, -ground, vh - ground, g => {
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
      shot('drawer_' + i, x, x + 8, -ground, vh - ground, g => L.paintBackdrop(g, E, { x0: x, x1: x + 8, y0: -ground, y1: vh - ground }), 140);
    }
  },
};
