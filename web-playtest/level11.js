/* Button & Bobbin browser playtest: Level 11 "Toy Box Brigade" (design v3 Act 4 script; throwaway, not the shipping game).
 * Plain classic script. A Climb: one-way pads rise 1.15 KL per 6.5 KL, a landing with a night-light every four
 * pads, enemies per landing, the webbed jar gun pickup on landing 2, and the exit needs height (clearMinY 34).
 * Reuses kinds from level1/level2/level99 and actboss from level6. No Math.random: the sim replays.
 */
(function () {
  'use strict';
  var TU = window.BB_TUNING;
  var FPS = TU.physics.fixedHz;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var LEVEL_KL = 260;
  var CLEAR_MIN_Y = 34;
  var ents = [];
  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function ledge(x0, x1, y1) { return add({ k: 'ledge', x0: x0, x1: x1, y0: y1 - 0.4, y1: y1 }); }
  function pad(x0, x1, y1, id) { return add({ k: 'pad', oneWay: true, x0: x0, x1: x1, y0: y1 - 0.4, y1: y1, id: id }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id) { return add({ k: 'ribbon', x: x, y: y, id: id }); }
  function nl(x, y, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: y, y1: y + NL_TOP }); }
  floor(0, 8);
  var x = 8, y = 1.2, n = 0, nlIdx = 0;
  var landings = [];
  while (x < LEVEL_KL - 26) {
    pad(x, x + 4, y, 'p' + n); n++;
    if (n % 4 === 0) { ledge(x - 1, x + 6, y); nl(x + 2.5, y, nlIdx); nlIdx++; landings.push({ x: x + 2.5, y: y }); }
    x += 6.5; y += 1.15;
  }
  var topY = y;
  ledge(LEVEL_KL - 26, LEVEL_KL, topY);
  nl(LEVEL_KL - 22, topY, nlIdx);
  landings.forEach(function (L, i) {
    cog(L.x - 1.5, L.y + 1.4, 'lc' + i + 'a'); cog(L.x + 1.5, L.y + 1.9, 'lc' + i + 'b');
    for (var b = 0; b < 3; b++) add({ k: 'l2bun', id: 'b' + i + '_' + b, x: L.x - 1 + b * 1.6, base: L.y, px0: L.x - 3, px1: L.x + 3 });
    add({ k: 'usher', id: 'u' + i, px: L.x + 4, py: L.y + 3.4 });
    add({ k: 'ubolt', id: 'ub' + i, hidden: true, x: 0, y: 0, vx: 0, vy: 0, life: 0, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  });
  for (var c = 0; c < 8; c++) cog(20 + c * 9, 6 + c * 3.4, 'cog_' + c);
  ribbon(LEVEL_KL - 24, topY + 2.6, 'r1');
  if (landings[1]) ribbon(landings[1].x + 1, landings[1].y + 2.2, 'r2');
  ribbon(LEVEL_KL - 40, topY - 6, 'r3');
  if (landings[1]) add({ k: 'jar', x0: landings[1].x - 0.8, x1: landings[1].x + 0.8, y0: landings[1].y, y1: landings[1].y + 0.9, id: 'gunjar' });

  var L = {
    id: 11,
    backdropArt: 'wall_parlour',
    lengthKL: LEVEL_KL,
    clearMinY: CLEAR_MIN_Y,
    camera: { climb: true },
    hush: { chase: false, creep: false, off: true },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[11] = L;
})();
