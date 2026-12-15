/* Button & Bobbin browser playtest: test-only level 99 (throwaway, not the shipping game).
 * Plain classic script. Layout in KL. It exists so the acceptance tests can exercise Headbutt and Purr without
 * depending on Level 2: one plain floor with one of each thing a test needs. It is registered as
 * window.BB_LEVELS[99] but it is NOT in levels-meta.js, so the level select, the "coming soon" cards, BB.levels()
 * and the ?level= URL parameter never show or open it. Tests start it with BB.start(99, {testMode: true, startX}).
 * Tempo comes from tuning.json beat.bpmByLevel["99"].
 *
 *   x       what                                                 what a test does there
 *   0-1     night-light at 1 (lights the extra-hit spare)        -
 *   2-55    open floor                                           the Purr chain, the Purr Dash, Bobbin's refusal, lunge distance
 *   60      a crust: smashable slab, hides a cog behind it       Headbutt smashes it; walking into it does not
 *   80      a plain wall, 3 KL tall                              Headbutt bonks and the wall stays
 *   100     a floating dish: light, shoved by a Headbutt         shove distance
 *   120     a tall wall, 5 KL                                    wall-kick (a Purr chain action)
 *   140     a tall crust column, 6 KL                            an air Headbutt that smashes it
 *   170-182 a wide low hazard                                    a hit ends the chain; two hits restart
 *
 * Each station blocks the way, so a test starts in front of the one it wants: BB.start(99, {testMode: true, startX: x}).
 */
(function () {
  'use strict';

  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var ents = [];

  function add(e) { ents.push(e); return e; }
  function ink(g, lw) { g.lineWidth = lw; g.strokeStyle = '#1c1a2b'; }

  // Crust: a sugar slab that only a Headbutt breaks. A zig-zag crack runs through it, so it reads by its pattern and
  // not only its gold. The engine hides it on a smash (smashable) and applies its reveal, flag and pop fields.
  defineKind('crust', {
    solid: true,
    ahead: 'wall',
    smashable: true,
    draw: function (g, e, E) {
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      g.fillStyle = '#e9b949'; ink(g, 0.09);
      g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
      ink(g, 0.06);
      g.beginPath();
      var n = Math.max(2, Math.round(h / 0.7));
      g.moveTo(e.x0 + w * 0.5, e.y1);
      for (var i = 1; i <= n; i++) g.lineTo(e.x0 + w * (i % 2 ? 0.28 : 0.72), e.y1 - h * i / n);
      g.stroke();
    }
  });

  // Dish: a light floating plate. A Headbutt shoves it along; it is solid, so it also carries whatever stands on it.
  defineKind('dish', {
    solid: true,
    ahead: 'ledge',
    shove: true,
    draw: function (g, e) {
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      g.fillStyle = '#cfe9e4'; ink(g, 0.08);
      g.beginPath(); g.moveTo(e.x0, e.y1); g.lineTo(e.x1, e.y1); g.lineTo(e.x1 - w * 0.12, e.y0); g.lineTo(e.x0 + w * 0.12, e.y0); g.closePath();
      g.fill(); g.stroke();
      ink(g, 0.05);
      g.beginPath(); g.moveTo(e.x0 + w * 0.2, e.y1 - h * 0.3); g.lineTo(e.x1 - w * 0.2, e.y1 - h * 0.3); g.stroke();
    }
  });

  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function wall(x0, x1, y0, y1, id) { return add({ k: 'wall', wall: true, x0: x0, x1: x1, y0: y0, y1: y1, id: id }); }
  function hazard(x0, x1, h, id) { return add({ k: 'hazard', x0: x0, x1: x1, y0: 0, y1: h, id: id }); }
  function cog(x, y, id, hidden) { return add({ k: 'cog', x: x, y: y, id: id, hidden: !!hidden }); }
  function nl(x, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: 0, y1: NL_TOP }); }

  nl(1, 0);
  floor(0, 400);
  add({ k: 'crust', x0: 60, x1: 61.2, y0: 0, y1: 1.6, id: 'crust1', revealId: 'cogCrust' });
  cog(62.6, 0.8, 'cogCrust', true);
  wall(80, 81.2, 0, 3.0, 'wallPlain');
  add({ k: 'dish', x0: 100, x1: 102.4, y0: 0.3, y1: 1.0, id: 'dish1' });
  wall(120, 121.2, 0, 5.0, 'wallKick');
  add({ k: 'crust', x0: 140, x1: 141.2, y0: 0, y1: 6.0, id: 'crustTall' });
  hazard(170, 182, 0.5, 'hazardWide');

  var L = {
    id: 99,
    lengthKL: 400,
    hush: { chase: false },
    music: { main: 'act-i-kitchen-foxtrot' },   // no meta row to name a track
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[99] = L;
})();
