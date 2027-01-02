/* Button & Bobbin browser playtest: Level 3 "Toast of the Town" (design v3 script; throwaway, not the shipping game).
 * Plain classic script. A Stage ending in the first main boss, Ol' Crackle (2,400 hp), on the kitchen counter and the stove.
 * Every speed, timing and hit-point number comes from window.BB_TUNING (combat.crackle); the v3 ones are marked in
 * tuning.json, the rest are PLAYTEST guesses. No Math.random: the sim replays.
 *
 * The beats (design-v3 "Level 3"): a counter path (about 60 s) teaches the EX (a crumb wall only an EX, a Splinter Bolt or a
 * Purr Dash breaks) and fills the purr meter; the title card offers the Pocket; Phase 1 Popping Mad (toast mortars from three
 * slots, a cube or an EX into a glowing slot jams him 2 s); Phase 2 Hot Pursuit (ride the egg timer, jump his low cord whip,
 * butter pats make the timer slick); Phase 3 The Lever (burners 1 2 3, egg cups to ride up, web knots on his lever, a crumb tray
 * shield a carried cube knocks down). Weak to the Pepper Mill: a burst into the vent makes him sneeze away his next move, once
 * a phase. Freed, he pops a golden slice that becomes the dumbwaiter floor.
 *
 * Boss state lives in flat fields on the entity (no arrays), so a night-light rewind restores it exactly.
 */
(function () {
  'use strict';

  var TU = window.BB_TUNING;
  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var FPS = TU.physics.fixedHz;
  var DT = 1 / FPS;
  var PT = TU.body.heightKL / TU.v3.size.pairHeightPt;   // KL per pt
  var CK = TU.combat.crackle, VO = CK.volley, PS = CK.pursuit, LV = CK.lever, BU = CK.butter;
  var DB = TU.combat.enemy.dustBunny;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var CUBE_KL = TU.combat.cube.sizePt * PT;
  var ents = [];

  // Layout anchors (KL). The counter path runs 0 to A1; arena 1 is A1 to A1+10.4; the pursuit runs to A3; the stove arena is A3 to
  // A3+10.4; the pit (a dumbwaiter shaft) follows, the golden slice bridges it, and the exit is LEN.
  var A1 = 205, A3 = A1 + 106.6, PIT0 = A3 + 10.4, SLICE_W = 12, LEN = PIT0 + SLICE_W + 6;
  var BODY_W = 4, BODY_H = 3.1;
  var BODY1 = A1 + 6.1, BODY3 = A3 + 6.4;   // the body's left edge in arena 1 and at the stove

  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id, hidden) { return add({ k: 'ribbon', x: x, y: y, id: id, hidden: !!hidden }); }
  function nl(x, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: 0, y1: NL_TOP }); }
  function cube(x, id) { return add({ k: 'box', cube: true, x0: x, y0: 0, x1: x + CUBE_KL, y1: CUBE_KL, id: id }); }
  function bowl(x, id) { add({ k: 'l3bowl', id: 'bowl_' + id, x: x, cube: id, rt: 0, x0: x - 0.6, x1: x + 0.6, y0: 0, y1: 0.7 }); return cube(x - CUBE_KL / 2, id); }

  // ---------- helpers ----------
  function ink(g, lw) { g.lineWidth = lw; g.strokeStyle = '#1c1a2b'; }
  function away(e) { e.x0 = -1e6; e.x1 = -1e6 + 1; e.y0 = -1e6; e.y1 = -1e6 + 1; }
  // The hurt flash is a cream fill swap for 6 frames; Reduce flashing keeps the fill constant (render only).
  function flash(e, E) { var on = e.hurtF > 0 && !E.option('reduceFlashing'); if (on) E.noteDraw('hitFlash'); return on; }
  function rect(g, e) { var w = e.x1 - e.x0, h = e.y1 - e.y0; g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h); }
  // Colours: every one is a flat, saturated colour (never a grey: grey is only the Hush).
  var C = { toast: '#c98a3a', crust: '#9a5a22', chrome: '#e6b04a', chromeHit: '#fff4c8', copper: '#c9703a', tray: '#d9a05a', cup: '#f2cf63',
    timer: '#d9503a', butter: '#ffe27a', burner: '#7a3b4a', burnerHot: '#ff9a3c', knot: '#b79be0', slice: '#f0b84a', gate: '#8a5a3a',
    crumb: '#b88a54', shadow: 'rgba(60,25,60,0.5)', bowl: '#e8a0a8' };
  function dashed(g, on) { if (g.setLineDash) g.setLineDash(on ? [0.14, 0.1] : []); }

  // ---------- gates and the slice ----------
  defineKind('l3gate', {
    solid: true, ahead: 'wall',
    make: function (e) { e.fill = C.gate; },
    draw: function (g, e) {
      ink(g, 0.09); g.fillStyle = e.fill; rect(g, e);
      ink(g, 0.05); g.beginPath();
      for (var y = e.y0 + 0.9; y < e.y1; y += 0.9) { g.moveTo(e.x0, y); g.lineTo(e.x1, y); }
      g.stroke();
    }
  });
  // The golden slice, butter side up: the dumbwaiter floor over the shaft once Ol' Crackle is freed.
  defineKind('l3slice', {
    solid: true, ahead: 'ledge',
    make: function (e) { e.fill = C.slice; },
    draw: function (g, e) {
      ink(g, 0.09); g.fillStyle = e.fill; rect(g, e);
      g.fillStyle = C.butter; var bw = 1.6, bx = (e.x0 + e.x1) / 2 - bw / 2; g.fillRect(bx, e.y1 - 0.02, bw, 0.18); g.strokeRect(bx, e.y1 - 0.02, bw, 0.18);
      g.fillStyle = '#ffffff00';
      ink(g, 0.04); g.beginPath(); for (var x = e.x0 + 0.5; x < e.x1; x += 1.3) { g.moveTo(x, e.y1 - 0.1); g.lineTo(x + 0.3, e.y0 + 0.1); } g.stroke();
    }
  });

  // ---------- the counter path ----------
  // A pot lid: a pounce on it springs the pair and fills a purr pip (the engine counts a surface with onPounce).
  defineKind('l3lid', {
    solid: true, ahead: 'ledge',
    make: function (e) { e.fill = C.copper; e.sq = 0; },
    step: function (e) { if (e.sq > 0) e.sq--; },
    onPounce: function (e, E) { e.sq = 10; E.sfx('cup-ring'); },
    draw: function (g, e) {
      var cx = (e.x0 + e.x1) / 2, w = e.x1 - e.x0, h = e.y1 - e.y0, s = e.sq > 0 ? 0.8 : 1;
      ink(g, 0.08); g.fillStyle = e.fill;
      g.beginPath(); g.ellipse(cx, e.y0 + h * 0.3, w * 0.5, h * 0.55 * s, 0, Math.PI, 0); g.lineTo(cx + w * 0.5, e.y0); g.lineTo(cx - w * 0.5, e.y0); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(cx, e.y0 + h * 0.3 + h * 0.5 * s, 0.1, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });
  // The crumb wall: only an EX (the flick's button volley or the Pepper cloud), a Splinter Bolt or a Purr Dash breaks it. A chalk
  // double-tap glyph (two taps, no text) shows on it while it stands.
  defineKind('l3wall', {
    solid: true, ahead: 'wall',
    make: function (e) { e.fill = C.crumb; e.hp = CK.exTeach.wallHp; e.maxHp = e.hp; },
    onDamage: function (e, E, n, why) { if (why !== 'ex' && why !== 'splinter' && why !== 'purr-dash') e.hp = e.maxHp; },
    onKill: function (e, E) { e.hidden = true; e.solid = false; E.event('wall-crumble', { id: e.id }); E.sfx('scissor-crunch'); },
    draw: function (g, e, E) {
      if (e.hidden) return;
      ink(g, 0.09); g.fillStyle = flash(e, E) ? C.chromeHit : e.fill; rect(g, e);
      ink(g, 0.05); g.beginPath();
      var n = Math.round((e.y1 - e.y0) / 0.7);
      for (var i = 1; i < n; i++) { g.moveTo(e.x0, e.y0 + i * 0.7); g.lineTo(e.x1, e.y0 + i * 0.7 - 0.2); }
      g.stroke();
      var P = E.player();
      if (Math.abs(P.x - e.x0) < 14) {   // the chalk glyph: two tap dots with a ring, on the face
        var cx = e.x0 - 0.0, cy = e.y0 + 2.6;
        g.strokeStyle = '#fff6e0'; g.lineWidth = 0.07;
        g.beginPath(); g.arc(cx - 0.55, cy, 0.22, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(cx - 1.25, cy, 0.22, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.moveTo(cx - 0.9, cy + 0.5); g.lineTo(cx - 0.9, cy + 0.9); g.stroke();
      }
    }
  });
  // A sugar bowl: it puts its cube back after cubeRespawnS when the cube is spent or has been left far from it.
  defineKind('l3bowl', {
    make: function (e) { e.fill = C.bowl; },
    step: function (e, E) {
      var c = E.byId(e.cube);
      if (!c) return;
      if (c.state === 'carried' || c.state === 'flying' || c.state === 'falling') { e.rt = 0; return; }
      var cx = (c.x0 + c.x1) / 2;
      var gone = c.state === 'gone' || c.hidden || c.y1 < -0.5 || (c.state === 'loose' && Math.abs(cx - e.x) > 2.4);
      if (!gone) { e.rt = 0; return; }
      e.rt++;
      if (e.rt >= Math.round(CK.cubeRespawnS * FPS)) {
        e.rt = 0; c.hidden = false; c.state = 'loose'; c.vx = 0; c.vy = 0; c.travel = 0;
        c.x0 = e.x - CUBE_KL / 2; c.x1 = c.x0 + CUBE_KL; c.y0 = 0; c.y1 = CUBE_KL;
        E.event('cube-respawn', { id: e.cube });
      }
    },
    draw: function (g, e) {
      ink(g, 0.07); g.fillStyle = e.fill;
      g.beginPath(); g.ellipse(e.x, 0.35, 0.65, 0.34, 0, 0, Math.PI); g.lineTo(e.x - 0.65, 0.35); g.closePath(); g.fill(); g.stroke();
    }
  });
  // Butter pat: a slick patch. Standing on it, the ground speed-change rate drops to butter.rateMult (a hazard surface, not a wall).
  defineKind('l3butter', {
    make: function (e) { e.fill = C.butter; },
    step: function (e, E) {
      if (e.hidden) return;
      var P = E.player();
      if (P.grounded && P.x > e.x0 && P.x < e.x1 && P.y >= e.y0 - 0.06 && P.y <= e.y1) E.slick(BU.rateMult);
    },
    draw: function (g, e) {
      if (e.hidden) return;
      ink(g, 0.06); g.fillStyle = e.fill; rect(g, e);
      ink(g, 0.04); g.beginPath(); g.moveTo(e.x0 + 0.2, e.y0 + 0.05); g.lineTo(e.x0 + 0.5, e.y1 - 0.02); g.moveTo(e.x1 - 0.5, e.y0 + 0.05); g.lineTo(e.x1 - 0.2, e.y1 - 0.02); g.stroke();
    }
  });

  // ---------- the fight pieces ----------
  // A toast mortar: flies in an arc to where the pair stood when it fired (mortarFlightS), a shadow shows the landing the whole time,
  // then a blast (blastRadiusKL, blastS) that hurts. Hazards never rely on colour alone: the shadow is a dashed ring, the blast has spikes.
  defineKind('l3mortar', {
    make: function (e) { e.fill = C.toast; e.state = 'idle'; e.t = 0; e.hidden = true; },
    step: function (e, E) {
      if (e.state === 'fly') {
        e.t += DT;
        var u = Math.min(1, e.t / VO.mortarFlightS);
        var x = e.sx + (e.tx - e.sx) * u, y = e.sy * (1 - u) + 4.2 * u * (1 - u) * 2;
        e.x0 = x - 0.4; e.x1 = x + 0.4; e.y0 = y - 0.3; e.y1 = y + 0.3;
        if (u >= 1) { e.state = 'blast'; e.t = 0; }
      } else if (e.state === 'blast') {
        e.t += DT;
        e.x0 = e.tx - VO.blastRadiusKL; e.x1 = e.tx + VO.blastRadiusKL; e.y0 = 0; e.y1 = 1.5;
        if (e.t >= VO.blastS) { e.state = 'idle'; e.hidden = true; away(e); }
      }
    },
    touch: function (e, E) { if (e.state === 'blast') E.hit(false, 'mortar'); },
    draw: function (g, e, E) {
      if (e.state === 'idle') return;
      var u = e.state === 'fly' ? Math.min(1, e.t / VO.mortarFlightS) : 1;
      if (e.state === 'fly') {
        dashed(g, true); ink(g, 0.07); g.fillStyle = C.shadow;   // the landing shadow, with a dashed ring
        g.beginPath(); g.ellipse(e.tx, 0.06, VO.shadowRadiusKL * (0.4 + 0.6 * u), 0.2, 0, 0, Math.PI * 2); g.fill(); g.stroke(); dashed(g, false);
        var th = E.tuning.render.art.mortarKL, mx = (e.x0 + e.x1) / 2, my = (e.y0 + e.y1) / 2;
        var tb = { x0: mx - th / 2, x1: mx + th / 2, y0: my - th / 2, y1: my + th / 2 }, ik = E.hazardInk();
        E.spriteTint('toast_slice', { x0: tb.x0, x1: tb.x1, y0: tb.y0 - ik, y1: tb.y1 + ik }, '#1c1a2b', 1, 1);   // inked: it hurts to touch
        if (!E.sprite('toast_slice', tb)) {
          ink(g, 0.08); g.fillStyle = e.fill; rect(g, e);
          g.fillStyle = C.crust; g.fillRect(e.x0 + 0.1, e.y0 + 0.1, 0.6, 0.12);
        }
      } else {
        ink(g, 0.08); g.fillStyle = C.burnerHot;
        g.beginPath();
        for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, r = (i % 2 ? 0.55 : 1) * VO.blastRadiusKL; g.lineTo(e.tx + Math.cos(a) * r, 0.75 + Math.sin(a) * r * 0.75); }
        g.closePath(); g.fill(); g.stroke();
      }
    }
  });
  // The cord whip: a tell (the cord curls overhead, harmless) then a low band along the counter that hurts. Jump it.
  defineKind('l3whip', {
    make: function (e) { e.fill = C.crust; e.state = 'off'; e.hidden = true; },
    touch: function (e, E) { if (e.state === 'active') E.hit(false, 'whip'); },
    draw: function (g, e) {
      if (e.state === 'off') return;
      var w = e.x1 - e.x0;
      ink(g, 0.09); g.strokeStyle = e.fill;
      if (e.state === 'tell') {
        g.lineWidth = 0.1; g.beginPath(); g.moveTo(e.x1, e.y0 + 0.5);
        for (var i = 1; i <= 8; i++) g.lineTo(e.x1 - w * i / 8, e.y0 + 2.2 + Math.sin(i * 1.3) * 0.5);
        g.stroke();
      } else {
        g.fillStyle = e.fill; ink(g, 0.08); rect(g, e);
        g.strokeStyle = '#fff6e0'; g.lineWidth = 0.05; dashed(g, true);
        g.beginPath(); g.moveTo(e.x0, (e.y0 + e.y1) / 2); g.lineTo(e.x1, (e.y0 + e.y1) / 2); g.stroke(); dashed(g, false);
      }
    }
  });
  // The rolling egg timer: a one-way platform that Crackle drives (he sets e.dx). The pair rides it.
  defineKind('l3timer', {
    solid: true, oneWay: true, ahead: 'ledge',
    make: function (e) { e.fill = C.timer; e.dx = 0; e.hidden = true; },
    draw: function (g, e) {
      if (e.hidden) return;
      ink(g, 0.09); g.fillStyle = e.fill; rect(g, e);
      var cx = (e.x0 + e.x1) / 2;
      g.fillStyle = '#fff6e0'; ink(g, 0.06); g.beginPath(); g.arc(cx, e.y0 + 0.2, 0.34, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx, e.y0 + 0.2); g.lineTo(cx + 0.2, e.y0 + 0.36); g.stroke();
      g.beginPath(); g.arc(e.x0 + 0.5, e.y0 - 0.04, 0.4, 0, Math.PI * 2); g.arc(e.x1 - 0.5, e.y0 - 0.04, 0.4, 0, Math.PI * 2); g.fillStyle = C.crust; g.fill(); g.stroke();
    }
  });
  // An egg cup: a stomp (pounce) springs it up cupHeightKL, it carries the pair, holds cupUpS and settles back.
  defineKind('l3egg', {
    solid: true, ahead: 'ledge',
    make: function (e) { e.fill = C.cup; e.state = 'idle'; e.t = 0; e.dy = 0; e.base = e.y1; },
    step: function (e, E) {
      e.dy = 0;
      var d = LV.cupRiseKLs * DT;
      if (e.state === 'up') {
        if (e.y1 < LV.cupHeightKL) { var m = Math.min(d, LV.cupHeightKL - e.y1); e.y1 += m; e.dy = m; }
        else { e.t += DT; if (e.t >= LV.cupUpS) e.state = 'down'; }
      } else if (e.state === 'down') {
        var m2 = Math.min(d, e.y1 - e.base);
        e.y1 -= m2; e.dy = -m2;
        if (e.y1 <= e.base + 1e-6) { e.y1 = e.base; e.state = 'idle'; e.t = 0; }
      }
    },
    coral: function (e) { return e.state === 'idle'; },
    onPounce: function (e, E) {
      if (e.state !== 'idle') return;
      e.state = 'up'; e.t = 0; E.sfx('egg-cup-spring'); E.event('egg-cup', { id: e.id });
    },
    draw: function (g, e) {
      var w = e.x1 - e.x0, cx = (e.x0 + e.x1) / 2;
      ink(g, 0.08); g.fillStyle = e.fill;
      g.fillRect(cx - w * 0.14, 0, w * 0.28, Math.max(0, e.y1 - 0.5)); g.strokeRect(cx - w * 0.14, 0, w * 0.28, Math.max(0, e.y1 - 0.5));
      g.beginPath(); g.moveTo(e.x0, e.y1); g.lineTo(e.x1, e.y1); g.lineTo(cx + w * 0.3, e.y1 - 0.5); g.lineTo(cx - w * 0.3, e.y1 - 0.5); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = C.burnerHot; g.beginPath(); g.ellipse(cx, e.y1 + 0.02, w * 0.3, 0.1, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });
  // A stove burner: Crackle lights 1, 2, 3 in turn (a 0.8 s glow, then hot). Hot burners hurt. Flames are drawn as tongues
  // (a shape cue as well as colour); with Reduce Flashing the glow does not pulse.
  defineKind('l3burner', {
    ahead: 'hazard',
    make: function (e) { e.fill = C.burner; e.st = 0; },
    touch: function (e, E) { if (e.st === 2) E.hit(false, 'burner'); },
    draw: function (g, e, E) {
      var w = e.x1 - e.x0;
      ink(g, 0.08); g.fillStyle = e.st === 2 ? C.burnerHot : e.fill;
      g.fillRect(e.x0, 0, w, 0.18); g.strokeRect(e.x0, 0, w, 0.18);
      if (e.st === 1) {
        var pulse = E.option('reduceFlashing') ? 1 : 0.6 + 0.4 * Math.sin(E.t() * 24);
        dashed(g, true); ink(g, 0.06 * pulse + 0.03); g.strokeStyle = C.burnerHot; g.strokeRect(e.x0 + 0.05, 0.05, w - 0.1, 0.5); dashed(g, false);
      } else if (e.st === 2) {
        g.fillStyle = C.burnerHot; ink(g, 0.06);
        for (var x = e.x0 + 0.1; x < e.x1 - 0.2; x += 0.35) { g.beginPath(); g.moveTo(x, 0.18); g.lineTo(x + 0.17, 0.95); g.lineTo(x + 0.34, 0.18); g.closePath(); g.fill(); g.stroke(); }
      }
    }
  });
  // A web knot on his lever: only the Headbutt Dash or a Purr Dash cuts it. When the third is cut he is freed.
  defineKind('l3knot', {
    make: function (e) { e.fill = C.knot; e.hp = 100; e.maxHp = 100; },
    onDamage: function (e, E, n, why) {
      if (why === 'headbutt' || why === 'purr-dash') E.damage(e, e.hp, 'knot', { noPips: true });
      else e.hp = e.maxHp;
    },
    onKill: function (e, E) {
      e.hidden = true;
      var c = E.byId('crackle');
      if (!c) return;
      c.knots++;
      E.event('knot-cut', { n: c.knots });
      E.sfx('scissor-crunch');
      c.floorHp = Math.ceil(P3_HP * (LV.knots - c.knots) / LV.knots);
      if (c.knots >= LV.knots) { c.hp = 1; E.damage(c, 1, 'knot', { noPips: true }); }
      else c.hp = c.floorHp;
    },
    draw: function () {},   // drawn by overlay, after the Cogs panel, so the panel never hides a knot
    overlay: function (g, e, E) {
      if (e.hidden) return;
      var cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
      ink(g, 0.07); g.fillStyle = flash(e, E) ? C.chromeHit : e.fill;
      g.beginPath(); g.ellipse(cx, cy, 0.38, 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx - 0.3, cy - 0.25); g.lineTo(cx + 0.3, cy + 0.25); g.moveTo(cx + 0.3, cy - 0.25); g.lineTo(cx - 0.3, cy + 0.25); g.stroke();
    }
  });
  // The crumb tray: his shield for the knots. It rises every trayEveryS and stays up trayUpS; a carried cube thrown at it knocks it
  // down until the next cycle. Nothing else dents it.
  defineKind('l3tray', {
    solid: true, ahead: 'wall',
    make: function (e) { e.fill = C.tray; e.hp = 1e6; e.maxHp = 1e6; e.state = 'down'; e.t = 0; e.hidden = false; e.bx0 = e.x0; e.bx1 = e.x1; e.by1 = e.y1; away(e); e.solid = false; },
    step: function (e, E) {
      if (!E.flag('trayOn')) return;
      e.t += DT;
      var c = E.byId('crackle');
      if (e.state === 'down' && e.t >= LV.trayEveryS - LV.trayUpS && !e.raised) {
        e.raised = true;
        if (c && c.skip) { c.skip = 0; E.event('crackle-skipped', { what: 'tray' }); }
        else { e.state = 'up'; e.solid = true; e.x0 = e.bx0; e.x1 = e.bx1; e.y0 = 0; e.y1 = e.by1; E.sfx('crumb-tray'); E.event('tray-up', {}); }
      }
      if (e.state === 'up' && e.t >= LV.trayEveryS - LV.trayUpS + LV.trayUpS) { e.state = 'down'; e.solid = false; away(e); }
      if (e.t >= LV.trayEveryS) { e.t = 0; e.raised = false; if (e.state === 'up') { e.state = 'down'; e.solid = false; away(e); } }
    },
    onDamage: function (e, E, n, why) {
      e.hp = e.maxHp;
      if (why === 'cube' && e.state === 'up') { e.state = 'down'; e.solid = false; away(e); E.sfx('crumb-tray'); E.event('tray-down', {}); }
    },
    draw: function (g, e, E) {
      if (e.state !== 'up') return;
      ink(g, 0.09); g.fillStyle = flash(e, E) ? C.chromeHit : e.fill; rect(g, e);
      ink(g, 0.05); g.fillStyle = C.crumb;
      for (var y = 0.6; y < e.y1 - 0.3; y += 0.8) g.fillRect(e.x0 + 0.06, y, e.x1 - e.x0 - 0.12, 0.25);
    }
  });

  // ---------- Ol' Crackle ----------
  // States: sleep (waits for the pair), fight (Phase 1), trans (between phases), pursuit (Phase 2 run), stand (Phase 2 or 3 at the
  // stove), freed. hp is clamped to floorHp until the phase ends (the knots end Phase 3). Everything is a flat field.
  var P2_HP = Math.round(CK.hp * CK.phase2Frac), P3_HP = Math.round(CK.hp * CK.phase3Frac);
  function fr(s) { return Math.round(s * FPS); }
  function setBox(e) { e.x1 = e.x0 + BODY_W; e.y0 = 0; e.y1 = BODY_H; }
  function slotX(e, i) { return e.x0 + 0.9 + i * 1.1; }
  function openSlots(e) { return e.s0 === 1 || e.s0 === 2 || e.s1 === 1 || e.s1 === 2 || e.s2 === 1 || e.s2 === 2; }
  function volleyOn(e) { return e.state === 'fight' || (e.state === 'stand' && e.phase === 2); }

  function startVolley(e, E) {
    e.vol++; e.jamN = 0;
    for (var i = 0; i < 3; i++) { e['s' + i] = 0; e['d' + i] = fr(i * VO.slotStaggerS) + 1; }
    E.event('volley', { n: e.vol, phase: e.phase });
  }
  function fireSlot(e, E, i) {
    var P = E.player(), m = E.byId('mortar' + i);
    if (!m || m.state !== 'idle') return;
    m.hidden = false; m.state = 'fly'; m.t = 0; m.sx = slotX(e, i); m.sy = BODY_H + 0.2; m.tx = P.x;
    E.sfx('toast-mortar'); E.event('mortar', { slot: i, tx: Math.round(P.x * 1000) / 1000 });
  }
  function tickSlots(e, E) {
    for (var i = 0; i < 3; i++) {
      var s = e['s' + i];
      if (s === 0 && e['d' + i] > 0) { if (--e['d' + i] === 0) { e['s' + i] = 1; e['t' + i] = fr(VO.glowS); E.event('slot-glow', { slot: i }); } }
      else if (s === 1) { if (--e['t' + i] <= 0) { fireSlot(e, E, i); e['s' + i] = 2; e['t' + i] = fr(VO.openAfterFireS); } }
      else if (s === 2) { if (--e['t' + i] <= 0) e['s' + i] = 0; }
    }
  }
  function tryJam(e, E, why) {
    if (!volleyOn(e) || E.frame() - e.lastJam < fr(0.35)) return;
    var h = E.lastHit();
    if (h.y < e.y0 + 0.9) return;   // the slots are along the top: a hit on his feet does not reach them
    var slot = -1, i;
    for (i = 0; i < 3 && slot < 0; i++) if (e['s' + i] === 1) slot = i;
    for (i = 0; i < 3 && slot < 0; i++) if (e['s' + i] === 2) slot = i;
    if (slot < 0) return;
    e.lastJam = E.frame();
    var wasGlow = e['s' + slot] === 1;
    e['s' + slot] = 3;
    e.stallUntil = E.frame() + fr(CK.jamS);
    e.jamN++;
    E.sfx('caramel-jam');
    E.event('jam', { slot: slot, n: e.jamN, why: why, cancelled: wasGlow });
    if (e.jamN >= 3) { E.setFlag('jam3', true); E.event('jam3', {}); }
  }
  function sneeze(e, E) {
    var key = 'sz' + e.phase;
    if (e[key]) return;
    var h = E.lastHit();
    if (h.x > e.x0 + 1.4 || h.y < 0.2 || h.y > BODY_H - 0.5) return;   // the vent is low on his front face
    e[key] = 1; e.skip = 1;
    e.stallUntil = E.frame() + fr(CK.sneezeStallS); e.sneezeF = fr(CK.sneezeStallS);
    E.sfx('sneeze-cloud'); E.event('crackle-sneeze', { phase: e.phase });
  }
  function toPhase(e, E, ph) {
    e.phase = ph; e.t = 0; e.skip = 0;
    for (var i = 0; i < 3; i++) { e['s' + i] = 0; e['d' + i] = 0; }
    E.event('phase', { phase: ph, hp: Math.round(e.hp) });
    E.freeze('bossPhase');
    E.sfx('boss-telegraph');
  }
  function lockCam(E, x) { E.setFlag('camLockX', x); }
  function gate(E, id, on) { var g = E.byId(id); if (!g) return; g.hidden = !on; }

  defineKind('crackle', {
    artGroup: 'crackle',
    solid: true, ahead: 'wall',
    make: function (e) {
      e.fill = C.chrome; e.hp = CK.hp; e.maxHp = CK.hp; e.gunMult = { pepper: CK.weakMult };
      e.state = 'sleep'; e.phase = 1; e.floorHp = P2_HP; e.t = 0; e.vt = 0; e.wt = 0; e.wph = 0; e.go = 0; e.skip = 0; e.vol = 0; e.jamN = 0; e.lastJam = -1e9;
      e.sz1 = 0; e.sz2 = 0; e.sz3 = 0; e.sneezeF = 0; e.knots = 0; e.bn = 0; e.bs = 0; e.bt = 0;
      for (var i = 0; i < 3; i++) { e['s' + i] = 0; e['d' + i] = 0; e['t' + i] = 0; }
      e.x0 = BODY1; setBox(e);
    },
    step: function (e, E) {
      var P = E.player(), timer = E.byId('timer');
      if (timer) timer.dx = 0;
      if (e.dead) return;
      if (e.sneezeF > 0) e.sneezeF--;
      // Wake: Phase 1 when the pair crosses into arena 1; a test (or a skipped route) starting at the stove goes straight to it.
      if (e.state === 'sleep') {
        if (P.x >= A1 + 0.2 && P.x < A1 + 9) {
          e.state = 'fight'; e.phase = 1; e.x0 = BODY1; e.vt = 1.2; e.floorHp = Math.max(P2_HP, 1);
          lockCam(E, A1); gate(E, 'gate1', true); gate(E, 'gate2', true);
          E.sfx('boss-telegraph'); E.event('crackle-wake', {});
        } else if (P.x >= A3 + 0.4) {
          e.state = 'stand'; e.phase = 2; e.x0 = BODY3; e.vt = 1.2; e.floorHp = P3_HP; e.solid = true;
          lockCam(E, A3); gate(E, 'gate3', true); E.event('crackle-wake', {});
        }
        setBox(e);
        return;
      }
      // Phase switches.
      if (e.state === 'fight' && e.phase === 1 && e.hp <= P2_HP) {
        e.state = 'trans'; toPhase(e, E, 2); e.floorHp = P3_HP; e.solid = false; e.go = 0;
        lockCam(E, false); gate(E, 'gate1', false); gate(E, 'gate2', false);
      }
      if (e.state === 'stand' && e.phase === 2 && e.hp <= P3_HP && P.x >= A3 + 0.4) {
        e.state = 'trans'; toPhase(e, E, 3); e.floorHp = P3_HP;
        lockCam(E, A3); gate(E, 'gate3', true);
      }
      if (e.state === 'stand' && e.phase === 2 && P.x >= A3 + 0.4 && !E.flag('camLockX')) { lockCam(E, A3); gate(E, 'gate3', true); }
      var stalled = E.stalled(e);

      if (e.state === 'trans') {
        e.t += DT;
        if (e.t >= CK.transitionS) {
          e.t = 0;
          if (e.phase === 2) {
            e.state = 'pursuit'; e.go = 0; e.vt = 0; e.wt = PS.whipEveryS * 0.6;
            if (timer) { timer.hidden = false; timer.x1 = e.x0 - PS.gapAheadKL; timer.x0 = timer.x1 - PS.timerLenKL; timer.y1 = PS.timerTopKL; timer.y0 = PS.timerTopKL - 0.4; }
            for (var b = 0; b < 2; b++) { var bt = E.byId('pat' + b); if (bt) bt.hidden = false; }
          } else {
            e.state = 'stand'; e.vt = 1; E.setFlag('trayOn', true);
            for (var k = 0; k < LV.knots; k++) { var kn = E.byId('knot' + k); if (kn) kn.hidden = false; }
            e.bn = 0; e.bs = 0; e.bt = 0;
          }
        }
        setBox(e);
        return;
      }

      if (volleyOn(e)) {
        if (!stalled) {
          e.vt -= DT;
          if (e.vt <= 0) {
            e.vt = VO.everyS;
            if (e.skip) { e.skip = 0; E.event('crackle-skipped', { what: 'volley' }); } else startVolley(e, E);
          }
          tickSlots(e, E);
        }
      }

      if (e.state === 'pursuit') {
        var onTimer = timer && E.ents()[P.rideEnt] === timer && P.grounded;
        if (!e.go && (onTimer || e.t > 3)) { e.go = 1; E.event('pursuit-go', {}); }
        e.t += DT;
        if (e.go && !stalled) {
          var step = PS.timerSpeedKLs * DT, fin = BODY3;
          e.x0 = Math.min(fin, e.x0 + step);
          var tx1 = Math.min(A3 - 1.1, e.x0 - PS.gapAheadKL);
          if (timer) { var nx = timer.x1; timer.dx = tx1 - nx; timer.x1 = tx1; timer.x0 = tx1 - PS.timerLenKL; }
          // The pair left behind is carried back onto the timer for a bell (a lag rescue).
          if (timer && P.x < timer.x0 - 10 && e.x0 < fin) { E.hit(false, 'lag'); P.x = timer.x0 + 1; P.y = timer.y1; P.vx = 0; P.vy = 0; E.event('lag-rescue', {}); }
          // The whip: every whipEveryS a tell (0.9 s), then the cord (0.5 s).
          e.wt -= DT;
          var w = E.byId('whip');
          if (e.wph === 0 && e.wt <= 0) {
            e.wt = PS.whipEveryS;
            if (e.skip) { e.skip = 0; E.event('crackle-skipped', { what: 'whip' }); }
            else { e.wph = 1; e.wp = 0; E.sfx('cord-whip'); E.event('whip-tell', {}); }
          }
          if (e.wph > 0) {
            e.wp += DT;
            if (e.wph === 1 && e.wp >= PS.whipTellS) { e.wph = 2; e.wp = 0; E.event('whip', {}); }
            else if (e.wph === 2 && e.wp >= PS.whipActiveS) { e.wph = 0; }
          }
          if (w) {
            w.hidden = e.wph === 0; w.state = e.wph === 0 ? 'off' : (e.wph === 1 ? 'tell' : 'active');
            w.x0 = e.x0 - PS.whipReachKL; w.x1 = e.x0; w.y0 = PS.whipHeightKL - 0.6; w.y1 = PS.whipHeightKL;
          }
          if (e.x0 >= fin) {
            e.state = 'stand'; e.solid = true; e.vt = 1.5; e.wph = 0; if (w) { w.hidden = true; w.state = 'off'; }
            E.event('pursuit-end', {});
          }
        }
      }

      // Pats ride the timer's top.
      if (timer && !timer.hidden) {
        for (var q = 0; q < 2; q++) {
          var pt = E.byId('pat' + q);
          if (!pt) continue;
          var ox = q === 0 ? 0.6 : 3.3;
          pt.x0 = timer.x0 + ox; pt.x1 = pt.x0 + PS.butterPatWKL; pt.y0 = timer.y1; pt.y1 = timer.y1 + 0.1;
        }
      }

      // Phase 3: burners 1, 2, 3 light in turn.
      if (e.state === 'stand' && e.phase === 3 && !stalled) {
        e.bt += DT;
        var bi = e.bn, bu = E.byId('burn' + (bi + 1)), len = e.bs === 0 ? LV.burnerGlowS : (e.bs === 1 ? LV.burnerOnS : LV.burnerGapS);
        if (e.bt === DT && e.bs === 0 && bu) { bu.st = 1; E.sfx('burner-on'); E.event('burner', { idx: bi + 1, stage: 'glow' }); }
        if (e.bt >= len) {
          e.bt = 0;
          if (e.bs === 0) { e.bs = 1; if (bu) bu.st = 2; E.event('burner', { idx: bi + 1, stage: 'on' }); }
          else if (e.bs === 1) { e.bs = 2; if (bu) bu.st = 0; }
          else { e.bs = 0; e.bn = (e.bn + 1) % 3; }
        }
      }
      if (e.state === 'stand' && e.phase === 3 && e.floorHp !== undefined && e.hp < e.floorHp && e.hp > 0) e.hp = e.floorHp;
      setBox(e);
    },
    onDamage: function (e, E, n, why) {
      if (why === 'cube' || why === 'ex' || why === 'splinter') tryJam(e, E, why);
      if (why === 'pepper') sneeze(e, E);
      if (e.hp < e.floorHp) e.hp = e.floorHp;
    },
    onKill: function (e, E) {
      e.state = 'freed'; e.solid = false; e.hp = 0;
      E.setFlag('camLockX', false);
      ['gate1', 'gate2', 'gate3'].forEach(function (id) { gate(E, id, false); });
      for (var i = 0; i < 3; i++) { var bu = E.byId('burn' + (i + 1)); if (bu) bu.st = 0; var kn = E.byId('knot' + i); if (kn) kn.hidden = true; var mo = E.byId('mortar' + i); if (mo) { mo.state = 'idle'; mo.hidden = true; away(mo); } }
      var tr = E.byId('tray'); if (tr) { tr.state = 'down'; tr.solid = false; away(tr); }
      E.setFlag('trayOn', false);
      var sl = E.byId('slice'); if (sl) sl.hidden = false;
      if (E.hits() === 0) E.reveal('r_nobells');
      if (E.flag('jam3')) E.reveal('r_jam3');
      E.sfx('toaster-ding'); E.event('crackle-freed', { hits: E.hits() });
      E.card('freed');
    },
    draw: function (g, e, E) {
      var x0 = e.x0, cx = x0 + BODY_W / 2, fr_ = flash(e, E);
      var freed = e.state === 'freed', t = E.t();
      // The pack's toaster: bouncing on the stove, glowing between phases, red hot on the run, grinning once freed. It is drawn a little wider
      // than it is, to fill its box; the slots, vent, lever and hp bar stay where the sim has them, drawn over it. The old inked body until it loads.
      var AT = E.tuning.render.art, beat = E.option('reduceShake') ? 0 : Math.floor(t / AT.crackleBobS) % 2;
      var name = freed ? 'crackle_2' : e.state === 'trans' ? 'crackle_glow' : e.state === 'pursuit' ? (beat ? 'crackle_hot_2' : 'crackle_hot_1') : 'crackle_1';
      var bob = name === 'crackle_1' && beat && e.state !== 'sleep' ? 0.97 : 1;   // a small bounce while he fights
      var R = E.spriteRect(name, { x0: x0, x1: x0 + BODY_W, y0: 0, y1: BODY_H * bob });
      var aw = R ? (R.x1 - R.x0) * AT.crackleWiden : 0, drawn = !!R && E.spriteBox(name, cx - aw / 2, R.y0, aw, R.y1 - R.y0);
      if (drawn) {
        if (fr_) E.spriteBox(name, cx - aw / 2, R.y0, aw, R.y1 - R.y0, C.chromeHit, 0.85);
        E.noteDraw('crackle:' + name);
      } else {
        ink(g, 0.1); g.fillStyle = fr_ ? C.chromeHit : e.fill;
        g.beginPath(); g.moveTo(x0, 0.1); g.lineTo(x0, BODY_H - 0.4); g.quadraticCurveTo(x0, BODY_H, x0 + 0.5, BODY_H); g.lineTo(x0 + BODY_W - 0.5, BODY_H); g.quadraticCurveTo(x0 + BODY_W, BODY_H, x0 + BODY_W, BODY_H - 0.4); g.lineTo(x0 + BODY_W, 0.1); g.closePath(); g.fill(); g.stroke();
      }
      // slots on top
      for (var i = 0; i < 3; i++) {
        var sx = slotX(e, i), s = e['s' + i];
        ink(g, 0.07);
        g.fillStyle = s === 3 ? '#a0642a' : (s === 0 ? '#3b2f3a' : C.burnerHot);
        g.fillRect(sx - 0.4, BODY_H - 0.22, 0.8, 0.34); g.strokeRect(sx - 0.4, BODY_H - 0.22, 0.8, 0.34);
        if (s === 1 || s === 2) {   // glowing or open: a toast flame tongue (a shape as well as colour)
          var pulse = E.option('reduceFlashing') ? 1 : 0.85 + 0.15 * Math.sin(t * 30);
          g.fillStyle = s === 1 ? C.burnerHot : C.butter;
          g.beginPath(); g.moveTo(sx - 0.3, BODY_H + 0.1); g.lineTo(sx, BODY_H + 0.1 + 0.6 * pulse); g.lineTo(sx + 0.3, BODY_H + 0.1); g.closePath(); g.fill(); g.stroke();
        }
        if (s === 3) { g.fillStyle = '#7a4418'; g.beginPath(); g.ellipse(sx, BODY_H + 0.05, 0.38, 0.22, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
      }
      // face (looks left), dials, the vent
      ink(g, 0.06); g.fillStyle = '#fff6e0';
      var ey = 2.1;
      if (e.sneezeF > 0) {   // the sneeze hurt drawing: eyes squeezed, puffs out of the vent
        if (!drawn) { g.beginPath(); g.moveTo(x0 + 0.5, ey); g.lineTo(x0 + 1.0, ey + 0.15); g.moveTo(x0 + 1.4, ey + 0.15); g.lineTo(x0 + 1.9, ey); g.stroke(); }
        for (var p = 0; p < 3; p++) { g.fillStyle = 'rgba(255,226,122,0.9)'; g.beginPath(); g.arc(x0 - 0.2 - p * 0.35, 0.9 + p * 0.25, 0.22, 0, Math.PI * 2); g.fill(); g.stroke(); }
      } else if (drawn) {   // the art has its own face, dial and legs
      } else if (freed) {
        g.beginPath(); g.arc(x0 + 0.8, ey, 0.2, Math.PI, 0); g.arc(x0 + 1.6, ey, 0.2, Math.PI, 0); g.stroke();
        g.beginPath(); g.arc(x0 + 1.2, ey - 0.3, 0.5, 0.2, Math.PI - 0.2); g.stroke();
      } else {
        g.beginPath(); g.arc(x0 + 0.8, ey, 0.22, 0, Math.PI * 2); g.arc(x0 + 1.6, ey, 0.22, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#1c1a2b'; g.beginPath(); g.arc(x0 + 0.72, ey, 0.09, 0, Math.PI * 2); g.arc(x0 + 1.52, ey, 0.09, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(x0 + 0.5, ey + 0.5); g.lineTo(x0 + 1.9, ey + 0.4); g.stroke();
      }
      ink(g, 0.05); g.fillStyle = '#3b2f3a';   // the vent: three slits low on the front
      for (var v = 0; v < 3; v++) g.fillRect(x0 + (drawn ? 0.7 : 0.12), 0.55 + v * 0.28, 0.55, 0.12);   // on the pack toaster's front, inside the vent's hit band
      g.strokeStyle = '#1c1a2b';
      if (!drawn) { g.beginPath(); g.arc(x0 + BODY_W - 0.7, 1.4, 0.28, 0, Math.PI * 2); g.stroke(); }
      if (!drawn && (e.state === 'pursuit' || e.state === 'trans')) { ink(g, 0.09); g.beginPath(); g.moveTo(x0 + 1, 0.1); g.lineTo(x0 + 0.6 + Math.sin(t * 14) * 0.3, -0.3); g.moveTo(x0 + 3, 0.1); g.lineTo(x0 + 3.4 - Math.sin(t * 14) * 0.3, -0.3); g.stroke(); }
      if (e.phase === 3 && e.state !== 'freed') {   // the lever
        ink(g, 0.12); g.beginPath(); g.moveTo(x0 + 0.4, BODY_H - 0.3); g.lineTo(x0 - 0.9, 4.6); g.stroke();
        g.fillStyle = '#e0664f'; g.beginPath(); g.arc(x0 - 0.9, 4.6, 0.25, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      if (freed) { ink(g, 0.05); g.strokeStyle = '#fff6e0'; for (var s2 = 0; s2 < 4; s2++) { var a = t * 2 + s2 * 1.57; g.beginPath(); g.moveTo(cx + Math.cos(a) * 2.4, 1.6 + Math.sin(a) * 1.8); g.lineTo(cx + Math.cos(a) * 2.8, 1.6 + Math.sin(a) * 2.2); g.stroke(); } }
      // hp bar above him, with the phase marks
      if (!freed && e.state !== 'sleep') {
        var bw = BODY_W, by = BODY_H + 1.2;
        by = Math.min(by, E.hudClearKL() - 0.22);   // render only: the bar rides below the Cogs panel instead of running under it
        E.noteRect('crackle-hp', x0, by, x0 + bw, by + 0.22);
        ink(g, 0.05); g.fillStyle = '#2c3e6b'; g.fillRect(x0, by, bw, 0.22); g.fillStyle = C.burnerHot; g.fillRect(x0, by, bw * Math.max(0, e.hp) / e.maxHp, 0.22); g.strokeRect(x0, by, bw, 0.22);
        g.beginPath(); g.moveTo(x0 + bw * CK.phase2Frac, by); g.lineTo(x0 + bw * CK.phase2Frac, by + 0.22); g.moveTo(x0 + bw * CK.phase3Frac, by); g.lineTo(x0 + bw * CK.phase3Frac, by + 0.22); g.stroke();
      }
    }
  });

  // ---------- layout: the counter path ----------
  floor(-5, PIT0);
  floor(PIT0 + SLICE_W, LEN + 6);
  nl(2, 0);
  for (var c0 = 0; c0 < 4; c0++) cog(7 + c0 * 2.2, 1.1, 'p0_' + c0);
  bowl(16, 'cube1');
  // The EX lesson: two lids fill two pips, the crumb wall needs an EX (double-tap Throw, or Y), four more lids fill the meter.
  add({ k: 'l3lid', id: 'lid0', x0: 22, x1: 24.4, y0: 0, y1: 0.8 });
  add({ k: 'l3lid', id: 'lid1', x0: 28, x1: 30.4, y0: 0, y1: 0.8 });
  add({ k: 'l3wall', id: 'exwall', x0: 38, x1: 39.2, y0: 0, y1: 4.6 });
  for (var c1 = 0; c1 < 3; c1++) cog(32 + c1 * 1.8, 1.2, 'p1_' + c1);
  for (var li = 0; li < 4; li++) add({ k: 'l3lid', id: 'lid' + (2 + li), x0: 46 + li * 6, x1: 48.4 + li * 6, y0: 0, y1: 0.8 });
  for (var c2 = 0; c2 < 4; c2++) cog(50 + c2 * 5, 2.0, 'p2_' + c2);
  nl(72, 1);
  // Bunnies and a slick stretch of butter.
  for (var b1 = 0; b1 < 3; b1++) add({ k: 'l2bun', id: 'bunA' + b1, x: 84 + b1 * 3.2, base: 0, px0: 80, px1: 98 });
  add({ k: 'l3butter', id: 'butterA', x0: 102, x1: 106.4, y0: 0, y1: 0.12 });
  add({ k: 'l3butter', id: 'butterB', x0: 108, x1: 111, y0: 0, y1: 0.12 });
  bowl(116, 'cube2');
  for (var c3 = 0; c3 < 4; c3++) cog(120 + c3 * 2.4, 1.2, 'p3_' + c3);
  nl(130, 2);
  for (var b2 = 0; b2 < 4; b2++) add({ k: 'l2bun', id: 'bunB' + b2, x: 142 + b2 * 3, base: 0, px0: 138, px1: 160 });
  add({ k: 'l3lid', id: 'lid6', x0: 166, x1: 168.4, y0: 0, y1: 0.8 });
  add({ k: 'l3lid', id: 'lid7', x0: 174, x1: 176.4, y0: 0, y1: 0.8 });
  bowl(182, 'cube3');
  for (var c4 = 0; c4 < 4; c4++) cog(186 + c4 * 2.4, 1.2, 'p4_' + c4);
  nl(A1 - 4, 3);
  nl(A3 + 0.6, 4);

  // ---------- arena 1 (Phase 1 and the start of Phase 2) ----------
  add({ k: 'l3gate', id: 'gate1', hidden: true, x0: A1 - 0.5, x1: A1 - 0.1, y0: 0, y1: 9 });
  add({ k: 'l3gate', id: 'gate2', hidden: true, x0: A1 + 10.3, x1: A1 + 10.7, y0: 0, y1: 9 });
  bowl(A1 + 1.4, 'cubeA1'); bowl(A1 + 3.0, 'cubeA2'); bowl(A1 + 4.6, 'cubeA3');
  add({ k: 'crackle', id: 'crackle' });
  for (var mi = 0; mi < 3; mi++) add({ k: 'l3mortar', id: 'mortar' + mi, sx: 0, sy: 0, tx: 0, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  add({ k: 'l3whip', id: 'whip', x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  add({ k: 'l3timer', id: 'timer', oneWay: true, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  for (var pi = 0; pi < 2; pi++) add({ k: 'l3butter', id: 'pat' + pi, hidden: true, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });

  // ---------- the pursuit (cogs along the counter) ----------
  for (var c5 = 0; c5 < 8; c5++) cog(A1 + 14 + c5 * 11, 2.6, 'p5_' + c5);

  // ---------- the stove arena (Phase 3) ----------
  add({ k: 'l3gate', id: 'gate3', hidden: true, x0: A3 - 0.4, x1: A3 + 0.0, y0: 0, y1: 9 });
  bowl(A3 + 0.8, 'cubeS1');
  add({ k: 'l3egg', id: 'cupA', x0: A3 + 1.3, x1: A3 + 2.3, y0: 0, y1: 0.9 });
  add({ k: 'l3egg', id: 'cupB', x0: A3 + 2.3, x1: A3 + 3.3, y0: 0, y1: 0.9 });
  for (var bi = 0; bi < 3; bi++) add({ k: 'l3burner', id: 'burn' + (bi + 1), x0: A3 + 3.4 + bi * 1.0, x1: A3 + 4.4 + bi * 1.0, y0: 0, y1: 0.9 });
  for (var ki = 0; ki < LV.knots; ki++) add({ k: 'l3knot', id: 'knot' + ki, hidden: true, x0: A3 + 3.5 + ki * 0.6, x1: A3 + 4.1 + ki * 0.6, y0: 3.9 + ki * 0.4, y1: 4.6 + ki * 0.4 });
  add({ k: 'l3tray', id: 'tray', x0: A3 + 3.0, x1: A3 + 3.4, y0: 0, y1: 5.6 });

  // ---------- freed: the golden slice over the shaft, the ribbons, the exit ----------
  add({ k: 'l3slice', id: 'slice', hidden: true, x0: PIT0, x1: PIT0 + SLICE_W, y0: -0.5, y1: 0 });
  ribbon(PIT0 + 3, 1.1, 'r_nobells', true);
  ribbon(PIT0 + 8, 1.1, 'r_jam3', true);
  cog(PIT0 + 5.5, 1.3, 'p6_0'); cog(PIT0 + 7, 1.3, 'p6_1');

  var L = {
    id: 3,
    backdropArt: 'bg_stove',
    lengthKL: LEN,
    // A Stage ending in a boss: the Hush does not creep (the fight and the pursuit are the pressure), and it never chases.
    hush: { chase: false, creep: false, off: true },
    moves: { headbutt: true, purr: true },
    titleCard: true,
    exitCards: ['cut', 'act'],
    unlimitedAmmo: true,   // a Pocket gun is the gun for the whole level; ammo never runs out
    music: { main: 'act-i-kitchen-foxtrot' },
    entities: ents
  };
  void NL_HALF; void DB; void BU;
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[3] = L;
  window.BB_L3 = { A1: A1, A3: A3, PIT0: PIT0, LEN: LEN, BODY1: BODY1, BODY3: BODY3 };   // anchors for the bot and tests
})();
