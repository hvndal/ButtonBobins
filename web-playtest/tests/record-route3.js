// Records a Level 3 ("Toast of the Town") route through the BB API only (no engine internals, no god mode, no hand edits).
//
// Usage (from the repo root):
//   node web-playtest/tests/record-route3.js                 record the route and write tests/route3.json
//   node web-playtest/tests/record-route3.js --scout         run the bot and dump events and a trace to the scratchpad (no route file)
//   node web-playtest/tests/record-route3.js --cfg='{"k":1}' override bot tuning fields for one run
//
// The bot reads BB.state(), BB.world() and BB.ent() each step (test mode), picks inputs, calls BB.setInput, then BB.advance(1).
// It picks the Pepper Mill from the title card's Pocket, pounces the pot lids for pips, breaks the crumb wall with an EX
// (double-tap Throw), shoots the bunnies, plants in front of Ol' Crackle and dodges the toast mortars, rides the egg timer
// jumping his cord whip, then at the stove knocks the crumb tray down with a cube, rides an egg cup up and Headbutt Dashes the knots.

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const PLAYTEST_DIR = path.resolve(__dirname, '..');
const TESTS_DIR = __dirname;
const INDEX_URL = pathToFileURL(path.join(PLAYTEST_DIR, 'index.html')).href;
const ROUTE_PATH = path.join(TESTS_DIR, 'route3.json');
const SCRATCH = '/tmp/claude-0/s/310881475680/scratchpad';
const CAP_FRAMES = (process.env.CAPF ? +process.env.CAPF : 420 * 120);
const CHUNK = 600;

const DEFAULT_CFG = {
  hold: 70,          // frames of jump held
  lidLead: 1.3,      // KL before a lid at which the bot jumps
  wallStand: 1.8,    // KL from the crumb wall at which the bot plants for the EX
  engageKL: 3.6,     // KL ahead at which a bunny stops the bot
  engageMaxF: 500,
  a1Goal: 4.2,       // where in arena 1 (KL from its left edge) the bot plants
  a3Goal: 3.6,       // where at the stove the bot plants in the stand phase
  dodgeR: 2.15,      // KL from a mortar's target the bot gets clear of
  lateFrac: 0.5,     // fraction of a mortar's flight after which the bot dodges
  whipLead: 0.15,    // seconds before the whip goes live at which the bot jumps
  trace: null,
};

async function launchBrowser() {
  const { chromium } = require('playwright');
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); }
}

// Runs inside the page. Self-contained: it may only use `window.BB` and its arguments.
function routeChunk({ frames, cfg }) {
  const NONE = { left: false, right: false, down: false, up: false, jump: false, special: false, throwBtn: false, swap: false, pause: false, axisX: 0, axisY: 0 };
  if (!window.__route) {
    window.__route = { frame: 0, jumpLeft: 0, cleared: false, events: [], evSeen: 0, deaths: [], lastRestarts: 0, engage: {}, trace: [], lidDone: {}, exF: -1, tapF: -1, cubeF: 0, throwF: -1, hopF: -1, spec: 0, why: '', rideTap: 0, pocketF: 0 };
  }
  const M = window.__route;
  const A = window.BB_L3;
  for (let k = 0; k < frames; k++) {
    if (M.cleared) break;
    const st = BB.state();
    const p = st.player;
    const w = BB.world().ents;
    const input = { ...NONE };
    const alive = (o) => !o.dead && !o.hidden && o.x0 > -1e5;
    const byId = (id) => w.find((o) => o.id === id);
    const why = (s) => { M.why = s; };

    // Cards: pick the Pepper Mill (Right once, then Jump), skip the rest with Jump presses.
    if (st.card) {
      const f = st.card.frame;
      if (st.card.kind === 'title') {
        if (f >= 2 && f < 6 && st.card.sel < 1) input.right = true;
        else if (f >= 70 && f % 6 < 3) input.jump = true;
      } else if (f >= 70 && f % 6 < 3) input.jump = true;
      BB.setInput(input); BB.advance(1); M.frame++;
      continue;
    }
    if (st.screen === 'clear' || st.cleared) { M.cleared = true; break; }

    const cr = BB.ent('crackle');
    const facingR = p.facing === 'right';
    const tray = BB.ent('tray'), timer = BB.ent('timer');
    const PS = BB.tuning.combat.crackle.pursuit;
    const freed = cr.state === 'freed';
    const mort = ['mortar0', 'mortar1', 'mortar2'].map((id) => BB.ent(id)).filter((m) => m && (m.state === 'fly' || m.state === 'blast'));

    if (p.grounded) { M.jumpLeft = 0; }
    else if (M.jumpLeft > 0) { input.jump = true; M.jumpLeft--; }

    // Dodge: a mortar takes mortarFlightS to land where the pair stood, so wait until it is about to land (so the slots that fire
    // after it do not aim at the new spot), then step clear of its target to the side with room, inside [lo, hi].
    const FL = BB.tuning.combat.crackle.volley.mortarFlightS;
    const dodge = (lo, hi, goal) => {
      let dir = 0;
      for (const m of mort) {
        if ((m.state === 'blast' || m.t >= FL * cfg.lateFrac) && Math.abs(p.x - m.tx) < cfg.dodgeR) {
          const roomR = hi - m.tx, roomL = m.tx - lo;
          dir = roomR >= roomL ? 1 : -1;
          break;
        }
      }
      if (dir === 0 && mort.length === 0 && M.goalDone !== true) {
        if (p.x < goal - 0.25) dir = 1; else if (p.x > goal + 0.25) dir = -1; else M.goalDone = true;
      }
      if (dir > 0) input.right = true; else if (dir < 0) { input.left = true; input.axisX = -1; }
      else if (!facingR && mort.every((m) => Math.abs(p.x - m.tx) >= cfg.dodgeR)) input.right = true;
      return dir;
    };

    if (cr.state === 'sleep' && p.x < A.A1 + 0.2) {
      // ---- the counter path ----
      const lids = w.filter((o) => o.k === 'l3lid' && alive(o)).sort((a, b) => a.x0 - b.x0);
      const wall = byId('exwall');
      const wallUp = wall && alive(wall);
      // enemies ahead
      let engaged = null;
      for (const o of w) {
        if (o.k !== 'l2bun' || !alive(o)) continue;
        const dx = o.x0 - p.x;
        if (dx < -0.2 || dx > cfg.engageKL || Math.abs(o.y0 - p.y) > 1.0) continue;
        const n = (M.engage[o.id] || 0);
        if (n > cfg.engageMaxF) continue;
        M.engage[o.id] = n + 1;
        engaged = o; break;
      }
      const lidNext = lids.find((o) => o.x1 > p.x - 0.1 && !M.lidDone[o.id]);
      if (p.grounded && lidNext && p.y > lidNext.y1 - 0.05 && p.x > lidNext.x0 && p.x < lidNext.x1) M.lidDone[lidNext.id] = true;   // standing on it: done
      if (wallUp && p.x >= wall.x0 - cfg.wallStand - 0.3 && p.x < wall.x0) {
        // plant and double-tap Throw (the EX)
        why('wall');
        if (M.exF < 0 && st.purr.banked >= 1) M.exF = 0;
        if (M.exF >= 0) { if (M.exF === 0 || M.exF === 12) input.throwBtn = true; M.exF++; if (M.exF > 40) M.exF = -1; }
        input.axisX = 0.0;
        if (p.x < wall.x0 - cfg.wallStand) input.right = true;
        if (st.purr.banked < 1) input.right = false;
      } else if (engaged) {
        why('bun');
        input.axisX = 0.2; input.throwBtn = true;
      } else {
        input.right = true;
        if (lidNext && p.grounded && lidNext.x0 - p.x <= cfg.lidLead && lidNext.x0 - p.x > -0.1) { input.jump = true; M.jumpLeft = cfg.hold; why('lid'); }
        if (!p.grounded && lidNext && p.vy < 0 && p.x > lidNext.x0 - 0.2 && p.x < lidNext.x1 + 0.2 && p.y > lidNext.y1 + 0.25) { input.axisY = 1; input.down = true; why('pounce'); }
      }
    } else if (cr.state === 'fight' || (cr.state === 'trans' && cr.phase === 2 && p.x < A.A1 + 12)) {
      // ---- arena 1: plant, fire, dodge ----
      const lo = A.A1 + 0.8, hi = A.BODY1 - 1.0;
      if (cr.state === 'trans') {
        // between phases: walk to the timer's middle and climb on when it shows
        const tx = A.A1 + 1.0;
        why('trans');
        if (!timer.hidden) {
          if (p.grounded && Math.abs(p.x - tx) < 0.5) { input.jump = true; M.jumpLeft = cfg.hold; }
        }
        if (p.x > tx + 0.3) { input.left = true; input.axisX = -1; } else if (p.x < tx - 0.3) input.right = true;
      } else {
        why('fight');
        dodge(lo, hi, A.A1 + cfg.a1Goal);
        if (cr.x0 - p.x <= 5.2) input.throwBtn = true;
      }
    } else if (cr.state === 'pursuit' || (cr.state === 'trans' && cr.phase === 2)) {
      // ---- Hot Pursuit: ride the timer, jump the whip ----
      const onTimer = p.grounded && timer && !timer.hidden && p.x > timer.x0 && p.x < timer.x1 && Math.abs(p.y - timer.y1) < 0.1;
      if (!onTimer) {
        why('mount');
        const tx = timer && !timer.hidden ? (timer.x0 + timer.x1) / 2 : p.x;
        if (p.grounded && timer && !timer.hidden && Math.abs(p.x - tx) < 2.2 && p.y < 0.5) { input.jump = true; M.jumpLeft = cfg.hold; }
        if (p.x > tx + 1.0) { input.left = true; input.axisX = -1; } else if (p.x < tx - 1.0) input.right = true;
      } else {
        why('ride');
        // stay on the front half of the timer: it runs a little faster than the pair, and a jump leaves it behind
        if (p.x < timer.x1 - 1.6) input.right = true;
        input.throwBtn = true;
        if (cr.wph === 1 && cr.wp >= PS.whipTellS - cfg.whipLead) { input.jump = true; M.jumpLeft = cfg.hold; why('whip'); }
      }
      if (!p.grounded && timer && !timer.hidden && cr.state === 'pursuit') input.right = true;   // keep up with the timer in the air
    } else if (cr.state === 'stand' || (cr.state === 'trans' && cr.phase === 3)) {
      const cupA = BB.ent('cupA'), cupB = BB.ent('cupB');
      // Cross a cup that is in the way: a hop when it is just ahead (dir +1 right, -1 left) and the pair is on the floor.
      const crossJump = (dir) => {
        if (!p.grounded || p.y > 0.5) return;
        for (const c of [cupA, cupB]) {
          const d = dir > 0 ? c.x0 - p.x : p.x - c.x1;
          if (d > -0.2 && d < 0.6) { input.jump = true; M.jumpLeft = 14; return; }
        }
      };
      if (p.x < A.A3 + 0.2) {
        why('enter');
        input.right = true;
      } else if (cr.phase === 2) {
        // ---- the stove, still Phase 2: plant just right of the cups and shoot ----
        why('stand2');
        const d = dodge(A.A3 + 3.4, A.BODY3 - 1.0, A.A3 + cfg.a3Goal);
        if (d > 0 || (d === 0 && !M.goalDone && p.x < A.A3 + cfg.a3Goal)) crossJump(1);
        if (cr.x0 - p.x <= 5.2) input.throwBtn = true;
      } else {
        // ---- Phase 3, The Lever: cube down the tray, ride a cup, dash the knots ----
        const cubeId = 'cubeS1', cube = BB.ent(cubeId);
        const bowlX = A.A3 + 0.8;
        const trayUp = tray && tray.state === 'up';
        const heldCube = st.held && st.held.id === cubeId;
        const high = cupB.y1 > 3.7 && cupB.state !== 'down';
        const onCup = p.grounded && p.x > cupB.x0 && p.x < cupB.x1 && Math.abs(p.y - cupB.y1) < 0.1;
        if (p.headbutt && p.headbutt.phase !== 'none') {
          why('lunge');   // let the dash run: steering would cancel it
          if (facingR) input.right = true;
        } else if (onCup && high) {
          why('dash');
          if (!facingR) input.right = true;
          else if (p.headbutt && p.headbutt.phase === 'none') input.special = true;
        } else if (onCup && M.cubeThrown && cupB.state !== 'idle') {
          why('ridecup');   // the cup is rising: stand still and let it carry the pair
        } else if (onCup && M.cubeThrown) {
          why('spring');
          if (M.hopF < 0 || M.frame - M.hopF > 60) { input.jump = true; M.jumpLeft = 10; M.hopF = M.frame; }
          if (!facingR) input.right = true;
        } else if (M.cubeThrown && !p.grounded && p.y > 0.9 && p.vy < 0 && p.x > cupB.x0 && p.x < cupB.x1 && cupB.state === 'idle') {
          input.axisY = 1; input.down = true; why('spring');
        } else if (M.cubeThrown && !p.grounded && cupB.state !== 'idle' && cupB.state !== 'down') {
          // bounced off the cup: drift back over its middle and land on it as it rises
          why('rise');
          const mid = (cupB.x0 + cupB.x1) / 2;
          if (p.x > mid + 0.1) { input.left = true; input.axisX = -1; } else if (p.x < mid - 0.3) input.right = true;
        } else if (M.cubeThrown && p.grounded && p.y < 0.5 && p.x > cupB.x1 - 0.1 && M.frame - M.cubeThrown > 60) {
          why('back');
          input.left = true; input.axisX = -1; crossJump(-1);
        } else if (!M.cubeThrown) {
          // fetch the cube, throw it at the tray when it is up
          why('cube');
          if (!heldCube) {
            const cx = (cube.x0 + cube.x1) / 2 - 0.1;
            if (p.y > 0.5 && p.grounded) { input.left = true; input.axisX = -1; }
            else if (Math.abs(p.x - cx) > 0.2) { if (p.x < cx) { input.right = true; crossJump(1); } else { input.left = true; input.axisX = -1; crossJump(-1); } }
            else { input.axisY = 1; input.down = true; }
          } else if (p.x > bowlX + 0.9) { input.left = true; input.axisX = -1; crossJump(-1); }
          else if (!facingR) input.right = true;
          else if (trayUp) { input.throwBtn = true; M.cubeThrown = M.frame; }
        } else {
          // the tray is down: up onto cupA, across to cupB, hop and pounce
          why('toCup');
          if (p.x < cupB.x0 + 0.3 || !p.grounded) { input.right = true; crossJump(1); }
          if (M.cubeThrown && M.frame - M.cubeThrown < 20) input.throwBtn = true;
        }
      }
    } else if (freed) {
      why('freed');
      input.right = true;
    } else {
      input.right = true;
    }

    BB.setInput(input);
    BB.advance(1);
    M.frame++;
    const after = BB.state();
    for (; M.evSeen < BB.events.length; M.evSeen++) {
      const e = BB.events[M.evSeen];
      if (['sfx', 'caption', 'damage', 'slot-glow', 'shot'].indexOf(e.type) < 0) M.events.push({ f: M.frame, t: +e.t.toFixed(2), type: e.type, data: e.data, x: +p.x.toFixed(2), y: +p.y.toFixed(2) });
    }
    if (cfg.trace && M.frame >= cfg.trace[0] && M.frame <= cfg.trace[1]) {
      const q = after.player;
      M.trace.push([M.frame, +q.x.toFixed(2), +q.y.toFixed(2), +q.vy.toFixed(2), q.grounded ? 1 : 0, input.jump ? 1 : 0, input.right ? 1 : (input.left ? -1 : 0), input.throwBtn ? 1 : 0, input.special ? 1 : 0, input.axisY ? 1 : 0, M.why || '', (() => { const cb = BB.ent('cupB'); return cb ? +cb.y1.toFixed(2) + cb.state : ''; })()]);
    }
    M.why = '';
    if (after.cleared) M.cleared = true;
    if (after.restarts > M.lastRestarts) {
      M.deaths.push({ f: M.frame, t: +after.t.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2) });
      M.lastRestarts = after.restarts; M.jumpLeft = 0; M.dashed = 0; M.cubeThrown = false; M.hopF = -1; M.exF = -1;
    }
  }
  const s = BB.state();
  const c = BB.ent('crackle');
  return { crackle: c ? { hp: Math.round(c.hp), state: c.state, phase: c.phase, knots: c.knots, x0: c.x0 } : null, ammo: s.gun ? s.gun.ammo : null, frame: M.frame, t: +s.t.toFixed(3), x: +s.player.x.toFixed(2), y: +s.player.y.toFixed(2), cleared: M.cleared, cogs: s.cogs, ribbons: s.ribbons, restarts: s.restarts, screen: s.screen, bells: s.bells, hits: s.hits, banked: s.purr && s.purr.banked };
}

function routeSummary() {
  const M = window.__route;
  return { events: M.events, deaths: M.deaths, trace: M.trace };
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
  await page.evaluate(() => { window.__route = null; BB.start(3, { testMode: true }); BB.recordInputs(true); });
  let res = null;
  while (true) {
    res = await page.evaluate(routeChunk, { frames: CHUNK, cfg });
    if (process.argv.includes('--progress')) console.log(JSON.stringify(res));
    if (res.cleared || res.frame >= CAP_FRAMES) break;
  }
  const summary = await page.evaluate(routeSummary);
  const log = await page.evaluate(() => BB.recordedLog());
  if (scoutMode) {
    fs.mkdirSync(SCRATCH, { recursive: true });
    fs.writeFileSync(path.join(SCRATCH, 'scout3.json'), JSON.stringify({ res, summary }, null, 1));
    console.log(JSON.stringify({ res, deaths: summary.deaths, errors: errors.slice(0, 5) }));
  } else {
    if (!res.cleared) { console.log(JSON.stringify({ res, deaths: summary.deaths, errors: errors.slice(0, 5), note: 'not cleared; route not written' })); await browser.close(); process.exit(1); }
    fs.writeFileSync(ROUTE_PATH, JSON.stringify(log));
    console.log(JSON.stringify({ res, frames: log.frames, deaths: summary.deaths.length, errors: errors.slice(0, 5) }));
    const check = await verifyLog(browser, log, res);
    console.log(JSON.stringify({ verify: check }));
  }
  await browser.close();
}

async function verifyLog(browser, log, recorded) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await page.goto(INDEX_URL, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.BB === 'object' && window.BB !== null, null, { timeout: 5000 });
  const r = await page.evaluate(({ log }) => {
    BB.start(3, { testMode: true });
    BB.replayInputs(log);
    for (let i = 0; i < log.frames; i++) BB.advance(1);
    const clear = BB.events.find((e) => e.type === 'clear');
    const s = BB.state();
    return { frames: log.frames, clearFrame: clear ? Math.round(clear.t * 120) : -1, cogs: s.cogs, ribbons: s.ribbons, t: +s.t.toFixed(3), x: +s.player.x.toFixed(2), cleared: s.cleared };
  }, { log });
  await page.close();
  return { ok: r.cleared && r.cogs === recorded.cogs, ...r, cogsRecorded: recorded.cogs };
}

module.exports = { routeChunk, routeSummary, launchBrowser, INDEX_URL, CAP_FRAMES, CHUNK, DEFAULT_CFG };

if (require.main === module) {
  main().catch((e) => { console.error('record-route3 failed:', e); process.exit(1); });
}
