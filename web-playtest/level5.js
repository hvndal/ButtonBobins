/* Button & Bobbin browser playtest: Level 5 "Spool Run" (design v3 Act II script; throwaway, not the shipping game).
 * Plain classic script. A Climb up the thread rack to the sewing machine: one-way pads rise 1.15 KL per 6.5 KL
 * of x with a landing every four pads; night-lights on the landings; Ushers and Dust Bunnies on the landings; the
 * webbed needle-threader jar on landing 2 hands out a gun (first pass: the Crossbow — the Thread Seeker is not
 * built, see SPEC "Level 5 gaps"); the Dress Form (850 hp) waits at the top. clearMinY 32: the exit needs height.
 *
 * Reuses kinds from level1/level2/level99 (floor, ledge, pad, cog, ribbon, nl, jar, l2bun, usher, ubolt).
 * No Math.random: the sim replays.
 */
(function () {
  'use strict';

  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var TU = window.BB_TUNING;
  var FPS = TU.physics.fixedHz;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var LEVEL_KL = 240;
  var CLEAR_MIN_Y = 32;
  var ents = [];

  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function ledge(x0, x1, y1) { return add({ k: 'ledge', x0: x0, x1: x1, y0: y1 - 0.4, y1: y1 }); }
  function pad(x0, x1, y1, id) { return add({ k: 'pad', oneWay: true, x0: x0, x1: x1, y0: y1 - 0.4, y1: y1, id: id }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id) { return add({ k: 'ribbon', x: x, y: y, id: id }); }
  function nl(x, y, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: y, y1: y + NL_TOP }); }

  // ---------- the Dress Form (mid-boss, 850 hp) ----------
  // A headless-able dress form on the top landing: wakes within 9 KL, sways toward the pair with tape-measure
  // arms, hurts on contact. First pass: no pin drops, no head-fall turn.
  defineKind('dressform', {
    touch: function (e, E) { E.hit(false, 'dressform'); },
    step: function (e, E) {
      if (e.dead) return;
      if (!e.wake && Math.abs(E.player().x - (e.x0 + e.x1) / 2) < 9) { e.wake = true; E.event('boss-wake', { id: e.id }); }
      if (!e.wake) return;
      e.t = (e.t || 0) + 1 / FPS;
      var P = E.player(), cx = (e.x0 + e.x1) / 2;
      var dir = P.x >= cx ? 1 : -1;
      e.x0 += dir * 0.9 / FPS; e.x1 += dir * 0.9 / FPS;
      e.y0 = e.baseY + Math.abs(Math.sin(e.t * 1.6)) * 0.5;   // the form bobs on its stand
      e.y1 = e.y0 + e.h0;
    },
    onKill: function (e, E) { E.event('freed', { id: e.id }); },
    draw: function (g, e, E) {
      var w = e.x1 - e.x0, cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
      g.lineWidth = 0.09; g.strokeStyle = '#1c1a2b'; g.lineJoin = 'round';
      // torso
      g.fillStyle = e.hurtF > 0 && !E.option('reduceFlashing') ? '#e8d9c0' : '#c9b393';
      g.beginPath(); g.ellipse(cx, cy, w / 2, (e.y1 - e.y0) / 2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      // neck + head
      g.fillStyle = '#c9b393';
      g.beginPath(); g.arc(cx, e.y1 + 0.35, 0.45, 0, Math.PI * 2); g.fill(); g.stroke();
      // tape-measure arms
      g.lineWidth = 0.07;
      var sway = Math.sin((e.t || 0) * 2.2) * 0.3;
      for (var sgn = -1; sgn <= 1; sgn += 2) {
        g.beginPath(); g.moveTo(cx + sgn * w * 0.4, cy + 0.2);
        g.lineTo(cx + sgn * (w * 0.4 + 0.9 + sway), cy - 0.5); g.stroke();
      }
      // face
      g.fillStyle = '#1c1a2b';
      g.beginPath(); g.arc(cx - 0.15, e.y1 + 0.45, 0.06, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + 0.15, e.y1 + 0.45, 0.06, 0, Math.PI * 2); g.fill();
      // stand
      g.lineWidth = 0.08;
      g.beginPath(); g.moveTo(cx, e.y0); g.lineTo(cx, e.baseY - 0.6); g.stroke();
      g.beginPath(); g.moveTo(cx - 0.7, e.baseY - 0.6); g.lineTo(cx + 0.7, e.baseY - 0.6); g.stroke();
    }
  });

  // ---------- layout: the staircase ----------
  floor(0, 8);
  var x = 8, y = 1.2, n = 0, nlIdx = 0;
  var landings = [];
  while (x < LEVEL_KL - 26) {
    pad(x, x + 4, y, 'p' + n);
    n++;
    if (n % 4 === 0) {
      ledge(x - 1, x + 6, y);
      nl(x + 2.5, y, nlIdx); nlIdx++;
      landings.push({ x: x + 2.5, y: y });
    }
    x += 6.5; y += 1.15;
  }
  // The top landing and the Dress Form's floor.
  var topY = y;
  ledge(LEVEL_KL - 26, LEVEL_KL, topY);
  nl(LEVEL_KL - 22, topY, nlIdx); nlIdx++;
  // Cogs along the climb.
  for (var c = 0; c < landings.length; c++) {
    var L = landings[c];
    cog(L.x - 1.5, L.y + 1.4, 'lc' + c + 'a'); cog(L.x + 1.5, L.y + 1.9, 'lc' + c + 'b');
  }
  for (var c2 = 0; c2 < 8; c2++) cog(20 + c2 * 9, 6 + c2 * 3.4, 'cog_' + c2);
  // Ribbons: r1 on the highest peg, r2 on landing 2's high pad, r3 near the top.
  ribbon(LEVEL_KL - 24, topY + 2.6, 'r1');
  if (landings[1]) ribbon(landings[1].x + 1, landings[1].y + 2.2, 'r2');
  ribbon(LEVEL_KL - 40, topY - 6, 'r3');
  // The webbed needle-threader jar on landing 2 (a coral pounce grants the gun).
  if (landings[1]) add({ k: 'jar', x0: landings[1].x - 0.8, x1: landings[1].x + 0.8, y0: landings[1].y, y1: landings[1].y + 0.9, id: 'threader' });
  // Enemies on the landings: bunnies and Ushers.
  landings.forEach(function (L, i) {
    for (var b = 0; b < 3; b++) add({ k: 'l2bun', id: 'b' + i + '_' + b, x: L.x - 1 + b * 1.6, base: L.y, px0: L.x - 3, px1: L.x + 3 });
    add({ k: 'usher', id: 'u' + i, px: L.x + 4, py: L.y + 3.4 });
    add({ k: 'ubolt', id: 'ub' + i, hidden: true, x: 0, y: 0, vx: 0, vy: 0, life: 0, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  });
  // The Dress Form at the top.
  var boss = add({ k: 'dressform', id: 'form', x0: LEVEL_KL - 16, x1: LEVEL_KL - 13, y0: topY, y1: topY + 2.6, hp: 850 });
  boss.h0 = 2.6; boss.baseY = topY;

  var L = {
    id: 5,
    backdropArt: 'wall_spools',
    lengthKL: LEVEL_KL,
    clearMinY: CLEAR_MIN_Y,
    camera: { climb: true },
    hush: { chase: false, creep: false, off: true },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[5] = L;
})();
