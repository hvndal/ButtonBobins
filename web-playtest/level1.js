/* Button & Bobbin browser playtest: Level 1 "Shelf Life" (design v3 script; throwaway, not the shipping game).
 * Plain classic script. Layout in KL (1 KL = 1 / 5.832 of the view height; 250 pt of pair = 1.35 KL). Level geometry is
 * written here. Every speed, timing and hit-point number comes from window.BB_TUNING. No Math.random: the sim replays.
 * Registers window.BB_LEVELS[1] and the kinds below via BBENG.
 *
 * The four beats (design-v3 "Level 1"): in the cutlery drawer a spoon seesaws under you, a napping Dust Bunny teaches the
 * flick and a sugar cube teaches carry and throw; at 1:00 a coral pounce wakes the webbed pepper shaker, who sneezes out
 * the Pepper Mill; bunnies arrive 20 s later and burst at 2x; Moth Ushers swoop (plant and aim up); a teacup that tips is the
 * twist; the teapot (spout bridge, rolling lid you duck or jump, pour waterfall beside stacked saucers) is the finale before
 * the Old Sack mid-boss.
 */
(function () {
  'use strict';

  var TU = window.BB_TUNING;
  var EN = window.BBENG;
  var defineKind = EN.defineKind;
  var FPS = TU.physics.fixedHz;
  var DT = 1 / FPS;
  var PT = TU.body.heightKL / TU.v3.size.pairHeightPt;   // KL per pt
  var RUN = TU.run.speedPtS * PT;
  var EN_ = TU.combat.enemy, SK = TU.combat.sack, PP = TU.combat.pepper;
  var L1 = TU.level1, TIN = L1.tin, CUPR = L1.teacupRibbon, CT = L1.teacupTip, PORC = L1.porcelain.gripMult, CUP = TU.cup, RF = L1.raft, POUR = L1.pour, LID = L1.finale.lid, SAUC = L1.finale.saucers, ART_D = TU.render.teapot;
  var LR = L1.lockRoom, DR = L1.dress;
  var LEVEL_KL = 540;
  // The cold-tea pit under the teacup (Section 3): the floor stops at PIT_X0 and starts again at PIT_X1, where the teapot's spout stands.
  var PIT_X0 = 332.4, PIT_X1 = 340;
  var FLOOR_BOTTOM_KL = -20;
  var NL_HALF = 0.5, NL_TOP = 1.3;
  var ITEM = TU.collect.itemHalfKL;
  var ents = [];

  function add(e) { ents.push(e); return e; }
  function floor(x0, x1) { add({ k: 'floor', x0: x0, x1: x1, y0: FLOOR_BOTTOM_KL, y1: 0 }); }
  function ledge(x0, x1, y1, y0, id) { return add({ k: 'ledge', x0: x0, x1: x1, y0: y0, y1: y1, id: id }); }
  function wall(x0, x1, y0, y1, id) { return add({ k: 'wall', wall: true, x0: x0, x1: x1, y0: y0, y1: y1, id: id }); }
  function cog(x, y, id, hidden) { return add({ k: 'cog', x: x, y: y, id: id, hidden: !!hidden }); }
  function ribbon(x, y, id, hidden) { return add({ k: 'ribbon', x: x, y: y, id: id, hidden: !!hidden }); }
  function nl(x, idx, y) { var y0 = y || 0; return add({ k: 'nl', x: x, idx: idx, x0: x - NL_HALF, x1: x + NL_HALF, y0: y0, y1: y0 + NL_TOP }); }   // y: the height of the surface it stands on
  function cube(x0, y0, id) {
    var s = TU.combat.cube.sizePt * PT;
    return add({ k: 'box', cube: true, x0: x0, y0: y0, x1: x0 + s, y1: y0 + s, id: id });
  }
  function arc(x0, x1, n, base, amp, idPrefix) {
    for (var i = 0; i < n; i++) {
      var f = n === 1 ? 0.5 : i / (n - 1);
      cog(x0 + (x1 - x0) * f, base + amp * Math.sin(Math.PI * f), idPrefix ? idPrefix + i : undefined);
    }
  }

  // ---------- helpers for the kinds ----------
  function ink(g, lw) { g.lineWidth = lw; g.strokeStyle = '#1c1a2b'; }
  function setBox(e, w, h) { e.x0 = e.x - w * 0.5; e.x1 = e.x + w * 0.5; e.y0 = e.y; e.y1 = e.y + h; }
  function boxPath(g, e) { g.beginPath(); g.rect(e.x0, e.y0, e.x1 - e.x0, e.y1 - e.y0); }
  // A dead enemy pops a cog where it stood (the cog is a hidden entity named by popId).
  function popCog(e, E) {
    var c = e.popId ? E.byId(e.popId) : null;
    if (!c) return;
    var cx = (e.x0 + e.x1) * 0.5, cy = e.y0 + 0.5;
    c.x = cx; c.y = cy; c.x0 = cx - ITEM; c.x1 = cx + ITEM; c.y0 = cy - ITEM; c.y1 = cy + ITEM;
    c.hidden = false; c.done = 0;
  }
  // The hurt flash is a fill swap for 6 frames; Reduce flashing (an accessibility option) keeps the fill constant (render only).
  function flash(e, E) { var on = e.hurtF > 0 && !E.option('reduceFlashing'); if (on) E.noteDraw('hitFlash'); return on; }
  // A waiting enemy is not hidden (a hidden entity is never stepped): its box sits far outside the world until it arrives.
  function away(e) { e.x0 = -1e6; e.x1 = -1e6 + 1; e.y0 = -1e6; e.y1 = -1e6 + 1; }

  // The stitched-dash outline that means 'pounce here' (design v3 Readability: coral always carries a stitched-dash pattern, so it never
  // rests on colour alone): coral dashes of coralDashKL on coralGapKL off over a slightly longer ink under-stroke, so they show against
  // cream. box.ellipse draws an ellipse inscribed in the box, otherwise a rectangle. tag goes to BB.state().layout.draws as 'coral:<tag>'.
  // The tell (while a pounce is aimed at it, e is the entity: E.pounceTell(e)): 'ok' is a landing inside the cone, drawn with brighter,
  // thicker dashes and an inked down chevron over it; 'off' is a landing outside it, drawn with short dashes and wide gaps and an inked
  // cross over it. The marks differ in shape, not only in colour, and take the Hazard Outlines ink width.
  function coralDash(g, box, E, tag, e) {
    var cx = (box.x0 + box.x1) * 0.5, cy = (box.y0 + box.y1) * 0.5, rx = (box.x1 - box.x0) * 0.5, ry = (box.y1 - box.y0) * 0.5;
    var tell = (E && e) ? E.pounceTell(e) : null, thick = tell === 'ok' ? DR.coralTellThickMult : 1;
    var dash = tell === 'off' ? DR.coralDashKL * DR.coralOffDashMult : DR.coralDashKL;
    var gap = tell === 'off' ? DR.coralGapKL + DR.coralDashKL * (1 - DR.coralOffDashMult) : DR.coralGapKL;
    function path() {
      g.beginPath();
      if (box.ellipse) g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); else g.rect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0);
    }
    g.save();
    g.lineCap = 'butt'; g.lineJoin = 'round';
    g.setLineDash([dash + 0.05, gap - 0.05]); g.lineDashOffset = 0.025;
    g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.11 * thick; path(); g.stroke();
    g.setLineDash([dash, gap]); g.lineDashOffset = 0;
    g.strokeStyle = tell === 'ok' ? '#ffc7ae' : '#f3a58a'; g.lineWidth = 0.06 * thick; path(); g.stroke();
    g.setLineDash([]);
    if (tell) {
      var m = DR.coralMarkKL, top = box.y1 + 0.12 + m, iw = E.hazardInk();
      g.lineCap = 'round';
      g.beginPath();
      if (tell === 'ok') { g.moveTo(cx - m * 0.6, top); g.lineTo(cx, top - m * 0.55); g.lineTo(cx + m * 0.6, top); }
      else { g.moveTo(cx - m * 0.5, top - m * 0.5); g.lineTo(cx + m * 0.5, top + m * 0.5); g.moveTo(cx - m * 0.5, top + m * 0.5); g.lineTo(cx + m * 0.5, top - m * 0.5); }
      g.strokeStyle = '#fff6ec'; g.lineWidth = iw + 0.1; g.stroke();   // a pale under-stroke lifts the mark off a painted background
      g.strokeStyle = '#1c1a2b'; g.lineWidth = iw; g.stroke();
    }
    g.restore();
    if (E && tag) { E.noteDraw('coral:' + tag); if (tell) E.noteDraw('coralTell:' + tell + ':' + tag); }
  }
  function smooth01(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }

  // An inked Z (a nap's snore) and an inked '!' (the startle tell), drawn as paths, never text, so the text guard sees nothing and they
  // read at any size: a pale under-stroke lifts the ink off a painted background.
  function drawZ(g, x, y, s, a) {
    g.save(); g.globalAlpha = a; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - s, y + s); g.lineTo(x + s, y + s); g.lineTo(x - s, y - s); g.lineTo(x + s, y - s);
    g.strokeStyle = '#fff2f0'; g.lineWidth = s * 0.95; g.stroke();
    g.strokeStyle = '#1c1a2b'; g.lineWidth = s * 0.42; g.stroke();
    g.restore();
  }
  function drawBang(g, x, y, s) {
    g.save(); ink(g, 0.05); g.lineJoin = 'round'; g.fillStyle = '#ffd27a';
    g.beginPath(); g.moveTo(x - s * 0.17, y + s); g.lineTo(x + s * 0.17, y + s); g.lineTo(x + s * 0.08, y + s * 0.4); g.lineTo(x - s * 0.08, y + s * 0.4); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(x, y + s * 0.15, s * 0.13, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }
  // Draws painter() mirrored about x = cx when flip is set (all the enemy art faces right).
  function mirrored(g, cx, flip, painter) {
    g.save();
    if (flip) { g.translate(cx, 0); g.scale(-1, 1); g.translate(-cx, 0); }
    painter();
    g.restore();
  }
  // The ink halo Hazard Outlines puts behind an enemy sprite: its own silhouette in ink, a little larger.
  function haloBox(box, grow) { return { x0: box.x0 - grow, x1: box.x1 + grow, y0: box.y0 - grow * 0.5, y1: box.y1 + grow * 1.5 }; }

  // The pack's Dust Bunny (grey in the art, washed warm here: grey is only ever the Hush). The pose follows the sim: napping, just woken, and
  // while hopping a crouch at each end of the hop. Level 2 and 3's bunnies wear the same.
  var ART = TU.render.art;
  function bunnyPose(E, nap, woke, t, hopS) {
    if (nap) return 'bunny_nap';
    if (woke) return 'bunny_wake';
    var u = (t / hopS) % 1;
    return (u < ART.bunnyLandFrac || u > 1 - ART.bunnyLandFrac) ? 'bunny_land' : 'bunny_hop';
  }
  function bunnyArt(g, E, name, box, flip, sc, big, hurt) {
    if (!E.spriteRect(name, box)) return false;
    mirrored(g, (box.x0 + box.x1) / 2, flip, function () {
      if (E.option('outlines')) E.spriteTint(name, haloBox(box, 0.07 * sc), '#1c1a2b', 1, 1);
      // Always on, thin: a 2 px ink halo so the fluff reads against the curtain (draw only).
      E.spriteTint(name, haloBox(box, E.inkPx(2)), '#1c1a2b', 1, 1); E.noteDraw('bunny:halo');
      E.sprite(name, box);
      E.spriteTint(name, box, '#d9a96a', 0.75, ART.bunnyWash);   // a warm lint-beige wash over the fluff
      if (big) E.spriteTint(name, box, '#a98fd6', 0.32, 1);
      if (hurt) { E.spriteTint(name, box, '#fff2f0', 1, 0.85); E.noteDraw('flash:bunny'); }
    });
    return true;
  }
  window.BB_ACT1 = { bunnyArt: bunnyArt, bunnyPose: bunnyPose };

  // ---------- kinds ----------
  // Dust Bunny: naps until it is shot or the pair comes within wakeKL, then hops toward them. A wave bunny (e.wave) is not
  // there until 20 s after the Pepper Mill is in hand and the pair is near, and then it arrives from the right. A room bunny
  // (e.room) waits off-world until its lock-room controller sends it in. Contact is a hit. The Pepper Mill bursts it at 2x (e.pepperMult).
  // dbunBig is the heavy: the same bunny drawn 1.7x, a slow hop and 300 hp (L1.lockRoom.heavy, PLAYTEST); it is a room-only kind.
  function bunnyKind(big) {
    var HV = L1.lockRoom.heavy, sc = big ? HV.scale : 1;
    return {
      make: function (e) {
        var d = EN_.dustBunny;
        e.state = (e.wave || e.burp || e.room) ? 'wait' : 'nap'; e.hp = big ? HV.hp : d.hp; e.maxHp = e.hp; e.pepperMult = PP.homeMult; e.t = 0;
        e.w = d.hitPt * PT * sc; e.h = d.hitPt * PT * sc; e.y = 0; setBox(e, e.w, e.h);
        if (e.state === 'wait') away(e);
      },
      step: function (e, E) {
        if (e.dead) return;
        var d = EN_.dustBunny, P = E.player();
        if (e.state === 'wait') {
          var mf = E.flagVal('millF');
          if (e.wave && mf !== undefined && E.frame() >= mf + PP.bunniesAfterS * FPS && P.x >= e.x - 14) {
            e.state = 'hop'; e.x = P.x + 11 + (e.slot || 0) * 2.2; setBox(e, e.w, e.h);
            E.sfx('dust-bunny-wheeze');
          }
          return;
        }
        if (e.state === 'nap' && Math.abs(P.x - e.x) <= d.wakeKL) { e.state = 'hop'; e.startleF = E.frame(); E.sfx('dust-bunny-wheeze'); }   // startleF only paints the '!' and the small hop
        if (e.state === 'hop' && !E.stalled(e)) {
          e.t += DT;
          var dir = P.x < e.x ? -1 : 1;
          e.x += dir * (big ? HV.walkPtS : d.walkPtS) * PT * DT;
          e.y = E.groundAt(e.x, 1.6) + Math.abs(Math.sin(e.t * Math.PI / (big ? HV.hopS : d.hopS))) * (big ? HV.hopPt : d.hopPt) * PT;   // dust is light: it climbs small ledges
        }
        setBox(e, e.w, e.h);
      },
      onDamage: function (e, E) { if (e.state === 'nap') { e.state = 'hop'; e.startleF = E.frame(); } },
      // The pop: the cog, then a draw-only burst (the fx carrier below): a pepper kill is a sneeze of dust puffs, any other kill a plain poof.
      onKill: function (e, E, why) {
        popCog(e, E); e.hidden = true;
        var fx = E.byId('fx');
        if (fx) fx.bursts.push({ cx: (e.x0 + e.x1) * 0.5, y0: e.y0, h: e.y1 - e.y0, f0: E.frame(), pepper: why === 'pepper', big: big });
      },
      touch: function (e, E) { if (!e.dead && e.state !== 'wait' && e.state !== 'nap') E.hit(false, 'bunny'); },
      draw: function (g, e, E) {
        if (e.hidden || e.state === 'wait') return;
        var nap = e.state === 'nap', cx = (e.x0 + e.x1) / 2, t = E.t(), calm = E.option('reduceShake');
        // The startle (a nap bunny wakes): a '!' for startleS and a small hop of the sprite. Drawn only; the real hop and the hit box are unchanged.
        var sa = e.startleF === undefined ? -1 : (E.frame() - e.startleF) / FPS, su = (sa >= 0 && sa < DR.startleS) ? sa / DR.startleS : -1;
        var hopY = (su >= 0 && !calm) ? DR.startleHopKL * Math.abs(Math.sin(Math.PI * su)) : 0;
        var breath = (nap && !calm) ? 1 + 0.03 * Math.sin(2 * Math.PI * t / 1.6) : 1;
        var H = (e.y1 - e.y0) * DR.bunnyArtScale * (nap ? 0.9 : 1) * breath;
        var box = { x0: e.x0, x1: e.x1, y0: e.y0 + hopY, y1: e.y0 + hopY + H };
        var name = bunnyPose(E, nap, su >= 0, e.t, big ? HV.hopS : EN_.dustBunny.hopS), top = box.y1;
        if (bunnyArt(g, E, name, box, !nap && E.player().x < cx, sc, big, flash(e, E))) {
          top = E.spriteRect(name, box).y1;
          E.noteDraw(nap ? 'bunny:nap' : (su >= 0 ? 'bunny:startle' : 'bunny:hop'));
        } else {   // the art has not loaded: the old inked blob
          var sz = (nap ? 0.9 : 1) * sc;
          var hp2 = E.inkPx(2);   // the same thin always-on ink halo as the sprite, drawn behind the blob
          g.fillStyle = '#1c1a2b'; g.beginPath(); g.ellipse(cx, e.y0 + hopY + 0.4 * sz, 0.4 * sz + hp2, 0.36 * sz + hp2, 0, 0, Math.PI * 2); g.fill();
          ink(g, E.hazardInk()); g.fillStyle = flash(e, E) ? '#fff2f0' : (big ? '#a98fd6' : '#c9b6e4');
          g.beginPath(); g.ellipse(cx, e.y0 + hopY + 0.4 * sz, 0.4 * sz, 0.36 * sz, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#1c1a2b';
          if (nap) { g.fillRect(cx - 0.2 * sc, e.y0 + 0.4 * sc, 0.14 * sc, 0.03 * sc); g.fillRect(cx + 0.06 * sc, e.y0 + 0.4 * sc, 0.14 * sc, 0.03 * sc); }
          else {
            g.beginPath(); g.arc(cx - 0.14 * sc, e.y0 + 0.5 * sc, 0.05 * sc, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(cx + 0.14 * sc, e.y0 + 0.5 * sc, 0.05 * sc, 0, Math.PI * 2); g.fill();
          }
          top = e.y0 + hopY + 0.8 * sz;
        }
        if (nap) {   // three Zs rise and fade, a third of a period apart
          for (var z = 0; z < 3; z++) {
            var zu = ((t / DR.zzzPeriodS) + z / 3) % 1;
            drawZ(g, cx + 0.35 * sc + zu * 0.55 * sc + (z % 2 ? 0.12 : 0), top - 0.05 + zu * 1.0 * sc, (0.09 + 0.07 * zu) * sc, Math.sin(Math.PI * zu));
          }
          E.noteDraw('zzz');
        }
        if (su >= 0) { drawBang(g, cx, top + DR.startleMarkKL * sc - 0.3, 0.55 * sc); E.noteDraw('startle'); }
      }
    };
  }
  defineKind('dbun', bunnyKind(false));
  defineKind('dbunBig', bunnyKind(true));

  // The knocked moth (state knocked, stunned, recover): falls, lies stunned, then rises and flies off. Never hurts the pair.
  function mothKnockStep(e, E) {
    var m = EN_.moth, k = m.knock;
    e.kt += DT;
    e.x -= m.speedPtS * PT * k.driftFrac * DT;
    if (e.state === 'knocked') {
      e.vy -= k.fallKLps2 * DT; e.y += e.vy * DT;
      var fl = E.groundAt(e.x, e.y + 0.1);
      if (e.y <= fl) { e.y = fl; e.vy = 0; e.state = 'stunned'; e.kt = 0; }
    } else if (e.state === 'stunned') {
      if (e.kt >= k.stunS) { e.state = 'recover'; e.kt = 0; e.y0r = e.y; }
    } else {
      var u = Math.min(1, e.kt / k.recoverS);
      e.y = e.y0r + (k.recoverToKL - e.y0r) * u;
      if (u >= 1) { e.state = 'gone'; e.hidden = true; away(e); return; }
    }
    e.x0 = e.x - e.w / 2; e.x1 = e.x + e.w / 2; e.y0 = e.y; e.y1 = e.y + e.h;
  }
  // Two small inked stars circle over a stunned moth (they hold still with Reduce shake).
  function drawStunStars(g, cx, y, t, calm) {
    g.save(); ink(g, 0.04); g.lineJoin = 'round'; g.fillStyle = '#ffd27a';
    for (var i = 0; i < 2; i++) {
      var a = (calm ? 0 : 2 * Math.PI * t * 1.2) + i * Math.PI, sx = cx + 0.3 * Math.cos(a), sy = y + 0.06 * Math.sin(a), r = 0.14;
      g.beginPath();
      for (var j = 0; j < 8; j++) { var rr = j % 2 ? r * 0.45 : r, aa = Math.PI / 4 * j - Math.PI / 2; g.lineTo(sx + rr * Math.cos(aa), sy + rr * Math.sin(aa)); }
      g.closePath(); g.fill(); g.stroke();
    }
    g.restore();
  }

  // Moth Usher: when the pair passes trig it swoops in from the right on a wide wave (low where it crosses the pair, high
  // either side of that), then flies off to the left. Plant and aim up: two flicks drop it. A stalled moth hangs in the air.
  defineKind('moth', {
    make: function (e) {
      var m = EN_.moth;
      e.state = e.room ? 'wait' : 'idle'; e.hp = m.hp; e.maxHp = m.hp; e.pepperMult = PP.homeMult; e.t = 0; e.w = m.hitWPt * PT; e.h = m.hitHPt * PT;
      e.sx = 0; e.x = 0; e.y = 3; away(e);
    },
    step: function (e, E) {
      if (e.dead || e.state === 'gone') return;
      var m = EN_.moth, P = E.player();
      if (e.state === 'wait') return;   // a room moth waits off-world until its lock-room controller sends it in
      if (e.state === 'knocked' || e.state === 'stunned' || e.state === 'recover') { mothKnockStep(e, E); return; }   // before the stall check: a cloud never holds a knocked moth
      if (e.state === 'idle') {
        if (P.x < e.trig || (e.band && P.x > e.trig + e.band)) return;   // band: a trigger a test or a late start walks past never fires
        e.state = 'swoop'; e.t = 0; e.sx = P.x + 12; e.x = e.sx; E.sfx('moth-whirr-loop');
      }
      if (E.stalled(e)) { e.x0 = e.x - e.w / 2; e.x1 = e.x + e.w / 2; e.y0 = e.y; e.y1 = e.y + e.h; return; }
      e.t += DT;
      e.x -= m.speedPtS * PT * DT;
      // One dive: from 3.4 KL high at the spawn down to 0.7 KL (body height) 8 KL on, then it climbs away high. Planted, the pair
      // is passed over; running into it is a hit. Two flicks (8 hp) drop it.
      var dd = e.sx - e.x;
      e.y = dd <= 8 ? 3.4 - 2.7 * Math.sin(Math.PI * dd / 8) : 3.4;
      if (e.x < P.x - 14) { e.state = 'gone'; e.hidden = true; away(e); }
      e.x0 = e.x - e.w / 2; e.x1 = e.x + e.w / 2; e.y0 = e.y; e.y1 = e.y + e.h;
    },
    onKill: function (e, E) { popCog(e, E); e.hidden = true; e.state = 'gone'; },
    // A Sneeze Cloud on a moth in its swoop knocks it out of the arc (no cloud damage, no hit on the pair); in any other state the cloud
    // does what it always did. Returns true when the knock was taken.
    onSneezeKnock: function (e, E) {
      if (e.state !== 'swoop') return false;
      e.state = 'knocked'; e.vy = 0; e.kt = 0; e.hurtF = 6;
      E.event('moth-knocked', { id: e.id, x: e.x, y: e.y });
      return true;
    },
    touch: function (e, E) { if (!e.dead && e.state === 'swoop') E.hit(false, 'moth'); },
    draw: function (g, e, E) {
      if (e.hidden || e.state === 'idle' || e.state === 'wait') return;
      var cx = (e.x0 + e.x1) / 2, calm = E.option('reduceShake');
      var down = e.state === 'knocked' || e.state === 'stunned';
      // The pose follows the path: the dive frames on the way down to the pair (0.4 to 4.2 KL into the swoop), the wing beat at the spawn and on the climb away.
      var dd = e.sx - e.x, dive = !down && dd > 0.4 && dd <= 4.2;
      var name = dive ? (dd < 1.4 ? 'moth_dive_1' : 'moth_dive_2') : (calm || down || Math.floor(e.t / ART.mothFlapS) % 2 === 0 ? 'moth_flap_1' : 'moth_flap_2');
      var H = e.h * DR.mothArtScale, bob = (dive || calm || down) ? 0 : 0.04 * Math.sin(2 * Math.PI * 6 * e.t);
      var cy = (e.y0 + e.y1) / 2 + bob, box = { x0: e.x0, x1: e.x1, y0: cy - H * 0.5, y1: cy + H * 0.5 };
      // Knocked: tipped over (a slow tumble on the way down, still when Reduce shake is on), flat while stunned, with stars over it.
      var tilt = !down ? 0 : (e.state === 'stunned' || calm) ? 1.2 : 1.2 * Math.min(1, e.kt / 0.4) + 0.5 * Math.sin(10 * e.kt);
      if (e.state === 'stunned') drawStunStars(g, cx, e.y1 + EN_.moth.knock.starsKL, e.kt, calm);
      if (tilt) { g.save(); g.translate(cx, cy); g.rotate(-tilt); g.translate(-cx, -cy); }
      if (E.spriteRect(name, box)) {
        mirrored(g, cx, !dive, function () {   // the moth flies left: the wing frames face right, the dive frames left already
          if (E.option('outlines')) E.spriteTint(name, haloBox(box, 0.07), '#1c1a2b', 1, 1);
          E.sprite(name, box);
          if (flash(e, E)) { E.spriteTint(name, box, '#fffbe8', 1, 0.85); E.noteDraw('flash:moth'); }
        });
        E.noteDraw('moth:' + (down ? 'knocked' : dive ? 'dive' : 'flap'));
        if (tilt) g.restore();
        return;
      }
      if (tilt) g.restore();
      var flap = 0.35 * Math.sin(2 * Math.PI * 6 * e.t), cyp = e.y0 + 0.2;   // the art has not loaded: the old inked wings
      ink(g, E.hazardInk()); g.fillStyle = flash(e, E) ? '#fffbe8' : '#e7d9a8';
      g.beginPath(); g.ellipse(cx - 0.3, cyp + 0.1, 0.3, 0.18, -0.5 + flap, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx + 0.3, cyp + 0.1, 0.3, 0.18, 0.5 - flap, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, cyp, 0.14, 0.22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });

  // The kill bursts: one draw-only entity (no box that matters, no step the sim reads) that holds the bursts the bunnies' onKill pushes and
  // paints them. bunny_puff shows for puffS (times puffScale), then a pepper kill is a sneeze of burstPepperN lavender dust puffs out to
  // burstPepperKL over burstPepperS, and any other kill a plain poof of burstFlickN small puffs over burstFlickS. Jitter is a fixed table (no
  // Math.random). It sits last in the entity list so it draws over everything, and bursts from a rewound frame are dropped on the step.
  var JIT = [0.0, 0.35, -0.25, 0.5, -0.45, 0.15, -0.1, 0.4, -0.35, 0.25];
  defineKind('fx', {
    make: function (e) { e.bursts = []; },
    step: function (e, E) {
      var f = E.frame();
      for (var i = e.bursts.length - 1; i >= 0; i--) { var b = e.bursts[i]; if (b.f0 > f || f - b.f0 > 2 * FPS) e.bursts.splice(i, 1); }
    },
    draw: function (g, e, E) {
      var f = E.frame();
      for (var i = 0; i < e.bursts.length; i++) {
        var b = e.bursts[i], age = (f - b.f0) / FPS;
        if (age < 0) continue;
        var sc = b.big ? L1.lockRoom.heavy.scale : 1, cy = b.y0 + b.h * 0.5;
        if (age < DR.puffS) {   // the pop: bunny_puff, centred on the bunny, swelling a little as it fades
          var pu = age / DR.puffS, ph = b.h * DR.puffScale * (0.9 + 0.2 * pu);
          var pbox = { x0: b.cx - ph, x1: b.cx + ph, y0: cy - ph * 0.5, y1: cy + ph * 0.5 };
          g.save(); g.globalAlpha = 1 - 0.5 * pu;
          if (E.sprite('bunny_pop', pbox)) { E.spriteTint('bunny_pop', pbox, '#d9a96a', 0.75, ART.bunnyWash); E.noteDraw('bunny:puff'); }
          g.restore();
        }
        var pep = b.pepper, dur = pep ? DR.burstPepperS : DR.burstFlickS;
        if (age >= dur) continue;
        var u = age / dur, n = pep ? DR.burstPepperN : DR.burstFlickN, reach = (pep ? DR.burstPepperKL : DR.burstFlickKL) * sc, eo = 1 - (1 - u) * (1 - u);
        g.save();
        for (var k = 0; k < n; k++) {
          var ang = Math.PI * (k + 0.5) / n + JIT[k % JIT.length] * 0.35, r = reach * eo * (0.75 + 0.25 * Math.abs(JIT[(k + 3) % JIT.length]) * 2);
          var px = b.cx + Math.cos(ang) * r * (pep ? 1.15 : 1), py = cy + Math.sin(ang) * r * 0.8 - (pep ? 0 : 0.1 * u);
          var pr = (pep ? 0.16 + 0.05 * (k % 3) : 0.07 + 0.02 * (k % 2)) * sc * (0.6 + 0.6 * eo);
          g.globalAlpha = 1 - 0.75 * u; ink(g, pep ? 0.045 : 0.03); g.fillStyle = pep ? '#d8c9ee' : '#c9b6e4';
          g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill(); g.stroke();
          if (pep && k % 2 === 0) {   // dark pepper flecks thrown out with the dust
            g.fillStyle = '#1c1a2b';
            g.beginPath(); g.arc(b.cx + Math.cos(ang + 0.2) * r * 1.3, cy + Math.sin(ang + 0.2) * r * 1.05, 0.04 * sc, 0, Math.PI * 2); g.fill();
          }
        }
        g.restore();
        E.noteDraw(pep ? 'burst:pepper' : 'burst:flick');
      }
    }
  });

  // A hint zone: a tiny entity with no body and no draw. While the pair stands inside [x0, x1] it asks the engine for a chalk hint (keyboard
  // and controller only, once per run; the engine decides, a touch player sees none). The text is hintKey, a catalog key.
  defineKind('hintSpot', {
    step: function (e, E) { var P = E.player(); if (P.x >= e.x0 && P.x <= e.x1) E.hint(e.hintId, e.hintKey); }
  });

  // Sugar bowl: coral crust. Pounce cracks it, revealing its ribbon and cogs (and the pounce fills a pip).
  defineKind('bowl', {
    solid: true,
    ahead: 'ledge',
    coral: function (e) { return !e.cracked; },
    onPounce: function (e, E) {
      if (e.cracked) return false;
      e.cracked = 1;
      for (var i = 0; e.reveals && i < e.reveals.length; i++) E.reveal(e.reveals[i]);
    },
    draw: function (g, e, E) {
      var R = E.spriteRect(e.cracked ? 'bowl_cracked' : 'bowl', e);
      if (R && e.y0 > 0) {   // a line-free painted post from the counter up under the bowl's foot (scenery), so it does not hang in the air
        var cx = (e.x0 + e.x1) * 0.5, sw = (e.x1 - e.x0) * 0.17;
        g.fillStyle = '#c28f74'; g.beginPath(); g.moveTo(cx - sw, R.y0 + 0.06); g.lineTo(cx + sw, R.y0 + 0.06); g.lineTo(cx + sw * 1.6, 0); g.lineTo(cx - sw * 1.6, 0); g.closePath(); g.fill();
      }
      if (R && E.sprite(e.cracked ? 'bowl_cracked' : 'bowl', e)) {
        // The crust is the bowl's top lid (about the top third of the art: x 9 to 91 percent, y 2 to 31): the coral stitch rings it until it cracks.
        if (!e.cracked) {
          var rw = R.x1 - R.x0, rh = R.y1 - R.y0;
          coralDash(g, { x0: R.x0 + rw * 0.09, x1: R.x0 + rw * 0.91, y0: R.y1 - rh * 0.31, y1: R.y1 - rh * 0.02, ellipse: true }, E, e.id, e);
        }
        return;
      }
      ink(g, 0.07); g.fillStyle = e.cracked ? '#f7e7b5' : '#f3a58a';
      boxPath(g, e); g.fill(); g.stroke();
      if (!e.cracked) coralDash(g, { x0: e.x0 + 0.1, x1: e.x1 - 0.1, y0: e.y0 + 0.1, y1: e.y1 - 0.1 }, E, e.id, e);
    }
  });

  // Cookie tin (design v3 Level 1: a ribbon inside it, pop the lid with two pounces). Each coral pounce on the lid dents it and gives the
  // usual bounce; the TIN.pounces-th one pops the lid and shows the ribbon named in e.reveals. A pounce on an open tin is plain touching down.
  defineKind('tin', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.n = 0; e.open = 0; e.dentF = 0; },
    step: function (e) { if (e.dentF > 0) e.dentF--; },
    coral: function (e) { return !e.open; },
    onPounce: function (e, E) {
      if (e.open) return false;
      e.n++; e.dentF = Math.round(0.25 * FPS);
      E.sfx('pounce-land');
      if (e.n >= TIN.pounces) {
        e.open = 1;
        for (var i = 0; e.reveals && i < e.reveals.length; i++) E.reveal(e.reveals[i]);
      }
    },
    draw: function (g, e, E) {
      var squash = e.dentF > 0 ? 0.12 : 0, cx = (e.x0 + e.x1) / 2, top = e.y1 - squash;
      var drawn = E.sprite('tin_cookie', { x0: e.x0, x1: e.x1, y0: e.y0, y1: top });
      if (!drawn) { ink(g, 0.07); g.fillStyle = '#e9b86a'; g.beginPath(); g.rect(e.x0, e.y0, e.x1 - e.x0, top - e.y0); g.fill(); g.stroke(); }
      if (!e.open) {   // the lid is the pounce target: the coral stitch rings the tin's top rim (the left two thirds of the art, y 2 to 38 percent)
        var R = E.spriteRect('tin_cookie', { x0: e.x0, x1: e.x1, y0: e.y0, y1: top }) || { x0: e.x0, x1: e.x1, y0: e.y0, y1: top };
        var tw = R.x1 - R.x0, th = R.y1 - R.y0;
        coralDash(g, { x0: R.x0 + tw * 0.02, x1: R.x0 + tw * 0.58, y0: R.y1 - th * 0.40, y1: R.y1 - th * 0.02, ellipse: true }, E, 'tin', e);
        return;
      }
      // The lid is off: a dark mouth on the top and the round lid tipped aside, so the open tin reads without a second sprite.
      var w = e.x1 - e.x0;
      ink(g, 0.06); g.fillStyle = '#3a2a22';
      g.beginPath(); g.ellipse(cx, e.y1 - 0.12, w * 0.34, 0.14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#e9b86a';
      g.beginPath(); g.ellipse(e.x1 - 0.1, e.y1 + 0.12, w * 0.3, 0.1, -0.7, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  });

  // The webbed pepper shaker on the dresser: a coral pounce wakes it. Design v3: the first coral pounce "wakes it in colour with a 1.5 s
  // gag, and it tosses Bobbin the gun". The shaker hops, the web tears, it goes from warm taupe to colour, and a Pepper Mill arcs to
  // Bobbin over shakerGagS; his paws are empty and the gun is granted when it lands (E.gunLater), where the pickup flashes and glows.
  // Asleep it is the sprite in warm taupe (grey is only ever the Hush) under an ink web and a coral stitch; no X, no flat box.
  var WEB = (function () {
    // Strands in the sprite rect's own fractions: sagging cords across the body, a few across its height, and corner cobwebs. No diagonal pair.
    var a = [];
    [0.18, 0.4, 0.62, 0.84].forEach(function (y, i) { a.push([-0.08, y + (i % 2 ? 0.04 : -0.03), 1.08, y + (i % 2 ? -0.03 : 0.05), -0.07]); });
    [0.22, 0.5, 0.78].forEach(function (x, i) { a.push([x + (i % 2 ? 0.05 : -0.04), -0.06, x + (i % 2 ? -0.06 : 0.07), 1.06, 0.05 * (i - 1)]); });
    a.push([-0.08, 0.02, 0.3, 0.3, 0.03], [1.08, 0.02, 0.7, 0.3, -0.03], [-0.08, 0.98, 0.3, 0.7, -0.03], [1.08, 0.98, 0.7, 0.7, 0.03]);
    return a;
  })();
  function shakerGagU(e, E) {   // 0 asleep, then 0 to 1 over the gag, 1 after (the pounce frame is the millF flag)
    if (!e.awake) return 0;
    var mf = E.flagVal('millF');
    return mf === undefined ? 1 : Math.min(1, Math.max(0, (E.frame() - mf) / (DR.shakerGagS * FPS)));
  }
  function drawWeb(g, R, tear) {
    var w = R.x1 - R.x0, h = R.y1 - R.y0;
    g.save();
    g.lineCap = 'round'; g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.04;
    if (tear > 0) g.globalAlpha = 1 - tear;
    for (var i = 0; i < WEB.length; i++) {
      var q = WEB[i], ax = R.x0 + q[0] * w, ay = R.y1 - q[1] * h, bx = R.x0 + q[2] * w, by = R.y1 - q[3] * h;
      var mx = (ax + bx) * 0.5, my = (ay + by) * 0.5 - q[4] * h * (1 - tear);
      if (tear <= 0) { g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx, my, bx, by); g.stroke(); continue; }
      // torn: the two halves recoil to their anchors
      var k = 0.5 * (1 - tear), cx1 = ax + (bx - ax) * k, cy1 = ay + (by - ay) * k, cx2 = bx + (ax - bx) * k, cy2 = by + (ay - by) * k;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(cx1, cy1); g.moveTo(bx, by); g.lineTo(cx2, cy2); g.stroke();
    }
    g.restore();
  }
  // A Pepper Mill in flight, as long as Bobbin (dress.millLenKL): an inked flat-coloured wooden mill, hourglass body (wide base,
  // narrow waist, rounded dome), a dark waist band and base ring, a pale cap and a crank knob on a thin arm (hurdy-gurdy). It turns
  // about its middle as it goes (dress.millSpinTurns). Drawn only.
  function drawMill(g, x, y, u) {
    var k = DR.millLenKL, spin = DR.millSpinTurns;   // the drawing is 1.0 long, scaled to millLenKL
    g.save(); g.translate(x, y); g.rotate(u * spin * 2 * Math.PI); g.scale(k, k);
    ink(g, 0.06);
    // the body: hourglass, base at -0.5, dome at 0.4
    g.fillStyle = '#8a5a34';
    g.beginPath(); g.moveTo(-0.11, -0.5); g.lineTo(0.11, -0.5);
    g.quadraticCurveTo(0.09, -0.3, 0.06, -0.05); g.quadraticCurveTo(0.15, 0.15, 0.15, 0.3);
    g.quadraticCurveTo(0.15, 0.4, 0, 0.4); g.quadraticCurveTo(-0.15, 0.4, -0.15, 0.3);
    g.quadraticCurveTo(-0.15, 0.15, -0.06, -0.05); g.quadraticCurveTo(-0.09, -0.3, -0.11, -0.5);
    g.closePath(); g.fill(); g.stroke();
    // a lighter side band and a highlight stripe
    g.fillStyle = '#a8723f';
    g.beginPath(); g.moveTo(0.04, -0.4); g.quadraticCurveTo(0.1, -0.2, 0.1, 0.02); g.lineTo(0.13, 0.02); g.quadraticCurveTo(0.12, -0.2, 0.09, -0.4); g.closePath(); g.fill();
    g.fillStyle = '#fff6e0'; g.fillRect(-0.1, 0.1, 0.035, 0.18);
    // the dark waist band and the peppercorn-black base ring
    g.fillStyle = '#2b2836';
    g.beginPath(); g.rect(-0.1, -0.1, 0.2, 0.07); g.fill(); g.stroke();
    g.beginPath(); g.rect(-0.13, -0.5, 0.26, 0.08); g.fill(); g.stroke();
    // the crank: a thin arm out of the side, a knob on its end
    g.lineWidth = 0.05; g.strokeStyle = '#1c1a2b';
    g.beginPath(); g.moveTo(0.14, 0.02); g.lineTo(0.31, 0.02); g.stroke();
    g.lineWidth = 0.06; g.fillStyle = '#e9d3a8';
    g.beginPath(); g.arc(0.33, 0.02, 0.06, 0, Math.PI * 2); g.fill(); g.stroke();
    // the pale cap on top
    g.fillStyle = '#e9d3a8';
    g.beginPath(); g.ellipse(0, 0.44, 0.08, 0.06, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }
  defineKind('shaker', {
    solid: true,
    ahead: 'ledge',
    coral: function (e) { return !e.awake; },
    onPounce: function (e, E) {
      if (e.awake) return false;
      e.awake = 1;
      // The gun is granted when the gag ends (E.gunLater, shakerGagS in sim steps, the same moment the toss is drawn landing); millF is
      // the pounce frame (the draw and the bunny wave), and the flag 'mill' is set by L.onGunWake when it lands.
      E.gunLater('pepper', DR.shakerGagS, 'millF');
      E.sfx('gun-wake');
    },
    draw: function (g, e, E) {
      var u = shakerGagU(e, E), t = u * DR.shakerGagS, calm = E.option('reduceShake');
      var hop = (e.awake && t < DR.shakerHopS && !calm) ? DR.shakerHopKL * Math.abs(Math.sin(Math.PI * 2 * t / DR.shakerHopS)) : 0;
      var idle = (e.awake && u >= 1 && !calm) ? 1 + 0.012 * Math.sin(2 * Math.PI * E.t() / 1.6) : 1;   // a slow breath once the gag is done
      var box = { x0: e.x0, x1: e.x1, y0: e.y0 + hop, y1: e.y0 + hop + (e.y1 - e.y0) * idle };
      var R = E.spriteRect('shaker', box);
      var colour = e.awake ? smooth01(t / DR.webTearS) : 0;   // 0 taupe, 1 full colour
      if (R) {
        E.sprite('shaker', box);
        if (colour < 1) E.spriteTint('shaker', box, '#b39a7c', 0.62, 1 - colour);
        E.noteDraw(e.awake ? (u >= 1 ? 'shaker:idle' : 'shaker:gag') : 'shaker:asleep');
      } else {   // the art has not loaded: a taupe or cream block with the same web, never the old X
        R = { x0: e.x0 + (e.x1 - e.x0) * 0.3, x1: e.x1 - (e.x1 - e.x0) * 0.3, y0: box.y0, y1: box.y1 };
        ink(g, 0.07); g.fillStyle = e.awake ? '#e9d3a8' : '#b39a7c';
        g.beginPath(); g.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); g.fill(); g.stroke();
      }
      if (!e.awake) { drawWeb(g, R, 0); coralDash(g, { x0: R.x0 - 0.1, x1: R.x1 + 0.1, y0: R.y0 - 0.06, y1: R.y1 + 0.08 }, E, 'shaker', e); }
      else if (t < DR.webTearS) drawWeb(g, R, smooth01(t / DR.webTearS));
      if (e.awake && u < 1) {   // the toss: a Pepper Mill from the shaker's top to Bobbin's paws, an arc a good deal higher than either
        var P = E.player(), sx = (R.x0 + R.x1) * 0.5, sy = R.y1, tx = P.x + P.facing * 0.4, ty = P.y + E.tuning.body.heightKL * 0.62, k = smooth01(u);
        drawMill(g, sx + (tx - sx) * k, sy + (ty - sy) * k + 1.7 * Math.sin(Math.PI * u), u);
        E.noteDraw('gunToss');
      }
    }
  });

  // Spoon seesaw: two solid halves of one spoon (the handle on the left, the bowl on the right), painted as one rubber-hose spoon that
  // bends at the neck (paintSeesaw): each half draws the whole picture clipped to its side of the seam. Standing on a half tips it down and
  // lifts the other end. The hit box snaps at once (+-0.45 KL); the picture answers 0.1 s late (Rule 6), eases over seesawTweenS and
  // wobbles seesawWobbles times, damped, then rests exactly on the box. Drawn only; the sound is late with it.
  var TIP_KL = 0.45;
  function seesawS(e, E) {   // the drawn tip: -1 (down) to 1 (up), the box's e.tip once it has settled
    if (e.tipF === undefined) return e.tip;
    var age = (E.frame() - e.tipF) / FPS - DR.seesawLateS, from = e.tipFrom, to = e.tip;
    if (age <= 0) return from;
    if (age < DR.seesawTweenS) return from + (to - from) * smooth01(age / DR.seesawTweenS);
    var w = (age - DR.seesawTweenS) / DR.seesawWobbleS;
    if (w >= 1 || E.option('reduceShake')) return to;
    return to + (to - from) * DR.seesawWobbleFrac * Math.exp(-3 * w) * Math.sin(2 * Math.PI * DR.seesawWobbles * w);
  }
  // The painter. hL and hR are the drawn walking heights of the two halves, aL and aR their slopes (the rock). Each segment is level about
  // its half's middle (x 32 and x 36) and an S curve joins them between x 33.4 and 34.6. No underside goes below the floor, so a pressed
  // half squashes (the bowl is 0.55 deep at rest and tipped up, shallower when down).
  var hL = 0.8, aL = 0, hR = 0.8, aR = 0;
  function yl(x) { return hL + aL * (x - 32); }
  function yr(x) { return hR + aR * (x - 36); }
  function under(y, d) { return Math.max(0.03, y - d); }
  function spoonShape(g) {
    var l = yl(33.4), r = yr(34.6);
    g.beginPath();
    g.moveTo(30.3, yl(30.3)); g.lineTo(33.4, l);
    g.bezierCurveTo(33.9, l + aL * 0.5, 34.1, r - aR * 0.5, 34.6, r);
    g.lineTo(37.7, yr(37.7)); g.quadraticCurveTo(38.04, yr(38), 37.96, yr(38) - 0.14);   // the bowl's lip
    g.bezierCurveTo(37.84, under(yr(37.84), 0.42), 37.15, under(yr(37.15), 0.55), 36.3, under(yr(36.3), 0.55));
    g.bezierCurveTo(35.45, under(yr(35.45), 0.55), 35, under(yr(35), 0.19), 34.5, under(yr(34.5), 0.17));
    g.bezierCurveTo(34.15, under(hR, 0.17), 33.85, under(hL, 0.19), 33.4, under(l, 0.2));   // the narrow neck
    g.lineTo(31.25, under(yl(31.25), 0.24));
    g.bezierCurveTo(30.9, under(yl(30.9), 0.24), 30.8, under(yl(30.8), 0.44), 30.42, under(yl(30.42), 0.44));   // the flared handle end
    g.bezierCurveTo(29.94, under(yl(30), 0.44), 29.94, yl(30), 30.3, yl(30.3));
    g.closePath();
  }
  // A folded tea towel from the floor up to the spoon's underside, x0 to x1, its top following the curve through (xm, ym). It bulges as it
  // is squashed.
  function paintTowel(g, x0, x1, y0, xm, ym, y1) {
    var top = Math.max(y0, ym, y1), bulge = 0.06 + Math.max(0, 0.7 - top) * 0.16, c = Math.min(0.14, Math.min(y0, y1) * 0.4);
    g.beginPath(); g.moveTo(x0 + c, 0); g.quadraticCurveTo(x0 - bulge, 0, x0 - bulge * 0.5, y0 * 0.55); g.lineTo(x0, y0); g.quadraticCurveTo(xm, ym, x1, y1);
    g.quadraticCurveTo(x1 + bulge * 2, y1 * 0.5, x1 - c, 0); g.closePath();
    g.fillStyle = '#f3e3c0'; g.fill();
    g.save(); g.clip();
    g.fillStyle = '#ddc69c'; g.fillRect(x0 - 0.3, 0, x1 - x0 + 0.6, top * 0.2); g.fillRect(x1 - 0.3, 0, 0.6, top);
    g.fillStyle = '#ad7268'; g.fillRect(x0 - 0.3, top * 0.28, x1 - x0 + 0.6, top * 0.13); g.fillRect(x0 + 0.3, 0, 0.12, top); g.fillRect(x0 + 0.5, 0, 0.05, top);
    ink(g, 0.04); g.beginPath(); g.moveTo(x0 - 0.2, top * 0.55); g.quadraticCurveTo((x0 + x1) * 0.5, top * 0.48, x1 - 0.2, top * 0.55);
    g.quadraticCurveTo(x1 - 0.04, top * 0.57, x1 - 0.1, top * 0.42); g.stroke();   // the fold, curling at its end
    g.restore();
    ink(g, 0.08); g.stroke();
  }
  // The cotton reel under the neck: cream ends, dusty teal thread.
  // It reaches up to the higher side of the neck and is cut along the neck's underside, so it never stands above a walking line.
  function paintReel(g) {
    var u0 = under(yl(33.5), 0.19), u1 = under(yr(34.5), 0.17), top = Math.max(u1, u0, under((yl(34) + yr(34)) * 0.5, 0.16));
    var end = Math.min(0.13, top * 0.25), i;
    g.save();
    g.beginPath(); g.moveTo(34.6, -0.2); g.lineTo(34.6, u1 + 0.03); g.lineTo(34.5, u1 + 0.03);
    g.bezierCurveTo(34.15, under(hR, 0.17) + 0.03, 33.85, under(hL, 0.19) + 0.03, 33.4, under(yl(33.4), 0.2) + 0.03);
    g.lineTo(33.4, -0.2); g.closePath(); g.clip();
    ink(g, 0.08);
    g.fillStyle = '#3f6f73'; g.beginPath(); g.rect(33.66, end, 0.68, top - end * 2); g.fill();
    g.fillStyle = '#6fb3c0'; g.fillRect(33.76, end, 0.09, top - end * 2);
    g.stroke();
    ink(g, 0.025);
    g.beginPath();
    for (i = 1; i < 4; i++) { var y = end + (top - end * 2) * i / 4; g.moveTo(33.66, y - 0.03); g.lineTo(34.34, y + 0.03); }
    g.stroke();
    ink(g, 0.08);
    for (i = 0; i < 2; i++) {
      var y0 = i ? top - end : 0;
      g.fillStyle = '#f3e3c0'; g.beginPath(); g.rect(33.5, y0, 1, end); g.fill();
      g.fillStyle = '#ddc69c'; g.fillRect(34.2, y0, 0.3, end);
      g.stroke();
    }
    g.restore();
  }
  // The rock is capped so a low half's far end stays about 0.3 up and its outline never dips through the floor.
  function capSlope(a, h) { var c = Math.max(0, h - 0.3) * 0.5; return a > c ? c : (a < -c ? -c : a); }
  function paintSeesaw(g, h0, a0, h1, a1) {
    hL = h0; aL = capSlope(a0, h0); hR = h1; aR = capSlope(a1, h1);
    g.lineJoin = 'round'; g.lineCap = 'round';
    paintTowel(g, 30.3, 33.55, under(yl(30.3), 0.3), 31.6, under(yl(31.6), 0.08), under(yl(33.55), 0.14));
    paintTowel(g, 34.4, 37.6, under(yr(34.4), 0.1), 36, under(yr(36), 0.65), under(yr(37.6), 0.12));
    paintReel(g);
    spoonShape(g);
    g.fillStyle = '#a8742a'; g.fill();   // the shade: what the base colour, moved up and left, does not cover
    g.save(); g.clip(); g.translate(-0.03, 0.09); spoonShape(g); g.fillStyle = '#e0a93f'; g.fill(); g.restore();
    spoonShape(g); ink(g, 0.09); g.stroke();
    // the bowl's inner rim line, then the long highlights (both flatten with a pressed bowl, so they stay inside it)
    var q = Math.min(1, under(yr(36.3), 0.03) / 0.55);
    g.strokeStyle = '#a8742a'; g.lineWidth = 0.05;
    g.beginPath(); g.moveTo(34.95, yr(34.95) - 0.08); g.quadraticCurveTo(36.3, yr(36.3) - 0.27 * q, 37.72, yr(37.72) - 0.1); g.stroke();
    g.strokeStyle = '#ffd98a'; g.lineWidth = 0.08;
    g.beginPath(); g.moveTo(35.2, yr(35.2) - 0.24 * q); g.quadraticCurveTo(35.9, yr(35.9) - 0.47 * q, 37, yr(37) - 0.36 * q); g.stroke();
    g.lineWidth = 0.055;
    g.beginPath(); g.moveTo(31.2, yl(31.2) - 0.09); g.lineTo(33.25, yl(33.25) - 0.09); g.stroke();
    // one engraved scroll on the handle end
    var sx = 30.5, sy = yl(sx) - 0.21, k = Math.min(1, Math.max(0.4, sy / 0.5));
    g.strokeStyle = '#a8742a'; g.lineWidth = 0.045;
    g.beginPath(); g.arc(sx, sy, 0.14 * k, Math.PI * 0.1, Math.PI * 1.5); g.arc(sx + 0.02, sy, 0.085 * k, Math.PI * 1.5, Math.PI * 0.5);
    g.arc(sx + 0.03, sy, 0.035 * k, Math.PI * 0.5, Math.PI * 1.6); g.stroke();
    g.beginPath(); g.moveTo(sx + 0.18 * k, sy + 0.02); g.quadraticCurveTo(30.95, sy + 0.08, 31.15, yl(31.15) - 0.11); g.stroke();
  }
  defineKind('seesaw', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.top0 = e.y1; e.h = e.y1 - e.y0; e.tip = 0; },
    step: function (e, E) {
      var P = E.player(), tipKL = TIP_KL;
      var other = E.byId(e.mate);
      var on = P.grounded && P.x > e.x0 && P.x < e.x1 && Math.abs(P.y - e.y1) < 0.03;
      var want = e.tip;
      if (on) { want = -1; }
      else if (other && other.on) { want = 1; }
      e.on = on;
      if (want !== e.tip) {
        e.tipFrom = seesawS(e, E); e.tipF = E.frame();   // the draw starts from where the picture is and answers 0.1 s later
        e.tip = want;
        var ny1 = e.top0 + e.tip * tipKL;
        e.y1 = ny1;
        if (e.tip === -1) e.sfxF = E.frame() + Math.round(DR.seesawLateS * FPS);   // the knock is late with the wobble, once per tip (the half stood on)
      }
      if (e.sfxF !== undefined && E.frame() >= e.sfxF) { e.sfxF = undefined; E.sfx('pounce-land'); }
    },
    draw: function (g, e, E) {
      var s = seesawS(e, E), r = s - e.tip, left = e.id === 'spoonL', m = E.byId(e.mate), ms = seesawS(m, E);
      E.noteDraw('seesaw:' + (left ? 'L' : 'R'));
      E.noteDraw('seesawOff:' + e.id + ':' + (r * TIP_KL).toFixed(3));   // how far the picture is from the hit box, for the tween test
      var rock = E.option('reduceShake') ? 0 : DR.seesawRockRad, seam = left ? e.x1 : e.x0;
      var h = e.top0 + s * TIP_KL, a = Math.tan(rock * r), mh = m.top0 + ms * TIP_KL, ma = Math.tan(rock * (ms - m.tip));
      g.fillStyle = 'rgba(28,26,43,0.3)';   // the contact shadow, each half its own side
      g.beginPath(); g.ellipse(seam, 0, 4.1, 0.08, 0, left ? Math.PI * 0.5 : -Math.PI * 0.5, left ? Math.PI * 1.5 : Math.PI * 0.5); g.fill();
      g.save();
      var tm = g.getTransform(), cut = (Math.round(tm.a * seam + tm.e) - tm.e) / tm.a;   // on a whole device pixel, so no seam line shows
      g.beginPath(); g.rect(left ? cut - 6 : cut, -1, 6, 5); g.clip();
      if (left) paintSeesaw(g, h, -a, mh, ma); else paintSeesaw(g, mh, -ma, h, a);
      g.restore();
    }
  });

  // Rule 4 ("objects react behind you"): a cup rattles CT.rattleDelayS after the pair lands within CT.rattleNearKL of it. Drawn only: the
  // landing is noted on the entity (e.ratF, the step the rattle starts) and the draw reads it. Reduce shake turns it off.
  var RATTLE_F = Math.max(1, Math.round(CT.rattleDelayS * FPS)), RATTLE_LEN_F = Math.round(0.45 * FPS);
  function rattleWatch(e, E) {
    var P = E.player();
    if (P.grounded && !e.pg && Math.abs((e.x0 + e.x1) * 0.5 - P.x) <= (e.x1 - e.x0) * 0.5 + CT.rattleNearKL && Math.abs(P.y - e.y1) <= 3) e.ratF = E.frame() + RATTLE_F;
    e.pg = P.grounded;
  }
  // The draw offset of a rattling cup: a damped shake of its rim (rotation about the cup's middle, in radians).
  function rattleAng(e, E) {
    if (!(e.ratF >= 0) || E.option('reduceShake')) return 0;
    var age = E.frame() - e.ratF;
    if (age < 0 || age >= RATTLE_LEN_F) return 0;
    var u = age / RATTLE_LEN_F;
    return 0.07 * Math.exp(-3 * u) * Math.sin(2 * Math.PI * 3 * u);
  }
  // The rim's dip below its rest height at tip time t (s since it tipped): eased in over CT.easeInS (a quadratic), held, then back over the
  // last CT.returnS (a smoothstep). It is never above the rest height, so y1 falls monotonically, holds, and rises monotonically.
  function dipAt(t) {
    var r0 = CT.tipS - CT.returnS;
    if (t < CT.easeInS) { var u = t / CT.easeInS; return CT.dipKL * u * u; }
    if (t < r0) return CT.dipKL;
    var v = Math.min(1, (t - r0) / CT.returnS);
    return CT.dipKL * (1 - v * v * (3 - 2 * v));
  }

  // The teacup is painted (cup.png fitted to the 3.4 KL rim would stand 2.8 KL tall and hide the raft), in its cream and blue band. The rim
  // is the box top y1 and the cup keeps its height as it tips. Under it: a saucer on a line-free painted post standing in the tea (scenery).
  function paintTeacup(g, e, E) {
    var cx = (e.x0 + e.x1) * 0.5, w = e.x1 - e.x0, y = e.y1, h = e.top0 - e.y0 - 0.1, foot = y - h;
    g.fillStyle = '#c28f74';
    g.beginPath(); g.moveTo(cx - 0.3, foot - 0.1); g.lineTo(cx + 0.3, foot - 0.1); g.lineTo(cx + 0.55, RF.bedTopKL - 0.3); g.lineTo(cx - 0.55, RF.bedTopKL - 0.3); g.closePath(); g.fill();
    E.baked('teacup:' + w.toFixed(2) + ':' + h.toFixed(2), cx, y, { x0: -w / 2 - 0.1, y0: -h - 0.3, w: w + 0.6, h: h + 0.45 },
      function (cg) { paintTeacupBody(cg, w / 2, -h); });
  }
  function paintTeacupBody(g, hw, foot) {   // the saucer and the cup, the rim's middle at 0, 0
    ink(g, 0.07); g.fillStyle = '#f3e3c0';
    g.beginPath(); g.ellipse(0, foot - 0.06, hw * 0.86, 0.13, 0, 0, Math.PI * 2); g.fill(); g.stroke();   // saucer
    // the handle, behind the body
    g.lineWidth = 0.26; g.strokeStyle = '#1c1a2b'; g.beginPath(); g.ellipse(hw - 0.12, -0.32, 0.36, 0.23, 0, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
    g.lineWidth = 0.12; g.strokeStyle = '#f3e3c0'; g.stroke();
    var body = function () {
      g.beginPath(); g.moveTo(-hw, 0); g.lineTo(hw, 0);
      g.quadraticCurveTo(hw * 0.94, foot + 0.05, hw * 0.55, foot);
      g.lineTo(-hw * 0.55, foot);
      g.quadraticCurveTo(-hw * 0.94, foot + 0.05, -hw, 0); g.closePath();
    };
    body(); g.fillStyle = '#f3e3c0'; g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = '#5b7fae'; g.fillRect(-hw, -0.36, hw * 2, 0.2);
    g.restore();
    ink(g, 0.07); body(); g.stroke();
    g.fillStyle = '#fff2d8'; g.fillRect(-hw + 0.08, -0.09, hw * 2 - 0.16, 0.07);   // the rim's lit lip
  }

  // Teacup rim platform: it rings when stood on, CT.ringS later it tips (the rim eases down CT.dipKL carrying the pair, see dipAt) and is
  // back CT.tipS after the tip began; it does not carry the pair back up, so a pair still on it is left over the tea. Then it wobbles
  // (drawn only). Bobbin and Button are never pushed.
  defineKind('teacup', {
    solid: true,
    ahead: 'ledge',
    make: function (e) { e.top0 = e.y1; e.state = 'idle'; e.t = 0; e.dy = 0; e.pg = false; e.ratF = -1; e.backF = -1e9; },
    step: function (e, E) {
      var P = E.player();
      var on = P.grounded && P.x > e.x0 && P.x < e.x1 && Math.abs(P.y - e.y1) < 0.03;
      e.dy = 0;
      if (on) E.slick(PORC);   // porcelain: the rim is slippery (design v3 Rule 7, friction 0.6)
      rattleWatch(e, E);
      if (e.state === 'idle' && on) { e.state = 'ring'; e.t = 0; E.sfx('cup-ring'); }
      if (e.state === 'ring') { e.t += DT; if (e.t >= CT.ringS) { e.state = 'tip'; e.t = 0; } }
      else if (e.state === 'tip') {
        e.t += DT;
        if (e.t >= CT.tipS) { e.state = 'idle'; e.y1 = e.top0; e.backF = E.frame(); }
        else {
          var ny = e.top0 - dipAt(e.t);
          if (e.t < CT.easeInS) e.dy = ny - e.y1;   // only the way down carries the pair
          e.y1 = ny;
        }
      }
    },
    draw: function (g, e, E) {
      // After the return the rim wobbles CT.wobbles times over CT.wobbleS, damped; the hit box stays at rest.
      var off = 0, wu = (E.frame() - e.backF) / (CT.wobbleS * FPS);
      if (e.state === 'idle' && wu >= 0 && wu < 1 && !E.option('reduceShake')) off = CT.wobbleKL * Math.exp(-3 * wu) * Math.sin(2 * Math.PI * CT.wobbles * wu);
      var ang = rattleAng(e, E);
      g.save();
      if (off || ang) { var mx = (e.x0 + e.x1) * 0.5; g.translate(mx, e.y1); g.rotate(ang); g.translate(-mx, -e.y1 + off); }
      paintTeacup(g, e, E);
      E.noteDraw('cup:painted');
      g.restore();
    }
  });

  // Swinging cup (design v3 Level 1: "Cups swing from hooks on the beat"): a one-way platform hung from an inked hook and chain. Its x is a
  // pure function of sim time, x(t) = cx + CUP.swingAmpKL * sin(2 pi t / (CUP.swingBeats * beat) + phase), so a replay and a respawn agree
  // (nothing is accumulated). It reports e.dx (this step's move, from the formula) and the engine carries the pair standing on it. One-way:
  // the pair lands on its top and rises through its underside. It rings on a landing. A cup with e.ribbon carries that ribbon along.
  function swingX(e, t, beatS) { return e.cx + CUP.swingAmpKL * Math.sin(2 * Math.PI * t / (CUP.swingBeats * beatS) + e.phase); }
  function swingPlace(e, x) { e.x = x; e.x0 = x - e.w * 0.5; e.x1 = x + e.w * 0.5; e.y0 = e.y1 - e.h; }
  function swingRibbon(e, E) {
    var r = e.ribbon ? E.byId(e.ribbon) : null;
    if (!r) return;
    r.x = e.x; r.x0 = e.x - ITEM; r.x1 = e.x + ITEM;
    r.y = e.y1 + CUPR.aboveRimKL; r.y0 = r.y - ITEM; r.y1 = r.y + ITEM;
  }
  function paintChain(g, E, n, len) {   // narrow and wide links in turn, from the hook (at len) down to 0, 0
    ink(g, 0.04); g.fillStyle = '#d9d2c4';
    for (var i = 0; i <= n; i++) { g.beginPath(); g.ellipse(0, len * (1 - i / n), i % 2 ? 0.045 : 0.085, 0.14, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  }
  // The cup: the painted teacup, tinted, its rim (source px 28 to 160 of 197) spanning the platform (w wide, centred on 0) and its
  // far lip just over y 0, the walking surface.
  function paintHungCup(g, E, w, fill) {
    var W = w * 197 / 132, H = ART_D.cupDrawHKL, x0 = -w / 2, x1 = w / 2, ax = x0 - W * 28 / 197, ay = H * 18 / 106 - H, o = E.inkPx(2);
    for (var k = 0; k < 4; k++) E.spriteBox('cup', ax + [o, -o, 0, 0][k], ay + [0, 0, o, -o][k], W, H, '#1c1a2b', 1);   // the ink edge
    if (!E.spriteBox('cup', ax, ay, W, H, fill, 0.45)) {
      var h = ART_D.cupDrawHKL * 0.5;
      ink(g, 0.07); g.fillStyle = fill;
      g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(w * 0.3, -h); g.lineTo(-w * 0.3, -h); g.closePath(); g.fill(); g.stroke();
    }
    ink(g, 0.05); g.beginPath(); g.moveTo(x0 + 0.08, 0); g.lineTo(x1 - 0.08, 0); g.stroke();   // the standing line
    g.fillStyle = '#fff2d8'; g.fillRect(x0 + 0.12, -0.07, w - 0.24, 0.05);
  }
  defineKind('swingCup', {
    solid: true,
    oneWay: true,
    ahead: 'ledge',
    make: function (e) {
      e.oneWay = true; e.w = CUP.widthKL; e.h = CUP.heightKL; e.phase = e.phase || 0; e.dx = 0; e.on = false; e.pg = false; e.ratF = -1;
      swingPlace(e, swingX(e, 0, 60 / TU.beat.bpmByLevel['1']));
    },
    step: function (e, E) {
      var t = E.t(), b = E.beatS(), P = E.player();
      var x1 = swingX(e, t, b);
      e.dx = x1 - swingX(e, t - DT, b);
      swingPlace(e, x1);
      swingRibbon(e, E);
      var on = P.grounded && P.x > e.x0 && P.x < e.x1 && Math.abs(P.y - e.y1) < 0.03;
      if (on && !e.on) E.sfx('cup-ring');
      e.on = on;
      if (on) E.slick(PORC);   // porcelain (design v3 Rule 7, friction 0.6)
      rattleWatch(e, E);
    },
    draw: function (g, e, E) {
      var cx = (e.x0 + e.x1) * 0.5, w = e.x1 - e.x0, hookX = e.cx, hookY = e.y1 + 8;
      var ang = rattleAng(e, E);
      // One continuous chain from the hook, ending in a small sling of two strings to the rim.
      var ey = e.y1 + 0.6, n = Math.ceil((hookY - ey) / 0.2);
      ink(g, 0.04); g.fillStyle = '#d9d2c4';
      var len = hookY - ey, lean = (hookX - cx) / len;   // one stamped strip, sheared towards the hook
      g.save();
      g.transform(1, 0, lean, 1, cx - lean * ey, 0);
      E.baked('chain:' + n + ':' + len.toFixed(2), 0, ey, { x0: -0.14, y0: -0.2, w: 0.28, h: len + 0.4 }, function (cg) { paintChain(cg, E, n, len); });
      g.restore();
      ink(g, 0.07); g.fillStyle = '#7a6f5f';
      g.beginPath(); g.arc(hookX, hookY, 0.16, 0, Math.PI * 2); g.fill(); g.stroke();
      g.save();
      if (ang) { g.translate(cx, e.y1); g.rotate(ang); g.translate(-cx, -e.y1); }
      ink(g, 0.05); g.beginPath(); g.moveTo(e.x0 + 0.2, e.y1); g.lineTo(cx, ey); g.lineTo(e.x1 - 0.2, e.y1); g.stroke();
      var fill = e.fill || '#9fd0e4', H = ART_D.cupDrawHKL, lip = H * 18 / 106;
      E.baked('hung:' + fill + ':' + w.toFixed(2), cx, e.y1, { x0: -w / 2 - w * 28 / 132 - 0.2, y0: lip - H - 0.2, w: w * 197 / 132 + 0.4, h: H + 0.4 },
        function (cg) { paintHungCup(cg, E, w, fill); });
      E.noteDraw('cup:hung');
      g.restore();
    }
  });

  // The cold-tea bed: the solid floor of the pit under the teacup, drawn pale aqua (never pure white) with an ink surface line and
  // a tea body above it. It counts as floor for BB.state().ahead (floorLike), so the pit is not listed as a gap: it costs nothing to
  // fall into (no hit), the pair can always climb out to the left, and the teapot's spout stands too high to climb from here.
  defineKind('teabed', {
    solid: true,
    floorLike: true,
    draw: function (g, e, E) {
      var lvl = RF.teaLevelKL, w = e.x1 - e.x0, t = E.t(), i, k;
      function wave(x) { return lvl + Math.sin((x - e.x0) * 4 + t * 2) * 0.04; }
      function surface(dy) { for (k = 0; k <= 36; k++) { var xx = e.x0 + w * k / 36; if (k) g.lineTo(xx, wave(xx) + dy); else g.moveTo(xx, wave(xx) + dy); } }
      // the basin's dark back, up to the floor line
      g.fillStyle = '#2b4a57'; g.fillRect(e.x0, e.y0, w, -e.y0);
      // tea in two tones: a deeper body and a paler top band, with the ink line on the surface and short highlights under it
      g.fillStyle = '#6fb3c0'; g.beginPath(); surface(0); g.lineTo(e.x1, e.y1); g.lineTo(e.x0, e.y1); g.closePath(); g.fill();
      g.fillStyle = '#a9dce3'; g.beginPath(); surface(0); g.lineTo(e.x1, lvl - 0.28); g.lineTo(e.x0, lvl - 0.28); g.closePath(); g.fill();
      ink(g, 0.05); g.beginPath(); surface(0); g.stroke();
      g.strokeStyle = '#cdf6f8'; g.lineWidth = 0.06;
      for (i = 0; i < 8; i++) { var hx = e.x0 + 0.45 + i * 0.93; g.beginPath(); g.moveTo(hx, wave(hx) - 0.13 - (i % 3) * 0.04); g.lineTo(hx + 0.32, wave(hx + 0.32) - 0.13 - (i % 3) * 0.04); g.stroke(); }
      // porcelain: the basin floor (the walking surface is its top, y1) and a wall with a rounded rim at each side, all inside the pit
      ink(g, 0.07); g.fillStyle = '#ead9b8';
      g.fillRect(e.x0, e.y0, w, e.y1 - e.y0); g.beginPath(); g.moveTo(e.x0, e.y1); g.lineTo(e.x1, e.y1); g.stroke();
      for (i = 0; i < 2; i++) {
        var wx = i ? e.x1 - 0.2 : e.x0;
        g.fillStyle = '#f3e3c0'; g.fillRect(wx, e.y1, 0.2, -e.y1 - 0.08); g.strokeRect(wx, e.y1, 0.2, -e.y1 - 0.08);
        g.beginPath(); g.ellipse(i ? e.x1 - 0.17 : e.x0 + 0.17, -0.11, 0.2, 0.11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      // pale aqua steam: slow wisps that rise off the tea and fade (from the clock and the index only)
      g.strokeStyle = '#bfe8ee'; g.lineCap = 'round';
      for (i = 0; i < 5; i++) {
        var u = (t * 0.22 + i * 0.37) % 1, sx = e.x0 + 0.8 + i * 1.5, sy = lvl + 0.1 + u * 1.1;
        g.globalAlpha = 0.75 * Math.sin(u * Math.PI); g.lineWidth = 0.1 + 0.06 * u;
        g.beginPath(); g.moveTo(sx, sy);
        g.bezierCurveTo(sx + 0.25, sy + 0.2, sx - 0.25, sy + 0.4, sx + 0.05, sy + 0.65); g.stroke();
      }
      g.globalAlpha = 1; g.lineCap = 'butt';
      E.noteDraw('teapit');
    }
  });

  // Sugar-cube raft: a solid ledge hanging in the cold tea. The first stand starts a dissolve that ends RF.dissolveS later (counted in
  // whole steps from that stand): the cubes shrink and turn pale aqua, then the raft is gone and not solid. Once it has been gone RF.reformS
  // and the pair's body is clear of its box it forms again, so a retry works. While stood on it sugar sinks the feet RF.sinkPt (drawn only)
  // and runs at RF.speedMult (the engine's E.slow); the jump is unchanged. Every field lives on the entity, so a checkpoint restores it whole.
  var RAFT_DISSOLVE_F = Math.max(1, Math.round(RF.dissolveS * FPS)), RAFT_REFORM_F = Math.max(1, Math.round(RF.reformS * FPS));
  defineKind('raft', {
    solid: true,
    ahead: function (e) { return e.solid ? 'ledge' : null; },
    make: function (e) { e.state = 'whole'; e.f0 = 0; e.fGone = 0; e.u = 0; },
    step: function (e, E) {
      var P = E.player(), f = E.frame(), hw = E.tuning.body.widthKL * 0.5;
      var overlapX = P.x + hw > e.x0 && P.x - hw < e.x1;
      if (e.state === 'gone') {
        // Back again only once the pair's body is clear of the box (it can be standing in the tea where the raft was).
        var inside = overlapX && P.y + E.tuning.body.heightKL > e.y0 && P.y < e.y1;
        if (f - e.fGone >= RAFT_REFORM_F && !inside) { e.state = 'whole'; e.solid = true; e.u = 0; E.event('raft', { state: 'whole' }); }
        return;
      }
      var on = P.grounded && overlapX && Math.abs(P.y - e.y1) < 0.03;
      if (on) E.slow(RF.speedMult, RF.sinkPt);
      if (e.state === 'whole' && on) { e.state = 'dissolve'; e.f0 = f; E.event('raft', { state: 'stand' }); }
      if (e.state === 'dissolve') {
        e.u = Math.min(1, (f - e.f0) / RAFT_DISSOLVE_F);
        if (f - e.f0 >= RAFT_DISSOLVE_F) { e.state = 'gone'; e.solid = false; e.fGone = f; e.u = 1; E.event('raft', { state: 'gone' }); }
      }
    },
    draw: function (g, e, E) {
      if (e.state === 'gone') return;
      var n = 6, cw = (e.x1 - e.x0) / n, h = e.y1 - e.y0, u = e.u;
      for (var i = 0; i < n; i++) {
        // Each cube starts to go a little after the one before it, so the raft eats away from the left; all are gone at u = 1.
        var cu = Math.max(0, Math.min(1, (u * (1 + 0.5) - i * 0.5 / n) / 1)), sc = 1 - 0.75 * cu;
        var cx = e.x0 + cw * (i + 0.5), cy = e.y0 + h * 0.5 * (1 - cu * 0.3);
        g.save(); g.globalAlpha = 1 - 0.55 * cu;
        E.cube(cx - cw * 0.5 * sc, cy - h * 0.5 * sc, cw * sc, h * sc, cu);
        g.restore();
      }
      // The tea laps over the lower part of the raft.
      g.fillStyle = 'rgba(191,232,238,0.55)';
      g.fillRect(e.x0, e.y0, e.x1 - e.x0, RF.teaLevelKL - e.y0);
    }
  });

  // The teapot and the saucer stacks: how the finale's ledges are painted (L.paintLedge; their boxes are the plain ledges'). The pot is
  // inked and flat exactly where it is solid: the spout is spout1 and spout2, the shoulder is 'teapot', flat on top of each box.
  function paintFinaleLedge(g, e, E) {
    var art = e.art, w = e.x1 - e.x0, y1 = e.y1;
    E.baked('pot:' + art + ':' + w.toFixed(2) + ':' + y1, e.x0, 0, { x0: -1.5, y0: -1, w: w + 3, h: y1 + 1.6 },
      function (cg) { paintPotPart(cg, E, art, w, y1); });
    E.noteDraw(art === 'teapot' ? 'pot:body' : 'pot:' + art);
    return true;
  }
  function paintSaucer(g, x0, x1, top) {   // the rim's outer edges at x0 and x1, its top stroke ending on top + half the ink
    var rim = top - 0.14, low = top - 0.44;
    g.fillStyle = '#f3e3c0'; g.beginPath(); g.moveTo(x0 + 0.04, rim);
    g.bezierCurveTo(x0 + 0.2, low + 0.05, x0 + 0.55, low, x0 + 0.8, low); g.lineTo(x1 - 0.8, low);
    g.bezierCurveTo(x1 - 0.55, low, x1 - 0.2, low + 0.05, x1 - 0.04, rim); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5b7fae'; g.beginPath(); g.moveTo(x0 + 0.16, rim - 0.06); g.quadraticCurveTo((x0 + x1) / 2, rim - 0.2, x1 - 0.16, rim - 0.06);
    g.lineTo(x1 - 0.26, rim - 0.13); g.quadraticCurveTo((x0 + x1) / 2, rim - 0.27, x0 + 0.26, rim - 0.13); g.closePath(); g.fill();
    g.fillStyle = '#f3e3c0'; g.beginPath(); g.rect(x0, rim, x1 - x0, top - rim); g.fill(); g.stroke();   // the rim
    g.fillStyle = '#fff2d8'; g.fillRect(x0 + 0.08, top - 0.08, x1 - x0 - 0.16, 0.05);
  }
  function paintPotPart(g, E, art, w, y1) {
    var x0 = 0, x1 = w, x, i;
    g.save(); g.lineJoin = 'round';
    if (art === 'saucer') {   // a saucer per rise, stacked to the floor on a porcelain column: a flat rim on the box top, a shallow bowl under it
      var rise = SAUC.riseKL, lw = 0.06, hl = lw / 2;   // the ink's half width keeps every stroke inside x0..x1
      ink(g, lw); g.fillStyle = '#ddc69c'; g.beginPath(); g.rect(x0 + 0.5, 0, w - 1, y1 - 0.2); g.fill(); g.stroke();
      for (x = rise; x < y1 + 0.01; x += rise) paintSaucer(g, x0 + hl, x1 - hl, x - hl);
    } else if (art === 'teapot') {
      // the handle beyond the right end: not solid, so painted line-free and muted
      g.strokeStyle = '#a98a78'; g.lineWidth = 0.24; g.beginPath(); g.ellipse(x1, 0.72, 1.1, 0.48, 0, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
      var body = function () {
        g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.lineTo(x1, 0.35); g.quadraticCurveTo(x1, 0, x1 - 0.35, 0); g.closePath();
      };
      body(); g.fillStyle = '#f3e3c0'; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = '#ddc69c'; g.fillRect(x0, 0, w, 0.28);
      g.fillStyle = '#5b7fae'; g.fillRect(x0, 0.62, w, 0.4);
      for (x = x0 + 1; x < x1; x += 2) {   // painted flowers along the band
        g.fillStyle = '#f3e3c0';
        for (i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.2566) * 0.1, 0.82 + Math.sin(i * 1.2566) * 0.1, 0.07, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#e8b95a'; g.beginPath(); g.arc(x, 0.82, 0.06, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = '#fff2d8'; g.lineWidth = 0.1; g.lineCap = 'round';   // glaze shine
      for (x = x0 + 1.6; x < x1 - 1; x += 4) { g.beginPath(); g.moveTo(x, 1.17); g.lineTo(x + 0.7, 1.17); g.stroke(); }
      g.restore();
      ink(g, 0.08); body(); g.stroke();
      g.fillStyle = '#fff2d8'; g.fillRect(x0 + 0.05, y1 - 0.11, w - 0.1, 0.08);
    } else if (art === 'spout1') {   // the spout: a tube curving out of the pot, on a dark shaded block that fills the box
      ink(g, 0.08); g.fillStyle = '#8d6f5c'; g.beginPath(); g.rect(x0, 0, w, y1); g.fill(); g.stroke();
      var tube = function () {
        g.beginPath(); g.moveTo(x0, y1); g.lineTo(x1, y1); g.lineTo(x1, 0); g.bezierCurveTo(x0 + 1.6, 0, x0 + 1.3, 0.42, x0, 0.44); g.closePath();
      };
      tube(); g.fillStyle = '#f3e3c0'; g.fill(); g.stroke();
      g.fillStyle = '#5b7fae'; g.beginPath(); g.rect(x0, 0.38, 0.34, y1 - 0.38); g.fill(); g.stroke();   // the lip the tea pours from
      g.fillStyle = '#fff2d8'; g.fillRect(x0 + 0.4, y1 - 0.11, w - 0.45, 0.08);
    } else {   // the neck: porcelain like the shoulder, the blue band running on into it
      ink(g, 0.08); g.fillStyle = '#f3e3c0'; g.beginPath(); g.rect(x0, 0, w, y1); g.fill(); g.stroke();
      g.fillStyle = '#ddc69c'; g.fillRect(x0 + 0.05, 0, w - 0.1, 0.28);
      g.fillStyle = '#ddc69c'; g.beginPath(); g.moveTo(x0, 0.8); g.bezierCurveTo(x0 + 0.7, 0.8, x0 + 0.6, y1, x0 + 1.4, y1); g.lineTo(x0, y1); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#5b7fae'; g.beginPath(); g.moveTo(x0, 0.25); g.quadraticCurveTo(x0 + 0.8, 0.62, x0 + 1.6, 0.62); g.lineTo(x1, 0.62); g.lineTo(x1, 1.02); g.lineTo(x0 + 1.6, 1.02); g.quadraticCurveTo(x0 + 0.8, 1.0, x0, 0.62); g.closePath(); g.fill();
      g.fillStyle = '#e8b95a'; g.beginPath(); g.rect(x1 - 0.24, 0, 0.24, y1); g.fill(); g.stroke();   // the brass collar
      g.fillStyle = '#fff2d8'; g.fillRect(x0 + 1.4, y1 - 0.11, w - 1.7, 0.08);
    }
    g.restore();
  }

  // Pour: where the teapot's waterfall lands. Off, then a drip, then falls (timings: tuning level1.pour). The stream is drawn full height
  // (pale aqua, ink edge, ripple lines); only its pool at the bottom hurts, so a jump clears it.
  defineKind('pour', {
    ahead: 'hazard',
    make: function (e) { e.on = false; e.phase = 'off'; },
    step: function (e, E) {
      var cyc = e.cycleS || POUR.cycleS, off = POUR.offS, drip = POUR.dripS;
      var u = ((E.t() + (e.offsetS || 0)) % cyc + cyc) % cyc;
      var prev = e.phase;
      e.phase = u < off ? 'off' : (u < off + drip ? 'drip' : 'on');
      e.on = e.phase === 'on';
      if (e.phase === 'drip' && prev !== 'drip' && Math.abs(E.player().x - (e.x0 + e.x1) * 0.5) <= DR.sfxNearKL) E.sfx('pour-drip');   // the first drip of each pour, only when the pair is near
    },
    touch: function (e, E) { if (e.on) E.hit(false, 'pour'); },
    draw: function (g, e, E) {
      // The spout it falls from: porcelain painted line-free (it is overhead scenery, never touched), there in every phase.
      var w = e.x1 - e.x0, cx = (e.x0 + e.x1) / 2, top = ART_D.pourTopKL, t = E.t(), i;
      g.fillStyle = '#cdb795';
      g.beginPath(); g.moveTo(cx - 1.7, top + 1.0); g.quadraticCurveTo(cx - 0.5, top + 0.95, cx + 0.32, top);
      g.lineTo(cx - 0.22, top - 0.08); g.quadraticCurveTo(cx - 0.6, top + 0.4, cx - 1.7, top + 0.4); g.closePath(); g.fill();
      g.fillStyle = '#8aa3c4'; g.fillRect(cx - 1.35, top + 0.45, 0.16, 0.48);
      g.fillStyle = '#e8d8ba'; g.beginPath(); g.ellipse(cx + 0.05, top - 0.02, 0.3, 0.09, 0.15, 0, Math.PI * 2); g.fill();
      E.noteDraw('pot:nozzle');
      if (e.phase === 'off') return;
      g.fillStyle = '#bfe8ee';
      if (e.phase === 'drip') {
        ink(g, 0.05); var du = (t * 1.6) % 1, dy = top - 0.25 - du * du * (top - 0.5);
        g.beginPath(); g.moveTo(cx, dy + 0.3); g.quadraticCurveTo(cx + 0.18, dy, cx, dy - 0.12); g.quadraticCurveTo(cx - 0.18, dy, cx, dy + 0.3); g.fill(); g.stroke();
        return;
      }
      // The stream: narrow at the mouth, wider at the foot, both edges wobbling together (still with Reduce shake).
      var amp = E.option('reduceShake') ? 0 : 0.05, K2 = 10;
      function edge(side, k) { var f = k / K2; return [cx + side * w * (0.2 + 0.24 * f) + amp * f * Math.sin(t * 11 + k * 1.3), top - 0.05 - (top - 0.15) * f]; }
      ink(g, E.hazardInk()); g.beginPath();
      for (i = 0; i <= K2; i++) { var p = edge(-1, i); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
      for (i = K2; i >= 0; i--) { var q = edge(1, i); g.lineTo(q[0], q[1]); }
      g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, e.y0 + 0.2, w * 0.9, 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();   // the pool: the part that hurts
      g.strokeStyle = '#4a8fa3'; g.lineWidth = 0.05;
      for (i = 0; i < 4; i++) {
        var yy = top - 0.4 - ((i + (t * 2) % 1) / 4) * (top - 1);
        g.beginPath(); g.moveTo(cx - w * 0.18, yy + 0.2); g.lineTo(cx - w * 0.08, yy - 0.15); g.stroke();
      }
      for (i = 0; i < 2; i++) {   // ripple rings spreading over the pool
        var ru = (t * 1.4 + i * 0.5) % 1;
        g.beginPath(); g.ellipse(cx, e.y0 + 0.22, w * (0.25 + 0.6 * ru), 0.08 + 0.18 * ru, 0, 0, Math.PI * 2); g.stroke();
      }
      ink(g, 0.04);
      for (i = 0; i < 5; i++) {   // splash droplets hopping off the pool
        var su = (t * 1.9 + i * 0.21) % 1, sd = (i - 2) * 0.24;
        g.beginPath(); g.arc(cx + sd * (0.6 + su), e.y0 + 0.3 + Math.sin(su * Math.PI) * (0.4 + (i % 2) * 0.2), 0.07, 0, Math.PI * 2); g.fill(); g.stroke();
      }
    }
  });

  // Rolling lid: the teapot's lid is an overhead wall that rolls back and forth along a fixed span of the shoulder (tuning
  // level1.finale.lid: a band bottomAboveKL to bottomAboveKL + heightKL above the walking surface). Its position is a pure
  // function of sim time, so replays and restarts agree. A standing pair is hit and so is a jump (the apex is below the band's
  // top); only a ducked pair (Down held, standing still) passes, by geometry: ducking halves the hit box (body.duckHeightFrac), so
  // a ducked head (0.675 KL) stays under the band (0.9 KL up). e.speedKLs and e.phaseKL may be set by a test (BB.poke).
  defineKind('rollLid', {
    ahead: 'hazard',
    make: function (e) {
      e.w = LID.widthKL; e.h = LID.heightKL; e.lift = LID.bottomAboveKL; e.spanKL = LID.spanKL; e.speedKLs = LID.speedKLs; e.phaseKL = 0; e.dir = 1;
      e.x = e.spanX0; e.y = e.baseY + LID.bottomAboveKL; e.ang = 0; placeLid(e, 0);
    },
    step: function (e, E) {
      var span = e.spanKL, u = ((E.t() * e.speedKLs + e.phaseKL) % (2 * span) + 2 * span) % (2 * span);
      var dir = u < span ? 1 : -1;
      placeLid(e, u < span ? u : 2 * span - u);
      if (dir !== e.dir) {
        e.dir = dir;
        if (Math.abs(E.player().x - e.x) < 12) E.sfx('cup-ring');   // a clink at each turnaround, only when the pair is near
      }
    },
    touch: function (e, E) { E.hit(false, 'lid'); },
    draw: function (g, e, E) {
      // The teapot's porcelain lid rolling on its rim, tipped so the dome and knob show. All of it stays inside the hit box.
      var rx = e.w * 0.5, ry = e.h * 0.5, cx = e.x, cy = e.y0 + ry, rimX = cx + rx * 0.3, rimR = rx * 0.64;
      ink(g, E.hazardInk()); g.fillStyle = '#f3e3c0';
      g.beginPath(); g.moveTo(rimX, e.y1 - 0.06);
      g.bezierCurveTo(e.x0 - 0.04, cy + ry * 0.85, e.x0 - 0.04, cy - ry * 0.85, rimX, e.y0 + 0.06);
      g.closePath(); g.fill(); g.stroke();                                                       // the dome
      g.beginPath(); g.ellipse(rimX, cy, rimR, ry - 0.04, 0, 0, Math.PI * 2); g.fill(); g.stroke();   // the rim
      g.fillStyle = '#5b7fae'; g.beginPath(); g.ellipse(rimX, cy, rimR * 0.62, ry * 0.76, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ddc69c'; g.beginPath(); g.ellipse(rimX, cy, rimR * 0.3, ry * 0.52, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff2d8';
      for (var i = 0; i < 3; i++) {   // three glaze dots ride round as it rolls
        var a = -e.ang + i * Math.PI * 2 / 3;
        g.beginPath(); g.arc(rimX + Math.cos(a) * rimR * 0.46, cy + Math.sin(a) * ry * 0.64, 0.055, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#5b7fae'; ink(g, 0.05);
      g.beginPath(); g.arc(e.x0 + rx * 0.34, cy, rx * 0.34, 0, Math.PI * 2); g.fill(); g.stroke();   // the knob
      E.noteDraw('pot:lid');
    }
  });
  function placeLid(e, pos) {
    e.x = e.spanX0 + pos + e.w * 0.5;
    e.x0 = e.spanX0 + pos; e.x1 = e.x0 + e.w; e.y0 = e.baseY + e.lift; e.y1 = e.y0 + e.h;
    e.ang = pos / (e.w * 0.5);   // turns as it rolls
  }

  // Flour cloud: hangs at head height and drifts down a little, then thins out. Walking under is safe; jumping into it is not.
  defineKind('flour', {
    make: function (e) { e.age = 0; e.w = SK.cloudWidthPt * PT; e.h = SK.cloudHeightPt * PT; setBox(e, e.w, e.h); },
    step: function (e, E) {
      e.age += DT;
      if (e.y > e.restY) { e.y -= SK.cloudDropPtS * PT * DT; if (e.y < e.restY) e.y = e.restY; }
      if (e.age > 4.5) { e.hidden = true; return; }
      setBox(e, e.w, e.h);
    },
    touch: function (e, E) { if (!e.hidden) E.hit(false, 'flour'); },
    draw: function (g, e, E) {
      if (e.hidden) return;
      var cx = (e.x0 + e.x1) / 2, cy = (e.y0 + e.y1) / 2;
      // Flour clouds: one scalloped, inked tan puff with speckles (tan, not white, so they never read as Bobbin).
      g.globalAlpha = e.age > 3.5 ? 0.55 : 1; ink(g, E.hazardInk()); g.strokeStyle = '#4a3a2a'; g.fillStyle = '#d9c08f';
      var rx = e.w * 0.41, ry = e.h * 0.42, N = 11, i;
      g.beginPath(); g.moveTo(cx + rx, cy);
      for (i = 0; i < N; i++) {
        var m = (i + 0.5) / N * Math.PI * 2, n = (i + 1) / N * Math.PI * 2;
        g.quadraticCurveTo(cx + Math.cos(m) * rx * 1.3, cy + Math.sin(m) * ry * 1.75, cx + Math.cos(n) * rx, cy + Math.sin(n) * ry);
      }
      g.closePath(); g.fill(); g.stroke();
      for (i = 0; i < 14; i++) {
        g.fillStyle = i % 3 ? '#f1ddae' : '#8a6c46';
        g.beginPath(); g.arc(cx + Math.cos(i * 2.4) * rx * 0.85 * Math.sqrt((i + 1) / 15), cy + Math.sin(i * 2.4) * ry * 0.85 * Math.sqrt((i + 1) / 15), 0.04, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      E.noteDraw('flour:cloud');
    }
  });

  // Flour dune (the Old Sack turn, SIMPLE VERSION): once he rips, a pale dune rises over the arena floor. Standing on it for
  // SK.dune.sinkS costs a bell and restarts the timer; off it the timer drains twice as fast. It is level to walk on: the
  // sinking is the timer, drawn as a dune that sags under the pair. It goes when the Old Sack is down.
  defineKind('dune', {
    ahead: function (e) { return e.on ? 'hazard' : null; },
    make: function (e) { e.on = false; e.age = 0; e.rise = 0; e.sink = 0; e.sinking = 0; },
    step: function (e, E) {
      if (E.flag('bossDown')) { e.on = false; e.rise = 0; e.sink = 0; return; }
      if (!e.on) { if (E.flag('bossTurn')) { e.on = true; e.age = 0; E.sfx('dune-rise'); } return; }
      e.age += DT;
      e.rise = Math.min(1, e.age / SK.dune.riseS);
      var P = E.player();
      var onIt = e.rise >= 1 && P.grounded && P.y < 0.2 && P.x > e.x0 && P.x < e.x1;
      if (onIt) {
        E.slow(RF.speedMult, RF.sinkPt);   // the sugar hook: the dune is soft underfoot (0.6x run speed, the feet sink 40 pt, drawn only); the jump is unchanged
        e.sink += DT;
        if (e.sink >= SK.dune.sinkS) { e.sink = 0; E.hit(false, 'dune'); }
      } else e.sink = Math.max(0, e.sink - 2 * DT);
    },
    draw: function (g, e, E) {
      if (!e.on || e.rise <= 0) return;
      var h = SK.dune.heightPt * PT * e.rise, w = e.x1 - e.x0, sag = (e.sink / SK.dune.sinkS) * h * 0.6;
      ink(g, E.hazardInk()); g.fillStyle = '#f4efe6';
      g.beginPath(); g.moveTo(e.x0, 0);
      g.quadraticCurveTo(e.x0 + w * 0.5, h * 2 - sag, e.x1, 0);
      g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#b9a98a'; g.lineWidth = 0.05;   // ripple lines: the dune reads by its pattern, not only its colour
      for (var i = 1; i <= 3; i++) {
        g.beginPath(); g.moveTo(e.x0 + w * 0.12 * i + 0.4, h * 0.25 * i * 0.6);
        g.quadraticCurveTo(e.x0 + w * 0.5, h * (1.5 - 0.3 * i) - sag * 0.5, e.x1 - w * 0.12 * i - 0.4, h * 0.25 * i * 0.6); g.stroke();
      }
    }
  });

  // Old Sack: the mid-boss (750 hp). He slumps (webbed, asleep) until the pair walks into the arena. The wake closes the frame: the left
  // wall rises behind the pair, the camera's left edge is held at SK.arena.lockX so the whole of him is on screen, and he drops flour
  // clouds that hang at head height and burps out Dust Bunnies. At half health he rips: it all comes faster and the flour dune rises
  // (a simple version: a sink timer, slowed like sugar). The Pepper Mill is his weak gun (1.25x, and the first hit of it staggers him
  // once, as the Ladle is pinned by the Crossbow). When he is down: his Freed! card (redrawn in colour, smiling, the web gone), then a
  // 1.0 s sneeze that carries the pair off, then the clear card.
  var SKA = SK.arena;
  // One painter for the world, the Freed! card and the sneeze: a flour sack in a tied-off cloth bag, KL units, y up, drawn from its
  // floor line y0 and centre cx. o: mood ('slump' | 'fight' | 'dazed' | 'freed'), turned, hurt, t (seconds, for the little motions),
  // sneeze (0 to 1 over the sneeze), lw (ink width).
  function mixHex(a, b, k) {
    var out = '#';
    for (var i = 1; i < 7; i += 2) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16), v = Math.round(x + (y - x) * k); out += (v < 16 ? '0' : '') + v.toString(16); }
    return out;
  }
  function paintSack(g, cx, y0, w, h, o) {
    var hw = w * 0.5, mood = o.mood, sq = mood === 'slump' ? 0.8 : 1, t = o.t || 0, freed = mood === 'freed';
    var bob = freed ? Math.sin(t * 5) * 0.05 * h * 0.1 : 0, lw = o.lw;
    if (!o.noShadow) {   // the floor shadow: a flat dark ellipse under him, so he sits on the floor and not in it
      g.save(); g.fillStyle = 'rgba(28,26,43,0.3)'; g.beginPath(); g.ellipse(cx, y0, hw * 1.05, Math.max(0.12, h * 0.06), 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    g.save(); g.translate(cx, y0); g.scale(mood === 'slump' ? 1.08 : 1, sq); g.translate(0, bob);
    // Burlap brown so he parts from white Bobbin, the cream cats and the pale floor. The hurt flash is a 30 percent warm lighten of the
    // fill, never pure white (render only).
    var fillC = freed ? '#c9955f' : (o.turned ? '#8f6840' : '#a9794a');
    if (o.hurt) fillC = mixHex(fillC, '#ffecc8', 0.3);
    ink(g, lw * 1.5); g.fillStyle = fillC;
    g.beginPath();
    g.moveTo(-hw * 0.55, 0); g.lineTo(hw * 0.55, 0);
    g.bezierCurveTo(hw * 1.15, h * 0.05, hw * 1.0, h * 0.62, hw * 0.2, h * 0.78);
    g.lineTo(hw * 0.27, h * 0.95); g.quadraticCurveTo(0, h * 1.03, -hw * 0.27, h * 0.95); g.lineTo(-hw * 0.2, h * 0.78);
    g.bezierCurveTo(-hw * 1.0, h * 0.62, -hw * 1.15, h * 0.05, -hw * 0.55, 0);
    g.closePath(); g.fill(); g.stroke();
    // The tie at the neck.
    g.fillStyle = '#5a3b22'; g.beginPath(); g.rect(-hw * 0.24, h * 0.76, hw * 0.48, h * 0.06); g.fill(); g.stroke();
    // Face: a lighter cloth oval so the eyes and mouth read on the brown.
    ink(g, lw * 0.5); g.fillStyle = freed ? '#f0dcb0' : '#d9c08f';
    g.beginPath(); g.ellipse(0, h * 0.47, hw * 0.62, h * 0.19, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // Cloth patch: a darker stitched square, so he reads as a sack and not a blob (dashed stitches round its edge).
    ink(g, lw * 0.8); g.fillStyle = freed ? '#9a6a3c' : '#6e4a2a';
    var px0 = hw * 0.28, py0 = h * 0.12, pw = hw * 0.34, ph = h * 0.22;
    g.beginPath(); g.rect(px0, py0, pw, ph); g.fill(); g.stroke();
    g.save(); g.strokeStyle = '#e6d3a8'; g.lineWidth = lw * 0.45; g.setLineDash([lw * 1.6, lw * 1.4]);
    g.beginPath(); g.rect(px0 + pw * 0.1, py0 + ph * 0.12, pw * 0.8, ph * 0.76); g.stroke(); g.restore();
    // Face.
    var ey = h * 0.55, ex = hw * 0.34;
    g.fillStyle = '#1c1a2b'; ink(g, lw * 0.7);
    if (mood === 'slump') { g.beginPath(); g.moveTo(-ex - 0.3, ey); g.lineTo(-ex + 0.3, ey); g.moveTo(ex - 0.3, ey); g.lineTo(ex + 0.3, ey); g.stroke(); }
    else if (mood === 'dazed') {
      for (var sd = -1; sd <= 1; sd += 2) {
        g.beginPath(); for (var a = 0; a < 18; a++) { var ra = 0.04 + a * 0.012, an = a * 0.7 + t * 6; g.lineTo(sd * ex + Math.cos(an) * ra, ey + Math.sin(an) * ra); }
        g.stroke();
      }
    } else if (freed) {
      g.beginPath(); g.arc(-ex, ey - 0.12, 0.28, Math.PI * 0.1, Math.PI * 0.9); g.moveTo(ex + 0.28 * Math.cos(Math.PI * 0.1), ey - 0.12 + 0.28 * Math.sin(Math.PI * 0.1)); g.arc(ex, ey - 0.12, 0.28, Math.PI * 0.1, Math.PI * 0.9); g.stroke();   // happy shut eyes (arches)
    } else { g.beginPath(); g.arc(-ex, ey, 0.1, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(ex, ey, 0.1, 0, Math.PI * 2); g.fill(); }
    var my = h * 0.38;
    if (freed) {
      g.fillStyle = 'rgba(232,140,120,0.7)'; g.beginPath(); g.arc(-ex - 0.35, my + 0.28, 0.2, 0, Math.PI * 2); g.arc(ex + 0.35, my + 0.28, 0.2, 0, Math.PI * 2); g.fill();
      var sn = o.sneeze || 0;
      if (sn > 0.1) { g.fillStyle = '#7a2e2e'; ink(g, lw * 0.7); g.beginPath(); g.ellipse(0, my, 0.34, 0.2 + 0.2 * sn, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
      else { g.beginPath(); g.arc(0, my + 0.38, 0.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }   // a smile (y is up: the arc runs under its centre)
    } else if (mood === 'dazed') { g.beginPath(); g.ellipse(0, my, 0.2, 0.14, 0, 0, Math.PI * 2); g.stroke(); }
    else if (mood === 'slump') { g.beginPath(); g.moveTo(-0.3, my); g.lineTo(0.3, my - 0.04); g.stroke(); }
    else { g.beginPath(); g.moveTo(-0.45, my + 0.02); g.lineTo(0.45, my - 0.04); g.stroke(); }
    if (o.turned && !freed) {   // the rip: one curved inked line with a lighter inner seam
      g.beginPath(); g.moveTo(-hw * 0.85, h * 0.3); g.bezierCurveTo(-hw * 0.35, h * 0.42, -hw * 0.95, h * 0.56, -hw * 0.5, h * 0.7);
      ink(g, lw * 1.1); g.stroke(); g.strokeStyle = '#d9c08f'; g.lineWidth = lw * 0.35; g.stroke();
    }
    // The web: cream strands over the body while he is held. Freed, the strands hang off him and drift down (o.t).
    if (!freed) {
      // Slightly darker cream strands over a dark edge line (an inked strand, so it is not read as a scratch on the screen).
      g.beginPath();
      g.moveTo(-hw * 0.9, h * 0.1); g.lineTo(hw * 0.2, h * 0.9);
      g.moveTo(hw * 0.9, h * 0.1); g.lineTo(-hw * 0.2, h * 0.9);
      g.moveTo(-hw * 1.0, h * 0.45); g.lineTo(hw * 1.0, h * 0.4);
      g.moveTo(-hw * 0.8, h * 0.72); g.lineTo(hw * 0.8, h * 0.68);
      g.strokeStyle = '#3a2c20'; g.lineWidth = lw * 1.5; g.stroke();
      g.strokeStyle = '#e6dcc6'; g.lineWidth = lw * 0.7; g.stroke();
    } else {
      g.strokeStyle = '#e6dcc6'; g.lineWidth = lw * 0.9;
      for (var wi = 0; wi < 5; wi++) {
        var wf = (t * 0.7 + wi * 0.31) % 1, wx = (wi - 2) * hw * 0.55, wy = h * (0.9 - wf * 0.95);
        g.save(); g.translate(wx, wy); g.rotate((wi % 2 ? 1 : -1) * (0.5 + wf * 2)); g.globalAlpha = 1 - wf * 0.7;
        g.beginPath(); g.moveTo(-0.3, 0); g.lineTo(0.3, 0); g.moveTo(0, -0.18); g.lineTo(0, 0.18); g.stroke(); g.restore();
      }
    }
    g.restore();
  }
  defineKind('sack', {
    make: function (e) {
      e.hp = SK.hp; e.maxHp = SK.hp; e.state = 'slump'; e.t = 0; e.cloudT = 1.4; e.burpT = 3.0; e.turned = false; e.staggered = false;
      e.pepperMult = SK.weakMult * PP.bossMult;   // the weak gun (1.25x) on the boss-scaled Mill (combat.pepper.bossMult): 25 dps point-blank against 20 for the flick
      e.gunMult = { flick: SK.flickMult };   // the flick is 28 a second raw: 20 effective on a boss (design v3 rule 9), so a flick-only kill is past the 34 s mid-boss floor
      e.n = 0;
    },
    step: function (e, E) {
      if (e.dead) return;
      var P = E.player();
      if (e.state === 'slump') {
        // The wake closes the frame: inside [wakeX, wakeX + bandKL] (a test that starts further in never wakes him). Walls first, then the lock.
        if (P.x >= SKA.wakeX && P.x <= SKA.wakeX + SKA.bandKL) {
          e.state = 'fight'; E.sfx('boss-telegraph'); E.setFlag('bossOn', true);
          E.reveal('arenaL'); E.reveal('arenaR'); E.setFlag('camLockX', SKA.lockX);
          E.event('sack', { action: 'wake' });
        }
        return;
      }
      if (!e.turned && e.hp <= e.maxHp * SK.turnFrac) { e.turned = true; E.sfx('boss-telegraph'); E.setFlag('bossTurn', true); E.freeze('bossPhase'); }
      if (E.stalled(e)) return;
      var f = e.turned ? 0.6 : 1;
      e.cloudT -= DT; e.burpT -= DT;
      if (e.cloudT <= 0) {
        e.cloudT = SK.cloudEveryS * f; e.n++;
        var fl = E.byId('flour' + (e.n % 3));
        // Clouds hang about the pair but never outside the arena (it is 12 KL wide; the walls stand at its ends).
        var fx = Math.min(SKA.rightX0 - 0.8, Math.max(SKA.lockX + 1.2, P.x + (e.n % 2 ? 1.6 : -1.6)));
        if (fl) { fl.hidden = false; fl.age = 0; fl.x = fx; fl.restY = SK.cloudHangKL; fl.y = 3.8; setBox(fl, fl.w, fl.h); E.sfx('flour-drop'); }
      }
      if (e.burpT <= 0) {
        e.burpT = (e.turned ? SK.burpEveryTurnS : SK.burpEveryS);
        var b = E.byId('burp' + (e.n % 4));
        if (b && (b.state === 'wait' || b.dead)) { b.hidden = false; b.state = 'hop'; b.dead = false; b.hp = b.maxHp; b.x = e.x0 - 1; b.y = 0; b.t = 0; setBox(b, b.w, b.h); E.sfx('dust-bunny-wheeze'); }
      }
    },
    // The first Pepper Mill hit of the fight staggers him (staggerS), once, like the Ladle pinned by the Crossbow: he stops dropping clouds and burps.
    onDamage: function (e, E, n, why) {
      if (!e.staggered && why === 'pepper' && e.state === 'fight') {
        e.staggered = true; e.stallUntil = Math.max(e.stallUntil || 0, E.frame() + Math.round(SK.staggerS * FPS));
        E.event('sack-stagger', { hp: e.hp });
      }
    },
    onKill: function (e, E) {
      E.setFlag('bossDown', true);
      var gate = E.byId('gate'); if (gate) gate.hidden = true;
      // The clouds and the burped bunnies go with him, so nothing hurts the pair during the cards.
      for (var i = 0; i < 3; i++) { var fl = E.byId('flour' + i); if (fl) fl.hidden = true; }
      for (var j = 0; j < 4; j++) { var bb = E.byId('burp' + j); if (bb) bb.hidden = true; }
      var du = E.byId('dune'); if (du) { du.on = false; du.rise = 0; du.sink = 0; }   // the sim stops on the cards, so the dune is taken down here, not by its own step
      E.event('sack-freed', {});
      E.card({ kind: 'freed', who: 'char.sack', pic: 'sack' });   // Freed! (a picture of him), then the sneeze, then the clear card
      E.queueCard('sneeze');
    },
    touch: function (e, E) { /* he is a body in the arena, not a hazard to touch */ },
    draw: function (g, e, E) {
      var cx = (e.x0 + e.x1) / 2, w = e.x1 - e.x0, h = e.y1 - e.y0, t = E.t();
      if (e.dead) {
        // Freed, smiling, the web gone; during the sneeze he lets a flour blast go to the left (pale cream puffs, inked, never grey).
        var u = E.sneezeU();
        paintSack(g, cx, e.y0, w, h, { mood: 'freed', t: t, sneeze: u, lw: 0.07 });
        if (u > 0) {
          ink(g, 0.06); g.strokeStyle = '#4a3a2a'; g.fillStyle = '#d9c08f';
          for (var k = 0; k < 6; k++) {
            var pu = Math.min(1, u * 1.4 - k * 0.05); if (pu <= 0) continue;
            var px = cx - 0.6 - pu * (3 + k * 1.1), py = e.y0 + h * 0.4 + Math.sin(k * 1.7) * 0.5 * pu, pr = 0.3 + pu * (0.5 + 0.12 * k);
            g.save(); g.globalAlpha = 1 - 0.6 * pu; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
          }
        }
        return;
      }
      var mood = e.state === 'slump' ? 'slump' : (E.stalled(e) ? 'dazed' : 'fight');
      paintSack(g, cx, e.y0, w, h, { mood: mood, turned: e.turned, hurt: flash(e, E), t: t, lw: E.hazardInk() });
      if (mood === 'dazed') {   // little stars wheel over his head
        g.fillStyle = '#ffd27a'; ink(g, 0.04);
        for (var q = 0; q < 3; q++) { var an = t * 4 + q * 2.1; g.beginPath(); g.arc(cx + Math.cos(an) * 0.9, e.y1 + 0.15 + Math.sin(an) * 0.2, 0.12, 0, Math.PI * 2); g.fill(); g.stroke(); }
      }
    },
    // The Freed! card's picture: the same sack in px, y flipped (the card's canvas is y down), centred on (cx, cy), size px wide.
    drawFreed: function (g, cx, cy, size, f, E) {
      var sc = size / 4.6;
      g.save(); g.translate(cx, cy + size * 0.38); g.scale(sc, -sc);
      paintSack(g, 0, 0, 4.5, 3.4, { mood: 'freed', t: f / 60, lw: 0.1, noShadow: true });
      g.restore();
    }
  });

  // Far layer (design v3 L1: "Old Sack slumps in the background at 1:40"). A painted silhouette, draw only (no hit, no collision, no ahead):
  // it fades in once the pair reaches SK.slump.fromX (the recorded route is there by 100 s), sits slumped on shelves at fixed world spots with
  // parallax, and fades out before the arena where the real Old Sack takes his place. Muted tan, no outline, never grey (grey is the Hush). Placed first in the
  // entity list so everything else draws over it. Its fade is written to BB.state().expose.sackSlump from the step (the sim never reads it).
  var SLP = SK.slump, BD = L1.backdrop;
  defineKind('sackFar', {
    step: function (e, E) {
      var P = E.player(), u = P.x - SLP.fromX, a = 0;
      if (u > 0) {
        a = Math.min(1, u / SLP.fadeInKL);
        if (P.x > SLP.fadeOutFromX) a *= Math.max(0, 1 - (P.x - SLP.fadeOutFromX) / (SLP.fadeOutToX - SLP.fadeOutFromX));
      }
      e.a = a * SLP.alpha; e.u = Math.max(0, u);
      E.expose('sackSlump', { alpha: Math.round(e.a * 1000) / 1000, fromX: SLP.fromX });
    },
    draw: function (g, e, E, view) {
      if (!(e.a > 0.001)) return;
      var wKL = view.w / view.sc, c = view.camX + wKL / 2;
      g.save(); g.globalAlpha = Math.min(1, e.a / SLP.alpha);
      for (var i = 0; i < SLP.spotsKL.length; i++) {
        var x = c + (SLP.spotsKL[i] - c) * BD.parallax;
        if (Math.abs(x - c) > wKL * 1.3) continue;
        paintFarSack(g, x, SLP.shelfKL, SLP.widthKL, SLP.heightKL);
        if (Math.abs(x - c) < wKL / 2) E.noteDraw('farSack:' + (x - view.camX).toFixed(2));
      }
      g.restore();
    }
  });
  // The far Old Sack on his shelf: flat muted fills only (no ink: he is never touched). Tied neck, patch, ears, closed eyes.
  function paintFarSack(g, x, y, w, h) {
    var hw = w / 2;
    shelf(g, x, y, w + 1.2);
    g.fillStyle = '#b07e58';
    g.beginPath(); g.moveTo(x - hw * 0.85, y);
    g.bezierCurveTo(x - hw * 1.12, y + h * 0.3, x - hw * 0.8, y + h * 0.66, x - hw * 0.28, y + h * 0.74);
    g.lineTo(x + hw * 0.34, y + h * 0.74);
    g.bezierCurveTo(x + hw * 0.9, y + h * 0.62, x + hw * 1.15, y + h * 0.25, x + hw * 0.88, y);
    g.fill();
    // the frilled top above the tie, flopped to one side, with two corner ears
    g.beginPath(); g.moveTo(x - hw * 0.22, y + h * 0.76);
    g.lineTo(x - hw * 0.62, y + h * 1.02); g.quadraticCurveTo(x - hw * 0.2, y + h * 0.9, x, y + h * 0.92);
    g.quadraticCurveTo(x + hw * 0.28, y + h * 0.9, x + hw * 0.7, y + h * 0.96); g.lineTo(x + hw * 0.28, y + h * 0.76); g.fill();
    g.fillStyle = '#945f45';   // the shaded side
    g.beginPath(); g.moveTo(x + hw * 0.34, y + h * 0.74);
    g.bezierCurveTo(x + hw * 0.9, y + h * 0.62, x + hw * 1.15, y + h * 0.25, x + hw * 0.88, y);
    g.lineTo(x + hw * 0.45, y); g.quadraticCurveTo(x + hw * 0.85, y + h * 0.35, x + hw * 0.34, y + h * 0.74); g.fill();
    g.fillStyle = '#6a3c30';   // the tie, with its two tails
    g.beginPath(); g.ellipse(x + hw * 0.03, y + h * 0.75, hw * 0.36, h * 0.05, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(x + hw * 0.25, y + h * 0.75); g.lineTo(x + hw * 0.62, y + h * 0.58); g.lineTo(x + hw * 0.48, y + h * 0.56); g.fill();
    g.fillStyle = '#8c5560';   // the patch, with pale stitch dots
    g.save(); g.translate(x + hw * 0.38, y + h * 0.24); g.rotate(0.2); g.fillRect(-hw * 0.2, -h * 0.11, hw * 0.4, h * 0.22);
    g.fillStyle = '#d3a37e';
    for (var k = -1; k <= 1; k += 2) for (var m = -1; m <= 1; m++) { g.beginPath(); g.arc(k * hw * 0.15, m * h * 0.075, 0.035, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = '#4f2c24';   // two closed eyes (crescents) and a sagging mouth
    for (var n = -1; n <= 1; n += 2) {
      var ex = x - hw * 0.14 + n * hw * 0.27, ey = y + h * 0.52, r = hw * 0.17;
      g.beginPath(); g.moveTo(ex - r, ey); g.quadraticCurveTo(ex, ey - h * 0.14, ex + r, ey); g.quadraticCurveTo(ex, ey - h * 0.07, ex - r, ey); g.fill();
    }
    g.beginPath(); g.ellipse(x - hw * 0.14, y + h * 0.33, hw * 0.12, h * 0.025, 0, 0, Math.PI * 2); g.fill();
  }

  // ---------- the midground: one painted place per stretch (level1.backdrop.sections), line-free warm silhouettes, drawn only ----------
  var SHELF = '#6a3d42';
  function shelf(g, x, y, w) {   // the far Sack's flat plank with its top at y, on two brackets
    g.fillStyle = SHELF; g.fillRect(x - w / 2, y - 0.18, w, 0.18);
    for (var k = -1; k <= 1; k += 2) { var bx = x + k * w * 0.36; g.beginPath(); g.moveTo(bx - 0.12, y - 0.18); g.lineTo(bx + 0.12, y - 0.18); g.lineTo(bx - k * 0.12, y - 0.62); g.fill(); }
  }
  function oval(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
  function wisp(g, x, y, len, hw, phase) {   // an S-shaped sliver, pointed at both ends
    var N = 10, k, v, side;
    g.beginPath();
    for (k = 0; k <= 2 * N; k++) {
      side = k <= N ? -1 : 1; v = (k <= N ? k : 2 * N - k) / N;
      g.lineTo(x + Math.sin(v * 5 + phase) * 0.16 + side * hw * Math.sin(Math.PI * v), y + v * len);
    }
    g.fill();
  }

  // The props' one finish (no ink: never touched): a soft gradient from upper left to lower right, a thin moon rim down the left edge
  // and a cast shadow on the wall. A stamp is painted twice, first all its shadows, then all its bodies, and then baked.
  var WOOD = ['#8f5658', '#6a3d42', '#4d2c3c'], ROSE = ['#ad7268', '#8f5658', '#6a3d42'], PALE = ['#ad7268', '#ad7268', '#8f5658'];
  var TEAL = ['#3f6f73', '#3f6f73', '#2a5a62'], BUTTER = ['#c99a5a', '#c99a5a', '#8f5658'];
  var CAST = 'rgba(40,16,44,0.35)', MOON_RIM = '#9a8fd0', casting = false;
  function solid(g, tone, x0, y0, x1, y1, path) {
    if (casting) { g.save(); g.translate(0.14, -0.1); g.fillStyle = CAST; path(g); g.fill(); g.restore(); return; }
    g.save(); path(g); g.clip();
    g.fillStyle = MOON_RIM; g.fill();
    g.translate(0.05, 0);
    var gr = g.createLinearGradient(x0, y1, x1, y0);
    gr.addColorStop(0, tone[0]); gr.addColorStop(0.45, tone[1]); gr.addColorStop(1, tone[2]);
    g.fillStyle = gr; path(g); g.fill();
    g.restore();
  }
  function box(g, tone, x, y, w, h, r) {   // a rounded block standing on y, centred on x
    r = r === undefined ? Math.min(w, h) * 0.22 : r;
    solid(g, tone, x - w / 2, y, x + w / 2, y + h, function (c) {
      c.beginPath(); c.moveTo(x - w / 2 + r, y);
      c.arcTo(x + w / 2, y, x + w / 2, y + h, r); c.arcTo(x + w / 2, y + h, x - w / 2, y + h, r);
      c.arcTo(x - w / 2, y + h, x - w / 2, y, r); c.arcTo(x - w / 2, y, x + w / 2, y, r); c.closePath();
    });
  }
  function disc(g, tone, x, y, rx, ry, rot) {
    solid(g, tone, x - rx, y - ry, x + rx, y + ry, function (c) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); });
  }
  function shape(g, tone, x0, y0, x1, y1, pts) {   // a closed outline: [x, y] to start, then [x, y] lines and [cx, cy, x, y] curves
    solid(g, tone, x0, y0, x1, y1, function (c) {
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        var q = pts[i];
        if (q.length === 2) c.lineTo(q[0], q[1]); else c.quadraticCurveTo(q[0], q[1], q[2], q[3]);
      }
      c.closePath();
    });
  }
  function dab(g, x, y, rx, ry, c) { if (!casting) oval(g, x, y, rx, ry, c); }   // a flat detail: no shadow, no rim
  function bar(g, x, y, w, h, c) { if (!casting) { g.fillStyle = c; g.fillRect(x - w / 2, y, w, h); } }
  function loop(g, x, y, r, a0, a1, lw, c) {   // a handle
    g.save();
    if (casting) g.translate(0.14, -0.1);
    g.strokeStyle = casting ? CAST : c; g.lineWidth = lw; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); g.restore();
  }
  function seat(g, w) { dab(g, 0.04, 0.03, w * 0.56, 0.07, CAST); }   // the contact shade where a prop meets its shelf

  // The stamps: each baked once per screen size. STAMPS[id].box is in KL around the stamp's origin (a standing prop's base, a hung
  // one's hook), room for its shadow included.
  var STAMPS = {};
  function stamp(id, x0, y0, x1, y1, draw) {
    STAMPS[id] = { key: 'prop:' + id, box: { x0: x0 - 0.05, y0: y0 - 0.15, w: x1 - x0 + 0.24, h: y1 - y0 + 0.2 },
      paint: function (cg) { casting = true; draw(cg); casting = false; draw(cg); } };
  }
  function plank(g, w) {   // a shelf, its top at 0, on two brackets
    for (var k = -1; k <= 1; k += 2) { var bx = k * w * 0.36; shape(g, WOOD, bx - 0.14, -0.6, bx + 0.14, -0.14, [[bx - 0.13, -0.16], [bx + 0.13, -0.16], [bx + 0.05, -0.3, bx - 0.04, -0.6], [bx - 0.13, -0.56]]); }
    box(g, WOOD, 0, -0.18, w, 0.18, 0.04);
  }
  stamp('shelf', -2.1, -0.62, 2.1, 0, function (g) { plank(g, 4.2); });
  stamp('shelfShort', -1.1, -0.62, 1.1, 0, function (g) { plank(g, 2.2); });
  stamp('rackBar', -2.05, 0, 2.05, 0.34, function (g) {   // the plate rack's front bar on its end pegs
    for (var k = -1; k <= 1; k += 2) box(g, WOOD, k * 1.98, 0, 0.12, 0.34, 0.04);
    box(g, WOOD, 0, 0.2, 4.1, 0.11, 0.04);
  });
  function plate(g, x, y, rx, ry, rot) {
    disc(g, ROSE, x, y, rx, ry, rot);
    if (!casting) { g.save(); g.translate(x, y); g.rotate(rot); oval(g, 0, 0, rx * 0.72, ry * 0.72, '#ad7268'); oval(g, 0.03, -0.03, rx * 0.4, ry * 0.4, '#8f5658'); g.restore(); }
  }
  stamp('plate', -0.5, 0, 0.5, 1.0, function (g) { seat(g, 0.5); plate(g, 0, 0.5, 0.48, 0.5, 0); });
  stamp('plateTilt', -0.55, 0, 0.55, 1.0, function (g) { seat(g, 0.7); plate(g, 0, 0.45, 0.32, 0.5, -0.6); });
  function cup(g, tone) {
    loop(g, 0.32, 0.32, 0.17, -1.6, 1.6, 0.09, tone[1]);
    shape(g, tone, -0.34, 0, 0.34, 0.58, [[-0.34, 0.58], [0.34, 0.58], [0.34, 0.08, 0.16, 0], [-0.16, 0], [-0.34, 0.08, -0.34, 0.58]]);
    bar(g, 0.02, 0.4, 0.66, 0.07, '#c99a5a');
  }
  stamp('cup', -0.36, 0, 0.56, 0.6, function (g) { cup(g, ROSE); });
  stamp('cupTeal', -0.36, 0, 0.56, 0.6, function (g) { cup(g, TEAL); });
  stamp('saucerCup', -0.55, 0, 0.56, 0.72, function (g) {
    seat(g, 0.9); shape(g, PALE, -0.52, 0, 0.52, 0.14, [[-0.52, 0.14], [0.52, 0.14], [0.3, 0], [-0.3, 0]]);
    g.save(); g.translate(0, 0.12); cup(g, PALE); g.restore();
    dab(g, 0.01, 0.7, 0.3, 0.035, '#4d2c3c');
  });
  stamp('jug', -0.52, 0, 0.6, 1.14, function (g) {
    seat(g, 0.8); loop(g, 0.26, 0.6, 0.27, -1.4, 1.4, 0.11, '#3f6f73');
    shape(g, TEAL, -0.5, 0, 0.36, 1.12, [[-0.22, 0], [-0.46, 0.2, -0.38, 0.55], [-0.2, 0.75, -0.24, 0.96], [-0.5, 1.12], [0.26, 1.1], [0.18, 0.82, 0.34, 0.55], [0.44, 0.15, 0.22, 0]]);
    bar(g, -0.01, 0.34, 0.74, 0.09, '#ad7268');
  });
  function jar(g, w, h, label) {
    seat(g, w); box(g, ROSE, 0, 0, w, h);
    box(g, WOOD, 0, h - 0.02, w * 0.7, 0.16, 0.05);
    if (!casting) { g.fillStyle = label; g.fillRect(-w * 0.3, h * 0.22, w * 0.6, h * 0.38); oval(g, 0, h * 0.41, w * 0.13, h * 0.08, '#6a3d42'); }
  }
  stamp('jar', -0.4, 0, 0.4, 1.1, function (g) { jar(g, 0.78, 0.96, '#ad7268'); });
  stamp('jarSmall', -0.34, 0, 0.34, 0.82, function (g) { jar(g, 0.66, 0.66, '#ad7268'); });
  stamp('jarButter', -0.4, 0, 0.4, 1.1, function (g) { jar(g, 0.78, 0.96, '#c99a5a'); });
  function tin(g, tone, w, h) {
    seat(g, w); box(g, tone, 0, 0, w, h, 0.08); box(g, PALE, 0, h - 0.04, w * 1.07, 0.18, 0.05);
    disc(g, PALE, 0, h + 0.18, 0.09, 0.07);
    bar(g, 0.02, h * 0.24, w - 0.05, h * 0.44, '#4d2c3c'); dab(g, 0, h * 0.46, w * 0.22, h * 0.15, '#ad7268');
  }
  stamp('tin', -0.62, 0, 0.62, 1.0, function (g) { tin(g, TEAL, 1.14, 0.72); });
  stamp('tinTall', -0.48, 0, 0.48, 1.45, function (g) { tin(g, ROSE, 0.86, 1.16); });
  stamp('caddy', -0.62, 0, 0.62, 1.52, function (g) {
    seat(g, 1.15); box(g, TEAL, 0, 0, 1.1, 1.14, 0.12); box(g, TEAL, 0, 1.1, 1.2, 0.2, 0.08); disc(g, BUTTER, 0, 1.4, 0.13, 0.11);
    bar(g, 0, 0.14, 1.0, 0.06, '#c99a5a'); bar(g, 0, 0.9, 1.0, 0.06, '#c99a5a');
    dab(g, 0, 0.53, 0.28, 0.28, '#ad7268'); dab(g, -0.07, 0.55, 0.07, 0.15, '#4d2c3c'); dab(g, 0.09, 0.5, 0.07, 0.13, '#4d2c3c');
  });
  stamp('teapot', -0.8, 0, 0.8, 1.2, function (g) {
    seat(g, 1.1); loop(g, 0.45, 0.52, 0.27, -1.5, 1.5, 0.12, '#8f5658');
    shape(g, ROSE, -0.8, 0.2, -0.3, 0.9, [[-0.4, 0.22], [-0.62, 0.4, -0.8, 0.88], [-0.64, 0.9], [-0.55, 0.6, -0.34, 0.6]]);
    disc(g, ROSE, 0, 0.47, 0.54, 0.47); box(g, WOOD, 0, 0.86, 0.6, 0.14, 0.05); disc(g, BUTTER, 0, 1.08, 0.11, 0.1);
    bar(g, 0, 0.44, 0.98, 0.09, '#c99a5a');
  });
  stamp('sack', -0.68, 0, 0.68, 1.34, function (g) {
    seat(g, 1.15);
    shape(g, PALE, -0.66, 0, 0.66, 1.32, [[-0.54, 0], [-0.74, 0.62, -0.38, 0.92], [-0.16, 1.02], [-0.34, 1.3], [0, 1.2, 0.34, 1.32], [0.16, 1.02], [0.38, 0.92], [0.74, 0.62, 0.54, 0]]);
    bar(g, 0, 0.98, 0.42, 0.1, '#4d2c3c'); dab(g, 0, 0.46, 0.27, 0.27, '#8f5658');
    for (var k = 0; k < 3; k++) { dab(g, -0.07, 0.36 + k * 0.1, 0.055, 0.038, '#c99a5a'); dab(g, 0.07, 0.4 + k * 0.1, 0.055, 0.038, '#c99a5a'); }
  });
  stamp('scoop', -0.62, 0, 0.62, 0.62, function (g) {
    seat(g, 0.9); shape(g, WOOD, 0.1, 0.22, 0.62, 0.62, [[0.1, 0.24], [0.52, 0.6], [0.62, 0.5], [0.22, 0.14]]);
    shape(g, TEAL, -0.55, 0, 0.26, 0.46, [[-0.56, 0.46], [0.26, 0.4], [0.26, 0.02, 0, 0], [-0.3, 0], [-0.54, 0.06, -0.56, 0.46]]);
    dab(g, -0.15, 0.43, 0.38, 0.07, '#ad7268');
  });
  stamp('breadbin', -0.8, 0, 0.8, 1.02, function (g) {
    seat(g, 1.5);
    shape(g, ROSE, -0.76, 0, 0.76, 0.96, [[-0.76, 0], [-0.76, 0.5], [-0.72, 0.96, 0, 0.96], [0.72, 0.96, 0.76, 0.5], [0.76, 0]]);
    box(g, WOOD, 0, 0, 1.56, 0.14, 0.04); bar(g, 0.02, 0.56, 1.4, 0.06, '#6a3d42'); dab(g, 0, 0.42, 0.14, 0.07, '#c99a5a');
  });
  stamp('hookRail', -0.8, -0.2, 0.8, 0.12, function (g) {
    box(g, WOOD, 0, -0.04, 1.6, 0.16, 0.02);
    for (var k = -1; k <= 1; k++) loop(g, k * 0.52, -0.1, 0.07, Math.PI, 2 * Math.PI + 0.3, 0.05, '#c99a5a');
  });
  stamp('ladle', -0.3, -1.3, 0.3, 0.02, function (g) {
    loop(g, 0, -0.06, 0.07, 0, 2 * Math.PI, 0.05, '#ad7268');
    box(g, PALE, 0, -0.95, 0.12, 0.86, 0.06);
    shape(g, ROSE, -0.29, -1.26, 0.29, -0.88, [[-0.29, -0.9], [0.29, -0.9], [0.27, -1.28, 0, -1.28], [-0.27, -1.28, -0.29, -0.9]]);
  });
  stamp('sieve', -0.62, -1.42, 0.62, 0.02, function (g) {
    loop(g, 0, -0.22, 0.2, 0, 2 * Math.PI, 0.07, '#8f5658');
    disc(g, WOOD, 0, -0.9, 0.6, 0.52); dab(g, 0.02, -0.92, 0.46, 0.39, '#ad7268');
    for (var k = -3; k <= 3; k++) { bar(g, k * 0.12, -0.92 - 0.37 * Math.cos(k * 0.42), 0.025, 0.74 * Math.cos(k * 0.42), '#8f5658'); }
    for (var m = -2; m <= 2; m++) bar(g, 0.02, -0.92 + m * 0.13, 0.82 - Math.abs(m) * 0.1, 0.025, '#8f5658');
  });
  stamp('card', -0.62, 0, 0.62, 1.6, function (g) {   // a recipe card on a pin: shapes only, no lettering
    box(g, PALE, 0, 0, 1.2, 1.5, 0.06); disc(g, BUTTER, 0, 1.46, 0.09, 0.09);
    dab(g, -0.2, 1.05, 0.2, 0.18, '#8f5658'); bar(g, 0.24, 1.1, 0.4, 0.07, '#8f5658'); bar(g, 0.24, 0.93, 0.4, 0.07, '#8f5658');
    for (var k = 0; k < 4; k++) bar(g, k === 3 ? -0.14 : 0, 0.62 - k * 0.15, k === 3 ? 0.6 : 0.88, 0.06, '#8f5658');
  });
  stamp('spices', -0.8, 0, 0.8, 1.5, function (g) {
    var row, k;
    for (k = -1; k <= 1; k += 2) box(g, WOOD, k * 0.74, 0, 0.12, 1.48, 0.03);
    for (row = 0; row < 2; row++) {
      var y = 0.04 + row * 0.72;
      for (k = 0; k < 4; k++) { var x = -0.48 + k * 0.32, tone = [TEAL, ROSE, PALE, ROSE][(k + row * 2) % 4]; box(g, tone, x, y + 0.08, 0.27, 0.42, 0.07); box(g, WOOD, x, y + 0.49, 0.18, 0.09, 0.02); bar(g, x, y + 0.2, 0.19, 0.14, '#c99a5a'); }
      box(g, WOOD, 0, y, 1.6, 0.1, 0.02); box(g, WOOD, 0, y + 0.22, 1.5, 0.07, 0.02);
    }
  });
  // The landmarks, one of each in the level: the giant cookie jar, the brass kettle, the plate dresser's cornice and posts.
  stamp('cookieJar', -0.82, 0, 0.82, 1.7, function (g) {
    seat(g, 1.6); box(g, ROSE, 0, 0, 1.56, 1.34, 0.5); box(g, WOOD, 0, 1.28, 1.06, 0.2, 0.07); disc(g, BUTTER, 0, 1.6, 0.17, 0.12);
    dab(g, 0, 0.66, 0.52, 0.46, '#ad7268'); dab(g, 0.02, 0.66, 0.29, 0.29, '#c99a5a');
    dab(g, -0.1, 0.76, 0.06, 0.06, '#4d2c3c'); dab(g, 0.12, 0.68, 0.06, 0.06, '#4d2c3c'); dab(g, -0.04, 0.53, 0.06, 0.06, '#4d2c3c');
  });
  stamp('kettle', -0.95, 0, 0.9, 1.6, function (g) {
    seat(g, 1.35); loop(g, 0, 0.98, 0.5, 0.2, Math.PI - 0.2, 0.13, '#6a3d42');
    shape(g, BUTTER, -0.95, 0.3, -0.4, 1.06, [[-0.5, 0.3], [-0.74, 0.5, -0.94, 1.0], [-0.76, 1.06], [-0.66, 0.74, -0.42, 0.76]]);
    shape(g, BUTTER, -0.72, 0, 0.72, 1.08, [[-0.72, 0], [-0.74, 0.96, 0, 1.06], [0.74, 0.96, 0.72, 0]]);
    box(g, WOOD, 0, 0, 1.5, 0.14, 0.04); box(g, ROSE, 0, 0.98, 0.62, 0.16, 0.06); disc(g, WOOD, 0, 1.22, 0.11, 0.1);
    dab(g, -0.34, 0.66, 0.1, 0.2, '#ad7268');
  });
  stamp('cornice', -2.1, 0, 2.1, 0.28, function (g) { box(g, WOOD, 0, 0, 3.96, 0.16, 0.03); box(g, WOOD, 0, 0.12, 4.2, 0.16, 0.05); });
  stamp('post', -0.1, 0, 0.1, 1.55, function (g) { box(g, WOOD, 0, 0, 0.18, 1.52, 0.03); });

  // The arrangements: rows of [stamp, x from the tile's centre, y above the counter]. Every shelf top is 2.5 or more, above the jump;
  // nothing hangs below 1.6; all stay 0.4 inside the tile (5.36 KL). A 'steam' row is the wisps off a cup's rim.
  var ARR = {
    dresser: [
      [['shelf', 0, 2.5], ['plate', -1.53, 2.47], ['plate', -0.51, 2.47], ['plate', 0.51, 2.47], ['plate', 1.53, 2.47], ['rackBar', 0, 2.47]],
      [['hookRail', -0.8, 3.5], ['hookRail', 0.8, 3.5], ['ladle', -1.32, 3.4], ['cup', -0.52, 2.66], ['cupTeal', 0.52, 2.66], ['ladle', 1.32, 3.4]],
      [['shelf', 0, 2.5], ['plate', -1.5, 2.47], ['plate', -0.48, 2.47], ['plateTilt', 1.1, 2.47], ['rackBar', 0, 2.47]],
      [['shelf', 0, 2.5], ['jug', -1.15, 2.47], ['breadbin', 0.8, 2.47]]],
    cookies: [
      [['shelf', 0, 2.5], ['tin', -1.35, 2.47], ['tin', -1.35, 3.35], ['tinTall', -0.05, 2.47], ['tin', 1.3, 2.47]],
      [['shelf', 0, 2.5], ['jar', -1.5, 2.47], ['jarSmall', -0.6, 2.47], ['jar', 0.4, 2.47], ['jarSmall', 1.45, 2.47]],
      [['shelf', 0, 2.5], ['tinTall', -1.4, 2.47], ['jarButter', -0.25, 2.47], ['tin', 1.05, 2.47]],
      [['shelfShort', -0.95, 2.5], ['jar', -1.4, 2.47], ['jarSmall', -0.45, 2.47]]],
    tea: [
      [['card', 0.3, 2.6]],
      [['shelf', 0, 2.5], ['teapot', -0.8, 2.47], ['cupTeal', 0.55, 2.47], ['cup', 1.5, 2.47]],
      [['shelf', 0, 2.7], ['jarSmall', 1.2, 2.67], ['hookRail', 0, 2.3], ['cup', -0.52, 1.62], ['cupTeal', 0.52, 1.62]],
      [['shelf', 0, 2.5], ['caddy', -0.95, 2.47], ['saucerCup', 0.85, 2.47], ['steam', 0.85, 3.17]]],
    flour: [
      [['shelf', 0, 2.5], ['sack', -0.85, 2.47], ['sack', 0.65, 2.47]],
      [['shelf', 0, 2.5], ['sack', -1.4, 2.47], ['sack', 0, 2.47], ['sack', 1.4, 2.47]],
      [['shelf', 0, 2.5], ['sack', -1.2, 2.47], ['sack', 0.15, 2.47], ['scoop', 1.4, 2.47]],
      [['hookRail', 0, 3.55], ['sieve', 0, 3.47]]]
  };
  var LANDMARKS = {   // one to a stretch, on the plain tile nearest x
    dresser: { x: 120, rows: [['shelf', 0, 2.5], ['shelf', 0, 3.5], ['post', -1.99, 2.45], ['post', 1.99, 2.45], ['post', -1.99, 3.44], ['post', 1.99, 3.44],
      ['plate', -1.35, 2.47], ['plate', -0.32, 2.47], ['jug', 0.85, 2.47], ['plate', -0.8, 3.47], ['plate', 0.25, 3.47], ['plate', 1.3, 3.47], ['cornice', 0, 4.46], ['rackBar', 0, 3.47]] },
    cookies: { x: 265, rows: [['shelf', 0, 2.5], ['jarSmall', -1.45, 2.47], ['cookieJar', 0, 2.47], ['tin', 1.45, 2.47]] },
    tea: { x: 350, rows: [['shelf', 0, 2.5], ['kettle', -1.1, 2.47], ['caddy', 0.4, 2.47], ['saucerCup', 1.5, 2.47], ['steam', 1.5, 3.17]] },
    flour: { x: 505, rows: [['shelf', 0, 2.5], ['spices', -0.82, 2.47], ['spices', 0.82, 2.47], ['cornice', 0, 3.95]] }
  };
  // Steam off the caddy arrangement's cup: tapered pale aqua wisps, slow, from the rim at x, y. They grow and thin away by width, never
  // by a faint alpha, which would turn grey over the plum wall. Live, over the stamps.
  function teaSteam(g, E, x, y) {
    var t = E.t(), ST = BD.steam, i;
    g.save(); g.globalAlpha *= ST.alpha; g.fillStyle = '#a9dce3';
    for (i = 0; i < ST.wisps; i++) {
      var u = (t * 0.12 + i / ST.wisps) % 1;
      wisp(g, x + (i - (ST.wisps - 1) / 2) * 0.2, y + u * ST.riseKL, ST.lenKL * (0.6 + 0.4 * u), ST.halfWidthKL * Math.sin(Math.PI * u), u * 6 + i * 2);
    }
    g.restore();
  }
  function paintRows(g, E, rows, cx) {
    for (var k = 0; k < rows.length; k++) {
      var r = rows[k], s = STAMPS[r[0]];
      if (s) E.baked(s.key, cx + r[1], r[2], s.box, s.paint); else teaSteam(g, E, cx + r[1], r[2]);
    }
  }
  // ---------- one wall (design: dusty rose and teal, one moon from the upper left) ----------
  // The window picture tiles the wall, which scrolls at BD.parallax: every BD.windowEvery-th tile keeps the window (always mirrored, so
  // the moon is on the left), every second one under a roller blind; the rest is striped plum, and the tile right of a moon window has
  // its light on it. All stand on a teal splashback. The bays are screwed to the plain tiles, so they never cross a window.
  function mod(n, m) { return ((n % m) + m) % m; }
  // True when the far Sack's shelf overlaps the tile anchored at world x X (a tile wKL wide): wall there, and nothing else on it.
  // pad is the margin at the tile's edge that nothing uses (the props keep TILE_PAD_KL clear; a window keeps nothing).
  var TILE_PAD_KL = 0.4;
  function sackTile(X, wKL, pad) {
    var reach = (wKL / 2 - (pad || 0) + (SLP.widthKL + 1.2) / 2) / BD.parallax;
    return SLP.spotsKL.some(function (s) { return Math.abs(s - X) < reach; });
  }
  function windowTile(i, wKL, vw) {
    if (mod(i, BD.windowEvery) || sackTile((2 * i + 1) * wKL - vw / 2, wKL)) return null;
    return mod(i / BD.windowEvery, 2) ? 'blind' : 'window';
  }
  function wallKind(i, wKL, vw) { return windowTile(i, wKL, vw) || (windowTile(i - 1, wKL, vw) === 'window' ? 'panelLit' : 'panel'); }
  function paintWall(cg, kind, img, tw, th, k, floorY) {
    var W = tw + 1, top = floorY - 0.95 * k, i, row;
    if (kind.indexOf('panel') === 0) {
      var gr = cg.createLinearGradient(0, 0, 0, floorY);
      gr.addColorStop(0, '#4a2a4a'); gr.addColorStop(1, '#6c3f50');
      cg.fillStyle = gr; cg.fillRect(0, 0, W, top);
      cg.fillStyle = 'rgba(150,82,86,0.12)';
      for (i = 0; i < 8; i++) cg.fillRect(tw * (i + 0.3) / 8, 0, tw * 0.4 / 8, top);
      if (kind === 'panelLit') {   // one slanted patch of moonlight, soft-edged by three nested fills
        cg.fillStyle = 'rgba(150,160,230,0.034)';
        for (i = 0; i < 3; i++) {
          var d = i * 0.03 * tw;
          cg.beginPath(); cg.moveTo(tw * 0.04 + d, 0); cg.lineTo(tw * 0.4 - d, 0); cg.lineTo(tw * 0.82 - d, top); cg.lineTo(tw * 0.46 + d, top); cg.fill();
        }
      }
    } else {
      cg.save(); cg.translate(W, 0); cg.scale(-1, 1); cg.drawImage(img, 0, 0, W, th); cg.restore();
      var jw = Math.round(th * BD.jambW), lit = Math.max(1, Math.round(jw * 0.22)), r = Math.floor(tw) - jw;
      cg.fillStyle = '#5e3534'; cg.fillRect(0, 0, jw, th); cg.fillRect(r, 0, jw + 2, th);   // the wooden jambs the curtain ends on
      cg.fillStyle = '#8a5450'; cg.fillRect(jw - lit, 0, lit, th); cg.fillRect(r, 0, lit, th);
      if (kind === 'blind') {   // a roller blind over the moon
        var bh = th * 0.36;
        cg.fillStyle = 'rgba(28,26,43,0.25)'; cg.fillRect(jw, bh, r - jw, 0.1 * k);
        cg.fillStyle = '#8f5658'; cg.fillRect(jw, 0, r - jw, bh);
        cg.fillStyle = '#c99a5a'; cg.fillRect(jw, bh - 0.14 * k, r - jw, 0.14 * k);
      }
    }
    // The splashback, down to the bottom of the view: soft tiles (a whole number to a wall tile, so they join) under a top edge.
    cg.fillStyle = '#234e57'; cg.fillRect(0, top, W, th - top);
    cg.fillStyle = '#2a5a62';
    var cw = tw / 12, ch = 0.4 * k, gap = 0.03 * k;
    for (row = 0; top + 0.08 * k + row * ch < th; row++) {
      for (i = -1; i < 12; i++) cg.fillRect((i + (row & 1) * 0.5) * cw + gap, top + 0.08 * k + row * ch + gap, cw - 2 * gap, ch - 2 * gap);
    }
    cg.fillStyle = '#2f6068'; cg.fillRect(0, top, W, 0.08 * k);
    if (kind.indexOf('panel') !== 0) {   // the wooden sill, lit on top, with its shade on the tiles
      cg.fillStyle = 'rgba(28,26,43,0.25)'; cg.fillRect(0, top, W, 0.09 * k);
      cg.fillStyle = '#6a3d42'; cg.fillRect(0, top - 0.2 * k, W, 0.2 * k);
      cg.fillStyle = '#8f574a'; cg.fillRect(0, top - 0.2 * k, W, 0.06 * k);
    }
  }
  // Which arrangement each plain tile wears, by the world x the tile is anchored to (never by the camera, so nothing pops): in each
  // stretch the landmark takes the plain tile nearest its x and the others take the four arrangements in turn, so none returns within
  // three. Window tiles, the far Sack's tiles and the calm stretches stay bare. Worked out once per view width.
  var plan = null, planVw = 0;
  function dressPlan(wKL, vw) {
    if (vw === planVw) return plan;
    planVw = vw; plan = {};
    BD.sections.forEach(function (sec) {
      var free = [], i = Math.ceil((sec.x0 + vw / 2) / wKL / 2 - 0.5), X, LM = LANDMARKS[sec.id], best = null, n = 0;
      function calm(c) { return X >= c[0] && X <= c[1]; }
      for (; (X = (2 * i + 1) * wKL - vw / 2) < sec.x1; i++) {
        if (wallKind(i, wKL, vw).indexOf('panel') === 0 && !sackTile(X, wKL, TILE_PAD_KL) && !BD.calm.some(calm)) free.push({ i: i, X: X });
      }
      free.forEach(function (t) { if (!best || Math.abs(t.X - LM.x) < Math.abs(best.X - LM.x)) best = t; });
      free.forEach(function (t) { plan[t.i] = { sec: sec.id, rows: t === best ? LM.rows : ARR[sec.id][n++ % 4] }; });
    });
    return plan;
  }
  var midSeen = {};
  function paintWallTile(g, E, t) {
    var p = dressPlan(t.wKL, Math.round(2000 * ((2 * t.i + 1) * t.wKL - t.X)) / 1000)[t.i];   // the view width, from the anchor
    for (var k = 0; k < BD.sections.length; k++) { var sec = BD.sections[k]; if (t.X >= sec.x0 && t.X < sec.x1) midSeen[sec.id] = true; }   // the stretch in view, props or not
    if (!p) return;
    paintRows(g, E, p.rows, t.wKL / 2);
  }
  function noteMidground(E) {   // one tag per place in view, after the wall is drawn
    for (var id in midSeen) E.noteDraw('mid:' + id);
    midSeen = {};
  }

  // The refill sleeper (owner decision a): a small curled-up sleeper on the Old Sack's night-light. Draw only; the refill itself is the
  // engine's (the level's refillAt): a pair that has ever held the Pepper Mill gets it full, once per run, when this light is lit.
  defineKind('sleeper', {
    draw: function (g, e, E) {
      var t = E.t(), br = Math.sin(t * 2.2) * 0.03, cx = (e.x0 + e.x1) / 2;
      ink(g, 0.05); g.fillStyle = '#e9d8b8';
      g.beginPath(); g.ellipse(cx, 0.28 + br, 0.5, 0.28 + br, 0, 0, Math.PI * 2); g.fill(); g.stroke();   // curled body
      g.beginPath(); g.ellipse(cx - 0.42, 0.34, 0.2, 0.17, 0, 0, Math.PI * 2); g.fill(); g.stroke();      // head
      g.beginPath(); g.moveTo(cx - 0.5, 0.5); g.lineTo(cx - 0.46, 0.66); g.lineTo(cx - 0.36, 0.52); g.stroke();   // an ear
      g.beginPath(); g.moveTo(cx - 0.52, 0.36); g.lineTo(cx - 0.4, 0.36); g.stroke();                       // a shut eye
      g.beginPath(); g.moveTo(cx + 0.45, 0.2); g.quadraticCurveTo(cx + 0.9, 0.1, cx + 0.7, 0.45); g.stroke(); // tail round the body
      g.fillStyle = '#1c1a2b'; g.font = 'bold 0.28px sans-serif';
      g.save(); g.translate(cx - 0.1, 0.95 + br * 4); g.scale(1, -1); g.fillText('z', 0, 0); g.restore();
    }
  });

  // Lock-rooms (design v3 L1 "two lock-rooms"; counts and timings are PLAYTEST, L1.lockRoom). When the pair walks in (x0 + enterKL, inside
  // the enter band) two inked walls rise at the room's ends, the camera is held inside the room (flags camLockX and camLockX1) and three waves
  // come in from off-screen at the sides, the third mixed. A wave starts when the one before has nextWaveLeft or fewer alive, or nextWaveS
  // after it began, whichever is first. When every member is dead the walls drop and the camera is free. All state lives on this entity,
  // its two walls and its pooled members (every spawn is pre-allocated off-world), so a night-light snapshot restores the room whole:
  // dying in a room restarts it from the night-light before it with the enemies back and the walls down.
  // Draw only: when each wall rose, so it drops in once (the box is solid from the first step). Watched from the backdrop hook, which
  // runs every frame, so a wall scrolled back into view does not drop again.
  var wallSeen = {};
  function watchWalls(E) {
    var ents = E.ents(), f = E.frame();
    for (var i = 0; i < ents.length; i++) {
      var e = ents[i];
      if (e.k !== 'roomWall') continue;
      var s = wallSeen[e.id] || (wallSeen[e.id] = { hidden: !!e.hidden, from: -1e9 });
      if (s.hidden && !e.hidden) s.from = f;
      if (f < s.from) s.from = -1e9;
      s.hidden = !!e.hidden;
    }
  }
  defineKind('roomWall', {
    solid: true, ahead: 'wall',
    draw: function (g, e, E) {
      var w = e.x1 - e.x0, f = E.frame(), s = wallSeen[e.id] || { from: -1e9 };
      var u = Math.min(1, (f - s.from) / Math.max(1, ART_D.wallDropS * FPS)), lift = E.option('reduceShake') ? 0 : ART_D.wallDropKL * (1 - u * u);
      g.save(); g.translate(0, lift);
      // A stack of matchboxes on an inked wooden back, so no gap between them looks open.
      ink(g, 0.09); g.fillStyle = '#a0623a'; g.beginPath(); g.rect(e.x0, e.y0, w, e.y1 - e.y0); g.fill(); g.stroke();
      var bh = w * 222 / 150;
      g.beginPath(); g.rect(e.x0, e.y0, w, e.y1 - e.y0); g.clip();
      for (var y = e.y0; y < e.y1; y += bh * 0.94) {
        E.spriteBox('matchbox', e.x0, y, w, bh);
        ink(g, 0.07); g.beginPath(); g.moveTo(e.x0, y); g.lineTo(e.x1, y); g.stroke();
      }
      g.restore();
      E.noteDraw('wall:matches');
      if (lift > 0) E.noteDraw('wall:drop');
    }
  });
  function roomAlive(e, E, w) {
    var n = 0, ids = e.waves[w];
    for (var i = 0; i < ids.length; i++) { var m = E.byId(ids[i]); if (m && !m.dead) n++; }
    return n;
  }
  function roomSend(e, E, w) {
    var P = E.player(), ids = e.waves[w], lo = e.x0 + 1.2, hi = e.x1 - 1.2, nSide = [0, 0];
    for (var i = 0; i < ids.length; i++) {
      var m = E.byId(ids[i]);
      if (!m || m.dead) continue;
      m.hidden = false;
      if (m.k === 'moth') {
        m.state = 'swoop'; m.t = 0; m.sx = P.x + LR.mothOffKL; m.x = m.sx; m.y = 3.4;
        m.x0 = m.x - m.w / 2; m.x1 = m.x + m.w / 2; m.y0 = m.y; m.y1 = m.y + m.h;
        E.sfx('moth-whirr-loop');
      } else {
        var sg = m.side < 0 ? -1 : 1, off = m.k === 'dbunBig' ? LR.heavyOffKL : LR.spawnOffKL, si = sg < 0 ? 0 : 1;
        var x = Math.min(hi, Math.max(lo, P.x + sg * (off + nSide[si] * 1.6)));
        if (Math.abs(x - P.x) < LR.minSpawnKL) {          // too near the pair to arrive from off-screen: come in from the other side
          sg = -sg; si = 1 - si;
          x = Math.min(hi, Math.max(lo, P.x + sg * (off + nSide[si] * 1.6)));
          if (Math.abs(x - P.x) < LR.minSpawnKL) x = hi - P.x > P.x - lo ? hi : lo;
        }
        nSide[si]++;
        m.state = 'hop'; m.t = 0; m.x = x; m.y = 0; m.x0 = x - m.w / 2; m.x1 = x + m.w / 2; m.y0 = 0; m.y1 = m.h;
        E.sfx('dust-bunny-wheeze');
      }
    }
    E.event('room', { id: e.id, action: 'wave', wave: w + 1, n: ids.length });
  }
  defineKind('lockRoom', {
    make: function (e) { e.state = 'idle'; e.wave = -1; e.waveF = 0; },
    step: function (e, E) {
      if (e.state === 'done') return;
      var P = E.player(), fr = E.frame();
      if (e.state === 'idle') {
        if (P.x < e.x0 + LR.enterKL || P.x > e.x0 + LR.enterKL + LR.enterBandKL) return;
        e.state = 'active'; e.wave = 0; e.waveF = fr;
        E.reveal(e.id + 'L'); E.reveal(e.id + 'R');
        E.setFlag('camLockX', e.x0); E.setFlag('camLockX1', e.x1);
        if (LR.refillMill && E.flag('mill')) E.giveGun('pepper');   // PLAYTEST: the room tops the Pepper Mill up so a long fight never ends dry
        E.sfx('boss-telegraph');
        E.event('room', { id: e.id, action: 'lock' });
        roomSend(e, E, 0);
        return;
      }
      // A moth that flew off un-killed swoops in again, so a room can never deadlock on a moth that left.
      for (var w = 0; w <= e.wave; w++) {
        var ids = e.waves[w];
        for (var i = 0; i < ids.length; i++) {
          var m = E.byId(ids[i]);
          if (m && m.k === 'moth' && !m.dead && m.state === 'gone') {
            m.hidden = false; m.state = 'swoop'; m.t = 0; m.sx = P.x + LR.mothOffKL; m.x = m.sx; m.y = 3.4;
            m.x0 = m.x - m.w / 2; m.x1 = m.x + m.w / 2; m.y0 = m.y; m.y1 = m.y + m.h;
          }
        }
      }
      var last = e.waves.length - 1;
      if (e.wave < last) {
        var sinceF = fr - e.waveF, gapF = Math.round((e.minGapS || 0) * FPS);   // minWaveGapS (PLAYTEST, per room): a fast kill cannot pull the next wave in sooner than this
        if (sinceF >= gapF && (roomAlive(e, E, e.wave) <= LR.nextWaveLeft || sinceF >= Math.round(LR.nextWaveS * FPS))) {
          e.wave++; e.waveF = fr; roomSend(e, E, e.wave);
        }
        return;
      }
      var left = 0;
      for (var q = 0; q <= last; q++) left += roomAlive(e, E, q);
      if (left === 0) {
        e.state = 'done';
        E.byId(e.id + 'L').hidden = true; E.byId(e.id + 'R').hidden = true;
        E.setFlag('camLockX', false); E.setFlag('camLockX1', false);
        E.sfx('unlock-door');
        E.event('room', { id: e.id, action: 'release' });
      }
    }
  });
  // A lock-room: its controller, its two walls (hidden until it locks) and its pooled members, one list of {k, side} per wave.
  function room(id, x0, x1, waves) {
    var ids = [];
    for (var wi = 0; wi < waves.length; wi++) {
      var row = [];
      for (var mi = 0; mi < waves[wi].length; mi++) {
        var spec = waves[wi][mi], mid = id + 'w' + wi + 'm' + mi;
        add({ k: spec.k, id: mid, room: id, side: spec.side || 1, x: x1, trig: -1e9 });
        row.push(mid);
      }
      ids.push(row);
    }
    add({ k: 'roomWall', id: id + 'L', hidden: true, x0: x0, x1: x0 + LR.wallWKL, y0: 0, y1: LR.wallHKL });
    add({ k: 'roomWall', id: id + 'R', hidden: true, x0: x1 - LR.wallWKL, x1: x1, y0: 0, y1: LR.wallHKL });
    return add({ k: 'lockRoom', id: id, x0: x0, x1: x1, y0: 0, y1: 0, waves: ids, minGapS: (LR.minWaveGapS && LR.minWaveGapS[id]) || 0 });
  }
  var B = { k: 'dbun' }, BL = { k: 'dbun', side: -1 }, H = { k: 'dbunBig' }, HL = { k: 'dbunBig', side: -1 }, M = { k: 'moth' };

  // ---------- layout ----------
  // The far-layer slump of Old Sack comes first, so everything else draws over it (draw only; SK.slump).
  add({ k: 'sackFar', id: 'sackFar', x0: SK.slump.fromX - 20, x1: SK.arena.lockX - 4, y0: 0, y1: 0.1 });
  floor(-5, PIT_X0);
  add({ k: 'teabed', x0: PIT_X0, x1: PIT_X1, y0: FLOOR_BOTTOM_KL, y1: RF.bedTopKL, id: 'teaBed' });
  floor(PIT_X1, LEVEL_KL);

  // Section 1, Introduce: the cutlery drawer. The seesaw, the napping bunny, the sugar cube.
  nl(18, 0);
  add({ k: 'seesaw', x0: 30, x1: 34, y0: 0, y1: 0.8, id: 'spoonL', mate: 'spoonR' });
  add({ k: 'seesaw', x0: 34, x1: 38, y0: 0, y1: 0.8, id: 'spoonR', mate: 'spoonL' });
  arc(28, 40, 6, 1.5, 0.6);
  var nap = add({ k: 'dbun', id: 'nap', x: 58, popId: 'cogNap' });
  cog(58, 0.6, 'cogNap', true);
  cube(76, 0, 'cube1');
  add({ k: 'dbun', id: 'guard1', x: 96, popId: 'cogG1' });
  cog(96, 0.6, 'cogG1', true);
  ledge(101, 105, 0.9, 0, 'saucerA');
  cube(110, 0, 'cube2');
  add({ k: 'dbun', id: 'guard2', x: 126, popId: 'cogG2' });
  add({ k: 'dbun', id: 'guard2b', x: 132, popId: 'cogG2b' });
  cog(126, 0.6, 'cogG2', true); cog(132, 0.6, 'cogG2b', true);
  ledge(140, 146, 1.0, 0, 'saucerB');
  arc(139, 147, 5, 2.2, 0.5);
  nl(150, 1);

  // Section 2, Develop: the dresser top. The shaker, the crusts, the first moths, then the bunnies.
  ledge(158, 166, 0.6, 0, 'dresser');
  add({ k: 'shaker', x0: 161, x1: 163, y0: 0.6, y1: 1.5, id: 'shaker' });
  arc(168, 180, 6, 1.4, 0.8);
  // Lock-room 1 (x 166 to 200): right after the shaker, so the Pepper Mill is in hand. The bowl and the arc stand inside it.
  room('room1', 166, 200, [[B, BL, B], [M, M], [B, BL, H, M]]);
  add({ k: 'bowl', x0: 190, x1: 193, y0: 0.5, y1: 1.4, id: 'bowl1', reveals: ['sa', 'sb', 'sc'] });
  cog(192, 2.4, 'sa', true); cog(193.2, 2.2, 'sb', true); cog(194.4, 2.4, 'sc', true);
  // Field moths added with the lock-rooms (no cog drop, so the cogs stay 52 of 76): one before the shaker, two after the second crust.
  add({ k: 'moth', id: 'mF1', trig: 145, band: 1.5 });
  add({ k: 'moth', id: 'mA', trig: 205, popId: 'cogMA' }); cog(0, 0, 'cogMA', true);
  for (var wv = 0; wv < 4; wv++) { add({ k: 'dbun', id: 'wave' + wv, x: 230 + wv * 3, wave: true, slot: wv, popId: 'cogW' + wv }); cog(0, 0, 'cogW' + wv, true); }
  add({ k: 'moth', id: 'mB', trig: 258, popId: 'cogMB' }); cog(0, 0, 'cogMB', true);
  add({ k: 'moth', id: 'mC', trig: 276, popId: 'cogMC' }); cog(0, 0, 'cogMC', true);
  // Night-light cadence (design v3: every 45 to 75 s of play; tuning level1.nightLight): lights 0 to 4 at x 18, 150, 270, 404 and 490. This one
  // stands clear of the lock-room 1 wall (200) and of the field waves (230 to 239), 12 KL past the moth mB's trigger.
  nl(270, 2);
  add({ k: 'bowl', x0: 296, x1: 299, y0: 0.5, y1: 1.4, id: 'bowl2', reveals: ['ta', 'tb'] });
  cog(297.5, 2.4, 'ta', true); cog(298.7, 2.2, 'tb', true);
  for (var wb = 0; wb < 3; wb++) { add({ k: 'dbun', id: 'wave' + (4 + wb), x: 300 + wb * 3, wave: true, slot: wb, popId: 'cogW' + (4 + wb) }); cog(0, 0, 'cogW' + (4 + wb), true); }
  add({ k: 'moth', id: 'mF2', trig: 304, band: 1.5 });
  add({ k: 'moth', id: 'mF3', trig: 318, band: 1.5 });
  arc(304, 322, 8, 1.6, 0.7);
  // The cookie tin (design v3 ribbon: pounce the lid twice). It stands on the floor after the second crust and the cog arc, clear of
  // every moth trigger and wave; its ribbon r2 is hidden until the second pounce pops the lid. 1.8 x 1.4 KL matches the art (337 x 263).
  add({ k: 'tin', x0: 323.5, x1: 325.3, y0: 0, y1: 1.4, id: 'tin', reveals: ['r2'] });
  ribbon(324.4, 2.2, 'r2', true);

  // Section 3, Twist: a teacup that rings and tips as you walk its rim.
  add({ k: 'teacup', x0: 334, x1: 337.4, y0: 0.2, y1: 1.0, id: 'cupT' });
  // Under it the floor drops into cold tea (the tea bed, x 332.4 to 340) and a sugar-cube raft hangs in it. A pair that walks the rim and
  // drops off its right end lands on the raft (x 337.8 to 339.8 is clear of the cup's box above it); the raft dissolves 6 s after the
  // first stand, and from the raft the spout is a hop. A pair that falls into the tea climbs back out to the left (rise 1.2).
  add({ k: 'raft', x0: 336.2, x1: 339.8, y0: RF.topKL - RF.thicknessKL, y1: RF.topKL, id: 'raft' });
  // Three cups swing from hooks over the pit (design v3: "Cups swing from hooks on the beat"), one-way, at three heights and three phases:
  // a low one over the rim (cupA, top 1.9, one jump from the rim's 1.0), the highest (cupH, top 3.0) and a middle one over the spout end (cupC,
  // top 2.4) from which a pair drops to the first spout. They are an alternative to the raft. Every top is above the floor jump's apex
  // (1.84), so the hop from the floor to the rim and the raft-to-spout hop never land on one by chance.
  add({ k: 'swingCup', cx: 335.9, y1: 1.9, phase: 0.0, id: 'cupA', fill: '#f7c0cf' });
  add({ k: 'swingCup', cx: 337.9, y1: 3.0, phase: 2.1, id: 'cupH', fill: '#9fd0e4', ribbon: 'r1' });
  add({ k: 'swingCup', cx: 339.3, y1: 2.4, phase: 4.2, id: 'cupC', fill: '#f2d68a' });
  // Ribbon r1 rides atop the highest cup (design v3: "atop the highest swinging cup"), CUPR.aboveRimKL over its rim; cupH moves it each step.
  ribbon(337.9, 3.0 + CUPR.aboveRimKL, 'r1');

  // Section 4, Finale: the teapot. The spout bridge up, the rolling lid on the shoulder, then the pour waterfalls and the
  // stacked saucers climbed beside the middle one, then the dust bunnies.
  ledge(340, 343, 0.8, 0, 'spout1').art = 'spout1';
  ledge(343, 346, 1.4, 0, 'spout2').art = 'spout2';
  ledge(346, 372, 1.4, 0, 'teapot').art = 'teapot';           // the teapot's shoulder; the lid rolls on it
  add({ k: 'rollLid', id: 'lid', spanX0: 356, baseY: 1.4 });   // baseY is the walking surface; the band hangs above it
  arc(348, 356, 5, 2.4, 0.5);
  arc(366, 371, 4, 2.4, 0.4);
  add({ k: 'moth', id: 'mD', trig: 346, popId: 'cogMD' }); cog(0, 0, 'cogMD', true);
  add({ k: 'pour', x0: 382, x1: 382.7, y0: 0, y1: 0.9, id: 'pour1', offsetS: POUR.offsetsS[0] });
  add({ k: 'pour', x0: 390, x1: 390.7, y0: 0, y1: 0.9, id: 'pour2', offsetS: POUR.offsetsS[1] });
  add({ k: 'pour', x0: 398, x1: 398.7, y0: 0, y1: 0.9, id: 'pour3', offsetS: POUR.offsetsS[2] });
  // Saucers: floor-up steps rising to the left of the middle stream, whose pool the pair jumps from the top step. The first
  // step starts clear of pour1's box and the last ends before pour2's.
  for (var si = 0; si < SAUC.steps; si++) {
    var sx0 = 383.2 + si * (SAUC.treadKL + SAUC.stepGapKL);
    ledge(sx0, sx0 + SAUC.treadKL, (si + 1) * SAUC.riseKL, 0, 'saucer' + si).art = 'saucer';
  }
  add({ k: 'dbun', id: 'tp1', x: 410, popId: 'cogTP1' }); cog(410, 0.6, 'cogTP1', true);
  add({ k: 'dbun', id: 'tp2', x: 418, popId: 'cogTP2' }); cog(418, 0.6, 'cogTP2', true);

  // Section 5, the run to the arena: a long arc of cogs.
  // The scale moment (design v3: "Scale moment: the whole dresser") fires at the light after the teapot set piece (owner decision, smallest
  // faithful choice). It stands at x 404, past the last pour (398.7) and the hazard zone (346 to 400), before the napping bunnies at 410 and 418,
  // so a retry in the finale or the run to the arena never starts in the tea, on the raft or under a pour.
  add({ k: 'moth', id: 'mF4', trig: 421, band: 1.5 });
  var nlScale = nl(404, 3); nlScale.scale = true; nlScale.id = 'nlScale';
  arc(436, 470, 10, 1.3, 0.8);
  // Lock-room 2 (x 440 to 484): the long cog run. The cogs stay where they were (the wall at 440 stands just past the arc's second cog).
  room('room2', 440, 484, [[B, BL, M], [B, M, M], [BL, H, H, M]]);
  // Ribbon r3 (behind the spice rack) needs Bobbin's gap, which opens once Level 2 is cleared in the save. The run sets the flag
  // 'spiceRack' at its start when it is (game.js buildRun); with a clean save the gate keeps it unseen and untakeable.
  // The arena is held shut at its right end (SK.arena.rightX0), so r3 hangs inside it, above the dune's first slope; the kill leads to the cards and the clear.
  add({ k: 'ribbon', x: 520.6, y: 1.2, id: 'r3', gate: 'spiceRack' });

  // Section 6, Old Sack: the arena. Flour clouds and burped bunnies; the gate behind opens when he is down.
  nl(490, 4);
  add({ k: 'sleeper', id: 'sleeper', x0: 490.7, x1: 491.9, y0: 0, y1: 0.8 });
  add({ k: 'sack', id: 'sack', x0: 524, x1: 528.5, y0: 0, y1: 3.4 });
  // The arena walls, hidden until he wakes: the left one stands at the camera's held edge so the pair cannot walk back off screen, the right
  // one at the frame's far edge (SK.arena). The gate (536) stays where it was, behind the right wall: it is the level's end, not the arena's.
  add({ k: 'roomWall', id: 'arenaL', hidden: true, x0: SKA.lockX, x1: SKA.lockX + LR.wallWKL, y0: 0, y1: LR.wallHKL });
  add({ k: 'roomWall', id: 'arenaR', hidden: true, x0: SKA.rightX0, x1: SKA.rightX1, y0: 0, y1: LR.wallHKL });
  add({ k: 'dune', id: 'dune', x0: SK.dune.x0, x1: SK.dune.x1, y0: 0, y1: SK.dune.heightPt * PT });
  for (var fi = 0; fi < 3; fi++) add({ k: 'flour', id: 'flour' + fi, x: 0, y: 3.8, restY: SK.cloudHangKL, hidden: true });
  for (var bi = 0; bi < 4; bi++) { add({ k: 'dbun', id: 'burp' + bi, x: 520, popId: 'cogB' + bi, burp: true }); cog(0, 0, 'cogB' + bi, true); }
  wall(536, 537, 0, 7, 'gate');
  arc(502, 520, 6, 1.2, 0.6);

  // The chalk hints (keyboard and controller only, once per run): one zone at the nap bunny (flick), one at the first sugar cube (duck to lift,
  // Throw, duck to set down) and one at the first sugar bowl (pounce). The keys are catalog keys; touch has its own tutorial.touch_* strings.
  add({ k: 'hintSpot', id: 'hintFlick', hintId: 'flick', hintKey: 'tutorial.keys_flick', x0: nap.x - DR.hintFlickKL, x1: nap.x + 2, y0: 0, y1: 0.1 });
  add({ k: 'hintSpot', id: 'hintCube', hintId: 'cube', hintKey: 'tutorial.keys_cube', x0: 76 - DR.hintCubeKL, x1: 77, y0: 0, y1: 0.1 });
  add({ k: 'hintSpot', id: 'hintPounce', hintId: 'pounce', hintKey: 'tutorial.keys_pounce', x0: 190 - DR.hintPounceKL, x1: 190, y0: 0, y1: 0.1 });
  // The kill bursts' carrier goes last so its puffs draw over everything else.
  add({ k: 'fx', id: 'fx', x0: -10, x1: LEVEL_KL + 10, y0: 0, y1: 0.1 });

  // ---------- the cutlery drawer (x -5 to drawerEndX): painted dressing, drawn only ----------
  // Design v3 Level 1 Introduce: "in the cutlery drawer a spoon seesaws under you". An open cutlery tray at night: a dark warm wood back
  // with a top rim and the plum kitchen above it, low dividers making compartments of matching spoons and forks (line-free vectors, so
  // they are scenery and never read as touchable), a front rail that hides every handle foot, and a thick end wall. The compartment
  // round the seesaw is empty. The window backdrop is held back until the view's right edge passes drawerEndX.
  var DRAWER_X0 = -9, DRAWER_X1 = DR.drawerEndX, WALL_W = 1.4;
  var RIM_Y = 3.6, RIM_TOP = 3.85, RAIL_H = 0.5, TILE_W = 4, TILE_BOX = { x0: 0, y0: -1.5, w: TILE_W + 0.03, h: 9 };
  var LEAN = -8 * Math.PI / 180, FOOT_Y = 0.15;
  var DIVIDERS = [5, 14, 24, 40];
  var CUTLERY = [   // [kind, x of the foot, height KL]: one size and one lean in each compartment
    ['spoon', -2.2, 3], ['spoon', 0, 3], ['spoon', 2.2, 3], ['fork', 7.2, 3], ['fork', 9.4, 3], ['fork', 11.6, 3],
    ['spoon', 16.7, 2.5], ['spoon', 18.9, 2.5], ['spoon', 21.1, 2.5], ['fork', 41.8, 3], ['fork', 44, 3]
  ];
  var CUT_BODY = '#a8694f', CUT_LIGHT = '#d39a70', CUT_SHADE = '#7d4740';
  function handleLeft(g, h) { g.moveTo(-0.17, 0.12); g.bezierCurveTo(-0.17, 0.9, -0.06, 1.1, -0.06, h - 1.38); }
  function handleRight(g, h) { g.bezierCurveTo(0.06, 1.1, 0.17, 0.9, 0.17, 0.12); g.quadraticCurveTo(0, -0.08, -0.17, 0.12); g.closePath(); }
  function handleShine(g, h) {
    g.fillStyle = CUT_LIGHT; g.beginPath(); g.moveTo(-0.11, 0.3); g.quadraticCurveTo(-0.09, 0.9, -0.035, h - 1.4);
    g.quadraticCurveTo(-0.04, 0.9, -0.05, 0.3); g.closePath(); g.fill();
  }
  function spoonPath(g, h) {   // oval bowl 0.84 x 1.2, neck 0.12, handle widening to 0.34
    g.beginPath(); handleLeft(g, h);
    g.bezierCurveTo(-0.07, h - 1.16, -0.42, h - 1.1, -0.42, h - 0.6); g.bezierCurveTo(-0.42, h - 0.24, -0.23, h, 0, h);
    g.bezierCurveTo(0.23, h, 0.42, h - 0.24, 0.42, h - 0.6); g.bezierCurveTo(0.42, h - 1.1, 0.07, h - 1.16, 0.06, h - 1.38);
    handleRight(g, h);
  }
  function forkPath(g, h) {   // head 0.8 wide with four tines
    var gap = h - 0.68;
    g.beginPath(); handleLeft(g, h);
    g.bezierCurveTo(-0.07, h - 1.15, -0.4, h - 1.1, -0.4, gap);
    for (var i = 0; i < 4; i++) {
      var l = -0.4 + i * 0.225;
      g.lineTo(l, h - 0.1); g.quadraticCurveTo(l + 0.062, h + 0.08, l + 0.125, h - 0.1); g.lineTo(l + 0.125, gap);
      if (i < 3) g.quadraticCurveTo(l + 0.175, gap - 0.12, l + 0.225, gap);
    }
    g.bezierCurveTo(0.4, h - 1.1, 0.07, h - 1.15, 0.06, h - 1.38);
    handleRight(g, h);
  }
  function paintSpoon(g, h) {
    g.fillStyle = CUT_BODY; spoonPath(g, h); g.fill();
    oval(g, 0.05, h - 0.66, 0.27, 0.41, CUT_SHADE);
    g.fillStyle = CUT_LIGHT; g.beginPath(); g.moveTo(-0.36, h - 0.6); g.bezierCurveTo(-0.37, h - 0.24, -0.2, h - 0.05, 0.04, h - 0.05);
    g.bezierCurveTo(-0.17, h - 0.16, -0.29, h - 0.34, -0.36, h - 0.6); g.closePath(); g.fill();
    handleShine(g, h);
  }
  function paintFork(g, h) {
    g.fillStyle = CUT_BODY; forkPath(g, h); g.fill();
    for (var i = 0; i < 3; i++) oval(g, -0.225 + i * 0.225, h - 0.84, 0.035, 0.12, CUT_SHADE);
    g.fillStyle = CUT_LIGHT; g.fillRect(-0.375, h - 0.66, 0.05, 0.56);
    handleShine(g, h);
  }
  // One piece with its lean and its one soft shadow on the panel, stamped from one canvas per kind and height (origin at the foot).
  function paintPiece(g, E, kind, x, h) {
    E.baked('cut:' + kind + ':' + h, x, FOOT_Y, { x0: -0.8, y0: -0.2, w: 2.3, h: h + 0.5 }, function (cg) {
      var shape = kind === 'spoon' ? spoonPath : forkPath;
      cg.fillStyle = 'rgba(28,26,43,0.14)';
      for (var i = 0; i < 2; i++) { cg.save(); cg.translate(0.16 + i * 0.09, -0.05); cg.rotate(LEAN); shape(cg, h); cg.fill(); cg.restore(); }
      cg.save(); cg.rotate(LEAN); (kind === 'spoon' ? paintSpoon : paintFork)(cg, h); cg.restore();
    });
  }
  // A 4 KL slice of the back: wood with a soft plank band, the rim with its lit edge, and the plum wall above.
  function paintDrawerTile(g) {
    var w = TILE_BOX.w, gr = g.createLinearGradient(0, RIM_Y, 0, 0);
    gr.addColorStop(0, '#6b3d3c'); gr.addColorStop(1, '#4f2b33');
    g.fillStyle = gr; g.fillRect(0, TILE_BOX.y0, w, RIM_Y - TILE_BOX.y0);
    gr = g.createLinearGradient(0, 0, TILE_W, 0);
    gr.addColorStop(0, 'rgba(77,44,60,0)'); gr.addColorStop(0.5, 'rgba(77,44,60,0.3)'); gr.addColorStop(1, 'rgba(77,44,60,0)');
    g.fillStyle = gr; g.fillRect(0, TILE_BOX.y0, w, RIM_Y - TILE_BOX.y0);
    gr = g.createLinearGradient(0, TILE_BOX.y0 + TILE_BOX.h, 0, RIM_TOP);
    gr.addColorStop(0, '#4a2a4a'); gr.addColorStop(1, '#6c3f50');
    g.fillStyle = gr; g.fillRect(0, RIM_TOP, w, TILE_BOX.y0 + TILE_BOX.h - RIM_TOP);
    g.fillStyle = '#8f574a'; g.fillRect(0, RIM_Y, w, RIM_TOP - RIM_Y);
    g.fillStyle = '#c98f6c'; g.fillRect(0, RIM_TOP - 0.06, w, 0.06);
    g.fillStyle = 'rgba(28,26,43,0.22)'; g.fillRect(0, RIM_Y - 0.14, w, 0.14);
  }
  function paintMoonPatch(g) {   // one slanted shaft from the upper left, soft-edged by three nested fills
    g.fillStyle = 'rgba(150,160,230,0.034)';
    for (var i = 0; i < 3; i++) {
      var d = i * 0.28;
      g.beginPath(); g.moveTo(4 + d, 6.5); g.lineTo(7.4 - d, 6.5); g.lineTo(13.6 - d, 0); g.lineTo(9 + d, 0); g.closePath(); g.fill();
    }
  }
  function paintDivider(g, x) {   // low, rounded top, lit left face, shade on the right
    var x0 = x - 0.225, top = 2.3, r = 0.225;
    g.fillStyle = 'rgba(28,26,43,0.2)'; g.fillRect(x0 + 0.45, 0, 0.22, top - 0.35);
    g.fillStyle = '#8f574a'; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, top - r); g.arc(x, top - r, r, Math.PI, 0, true); g.lineTo(x0 + 0.45, 0); g.closePath(); g.fill();
    g.fillStyle = '#c98f6c'; g.fillRect(x0, 0, 0.09, top - r);
    g.beginPath(); g.ellipse(x - 0.05, top - 0.12, 0.13, 0.07, 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4d2c3c'; g.fillRect(x0 + 0.33, 0, 0.12, top - r);
  }
  function paintEndShade(g) {   // the soft shade the end wall throws on the wall beyond it
    var gr = g.createLinearGradient(0, 0, 1, 0);
    gr.addColorStop(0, 'rgba(28,26,43,0.42)'); gr.addColorStop(1, 'rgba(28,26,43,0)');
    g.fillStyle = gr; g.fillRect(0, -1.5, 1, 12);
  }
  function paintEndWall(g, E, v) {   // an upright to the top of the view, and the drawer's thick end board with a rounded lit lip
    var x = DRAWER_X1, y0 = v.y0 - 1, h = v.y1 + 1 - y0;
    g.fillStyle = '#4f2b33'; g.fillRect(x, y0, WALL_W, h);
    g.fillStyle = '#8f574a'; g.fillRect(x, y0, 0.18, h);
    g.beginPath(); g.moveTo(x - 0.1, y0); g.lineTo(x - 0.1, RIM_TOP); g.quadraticCurveTo(x - 0.1, RIM_TOP + 0.35, x + 0.3, RIM_TOP + 0.35);
    g.lineTo(x + WALL_W - 0.4, RIM_TOP + 0.35); g.quadraticCurveTo(x + WALL_W, RIM_TOP + 0.35, x + WALL_W, RIM_TOP); g.lineTo(x + WALL_W, y0); g.closePath(); g.fill();
    g.fillStyle = '#c98f6c'; g.fillRect(x - 0.1, y0, 0.14, RIM_TOP - y0);
    g.beginPath(); g.moveTo(x - 0.1, RIM_TOP); g.quadraticCurveTo(x - 0.1, RIM_TOP + 0.35, x + 0.3, RIM_TOP + 0.35);
    g.lineTo(x + WALL_W - 0.4, RIM_TOP + 0.35); g.quadraticCurveTo(x + WALL_W, RIM_TOP + 0.35, x + WALL_W, RIM_TOP);
    g.quadraticCurveTo(x + WALL_W - 0.1, RIM_TOP + 0.22, x + WALL_W - 0.4, RIM_TOP + 0.22); g.lineTo(x + 0.35, RIM_TOP + 0.22);
    g.quadraticCurveTo(x + 0.06, RIM_TOP + 0.22, x + 0.04, RIM_TOP); g.closePath(); g.fill();
    g.fillStyle = '#4d2c3c'; g.fillRect(x + WALL_W - 0.3, y0, 0.3, RIM_TOP - y0);
    E.baked('drawer:shade', x + WALL_W, 0, { x0: 0, y0: -1.5, w: 1, h: 12 }, paintEndShade);
  }
  function paintDrawerBack(g, E, v) {
    if (v.x1 < DRAWER_X0 || v.x0 > DRAWER_X1 + WALL_W + 1) return;
    var xa = Math.max(DRAWER_X0, v.x0 - 1), xb = Math.min(DRAWER_X1, v.x1 + 1), i;
    g.save();
    if (xb > xa) {
      var yTop = TILE_BOX.y0 + TILE_BOX.h;
      g.fillStyle = '#4f2b33'; g.fillRect(xa, v.y0 - 1, xb - xa, TILE_BOX.y0 - v.y0 + 1.1);
      if (v.y1 + 1 > yTop) { g.fillStyle = '#4a2a4a'; g.fillRect(xa, yTop - 0.05, xb - xa, v.y1 + 1.05 - yTop); }
      for (var tx = Math.floor(xa / TILE_W) * TILE_W; tx < xb; tx += TILE_W) E.baked('drawer:tile', tx, 0, TILE_BOX, paintDrawerTile);
      paintMoonPatch(g);
      for (i = 0; i < CUTLERY.length; i++) {
        var c = CUTLERY[i];
        if (c[1] + 2 > v.x0 && c[1] - 1 < v.x1) paintPiece(g, E, c[0], c[1], c[2]);
      }
      g.fillStyle = '#8f574a'; g.fillRect(xa, 0, xb - xa, RAIL_H);
      g.fillStyle = '#c98f6c'; g.fillRect(xa, RAIL_H - 0.06, xb - xa, 0.06);
      for (i = 0; i < DIVIDERS.length; i++) if (DIVIDERS[i] + 1 > v.x0 && DIVIDERS[i] - 1 < v.x1) paintDivider(g, DIVIDERS[i]);
    }
    if (v.x1 + 1 >= DRAWER_X1) paintEndWall(g, E, v);
    g.restore();
    E.noteDraw('drawer');
  }
  // The drawer's base under the walking surface (the floor's own ink line is drawn after this, on top): lining, then its wooden edge.
  function paintDrawerFloor(g, e, E, v) {
    var xa = Math.max(e.x0, DRAWER_X0, v.x0 - 1), xb = Math.min(e.x1, DRAWER_X1 + WALL_W, v.x1 + 1);
    if (xb <= xa) return;
    var top = e.y1;
    g.save();
    g.fillStyle = '#7d4740'; g.fillRect(xa, top - 4, xb - xa, 4);
    g.fillStyle = '#8f574a'; g.fillRect(xa, top - 4, xb - xa, 3.4);
    g.fillStyle = '#c98f6c'; g.fillRect(xa, top - 0.66, xb - xa, 0.06);
    if (xb > DRAWER_X1) { g.fillStyle = '#8f574a'; g.fillRect(DRAWER_X1 - 0.1, top - 4, xb - DRAWER_X1 + 0.1, 4); g.fillStyle = '#c98f6c'; g.fillRect(DRAWER_X1 - 0.1, top - 4, 0.14, 4); }
    g.restore();
    E.noteDraw('drawer:floor');
  }

  var L = {
    id: 1,
    lengthKL: LEVEL_KL,
    // A Stage never chases or creeps (design v3 "Hush rules"). Level 1 teaches move, jump, flick, pounce, carry.
    hush: { chase: false, creep: false },
    moves: { headbutt: true, purr: true },
    // The opening (design v3 Level 1 "The opening") and the title card after it, live play only (game.js buildRun): the title card's two lines are the
    // level name (small) and the short title, which letters itself.
    opening: true,
    titleKeys: { num: 'level.1', name: 'card.shelf', letter: true },
    // The refill sleeper: night-light idx to gun id (game.js checkpoint). Old Sack's light refills the Pepper Mill, once a run, if the pair ever held it.
    refillAt: { 4: 'pepper' },
    onGunWake: function (id, E) { if (id === 'pepper') E.setFlag('mill', true); },   // the pair has the Mill: the lock-rooms top it up (LR.refillMill)
    // Render only: the drawer's painted backdrop and floor, and the window held back until the view's middle passes its end.
    paintBackdrop: function (g, E, v) { watchWalls(E); noteMidground(E); paintDrawerBack(g, E, v); },
    paintWallTile: paintWallTile,
    paintFloor: paintDrawerFloor,
    paintLedge: paintFinaleLedge,
    backdropFade: { clearX: DR.drawerEndX, fullX: DR.windowFullX },
    backdropPanel: { kind: wallKind, paint: paintWall },
    entities: ents
  };
  void nap; void RUN;
  window.BB_LEVELS = window.BB_LEVELS || {};
  window.BB_LEVELS[1] = L;
})();
