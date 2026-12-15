/* Button & Bobbin browser playtest: Level 1 "Shelf Life" (throwaway, not the shipping game).
 * Plain classic script. Layout in KL (1 KL = view width / 30). Level geometry (positions, sizes,
 * ledge heights) is written here. Every speed, timing and feel number comes from window.BB_TUNING.
 * Registers window.BB_LEVELS[1] and the kinds below via BBENG.
 */
(function () {
  'use strict';

  var TU = window.BB_TUNING;
  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var FPS = TU.physics.fixedHz;
  var DT = 1 / FPS;
  var LEVEL_KL = 800;
  // Level geometry (KL)
  var FLOOR_BOTTOM_KL = -20;        // how deep a floor solid reaches, below the view
  var MB_W = 0.6, MB_H = 0.45;      // matchbox
  var NL_HALF = 0.5, NL_TOP = 1.3;  // night-light touch box
  var ents = [];

  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function ledge(x0, x1, y1, y0, id) { return add({ k: 'ledge', x0: x0, x1: x1, y0: y0, y1: y1, id: id }); }
  function wall(x0, x1, y0, y1, id) { return add({ k: 'wall', wall: true, x0: x0, x1: x1, y0: y0, y1: y1, id: id }); }
  function hazard(x0, x1, h, id) { return add({ k: 'hazard', x0: x0, x1: x1, y0: 0, y1: h, id: id }); }
  function cog(x, y, id, hidden) { return add({ k: 'cog', x: x, y: y, id: id, hidden: !!hidden }); }
  function ribbon(x, y, id, hidden) { return add({ k: 'ribbon', x: x, y: y, id: id, hidden: !!hidden }); }
  function nl(x, idx) { return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: 0, y1: NL_TOP }); }
  function box(x0, y0, id, hidden) { return add({ k: 'box', x0: x0, y0: y0, x1: x0 + MB_W, y1: y0 + MB_H, id: id, hidden: !!hidden }); }
  function target(x0, x1, y0, y1, id, extra) {
    var t = { k: 'target', x0: x0, x1: x1, y0: y0, y1: y1, id: id };
    for (var k in extra) t[k] = extra[k];
    return add(t);
  }
  // Cogs along a shallow arc, n of them from x0 to x1, height base + amp * sin.
  function arc(x0, x1, n, base, amp, idPrefix, hidden) {
    for (var i = 0; i < n; i++) {
      var f = n === 1 ? 0.5 : i / (n - 1);
      cog(x0 + (x1 - x0) * f, base + amp * Math.sin(Math.PI * f), idPrefix ? idPrefix + i : undefined, hidden);
    }
  }

  // ---------- kinds ----------
  function setBox(e, w, h) {
    e.x0 = e.x - w * 0.5; e.x1 = e.x + w * 0.5; e.y0 = e.y - h * 0.5; e.y1 = e.y + h * 0.5;
  }
  function overlaps(a, b) {
    return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  }
  function ink(g, lw) { g.lineWidth = lw; g.strokeStyle = '#1c1a2b'; }

  // Dust puff: pale lavender with an ink ring (grey is only the Hush). k is its size, 0 to 1.
  function puff(g, x, y, k, E) {
    ink(g, E.hazardInk()); g.fillStyle = '#e4dcf5';
    var r = 0.22 + 0.2 * k;
    g.beginPath(); g.arc(x - 0.3, y + 0.25, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(x + 0.3, y + 0.25, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(x, y + 0.5, r * 1.2, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Dust Bunny. mode 'bonk': wheezes over Bobbin, then drops onto him (scripted, cannot restart).
  // mode 'fall': drops ahead of the run; a carried matchbox overhead bounces it away.
  // mode 'roll': rolls left along the floor. A thrown matchbox pops it into a cog.
  // Warning: fall and roll bunnies puff up and sound one wheeze (at run pace) before their trigger;
  // the bonk bunny wheezes for its full wheezeS before it drops. The cue never moves the bunny.
  defineKind('bunny', {
    target: function (e) { return e.state === 'roll'; },
    ahead: function (e) { return (e.state === 'fall' || e.state === 'roll') ? 'hazard' : null; },
    make: function (e) {
      e.state = 'idle'; e.t = 0; e.life = 0; e.vx = 0; e.vy = 0;
      e.scripted = !!e.scripted; e.warned = false;
      setBox(e, TU.bunny.hitKL, TU.bunny.hitKL);
    },
    step: function (e, E) {
      if (e.state === 'gone') return;
      var P = E.player();
      if (e.state === 'idle' && e.mode !== 'bonk' && !e.warned && P.x >= e.trig - TU.bunny.wheezeS * TU.run.runKLs) {
        e.warned = true;
        E.sfx('dust-bunny-wheeze');
      }
      if (e.state === 'idle' && P.x >= e.trig) {
        e.t = 0;
        if (e.mode === 'roll') e.state = 'roll';
        else if (e.mode === 'bonk') { e.state = 'wheeze'; E.sfx('dust-bunny-wheeze'); }
        else {
          // Fall: land where a player running at run speed will be when the bunny reaches the floor.
          e.x = P.x + (e.y / TU.bunny.fallKLs) * TU.run.runKLs;
          e.state = 'fall'; e.vy = -TU.bunny.fallKLs;
        }
      }
      if (e.state === 'wheeze') {
        e.t += DT;
        e.x = P.x;
        if (e.t >= TU.bunny.wheezeS) { e.state = 'fall'; e.vy = -TU.bunny.fallKLs; }
      } else if (e.state === 'fall') {
        if (e.scripted) e.x = P.x;
        else {
          var dx = P.x - e.x, s = Math.min(Math.abs(dx), TU.bunny.homeKLs * DT);
          e.x += dx < 0 ? -s : s;
        }
        e.y += e.vy * DT;
        var b = E.carried();
        if (b && overlaps(e, b)) {
          e.state = 'bounced'; e.vx = TU.bunny.bounceVxKLs; e.vy = TU.bunny.bounceVyKLs; e.t = 0;
          E.sfx('pounce-land');
        }
        else if (e.y <= 0) { e.y = 0; e.state = 'gone'; e.hidden = true; }
      } else if (e.state === 'roll') {
        e.x -= TU.bunny.rollKLs * DT;
        e.life += DT;
        if (e.life > TU.bunny.rollLifeS) { e.state = 'gone'; e.hidden = true; }
      } else if (e.state === 'bounced') {
        e.t += DT; e.x += e.vx * DT; e.y += e.vy * DT; e.vy -= TU.jump.gRiseKLs2 * DT;
        if (e.t > TU.bunny.bounceS) { e.state = 'gone'; e.hidden = true; }
      }
      setBox(e, TU.bunny.hitKL, TU.bunny.hitKL);
    },
    touch: function (e, E) {
      if (e.state !== 'fall' && e.state !== 'roll') return;
      e.state = 'gone'; e.hidden = true;
      E.hit(!!e.scripted, 'bunny');
    },
    // The engine pops the linked cog (popId) at the bunny's position (popY); only the bunny's own state changes here.
    onHit: function (e) {
      if (e.state !== 'roll') return;
      e.state = 'gone'; e.hidden = true;
    },
    draw: function (g, e, E) {
      if (e.hidden) return;
      if (e.state === 'idle' && e.mode === 'fall') {
        // Not visible until it is triggered; its puff shows at the drop point once it is warned.
        // Deliberate deviation (review R2): the puff is fitted to a synthetic box at the drop point (0.8 KL,
        // the same size as the hit box), not to the bunny's own box, which is not drawn before the drop.
        if (e.warned) {
          var dx = e.trig + (e.y / TU.bunny.fallKLs) * TU.run.runKLs;
          if (!E.sprite('bunny_puff', { x0: dx - 0.4, x1: dx + 0.4, y0: e.y - 0.4, y1: e.y + 0.4 })) puff(g, dx, e.y, 1, E);
        }
        return;
      }
      // Wheezing (and the warned idle of roll and bonk bunnies) is the puffed pose; otherwise the idle pose.
      if (e.state === 'wheeze' || (e.state === 'idle' && e.warned)) {
        if (E.sprite('bunny_puff', e)) return;
      } else if (E.sprite('bunny_idle', e)) return;
      var k = e.state === 'wheeze' ? Math.min(1, e.t / TU.bunny.wheezeS) : 0;
      if (e.warned && e.state === 'idle') puff(g, e.x, e.y, 1, E);
      if (e.state === 'wheeze') puff(g, e.x, e.y, k, E);
      var sz = 1 + 0.35 * k;
      ink(g, E.hazardInk()); g.fillStyle = '#c9b6e4';
      g.beginPath(); g.ellipse(e.x, e.y + 0.4, 0.4 * sz, 0.36 * sz, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b';
      g.beginPath(); g.arc(e.x - 0.14 * sz, e.y + 0.5, 0.05, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(e.x + 0.14 * sz, e.y + 0.5, 0.05, 0, Math.PI * 2); g.fill();
    }
  });

  // Moth Usher: swoops in a wide arc onto the carried matchbox (absorbed), or onto Bobbin's head.
  // Its wings flap in the air. The swoop starts with a whirr, the first warning of its approach.
  defineKind('moth', {
    ahead: function (e) { return e.state === 'gone' ? null : 'hazard'; },
    make: function (e) { e.state = 'idle'; e.t = 0; e.sx = e.x; e.sy = e.y; setBox(e, TU.moth.hitWKL, TU.moth.hitHKL); },
    step: function (e, E) {
      if (e.state === 'gone') return;
      var P = E.player();
      if (e.state === 'idle' && P.x >= e.trig) { e.state = 'swoop'; e.t = 0; e.sx = e.x; e.sy = e.y; E.sfx('moth-whirr-loop'); }
      if (e.state === 'swoop' || e.state === 'hover') {
        var held = E.carried();
        var ty = P.y + (held ? TU.body.heightKL + TU.moth.carriedHoverKL : TU.moth.hoverKL);
        var tx = P.x;
        if (e.state === 'swoop') {
          e.t += DT;
          var p = Math.min(1, e.t / TU.moth.swoopS);
          e.x = e.sx + (tx - e.sx) * p;
          e.y = e.sy + (ty - e.sy) * p + TU.moth.riseKL * Math.sin(Math.PI * p);
          if (p >= 1) e.state = 'hover';
        } else {
          e.t += DT;
          e.x = tx;
          e.y = ty + TU.moth.wingAmpKL * Math.sin(2 * Math.PI * TU.moth.wingHz * e.t);
        }
        if (held && overlaps(e, held)) {
          E.consumeCarried();
          e.state = 'gone'; e.hidden = true;
          E.sfx('moth-whirr-loop');
        }
      }
      setBox(e, TU.moth.hitWKL, TU.moth.hitHKL);
    },
    touch: function (e, E) {
      if (e.state === 'swoop' || e.state === 'hover') E.hit(false, 'moth');
    },
    draw: function (g, e, E) {
      if (e.hidden) return;
      if (E.sprite(e.state === 'swoop' ? 'moth_dive' : 'moth_flap', e)) return;
      var flap = 0.35 * Math.sin(2 * Math.PI * TU.moth.wingHz * e.t);
      ink(g, E.hazardInk()); g.fillStyle = '#e7d9a8';
      g.beginPath(); g.ellipse(e.x - 0.3, e.y + 0.1, 0.3, 0.18, -0.5 + flap, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(e.x + 0.3, e.y + 0.1, 0.3, 0.18, 0.5 - flap, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(e.x, e.y, 0.14, 0.22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });

  // Teacup: a solid rim that swings on the beat. Its x moves each step, and Bobbin and Button ride it.
  defineKind('cup', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.w = e.x1 - e.x0; e.base0 = e.x0; e.dx = 0; },
    step: function (e, E) {
      var ph = 2 * Math.PI * E.t() / (TU.cup.swingBeats * E.beatS());
      var nx = e.base0 + TU.cup.swingAmpKL * Math.sin(ph);
      e.dx = nx - e.x0; e.x0 = nx; e.x1 = nx + e.w;
    },
    draw: function (g, e, E) {
      if (E.sprite('cup', e)) return;
      ink(g, 0.07); g.fillStyle = '#f0a6b8';
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
    }
  });

  // Sugar bowl: solid crust. Pounce cracks it, revealing its ribbon and cog slide.
  defineKind('bowl', {
    solid: true,
    ahead: 'ledge',
    // Returns false once it is cracked, so a second pounce on it is a plain landing (SPEC, Engine hooks: onPounce).
    onPounce: function (e, E) {
      if (e.cracked) return false;
      e.cracked = 1;
      for (var i = 0; e.reveals && i < e.reveals.length; i++) E.reveal(e.reveals[i]);
    },
    draw: function (g, e, E) {
      // The bowl sprite (2.5:1, the same as its box), or its cracked one once pounced. Placeholder shape if neither loads.
      if (E.sprite(e.cracked ? 'bowl_cracked' : 'bowl', e)) return;
      ink(g, 0.07); g.fillStyle = e.cracked ? '#f7e7b5' : '#f3d27a';
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
    }
  });

  // Match-safe tin: touching it drops its hidden matchbox.
  defineKind('tin', {
    make: function (e) { e.fired = 0; },
    touch: function (e, E) {
      if (e.fired) return;
      e.fired = 1;
      var b = E.byId(e.drops);
      if (b) { b.hidden = false; b.state = 'falling'; b.vy = 0; }
      E.sfx('ui-tap');
    },
    draw: function (g, e, E) {
      // Both tins are match-safes (design: "a second match-safe"), so both draw tin_match. The cookie tin is a ledge.
      if (E.sprite('tin_match', e)) return;
      ink(g, 0.07); g.fillStyle = '#b8d8e8';
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); g.strokeRect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0);
    }
  });

  // Decor: the Count's moon, drawn only (no collision, no words).
  defineKind('count', {
    draw: function (g, e) {
      g.fillStyle = '#fbe3a0'; ink(g, 0.07);
      g.beginPath(); g.arc(e.x0 + 1, e.y0 + 1, 1.2, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#1c1a2b';
      g.beginPath(); g.arc(e.x0 + 1, e.y0 + 0.4, 0.5, Math.PI, 0); g.fill();
    }
  });

  // ---------- layout ----------
  floor(0, 40);                       // flat start: jump probes land here
  floor(42.5, 770);                   // gap at 40 is the first walk-off (coyote probe)
  floor(776, 820);                    // finale pit at 770-776 needs Flutter

  // Section 1 Introduce
  hazard(50, 50.6, 0.5, 'tail');      // sleeping mother's tail: first jump
  ledge(60, 63.5, 1.8, 0.8, 'dresser');
  ledge(70, 72.4, 2.4, 1.4, 'saucer1');
  ledge(75, 77.4, 2.4, 1.4, 'saucer2');
  ledge(80, 82.4, 2.4, 1.4, 'saucer3');
  ledge(88, 90.5, 1.9, 0.9, 'cupRim1');
  ledge(94, 96.5, 1.9, 0.9, 'cupRim2');
  arc(84, 100, 9, 3.6, 1.0);

  // Section 2 Develop
  add({ k: 'bunny', mode: 'bonk', scripted: true, id: 'bonk', x: 108, y: 6.0, trig: 104 });
  add({ k: 'tin', x0: 124, x1: 127, y0: 0, y1: 3.0, id: 'tinA', drops: 'mb1' });
  box(125.2, 2.6, 'mb1', true);
  box(134, 0, 'mb2');
  // Fall bunny: x is a placeholder. step() sets it at the trigger, ahead of the run.
  add({ k: 'bunny', mode: 'fall', id: 'fallB', x: 144, y: 7.0, trig: 144 });
  add({ k: 'bunny', mode: 'roll', id: 'rollC', x: 184, y: 0, trig: 166, popId: 'cogC', popY: 1.0 });
  cog(184, 1.0, 'cogC', true);
  nl(200, 0);
  ledge(258, 285, 2.6, 1.6, 'shelfHigh1');     // high road; under it is the low road (1.6 clears 1.35)
  wall(262, 263.2, 2.6, 4.2, 'jar1');
  wall(268, 269.2, 2.6, 4.2, 'jar2');
  ledge(287.8, 318, 2.6, 1.6, 'shelfHigh2');   // 285-287.8 is the sprint gap on the high road
  box(240, 0, 'mb3');
  box(252, 0, 'mb4');
  target(275.5, 277, 1.0, 1.6, 'spoon', { popId: 'cogSpoon', hideSelf: true, setFlag: 'spoon' });
  cog(276.25, 1.3, 'cogSpoon', true);
  arc(272, 316, 10, 3.8, 0.6);
  nl(325, 1);

  // Sugar bowls: both roads rejoin here
  add({ k: 'bowl', x0: 332, x1: 334.5, y0: 0.6, y1: 1.6, id: 'bowl1', reveals: ['r1', 'sl1a', 'sl1b', 'sl1c'] });
  add({ k: 'bowl', x0: 340, x1: 342.5, y0: 0.6, y1: 1.6, id: 'bowl2', reveals: ['sl2a', 'sl2b', 'sl2c'] });
  add({ k: 'bowl', x0: 348, x1: 350.5, y0: 0.6, y1: 1.6, id: 'bowl3', reveals: ['sl3a', 'sl3b', 'sl3c'] });
  ribbon(333.4, 2.4, 'r1', true);
  cog(335.2, 1.2, 'sl1a', true); cog(336.6, 1.0, 'sl1b', true); cog(338.0, 1.2, 'sl1c', true);
  cog(341.2, 1.2, 'sl2a', true); cog(342.6, 1.0, 'sl2b', true); cog(344.0, 1.2, 'sl2c', true);
  cog(349.2, 1.2, 'sl3a', true); cog(350.6, 1.0, 'sl3b', true); cog(352.0, 1.2, 'sl3c', true);

  // Section 3 Twist
  add({ k: 'tin', x0: 358, x1: 361, y0: 0, y1: 3.0, id: 'tinB', drops: 'mb5' });
  box(359.2, 2.6, 'mb5', true);
  add({ k: 'cup', x0: 366, x1: 368.4, y0: 2.0, y1: 2.8, id: 'cupA' });
  add({ k: 'cup', x0: 372, x1: 374.4, y0: 2.0, y1: 2.8, id: 'cupB' });
  add({ k: 'cup', x0: 378, x1: 380.4, y0: 2.0, y1: 2.8, id: 'cupC' });
  ledge(384, 387, 4.2, 3.2, 'hicup');          // highest hanging cup: ribbon r2 on top
  ribbon(385.5, 4.7, 'r2');
  add({ k: 'moth', id: 'moth1', x: 396, y: 8.0, trig: 386 });
  arc(364, 382, 7, 4.6, 0.8);
  box(420, 0, 'mb6');
  nl(450, 2);

  // Section 4 Finale
  ledge(515, 523, 2.0, 0.6, 'cookie');
  target(519, 521, 2.0, 2.4, 'lid', { revealId: 'r3', setFlag: 'lid' });
  ribbon(520, 2.8, 'r3', true);
  arc(505, 511, 4, 1.0, 0.0);
  nl(640, 3);
  add({ k: 'count', x0: 690, x1: 710, y0: 2.0, y1: 4.0, id: 'count' });
  arc(730, 760, 5, 2.6, 0.6);
  nl(748, 4);

  var L = {
    id: 1,
    lengthKL: LEVEL_KL,
    // Level 1 teaches Swap and Flutter (design.md); the Headbutt and the Purr Dash arrive in Level 2. Without this a
    // run jump plus an air Headbutt, or a Purr Dash, crosses the finale pit at 770 to 776 with no Flutter.
    moves: { headbutt: false, purr: false },
    entities: ents
  };
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[1] = L;
})();
