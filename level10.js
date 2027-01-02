/* Button & Bobbin browser playtest: Level 10 "Keys to the Kingdom" (design v3 Act 4 script; throwaway, not the shipping game).
 * Plain classic script. A Stage. First pass built from the shared template (M13): floor with two pits, ledges,
 * cog arcs, ribbons, night-lights, enemy waves, a webbed jar gun pickup, a hazard strip.
 * Reuses kinds from level1/level2/level99 and the actboss kind from level6. No Math.random: the sim replays.
 */
(function () {
  'use strict';
  var TU = window.BB_TUNING;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var LEVEL_KL = 560;
  var ents = [];
  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function ledge(x0, x1, y1) { return add({ k: 'ledge', x0: x0, x1: x1, y0: y1 - 0.4, y1: y1 }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id) { return add({ k: 'ribbon', x: x, y: y, id: id }); }
  function nl(x, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: 0, y1: NL_TOP }); }
  function bun(x, id) { return add({ k: 'dbun', id: id, x: x }); }
  function moth(x, y, id) { return add({ k: 'moth', id: id, x: x, y: y }); }
  function heavy(x, id) { return add({ k: 'dbunBig', id: id, x: x }); }
  [18, 150, 270, 404, 490].forEach(function (x, i) { if (x < LEVEL_KL - 60) nl(x, i); });
  var pit1 = LEVEL_KL * 0.35, pit2 = LEVEL_KL * 0.62;
  floor(0, pit1); floor(pit1 + 3.2, pit2); floor(pit2 + 3.2, LEVEL_KL);
  ledge(pit1 - 3, pit1 + 3, 2.8); ledge(pit2 - 3, pit2 + 3, 2.8);
  ledge(LEVEL_KL * 0.14, LEVEL_KL * 0.14 + 16, 2.2); ledge(LEVEL_KL * 0.43, LEVEL_KL * 0.43 + 18, 2.4); ledge(LEVEL_KL * 0.75, LEVEL_KL * 0.75 + 16, 2.2);
  ribbon(pit1 + 1, 3.9, 'r1'); ribbon(LEVEL_KL * 0.44 + 8, 3.5, 'r2'); ribbon(LEVEL_KL * 0.76 + 8, 3.3, 'r3');
  var cc = 0;
  for (var s = 0; s < 5; s++) {
    var sx = 30 + s * (LEVEL_KL - 140) / 5;
    for (var c = 0; c < 6; c++) cog(sx + c * 1.2, 0.7, 'c' + (cc++));
  }
  add({ k: 'jar', x0: LEVEL_KL * 0.42 - 0.8, x1: LEVEL_KL * 0.42 + 0.8, y0: 0, y1: 0.9, id: 'gunjar' });
  for (var w = 0; w < 4; w++) {
    var wx = LEVEL_KL * (0.25 + w * 0.16);
    for (var b = 0; b < 4; b++) bun(wx + b * 2.4, 'w' + w + '_' + b);
    moth(wx + 8, 2.8, 'm' + w);
    if (w === 2) heavy(wx + 4, 'hv' + w);
  }
  add({ k: 'hazard', x0: LEVEL_KL * 0.55 - 3, x1: LEVEL_KL * 0.55 + 3, y0: 0, y1: 0.5, id: 'hz' });
  add({ k: 'crust', x0: LEVEL_KL * 0.28, x1: LEVEL_KL * 0.28 + 1.2, y0: 0, y1: 1.6, id: 'crust1', revealId: 'cogCrust' });
  cog(LEVEL_KL * 0.28 + 2.6, 0.8, 'cogCrust', true);

  var L = {
    id: 10,
    backdropArt: 'wall_parlour',
    lengthKL: LEVEL_KL,
    hush: { chase: false },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[10] = L;
})();
