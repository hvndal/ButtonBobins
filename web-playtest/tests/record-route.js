// Records a Level 1 route through the BB API only (no engine internals, no god mode, no hand edits).
//
// Usage (from the repo root):
//   node web-playtest/tests/record-route.js                    record the route and write tests/route1.json
//   node web-playtest/tests/record-route.js --scout            run the bot and dump the obstacle map, events and
//                                                              flight trace to the scratchpad (no route file)
//   node web-playtest/tests/record-route.js --cfg='{"k":1}'    override bot tuning fields for one run
//
// The bot reads BB.state() each step, picks inputs, calls BB.setInput, then BB.advance(1). Deaths and
// restarts are part of the route: the bot keeps playing from the last night-light.
// Movement is manual (the game is not an auto-runner): the bot holds Right (full stick, so it runs at runKLs) from the
// first step to the clear, and jumps, swaps and flutters on top of that, exactly as a player holding the stick would.

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const PLAYTEST_DIR = path.resolve(__dirname, '..');
const TESTS_DIR = __dirname;
const INDEX_URL = pathToFileURL(path.join(PLAYTEST_DIR, 'index.html')).href;
const ROUTE_PATH = path.join(TESTS_DIR, 'route1.json');
const TUNING = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'tuning', 'tuning.json'), 'utf8'));
const SCRATCH = '/tmp/claude-0/s/310881475680/scratchpad';
const CAP_SECONDS = 330;          // game-time cap (task: 600 s)
const CAP_FRAMES = CAP_SECONDS * 120;   // one frame is one 120 Hz step
const CHUNK = 600;                 // frames per page.evaluate call
const TAIL = 0;                    // the sim freezes on the clear card, so no frames are recorded after it

// Bot tuning only. Game numbers come from tuning/tuning.json; these say when the bot presses inputs.
const DEFAULT_CFG = {
  trig: 1.0,        // KL before a short obstacle's leading edge to start a jump
  hold: 60,         // frames of jump held for a short obstacle (about the apex time)
  longGap: 4,       // gap width (KL) that needs the flutter
  longTrig: 0.3,    // KL before a long gap's leading edge to take off
  longHold: 240,    // frames of jump held through a long-gap flight (apex float, then the fall)
  flutVy: 1.0,      // press flutter when |vy| is at most this (near the apex)
  tail: TAIL,       // frames kept after the clear
  swapDist: 3,      // KL before a long gap to swap so Bobbin leads
  throwOnce: true, // throw the first held object forward once, to exercise the throw (not a lob)
  lidReach: 4,      // KL ahead at which the bot stops and ducks for the rolling lid
  pitTrig: 0.4,    // KL before the tea bed's left edge to jump for the teacup's rim (the window is 0.5 KL before the edge to 0.36 KL past it)
  throwVy: 2,      // throw in the air while rising faster than this (KL/s), so the spawn clears the pickup box
  cupMargin: 0.4,  // KL: a swinging cup must cover the pair's x at the predicted landing by this much inside its rim before the bot jumps for it
  cupStandX: 335.7, // the x on the tipping teacup's rim where the bot stops before the first cup hop
  fireKL: 2.6,      // lock-room: a ground enemy is shot (and the pair planted) only inside this range; farther away the pair walks to it
  plantKL: 3,       // field: a Dust Bunny this near ahead stops the pair (it keeps firing while it runs: the flick reaches 12 KL)
  plantMothKL: 5,   // field: the same for a Moth Usher
  fleeKL: 1.4,      // lock-room: back away from a heavy closer than this
  roomCentre: 0.4,  // lock-room: with nothing to shoot the pair walks to this fraction of the room (room to back away in)
  mothNearKL: 4.5,  // lock-room: a moth this near is shot before the pair walks on to a ground enemy
  mothKL: 9,        // lock-room: a swooping moth is shot at inside this range
  sackExMax: 4,     // Old Sack: EX volleys the pair fires once the Mill is dry
  sackExKeep: 1,    // Old Sack: Purr pips kept back
  sackExGapS: 2,    // Old Sack: seconds between EX volleys
  sackMillKL: 2.4,  // Old Sack: with the Pepper Mill the pair walks in until his near edge is this near (the mill's close zone is 1.19 KL, its pellets die at 3.24)
  duneX0: TUNING.combat.sack.dune.x0, duneX1: TUNING.combat.sack.dune.x1,   // the flour dune: the bot hops while it stands inside it after the turn
};

async function launchBrowser() {
  const { chromium } = require('playwright');
  try {
    return await chromium.launch();
  } catch (e) {
    return await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  }
}

// Runs inside the page. Self-contained: it may only use `window.BB` and its arguments.
// Bot memory lives on window.__route so successive chunks continue the same run.
function routeChunk({ frames, cfg }) {
  const NONE = {
    left: false, right: false, down: false, up: false, jump: false, special: false,
    throwBtn: false, swap: false, pause: false, axisX: 0, axisY: 0,
  };
  if (!window.__route) {
    window.__route = {
      frame: 0, jumpLeft: 0, flight: null, lastSwapFrame: -999, lastThrowFrame: -999, threwOnce: false, lastRestarts: 0, evSeen: 0,
      maps: {}, events: [], deaths: [], cleared: false, tailLeft: 0, hushFirst: null, hushPrev: false, trace: [],
      minHushDist: null, throwMaxDist: null, scoopWhileHeld: 0, prevHeld: null, fleeing: false, exSeq: 0, exUsed: 0, exLast: -9999,
    };
  }
  const M = window.__route;
  const SHORT = ['gap', 'hazard', 'ledge', 'wall'];
  const isLongGap = (o) => o.kind === 'gap' && o.width >= cfg.longGap;
  for (let k = 0; k < frames; k++) {
    if (M.cleared && M.tailLeft <= 0) break;
    const st = BB.state();
    const p = st.player;
    const input = { ...NONE, right: !M.cleared, throwBtn: !M.cleared };   // hold Right (run) and Throw (fire) until the clear
    let hopSack = false;
    let roomOn = false;
    let lidWait = false;
    if (M.cleared) { M.tailLeft--; }
    else {
      const w = BB.world();
      // Lock-room (a lockRoom entity in state 'active'): the walls are up, so the bot fights instead of running. It walks to the nearest
      // ground enemy until it is inside fireKL, then plants facing it and fires only while a target is in range (the Pepper Mill is not
      // wasted); a swooping moth is shot at inside mothKL with the aim up while it is overhead. Walls are never jumped.
      const rm = w.ents.find((o) => o.k === 'lockRoom' && o.state === 'active');
      roomOn = !!rm;
      if (rm) {
        const mine = w.ents.filter((o) => typeof o.id === 'string' && o.id.startsWith(rm.id + 'w') && !o.dead && !o.hidden && o.x0 > -1e5 && o.state !== 'wait');
        const cx = (o) => (o.x0 + o.x1) / 2;
        const ground = mine.filter((o) => o.k !== 'moth').sort((a, b) => Math.abs(cx(a) - p.x) - Math.abs(cx(b) - p.x));
        const moths = mine.filter((o) => o.k === 'moth' && o.state === 'swoop').sort((a, b) => Math.abs(cx(a) - p.x) - Math.abs(cx(b) - p.x));
        input.right = false; input.throwBtn = false;
        const gt = ground[0], mt = moths[0];
        const lo = rm.x0 + 1.2, hi = rm.x1 - 1.2, centre = rm.x0 + (rm.x1 - rm.x0) * cfg.roomCentre;
        // A heavy is kited: shoot it from inside fireKL, back away when it is closer than fleeKL (until it is fireKL away again), so it never touches.
        const dGt = gt ? Math.abs(cx(gt) - p.x) : 99, big = gt && gt.k === 'dbunBig';
        if (big && dGt < cfg.fleeKL) M.fleeing = true;
        if (!big || dGt >= cfg.fireKL + 0.2) M.fleeing = false;
        if (big && M.fleeing) {
          const away = cx(gt) > p.x ? -1 : 1;
          if ((away < 0 && p.x > lo + 1.0) || (away > 0 && p.x < hi - 1.0)) { if (away > 0) input.right = true; else input.left = true; }
          else { input.axisX = -away * 0.2; input.throwBtn = true; }   // cornered: stand and shoot
        } else if (gt && dGt <= cfg.fireKL) {
          const dir = cx(gt) > p.x ? 1 : -1;
          input.axisX = dir * 0.2; input.throwBtn = true;
        } else if (mt && Math.abs(cx(mt) - p.x) <= cfg.mothNearKL) {
          const dir = cx(mt) > p.x ? 1 : -1;
          input.axisX = dir * 0.2; input.throwBtn = true;
          if (mt.y0 > p.y + 1.4) input.up = true;
        } else if (gt) {
          if (cx(gt) > p.x) input.right = true; else input.left = true;
        } else if (mt && Math.abs(cx(mt) - p.x) <= cfg.mothKL) {
          const dir = cx(mt) > p.x ? 1 : -1;
          input.axisX = dir * 0.2; input.throwBtn = true;
          if (mt.y0 > p.y + 1.4) input.up = true;
        } else if (p.x < centre) { input.right = true; }
        else { input.axisX = 0.2; }
      } else {
        // Aim up while a moth is above the line of fire ahead.
        for (const o of w.ents) {
          if (o.k !== 'moth' || o.state !== 'swoop' || o.dead) continue;
          if (o.x0 > p.x - 0.5 && o.x0 < p.x + 9 && o.y0 > p.y + 1.4) input.up = true;
        }
        // Enemies ahead: stand planted facing them and shoot until they are down (a stick at 0.2 plants and faces right).
        for (const o of w.ents) {
          if (o.dead || o.hidden || o.x0 < -1e5) continue;
          if (o.k !== 'dbun' && o.k !== 'moth' && !(o.k === 'sack' && o.state === 'fight')) continue;
          // Old Sack (awake, the arena shut behind the pair): with the Pepper Mill walk in until its pellets bite (sackMillKL from his near edge,
          // the mill is 36 dps inside 1.19 KL and falls to 14 by 3.24), then plant; with the flick plant at once (it reaches across the arena).
          if (o.k === 'sack') {
            if (st.gun && o.x0 - p.x > cfg.sackMillKL) break;
            input.right = false; input.axisX = 0.2;
            // Once the Mill is dry the pair spends its banked Purr pips on EX volleys (a double tap of Throw, one pip each, five buttons of 10),
            // one every sackExGapS, keeping sackExKeep pips back: a player with a full meter does the same, and it is what keeps the Mill route
            // the faster one now that the flick is 20 a second against him.
            if (!st.gun && (M.exSeq > 0 || (M.exUsed < cfg.sackExMax && st.purr.banked > cfg.sackExKeep && M.frame - M.exLast > cfg.sackExGapS * 120))) {
              if (!(M.exSeq > 0)) { M.exSeq = 4; M.exUsed++; }
              const c = 4 - M.exSeq; input.throwBtn = (c === 1 || c === 3); M.exSeq--; M.exLast = M.frame;
            }
            break;
          }
          if (o.x0 > p.x - 0.4 && o.x0 < p.x + (o.k === 'moth' ? cfg.plantMothKL : cfg.plantKL)) { input.right = false; input.axisX = 0.2; break; }
        }
      }
      // The rolling lid: a standing pair is hit, a ducked one (Down held, standing still) passes. When the lid is within reach
      // ahead, or still overlapping, stop and duck until it has rolled past, then run on.
      lidWait = false;
      const lid = w.ents.find((o) => o.k === 'rollLid');
      if (lid && p.grounded && lid.x1 > p.x - 0.8 && lid.x0 < p.x + cfg.lidReach) {
        lidWait = true; input.right = false; input.axisX = 0; input.axisY = 1; input.throwBtn = false;
      }
      // Once Old Sack has turned (half health) a flour dune rises under the arena and sinks whoever stands still on it: keep hopping.
      const sk = w.ents.find((o) => o.k === 'sack');
      hopSack = !!sk && !sk.dead && sk.state === 'fight' && sk.hp <= sk.maxHp * 0.5 && p.x >= cfg.duneX0 && p.x <= cfg.duneX1;
      // Pounce the webbed shaker (a coral pounce wakes it): hold Down while falling over it.
      const sh = w.ents.find((o) => o.id === 'shaker');
      if (sh && !p.grounded && p.vy < 0 && p.x > sh.x0 - 0.3 && p.x < sh.x1 + 0.3 && p.y > sh.y1 + 0.2 && !BB.state().gun) input.axisY = 1;
    }
    // The cookie tin: pounce its lid twice (a jump, Down held while falling over it, then again after the bounce). Planted (no Right) so
    // the bounce does not carry the pair off the lid. The cup ribbon: from the rim, hop once and take it.
    let tinWork = false, cupHop = false, pitHop = false, cupHold = false;
    if (!M.cleared) {
      // The cold-tea pit: the floor stops at the tea bed's left edge and the teacup's rim stands beyond it. Jump a little before the edge
      // (a plain full jump, no flutter) and land on the rim; the cup ribbon is taken from there (cupHop), then the pair runs off the rim's
      // right end onto the raft and hops from it to the spout.
      const bedE = BB.ent('teaBed');
      if (bedE && p.grounded && p.y > -0.01 && p.x < bedE.x0 + 0.4 && p.x >= bedE.x0 - cfg.pitTrig) pitHop = true;
      const tin = BB.ent('tin');
      if (tin && !tin.open && p.x > tin.x0 - 0.1 && p.x < tin.x1 + 0.1 && p.y >= tin.y1 - 0.01) {
        tinWork = true; input.right = false; input.axisX = 0; input.throwBtn = false;
        if (!p.grounded && p.vy < 0) input.axisY = 1;
      }
      // The three swinging cups over the pit (cupA 1.9, cupH 3.0 with r1, cupC 2.4): from the tipping rim the pair hops to cupA, then to cupH,
      // then drops to cupC and walks off it to the first spout. A cup's x is a pure function of time (its centre cx, phase, the tuning's
      // amplitude and period), so the bot predicts where the next cup will be when a jump lands and takes off only when it covers the pair's
      // x by cupMargin; it stands still (no Right) until then, and during a hop it holds no Right so the landing x is the takeoff x.
      if (p.x > 333 && p.x < 342.5) {
        const CUPN = BB.tuning.cup, T = BB.tuning, bpm = T.beat.bpmByLevel['1'];
        const period = CUPN.swingBeats * 60 / bpm, KLPT = T.body.heightKL / T.v3.size.pairHeightPt, RUN_KLS = T.run.speedPtS * KLPT;
        const apexH = T.jump.heightPt * KLPT, tA = T.jump.topS, gF = T.jump.gravityRisePtS2 * T.jump.fallGravityMult * KLPT;
        const tLandS = (d) => tA + Math.sqrt(2 * (apexH - d) / gF);   // seconds from takeoff to the descending crossing of a surface d above the takeoff height
        const cupAt = (e, t) => e.cx + CUPN.swingAmpKL * Math.sin(2 * Math.PI * t / period + e.phase);
        const NEXT = { cupT: 'cupA', cupA: 'cupH', cupH: 'cupC' };
        const stand = ['cupT', 'cupA', 'cupH', 'cupC'].find((id) => { const e = BB.ent(id); return e && p.grounded && Math.abs(p.y - e.y1) < 0.03 && p.x > e.x0 && p.x < e.x1; });
        if (stand === 'cupH') {
          // Down from the highest cup: walk off its right end onto cupC. Simulate the walk (the pair runs at the run speed while the cup
          // sways under it), find when it leaves the rim, add the short fall, and go only if cupC covers where it lands; else wait.
          const hE = BB.ent('cupH'), cE = BB.ent('cupC'), run = RUN_KLS, dtS = 1 / 120, fallS = Math.sqrt(2 * (hE.y1 - cE.y1) / gF);
          let go = false;
          for (let kk = 1; kk <= 480 && !go; kk++) {
            const tt = st.t + kk * dtS, px = p.x + run * kk * dtS + (cupAt(hE, tt) - cupAt(hE, st.t)), edge = cupAt(hE, tt) + CUPN.widthKL * 0.5;
            if (px >= edge) { go = Math.abs(cupAt(cE, tt + fallS) - (px + run * fallS)) <= CUPN.widthKL * 0.5 - cfg.cupMargin; break; }
          }
          if (!go) cupHold = true;
        } else if (stand && NEXT[stand]) {
          const nx = BB.ent(NEXT[stand]);
          const d = nx.y1 - p.y, ok = apexH - d > 0.15;
          const tl = st.t + tLandS(d);
          const cov = ok && Math.abs(cupAt(nx, tl) - p.x) <= CUPN.widthKL * 0.5 - cfg.cupMargin;
          if (stand === 'cupT' && p.x < cfg.cupStandX) { /* keep running right along the rim */ }
          else {
            cupHold = true; if (cov) cupHop = true;
            // Standing on a cup the next one can never reach (the pair landed at the far end of this rim): nudge toward where the next cup will be.
            if (!cov && ok) { const tx = cupAt(nx, tl); if (Math.abs(tx - p.x) > 0.5) M.cupNudge = tx > p.x ? 1 : -1; }
          }
        } else if (stand === 'cupC') { /* walk off its right end */ }
        else if (!p.grounded && p.y > 1.2 && M.cupAir) cupHold = true;   // in the air between cups: no Right
        if (cupHop) M.cupAir = true;
        if (p.grounded) M.cupAir = !!cupHop;
        if (cupHold) {
          input.right = false; input.axisX = 0; input.throwBtn = false;
          if (M.cupNudge && M.frame % 40 < 6) { if (M.cupNudge > 0) input.right = true; else input.left = true; }   // short pulses: the walk is slow, the rim is narrow
        }
        M.cupNudge = 0;
      }
    }
    if (M.cleared) { /* tail */ }
    else if (p.grounded) {
      M.flight = null;               // landed (or never left): the flight is over
      M.jumpLeft = 0;
      // Long gap ahead: swap once so Bobbin leads (the flutter needs him).
      const gap = st.ahead.find((o) => isLongGap(o) && o.x - p.x >= 0 && o.x - p.x <= cfg.swapDist);
      if (gap && p.leader !== 'bobbin' && gap.x - p.x <= cfg.swapDist && M.frame - M.lastSwapFrame > 60) {
        input.swap = true; M.lastSwapFrame = M.frame;
      }
      // Takeoff: a long gap uses the long trigger so the flight starts right at its edge.
      let near = null;
      const lidE = BB.world().ents.find((o) => o.k === 'rollLid');
      for (const o of st.ahead) {
        if (!SHORT.includes(o.kind)) continue;
        if (roomOn && o.kind === 'wall') continue;   // a lock-room's walls are not jumped
        if (o.kind === 'wall' && BB.ent('sack') && BB.ent('sack').state === 'fight') continue;   // nor the arena's
        if (lidE && o.kind === 'hazard' && Math.abs(o.x - lidE.x0) < 0.01) continue;   // the lid is ducked, not jumped
        if (o.kind === 'ledge' && Math.abs(o.width - BB.tuning.cup.widthKL) < 1e-6) continue;   // a swinging cup: the cup logic above hops them
        const bedE2 = BB.ent('teaBed');
        if (bedE2 && o.x > bedE2.x0 - 0.1 && o.x < bedE2.x1 - 0.1 && p.x > bedE2.x0 - 1.0) continue;   // the cup and the raft: the pit has its own moves
        const d = o.x - p.x;
        const t = isLongGap(o) ? cfg.longTrig : cfg.trig;
        if (d >= -0.3 && d <= t) { near = o; break; }
      }
      if (lidWait) near = null;
      if (cupHold) near = null;
      if (tinWork || cupHop || pitHop) { near = null; input.jump = true; M.jumpLeft = cfg.hold - 1; }
      if (!near && hopSack) input.jump = true;   // a hop clears the dune's sink timer
      if (near) {
        const long = isLongGap(near);
        M.flight = long ? { long: true, flutDone: false } : null;
        M.jumpLeft = (long ? cfg.longHold : cfg.hold) - 1;
        input.jump = true;
      }
    } else {
      // In the air: keep jump held for the planned length, and flutter once near the apex on a long flight.
      if (M.jumpLeft > 0) { input.jump = true; M.jumpLeft--; }
      if (M.flight && M.flight.long && !M.flight.flutDone && p.leader === 'bobbin' && p.fluttersLeft > 0 && Math.abs(p.vy) <= cfg.flutVy) {
        input.special = true; M.flight.flutDone = true;
      }
    }

    BB.setInput(input);
    BB.advance(1);
    M.frame++;
    const after = BB.state();
    for (const o of after.ahead) {
      const key = o.kind + '@' + o.x.toFixed(2);
      if (!M.maps[key]) M.maps[key] = { kind: o.kind, x: o.x, width: o.width, top: o.top, firstSeenFrame: M.frame };
    }
    if (after.hush.active && !M.hushPrev) {
      M.events.push({ f: M.frame, t: +after.t.toFixed(3), type: 'hush-on', x: +after.player.x.toFixed(2), hushX: +after.hush.x.toFixed(2) });
      if (!M.hushFirst) M.hushFirst = { f: M.frame, t: +after.t.toFixed(3), x: +after.player.x.toFixed(2) };
    }
    M.hushPrev = after.hush.active;
    if (after.hush.active) {
      const dh = Math.abs(after.player.x - after.hush.x);
      if (M.minHushDist === null || dh < M.minHushDist) M.minHushDist = dh;
    }
    for (const o of after.thrown || []) {
      if (typeof o.distance === 'number' && (M.throwMaxDist === null || o.distance > M.throwMaxDist)) M.throwMaxDist = o.distance;
    }
    for (; M.evSeen < BB.events.length; M.evSeen++) {
      const e = BB.events[M.evSeen];
      if (e.type === 'scoop' && M.prevHeld) M.scoopWhileHeld++;
      if (e.type !== 'sfx' && e.type !== 'caption') {
        M.events.push({ f: M.frame, t: +e.t.toFixed(3), type: e.type, data: e.data, x: +p.x.toFixed(2) });
      }
    }
    if (cfg.traceFrom !== undefined && after.player.x >= cfg.traceFrom && after.player.x <= cfg.traceTo) {
      const q = after.player;
      M.trace.push([M.frame, +q.x.toFixed(2), +q.y.toFixed(2), +q.vx.toFixed(2), +q.vy.toFixed(2), q.grounded ? 1 : 0, q.fluttersLeft, q.leader[0], input.jump ? 1 : 0, input.special ? 1 : 0, input.right ? 1 : 0, input.swap ? 1 : 0, input.axisX, input.throwBtn ? 1 : 0, +(q.stick||0).toFixed(2)]);
    }
    if (after.cleared && !M.cleared) { M.cleared = true; M.tailLeft = cfg.tail; }
    M.prevHeld = after.held;
    if (after.restarts > M.lastRestarts) {
      M.deaths.push({ f: M.frame, t: +after.t.toFixed(2), x: +p.x.toFixed(2), together: p.together, flutters: p.fluttersLeft, leader: p.leader });
      M.lastRestarts = after.restarts;
      M.flight = null; M.jumpLeft = 0;
    }
  }
  const s = BB.state();
  return {
    frame: M.frame, t: +s.t.toFixed(3), x: +s.player.x.toFixed(2), cleared: M.cleared, tailDone: M.cleared && M.tailLeft <= 0,
    cogs: s.cogs, ribbons: s.ribbons, restarts: s.restarts, screen: s.screen,
    minHushDist: M.minHushDist, throwMaxDist: M.throwMaxDist, scoopWhileHeld: M.scoopWhileHeld,
  };
}

function routeSummary() {
  const M = window.__route;
  return { maps: Object.values(M.maps).sort((a, b) => a.x - b.x), events: M.events, deaths: M.deaths, hushFirst: M.hushFirst, trace: M.trace };
}

async function main() {
  const scoutMode = process.argv.includes('--scout');
  const cfg = { ...DEFAULT_CFG };
  const over = process.argv.find((a) => a.startsWith('--cfg='));
  if (over) Object.assign(cfg, JSON.parse(over.slice(6)));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  await page.goto(INDEX_URL, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.BB === 'object' && window.BB !== null, null, { timeout: 5000 });
  await page.evaluate(() => { window.__route = null; BB.start(1, { testMode: true }); BB.recordInputs(true); });
  let res = null;
  while (true) {
    res = await page.evaluate(routeChunk, { frames: CHUNK, cfg });
    if ((res.cleared && res.tailDone) || res.frame >= CAP_FRAMES) break;
  }
  const summary = await page.evaluate(routeSummary);
  const log = await page.evaluate(() => BB.recordedLog());
  if (scoutMode) {
    fs.mkdirSync(SCRATCH, { recursive: true });
    fs.writeFileSync(path.join(SCRATCH, 'scout.json'), JSON.stringify({ res, summary }, null, 1));
    console.log(JSON.stringify({ res, deaths: summary.deaths.length, errors: errors.slice(0, 5) }));
  } else {
    fs.writeFileSync(ROUTE_PATH, JSON.stringify(log));
    console.log(JSON.stringify({ res, frames: log.frames, deaths: summary.deaths.length, errors: errors.slice(0, 5) }));
    const check = await verifyLog(browser, log, res);
    console.log(JSON.stringify({ verify: check }));
  }
  await browser.close();
}

// Replays the saved log in a fresh page the way test 17 does (start, replayInputs, advance log.frames steps).
// BB.replayInputs runs the whole log inside the call (the state is already at the end afterwards), so the
// clear frame is read from the clear event's sim time (t * 60), not from a per-step scan.
async function verifyLog(browser, log, recorded) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await page.goto(INDEX_URL, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.BB === 'object' && window.BB !== null, null, { timeout: 5000 });
  const r = await page.evaluate(({ log }) => {
    BB.start(1, { testMode: true });
    BB.replayInputs(log);
    for (let i = 0; i < log.frames; i++) BB.advance(1);
    const clear = BB.events.find((e) => e.type === 'clear');
    const s = BB.state();
    return {
      frames: log.frames, clearFrame: clear ? Math.round(clear.t * 60) : -1,
      cogs: s.cogs, ribbons: s.ribbons, t: +s.t.toFixed(3), x: +s.player.x.toFixed(2),
    };
  }, { log });
  await page.close();
  return {
    ok: r.clearFrame > 0 && r.clearFrame <= r.frames && r.cogs === recorded.cogs && r.ribbons === recorded.ribbons,
    clearFrame: r.clearFrame, frames: r.frames,
    cogs: r.cogs, cogsRecorded: recorded.cogs, ribbons: r.ribbons, ribbonsRecorded: recorded.ribbons, x: r.x,
  };
}

module.exports = { routeChunk, routeSummary, launchBrowser, INDEX_URL, CAP_FRAMES, CHUNK, DEFAULT_CFG };

if (require.main === module) {
  main().catch((e) => { console.error('record-route failed:', e); process.exit(1); });
}
