/* Button & Bobbin browser playtest: Level 4 "Pins and Needles" (design v3 Act II script; throwaway, not the shipping game).
 * Plain classic script. A Stage on the sewing table: floor with two fabric-hill pits, ledges, cogs, ribbons,
 * night-lights, Dust Bunny and Moth Usher waves, a webbed pin jar (pounce it: a gun), a hazard strip, and the
 * mid-boss Madame Pincushion's arena at the end. First pass: the Pin Gun itself is not built, so the jar hands out
 * the Crossbow (the engine's second gun) and the level says so in SPEC "Level 4 gaps"; tightrope/thread verbs,
 * the Tape Measure ride and the Button Box wade are not built either.
 *
 * Reuses kinds registered by level1.js / level2.js / level99.js (floor, ledge, cog, ribbon, nl, dbun, moth,
 * dbunBig, hazard, jar, crust). No Math.random: the sim replays.
 */
(function () {
  'use strict';

  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var TU = window.BB_TUNING;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var ITEM = TU.collect.itemHalfKL;
  var LEVEL_KL = 560;
  var ents = [];

  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function ledge(x0, x1, y1) { return add({ k: 'ledge', x0: x0, x1: x1, y0: y1 - 0.4, y1: y1 }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id) { return add({ k: 'ribbon', x: x, y: y, id: id }); }
  function nl(x, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: 0, y1: NL_TOP }); }
  function bun(x, id) { return add({ k: 'dbun', id: id, x: x, y: 0, x0: x - 0.5, x1: x + 0.5, y0: 0, y1: 1.15, hp: TU.combat.enemy.dustBunny.hp }); }
  function moth(x, y, id) { return add({ k: 'moth', id: id, x: x, y: y, x0: x - 0.6, x1: x + 0.6, y0: y, y1: y + 0.9, hp: TU.combat.enemy.moth.hp }); }
  function heavy(x, id) { return add({ k: 'dbunBig', id: id, x: x, y: 0, x0: x - 0.85, x1: x + 0.85, y0: 0, y1: 1.95, hp: 300 }); }
  function hazard(x0, x1, id) { return add({ k: 'hazard', x0: x0, x1: x1, y0: 0, y1: 0.5, id: id }); }
  function cx(e) { return (e.x0 + e.x1) / 2; }
  function cy(e) { return (e.y0 + e.y1) / 2; }

  // ---------- Madame Pincushion (mid-boss, 800 hp) ----------
  // A tomato pincushion that wakes when the pair comes close, hops toward them and hurts on contact.
  // First pass: no pin-fan projectiles, no yo-yo, no roll turn; the arena is the last stretch of floor.
  defineKind('pincushion', {
    touch: function (e, E) { E.hit(false, 'pincushion'); },
    step: function (e, E) {
      if (e.dead) return;
      if (!e.wake && Math.abs(E.player().x - cx(e)) < 8) { e.wake = true; E.event('boss-wake', { id: e.id }); }
      if (!e.wake) return;
      e.t = (e.t || 0) + 1 / TU.physics.fixedHz;
      var P = E.player();
      var dir = P.x >= cx(e) ? 1 : -1;
      e.x0 += dir * 1.1 / TU.physics.fixedHz; e.x1 += dir * 1.1 / TU.physics.fixedHz;
      if (Math.floor(e.t / 0.9) % 2 === 0 && e.y0 <= 0.01) { e.vy = 2.6; }
      e.vy = (e.vy || 0) - 9 * (1 / TU.physics.fixedHz);
      e.y0 = Math.max(0, e.y0 + e.vy / TU.physics.fixedHz);
      e.y1 = e.y0 + e.h0;
    },
    onKill: function (e, E) { E.event('freed', { id: e.id }); },
    artGroup: 'boss_pin',
    draw: function (g, e, E) {
      if (window.BB_BOSSART(g, E, e, 'pin', [e.dead ? 'pin_freed' : e.y0 > E.tuning.render.art.bossHopKL ? 'pin_hop' : 'pin_idle'])) return;
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      g.fillStyle = e.hurtF > 0 && !E.option('reduceFlashing') ? '#f6c9c0' : '#d94f3d';
      g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.09; g.lineJoin = 'round';
      g.beginPath(); g.ellipse(cx(e), cy(e), w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      // pins stuck in it
      g.lineWidth = 0.05;
      for (var i = 0; i < 5; i++) {
        var a = -0.6 + i * 0.5;
        g.beginPath(); g.moveTo(cx(e) + Math.cos(a) * w * 0.3, cy(e) + Math.sin(a) * h * 0.3);
        g.lineTo(cx(e) + Math.cos(a) * w * 0.48, cy(e) + Math.sin(a) * h * 0.48); g.stroke();
        g.fillStyle = '#f3d27a';
        g.beginPath(); g.arc(cx(e) + Math.cos(a) * w * 0.48, cy(e) + Math.sin(a) * h * 0.48, 0.07, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      // face
      g.fillStyle = '#1c1a2b';
      g.beginPath(); g.arc(cx(e) - 0.25, cy(e) + 0.15, 0.09, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx(e) + 0.25, cy(e) + 0.15, 0.09, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.06;
      g.beginPath(); g.arc(cx(e), cy(e) - 0.15, 0.25, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    }
  });

  // ---------- layout ----------
  // Night-lights every ~90 KL (design v3: 45-75 s of play at bot pace).
  [18, 150, 270, 404, 490].forEach(function (x, i) { nl(x, i); });

  // Floor with two pits (fabric hills): jumpable gaps.
  floor(0, 196); floor(199.2, 346); floor(349.2, LEVEL_KL);
  // Ledges over the pits (ribbon r1 rides the high one).
  ledge(194, 202, 2.8);
  ledge(344, 352, 2.8);
  ribbon(198, 3.9, 'r1');
  // A mid-level ledge shelf with cogs.
  ledge(80, 96, 2.2); ledge(240, 258, 2.4); ledge(420, 436, 2.2);
  // Cog arcs.
  for (var c1 = 0; c1 < 6; c1++) cog(30 + c1 * 1.2, 0.7 + Math.abs(Math.sin(c1)) * 0.5, 'c1_' + c1);
  for (var c2 = 0; c2 < 6; c2++) cog(84 + c2 * 1.8, 3.1, 'c2_' + c2);
  for (var c3 = 0; c3 < 6; c3++) cog(230 + c3 * 1.2, 0.7, 'c3_' + c3);
  for (var c4 = 0; c4 < 6; c4++) cog(244 + c4 * 1.8, 3.3, 'c4_' + c4);
  for (var c5 = 0; c5 < 6; c5++) cog(400 + c5 * 1.2, 0.7, 'c5_' + c5);
  for (var c6 = 0; c6 < 5; c6++) cog(500 + c6 * 1.2, 0.7, 'c6_' + c6);
  // Ribbons: r1 high over the first pit, r2 inside the pin jar area (on a ledge), r3 behind the spice-rack stand-in ledge near the end.
  ribbon(247, 3.5, 'r2');
  ribbon(428, 3.3, 'r3');
  // The webbed pin jar: a coral pounce on it grants the gun (first pass: the Crossbow, see header).
  add({ k: 'jar', x0: 232, x1: 233.6, y0: 0, y1: 0.9, id: 'pinjar' });
  // Enemies: waves of bunnies and moths, one heavy.
  for (var b1 = 0; b1 < 4; b1++) bun(60 + b1 * 2.4, 'w1_' + b1);
  for (var m1 = 0; m1 < 3; m1++) moth(120 + m1 * 6, 2.6, 'wm_' + m1);
  for (var b2 = 0; b2 < 4; b2++) bun(280 + b2 * 2.4, 'w2_' + b2);
  for (var m2 = 0; m2 < 2; m2++) moth(320 + m2 * 8, 3.0, 'wm2_' + m2);
  heavy(310, 'hv1');
  for (var b3 = 0; b3 < 4; b3++) bun(380 + b3 * 2.4, 'w3_' + b3);
  moth(452, 3.2, 'wm3');
  // A burnt-crust slab the Headbutt smashes, hiding a cog (reuses the crust kind from level99).
  add({ k: 'crust', x0: 160, x1: 161.2, y0: 0, y1: 1.6, id: 'crust1', revealId: 'cogCrust' });
  cog(162.6, 0.8, 'cogCrust', true);
  // Hazard strip (the Hush-dragged sheet): duck or pounce over.
  hazard(360, 366, 'sheet');
  // Madame Pincushion's arena at the end.
  floor(500, LEVEL_KL);
  var boss = add({ k: 'pincushion', id: 'pin', x: 530, y: 0, x0: 528.5, x1: 531.5, y0: 0, y1: 2.2, hp: 800 });
  boss.h0 = 2.2;

  var L = {
    id: 4,
    backdropArt: 'wall_spools',
    lengthKL: LEVEL_KL,
    hush: { chase: false },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  void ITEM;
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[4] = L;
})();
