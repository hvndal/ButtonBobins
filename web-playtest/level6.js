/* Button & Bobbin browser playtest: Level 6 "Cut It Out" (design v3 Act 2 boss; throwaway, not the shipping game).
 * Plain classic script. A boss Stage: a short approach with enemy waves, then the arena: the boss waits near the end.
 * First pass (M13): the boss is the generic actboss (kind from level6) with 2600 hp, skin 'shears'; its design
 * phases and attacks are in SPEC "Level 6 gaps". Reuses kinds from level1/level2/level99. No Math.random.
 */
(function () {
  'use strict';
  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var TU = window.BB_TUNING;

  // ---------- generic act boss (shared by boss levels 6, 9, 12, 15 and mid-bosses) ----------
  // Wakes within 8 KL, hops toward the pair, hurts on contact; skin picks the palette. First pass: no scripted
  // phases or projectiles (each boss's real pattern is in SPEC "Level N gaps").
  defineKind('actboss', {
    touch: function (e, E) { E.hit(false, 'boss'); },
    step: function (e, E) {
      if (e.dead) return;
      var cx = (e.x0 + e.x1) / 2;
      if (!e.wake && Math.abs(E.player().x - cx) < 8) { e.wake = true; E.event('boss-wake', { id: e.id }); }
      if (!e.wake) return;
      e.t = (e.t || 0) + 1 / TU.physics.fixedHz;
      var P = E.player();
      var dir = P.x >= cx ? 1 : -1;
      e.x0 += dir * 1.2 / TU.physics.fixedHz; e.x1 += dir * 1.2 / TU.physics.fixedHz;
      if (Math.floor(e.t / 0.9) % 2 === 0 && e.y0 <= 0.01) e.vy = 3.0;
      e.vy = (e.vy || 0) - 9.5 / TU.physics.fixedHz;
      e.y0 = Math.max(0, e.y0 + e.vy / TU.physics.fixedHz);
      e.y1 = e.y0 + e.h0;
    },
    onKill: function (e, E) { E.event('freed', { id: e.id }); },
    draw: function (g, e, E) {
      var w = e.x1 - e.x0, cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2, h = e.y1 - e.y0;
      var skins = {
        shears: ['#9aa3b2', '#6e7684'], mangle: ['#7fb3c8', '#4d7f94'], gramophone: ['#caa25a', '#8a6a34'], spider: ['#4a4458', '#2e2a3a']
      };
      var sk = skins[e.skin] || ['#8a6a4a', '#5a4630'];
      g.lineWidth = 0.09; g.strokeStyle = '#1c1a2b'; g.lineJoin = 'round';
      g.fillStyle = e.hurtF > 0 && !E.option('reduceFlashing') ? '#fff0c0' : sk[0];
      g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = sk[1];
      g.beginPath(); g.ellipse(cx, cy + h * 0.18, w / 2.6, h / 3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b';
      g.beginPath(); g.arc(cx - 0.3, cy - 0.1, 0.1, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + 0.3, cy - 0.1, 0.1, 0, Math.PI * 2); g.fill();
      g.lineWidth = 0.06;
      g.beginPath(); g.arc(cx, cy - 0.35, 0.3, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    }
  });
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var LEVEL_KL = 360;
  var ents = [];
  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id) { return add({ k: 'ribbon', x: x, y: y, id: id }); }
  function nl(x, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: 0, y1: NL_TOP }); }
  function bun(x, id) { return add({ k: 'dbun', id: id, x: x }); }
  function moth(x, y, id) { return add({ k: 'moth', id: id, x: x, y: y }); }
  floor(0, LEVEL_KL);
  [18, LEVEL_KL * 0.3].forEach(function (x, i) { nl(x, i); });
  for (var c = 0; c < 8; c++) cog(30 + c * 6, 0.7, 'c_' + c);
  ribbon(LEVEL_KL * 0.2, 1.2, 'r1'); ribbon(LEVEL_KL * 0.4, 1.2, 'r2');
  for (var b = 0; b < 4; b++) bun(LEVEL_KL * 0.25 + b * 2.4, 'a' + b);
  for (var m = 0; m < 3; m++) moth(LEVEL_KL * 0.45 + m * 6, 2.6, 'm' + m);
  for (var b2 = 0; b2 < 3; b2++) bun(LEVEL_KL * 0.6 + b2 * 2.4, 'a2_' + b2);
  var boss = add({ k: 'actboss', id: 'boss', x0: LEVEL_KL * 0.78 - 2, x1: LEVEL_KL * 0.78 + 2, y0: 0, y1: 3.2, hp: 2600, skin: 'shears' });
  boss.h0 = 3.2;
  var L = {
    id: 6,
    lengthKL: LEVEL_KL,
    hush: { chase: false },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[6] = L;
})();
