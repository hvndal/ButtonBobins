/* Button & Bobbin browser playtest: Level 12 "The Maestro" (design v3 Act 4 boss; throwaway, not the shipping game).
 * Plain classic script. A boss Stage: a short approach with enemy waves, then the arena: the boss waits near the end.
 * First pass (M13): the boss is the generic actboss (kind from level6) with 2200 hp, skin 'gramophone'; its design
 * phases and attacks are in SPEC "Level 12 gaps". Reuses kinds from level1/level2/level99. No Math.random.
 */
(function () {
  'use strict';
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
  // Arena walls: hidden until the boss wakes; the exit wall (awR) drops only when it is freed.
  add({ k: 'wall', id: 'awL', wall: true, hidden: true, x0: LEVEL_KL * 0.74 - 0.6, x1: LEVEL_KL * 0.74 + 0.6, y0: -20, y1: 8 });
  add({ k: 'wall', id: 'awR', wall: true, hidden: true, x0: LEVEL_KL - 2 - 0.6, x1: LEVEL_KL - 2 + 0.6, y0: -20, y1: 8 });
  var boss = add({ k: 'actboss', id: 'boss', x0: LEVEL_KL * 0.78 - 2, x1: LEVEL_KL * 0.78 + 2, y0: 0, y1: 3.2, hp: 2200, skin: 'gramophone' });
  boss.h0 = 3.2;
  var L = {
    id: 12,
    backdropArt: 'wall_chairs',
    lengthKL: LEVEL_KL,
    hush: { chase: false },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[12] = L;
})();
