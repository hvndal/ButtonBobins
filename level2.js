/* Button & Bobbin browser playtest: Level 2 "Sink or Swim" (design v3 script; throwaway, not the shipping game).
 * Plain classic script. A Climb: one-way pads rise 1.2 KL each, left to right, with landings and night-lights between.
 * Every speed, timing and hit-point number comes from window.BB_TUNING (combat.crossbow, combat.l2, combat.ladle);
 * the v3 ones are marked in tuning.json, the rest are PLAYTEST. No Math.random: the sim replays.
 *
 * The four beats (design-v3 "Level 2"): landing 1 holds a webbed toothpick jar (pounce it: the Toothpick Crossbow); Swap is
 * taught at a wide gap (a chalk glyph after 2 failed tries) and a burnt crust that only Button's Headbutt Dash breaks;
 * forks jab on the beat, cracked tiles fall, Usher snipers hover, a sponge takes bolts as pegs; Inside the Glass (a warp)
 * and the Drip (crown splashes bounce 1.4x); the finale is grey suds rising at 70 pt/s up to the Ladle's arena.
 * The Ladle (750 hp) is the mid-boss. Freed, it bows into a bridge.
 *
 * Gaps from the spec, kept honest: Tail-Spin is not built (Bobbin leads and Flutters instead), Bobbin Breakaway is not built
 * (the coral-knot ribbon sits on a high pad reached by Flutter), the wine-glass ribbon is after Level 11 and is left out,
 * Inside the Glass is a render-only scale warp, the level is shorter than 4.5 minutes.
 */
(function () {
  'use strict';

  var TU = window.BB_TUNING;
  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var FPS = TU.physics.fixedHz;
  var DT = 1 / FPS;
  var PT = TU.body.heightKL / TU.v3.size.pairHeightPt;   // KL per pt
  var L2 = TU.combat.l2, LD = TU.combat.ladle, XB = TU.combat.crossbow, DB = TU.combat.enemy.dustBunny;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var ITEM = TU.collect.itemHalfKL;
  var LEVEL_KL = 218;
  var ents = [];

  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function cog(x, y, id) { return add({ k: 'cog', x: x, y: y, id: id }); }
  function ribbon(x, y, id) { return add({ k: 'ribbon', x: x, y: y, id: id }); }
  function nl(x, y, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: y, y1: y + NL_TOP }); }
  var padN = 0;
  function pad(x0, x1, y1, kind) {
    padN++;
    return add({ k: kind || 'pad', oneWay: true, x0: x0, x1: x1, y0: y1 - 0.4, y1: y1, id: 'pad' + padN });
  }

  // ---------- helpers ----------
  function ink(g, lw) { g.lineWidth = lw; g.strokeStyle = '#1c1a2b'; }
  function setBox(e, w, h) { e.x0 = e.x - w * 0.5; e.x1 = e.x + w * 0.5; e.y0 = e.y; e.y1 = e.y + h; }
  function away(e) { e.x0 = -1e6; e.x1 = -1e6 + 1; e.y0 = -1e6; e.y1 = -1e6 + 1; }
  // The hurt flash is a cream fill swap for 6 frames; Reduce flashing keeps the fill constant (render only).
  function flash(e, E) { var on = e.hurtF > 0 && !E.option('reduceFlashing'); if (on) E.noteDraw('hitFlash'); return on; }
  function onIt(e, P) { return P.grounded && P.x > e.x0 && P.x < e.x1 && Math.abs(P.y - e.y1) < 0.03; }
  // Rack plates and pads are warm, flat colours with an ink outline (CLAUDE.md: grey is only ever the Hush). FORK is a bright yellow with tines
  // (a shape cue as well as colour). The grey suds below are the Hush on purpose.
  var STEEL = '#f2a65a', STEEL_DK = '#a8602c', RUNG = '#fff0c8', FORK = '#ffd84a', AQUA = '#bfe9ee', SUDS = 'rgba(128,136,150,0.92)';
  // The Ladle and its bridge are brass (flat colour, ink outline): grey is only ever the Hush (CLAUDE.md). The rising suds stay grey on
  // purpose, they carry the Hush; the flung suds and the jet are pale aqua, never pure white.
  var BRASS = '#d9a63c', BRASS_HIT = '#fff0c0';

  // ---------- platforms ----------
  // A rack plate: steel, one-way. Plates ring when stepped on.
  function drawPlate(g, e) {
    var w = e.x1 - e.x0, h = e.y1 - e.y0;
    ink(g, 0.07); g.fillStyle = e.rung > 0 ? RUNG : STEEL;
    g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
    ink(g, 0.04); g.beginPath();
    for (var x = e.x0 + 0.5; x < e.x1 - 0.2; x += 0.8) { g.moveTo(x, e.y0 + 0.07); g.lineTo(x, e.y1 - 0.07); }
    g.stroke();
  }
  defineKind('pad', { solid: true, ahead: 'ledge', draw: function (g, e) { drawPlate(g, e); } });
  defineKind('plate', {
    solid: true,
    ahead: 'ledge',
    step: function (e, E) {
      if (e.rung > 0) e.rung--;
      var on = onIt(e, E.player());
      if (on && !e.was) { e.rung = 14; E.sfx('cup-ring'); }
      e.was = on;
    },
    draw: function (g, e) { drawPlate(g, e); }
  });
  // A vertical rack plate: a wall to kick off (wall-jump), not in the way of the route.
  defineKind('rack', {
    solid: true,
    ahead: 'wall',
    draw: function (g, e) {
      ink(g, 0.08); g.fillStyle = STEEL_DK; g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
    }
  });
  // Cracked tile: falls 0.5 s after the pair stands on it (v3), comes back after tileRespawnS (PLAYTEST).
  defineKind('crack', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.state = 'whole'; e.ox0 = e.x0; e.ox1 = e.x1; e.oy0 = e.y0; e.oy1 = e.y1; e.t = 0; },
    step: function (e, E) {
      var P = E.player();
      if (e.state === 'whole') {
        if (onIt(e, P)) { e.state = 'crumble'; e.t = 0; E.sfx('tile-crack'); }
      } else if (e.state === 'crumble') {
        e.t += DT;
        if (e.t >= L2.tileFallS) { e.state = 'gone'; e.t = 0; e.solid = false; }
      } else if (e.state === 'gone') {
        e.t += DT;
        if (e.t >= L2.tileRespawnS && !(P.x > e.ox0 - 0.4 && P.x < e.ox1 + 0.4 && P.y > e.oy0 - 1.4 && P.y < e.oy1 + 0.1)) {
          e.state = 'whole'; e.solid = true;
        }
      }
    },
    draw: function (g, e) {
      if (e.state === 'gone') return;
      var j = e.state === 'crumble' ? (Math.sin(e.t * 90) * 0.04) : 0;
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      ink(g, 0.07); g.fillStyle = '#e8dcc0'; g.fillRect(e.x0 + j, e.y0, w, h); g.strokeRect(e.x0 + j, e.y0, w, h);
      ink(g, 0.045); g.beginPath();
      g.moveTo(e.x0 + w * 0.3 + j, e.y1); g.lineTo(e.x0 + w * 0.42 + j, e.y0 + h * 0.5); g.lineTo(e.x0 + w * 0.34 + j, e.y0);
      g.moveTo(e.x0 + w * 0.7 + j, e.y1); g.lineTo(e.x0 + w * 0.58 + j, e.y0 + h * 0.4); g.lineTo(e.x0 + w * 0.66 + j, e.y0);
      g.stroke();
    }
  });
  // Burnt crust: only the Headbutt Dash breaks it (engine smashable).
  defineKind('burnt', {
    solid: true,
    ahead: 'wall',
    smashable: true,
    draw: function (g, e) {
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      g.fillStyle = '#b8782f'; ink(g, 0.09);
      g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
      ink(g, 0.06); g.beginPath();
      var n = Math.max(2, Math.round(h / 0.7));
      g.moveTo(e.x0 + w * 0.5, e.y1);
      for (var i = 1; i <= n; i++) g.lineTo(e.x0 + w * (i % 2 ? 0.28 : 0.72), e.y1 - h * i / n);
      g.stroke();
    }
  });
  // Bubble lift: rises riseKLs for heightKL, pops, returns after respawnS. It carries the pair (e.dy, read by the engine).
  defineKind('bubble', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.state = 'rise'; e.t = 0; e.dy = 0; e.baseY1 = e.y1; e.h = e.y1 - e.y0; e.bx0 = e.x0; e.bx1 = e.x1; },
    step: function (e, E) {
      e.dy = 0;
      if (e.state === 'rise') {
        var d = L2.bubble.riseKLs * DT;
        e.y1 += d; e.y0 += d; e.dy = d;
        if (e.y1 >= e.baseY1 + (e.rise || L2.bubble.heightKL)) { e.state = 'gone'; e.t = 0; e.solid = false; e.dy = 0; away(e); E.sfx('bubble-lift'); }
      } else {
        e.t += DT;
        if (e.t >= L2.bubble.respawnS) {
          e.state = 'rise'; e.solid = true; e.x0 = e.bx0; e.x1 = e.bx1; e.y1 = e.baseY1; e.y0 = e.baseY1 - e.h;
        }
      }
    },
    draw: function (g, e) {
      if (e.state === 'gone') return;
      var cx = (e.x0 + e.x1) / 2, w = e.x1 - e.x0;
      ink(g, 0.07); g.fillStyle = 'rgba(191,233,238,0.8)';
      g.beginPath(); g.ellipse(cx, e.y1 - 0.5, w * 0.5, 0.62, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0)'; ink(g, 0.04);
      g.beginPath(); g.arc(cx - w * 0.2, e.y1 - 0.35, 0.16, 3.4, 4.6); g.stroke();
    }
  });

  // ---------- the jar, the sponge, the pegs ----------
  // Webbed toothpick jar: a coral pounce on it wakes it and it gives the Crossbow (a full magazine; a second jar refills it).
  defineKind('jar', {
    solid: true,
    ahead: 'ledge',
    coral: function (e) { return !e.awake; },
    onPounce: function (e, E) {
      if (e.awake) return false;
      e.awake = 1;
      E.setFlag('xbow', true);
      E.giveGun('crossbow');
      E.sfx('gun-wake');
    },
    draw: function (g, e) {
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      ink(g, 0.07); g.fillStyle = 'rgba(191,233,238,0.85)';
      g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
      ink(g, 0.05); g.beginPath();
      for (var i = 0; i < 5; i++) { var tx = e.x0 + w * (0.15 + i * 0.17); g.moveTo(tx, e.y0 + h * 0.25); g.lineTo(tx + (i - 2) * 0.05, e.y1 + 0.28); }
      g.stroke();
      g.fillStyle = '#e0664f';
      for (var j = 0; j < 5; j++) { var cx = e.x0 + w * (0.15 + j * 0.17) + (j - 2) * 0.05; g.fillRect(cx - 0.03, e.y1 + 0.2, 0.07, 0.1); }
      if (!e.awake) {
        ink(g, 0.05); g.beginPath(); g.moveTo(e.x0, e.y0); g.lineTo(e.x1, e.y1 + 0.3); g.moveTo(e.x1, e.y0); g.lineTo(e.x0, e.y1 + 0.3); g.stroke();
      }
    }
  });
  // Sponge: a solid block. A Crossbow bolt (or a Splinter Bolt) lodges in its face as a peg for pegS seconds; a peg is a one-way
  // step to climb. The newest bolt replaces the oldest when all pegPool pegs are in use.
  defineKind('sponge', {
    solid: true,
    ahead: 'wall',
    onBolt: function (e, shot, E) {
      var best = null, i;
      for (i = 0; i < XB.pegPool; i++) {
        var p = E.byId(e.pegs + i);
        if (!p) continue;
        if (p.hidden) { best = p; break; }
        if (!best || p.born < best.born) best = p;
      }
      if (!best) return;
      var w = XB.pegWidthPt * PT, th = XB.pegThickPt * PT;
      var y1 = Math.max(e.y0 + th + 0.1, Math.min(e.y1 - 0.05, shot.y + th * 0.5));
      var left = shot.vx > 0;
      best.hidden = false; best.born = E.frame(); best.life = Math.round(XB.pegS * FPS);
      best.x0 = left ? e.x0 - w : e.x1; best.x1 = left ? e.x0 : e.x1 + w;
      best.y1 = y1; best.y0 = y1 - th;
      E.event('peg-lodge', { id: best.id, y: Math.round(y1 * 1000) / 1000 });
      E.sfx('peg-lodge');
    },
    draw: function (g, e) {
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      ink(g, 0.08); g.fillStyle = '#e8cf6a'; g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
      g.fillStyle = '#b89a3a';
      for (var j = 0; j < 7; j++) { var px = e.x0 + w * (0.18 + (j * 0.37) % 0.66), py = e.y0 + h * (0.12 + (j * 0.29) % 0.78); g.beginPath(); g.ellipse(px, py, 0.13, 0.09, 0, 0, Math.PI * 2); g.fill(); }
    }
  });
  defineKind('peg', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.born = -1e9; e.life = 0; },
    step: function (e, E) { e.life--; if (e.life <= 0) e.hidden = true; },
    draw: function (g, e) {
      ink(g, 0.05); g.fillStyle = '#e8d2a0';
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
      g.fillStyle = '#e0664f'; var tip = e.x0 < (e.x1 + e.x0) / 2 ? e.x0 : e.x1 - 0.1; g.fillRect(tip, e.y0, 0.1, e.y1 - e.y0);
    }
  });

  // ---------- enemies ----------
  // Dust Bunny of Level 2: bound to its own pad or landing (px0 to px1), so it never wanders off the platform it guards.
  defineKind('l2bun', {
    make: function (e) {
      e.state = 'nap'; e.hp = L2.bunnyHp; e.maxHp = L2.bunnyHp; e.gunMult = { crossbow: XB.homeMult, splinter: XB.homeMult };
      e.t = 0; e.w = DB.hitPt * PT; e.h = DB.hitPt * PT; e.y = e.base; setBox(e, e.w, e.h);
    },
    step: function (e, E) {
      if (e.dead) return;
      var P = E.player();
      if (e.state === 'nap' && Math.abs(P.x - e.x) <= DB.wakeKL && Math.abs(P.y - e.base) < 3) { e.state = 'hop'; E.sfx('dust-bunny-wheeze'); }
      if (e.state === 'hop' && !E.stalled(e)) {
        e.t += DT;
        var dir = P.x < e.x ? -1 : 1;
        e.x = Math.max(e.px0 + 0.4, Math.min(e.px1 - 0.4, e.x + dir * DB.walkPtS * PT * DT));
        e.y = e.base + Math.abs(Math.sin(e.t * Math.PI / DB.hopS)) * DB.hopPt * PT;
      }
      setBox(e, e.w, e.h);
    },
    onDamage: function (e) { if (e.state === 'nap') e.state = 'hop'; },
    onKill: function (e) { e.hidden = true; },
    touch: function (e, E) { if (!e.dead && e.state === 'hop') E.hit(false, 'bunny'); },
    draw: function (g, e, E) {
      if (e.hidden) return;
      var sz = e.state === 'nap' ? 0.9 : 1, cx = (e.x0 + e.x1) / 2, A = window.BB_ACT1, nap = e.state === 'nap';
      var box = { x0: e.x0, x1: e.x1, y0: e.y0, y1: e.y0 + (e.y1 - e.y0) * E.tuning.level1.dress.bunnyArtScale * sz };
      if (A && A.bunnyArt(g, E, A.bunnyPose(E, nap, false, e.t, DB.hopS), box, !nap && E.player().x < cx, 1, false, flash(e, E))) return;
      ink(g, E.hazardInk()); g.fillStyle = flash(e, E) ? '#fff2f0' : '#c9b6e4';
      g.beginPath(); g.ellipse(cx, e.y0 + 0.4 * sz, 0.4 * sz, 0.36 * sz, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b';
      if (e.state === 'nap') { g.fillRect(cx - 0.2, e.y0 + 0.4, 0.14, 0.03); g.fillRect(cx + 0.06, e.y0 + 0.4, 0.14, 0.03); }
      else { g.beginPath(); g.arc(cx - 0.14, e.y0 + 0.5, 0.05, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(cx + 0.14, e.y0 + 0.5, 0.05, 0, Math.PI * 2); g.fill(); }
    }
  });
  // Usher sniper: hovers at a post. When the pair is in range it winds up for 0.6 s (wings up) and sends one slow bolt at them
  // every usherEveryS. Plant and aim up, or jump the bolt. Home bonus 2x from the Crossbow (v3).
  defineKind('usher', {
    make: function (e) {
      e.state = 'idle'; e.hp = L2.usherHp; e.maxHp = L2.usherHp; e.gunMult = { crossbow: XB.homeMult, splinter: XB.homeMult };
      e.t = 0; e.cool = 1.2; e.w = 1.0; e.h = 0.8; e.x = e.px; e.y = e.py; setBox(e, e.w, e.h);
    },
    step: function (e, E) {
      if (e.dead) return;
      var P = E.player();
      e.t += DT;
      e.y = e.py + 0.22 * Math.sin(e.t * 2.4);
      setBox(e, e.w, e.h);
      if (E.stalled(e)) return;
      if (e.state === 'idle') { if (Math.abs(P.x - e.x) < 12 && Math.abs(P.y - e.py) < 7) e.state = 'aim'; else return; }
      var b = E.byId(e.id + 'b');
      e.cool -= DT;
      if (e.cool <= L2.usherWingS && !e.wing) { e.wing = true; }
      if (e.cool <= 0) {
        e.cool = L2.usherEveryS; e.wing = false;
        if (b && b.hidden) {
          var tx = P.x, ty = P.y + 0.7, sx = (e.x0 + e.x1) / 2, sy = e.y0 + 0.4;
          var d = Math.max(0.5, Math.sqrt((tx - sx) * (tx - sx) + (ty - sy) * (ty - sy))), sp = L2.usherBoltPtS * PT;
          b.hidden = false; b.x = sx; b.y = sy; b.vx = (tx - sx) / d * sp; b.vy = (ty - sy) / d * sp; b.life = Math.round(3.5 * FPS);
          b.x0 = b.x - 0.2; b.x1 = b.x + 0.2; b.y0 = b.y - 0.2; b.y1 = b.y + 0.2;
          E.sfx('suds-fling');
        }
      }
    },
    onKill: function (e, E) { e.hidden = true; var b = E.byId(e.id + 'b'); if (b) b.hidden = true; },
    touch: function (e, E) { if (!e.dead) E.hit(false, 'usher'); },
    draw: function (g, e, E) {
      if (e.hidden) return;
      var cx = (e.x0 + e.x1) / 2, cy = e.y0 + 0.4, up = e.wing ? 0.5 : 0.15;
      // The Moth Usher: wings beating, and the torch raised through the wind-up; it turns to face the pair.
      var name = e.wing ? 'moth_torch' : (!E.option('reduceShake') && Math.floor(e.t / E.tuning.render.art.mothFlapS) % 2 ? 'moth_flap_2' : 'moth_flap_1');
      var H = (e.y1 - e.y0) * E.tuning.level1.dress.mothArtScale, box = { x0: e.x0, x1: e.x1, y0: cy - H * 0.5, y1: cy + H * 0.5 };
      if (E.spriteRect(name, box)) {
        g.save();
        if (E.player().x < cx) { g.translate(cx, 0); g.scale(-1, 1); g.translate(-cx, 0); }
        if (E.option('outlines')) E.spriteTint(name, { x0: box.x0, x1: box.x1, y0: box.y0 - 0.04, y1: box.y1 + 0.1 }, '#1c1a2b', 1, 1);
        E.sprite(name, box);
        if (flash(e, E)) E.spriteTint(name, box, '#fff2f0', 1, 0.85);
        g.restore();
        return;
      }
      ink(g, E.hazardInk()); g.fillStyle = flash(e, E) ? '#fff2f0' : '#d9c8ee';
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx - 0.9, cy + up * 2, cx - 0.55, cy - 0.1); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 0.9, cy + up * 2, cx + 0.55, cy - 0.1); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, cy, 0.2, 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b'; g.beginPath(); g.arc(cx - 0.07, cy + 0.08, 0.04, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(cx + 0.07, cy + 0.08, 0.04, 0, Math.PI * 2); g.fill();
    }
  });
  defineKind('ubolt', {
    step: function (e) {
      e.x += e.vx * DT; e.y += e.vy * DT; e.life--;
      e.x0 = e.x - 0.2; e.x1 = e.x + 0.2; e.y0 = e.y - 0.2; e.y1 = e.y + 0.2;
      if (e.life <= 0) e.hidden = true;
    },
    touch: function (e, E) { E.hit(false, 'usher'); e.hidden = true; },
    draw: function (g, e, E) {
      ink(g, E.hazardInk()); g.fillStyle = AQUA;
      g.beginPath(); g.arc(e.x, e.y, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });

  // Fork: jabs up from its pad on the beat. A 0.3 s lift tells it; out for forkOutS at the top of every second beat (PLAYTEST).
  defineKind('fork', {
    artGroup: 'fork',
    make: function (e) { e.out = false; e.tell = false; away(e); },
    step: function (e, E) {
      var period = E.beatS() * L2.forkBeats, tt = (E.frame() * DT + (e.off || 0)) % period;
      e.out = tt < L2.forkOutS;
      e.tell = !e.out && tt > period - 0.3;
      if (e.out) { e.x0 = e.x - 0.3; e.x1 = e.x + 0.3; e.y0 = e.base; e.y1 = e.base + 1.5; }
      else away(e);
    },
    touch: function (e, E) { if (e.out) E.hit(false, 'fork'); },
    draw: function (g, e, E) {
      var h = e.out ? 1.5 : (e.tell ? 0.55 : 0.25);
      // The living fork rises out of its pad: the whole figure (its out box is 1.5 high), showing only h of it.
      var box = { x0: e.x - 0.3, x1: e.x + 0.3, y0: e.base + h - 1.5, y1: e.base + h };
      if (E.spriteRect('fork_jab', box)) {
        g.save(); g.beginPath(); g.rect(e.x - 1, e.base, 2, 2); g.clip();
        E.spriteTint('fork_jab', { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 + E.hazardInk() * 0.6 }, '#1c1a2b', 1, 1);
        E.sprite('fork_jab', box);
        E.spriteTint('fork_jab', box, FORK, 1, E.tuning.render.art.forkWash);   // brass-gold, not grey
        g.restore();
        return;
      }
      ink(g, E.hazardInk()); g.fillStyle = FORK;
      g.fillRect(e.x - 0.07, e.base, 0.14, h * 0.8); g.strokeRect(e.x - 0.07, e.base, 0.14, h * 0.8);
      for (var i = -1; i <= 1; i++) { g.fillRect(e.x + i * 0.2 - 0.04, e.base + h * 0.75, 0.08, h * 0.25); g.strokeRect(e.x + i * 0.2 - 0.04, e.base + h * 0.75, 0.08, h * 0.25); }
    }
  });

  // Drip: a drop falls onto a pad every dripEveryS (hazard while it falls); the crown splash that follows bounces the pair
  // 1.4x a jump's apex (v3). Timings are PLAYTEST.
  defineKind('drip', {
    artGroup: 'splash',
    make: function (e) { e.phase = 'idle'; e.used = -1; away(e); },
    step: function (e, E) {
      var T = L2.dripEveryS, tt = E.frame() * DT + (e.off || 0), cyc = Math.floor(tt / T), u = tt - cyc * T;
      e.cyc = cyc;
      if (u < L2.dripFallS) {
        var f = u / L2.dripFallS; e.phase = 'fall';
        e.dy = e.base + e.topH - e.topH * f * f;
        e.x0 = e.x - 0.25; e.x1 = e.x + 0.25; e.y0 = e.dy - 0.3; e.y1 = e.dy + 0.3;
      } else if (u < L2.dripFallS + L2.dripSplashS) {
        e.phase = 'splash';
        e.x0 = e.x - 0.9; e.x1 = e.x + 0.9; e.y0 = e.base; e.y1 = e.base + 0.5;
      } else { e.phase = 'idle'; away(e); }
    },
    touch: function (e, E) {
      if (e.phase === 'fall') { E.hit(false, 'drip'); return; }
      if (e.phase === 'splash' && e.used !== e.cyc) {
        e.used = e.cyc;
        E.launch(E.jumpApexKL() * L2.splashMult);
        E.event('splash-bounce', { id: e.id });
        E.sfx('splash-bounce');
      }
    },
    draw: function (g, e, E) {
      if (e.phase === 'fall') {
        ink(g, E.hazardInk()); g.fillStyle = AQUA;
        g.beginPath(); g.moveTo(e.x, e.dy + 0.3); g.quadraticCurveTo(e.x + 0.3, e.dy - 0.1, e.x, e.dy - 0.3); g.quadraticCurveTo(e.x - 0.3, e.dy - 0.1, e.x, e.dy + 0.3); g.fill(); g.stroke();
      } else if (e.phase === 'splash' && E.sprite('splash_1', { x0: e.x - 0.9, x1: e.x + 0.9, y0: e.base, y1: e.base + 0.9 })) {
        return;
      } else if (e.phase === 'splash') {
        ink(g, 0.05); g.fillStyle = AQUA;
        for (var i = -2; i <= 2; i++) { var hh = 0.5 - Math.abs(i) * 0.12; g.beginPath(); g.moveTo(e.x + i * 0.3 - 0.1, e.base); g.lineTo(e.x + i * 0.3, e.base + hh); g.lineTo(e.x + i * 0.3 + 0.1, e.base); g.fill(); g.stroke(); }
      } else {   // the tap's drop hangs, waiting
        g.fillStyle = AQUA; ink(g, 0.04); g.beginPath(); g.arc(e.x, e.base + e.topH, 0.12, 0, Math.PI * 2); g.fill(); g.stroke();
      }
    }
  });

  // ---------- zones ----------
  // Inside the Glass: SIMPLE VERSION. The first time the pair walks into this zone the room warps for durationS (render-only
  // scale, flag 'warp' 0 to 1 to 0). The real lens through a tumbler is not built.
  defineKind('glass', {
    make: function (e) { e.run = false; e.done = false; e.t0 = 0; },
    step: function (e, E) {
      var P = E.player();
      if (!e.run && !e.done && P.x >= e.x0 && P.x <= e.x1) { e.run = true; e.t0 = E.frame(); E.event('glass-start', {}); }
      if (e.run) {
        var u = (E.frame() - e.t0) / (L2.glass.durationS * FPS);
        if (u >= 1) { e.run = false; e.done = true; E.setFlag('warp', 0); E.event('glass-end', {}); }
        else E.setFlag('warp', Math.sin(Math.PI * u));
      }
    },
    draw: function (g, e) {
      g.fillStyle = 'rgba(191,233,238,0.18)'; g.fillRect(e.x0, e.floorY - 1, e.x1 - e.x0, 9);
      ink(g, 0.05); g.strokeRect(e.x0, e.floorY - 1, e.x1 - e.x0, 9);
      g.beginPath(); g.moveTo(e.x0 + 0.6, e.floorY + 6.5); g.lineTo(e.x0 + 0.6, e.floorY + 3.5); g.stroke();
    }
  });
  // Chalk glyph: after swapGlyphTries failed tries at the wide gap (falling into it), a chalk Swap glyph appears (no text).
  defineKind('chalk', {
    make: function (e) { e.fails = 0; e.latch = false; e.show = false; },
    step: function (e, E) {
      var P = E.player(), inGap = P.x > e.x0 - 0.5 && P.x < e.x1 + 0.5;
      if (!e.latch && inGap && P.y < e.thr) { e.fails++; e.latch = true; if (!e.show && e.fails >= L2.swapGlyphTries) { e.show = true; E.event('swap-glyph', {}); } }
      if (e.latch && (P.y >= e.thr + 0.3 || !inGap)) e.latch = false;
    },
    draw: function (g, e) {
      if (!e.show) return;
      var cx = (e.x0 + e.x1) / 2, cy = e.gy;
      ink(g, 0.06); g.fillStyle = 'rgba(40,50,70,0.55)';
      g.beginPath(); g.ellipse(cx, cy, 1.1, 0.85, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = '#f4efe0'; g.lineWidth = 0.09; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy, 0.52, 3.5, 5.6); g.stroke();
      g.beginPath(); g.arc(cx, cy, 0.52, 0.35, 2.4); g.stroke();
      g.fillStyle = '#f4efe0';
      g.beginPath(); g.moveTo(cx + 0.52, cy - 0.28); g.lineTo(cx + 0.78, cy - 0.04); g.lineTo(cx + 0.28, cy - 0.04); g.fill();
      g.beginPath(); g.moveTo(cx - 0.52, cy + 0.28); g.lineTo(cx - 0.78, cy + 0.04); g.lineTo(cx - 0.28, cy + 0.04); g.fill();
      g.lineCap = 'butt';
    }
  });
  // Grey suds: rise at risePtS (v3: 70 pt/s) once the pair reaches trigX, up to stopY. A touch costs a bell and pushes the pair
  // up pushUpPt. Pause Hush freezes them. The Hush as suds is this level's use of the rising rule (design v3).
  defineKind('suds', {
    make: function (e) { e.active = false; e.front = -50; e.nextPush = 0; away(e); },
    step: function (e, E) {
      var P = E.player();
      if (!e.active) {
        if (P.x < e.trigX) return;
        e.active = true; e.front = P.y - L2.suds.startGapKL;
        E.event('suds-start', { front: Math.round(e.front * 1000) / 1000 });
      }
      if (!E.option('pauseHush') && e.front < e.stopY) e.front = Math.min(e.stopY, e.front + L2.suds.risePtS * PT * DT);
      e.x0 = -10; e.x1 = 400; e.y0 = -60; e.y1 = e.front;
    },
    touch: function (e, E) {
      if (!e.active) return;
      E.hit(false, 'suds');
      if (E.frame() >= e.nextPush) { e.nextPush = E.frame() + Math.round(0.5 * FPS); E.launch(L2.suds.pushUpPt * PT); }
    },
    draw: function (g, e, E) {
      if (!e.active) return;
      var top = e.front, px = E.player().x, x0 = Math.floor(px - 14), x1 = x0 + 32;
      g.fillStyle = SUDS; ink(g, 0.07);
      g.beginPath(); g.moveTo(x0, top - 60); g.lineTo(x0, top);
      for (var x = x0; x <= x1; x += 0.7) g.lineTo(x, top + 0.18 * Math.sin(x * 2.1));
      g.lineTo(x1, top - 60); g.closePath(); g.fill();
      g.beginPath();
      for (var b = x0; b <= x1; b += 1.4) { var by = top + 0.18 * Math.sin((b + 0.35) * 2.1) - 0.15; g.moveTo(b + 0.49, by); g.arc(b + 0.35, by, 0.14, 0, Math.PI * 2); }
      g.stroke();
    }
  });

  // The Ladle's shadow, swinging in the background twice on the way up (design v3 "the Ladle swings in the background twice").
  defineKind('ladlebg', {
    make: function (e) { e.run = false; e.done = false; e.t0 = 0; },
    step: function (e, E) {
      var P = E.player();
      if (!e.run && !e.done && P.x >= e.trig) { e.run = true; e.t0 = E.frame(); E.event('ladle-swing', { id: e.id }); E.sfx('ladle-bell'); }
      if (e.run) { e.u = (E.frame() - e.t0) / (3.0 * FPS); if (e.u >= 1) { e.run = false; e.done = true; } }
    },
    draw: function (g, e) {
      if (!e.run) return;
      var a = Math.sin(e.u * Math.PI * 2) * 0.5, px = e.px, py = e.py;
      var bx = px + Math.sin(a) * 12, by = py - Math.cos(a) * 12;
      g.save(); g.globalAlpha = 0.28;
      ink(g, 0.2); g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke();
      g.fillStyle = STEEL_DK; g.beginPath(); g.ellipse(bx, by, 2.2, 1.4, a, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }
  });

  // ---------- the Ladle (mid-boss) ----------
  // The bowl swings like a bell above the arena floor (contact costs a bell) and flings suds in arcs at where the pair stood.
  // First Crossbow hit pins the handle: a stagger (staggerS) once per fight. Weak to the Toothpick: 1.25x. At 50% hp it slams
  // the tap open: a jet sweeps the ledge every jetEveryS; jump it (the Headbutt Dash cannot slip it). Down, it bows into a bridge.
  defineKind('ladle', {
    make: function (e) {
      e.fill = BRASS; e.hp = LD.hp; e.maxHp = LD.hp; e.gunMult = { crossbow: LD.weakMult, splinter: LD.weakMult };
      e.state = 'slump'; e.turned = false; e.staggered = false; e.t = 0; e.flingT = 1.6; e.jetT = LD.jet.everyS; e.n = 0;
      e.w = 2.6; e.h = 1.9; e.x = e.cx; e.y = e.baseY + 0.15; setBox(e, e.w, e.h);
    },
    step: function (e, E) {
      if (e.dead) return;
      var P = E.player();
      if (e.state === 'slump') {
        if (P.x >= e.wakeX) { e.state = 'fight'; E.setFlag('bossOn', true); E.sfx('boss-telegraph'); }
        return;
      }
      if (!e.turned && e.hp <= e.maxHp * LD.turnFrac) {
        e.turned = true; e.jetT = LD.jet.telegraphS + 0.4;
        E.setFlag('bossTurn', true); E.sfx('tap-open'); E.event('ladle-turn', { hp: e.hp }); E.freeze('bossPhase');
      }
      if (E.stalled(e)) { setBox(e, e.w, e.h); return; }
      e.t += DT;
      var period = LD.swingBeats * E.beatS(), u = Math.sin(2 * Math.PI * e.t / period);
      e.x = e.cx + LD.swingAmpKL * u; e.y = e.baseY + 0.15 + 1.2 * u * u;
      setBox(e, e.w, e.h);
      if (Math.abs(u) > 0.97 && !e.rung) { e.rung = true; E.sfx('ladle-bell'); } else if (Math.abs(u) < 0.9) e.rung = false;
      // After the turn the jet and the flings take turns: no fling is launched in the 1.8 s before a jet or while it sweeps.
      var jetObj = E.byId('jet');
      if (e.turned && (e.jetT <= LD.jet.telegraphS + 0.8 || (jetObj && !jetObj.hidden))) e.flingT = Math.max(e.flingT, 0.3);
      e.flingT -= DT;
      if (e.flingT <= 0) {
        e.flingT = e.turned ? LD.flingEveryTurnS : LD.flingEveryS; e.n++;
        var f = E.byId('fling' + (e.n % 3));
        if (f && f.hidden) {
          f.hidden = false; f.u = 0; f.sx = e.x; f.sy = e.y + 0.9; f.tx = P.x; f.ty = P.y + 0.6;
          f.x0 = f.sx - 0.45; f.x1 = f.sx + 0.45; f.y0 = f.sy - 0.45; f.y1 = f.sy + 0.45;
          E.sfx('suds-fling');
        }
      }
      if (e.turned) {
        e.jetT -= DT;
        var jet = E.byId('jet');
        if (e.jetT <= LD.jet.telegraphS) E.setFlag('tapShake', true);
        if (e.jetT <= 0) {
          e.jetT = LD.jet.everyS; E.setFlag('tapShake', false);
          if (jet && jet.hidden) { jet.hidden = false; jet.x = jet.startX; jet.setBox = true; E.sfx('jet-sweep'); E.event('jet', { x: jet.startX }); }
        }
      }
    },
    onDamage: function (e, E, n, why) {
      if (!e.staggered && (why === 'crossbow' || why === 'splinter')) {
        e.staggered = true; e.stallUntil = E.frame() + Math.round(LD.staggerS * FPS);
        E.event('ladle-stagger', { hp: e.hp });
      }
    },
    onKill: function (e, E) {
      E.setFlag('bossDown', true); E.setFlag('tapShake', false);
      var b = E.byId('bridge'); if (b) b.hidden = false;
      for (var i = 0; i < 3; i++) { var f = E.byId('fling' + i); if (f) f.hidden = true; }
      var j = E.byId('jet'); if (j) j.hidden = true;
      E.event('ladle-freed', {});
      E.sfx('ladle-bell');
    },
    touch: function (e, E) { if (!e.dead && e.state === 'fight') E.hit(false, 'ladle'); },
    draw: function (g, e, E) {
      if (e.dead) return;
      var cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
      ink(g, 0.1); g.beginPath(); g.moveTo(e.cx, e.baseY + 9); g.lineTo(cx, cy + 0.4); g.stroke();
      ink(g, E.hazardInk()); g.fillStyle = flash(e, E) ? BRASS_HIT : e.fill;
      g.beginPath(); g.ellipse(cx, cy, 1.3, 0.95, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b';
      g.beginPath(); g.arc(cx - 0.4, cy + 0.15, 0.1, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(cx + 0.4, cy + 0.15, 0.1, 0, Math.PI * 2); g.fill();
      ink(g, 0.05); g.beginPath(); g.moveTo(cx - 0.4, cy - 0.3); g.lineTo(cx + 0.4, cy - 0.3); g.stroke();
      if (e.stallUntil > E.frame()) { ink(g, 0.05); g.beginPath(); g.moveTo(cx - 0.9, cy + 0.9); g.lineTo(cx + 0.2, cy + 1.2); g.stroke(); }   // the pinned handle
      if (e.turned) { g.beginPath(); g.moveTo(cx - 0.9, cy - 0.2); g.lineTo(cx - 0.5, cy + 0.05); g.stroke(); }
    }
  });
  // Fling: a ball of suds in an arc to where the pair stood (flingFlightS), a hazard while it flies.
  defineKind('fling', {
    make: function (e) { e.fill = AQUA; },
    step: function (e) {
      e.u += DT / LD.flingFlightS;
      if (e.u >= 1) { e.hidden = true; return; }
      var x = e.sx + (e.tx - e.sx) * e.u, y = e.sy + (e.ty - e.sy) * e.u + 4 * 3.6 * e.u * (1 - e.u);
      var r = LD.flingRadiusKL * 0.5;
      e.x0 = x - r; e.x1 = x + r; e.y0 = y - r; e.y1 = y + r; e.cxp = x; e.cyp = y;
    },
    touch: function (e, E) { E.hit(false, 'fling'); e.hidden = true; },
    draw: function (g, e, E) {
      ink(g, E.hazardInk()); g.fillStyle = AQUA;
      g.beginPath(); g.arc((e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2, (e.x1 - e.x0) / 2, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });
  // Jet: a pale-aqua surge from the tap, jetWidth wide and 1.0 tall, sweeping right at jetSpeed. Jump it. The hit ignores the
  // Headbutt Dash's dodge window (design v3: the dash cannot pass it).
  defineKind('jet', {
    make: function (e) { e.fill = AQUA; },
    step: function (e) {
      e.x += LD.jet.speedKLs * DT;
      e.x0 = e.x; e.x1 = e.x + LD.jet.widthKL; e.y0 = e.fy; e.y1 = e.fy + LD.jet.heightKL;
      if (e.x > e.endX) e.hidden = true;
    },
    touch: function (e, E) { E.hit(false, 'jet', { ignoreDodge: true }); },
    draw: function (g, e, E) {
      ink(g, E.hazardInk()); g.fillStyle = 'rgba(191,233,238,0.9)';
      g.beginPath(); g.moveTo(e.x0, e.y0); g.lineTo(e.x1 - 0.5, e.y0); g.quadraticCurveTo(e.x1 + 0.1, e.y0 + 0.5, e.x1 - 0.5, e.y1); g.lineTo(e.x0, e.y1); g.closePath(); g.fill(); g.stroke();
    }
  });
  defineKind('tap', {
    draw: function (g, e, E) {
      var sh = E.flag('tapShake') ? 0.05 * Math.sin(E.frame() * 1.3) : 0;
      ink(g, 0.09); g.fillStyle = STEEL;
      g.fillRect(e.x0 + sh, e.y0, 0.9, 1.4); g.strokeRect(e.x0 + sh, e.y0, 0.9, 1.4);
      g.fillRect(e.x0 + sh - 0.3, e.y0 + 1.1, 1.5, 0.4); g.strokeRect(e.x0 + sh - 0.3, e.y0 + 1.1, 1.5, 0.4);
      g.fillStyle = '#e0664f'; g.beginPath(); g.arc(e.x0 + sh + 0.45, e.y0 + 1.7, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });
  // The freed Ladle: its handle bows down into a bridge across the gap. Walkable, and it stays.
  defineKind('bridge', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.fill = BRASS; },
    draw: function (g, e) {
      var w = e.x1 - e.x0, h = e.y1 - e.y0;
      ink(g, 0.08); g.fillStyle = e.fill; g.fillRect(e.x0, e.y0, w, h); g.strokeRect(e.x0, e.y0, w, h);
      g.beginPath(); g.ellipse(e.x0 + 0.2, e.y1 - h * 0.5, 1.1, h * 0.9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b'; g.fillRect(e.x0 + 0.1, e.y1 - h * 0.5 - 0.1, 0.12, 0.05); g.fillRect(e.x0 + 0.5, e.y1 - h * 0.5 - 0.1, 0.12, 0.05);
    }
  });

  // ---------- layout ----------
  // Pitch 4.6 KL: pads 3.2 wide, 1.4 gap, +1.2 KL a pad. A jump clears about 2 KL at the same height; Flutter (Bobbin) adds more.
  floor(-5, 230);
  nl(2, 0, 0);
  add({ k: 'rack', wall: true, x0: 9, x1: 9.5, y0: 2.0, y1: 6.4, id: 'rackA' });   // hangs above the floor run: a wall to kick off, never in the way

  // Section 1, Introduce: pads 1 to 6, a wide gap that needs Flutter (Swap), a burnt crust that needs Button's Headbutt Dash.
  pad(14, 17.2, 1.2, 'plate');
  pad(18.6, 21.8, 2.4, 'plate');
  pad(23.2, 26.4, 3.6, 'plate');
  add({ k: 'chalk', id: 'chalk', x0: 26.4, x1: 29.6, thr: 2.4, gy: 6.6 });
  pad(29.6, 34, 4.8, 'plate');
  pad(35.4, 38.6, 6.0, 'plate');
  add({ k: 'burnt', x0: 36.8, x1: 37.9, y0: 6.0, y1: 8.4, id: 'crust1' });
  pad(40, 43.2, 7.2, 'plate');
  for (var c1 = 0; c1 < 6; c1++) cog(15.6 + c1 * 4.6 + (c1 > 2 ? 2.6 : 0), 2.8 + c1 * 1.2, 'c1_' + c1);
  // Landing 1: the toothpick jar, the first bunnies, the night-light.
  var L1 = 8.4;
  add({ k: 'pad', oneWay: true, x0: 44.6, x1: 58.6, y0: L1 - 0.4, y1: L1, id: 'land1' });
  add({ k: 'jar', x0: 46.6, x1: 48.6, y0: L1, y1: L1 + 0.9, id: 'jar1' });
  nl(57, L1, 1);
  for (var b1 = 0; b1 < 4; b1++) add({ k: 'l2bun', id: 'bun1_' + b1, x: 51 + b1 * 1.9, base: L1, px0: 44.6, px1: 58.6 });
  cog(50, L1 + 1.4, 'c1_L'); cog(52, L1 + 1.9, 'c1_L2'); cog(54, L1 + 1.4, 'c1_L3');

  // Section 2, Develop: forks, a bunny on a pad, an Usher post, cracked tiles, a sponge for pegs, a bubble.
  pad(60, 63.2, 9.6, 'plate');
  add({ k: 'fork', id: 'fork1', x: 61.6, base: 9.6, off: 0 });
  pad(64.6, 67.8, 10.8, 'plate');
  add({ k: 'l2bun', id: 'bun2_0', x: 66.2, base: 10.8, px0: 64.6, px1: 67.8 });
  pad(69.2, 72.4, 12.0, 'plate');
  add({ k: 'fork', id: 'fork2', x: 70.8, base: 12.0, off: 0.31 });
  pad(73.8, 75.4, 13.2, 'crack');                       // a stepping stone: it falls 0.5 s after the pair lands, so hop straight on
  pad(77, 81.6, 14.4, 'plate');
  add({ k: 'usher', id: 'usherA', px: 80.2, py: 17.6 });
  add({ k: 'ubolt', id: 'usherAb', hidden: true, x: 0, y: 0, vx: 0, vy: 0, life: 0, x0: -1e6, x1: -1e6, y0: -1e6, y1: -1e6 });
  pad(83, 86.2, 15.6, 'plate');
  for (var c2 = 0; c2 < 6; c2++) cog(61.6 + c2 * 4.6, 11.2 + c2 * 1.2, 'c2_' + c2);
  // The sponge: a roof over a floor nook under the stairs. Shoot it and bolts lodge in its face as pegs. The ribbon is inside, between two
  // burnt crusts and under the sponge, so only the Headbutt Dash gets in (the roof stops a Flutter over the crust, a drop from above).
  add({ k: 'sponge', x0: 67.8, x1: 81.2, y0: 2.4, y1: 3.8, id: 'sponge1', pegs: 'peg1_' });
  for (var pg = 0; pg < XB.pegPool; pg++) add({ k: 'peg', id: 'peg1_' + pg, hidden: true, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  add({ k: 'burnt', x0: 67.8, x1: 68.9, y0: 0, y1: 2.4, id: 'crustL' });
  add({ k: 'burnt', x0: 80.1, x1: 81.2, y0: 0, y1: 2.4, id: 'crustR' });
  ribbon(74.5, 0.9, 'r1');
  // A bubble beside landing 2 as an optional lift.
  add({ k: 'bubble', x0: 88.4, x1: 90.6, y0: 11.2, y1: 11.6, id: 'bubble1', rise: 5.0 });
  // Landing 2.
  var L2Y = 16.8;
  add({ k: 'pad', oneWay: true, x0: 87.6, x1: 101.6, y0: L2Y - 0.4, y1: L2Y, id: 'land2' });
  nl(99, L2Y, 2);
  for (var b2 = 0; b2 < 5; b2++) add({ k: 'l2bun', id: 'bun3_' + b2, x: 91 + b2 * 2, base: L2Y, px0: 87.6, px1: 101.6 });
  cog(92, L2Y + 1.5, 'c2_L'); cog(95, L2Y + 2, 'c2_L2'); cog(98, L2Y + 1.5, 'c2_L3');
  // The coral-knot ribbon (Breakaway is not built): on a high pad reached by Flutter from landing 2.
  pad(92, 95, 21.2, 'plate').id = 'hiPad';
  ribbon(93.5, 22.4, 'r2');

  // Section 3, Twist: Inside the Glass, then the Drip.
  add({ k: 'glass', id: 'glass', x0: 102, x1: 116, floorY: 17.5 });
  pad(103, 106.2, 18.0, 'plate');
  pad(107.6, 110.8, 19.2, 'plate');
  add({ k: 'usher', id: 'usherB', px: 109.2, py: 22.4 });
  add({ k: 'ubolt', id: 'usherBb', hidden: true, x: 0, y: 0, vx: 0, vy: 0, life: 0, x0: -1e6, x1: -1e6, y0: -1e6, y1: -1e6 });
  pad(112.2, 115.4, 20.4, 'plate');
  pad(116.8, 120, 21.6, 'plate');
  add({ k: 'drip', id: 'drip1', x: 118.4, base: 21.6, topH: 5, off: 0 });
  pad(122.2, 127.4, 24.0, 'plate');
  pad(128.8, 132, 25.2, 'plate');
  add({ k: 'l2bun', id: 'bun4_0', x: 130.4, base: 25.2, px0: 128.8, px1: 132 });
  for (var c3 = 0; c3 < 6; c3++) cog(104.6 + c3 * 5, 19.6 + c3 * 1.1, 'c3_' + c3);
  // Landing 3: the suds start when the pair reaches it.
  var L3Y = 26.4;
  add({ k: 'pad', oneWay: true, x0: 133.4, x1: 147.4, y0: L3Y - 0.4, y1: L3Y, id: 'land3' });
  nl(140, L3Y, 3);
  for (var b3 = 0; b3 < 5; b3++) add({ k: 'l2bun', id: 'bun5_' + b3, x: 142 + b3 * 1.0, base: L3Y, px0: 133.4, px1: 147.4 });
  cog(137, L3Y + 1.5, 'c3_L'); cog(144, L3Y + 1.5, 'c3_L2');

  // Section 4, Finale: the grey suds rise at 70 pt/s up to the Ladle's tap, drips falling.
  add({ k: 'suds', id: 'suds', trigX: 133.4, stopY: 33.0 });
  for (var f4 = 0; f4 < 6; f4++) pad(149 + f4 * 4.6, 152.2 + f4 * 4.6, 27.6 + f4 * 1.2, 'plate');
  add({ k: 'drip', id: 'drip2', x: 155.2, base: 28.8, topH: 5, off: 1.1 });
  add({ k: 'drip', id: 'drip3', x: 164.4, base: 31.2, topH: 5, off: 2.2 });
  add({ k: 'usher', id: 'usherC', px: 160, py: 34.4 });
  add({ k: 'ubolt', id: 'usherCb', hidden: true, x: 0, y: 0, vx: 0, vy: 0, life: 0, x0: -1e6, x1: -1e6, y0: -1e6, y1: -1e6 });
  for (var c4 = 0; c4 < 6; c4++) cog(150.6 + c4 * 4.6, 29.2 + c4 * 1.2, 'c4_' + c4);
  add({ k: 'ladlebg', id: 'bg1', trig: 62, px: 64, py: 30 });
  add({ k: 'ladlebg', id: 'bg2', trig: 150, px: 154, py: 44 });

  // The Ladle's arena: a wide ledge, the tap on its left, the Ladle swinging over it, the bridge past it (hidden until freed).
  var AY = 34.8;
  add({ k: 'pad', oneWay: true, x0: 176.6, x1: 200, y0: AY - 0.5, y1: AY, id: 'arena' });
  nl(178, AY, 4);
  add({ k: 'jar', x0: 178.6, x1: 180.2, y0: AY, y1: AY + 0.9, id: 'jar2' });
  add({ k: 'tap', x0: 176.9, x1: 177.8, y0: AY, y1: AY + 1.4, id: 'tap' });
  add({ k: 'ladle', id: 'ladle', cx: 190, baseY: AY, wakeX: 179 });
  for (var fl = 0; fl < 3; fl++) add({ k: 'fling', id: 'fling' + fl, hidden: true, u: 0, sx: 0, sy: 0, tx: 0, ty: 0, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  add({ k: 'jet', id: 'jet', hidden: true, x: 0, startX: 177.8, fy: AY, endX: 201, x0: -1e6, x1: -1e6 + 1, y0: -1e6, y1: -1e6 + 1 });
  add({ k: 'bridge', id: 'bridge', hidden: true, x0: 200, x1: 212, y0: AY - 0.5, y1: AY });
  add({ k: 'pad', oneWay: true, x0: 212, x1: 224, y0: AY - 0.5, y1: AY, id: 'sill' });
  cog(184, AY + 1.5, 'c5_0'); cog(205, AY + 1.5, 'c5_1'); cog(215, AY + 1.5, 'c5_2');

  var L = {
    id: 2,
    lengthKL: LEVEL_KL,
    clearMinY: 30,
    camera: { climb: true },
    // The horizontal Hush is off on this Climb: the grey fog is the rising suds, an entity (design v3 Hush rules).
    hush: { chase: false, creep: false, off: true },
    moves: { headbutt: true, purr: true },
    entities: ents
  };
  void ITEM; void NL_HALF;
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[2] = L;
})();
