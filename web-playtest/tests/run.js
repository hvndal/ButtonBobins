#!/usr/bin/env node
'use strict';
/*
 * Acceptance tests for the browser playtest (web-playtest/SPEC.md, "Acceptance tests").
 *
 *   node web-playtest/tests/run.js            all 58 tests
 *   node web-playtest/tests/run.js --only 3,4,17
 *
 * Writes tests/report.md and tests/screenshots/*.png. Exit code 1 if any test fails.
 * Only the test hook (window.BB, SPEC "Test hook"), window.BB_t / BB_STRINGS (strings.js)
 * and the data-testid ids (SPEC "DOM contract") are used. Nothing reads game.js or level1.js.
 *
 * A check the contract cannot express FAILS with a "GAP:" message. It never passes silently.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const TESTS_DIR = __dirname;
const PLAYTEST_DIR = path.resolve(TESTS_DIR, '..');
const INDEX_URL = pathToFileURL(path.resolve(PLAYTEST_DIR, 'index.html')).href;
const ROUTE_PATH = path.resolve(TESTS_DIR, 'route1.json');
const ROUTE99_PATH = path.resolve(TESTS_DIR, 'route99.json');
const SHOT_DIR = path.resolve(TESTS_DIR, 'screenshots');
const REPORT_PATH = path.resolve(TESTS_DIR, 'report.md');
const FALLBACK_EXE = '/opt/pw-browsers/chromium';
const LANDSCAPE = { width: 844, height: 390 };
const PORTRAIT = { width: 390, height: 844 };
// The physics rate comes from the shared numbers file, never a literal. HZ is fixed steps a second, DT one step in seconds,
// K the steps in one 60 Hz reference frame (tuning.json counts every *Frames figure in those). Step-exact assertions run on
// real steps and use K to turn a *Frames figure into the steps it means.
const TUNING_JSON = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'tuning', 'tuning.json'), 'utf8'));
const HZ = TUNING_JSON.physics.fixedHz;
const K = HZ / TUNING_JSON.physics.frameRefHz;
const DT = 1 / HZ;
const TEST_TIMEOUT_MS = 120000;
const ROUTE_TIMEOUT_MS = 480000; // route replays: up to 5 min of steps each, several per test

// SPEC "Acceptance tests" tolerances.
const APEX_TOL = 0.03; // KL
const TIME_TOL = 0.01; // s
const SPEED_TOL = 0.05; // KL/s, for run and walk (SPEC Acceptance test 2).
// SPEC "Jump" table, simulated at the physics rate (120 Hz) with trapezoidal integration (tuning/simulate_jump.py).
// Superseded at 120 Hz: the 60 Hz table read 3.54 / 0.433 / 0.783 (float on), 3.52 / 0.4 / 0.733 (off), 1.37 / 0.2 / 0.417
// (hop); the shorter step moves the times by under one 60 Hz frame and the engine is unchanged in seconds.
const JUMP = {
  floatOn: { apex: 3.558, tApex: 0.442, air: 0.775, frames: 93 },
  floatOff: { apex: 3.52, tApex: 0.4, air: 0.725, frames: 87 },
  hop: { apex: 1.371, tApex: 0.208, air: 0.408, frames: 49 },
};

const NONE = Object.freeze({
  left: false, right: false, down: false, up: false, jump: false, special: false,
  throwBtn: false, swap: false, pause: false, axisX: 0,
});

// Pure helpers (no browser) -------------------------------------------------------

/*
 * trace: one entry per fixed step from the press step (f = 1) through the landing step, each
 *        {f, y, vy, g, air, apexY, apexT} taken from BB.state() after that step.
 * groundY: player.y on the last grounded step before the press.
 * Takeoff is the first step with y above groundY, so a one-step input latency does not shift
 * the count. frames = steps from takeoff to landing, both inclusive (simulate_jump.py
 * convention: airtime = frames / 60). Frame-based apex time = (apex step - takeoff + 1) / 60.
 * Engine-reported apexT and airtime are returned too, for the detail line only.
 */
function jumpMetrics(trace, groundY) {
  const engApexY = Math.max(...trace.map((r) => r.apexY));
  const engApexT = trace.find((r) => r.apexY === engApexY).apexT;
  let airMax = 0;
  for (const r of trace) if (r.air > airMax) airMax = r.air;
  const take = trace.findIndex((r) => r.y > groundY + 1e-6);
  if (take < 0) {
    return { apexKL: NaN, apexT: NaN, airtime: airMax, frames: 0, frameApexT: NaN, frameAirtime: NaN, frameApexKL: NaN, engApexY, engApexT };
  }
  const air = trace.slice(take);
  let apexY = -Infinity;
  let apexIdx = 0;
  air.forEach((r, i) => { if (r.y > apexY) { apexY = r.y; apexIdx = i; } });
  return {
    apexKL: engApexY - groundY,
    apexT: engApexT,
    airtime: airMax,
    frames: air.length,
    frameApexT: (apexIdx + 1) * DT,
    frameAirtime: air.length * DT,
    frameApexKL: apexY - groundY,
    engApexY,
    engApexT,
  };
}

// The log object has a `frames` number: the count of fixed steps it covers (SPEC, Test hook).
// That is the replay length. Replays stop at that length, or TAIL_STEPS after clear.
function logFrames(log) {
  if (!log || typeof log !== 'object' || Array.isArray(log)) return null;
  if (typeof log.frames === 'number' && Number.isFinite(log.frames)) return log.frames;
  return null;
}
const TAIL_STEPS = 2 * HZ; // keep replaying 2 s after clear, for sfx and text

function loadRoute(file, label) {
  const rpath = file || ROUTE_PATH;
  const name = label || 'route1.json';
  if (!fs.existsSync(rpath)) {
    return { ok: false, error: `${name} missing (${rpath}); it is produced by ${name === 'route1.json' ? 'record-route.js' : 'record-route99.js'}, not written yet` };
  }
  let log;
  try {
    log = JSON.parse(fs.readFileSync(rpath, 'utf8'));
  } catch (e) {
    return { ok: false, error: `${name} is not valid JSON: ${firstLine(e.message)}` };
  }
  const frames = logFrames(log);
  if (frames === null) {
    return { ok: false, error: `${name} has no \`frames\` number, which the log object must carry (SPEC, Test hook)` };
  }
  // A log recorded at 60 Hz is replayed by the engine with each entry held for HZ / log.fps steps (BB.replayInputs), so its
  // length in steps scales the same way.
  const steps = Math.round(frames * HZ / (log.fps || HZ));
  return { ok: true, log, len: steps, frames: steps };
}

const pass = (detail) => ({ pass: true, detail });
const fail = (detail) => ({ pass: false, detail });
function checkAll(items) {
  const bad = items.filter((i) => !i.ok).map((i) => i.msg);
  const good = items.filter((i) => i.ok).map((i) => i.msg);
  if (bad.length) return fail([...bad, ...(good.length ? ['ok: ' + good.join('; ')] : [])].join(' | '));
  return pass(good.join('; '));
}
const firstLine = (s) => String(s).split('\n')[0].slice(0, 300);
const oneLine = (s, n) => String(s).replace(/\s+/g, ' ').slice(0, n);

function withTimeout(promise, ms, label) {
  let timer;
  const t = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(label)), ms); });
  return Promise.race([promise, t]).finally(() => clearTimeout(timer));
}

// Browser helpers -----------------------------------------------------------------

const openCtx = new Set();
async function closeAll() {
  for (const c of openCtx) await c.close().catch(() => {});
  openCtx.clear();
}

async function launchBrowser() {
  const args = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'];
  try {
    return await chromium.launch({ args, timeout: 20000 });
  } catch (e1) {
    try {
      return await chromium.launch({ args, timeout: 20000, executablePath: FALLBACK_EXE });
    } catch (e2) {
      throw new Error(`browser launch failed. default: ${firstLine(e1.message)} | ${FALLBACK_EXE}: ${firstLine(e2.message)}`);
    }
  }
}

// Opens a context and page, loads index.html from file://, and optionally calls BB.start(1, {testMode:true}).
async function newGame(browser, o = {}) {
  const ctx = await browser.newContext({
    viewport: o.viewport || LANDSCAPE,
    deviceScaleFactor: o.dsf || 1,
    isMobile: true,
    hasTouch: true,
  });
  openCtx.add(ctx);
  await ctx.addInitScript(`window.__HZ = ${HZ}; window.__K = ${K};`);   // the physics rate, for the page-side helpers
  if (o.init) await ctx.addInitScript(o.init);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(INDEX_URL + (o.query || ''), { waitUntil: 'load' });
  try {
    await page.waitForFunction(() => typeof window.BB === 'object' && window.BB !== null, null, { timeout: 5000 });
  } catch (e) {
    throw new Error('window.BB not found (engine missing?)');
  }
  if (o.start !== false) {
    await page.evaluate((opts) => window.BB.start(1, opts), { testMode: true, ...(o.opts || {}) });
  }
  return { ctx, page, errors };
}

// Replays the route from a fresh run. cond: {kind:'none'} | {kind:'clear'} | {kind:'x', x} |
// {kind:'hushActive'} | {kind:'hushNear', d}. Replays at most route.len frames. While a replay runs
// setInput is ignored, so nothing here sets input during the replay.
async function replayUntil(page, route, cond, startOpts) {
  return page.evaluate(({ log, len, cond, tail, startOpts }) => {
    BB.start(1, startOpts || { testMode: true });
    BB.replayInputs(log);
    let seen = 0;      // only new events are scanned, so a long replay stays linear
    let clearAt = -1;  // step index of the first clear event
    const scanClear = () => {
      for (; seen < BB.events.length; seen++) if (BB.events[seen].type === 'clear' && clearAt < 0) clearAt = seen;
      return clearAt >= 0;
    };
    const pick = (s) => {
      if (cond.kind === 'clear') return scanClear();
      if (cond.kind === 'x') return s.player.x >= cond.x;
      if (cond.kind === 'hushActive') return !!s.hush.active;
      if (cond.kind === 'hushNear') return !!s.hush.active && Math.abs(s.player.x - s.hush.x) <= cond.d;
      return false;
    };
    let stepsAfterClear = -1; // counts up from the step that cleared; the replay stops at TAIL
    for (let i = 0; i < len; i++) {
      BB.advance(1);
      const s = BB.state();
      if (pick(s)) return { ok: true, n: i + 1, x: s.player.x, hushX: s.hush.x, hushActive: !!s.hush.active };
      if (stepsAfterClear < 0 && scanClear()) stepsAfterClear = 0;
      else if (stepsAfterClear >= 0 && ++stepsAfterClear >= tail) break;
    }
    const s = BB.state();
    return { ok: cond.kind === 'none' && clearAt >= 0, n: len, x: s.player.x, hushX: s.hush.x, hushActive: !!s.hush.active, cleared: clearAt >= 0 };
  }, { log: route.log, len: route.len, cond, tail: TAIL_STEPS, startOpts });
}

// Traces one jump from settled ground. mode 'full' holds jump until landing; 'tap3' holds 3 frames.
async function jumpProbe(page, mode) {
  return page.evaluate(({ mode, NONE, K }) => {
    let g = 0;
    while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
    for (let i = 0; i < 30; i++) BB.advance(1);
    const pre = BB.state();
    const ev0 = BB.events.length;
    const trace = [];
    BB.setInput({ ...NONE, jump: true });
    for (let f = 1; f <= 240 * K; f++) {
      if (mode === 'tap3' && f === 3 * K + 1) BB.setInput({ ...NONE });   // the tap is 3 reference frames
      BB.advance(1);
      const s = BB.state();
      trace.push({ f, y: s.player.y, vy: s.player.vy, g: s.player.grounded, air: s.player.airtime, apexY: s.player.apexY, apexT: s.player.apexT });
      if (f > 1 && s.player.grounded) break;
    }
    BB.setInput({ ...NONE });
    const bad = BB.events.slice(ev0).filter((e) => e.type === 'hit' || e.type === 'restart').map((e) => e.type);
    return { groundY: pre.player.y, groundedBefore: pre.player.grounded, trace, bad };
  }, { mode, NONE, K });
}

// Time checks use frame counts (frames * DT, apex step * DT), which is the simulate_jump.py
// definition. The hook's own apexT and airtime are reported in the detail line and flagged if
// they disagree with the frame counts by more than one frame; they do not decide the result.
function jumpItems(label, raw, exp) {
  const m = jumpMetrics(raw.trace, raw.groundY);
  const hookNote = (Math.abs(m.engApexT - m.frameApexT) > DT * 1.5 || Math.abs(m.airtime - m.frameAirtime) > DT * 1.5)
    ? ` NOTE hook disagrees with frames: hook apexT ${m.engApexT.toFixed(3)} airtime ${m.airtime.toFixed(3)}`
    : '';
  const landY = raw.trace.length ? raw.trace[raw.trace.length - 1].y : NaN;
  return [
    { ok: raw.groundedBefore === true, msg: `${label}: started grounded` },
    { ok: raw.bad.length === 0, msg: `${label}: ${raw.bad.length} hit/restart during jump` },
    { ok: Math.abs(landY - raw.groundY) <= 0.01, msg: `${label}: landed at y ${landY.toFixed(3)}, ground ${raw.groundY.toFixed(3)} (want the same, within 0.01; a shelf or ledge would fail here)` },
    { ok: Math.abs(m.frameApexKL - exp.apex) <= APEX_TOL, msg: `${label} apex ${m.frameApexKL.toFixed(3)} KL from the trace (want ${exp.apex} ±0.03); hook apexY ${m.engApexY.toFixed(3)}` },
    { ok: Math.abs(m.frameApexT - exp.tApex) <= TIME_TOL, msg: `${label} apex time ${m.frameApexT.toFixed(3)} s from ${Math.round(m.frameApexT * HZ)} steps (want ${exp.tApex} ±0.01)${hookNote}` },
    { ok: Math.abs(m.frameAirtime - exp.air) <= TIME_TOL, msg: `${label} airtime ${m.frameAirtime.toFixed(3)} s from ${m.frames} steps (want ${exp.air} ±0.01)${hookNote}` },
  ];
}

const PAD_INIT = `(() => {
  const mk = (o) => ({
    id: 'Test Pad (standard)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(),
    axes: [o.x || 0, o.y || 0, 0, 0],
    buttons: Array.from({ length: 17 }, (_, i) => { const on = (i === 0 && !!o.a) || (Array.isArray(o.btn) && o.btn.includes(i)); return { pressed: on, touched: on, value: on ? 1 : 0 }; }),
  });
  window.__pads = [mk({})];
  window.__padSet = (o) => { window.__pads = [mk(o)]; };
  navigator.getGamepads = function () { return window.__pads; };
})();`;

async function connectPad(page) {
  await page.evaluate(() => {
    const e = new Event('gamepadconnected');
    e.gamepad = window.__pads[0];
    window.dispatchEvent(e);
  });
}
const setPad = (page, o) => page.evaluate((o) => window.__padSet(o), o);

async function shotTo(page, name, out) {
  // Sprites from art.js must be loaded (or have failed) before a shot, so the screenshot shows the art.
  await page.evaluate(() => window.BB.artReady());
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  const file = path.join(SHOT_DIR, `${name}.png`);
  await page.screenshot({ path: file });
  const size = fs.statSync(file).size;
  if (!size) throw new Error(`${name}.png is empty`);
  out.push(`${name}.png (${size} B)`);
}

// Tests ----------------------------------------------------------------------------

// 1. Loads from file:// with zero console errors; title shows BB_t values.
async function t01(browser) {
  const { page, errors } = await newGame(browser, { start: false });
  await page.waitForSelector('[data-testid="screen-title"]', { state: 'visible', timeout: 5000 });
  await page.waitForTimeout(500);
  const info = await page.evaluate(() => {
    const t = document.querySelector('[data-testid="screen-title"]');
    const b = document.querySelector('[data-testid="btn-start"]');
    return {
      title: t ? t.textContent.replace(/\s+/g, ' ').trim() : null,
      start: b ? b.textContent.replace(/\s+/g, ' ').trim() : null,
      appName: window.BB_t('app.name'),
      pressToStart: window.BB_t('title.press_to_start'),
      titleKeys: Object.keys(window.BB_STRINGS.en).filter((k) => k.startsWith('title.')),
    };
  });
  const items = [
    { ok: errors.length === 0, msg: errors.length ? `errors: ${errors.slice(0, 3).join(' / ')}` : 'no console or page errors' },
    { ok: info.title !== null && info.title.includes(info.appName), msg: `title text contains app.name "${info.appName}"` },
    { ok: info.start === info.pressToStart, msg: `btn-start "${info.start}" = title.press_to_start "${info.pressToStart}"` },
    { ok: info.titleKeys.length > 0, msg: `catalog has title.* keys (${info.titleKeys.join(', ')})` },
  ];
  return checkAll(items);
}

// 2. Manual movement speeds: run 5.0 with the stick at full, walk 2.5 with it between the dead zone and 0.5, each 0.5 s
// after the input; no input stands still; Left runs the other way. (Rewritten from the auto-run test "run 5.0, trot 3.5,
// sprint 6.5": the intent, that the speed the player gets matches tuning, is kept; the speed states are gone.)
async function t02(browser) {
  const { page } = await newGame(browser);
  const m = await page.evaluate(({ NONE }) => {
    const settle = (n) => { for (let i = 0; i < n; i++) BB.advance(1); };
    const R = BB.tuning.run;
    const st = () => BB.state().player;
    const ev0 = BB.events.length;
    settle(2);                                    // the run starts on the first step (state() reads 0 before it)
    const x0 = st().x;
    settle(30);                                   // no input: stands still
    const idle = { vx: st().vx, dx: st().x - x0, gait: st().gait };
    BB.setInput({ ...NONE, right: true }); settle(30);
    const run = { vx: st().vx, gait: st().gait, t: BB.state().t };
    BB.setInput({ ...NONE }); settle(30);
    const stopped = st().vx;
    BB.setInput({ ...NONE, axisX: 0.3 }); settle(30);
    const walk = { vx: st().vx, gait: st().gait, stick: st().stick };
    BB.setInput({ ...NONE }); settle(30);
    BB.setInput({ ...NONE, right: true }); settle(30);
    BB.setInput({ ...NONE, left: true }); settle(30);
    const left = { vx: st().vx, facing: st().facing };
    BB.setInput({ ...NONE }); settle(30);
    const bad = BB.events.slice(ev0).filter((e) => e.type === 'hit' || e.type === 'restart').length;
    return { R, idle, run, stopped, walk, left, bad };
  }, { NONE });
  return checkAll([
    { ok: m.idle.vx === 0 && Math.abs(m.idle.dx) < 1e-9 && m.idle.gait === 'idle', msg: `no input for 0.5 s: vx ${m.idle.vx}, moved ${m.idle.dx.toFixed(4)} KL, gait ${m.idle.gait} (stands still)` },
    { ok: Math.abs(m.run.vx - m.R.runKLs) <= SPEED_TOL && m.run.gait === 'run', msg: `run ${m.run.vx.toFixed(3)} KL/s at t=${m.run.t.toFixed(2)} s (${m.R.runKLs} ±0.05, 0.5 s after Right), gait ${m.run.gait}` },
    { ok: m.stopped === 0, msg: `0.5 s after letting go: vx ${m.stopped}` },
    { ok: Math.abs(m.walk.vx - m.R.walkKLs) <= SPEED_TOL && m.walk.gait === 'walk' && m.walk.stick === 0.3, msg: `walk ${m.walk.vx.toFixed(3)} KL/s (${m.R.walkKLs} ±0.05, 0.5 s after the stick at 0.3), gait ${m.walk.gait}, stick ${m.walk.stick}` },
    { ok: Math.abs(m.left.vx + m.R.runKLs) <= SPEED_TOL && m.left.facing === 'left', msg: `Left: ${m.left.vx.toFixed(3)} KL/s, facing ${m.left.facing} (${-m.R.runKLs} ±0.05)` },
    { ok: m.bad === 0, msg: `${m.bad} hit/restart during the speed windows` },
  ]);
}

// 3. Full jump: apex float ON (default) and float OFF (apexFloat:false in test mode).
async function t03(browser) {
  const on = await newGame(browser);
  const rOn = await jumpProbe(on.page, 'full');
  const off = await newGame(browser, { opts: { apexFloat: false } });
  const rOff = await jumpProbe(off.page, 'full');
  return checkAll([
    ...jumpItems('float ON', rOn, JUMP.floatOn),
    ...jumpItems('float OFF', rOff, JUMP.floatOff),
  ]);
}

// 4. Short hop (3-frame tap).
async function t04(browser) {
  const { page } = await newGame(browser);
  const raw = await jumpProbe(page, 'tap3');
  return checkAll(jumpItems('hop', raw, JUMP.hop));
}

// Run off a ledge (Right held), press jump N steps after the first airborne step.
async function coyoteProbe(browser, N) {
  const { page } = await newGame(browser);
  return page.evaluate(({ N, NONE, K }) => {
    const GO = { ...NONE, right: true };            // manual movement: hold Right to run off the ledge
    BB.setInput(GO);
    let prev = BB.state().player.grounded;
    let off = -1;
    for (let i = 1; i <= 900 * K; i++) {
      BB.advance(1);
      const s = BB.state();
      if (prev && !s.player.grounded) { off = i; break; }
      prev = s.player.grounded;
    }
    if (off < 0) return { error: 'no walk-off found within 900 reference frames' };
    for (let k = 1; k < N; k++) BB.advance(1);
    // A jump counts if the player is airborne and rising on the press step or either of the two
    // after it, so a one-step input latency does not hide it.
    BB.setInput({ ...GO, jump: true });
    BB.advance(1);
    let st = BB.state().player;
    let rising = !st.grounded && st.vy > 0;
    const vy0 = st.vy;
    BB.setInput(GO);
    for (let k = 0; k < 2; k++) {
      BB.advance(1);
      st = BB.state().player;
      if (!st.grounded && st.vy > 0) rising = true;
    }
    return { off, vy: vy0, grounded: st.grounded, rising };
  }, { N, NONE, K });
}

// 5. Coyote: 5 frames after leaving a ledge still jumps; 8 frames does not.
async function t05(browser) {
  // N counts fixed steps (K per 60 Hz reference frame): coyoteFrames 6 is 12 steps at 120 Hz.
  const a = await coyoteProbe(browser, 5 * K);
  const b = await coyoteProbe(browser, 8 * K);
  const items = [];
  for (const [label, r, wantJump] of [[`press at +5 frames (${5 * K} steps)`, a, true], [`press at +8 frames (${8 * K} steps)`, b, false]]) {
    if (r.error) { items.push({ ok: false, msg: `${label}: ${r.error}` }); continue; }
    const jumped = r.rising;
    items.push({ ok: jumped === wantJump, msg: `${label}: ${jumped ? 'jumped' : 'no jump'} (vy on press step ${r.vy.toFixed(2)}, want ${wantJump ? 'jump' : 'no jump'})` });
  }
  return checkAll(items);
}

// Lands a tap-3 jump, then presses jump pressAt step (null = reference, no second press).
// Returns per-step {s, g} rows (s = step from the press, 1-based). pressAt null = reference run.
async function bufferProbe(browser, pressAt) {
  const { page } = await newGame(browser);
  return page.evaluate(({ pressAt, NONE, K }) => {
    let g = 0;
    while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
    for (let i = 0; i < 30; i++) BB.advance(1);
    const rows = [];
    for (let s = 1; s <= 120; s++) {
      BB.setInput({ ...NONE, jump: s <= 3 * K || s === pressAt });
      BB.advance(1);
      rows.push({ s, g: !!BB.state().player.grounded });
    }
    BB.setInput({ ...NONE });
    return rows;
  }, { pressAt, NONE, K });
}

// 6. Buffer: a jump pressed 5 frames before landing jumps on landing; 9 frames before does not.
// The landing step comes from the reference run. A buffered jump that fires inside the landing
// step keeps the player off the ground there, so "airborne at landing..landing+2" is judged,
// not "grounded at landing".
async function t06(browser) {
  const ref = await bufferProbe(browser, null);
  // Landing = the first grounded row after the player has left the ground. A late input or a
  // one-step latency still gives the right landing step.
  const landOf = (rows) => {
    const up = rows.findIndex((r) => !r.g);
    if (up < 0) return -1;
    const i = rows.findIndex((r, k) => k > up && r.g);
    return i < 0 ? -1 : rows[i].s;
  };
  const refLand = landOf(ref);
  if (refLand < 0) return fail('reference hop never landed');
  const airborneAt = (rows) => rows.filter((r) => r.s >= refLand && r.s <= refLand + 2).some((r) => !r.g);
  const p5 = await bufferProbe(browser, refLand - 5 * K);
  const p9 = await bufferProbe(browser, refLand - 9 * K);
  return checkAll([
    { ok: airborneAt(p5) === true, msg: `press 5 frames (${5 * K} steps) before landing (landing step ${refLand}): ${airborneAt(p5) ? 'jumped on landing' : 'no jump'} (want jump)` },
    { ok: airborneAt(p9) === false, msg: `press 9 frames (${9 * K} steps) before landing: ${airborneAt(p9) ? 'jumped' : 'no jump'} (want no jump)` },
  ]);
}

// 7. Flutter: fires once per airtime; second press does nothing; resets on landing.
async function t07(browser) {
  const { page } = await newGame(browser);
  const r = await page.evaluate(({ NONE }) => {
    const st = () => BB.state().player;
    // Only Bobbin flutters, and he needs to be player.leader. Press Swap first when Button leads.
    const isBobbin = (l) => /bobbin/i.test(typeof l === 'string' ? l : JSON.stringify(l));
    BB.setInput({ ...NONE });
    for (let i = 0; i < 30; i++) BB.advance(1);
    const leader0 = st().leader;
    let swapped = false;
    if (!isBobbin(leader0)) {
      BB.setInput({ ...NONE, swap: true }); BB.advance(1);
      BB.setInput({ ...NONE });
      for (let i = 0; i < 30; i++) BB.advance(1);
      swapped = true;
    }
    const fl0 = st().fluttersLeft;
    BB.setInput({ ...NONE, jump: true }); BB.advance(1);
    for (let f = 2; f < 12; f++) BB.advance(1);
    const pre1 = st().vy;
    BB.setInput({ ...NONE, jump: true, special: true }); BB.advance(1);
    BB.setInput({ ...NONE, jump: true });
    const afterFirst = { fl: st().fluttersLeft, vy: st().vy, pre: pre1 };
    for (let f = 0; f < 8; f++) BB.advance(1);
    const pre2 = st().vy;
    BB.setInput({ ...NONE, jump: true, special: true }); BB.advance(1);
    BB.setInput({ ...NONE, jump: true });
    const afterSecond = { fl: st().fluttersLeft, vy: st().vy, pre: pre2 };
    BB.setInput({ ...NONE });
    let n = 0;
    while (!st().grounded && n++ < 300) BB.advance(1);
    BB.advance(1);
    return { fl0, afterFirst, afterSecond, landedFl: st().fluttersLeft, leader: st().leader, leader0, swapped, bobbinLead: isBobbin(st().leader) };
  }, { NONE });
  return checkAll([
    { ok: r.bobbinLead, msg: `Bobbin is player.leader for the flutter (leader ${JSON.stringify(r.leader0)}, swap pressed: ${r.swapped}, now ${JSON.stringify(r.leader)})` },
    { ok: r.fl0 === 1, msg: `fluttersLeft at takeoff ${r.fl0} (want 1)` },
    { ok: r.afterFirst.fl === 0, msg: `first press in air: fluttersLeft ${r.afterFirst.fl} (want 0)` },
    { ok: r.afterSecond.fl === 0 && r.afterSecond.vy <= r.afterSecond.pre + 1e-6, msg: `second press: fluttersLeft ${r.afterSecond.fl}, vy ${r.afterSecond.pre.toFixed(2)} -> ${r.afterSecond.vy.toFixed(2)} (want no kick)` },
    { ok: r.landedFl === 1, msg: `after landing fluttersLeft ${r.landedFl} (want 1)` },
  ]);
}

// 8. Pounce: fires when axisY is past 0.8 while airborne, or digital Down in the air. Bounce height
// (2.5 KL, or 3.5 KL with jump held) comes from the bounce event's data.height in the route replay.
async function t08(browser) {
  const items = [];
  // Stick Y is setInput axisY (gamepad axes[1] maps to it). Jump with the stick neutral, then move
  // the stick while airborne, so the pounce check sees the crossing in the air.
  const stickJump = async (axisY) => {
    const { page } = await newGame(browser);
    return page.evaluate(({ axisY, NONE }) => {
      let g = 0;
      while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
      for (let i = 0; i < 30; i++) BB.advance(1);
      BB.setInput({ ...NONE, jump: true }); BB.advance(1);
      BB.setInput({ ...NONE, jump: true, axisY });
      let min = Infinity;
      let air = false;
      let landed = false;
      for (let i = 0; i < 240 && !landed; i++) {
        BB.advance(1);
        const s = BB.state().player;
        if (!s.grounded) { air = true; min = Math.min(min, s.vy); } else if (air) landed = true;
      }
      BB.setInput({ ...NONE });
      return { min, air, landed };
    }, { axisY, NONE });
  };
  const soft = await stickJump(0.7);
  const hard = await stickJump(0.85);
  items.push({ ok: soft.air && soft.landed, msg: `stick 0.7 jump: ${soft.air ? 'airborne' : 'never left ground'}, ${soft.landed ? 'landed' : 'did not land within 4 s'}` });
  items.push({ ok: soft.min > -20, msg: `stick 0.7 in the air: min vy ${soft.min.toFixed(2)} (want > -20, no pounce)` });
  items.push({ ok: hard.min <= -24.5, msg: `stick 0.85 in the air: min vy ${hard.min.toFixed(2)} (want <= -24.5, pounce)` });

  // Digital Down in the air (axisY 1). The hang length and the drop speed are this test's own
  // choice; the contract gives neither.
  const kb = await newGame(browser);
  const vys = await kb.page.evaluate(({ NONE }) => {
    let g = 0;
    while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
    for (let i = 0; i < 30; i++) BB.advance(1);
    BB.setInput({ ...NONE, jump: true }); BB.advance(1);
    for (let i = 0; i < 9; i++) BB.advance(1);
    BB.setInput({ ...NONE, jump: true, down: true });
    const out = [];
    for (let i = 0; i < 9; i++) { BB.advance(1); out.push(BB.state().player.vy); }
    BB.setInput({ ...NONE });
    return out;
  }, { NONE });
  const hangAt = [0, 1, 2].find((i) => vys.slice(i, i + 3).every((v) => Math.abs(v) < 0.5));
  const drop = Math.min(...vys.slice((hangAt ?? 0) + 3));
  items.push({ ok: hangAt !== undefined, msg: `Down in the air: vy ${vys.slice(0, 5).map((v) => v.toFixed(2)).join(', ')} (want 0 for 3 steps, starting within 2 steps of the press)` });
  items.push({ ok: Math.abs(drop + 25) <= 0.5, msg: `Down drop: min vy ${drop.toFixed(2)} (test's own choice: -25 ±0.5)` });

  // Bounce height: a pounce that lands on the floor, in a fresh run (SPEC lines 92-93 and 259: bounce
  // 2.5 KL, or 3.5 KL if jump is held, read from the bounce event). The recorded route has no pounce
  // landing, so it cannot supply this. Jump is released, or held, at the moment of impact.
  const bounceProbe = async (holdJump) => {
    const { page } = await newGame(browser);
    return page.evaluate(({ holdJump, NONE }) => {
      let g = 0;
      while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
      for (let i = 0; i < 30; i++) BB.advance(1);
      BB.setInput({ ...NONE, jump: true }); BB.advance(1);
      BB.setInput({ ...NONE, jump: holdJump }); BB.advance(8);
      BB.setInput({ ...NONE, jump: holdJump, down: true });
      let k = 0;
      while (!BB.events.some((e) => e.type === 'bounce') && k++ < 600) BB.advance(1);
      BB.setInput({ ...NONE });
      const b = BB.events.find((e) => e.type === 'bounce');
      return b && b.data ? b.data.height : null;
    }, { holdJump, NONE });
  };
  const hiH = await bounceProbe(false);
  const hdH = await bounceProbe(true);
  items.push({ ok: typeof hiH === 'number' && Math.abs(hiH - 2.5) <= APEX_TOL, msg: `bounce, jump released: ${typeof hiH === 'number' ? hiH.toFixed(2) : 'no bounce event'} KL (want 2.5 ±0.03)` });
  items.push({ ok: typeof hdH === 'number' && Math.abs(hdH - 3.5) <= APEX_TOL, msg: `bounce, jump held: ${typeof hdH === 'number' ? hdH.toFixed(2) : 'no bounce event'} KL (want 3.5 ±0.03)` });
  return checkAll(items);
}

// 9. Throw and scoop, observed in the route replay. Scoop events carry {id}; throw events carry
// {id, vx, range}; thrown objects report distance; held is {id, kind} or null. The scoop box is
// 1.5 x player.width (KL): the scooped pickup must be inside it on the step before the scoop.
async function t09(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  const r = await page.evaluate(({ log, len, tail }) => {
    BB.start(1, { testMode: true });
    BB.replayInputs(log);
    let ev = 0;
    let clearAt = -1;
    const scoops = [];
    const throws = [];
    let maxDist = 0;
    let blocked = 0;
    let prevHeld = BB.state().held ?? null;
    let pre = BB.state();
    for (let i = 1; i <= len; i++) {
      BB.advance(1);
      const st = BB.state();
      const held = st.held ?? null;
      for (; ev < BB.events.length; ev++) {
        const e = BB.events[ev];
        if (e.type === 'scoop') {
          if (prevHeld) blocked++; // a scoop while already holding one
          // Nearest pickup in `ahead` on the step before the scoop, and its distance from the player.
          const pks = (pre.ahead || []).filter((a) => a.kind === 'pickup');
          pks.sort((a, b) => Math.abs(a.x - pre.player.x) - Math.abs(b.x - pre.player.x));
          const pk = pks[0] || null;
          scoops.push({
            step: i, id: e.data && e.data.id, heldAfter: held,
            width: pre.player.width, d: pk ? Math.abs(pk.x - pre.player.x) : null,
          });
        }
        if (e.type === 'throw') throws.push({ step: i, data: e.data, heldAfter: held });
        if (e.type === 'clear' && clearAt < 0) clearAt = i;
      }
      for (const o of st.thrown || []) if (typeof o.distance === 'number') maxDist = Math.max(maxDist, o.distance);
      prevHeld = held;
      pre = st;
      if (clearAt >= 0 && i - clearAt >= tail) break;
    }
    return { scoops, throws, maxDist, blocked };
  }, { log: route.log, len: route.len, tail: TAIL_STEPS });
  const sc = r.scoops[0];
  const th = r.throws[0];
  const tv = (th && th.data) || {};
  const box = sc && Number.isFinite(sc.width) ? 1.5 * sc.width : NaN;
  return checkAll([
    { ok: !!sc, msg: sc ? `scoop event at step ${sc.step} (id ${sc.id})` : 'no scoop event during the route replay (the route may not reach a pickup)' },
    { ok: !!sc && !!sc.heldAfter && sc.heldAfter.id === sc.id, msg: `held after the scoop: ${sc && sc.heldAfter ? JSON.stringify(sc.heldAfter) : 'null'} (want the scooped id)` },
    { ok: !!sc && Number.isFinite(sc.width) && sc.width > 0, msg: `player.width ${sc ? sc.width : 'n/a'} KL (want a body width > 0)` },
    { ok: !!sc && sc.d !== null && sc.d <= box + 0.12, msg: `scoop box 1.5 x width = ${box.toFixed(3)} KL; nearest pickup ${sc && sc.d !== null ? sc.d.toFixed(3) : 'none'} KL away on the step before the scoop (want <= box; 0.12 KL allows one step of movement)` },
    { ok: !!sc && r.blocked === 0, msg: `one held: ${r.blocked} scoop events while holding (want 0)` },
    { ok: !!th && Math.abs(tv.vx - 15) <= SPEED_TOL, msg: `throw event vx ${tv.vx} (want 15 ±0.05)` },
    { ok: !!th && Math.abs(tv.range - 12) <= SPEED_TOL, msg: `throw event range ${tv.range} KL (want 12 ±0.05)` },
    { ok: !!th && !th.heldAfter, msg: `held after the throw: ${th && th.heldAfter ? JSON.stringify(th.heldAfter) : 'null'} (want null)` },
    { ok: Math.abs(r.maxDist - 12) <= SPEED_TOL, msg: `thrown object reached ${r.maxDist.toFixed(3)} KL (want 12 ±0.05, the range)` },
  ]);
}

// 10. Hush contact (SPEC line 261). The recorded route never gets caught by the Hush, and its only early
// hit is the scripted Dust Bunny bonk (SPEC line 111: it cannot restart). So the test takes the route up
// to the first active Hush frame (a prefix of the same log, which replays the same steps), then drives
// Bobbin with a bot: the stick at 0.3 (a walk, 2.5 KL/s, slower than the chase) and a jump when `ahead` shows an obstacle within 2.2 KL (SPEC line 215).
// Assists are off. The bot is the only input from there on; the Hush catches it.
async function t10(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  const chase = await replayUntil(page, route, { kind: 'hushActive' });
  if (!chase.ok) return fail('Hush never became active during the route replay');
  const r = await page.evaluate(({ log, n, NONE }) => {
    BB.start(1, { testMode: true });
    const REP = Math.round(__HZ / log.fps);
    BB.replayInputs({ v: log.v, fps: log.fps, steps: log.steps.slice(0, Math.ceil(n / REP)) });
    for (let i = 0; i < n; i++) BB.advance(1);
    const hits = [];
    const restarts = [];
    let ev = BB.events.length;
    let jumpLeft = 0;
    let steps = 0;
    for (let i = 1; i <= 3600 * __K; i++) {
      const s0 = BB.state();
      const p = s0.player;
      const obstacle = (s0.ahead || []).some((a) => a.kind !== 'pickup' && a.kind !== 'target' && a.x - p.x > 0 && a.x - p.x < 2.2);
      if (obstacle && p.grounded && jumpLeft === 0) jumpLeft = 12 * __K;
      const jump = jumpLeft > 0;
      if (jumpLeft > 0) jumpLeft--;
      BB.setInput({ ...NONE, axisX: 0.3, jump });
      BB.advance(1);
      steps = i;
      const st = BB.state();
      if (hits.length && hits[0].after === undefined && hits[0].i < i) hits[0].after = { together: st.player.together, dazed: st.player.dazed };
      for (; ev < BB.events.length; ev++) {
        const e = BB.events[ev];
        if (e.type === 'hit') hits.push({ i, gap: Math.abs(st.player.x - st.hush.x), together: !!(e.data && e.data.together), action: e.data && e.data.action });
        if (e.type === 'restart') restarts.push(i);
      }
      if (st.screen !== 'play') break;
      if (hits.length >= 2 && i - hits[1].i >= 2) break;
    }
    return { hits, restarts, steps, screen: BB.state().screen };
  }, { log: route.log, n: chase.n, NONE });
  const [h1, h2] = r.hits;
  const after = (h1 && h1.after) || {};
  return checkAll([
    { ok: !!h1 && h1.gap <= 1, msg: h1 ? `Hush contact: first hit at step ${h1.i} with the Hush ${h1.gap.toFixed(2)} KL from the player (want <= 1)` : 'GAP: the bot never reached the Hush within 60 s of the chase start' },
    { ok: !!h1 && h1.together === true && h1.action === 'tumble', msg: h1 ? `first hit: together ${h1.together}, action ${h1.action} (want true, tumble)` : 'no first hit' },
    { ok: !!h1 && after.together === false && after.dazed === true, msg: `rider tumble: next step together ${after.together}, dazed ${after.dazed} (want not together, dazed)` },
    { ok: !!h2 && h2.i - h1.i <= 180 * K && h2.together === false && h2.action === 'restart' && r.restarts.some((s) => s >= h2.i), msg: h2 ? `second hit at step ${h2.i} (${h2.i - h1.i} steps after the first): together ${h2.together}, action ${h2.action}, restart event ${r.restarts.some((s) => s >= h2.i)} (want within 180, false, restart, true)` : 'no second hit within 60 s of the chase start' },
  ]);
}

// 11. Cog pickup: a cog event {count} and a colour-ring event {x, y} on the same step. Ribbons
// count separately: no step changes both.
async function t11(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  const r = await page.evaluate(({ log, len, tail }) => {
    BB.start(1, { testMode: true });
    BB.replayInputs(log);
    let prev = BB.state();
    let ev = 0;
    let clearAt = -1;
    const cogs = [];
    const rings = [];
    let ribbonEvents = 0;
    const both = [];
    let cogSum = 0;
    for (let i = 1; i <= len; i++) {
      BB.advance(1);
      const s = BB.state();
      const dc = s.cogs - prev.cogs;
      const dr = s.ribbons - prev.ribbons;
      if (dc !== 0 && dr !== 0) both.push(i);
      cogSum += dc;
      prev = s;
      for (; ev < BB.events.length; ev++) {
        const e = BB.events[ev];
        if (e.type === 'cog') cogs.push({ step: i, count: e.data && e.data.count });
        if (e.type === 'colour-ring') rings.push({ step: i, x: e.data && e.data.x, y: e.data && e.data.y });
        if (e.type === 'ribbon') ribbonEvents++;
        if (e.type === 'clear' && clearAt < 0) clearAt = i;
      }
      if (clearAt >= 0 && i - clearAt >= tail) break;
    }
    return { cogs, rings, ribbonEvents, both, cogSum, ribbons: prev.ribbons };
  }, { log: route.log, len: route.len, tail: TAIL_STEPS });
  const counts = r.cogs.map((c) => c.count);
  return checkAll([
    { ok: r.cogs.length >= 1, msg: `cog events in the route: ${r.cogs.length} (want at least 1)` },
    { ok: r.cogSum === r.cogs.length && counts.every((c, k) => c === k + 1), msg: `cog count rises by 1 per cog event: state +${r.cogSum}, event counts ${counts.slice(0, 8).join(',')}${counts.length > 8 ? ',...' : ''}` },
    { ok: r.cogs.every((c) => r.rings.some((g) => g.step === c.step)) && r.rings.every((g) => Number.isFinite(g.x) && Number.isFinite(g.y)), msg: `colour-ring {x, y} on every cog step: ${r.rings.length} rings for ${r.cogs.length} cogs` },
    { ok: r.both.length === 0 && r.ribbonEvents === r.ribbons, msg: `ribbons separate: ${r.ribbons} ribbons (${r.ribbonEvents} events), ${r.both.length} steps changed both (want 0)` },
  ]);
}

// 12. Game speed 50%: tickSeconds(1) moves half as far, dt unchanged, music rate 0.5. Pause Hush freezes the Hush.
async function speedRun(browser, pct) {
  const { page } = await newGame(browser);
  return page.evaluate(({ pct, NONE }) => {
    const cur = BB.options().gameSpeed;
    BB.options({ gameSpeed: cur > 1 ? pct : pct / 100 });
    BB.setInput({ ...NONE, right: true });   // hold Right: the brothers run at top speed
    for (let i = 0; i < 60; i++) BB.advance(1);
    const t0 = BB.state().t;
    const x0 = BB.state().player.x;
    BB.tickSeconds(1);
    const s = BB.state();
    const grid = BB.events.every((e) => typeof e.t !== 'number' || Math.abs(e.t * window.__HZ - Math.round(e.t * window.__HZ)) < 1e-6);
    return { dx: s.player.x - x0, dt: s.t - t0, rate: BB.audio().playbackRate, grid, applied: BB.options().gameSpeed };
  }, { pct, NONE });
}

async function hushFreeze(browser, pause) {
  const route = loadRoute();
  if (!route.ok) return { error: route.error };
  const { page } = await newGame(browser);
  const a = await replayUntil(page, route, { kind: 'hushActive' });
  if (!a.ok) return { error: 'Hush never became active during the route replay' };
  return page.evaluate(({ pause }) => {
    if (pause) BB.options({ pauseHush: true });
    const x0 = BB.state().hush.x;
    for (let i = 0; i < 300; i++) BB.advance(1);
    return { x0, x1: BB.state().hush.x, pause };
  }, { pause });
}

async function t12(browser) {
  const items = [];
  const s100 = await speedRun(browser, 100);
  const s50 = await speedRun(browser, 50);
  // The speed itself is test 2 and test 51; here the ratio is the test, and a zero distance is a failure, not a pass.
  // With Right held the brothers run at runKLs, so dt unchanged means the same speed in KL/s of game time: 5.0 and 2.5.
  items.push({ ok: Math.abs(s100.dx - 5.0) <= 0.05, msg: `100%: moved ${s100.dx.toFixed(3)} KL in 1 s (run speed 5.0)` });
  items.push({ ok: s100.dx > 0.5, msg: `100%: player moved ${s100.dx.toFixed(3)} KL in 1 s (want > 0.5)` });
  items.push({ ok: Math.abs(s50.dx - s100.dx / 2) <= 0.05, msg: `50%: moved ${s50.dx.toFixed(3)} KL (half of 100%: ${(s100.dx / 2).toFixed(3)})` });
  items.push({ ok: Math.abs(s50.dt - 0.5) <= 0.01, msg: `50%: state.t advanced ${s50.dt.toFixed(3)} s for tickSeconds(1) (want 0.5)` });
  items.push({ ok: s50.grid, msg: `50%: every event t on the 1/HZ s step grid` });
  items.push({ ok: s50.rate !== null && Math.abs(s50.rate - 0.5) < 1e-6, msg: `music playbackRate ${s50.rate} at 50% (want 0.5)` });

  const control = await hushFreeze(browser, false);
  const frozen = await hushFreeze(browser, true);
  if (control.error || frozen.error) {
    items.push({ ok: false, msg: `pause Hush: ${control.error || frozen.error}` });
  } else {
    items.push({ ok: Math.abs(control.x1 - control.x0) > 0.01, msg: `control: Hush moved ${Math.abs(control.x1 - control.x0).toFixed(3)} KL in 300 steps without pause` });
    items.push({ ok: frozen.x1 === frozen.x0, msg: `pause Hush: Hush x ${frozen.x0.toFixed(3)} -> ${frozen.x1.toFixed(3)} over 300 steps (want unchanged)` });
  }
  return checkAll(items);
}

// 13. Pause: P and Esc toggle; resume continues; restart from pause restarts the level.
async function t13(browser) {
  const { page } = await newGame(browser);
  const vis = (id) => page.locator(`[data-testid="${id}"]`).isVisible();
  await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE, right: true }); BB.advance(window.__HZ); }, { NONE });   // run right, so a restart shows as x falling back
  await page.keyboard.down('p');
  await page.evaluate(() => BB.advance(2));
  await page.keyboard.up('p');
  await page.evaluate(() => BB.advance(2));
  const pausedP = await vis('screen-pause');
  const frozen = await page.evaluate(() => { const t0 = BB.state().t; BB.advance(window.__HZ); return BB.state().t === t0; });
  await page.keyboard.down('Escape');
  await page.evaluate(() => BB.advance(2));
  await page.keyboard.up('Escape');
  const resumed = await page.evaluate(() => { const t0 = BB.state().t; BB.advance(window.__HZ); return +(BB.state().t - t0).toFixed(4); });
  const pausedAfterEsc = await vis('screen-pause');
  // Pause with P, then resume by clicking the visible btn-resume.
  await page.keyboard.down('p'); await page.evaluate(() => BB.advance(2)); await page.keyboard.up('p');
  await page.evaluate(() => BB.advance(2));
  const pausedForClick = await vis('screen-pause');
  const resumeVisible = (await page.locator('[data-testid="btn-resume"]:visible').count()) > 0;
  if (resumeVisible) {
    await page.locator('[data-testid="btn-resume"]:visible').click({ timeout: 3000 }).catch((e) => { throw new Error('btn-resume visible but not clickable: ' + firstLine(e.message)); });
  }
  await page.evaluate(() => BB.advance(2));
  const pausedAfterClick = await vis('screen-pause');
  const clickResumed = await page.evaluate(() => { const t0 = BB.state().t; BB.advance(window.__HZ); return +(BB.state().t - t0).toFixed(4); });
  // Pause again, then restart from the pause menu.
  await page.keyboard.down('p'); await page.evaluate(() => BB.advance(2)); await page.keyboard.up('p');
  await page.evaluate(() => BB.advance(window.__HZ));
  const before = await page.evaluate(() => ({ t: BB.state().t, x: BB.state().player.x }));
  // btn-restart exists on more than one screen in the contract, so click the visible one.
  // If no restart button is visible, skip the click: the assertions below then report it as a
  // failed row (P opens the pause screen, restart changes t and x) instead of aborting the test.
  const restartVisible = (await page.locator('[data-testid="btn-restart"]:visible').count()) > 0;
  if (restartVisible) {
    await page.locator('[data-testid="btn-restart"]:visible').click({ timeout: 3000 }).catch((e) => { throw new Error('btn-restart visible but not clickable: ' + firstLine(e.message)); });
  }
  await page.evaluate(() => BB.advance(2));
  const after = await page.evaluate(() => ({ t: BB.state().t, x: BB.state().player.x }));
  const pausedAfterRestart = await vis('screen-pause');
  return checkAll([
    { ok: pausedP === true, msg: 'P opens the pause screen' },
    { ok: frozen === true, msg: 'time stops while paused' },
    { ok: pausedAfterEsc === false && Math.abs(resumed - 1.0) < 0.01, msg: `Esc resumes (screen hidden: ${!pausedAfterEsc}, t advanced ${resumed} s in ${HZ} steps (one second))` },
    { ok: pausedForClick === true && resumeVisible && pausedAfterClick === false && Math.abs(clickResumed - 1.0) < 0.01, msg: `btn-resume click: pause shown ${pausedForClick}, button visible ${resumeVisible}, hidden after click ${!pausedAfterClick}, t advanced ${clickResumed} s in ${HZ} steps (one second)` },
    { ok: pausedAfterRestart === false && after.t < before.t && after.x < before.x, msg: `Restart from pause: t ${before.t.toFixed(2)} -> ${after.t.toFixed(2)}, x ${before.x.toFixed(2)} -> ${after.x.toFixed(2)}` },
  ]);
}

// 14. Multi-touch: a thumb slide on touch-left moves (a short slide walks, a full slide runs), then a second finger jumps on
// btn-jump while the slide is held. (Rewritten from "sprint drag plus jump": the drag no longer sprints; its deflection picks
// walk or run. V1: the slide is now the floating stick, its ring is tuning touch.stick.ringRadiusPx and the origin is where the
// thumb lands, so the deflections below are px of that ring.)
async function t14(browser) {
  const { page, ctx } = await newGame(browser);
  await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(window.__HZ); }, { NONE });
  const cdp = await ctx.newCDPSession(page);
  const lb = await page.locator('[data-testid="touch-left"]').boundingBox();
  const jb = await page.locator('[data-testid="btn-jump"]').boundingBox();
  if (!lb || !jb) return fail('touch-left or btn-jump has no box (touch layer hidden?)');
  const tun = await page.evaluate(() => ({ run: BB.tuning.run, stick: BB.tuning.touch.stick }));
  const spanPx = tun.stick.ringRadiusPx;      // the push that is a full deflection (the ring radius)
  const lx = lb.x + lb.width * 0.3;
  const ly = lb.y + lb.height * 0.5;
  const rx = lx + spanPx * 1.4;                  // past a full deflection
  const midX = lx + spanPx * 0.35;               // 0.35: above the dead zone, under the walk-to-run step
  const jx = jb.x + jb.width / 2;
  const jy = jb.y + jb.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: lx, y: ly, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: midX, y: ly, id: 1 }] });
  await page.evaluate(() => BB.advance(30 * window.__K));
  const ringShown = await page.evaluate(() => { const r = document.querySelector('[data-testid="stick-ring"]'); return !r.hidden; });
  const walk = await page.evaluate(() => { const s = BB.state(); return { vx: s.player.vx, gait: s.player.gait, stick: s.player.stick, grounded: s.player.grounded }; });
  for (let i = 1; i <= 10; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: midX + ((rx - midX) * i) / 10, y: ly, id: 1 }] });
  }
  await page.evaluate(() => BB.advance(30 * window.__K));
  const run = await page.evaluate(() => { const s = BB.state(); return { vx: s.player.vx, gait: s.player.gait, grounded: s.player.grounded, held: s.held }; });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: rx, y: ly, id: 1 }, { x: jx, y: jy, id: 2 }],
  });
  await page.evaluate(() => BB.advance(3 * window.__K));
  const both = await page.evaluate(() => { const s = BB.state(); return { vx: s.player.vx, grounded: s.player.grounded, airtime: s.player.airtime, held: s.held }; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(2 * window.__K); }, { NONE });
  const ringGone = await page.evaluate(() => document.querySelector('[data-testid="stick-ring"]').hidden);
  return checkAll([
    { ok: ringGone, msg: 'the stick ring is hidden again when the finger lifts' },
    { ok: Math.abs(walk.vx - tun.run.walkKLs) <= SPEED_TOL && walk.gait === 'walk' && walk.grounded, msg: `short slide (stick ${walk.stick}): vx ${walk.vx.toFixed(3)} (walk ${tun.run.walkKLs}), gait ${walk.gait}` },
    { ok: Math.abs(run.vx - tun.run.runKLs) <= SPEED_TOL && run.gait === 'run' && run.grounded, msg: `full slide: vx ${run.vx.toFixed(3)} (run ${tun.run.runKLs}), gait ${run.gait}` },
    { ok: ringShown, msg: 'the stick ring is shown where the thumb landed while the finger is down' },
    { ok: both.grounded === false && both.airtime > 0, msg: `slide + jump finger: airborne (grounded ${both.grounded}, airtime ${both.airtime})` },
    { ok: Math.abs(both.vx - tun.run.runKLs) <= SPEED_TOL, msg: `slide still held: vx ${both.vx.toFixed(3)} (${tun.run.runKLs})` },
    { ok: true, msg: `held after both fingers: ${JSON.stringify(both.held)} (shape not documented; checked via vx and airborne state)` },
  ]);
}

// 15. Gamepad: A jumps; the left stick walks from the dead zone to 0.5 and runs from 0.5. Live mode (real time), pad mocked
// before load. (Rewritten from "left stick X 0.8 sprints": the stick no longer sprints, it picks walk or run.)
async function t15(browser) {
  const { page } = await newGame(browser, { init: PAD_INIT });
  await connectPad(page);
  await page.evaluate(() => BB.live(true));
  await page.waitForFunction(() => BB.state().player.grounded, null, { timeout: 5000 });
  const tun = await page.evaluate(() => JSON.parse(JSON.stringify({ run: BB.tuning.run, dz: BB.tuning.input.deadzone })));
  await setPad(page, { a: true });
  const air = await page.waitForFunction(() => { const s = BB.state().player; return s.grounded ? false : { vy: s.vy }; }, null, { timeout: 2000 })
    .then((h) => h.jsonValue()).catch(() => null);
  await setPad(page, {});
  await page.waitForFunction(() => BB.state().player.grounded, null, { timeout: 5000 }).catch(() => {});
  // Stick right inside the dead zone stands still; from the dead zone to the threshold walks; from the threshold runs.
  // Each reading is taken 0.5 s after the stick moves, once the speed has settled.
  const readAt = async (x) => {
    const t0 = await page.evaluate(() => BB.state().t);
    await setPad(page, { x });
    await page.waitForFunction((t0) => BB.state().t - t0 >= 0.5, t0, { timeout: 5000 });
    return page.evaluate(() => { const p = BB.state().player; return { vx: p.vx, gait: p.gait }; });
  };
  const dead = await readAt(tun.dz * 0.6);
  const walk = await readAt(0.4);
  const run06 = await readAt(0.6);
  const run08 = await readAt(0.8);
  await setPad(page, {});
  return checkAll([
    { ok: air !== null && air.vy > 0, msg: `button A: ${air ? `airborne, vy ${air.vy.toFixed(2)}` : 'no jump within 2 s'}` },
    { ok: dead.vx === 0 && dead.gait === 'idle', msg: `left stick X ${(tun.dz * 0.6).toFixed(2)} (inside the ${tun.dz} dead zone) for 0.5 s: vx ${dead.vx.toFixed(3)}, gait ${dead.gait} (stands still)` },
    { ok: Math.abs(walk.vx - tun.run.walkKLs) <= SPEED_TOL && walk.gait === 'walk', msg: `left stick X 0.4 for 0.5 s: vx ${walk.vx.toFixed(3)} (walk ${tun.run.walkKLs} ±0.05), gait ${walk.gait}` },
    { ok: Math.abs(run06.vx - tun.run.runKLs) <= SPEED_TOL && run06.gait === 'run', msg: `left stick X 0.6 for 0.5 s: vx ${run06.vx.toFixed(3)} (run ${tun.run.runKLs} ±0.05), gait ${run06.gait}` },
    { ok: Math.abs(run08.vx - tun.run.runKLs) <= SPEED_TOL, msg: `left stick X 0.8 for 0.5 s: vx ${run08.vx.toFixed(3)} (run ${tun.run.runKLs} ±0.05, the same as 0.6: no sprint)` },
  ]);
}

// 16. Portrait shows the rotate prompt; landscape hides it.
async function t16(browser) {
  const p = await newGame(browser, { viewport: PORTRAIT, start: false });
  const pd = await p.page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="rotate-prompt"]')).display);
  const l = await newGame(browser, { viewport: LANDSCAPE, start: false });
  const ld = await l.page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="rotate-prompt"]')).display);
  return checkAll([
    { ok: pd !== 'none', msg: `portrait 390x844: rotate-prompt display ${pd}` },
    { ok: ld === 'none', msg: `landscape 844x390: rotate-prompt display ${ld}` },
  ]);
}

// 17. Completability: the recorded route replays from the title and emits clear within its length.
async function t17(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  const o = await page.evaluate(() => BB.options());
  const gs = o.gameSpeed;
  const assistsOff = (gs === 100 || gs === 1) && !o.extraHit && !o.autoAim && !o.pauseHush;
  if (!assistsOff) return fail(`assists not all off before replay: ${JSON.stringify(o)}`);
  // No setInput here: during a replay setInput is ignored, and the recorded log is the only input.
  const r = await replayUntil(page, route, { kind: 'clear' });
  // The replay runs at most log.frames steps, so a clear here is a clear within the log's length.
  if (!r.ok) return fail(`no clear event within the log's ${route.frames} frames; player x ${r.x.toFixed(1)} KL. The log is shorter than the route, or the replay diverged`);
  // The level-clear card is what the player sees next: it must be up, with its continue button.
  const cardUp = await page.locator('[data-testid="screen-clear"]').isVisible();
  // The card shows btn-next when a next level is built and open, and btn-continue when there is none (SPEC, Screens).
  const contUp = (await page.locator('[data-testid="btn-continue"]:visible').count()) > 0
    || (await page.locator('[data-testid="btn-next"]:visible').count()) > 0;
  if (!cardUp || !contUp) return fail(`after clear: screen-clear visible ${cardUp}, btn-continue or btn-next visible ${contUp}`);
  return pass(`clear at frame ${r.n} of ${route.frames} (x ${r.x.toFixed(1)} KL), assists off, clear card and its continue or next button shown`);
}

// 18. Text: every BB.textLog entry is a catalog value (en), after a full route run.
async function t18(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  // Sound captions on, so caption text (caption.* keys) is drawn and goes through the text guard.
  await page.evaluate(() => BB.options({ captions: true }));
  await replayUntil(page, route, { kind: 'none' });
  const data = await page.evaluate(() => ({
    log: BB.textLog,
    en: Object.values(window.BB_STRINGS.en),
    caption: Object.keys(window.BB_STRINGS.en).filter((k) => k.indexOf('caption.') === 0).map((k) => window.BB_STRINGS.en[k]),
  }));
  const log = (data.log || []).map((e) => (typeof e === 'string' ? e : (e && e.text) || JSON.stringify(e)));
  if (log.length === 0) return fail('BB.textLog is empty (test mode not enabled?)');
  // Each entry must equal a catalog value. Digit-only strings (HUD counts) are exempt, as the
  // contract says: they are digits drawn directly, not words.
  const exact = new Set(data.en);
  const digits = /^\d+$/;
  const exempt = [...new Set(log.filter((e) => digits.test(e)))];
  const bad = [...new Set(log.filter((e) => !exact.has(e) && !digits.test(e)))];
  const captionSet = new Set(data.caption);
  const captionHits = [...new Set(log.filter((e) => captionSet.has(e)))];
  return checkAll([
    { ok: bad.length === 0, msg: bad.length
      ? `${bad.length} distinct entries not in en: ${bad.slice(0, 8).map((s) => JSON.stringify(s)).join(', ')}`
      : `all ${log.length} entries are catalog values or digits (${exempt.length} distinct digit-only exempt)` },
    { ok: captionHits.length > 0, msg: `${captionHits.length} distinct caption.* strings reached the text log with captions on` },
  ]);
}

// 19. Frame budget: 600 steps average under 4 ms.
async function t19(browser) {
  const { page } = await newGame(browser);
  const ms = await page.evaluate(() => { const t0 = performance.now(); BB.advance(600); return performance.now() - t0; });
  const per = ms / 600;
  const ok = per < 4;
  return { pass: ok, detail: `${per.toFixed(3)} ms per step (600 steps, ${ms.toFixed(1)} ms total; limit 4 ms)` };
}

// 20. Screenshots at dsf 2: title, options, gameplay-start, hush-chase, finale, pause, touch-overlay, portrait-prompt.
// Level length in KL, from the engine's state (SPEC: state().level.length).
async function levelLength(browser) {
  const { page } = await newGame(browser);
  const L = await page.evaluate(() => BB.state().level.length);
  if (typeof L !== 'number' || !(L > 0)) throw new Error(`BB.state().level.length is ${L}, not a positive number`);
  return L;
}

async function t20(browser) {
  const problems = [];
  const shots = [];
  const route = loadRoute();
  try {
    const { page } = await newGame(browser, { dsf: 2, start: false });
    await page.waitForSelector('[data-testid="screen-title"]', { state: 'visible', timeout: 5000 });
    await shotTo(page, 'title', shots);
    // btn-options exists on the title and the pause screen; click the visible one.
    await page.click('[data-testid="btn-options"]:visible', { timeout: 3000 });
    await page.waitForSelector('[data-testid="screen-options"]', { state: 'visible', timeout: 3000 });
    await shotTo(page, 'options', shots);
  } catch (e) { problems.push(`title/options: ${firstLine(e.message)}`); }
  try {
    const { page } = await newGame(browser, { dsf: 2 });
    await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(30); }, { NONE });
    await shotTo(page, 'gameplay-start', shots);
  } catch (e) { problems.push(`gameplay-start: ${firstLine(e.message)}`); }
  if (!route.ok) {
    problems.push(`hush-chase and finale need the route: ${route.error}`);
  } else {
    try {
      const { page } = await newGame(browser, { dsf: 2, start: false });
      // The chase frame is 50/50 with the view 30 KL wide (SPEC lines 118-119): the shot is taken when
      // the Hush is active and within half a view (15 KL) of the player, so it is in frame.
      const r = await replayUntil(page, route, { kind: 'hushNear', d: 15 });
      if (!r.ok) throw new Error('Hush never active within 15 KL of the player during the route');
      await shotTo(page, 'hush-chase', shots);
    } catch (e) { problems.push(`hush-chase: ${firstLine(e.message)}`); }
    try {
      const Lx = await levelLength(browser);
      const { page } = await newGame(browser, { dsf: 2, start: false });
      const r = await replayUntil(page, route, { kind: 'x', x: 0.8 * Lx });
      if (!r.ok) throw new Error(`x never reached 0.8 x ${Lx.toFixed(1)}`);
      shots.push(`finale at x ${r.x.toFixed(2)} KL (80% of level.length ${Lx.toFixed(2)} KL)`);
      await shotTo(page, 'finale', shots);
    } catch (e) { problems.push(`finale: ${firstLine(e.message)}`); }
  }
  try {
    const { page } = await newGame(browser, { dsf: 2 });
    await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(30); }, { NONE });
    await page.click('[data-testid="btn-pause"]', { timeout: 3000 });
    // Test mode does not advance the simulation on its own (SPEC line 226): the pause step runs here.
    await page.evaluate(() => BB.advance(2));
    await page.waitForSelector('[data-testid="screen-pause"]', { state: 'visible', timeout: 3000 });
    await shotTo(page, 'pause', shots);
  } catch (e) { problems.push(`pause: ${firstLine(e.message)}`); }
  try {
    const { page } = await newGame(browser, { dsf: 2 });
    const vis = await page.locator('[data-testid="touch-layer"]').isVisible();
    if (!vis) throw new Error('touch-layer not visible');
    await shotTo(page, 'touch-overlay', shots);
  } catch (e) { problems.push(`touch-overlay: ${firstLine(e.message)}`); }
  try {
    const { page } = await newGame(browser, { dsf: 2, viewport: PORTRAIT, start: false });
    const vis = await page.locator('[data-testid="rotate-prompt"]').isVisible();
    if (!vis) throw new Error('rotate-prompt not visible in portrait');
    await shotTo(page, 'portrait-prompt', shots);
  } catch (e) { problems.push(`portrait-prompt: ${firstLine(e.message)}`); }
  const expected = ['title', 'options', 'gameplay-start', 'hush-chase', 'finale', 'pause', 'touch-overlay', 'portrait-prompt'];
  const missing = expected.filter((n) => !fs.existsSync(path.join(SHOT_DIR, `${n}.png`)));
  const detail = [
    missing.length ? `missing: ${missing.join(', ')}` : `all ${expected.length} screenshots written`,
    ...shots.filter((s) => !s.endsWith('.png') && !s.includes('.png (')),
    ...problems,
    `files: ${shots.filter((s) => s.includes('.png (')).map((s) => s.replace(/ \(\d+ B\)/, '')).join(', ')}`,
  ].filter(Boolean).join(' | ');
  return { pass: missing.length === 0 && problems.length === 0, detail };
}

// 21. Audio: canPlayType; route run emits sfx for jump, throw, cog and clear.
async function t21(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  const can = await page.evaluate(() => new Audio().canPlayType('audio/mpeg'));
  await replayUntil(page, route, { kind: 'none' });
  // sfx events carry data.id, the catalog sound name (for example kitten-jump).
  const ev = await page.evaluate(() => ({
    sfx: BB.events.filter((e) => e.type === 'sfx').map((e) => String(e.data && e.data.id)),
    sfxCount: BB.audio().sfxCount,
  }));
  const missing = ['jump', 'throw', 'cog', 'clear'].filter((k) => !ev.sfx.some((id) => id.toLowerCase().includes(k)));
  const ids = [...new Set(ev.sfx)];
  return checkAll([
    { ok: can === 'probably' || can === 'maybe', msg: `canPlayType('audio/mpeg') = "${can}"` },
    { ok: missing.length === 0, msg: missing.length ? `no sfx id for: ${missing.join(', ')} (ids seen: ${ids.join(', ')})` : `sfx ids for jump, throw, cog, clear: ${ids.join(', ')} (${ev.sfx.length} sfx, sfxCount ${ev.sfxCount})` },
  ]);
}

// ---- Multi-level shell: menu, level select, unlock, save, URL parameters, results (tests 22 to 32) ----------

const SAVE_KEY = 'bb.save.v1';
const NEW_KEYS = [
  'menu.play', 'menu.help', 'levels.locked', 'levels.soon', 'levels.cleared',
  'act.1.label', 'act.2.label', 'act.3.label', 'act.4.label', 'act.5.label', 'results.hits',
  'help.goal', 'help.keyboard', 'help.touch', 'help.gamepad', 'help.keyboard.body', 'help.touch.body', 'help.gamepad.body',
];

// Synthetic levels. Only Level 1 is built, so the unlock order, the next-level button and the results card
// would be untestable on real levels. These short floor-only levels go through the same registries a level
// file uses (window.BB_LEVELS and the built flag in window.BB_LEVEL_META). Each spec:
// {id, lengthKL, cogs: [x...], ribbons: [{x, id}...], hazards: [x...]}. The Hush never chases in them.
function synRegister(specs) {
  for (const s of specs) {
    const ents = [{ k: 'floor', x0: -5, x1: s.lengthKL + 60, y0: -20, y1: 0 }];
    (s.cogs || []).forEach((x, i) => ents.push({ k: 'cog', x, y: 1.0, id: 'c' + i }));
    (s.ribbons || []).forEach((r) => ents.push({ k: 'ribbon', x: r.x, y: 1.0, id: r.id }));
    (s.hazards || []).forEach((x) => ents.push({ k: 'hazard', x0: x, x1: x + 1, y0: 0, y1: 1.2, id: 'h' + x }));
    window.BB_LEVELS[s.id] = { id: s.id, lengthKL: s.lengthKL, hush: { chase: false }, entities: ents };
    window.BB_LEVEL_META.levels[s.id - 1].built = true;
  }
}
// Registers the specs after the page scripts have loaded but before the engine boots (a DOMContentLoaded
// listener added first runs first), so URL parameters see these levels.
function synInit(specs) {
  return `document.addEventListener('DOMContentLoaded', function () { (${synRegister.toString()})(${JSON.stringify(specs)}); });`;
}
function synPlayOut(max) {
  // Manual movement: nothing moves unless the player does. The play-out holds Right until the level is cleared.
  BB.setInput({ right: true });
  for (let i = 0; i < max && BB.state().screen === 'play'; i++) BB.advance(1);
  BB.setInput({ right: false });
  return BB.state().screen;
}
const SYN_A = { id: 2, lengthKL: 30, cogs: [8, 10, 12], ribbons: [{ x: 14, id: 'r1' }], hazards: [20] };
const SYN_B = { id: 2, lengthKL: 25, cogs: [8, 10, 12, 16], ribbons: [{ x: 14, id: 'r2' }] };
const SYN_L1 = { id: 1, lengthKL: 30, cogs: [8], ribbons: [] };
const SYN_L3 = { id: 3, lengthKL: 30, cogs: [8, 10], ribbons: [] };

async function load(page, query) {
  await page.goto(INDEX_URL + (query || ''), { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.BB === 'object' && window.BB !== null, null, { timeout: 5000 });
}
const screenOf = (page) => page.evaluate(() => BB.state().screen);
const isVis = (page, id) => page.locator(`[data-testid="${id}"]`).isVisible();
const visCount = (page, id) => page.locator(`[data-testid="${id}"]:visible`).count();
const storageOf = (page) => page.evaluate((k) => localStorage.getItem(k), SAVE_KEY);
const T_ = (page, key) => page.evaluate((k) => window.BB_t(k), key);

// 22. Menu flow: title, main menu, options, how to play, level select, Play, pause, Level select, Escape.
async function t22(browser) {
  const { page, errors } = await newGame(browser, { start: false });
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  rec((await screenOf(page)) === 'title' && (await isVis(page, 'screen-title')) && !(await isVis(page, 'screen-menu')), 'opens on the title, main menu hidden');
  // Enter with focus off the buttons (a click on a blank spot of the title) opens the menu and must not also press Play.
  {
    const g2 = await newGame(browser, { start: false });
    await g2.page.mouse.click(4, 4);
    await g2.page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    const offBtn = await g2.page.evaluate(() => { const a = document.activeElement; return !a || a.tagName !== 'BUTTON'; });
    const before = await screenOf(g2.page);
    await g2.page.keyboard.press('Enter');
    const afterEnter = await g2.page.evaluate(() => ({ screen: BB.state().screen, level: BB.state().level.id }));
    rec(before === 'title' && offBtn && afterEnter.screen === 'menu' && afterEnter.level === null,
      `Enter on the title with no button focused opens the menu, not a run (${before} > ${afterEnter.screen}, level ${afterEnter.level})`);
  }
  await page.click('[data-testid="btn-start"]');
  rec((await screenOf(page)) === 'menu' && (await isVis(page, 'screen-menu')) && !(await isVis(page, 'screen-title')), 'btn-start goes to the main menu (screen-menu)');
  const labels = await page.evaluate(() => ({
    play: document.querySelector('[data-testid="btn-play"]').textContent, playKey: BB_t('menu.play'),
    levels: document.querySelector('[data-testid="btn-levels-menu"]').textContent, levelsKey: BB_t('menu.level_select'),
  }));
  rec(labels.play === labels.playKey && labels.levels === labels.levelsKey, `btn-play "${labels.play}" and btn-levels-menu "${labels.levels}" carry catalog text`);
  rec((await visCount(page, 'btn-play')) === 1 && (await visCount(page, 'btn-levels-menu')) === 1 && (await visCount(page, 'btn-options')) === 1,
    'menu shows Play, Levels and Options (one visible btn-options)');
  // Options from the menu come back to the menu.
  await page.click('[data-testid="btn-options"]:visible');
  const optScreen = await screenOf(page);
  await page.click('[data-testid="btn-options-back"]');
  rec(optScreen === 'options' && (await screenOf(page)) === 'menu', `options from the menu (${optScreen}) and Back returns to the menu`);
  // How to play: three columns from the catalog.
  await page.click('[data-testid="btn-help"]');
  const help = await page.evaluate(() => ({
    text: document.querySelector('[data-testid="screen-help"]').innerText.replace(/\s+/g, ' '),
    need: ['help.goal', 'help.keyboard', 'help.touch', 'help.gamepad', 'help.keyboard.body', 'help.touch.body', 'help.gamepad.body']
      .map((k) => [k, BB_t(k).replace(/\s+/g, ' ').trim()]),
    screen: BB.state().screen,
  }));
  const missingHelp = help.need.filter(([, v]) => !help.text.includes(v)).map(([k]) => k);
  rec(help.screen === 'help' && missingHelp.length === 0, missingHelp.length ? `help card is missing: ${missingHelp.join(', ')}` : 'how-to-play card shows the goal and the keyboard, touch and gamepad controls from the catalog');
  await page.click('[data-testid="btn-help-back"]');
  rec((await screenOf(page)) === 'menu', 'Back from how to play returns to the menu');
  // Level select and back.
  await page.click('[data-testid="btn-levels-menu"]');
  rec((await screenOf(page)) === 'levels' && (await isVis(page, 'screen-levels')) && (await isVis(page, 'btn-level-1')), 'btn-levels-menu opens screen-levels with btn-level-1');
  await page.click('[data-testid="btn-levels-back"]');
  rec((await screenOf(page)) === 'menu', 'Back from the level select returns to the menu');
  // Play starts the first open level that is not cleared.
  await page.click('[data-testid="btn-play"]');
  const play = await page.evaluate(() => ({ screen: BB.state().screen, level: BB.state().level.id, music: BB.audio().music, row: BB.levels()[0].music }));
  rec(play.screen === 'play' && play.level === 1 && play.music === play.row, `btn-play starts level ${play.level} (screen ${play.screen}), music "${play.music}" is the level's act loop`);
  // Pause, then Level select from the pause screen.
  await page.waitForTimeout(150);
  await page.click('[data-testid="btn-pause"]');
  await page.waitForFunction(() => BB.state().screen === 'pause', null, { timeout: 3000 });
  const pauseLevels = await page.evaluate(() => ({ n: document.querySelectorAll('[data-testid="btn-levels"]').length, text: document.querySelector('[data-testid="btn-levels"]').textContent, key: BB_t('pause.map') }));
  rec(pauseLevels.n === 1 && pauseLevels.text === pauseLevels.key && (await visCount(page, 'btn-levels')) === 1, `pause screen has one btn-levels, labelled "${pauseLevels.text}"`);
  await page.click('[data-testid="btn-levels"]:visible');
  const left = await page.evaluate(() => ({ screen: BB.state().screen, music: BB.audio().music, id: BB.state().level.id }));
  rec(left.screen === 'levels' && (await isVis(page, 'screen-levels')) && left.music === null && left.id === null, `pause > btn-levels leaves the run for the level select (screen ${left.screen}, music ${left.music}, no level running)`);
  // Escape steps back, and a level card starts a fresh run.
  await page.keyboard.press('Escape');
  rec((await screenOf(page)) === 'menu', 'Escape on the level select returns to the menu');
  await page.click('[data-testid="btn-levels-menu"]');
  await page.click('[data-testid="btn-level-1"]');
  const again = await page.evaluate(() => ({ screen: BB.state().screen, level: BB.state().level.id, t: BB.state().t }));
  rec(again.screen === 'play' && again.level === 1 && again.t < 0.5, `btn-level-1 starts a fresh run (t ${again.t})`);
  rec(errors.length === 0, errors.length ? `errors: ${errors.slice(0, 3).join(' / ')}` : 'no console or page errors');
  return checkAll(items);
}

// 23. Level select: 15 cards in 5 acts, house order, states, and the metadata agrees with the level registry.
async function t23(browser) {
  const { page } = await newGame(browser, { start: false });
  await page.click('[data-testid="btn-start"]');
  await page.click('[data-testid="btn-levels-menu"]');
  const d = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-testid^="btn-level-"]')];
    const byId = (n) => document.querySelector(`[data-testid="btn-level-${n}"]`);
    const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const rows = BB.levels();
    const text = document.querySelector('[data-testid="screen-levels"]').innerText.replace(/\s+/g, ' ');
    return {
      n: cards.length,
      ids: cards.map((c) => c.getAttribute('data-testid')).sort(),
      states: cards.map((c) => [c.getAttribute('data-testid'), c.getAttribute('data-state'), c.disabled]),
      actTop: follows(byId(13), byId(1)), within: follows(byId(1), byId(2)) && follows(byId(2), byId(3)) && follows(byId(10), byId(11)),
      actsOrder: [5, 4, 3, 2].every((a) => follows(byId(a * 3 - 2), byId((a - 1) * 3 - 2))),
      titles: rows.map((r) => [r.id, BB_t(r.titleKey), cards.find((c) => c.getAttribute('data-level') === String(r.id)).innerText.includes(BB_t(r.titleKey))]),
      actText: [1, 2, 3, 4, 5].map((a) => [a, text.includes(BB_t('act.' + a + '.label')), text.includes(BB_t('act.' + a))]),
      soonText: text.includes(BB_t('levels.soon')),
      rows: rows.map((r) => ({ id: r.id, act: r.act, titleKey: r.titleKey, music: r.music, bpm: r.bpm, lengthKL: r.lengthKL, built: r.built, state: r.state })),
      bpmTable: BB.tuning.beat.bpmByLevel,
      registered: rows.map((r) => !!(window.BB_LEVELS && window.BB_LEVELS[r.id])),
    };
  });
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  rec(d.n === 15 && d.ids.length === 15, `${d.n} level buttons (btn-level-1 to btn-level-15)`);
  rec(d.actTop && d.actsOrder, 'house order: Act V (levels 13 to 15) at the top, then IV, III, II, Act I at the bottom');
  rec(d.within, 'within an act the levels run 1, 2, 3 left to right');
  const badAct = d.actText.filter(([, a, b]) => !a || !b).map(([a]) => a);
  rec(badAct.length === 0, badAct.length ? `act headings missing for acts ${badAct.join(', ')}` : 'five act headings, each with its act.N.label and act.N text');
  rec(d.titles.every(([, , ok]) => ok), 'every card shows its level.N title from the catalog');
  const actsOk = d.rows.every((r) => r.act === Math.ceil(r.id / 3) && r.titleKey === 'level.' + r.id);
  rec(actsOk, 'levels 1 to 15 map to acts 1 to 5, three each, with level.N title keys');
  const bpmOk = d.rows.every((r) => r.bpm === d.bpmTable[String(r.id)] && r.bpm > 0);
  rec(bpmOk, `bpm per level comes from tuning beat.bpmByLevel (level 1 ${d.rows[0].bpm}, level 15 ${d.rows[14].bpm})`);
  rec(d.rows.every((r) => typeof r.music === 'string' && r.music.length > 0), `each row names a music track (level 1 "${d.rows[0].music}", level 15 "${d.rows[14].music}")`);
  const stateOk = d.rows[0].state === 'open' && d.rows.slice(1).every((r) => r.state === 'soon');
  const btnOk = d.states.every(([id, st, dis]) => (id === 'btn-level-1' ? st === 'open' && dis === false : st === 'soon' && dis === true));
  rec(stateOk && btnOk && d.soonText, 'shipped build: level 1 open, levels 2 to 15 coming soon (disabled, data-state soon, "coming soon" text)');
  // Metadata against the registry: built means a level file registered it; lengthKL is the level's own length.
  const regOk = d.rows.every((r, i) => r.built === d.registered[i]);
  rec(regOk, `built flags match the level registry (${d.rows.filter((r) => r.built).map((r) => r.id).join(', ') || 'none'} built; the level2.js and level3.js stubs register nothing)`);
  const len = await page.evaluate(() => BB.levels().filter((r) => r.built).map((r) => ({ id: r.id, meta: r.lengthKL, real: BB.start(r.id, { testMode: true }).level.length, music: BB.audio().music, row: r.music })));
  rec(len.length > 0 && len.every((l) => l.meta === l.real), `lengthKL in the metadata equals the level's own length: ${len.map((l) => `${l.id}: ${l.meta} / ${l.real}`).join('; ')}`);
  rec(len.every((l) => l.music === l.row), 'a started level plays the music track its metadata row names');
  rec(d.rows.filter((r) => !r.built).every((r) => r.lengthKL === null), 'lengthKL is null until a level is built');
  return checkAll(items);
}

// 24. Unlock order: one level at a time, in order. Synthetic levels (the real Level 1 is replaced in this page only).
async function t24(browser) {
  const { page } = await newGame(browser);
  await page.evaluate(synRegister, [SYN_L1, { ...SYN_A, cogs: [8], ribbons: [], hazards: [] }, SYN_L3]);
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  const states = () => page.evaluate(() => BB.levels().slice(0, 5).map((r) => `${r.id}:${r.state}${r.cleared ? '+' : ''}`).join(' '));
  await page.evaluate(() => BB.start(1, { testMode: true }));
  rec((await states()) === '1:open 2:locked 3:locked 4:soon 5:soon', `fresh save: ${await states()} (1 open, built 2 and 3 locked, unbuilt soon)`);
  await page.evaluate(synPlayOut, 2000);
  let r = await page.evaluate(() => ({ screen: BB.state().screen, res: BB.state().results }));
  rec(r.screen === 'clear' && r.res && r.res.level === 1 && r.res.nextLevel === 2, `level 1 clears: next level is ${r.res && r.res.nextLevel}`);
  rec((await states()) === '1:open+ 2:open 3:locked 4:soon 5:soon', `after clearing 1: ${await states()}`);
  rec((await isVis(page, 'btn-next')) && (await visCount(page, 'btn-continue')) === 0, 'results card shows btn-next (and not btn-continue) when the next level is built and open');
  await page.click('[data-testid="btn-levels"]:visible');
  rec((await screenOf(page)) === 'levels', 'results btn-levels opens the level select');
  const cards = await page.evaluate(() => ['btn-level-2', 'btn-level-3'].map((id) => { const c = document.querySelector(`[data-testid="${id}"]`); return [c.getAttribute('data-state'), c.disabled, c.innerText.includes(BB_t('levels.locked'))]; }));
  rec(cards[0][0] === 'open' && cards[0][1] === false && cards[1][0] === 'locked' && cards[1][1] === true && cards[1][2], `level 2 card open and enabled; level 3 card locked, disabled, labelled "locked": ${JSON.stringify(cards)}`);
  await page.evaluate(() => document.querySelector('[data-testid="btn-level-3"]').click());
  rec((await screenOf(page)) === 'levels', 'a locked card does nothing when clicked');
  await page.click('[data-testid="btn-level-2"]');
  rec((await page.evaluate(() => [BB.state().screen, BB.state().level.id].join())) === 'play,2', 'btn-level-2 starts level 2');
  await page.evaluate(synPlayOut, 2000);
  rec((await states()) === '1:open+ 2:open+ 3:open 4:soon 5:soon', `after clearing 2: ${await states()}`);
  await page.click('[data-testid="btn-next"]');
  rec((await page.evaluate(() => [BB.state().screen, BB.state().level.id].join())) === 'play,3', 'btn-next starts level 3');
  await page.evaluate(synPlayOut, 2000);
  r = await page.evaluate(() => ({ screen: BB.state().screen, next: BB.state().results.nextLevel }));
  rec(r.screen === 'clear' && r.next === 0 && (await visCount(page, 'btn-next')) === 0 && (await visCount(page, 'btn-continue')) === 1,
    'level 4 is not built, so level 3 shows btn-continue and no btn-next');
  await page.click('[data-testid="btn-continue"]');
  rec((await screenOf(page)) === 'menu', 'btn-continue returns to the main menu');
  // Test mode keeps its save in memory and starts it fresh each time.
  await page.evaluate(() => BB.start(1, { testMode: true }));
  rec((await states()) === '1:open 2:locked 3:locked 4:soon 5:soon', 'a new test-mode start begins from an empty save again');
  await page.evaluate(() => BB.start(1, { testMode: true, unlockAll: true }));
  rec((await states()) === '1:open 2:open 3:open 4:soon 5:soon', `unlockAll opens every built level at once, unbuilt ones stay soon: ${await states()}`);
  return checkAll(items);
}

// 25. Save round trip with the real Level 1: format, reload, options, reset, damaged saves, merge rule.
async function t25(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page, errors } = await newGame(browser, { start: false });
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  rec((await storageOf(page)) === null, 'nothing is stored before anything is played');
  const r = await replayUntil(page, route, { kind: 'clear' }, { testMode: true, save: true });
  if (!r.ok) return fail('the route did not clear Level 1, so the save cannot be checked');
  const got = await page.evaluate(() => ({ res: BB.state().results, save: BB.save.get() }));
  const raw = await storageOf(page);
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch (e) { /* reported below */ }
  rec(parsed !== null && parsed.version === 1 && Object.keys(parsed).sort().join() === 'levels,options,version', `localStorage ${SAVE_KEY} holds {version, levels, options}`);
  const row = parsed && parsed.levels && parsed.levels['1'];
  rec(!!row && Object.keys(row).sort().join() === 'bestCogs,bestTimeS,cleared,hits,ribbons', `level row has cleared, bestCogs, ribbons, bestTimeS, hits: ${JSON.stringify(row)}`);
  rec(!!row && row.cleared === true && row.bestCogs === got.res.cogs && row.hits === got.res.hits && row.bestTimeS === got.res.timeS
    && JSON.stringify(row.ribbons) === JSON.stringify([...got.res.ribbonIds].sort()) && row.ribbons.length === got.res.ribbons,
    `row matches the results card: cogs ${got.res.cogs}, ribbons ${got.res.ribbons} (${(row && row.ribbons || []).join(',')}), time ${got.res.timeS} s, hits ${got.res.hits}`);
  rec(JSON.stringify(got.save) === JSON.stringify(parsed), 'BB.save.get() equals the stored JSON');
  // Reload: the record comes back, and the level select shows it.
  await load(page);
  const back = await page.evaluate(() => ({ lv: BB.levels()[0], save: BB.save.get() }));
  rec(back.lv.cleared && back.lv.bestCogs === got.res.cogs && back.lv.ribbons.length === got.res.ribbons && back.lv.bestTimeS === got.res.timeS && back.lv.hits === got.res.hits,
    `after a reload level 1 is still cleared with ${back.lv.bestCogs} cogs, ${back.lv.ribbons.length} ribbons, ${back.lv.bestTimeS} s, ${back.lv.hits} hits`);
  await page.click('[data-testid="btn-start"]');
  await page.click('[data-testid="btn-levels-menu"]');
  const card = await page.evaluate(() => { const c = document.querySelector('[data-testid="btn-level-1"]'); return { cleared: c.getAttribute('data-cleared'), cogs: c.getAttribute('data-best-cogs'), rib: c.getAttribute('data-ribbons'), text: c.innerText.replace(/\s+/g, ' ') }; });
  rec(card.cleared === '1' && card.cogs === String(got.res.cogs) && card.rib === String(got.res.ribbons) && card.text.includes(String(got.res.cogs)), `level 1 card shows cleared, ${card.cogs} cogs, ${card.rib} ribbons: "${card.text}"`);
  await page.click('[data-testid="btn-levels-back"]');
  await page.click('[data-testid="btn-play"]');
  rec((await screenOf(page)) === 'levels', 'Play with nothing left to clear opens the level select');
  // Options persist between visits.
  await page.click('[data-testid="btn-levels-back"]');
  await page.click('[data-testid="btn-options"]:visible');
  await page.click('[data-testid="opt-extraHit"]');
  await page.click('[data-testid="opt-captions"]');
  const optsNow = await page.evaluate(() => BB.options());
  rec(optsNow.extraHit === true && optsNow.captions === true && JSON.parse(await storageOf(page)).options.extraHit === true, 'options changed on the options screen are written to the save');
  await load(page);
  const optsBack = await page.evaluate(() => BB.options());
  rec(optsBack.extraHit === true && optsBack.captions === true && optsBack.leftHanded === false, `after a reload the options are back: ${JSON.stringify(optsBack)}`);
  // Test mode starts from the defaults and leaves the stored save alone.
  const before = await storageOf(page);
  const testOpts = await page.evaluate(() => { BB.start(1, { testMode: true }); BB.options({ leftHanded: true }); return BB.options(); });
  rec(testOpts.extraHit === false && testOpts.captions === false && (await storageOf(page)) === before, 'a plain test-mode start does not take the saved options, and setting options there does not write the save');
  // Reset.
  await load(page);
  const rs = await page.evaluate(() => BB.save.reset());
  rec(Object.keys(rs.levels).length === 0 && (await storageOf(page)) === null && !(await page.evaluate(() => BB.levels()[0].cleared)), 'BB.save.reset() empties the save and removes the stored key');
  // Damaged and foreign saves become the defaults, without errors.
  await page.evaluate((k) => localStorage.setItem(k, 'not json {'), SAVE_KEY);
  await load(page);
  const bad1 = await page.evaluate(() => ({ lv: BB.levels()[0].cleared, state: BB.levels()[0].state, screen: BB.state().screen }));
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ version: 9, levels: { 1: { cleared: true, bestCogs: 3, ribbons: [], bestTimeS: 5, hits: 0 } }, options: {} })), SAVE_KEY);
  await load(page);
  const bad2 = await page.evaluate(() => BB.levels()[0].cleared);
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ version: 1, levels: { 1: { cleared: 'yes', bestCogs: -4, ribbons: [7, 'r1', 'r1'], bestTimeS: 'x', hits: 1.5 }, 99: { cleared: true } }, options: { gameSpeed: 7, extraHit: 'maybe', captions: true } })), SAVE_KEY);
  await load(page);
  const bad3 = await page.evaluate(() => ({ lv: BB.levels()[0], save: BB.save.get(), opts: BB.options() }));
  rec(bad1.lv === false && bad1.state === 'open' && bad1.screen === 'title' && bad2 === false, 'unparsable and wrong-version saves load as the defaults');
  rec(bad3.lv.cleared === false && bad3.lv.bestCogs === 0 && JSON.stringify(bad3.lv.ribbons) === '["r1"]' && bad3.lv.hits === 1 && bad3.lv.bestTimeS === null
    && !('99' in bad3.save.levels) && bad3.opts.captions === true && bad3.opts.extraHit === false && bad3.opts.gameSpeed === 1,
    `bad fields are cleaned (row ${JSON.stringify(bad3.save.levels['1'])}, options ${JSON.stringify(bad3.opts)})`);
  // The merge rule, on the pure save module.
  const m = await page.evaluate(() => {
    const S = window.BB_SAVE, d = S.defaults();
    const a = S.recordClear(d, 4, { cogs: 5, ribbons: ['r1'], timeS: 100, hits: 2 });
    const b = S.recordClear(d, 4, { cogs: 3, ribbons: ['r2'], timeS: 120, hits: 1 });
    const mid = JSON.parse(JSON.stringify(d.levels['4']));
    const c = S.recordClear(d, 4, { cogs: 9, ribbons: [], timeS: 90, hits: 4 });
    return { a, b, c, mid, end: d.levels['4'], unlocked: [1, 2, 3, 5].map((n) => S.isUnlocked(d, n, false)), all: S.isUnlocked(S.defaults(), 9, true) };
  });
  rec(m.a.firstClear && !m.b.firstClear && m.mid.bestCogs === 5 && m.mid.bestTimeS === 100 && m.mid.hits === 1 && JSON.stringify(m.mid.ribbons) === '["r1","r2"]',
    `merge: a worse replay keeps the best cogs and time, takes fewer hits, and adds ribbons: ${JSON.stringify(m.mid)}`);
  rec(m.c.newBestCogs && m.c.newBestTime && m.end.bestCogs === 9 && m.end.bestTimeS === 90 && m.end.hits === 1 && m.end.cleared, `merge: a better replay raises cogs to ${m.end.bestCogs} and lowers time to ${m.end.bestTimeS}, flagged as new bests`);
  rec(JSON.stringify(m.unlocked) === '[true,false,false,true]' && m.all === true, `unlock rule: level N opens when N-1 is cleared (with level 4 cleared: ${JSON.stringify(m.unlocked)} for 1, 2, 3, 5); the unlock-all override opens any`);
  rec(errors.length === 0, errors.length ? `errors: ${errors.slice(0, 3).join(' / ')}` : 'no console or page errors');
  return checkAll(items);
}

// 26. Test mode never reads or writes the real save, unless save:true is passed.
async function t26(browser) {
  const { page } = await newGame(browser, { start: false });
  const seed = JSON.stringify({ version: 1, levels: { 1: { cleared: true, bestCogs: 7, ribbons: ['r1'], bestTimeS: 99.5, hits: 0 } }, options: { extraHit: true } });
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SAVE_KEY, seed]);
  await load(page);
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  const boot = await page.evaluate(() => ({ lv: BB.levels()[0].cleared, extra: BB.options().extraHit }));
  rec(boot.lv && boot.extra, 'a real (live) page load reads the stored save and its options');
  await page.evaluate(synRegister, [SYN_L1, SYN_A]);
  await page.evaluate(() => BB.start(1, { testMode: true }));
  const t = await page.evaluate(() => ({ save: BB.save.get(), s2: BB.levels()[1].state, extra: BB.options().extraHit }));
  rec(Object.keys(t.save.levels).length === 0 && t.s2 === 'locked' && t.extra === false, `test-mode start ignores the stored save (levels ${JSON.stringify(t.save.levels)}, level 2 ${t.s2}, extraHit ${t.extra})`);
  await page.evaluate(synPlayOut, 2000);
  await page.evaluate(() => BB.options({ captions: true }));
  rec((await storageOf(page)) === seed, 'clearing a level and setting options in test mode leave the stored save byte for byte unchanged');
  const kept = await page.evaluate(() => { BB.start(1, { testMode: true }); return BB.options().captions; });
  rec(kept === true, 'options a test sets itself survive the next test-mode start');
  // save:true opts in: the stored save is read, and clears and options are written.
  const s = await page.evaluate(() => { BB.start(1, { testMode: true, save: true }); return { lv1: BB.save.get().levels['1'], s2: BB.levels()[1].state, extra: BB.options().extraHit }; });
  rec(s.lv1 && s.lv1.cleared && s.lv1.bestCogs === 7 && s.s2 === 'open' && s.extra === true, `save:true reads the stored save: level 1 cleared, level 2 ${s.s2}, saved options applied`);
  await page.evaluate(() => BB.options({ leftHanded: true }));
  await page.evaluate(() => BB.start(2, { testMode: true, save: true }));
  await page.evaluate(synPlayOut, 2000);
  const w = JSON.parse(await storageOf(page));
  rec(w.options.leftHanded === true && w.levels['2'] && w.levels['2'].cleared && w.levels['1'].bestCogs === 7, `save:true writes: options.leftHanded ${w.options.leftHanded}, level 2 ${JSON.stringify(w.levels['2'])}`);
  return checkAll(items);
}

// 27. URL parameters: ?level=N, ?unlock=all, ?reset=1.
async function t27(browser) {
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  const syn = synInit([SYN_L1, { ...SYN_A, cogs: [8], ribbons: [], hazards: [] }]);
  // Without synthetic levels: the real build (level 1 only).
  {
    const { page, errors } = await newGame(browser, { start: false, query: '?level=1' });
    const s = await page.evaluate(() => ({ screen: BB.state().screen, id: BB.state().level.id, music: BB.audio().music }));
    rec(s.screen === 'play' && s.id === 1 && !(await isVis(page, 'screen-title')), `?level=1 starts level 1 directly (screen ${s.screen}, level ${s.id})`);
    const fall = [];
    for (const q of ['?level=7', '?level=2', '?level=0', '?level=-3', '?level=abc', '?level=', '?level=99', '?level=1.5x']) {
      await load(page, q);
      fall.push(`${q}: ${await screenOf(page)}`);
    }
    const bad = fall.filter((f) => !f.endsWith(': title'));
    rec(bad.length === 0, bad.length ? `did not fall back quietly: ${bad.join(', ')}` : `unbuilt, unknown and malformed ?level values fall back to the title (${fall.slice(0, 4).join('; ')} ...)`);
    rec(errors.length === 0, errors.length ? `errors: ${errors.slice(0, 3).join(' / ')}` : 'no console errors for any ?level value');
  }
  // With synthetic levels 1 and 2: a locked level, then ?unlock=all.
  {
    const { page, errors } = await newGame(browser, { start: false, init: syn, query: '?level=2' });
    rec((await screenOf(page)) === 'title', '?level=2 for a built level that is still locked falls back to the title');
    await load(page, '?level=2&unlock=all');
    const u = await page.evaluate(() => ({ screen: BB.state().screen, id: BB.state().level.id }));
    rec(u.screen === 'play' && u.id === 2, `?level=2&unlock=all starts level 2 (screen ${u.screen}, level ${u.id})`);
    await load(page, '?unlock=all');
    const rows = await page.evaluate(() => BB.levels().slice(0, 4).map((r) => `${r.id}:${r.state}`).join(' '));
    rec(rows === '1:open 2:open 3:soon 4:soon', `?unlock=all opens every built level and not the unbuilt ones: ${rows}`);
    await page.click('[data-testid="btn-start"]');
    await page.click('[data-testid="btn-levels-menu"]');
    rec(!(await page.locator('[data-testid="btn-level-2"]').isDisabled()), 'with ?unlock=all the level 2 card is enabled');
    rec((await storageOf(page)) === null, '?unlock=all is not written to the save');
    await load(page);
    await page.evaluate(synRegister, [SYN_A]);
    rec((await page.evaluate(() => BB.levels()[1].state)) === 'locked', 'a plain load afterwards has level 2 locked again');
    rec(errors.length === 0, errors.length ? `errors: ${errors.slice(0, 3).join(' / ')}` : 'no console errors');
  }
  // ?reset=1
  {
    const { page, errors } = await newGame(browser, { start: false });
    const seed = JSON.stringify({ version: 1, levels: { 1: { cleared: true, bestCogs: 5, ribbons: [], bestTimeS: 80, hits: 1 } }, options: { extraHit: true } });
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SAVE_KEY, seed]);
    await load(page);
    rec((await page.evaluate(() => BB.levels()[0].cleared)) === true, 'seeded save is read on a plain load');
    await load(page, '?reset=1');
    const r = await page.evaluate(() => ({ lv: BB.levels()[0].cleared, save: BB.save.get(), opts: BB.options() }));
    rec(r.lv === false && Object.keys(r.save.levels).length === 0 && r.opts.extraHit === false && (await storageOf(page)) === null, '?reset=1 clears the stored save and its options');
    await page.evaluate(() => BB.options({ captions: true }));
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof window.BB === 'object', null, { timeout: 5000 });
    const afterReload = await page.evaluate(() => BB.options().captions);
    rec(afterReload === true, 'after ?reset=1 a plain reload keeps what was saved since (the parameter is removed from the address)');
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SAVE_KEY, seed]);
    await load(page, '?reset=1&level=1');
    const both = await page.evaluate(() => ({ screen: BB.state().screen, cleared: BB.levels()[0].cleared }));
    rec(both.screen === 'play' && both.cleared === false, '?reset=1&level=1 clears the save, then starts level 1');
    rec(errors.length === 0, errors.length ? `errors: ${errors.slice(0, 3).join(' / ')}` : 'no console errors');
  }
  return checkAll(items);
}

// 28. Results card: figures, buttons, retry, next level, new best and the merge into the save.
async function t28(browser) {
  const { page } = await newGame(browser);
  await page.evaluate(synRegister, [SYN_A]);
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  await page.evaluate(() => BB.start(2, { testMode: true }));
  await page.evaluate(synPlayOut, 2000);
  const a = await page.evaluate(() => ({ res: BB.state().results, hush: BB.state().hush.active, text: {
    cogs: document.querySelector('[data-testid="results-cogs"]').innerText.replace(/\s+/g, ''),
    ribbons: document.querySelector('[data-testid="results-ribbons"]').innerText.replace(/\s+/g, ''),
    time: document.querySelector('[data-testid="results-time"]').innerText.replace(/\s+/g, ''),
    hits: document.querySelector('[data-testid="results-hits"]').innerText.replace(/\s+/g, ''),
    keys: ['results.cogs', 'results.ribbons', 'results.time', 'results.hits'].map((k) => BB_t(k).replace(/\s+/g, '')),
  } }));
  const r = a.res;
  rec(r && r.cogs === 3 && r.cogTotal === 3 && r.ribbons === 1 && r.hits === 1 && r.timeS > 5.9 && r.timeS < 6.2, `results: ${r && r.cogs}/${r && r.cogTotal} cogs, ${r && r.ribbons} ribbon, ${r && r.timeS} s, ${r && r.hits} hit (the hazard)`);
  const secs = Math.floor(r.timeS);
  const mm = String(Math.floor(secs / 60)), ss = (secs % 60 < 10 ? '0' : '') + (secs % 60);
  rec(a.text.cogs === `${a.text.keys[0]}33` && a.text.ribbons.startsWith(`${a.text.keys[1]}11`) && a.text.time === `${a.text.keys[2]}${mm}${ss}` && a.text.hits === `${a.text.keys[3]}1`,
    `card rows read: ${JSON.stringify(a.text.cogs)} ${JSON.stringify(a.text.ribbons)} ${JSON.stringify(a.text.time)} ${JSON.stringify(a.text.hits)}`);
  rec(a.hush === false, 'a level with hush: {chase: false} never starts the chase');
  rec((await isVis(page, 'btn-levels')) && (await isVis(page, 'btn-retry')) && (await isVis(page, 'btn-continue')) && (await visCount(page, 'btn-next')) === 0, 'level 3 is not built here: card shows btn-continue, btn-levels, btn-retry (no btn-next)');
  rec((await visCount(page, 'screen-clear')) === 1 && (await page.locator('[data-testid="screen-clear"]').innerText()).includes(await T_(page, 'results.title')), 'screen-clear shows the results title');
  rec(!(await page.locator('[data-testid="screen-clear"]').innerText()).includes(await T_(page, 'results.new_best')), 'the first clear shows no "new best" line');
  // Retry: a fresh run of the same level.
  await page.click('[data-testid="btn-retry"]');
  const rt = await page.evaluate(() => ({ screen: BB.state().screen, id: BB.state().level.id, t: BB.state().t, cogs: BB.state().cogs, clears: BB.events.filter((e) => e.type === 'clear').length }));
  rec(rt.screen === 'play' && rt.id === 2 && rt.t === 0 && rt.cogs === 0 && rt.clears === 0, `btn-retry starts level ${rt.id} again from the start (t ${rt.t}, cogs ${rt.cogs}, ${rt.clears} clear events)`);
  // The same layout again: no new best.
  await page.evaluate(synPlayOut, 2000);
  const same = await page.evaluate(() => BB.state().results);
  rec(same.cogs === 3 && !same.newBestCogs && !same.newBestTime, `a repeat of the same clear is no new best (cogs ${same.cogs}, newBestCogs ${same.newBestCogs}, newBestTime ${same.newBestTime})`);
  // A better layout (more cogs, shorter run, no hazard, the other ribbon): new bests; hits keep the fewest; ribbons unite.
  await page.evaluate(synRegister, [SYN_B]);
  await page.click('[data-testid="btn-retry"]');
  await page.evaluate(synPlayOut, 2000);
  const c = await page.evaluate(() => ({ res: BB.state().results, text: document.querySelector('[data-testid="screen-clear"]').innerText, save: BB.save.get().levels['2'] }));
  rec(c.res.cogs === 4 && c.res.newBestCogs && c.res.newBestTime, `better layout: ${c.res.cogs} cogs, newBestCogs ${c.res.newBestCogs}, newBestTime ${c.res.newBestTime}`);
  rec(c.text.includes(await T_(page, 'results.new_best')), 'the "new best" line is shown on the card');
  rec(c.save.bestCogs === 4 && JSON.stringify(c.save.ribbons) === '["r1","r2"]' && c.save.hits === 0 && c.save.bestTimeS === c.res.timeS && c.res.timeS < 5.5,
    `save merged: ${JSON.stringify(c.save)}`);
  // Back to the worse layout: nothing in the record gets worse.
  await page.evaluate(synRegister, [SYN_A]);
  await page.click('[data-testid="btn-retry"]');
  await page.evaluate(synPlayOut, 2000);
  const d = await page.evaluate(() => ({ res: BB.state().results, save: BB.save.get().levels['2'] }));
  rec(d.res.cogs === 3 && !d.res.newBestCogs && !d.res.newBestTime && d.save.bestCogs === 4 && d.save.hits === 0 && d.save.bestTimeS === c.res.timeS, `a worse replay changes nothing: ${JSON.stringify(d.save)}`);
  // btn-next when the next level is built; btn-levels and btn-continue destinations.
  await page.evaluate(synRegister, [SYN_L3]);
  await page.evaluate(() => BB.start(2, { testMode: true }));
  await page.evaluate(synPlayOut, 2000);
  rec((await visCount(page, 'btn-next')) === 1 && (await visCount(page, 'btn-continue')) === 0, 'with level 3 built the card shows btn-next instead of btn-continue');
  await page.click('[data-testid="btn-next"]');
  rec((await page.evaluate(() => `${BB.state().screen},${BB.state().level.id}`)) === 'play,3', 'btn-next starts level 3');
  await page.evaluate(synPlayOut, 2000);
  await page.click('[data-testid="btn-levels"]:visible');
  rec((await screenOf(page)) === 'levels' && (await page.evaluate(() => BB.audio().music)) === null, 'btn-levels on the card opens the level select and stops the music');
  return checkAll(items);
}

// 29. Live mode: P and Esc end a pause in real time (the frame loop used to stop stepping while paused).
async function t29(browser) {
  const { page } = await newGame(browser, { start: false });
  await page.evaluate(() => { BB.start(1, { testMode: true }); BB.live(true); });
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  await page.waitForFunction(() => BB.state().t > 0.3, null, { timeout: 5000 });
  for (const key of ['p', 'Escape']) {
    await page.keyboard.down(key);
    await page.waitForTimeout(120);
    await page.keyboard.up(key);
    const paused = await page.waitForFunction(() => BB.state().screen === 'pause', null, { timeout: 3000 }).then(() => true).catch(() => false);
    const t0 = await page.evaluate(() => BB.state().t);
    await page.waitForTimeout(300);
    const frozen = (await page.evaluate(() => BB.state().t)) === t0;
    await page.keyboard.down(key);
    await page.waitForTimeout(120);
    await page.keyboard.up(key);
    const resumed = await page.waitForFunction(() => BB.state().screen === 'play', null, { timeout: 3000 }).then(() => true).catch(() => false);
    const t1 = await page.evaluate(() => BB.state().t);
    await page.waitForTimeout(300);
    const moving = (await page.evaluate(() => BB.state().t)) > t1;
    rec(paused && frozen && resumed && moving, `${key}: pauses (${paused}), time frozen (${frozen}), the same key resumes (${resumed}), time moves again (${moving})`);
  }
  // Escape closes the options overlay opened from the pause screen instead of pausing.
  await page.keyboard.down('p'); await page.waitForTimeout(120); await page.keyboard.up('p');
  await page.waitForFunction(() => BB.state().screen === 'pause', null, { timeout: 3000 });
  await page.click('[data-testid="btn-options"]:visible');
  rec((await screenOf(page)) === 'options', 'options open from the pause screen');
  await page.keyboard.press('Escape');
  rec((await screenOf(page)) === 'pause', 'Escape on the options screen goes back to the pause screen');
  return checkAll(items);
}

// 30. Text: the new screens only show catalog values or digits (the text guard), and use the whole catalog value.
async function t30(browser) {
  const { page } = await newGame(browser, { start: false });
  await page.evaluate(synRegister, [SYN_L1, SYN_A, SYN_L3]);
  // BB.start clears the text log, so it comes first; every screen visited after it is logged.
  await page.evaluate(() => BB.start(1, { testMode: true }));
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  await page.evaluate(synPlayOut, 2000);                            // results card
  await page.click('[data-testid="btn-levels"]:visible');           // level select, level 2 open, level 3 locked
  await page.click('[data-testid="btn-level-2"]');
  await page.click('[data-testid="btn-pause"]');
  await page.evaluate(() => BB.advance(2));                         // pause screen
  await page.click('[data-testid="btn-levels"]:visible');           // pause > level select
  await page.click('[data-testid="btn-levels-back"]');              // main menu
  await page.click('[data-testid="btn-help"]');                     // how to play
  await page.click('[data-testid="btn-help-back"]');
  await page.click('[data-testid="btn-options"]:visible');          // options from the menu
  await page.click('[data-testid="btn-options-back"]');
  const data = await page.evaluate(() => ({ log: BB.textLog, en: Object.values(window.BB_STRINGS.en), keys: ['menu.play', 'menu.help', 'levels.soon', 'levels.locked', 'levels.cleared', 'act.5.label', 'act.1', 'results.hits', 'results.time', 'help.goal', 'help.keyboard.body', 'help.touch.body', 'help.gamepad.body', 'level.15', 'pause.map'].map((k) => [k, BB_t(k)]) }));
  const exact = new Set(data.en);
  const bad = [...new Set(data.log.filter((e) => !exact.has(e) && !/^\d+$/.test(e)))];
  rec(data.log.length > 0 && bad.length === 0, bad.length ? `${bad.length} entries are not catalog values: ${bad.slice(0, 6).map((s) => JSON.stringify(s)).join(', ')}` : `all ${data.log.length} logged strings are catalog values or digits`);
  const seen = new Set(data.log);
  const notSeen = data.keys.filter(([, v]) => !seen.has(v)).map(([k]) => k);
  rec(notSeen.length === 0, notSeen.length ? `never reached the screen (so never checked): ${notSeen.join(', ')}` : 'the level select, pause, menu, help card and results card all reached the text guard');
  return checkAll(items);
}

// 31. Catalog: the new keys exist in all 7 languages, are marked translated, and strings.js matches the catalog.
async function t31() {
  const cat = JSON.parse(fs.readFileSync(path.resolve(PLAYTEST_DIR, '..', 'localization', 'Localizable.xcstrings'), 'utf8'));
  const langs = ['en', 'ja', 'ko', 'de', 'fr', 'es', 'pt-BR'];
  const vm = require('vm');
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.resolve(PLAYTEST_DIR, 'strings.js'), 'utf8'), sb);
  const S = sb.window.BB_STRINGS;
  const problems = [];
  for (const k of NEW_KEYS) {
    const e = cat.strings[k];
    if (!e) { problems.push(`${k} missing from the catalog`); continue; }
    for (const l of langs) {
      const u = e.localizations && e.localizations[l] && e.localizations[l].stringUnit;
      if (!u || typeof u.value !== 'string' || !u.value.trim()) problems.push(`${k} ${l}: empty`);
      else if (u.state !== 'translated') problems.push(`${k} ${l}: state ${u.state}`);
      else if (!S[l] || S[l][k] !== u.value) problems.push(`${k} ${l}: strings.js differs from the catalog (regenerate with tools/build_strings.py)`);
    }
    for (const l of ['ja', 'ko']) {
      if (k.endsWith('.body') && e.localizations[l].stringUnit.value === e.localizations.en.stringUnit.value) problems.push(`${k} ${l}: still English`);
    }
    for (const l of langs) {
      const v = e.localizations[l] && e.localizations[l].stringUnit.value;
      if (k.endsWith('.body') && v && (v.split('\n').length !== e.localizations.en.stringUnit.value.split('\n').length)) problems.push(`${k} ${l}: line count differs from en`);
    }
  }
  const total = Object.keys(cat.strings).length;
  const enKeys = Object.keys(S.en).length;
  if (enKeys !== total) problems.push(`strings.js has ${enKeys} en keys, the catalog ${total}`);
  return problems.length ? fail(problems.slice(0, 6).join(' | ')) : pass(`${NEW_KEYS.length} new keys have all 7 languages, state translated, and strings.js matches the catalog (${total} keys)`);
}

// 32. Screenshots of the new screens at dsf 2: menu, levels, help, results.
async function t32(browser) {
  const shots = [];
  const problems = [];
  const specs = [SYN_L1, SYN_A, SYN_L3, { id: 4, lengthKL: 30 }, { id: 5, lengthKL: 30 }];
  try {
    const { page } = await newGame(browser, { dsf: 2, start: false });
    await page.click('[data-testid="btn-start"]');
    await shotTo(page, 'menu', shots);
    await page.click('[data-testid="btn-help"]');
    await shotTo(page, 'help', shots);
  } catch (e) { problems.push(`menu/help: ${firstLine(e.message)}`); }
  try {
    const { page } = await newGame(browser, { dsf: 2 });
    await page.evaluate(synRegister, specs);
    await page.evaluate(() => { BB.start(1, { testMode: true }); });
    await page.evaluate(synPlayOut, 2000);
    await shotTo(page, 'results', shots);
    await page.click('[data-testid="btn-levels"]:visible');
    await shotTo(page, 'levels', shots);
  } catch (e) { problems.push(`results/levels: ${firstLine(e.message)}`); }
  const expected = ['menu', 'help', 'results', 'levels'];
  const missing = expected.filter((n) => !fs.existsSync(path.join(SHOT_DIR, `${n}.png`)));
  return { pass: missing.length === 0 && problems.length === 0, detail: [missing.length ? `missing: ${missing.join(', ')}` : `all ${expected.length} screenshots written`, ...problems].join(' | ') };
}

// ===== Headbutt and Purr (SPEC "Headbutt and Purr"), tests 33 to 49 =====================================
// They run on level 99, the test-only level (level99.js, registered in BB_LEVELS and absent from the level select):
// a flat floor with an open runway to x 55 (a springboard, the one surface that answers a pounce, so T.fill can bank steps
// there), a crust at x 60, a plain wall at 80, a floating dish at 100, a tall wall at 120, a 6 KL crust column at 140, a
// second springboard at 142 to 168, a wide low hazard at 170 to 182, a crackboard at 200 to 260 (answers one pounce) and
// plain floor from 260 on. Every station blocks the way, so a test starts
// in front of the one it wants with BB.start(99, {testMode: true, startX}). Nothing here depends on Level 2. Every number is read from
// BB.tuning (tuning/tuning.json), never typed in, so a retune moves the test with the engine.

// Helpers that live in the page. They use only the test hook (window.BB). `slow` drives every step through
// tickSeconds at game speed 50% (one step per call), which is how the assist-invariance test slows the game down.
const T99_INIT = `(() => {
  const NONE = { left: false, right: false, down: false, up: false, jump: false, special: false, throwBtn: false, swap: false, pause: false, purr: false, axisX: 0 };
  // Manual movement: the brothers only move when the player does. These tests were written for the auto-runner, so the
  // helper holds Right as its baseline input (T.base) and every T.set()/T.hold()/T.press() layers its own buttons on top;
  // a test that wants to stand still sets __t.base = {}.
  const T = { NONE, slow: false, base: { right: true } };
  T.set = (o) => BB.setInput(Object.assign({}, NONE, T.base, o || {}));
  T.adv = (n) => { if (!T.slow) BB.advance(n); else for (let i = 0; i < n; i++) BB.tickSeconds(2 / window.__HZ); };
  T.hold = (o, n) => { T.set(o); T.adv(n); T.set(); };
  T.press = (o) => T.hold(o, 1);
  T.start = (cfg) => {
    cfg = cfg || {};
    BB.start(99, cfg.startX === undefined ? { testMode: true } : { testMode: true, startX: cfg.startX });
    T.slow = !!cfg.slow;
    T.base = cfg.stand ? {} : { right: true };
    const o = {};
    if (cfg.slow) o.gameSpeed = 0.5;
    if (cfg.extraHit) o.extraHit = true;
    if (cfg.captions) o.captions = true;
    if (Object.keys(o).length) BB.options(o);
    T.set();
    return BB.state();
  };
  T.runTo = (x, max) => { for (let i = 0; i < (max || 6000 * __K); i++) { if (BB.state().player.x >= x) return i; T.adv(1); } return -1; };
  T.until = (fn, max) => { for (let i = 0; i < (max || 600 * __K); i++) { if (fn(BB.state())) return i; T.adv(1); } return -1; };
  T.ev = (type, from) => BB.events.slice(from || 0).filter((e) => e.type === type);
  T.swapTo = (who) => { if (BB.state().player.leader !== who) { T.press({ swap: true }); T.adv(14 * __K); } return BB.state().player.leader; };
  T.snap = () => {
    const s = BB.state(), p = s.player;
    return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, action: p.action, phase: p.headbutt.phase, frame: p.headbutt.frame, lunge: p.headbutt.lungeLeft, refuse: p.headbutt.refuseFrames, hits: p.headbutt.hits, purr: s.purr };
  };
  T.sample = (n) => { const out = []; for (let i = 0; i < n; i++) { T.adv(1); out.push(T.snap()); } return out; };
  // Banks Purr steps with Bobbin leading: a jump, then Flutter and a pounce bounce over and over (each pair is two
  // chain actions). It only works over a surface that answers a pounce (level 99's springboards), as in the game: a pounce
  // on plain floor ends the chain (test 44). Stops once the meter holds k banked steps.
  T.fill = (k) => {
    T.swapTo('bobbin');
    T.press({ jump: true }); T.adv(12 * __K);
    for (let c = 0; c < 20 && BB.state().purr.banked < k; c++) {
      T.press({ special: true }); T.adv(6 * __K);
      const nb = T.ev('bounce').length;
      T.set({ down: true });
      let g = 0;
      while (T.ev('bounce').length === nb && g++ < 300 * __K) T.adv(1);
      T.set(); T.adv(3 * __K);
    }
    return BB.state();
  };
  window.__t = T;
})();`;

async function new99(browser, o = {}) {
  const g = await newGame(browser, { start: false, init: T99_INIT + (o.pad ? PAD_INIT : ''), dsf: o.dsf, viewport: o.viewport });
  await g.page.evaluate((cfg) => { __t.start(cfg); }, o.cfg || {});
  return g;
}
// Every *Frames figure in tuning.json counts 60 Hz reference frames; the engine and the hook count fixed steps. tuningOf hands the
// tests the figures already turned into steps (times K), so "activeFrames" below always means steps at the live rate.
const stepsOf = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, /Frames$/.test(k) && typeof v === 'number' ? Math.round(v * K) : v]));
const tuningRaw = (page) => page.evaluate(() => JSON.parse(JSON.stringify({ hb: BB.tuning.headbutt, pu: BB.tuning.purr, run: BB.tuning.run, jump: BB.tuning.jump, pounce: BB.tuning.pounce, swap: BB.tuning.swap, body: BB.tuning.body })));
const tuningOf = async (page) => { const t = await tuningRaw(page); for (const k of ['hb', 'pu', 'jump', 'pounce']) t[k] = stepsOf(t[k]); return t; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const noErrors = (errors) => ({ ok: errors.length === 0, msg: errors.length ? `${errors.length} console errors: ${errors.slice(0, 2).join(' | ')}` : 'no console errors' });
const countPhase = (samples, ph) => samples.filter((s) => s.phase === ph).length;
const longPressFrames = (TU) => Math.round(TU.pu.longPressS * HZ);
const dashFrames = (TU) => Math.round(TU.pu.dashDurationS * HZ);
const easeFrames = (TU) => Math.round(TU.pu.dashEaseOutS * HZ);

// 33. Headbutt works for Button only; Bobbin leading gets a visible refusal; the hook shows it all.
async function t33(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const r = await page.evaluate((refuseFrames) => {
    const T = __t;
    const out = {};
    const snap = (n0) => {
      const s = BB.state();
      return { leader: s.player.leader, action: s.player.action, phase: s.player.headbutt.phase, frame: s.player.headbutt.frame, refuse: s.player.headbutt.refuseFrames,
        started: T.ev('headbutt', n0).length, refused: T.ev('headbutt-refused', n0).map((e) => e.data.reason), sfx: T.ev('sfx', n0).map((e) => e.data.id), vx: s.player.vx,
        purrKeys: Object.keys(s.purr).sort(), inputPurr: typeof s.input.purr };
    };
    // Button on the ground: the Headbutt launches on the very first step.
    T.runTo(8);
    let n0 = BB.events.length;
    T.press({ special: true });
    out.button = snap(n0);
    // Bobbin on the ground: refused, with the refusal showing in the hook.
    T.start(); T.swapTo('bobbin'); T.runTo(8);
    n0 = BB.events.length;
    T.press({ special: true });
    out.bobbin = snap(n0);
    const after = T.sample(refuseFrames + 2);
    out.bobbinRefuse = after.map((s) => s.refuse);
    out.bobbinActions = after.map((s) => s.action);
    // Bobbin in the air: the special is the Flutter, never a Headbutt.
    T.start(); T.swapTo('bobbin'); T.press({ jump: true }); T.adv(10 * __K);
    n0 = BB.events.length;
    T.press({ special: true });
    out.bobbinAir = { flutter: T.ev('flutter', n0).length, started: T.ev('headbutt', n0).length, action: BB.state().player.action };
    // Button in the air: an air Headbutt, straight ahead (gravity held for the lunge).
    T.start(); T.runTo(8); T.press({ jump: true }); T.adv(10 * __K);
    const y0 = BB.state().player.y;
    n0 = BB.events.length;
    T.press({ special: true });
    const air = T.sample(8);
    out.buttonAir = { started: T.ev('headbutt', n0).map((e) => e.data.air), ys: air.map((s) => s.y), y0, actions: air.map((s) => s.action) };
    // One Headbutt per airtime (tuning perAirtime), like the Flutter: pressing again after the recover does nothing, and
    // landing or a wall-kick gives it back. Without the limit it chains across any pit (measured: 6 in a row, 20 KL).
    T.start(); T.runTo(8); T.press({ jump: true }); T.adv(10 * __K);
    const leftBefore = BB.state().player.headbuttsLeft;
    n0 = BB.events.length;
    T.press({ special: true });
    const leftSpent = BB.state().player.headbuttsLeft;
    const phases = [];
    for (let i = 0; i < 60 * __K && !BB.state().player.grounded; i++) { T.press({ special: true }); phases.push(BB.state().player.headbutt.phase); }
    out.airLimit = { leftBefore, leftSpent, total: T.ev('headbutt', n0).length, grounded: BB.state().player.grounded, leftLanded: BB.state().player.headbuttsLeft,
      sawRecover: phases.includes('recover'), sawLungeAgain: phases.slice(phases.indexOf('recover')).includes('lunge') };
    T.start({ startX: 110 }); T.runTo(116.6); T.press({ jump: true }); T.adv(6 * __K);
    n0 = BB.events.length;
    T.press({ special: true });
    const wkSpent = BB.state().player.headbuttsLeft;
    let wkLeft = null;
    for (let i = 0; i < 40 && wkLeft === null; i++) {
      T.adv(1);
      if (BB.state().player.grounded) break;
      if (i > 2) T.press({ jump: true });
      if (T.ev('purr', n0).some((e) => e.data.why === 'wallkick')) wkLeft = BB.state().player.headbuttsLeft;
    }
    out.wallRefresh = { spent: wkSpent, afterKick: wkLeft };
    // A swap in mid-lunge hands over to Bobbin, who cannot Headbutt: the lunge ends there.
    T.start(); T.runTo(8);
    T.press({ special: true }); T.adv(3 * __K);
    const mid = BB.state().player.headbutt.phase;
    T.press({ swap: true });
    const sw = BB.state().player;
    out.swapCancel = { mid, leader: sw.leader, phase: sw.headbutt.phase, action: sw.action };
    // And back to Button: it works again, once the repeat gap since that lunge (headbutt.repeatFrames) has run out.
    T.adv(14 * __K); T.swapTo('bobbin'); T.swapTo('button'); T.adv(20 * __K);
    T.until((s) => s.player.headbutt.cooldownFrames === 0, 200 * __K);
    n0 = BB.events.length;
    T.press({ special: true });
    out.backToButton = { leader: BB.state().player.leader, started: T.ev('headbutt', n0).length };
    return out;
  }, TU.hb.refuseFrames);
  const b = r.button, o = r.bobbin;
  const items = [
    { ok: b.leader === 'button' && b.started === 1 && b.action === 'headbutt' && b.phase === 'lunge' && b.frame === 1, msg: `Button on the ground: ${b.started} headbutt event, player.action ${b.action}, phase ${b.phase} at frame ${b.frame} on the press step (launches on frame 1)` },
    { ok: b.sfx.includes('headbutt-dash') && near(b.vx, TU.hb.speedKLs, 0.01), msg: `sfx ${b.sfx.join(',')}; vx ${b.vx} (want ${TU.hb.speedKLs})` },
    { ok: JSON.stringify(b.purrKeys) === JSON.stringify(['banked', 'chain', 'dashFramesLeft', 'dashLeftS', 'dashing', 'full', 'steps', 'value']) && b.inputPurr === 'boolean', msg: `hook: state.purr fields ${b.purrKeys.join(',')}, input.purr is ${b.inputPurr}` },
    { ok: o.leader === 'bobbin' && o.started === 0 && o.refused.length === 1 && o.refused[0] === 'bobbin' && o.action === 'none' && o.phase === 'none', msg: `Bobbin on the ground: ${o.started} headbutt events, refusal ${JSON.stringify(o.refused)}, action ${o.action}, phase ${o.phase}` },
    { ok: o.sfx.includes('bobbin-bark') && !o.sfx.includes('headbutt-dash') && near(o.vx, TU.run.runKLs, 0.05), msg: `refusal sound ${o.sfx.join(',')}; his speed is untouched (vx ${o.vx})` },
    { ok: o.refuse === TU.hb.refuseFrames && r.bobbinRefuse[TU.hb.refuseFrames - 2] === 1 && r.bobbinRefuse[TU.hb.refuseFrames - 1] === 0 && r.bobbinActions.every((a) => a === 'none'), msg: `refusal shows for ${o.refuse} steps (want tuning refuseFrames ${TU.hb.refuseFrames}), then 0` },
    { ok: r.bobbinAir.flutter === 1 && r.bobbinAir.started === 0 && r.bobbinAir.action === 'flutter', msg: `Bobbin in the air: special is the Flutter (${r.bobbinAir.flutter} flutter, ${r.bobbinAir.started} headbutt, action ${r.bobbinAir.action})` },
    { ok: r.buttonAir.started.length === 1 && r.buttonAir.started[0] === true && r.buttonAir.actions.slice(0, TU.hb.activeFrames).every((a) => a === 'headbutt'), msg: `Button in the air: ${r.buttonAir.started.length} headbutt event, air ${r.buttonAir.started[0]}, action headbutt for the lunge steps` },
    { ok: TU.hb.holdHeightInAir ? r.buttonAir.ys.slice(0, TU.hb.activeFrames).every((y) => near(y, r.buttonAir.ys[0], 1e-6)) : true, msg: `air lunge holds its height (tuning holdHeightInAir ${TU.hb.holdHeightInAir}): y ${r.buttonAir.ys.slice(0, 3).join(', ')} ...` },
    { ok: r.airLimit.leftBefore === TU.hb.perAirtime && r.airLimit.leftSpent === TU.hb.perAirtime - 1 && r.airLimit.total === TU.hb.perAirtime && r.airLimit.sawRecover && !r.airLimit.sawLungeAgain && r.airLimit.grounded, msg: `air Headbutts per airtime: ${r.airLimit.leftBefore} left before, ${r.airLimit.leftSpent} after the first (tuning perAirtime ${TU.hb.perAirtime}); pressing every step for the rest of the airtime gave ${r.airLimit.total} lunge in all, none after the recover` },
    { ok: r.airLimit.leftLanded === TU.hb.perAirtime, msg: `landing gives it back (headbuttsLeft ${r.airLimit.leftLanded})` },
    { ok: r.wallRefresh.spent === TU.hb.perAirtime - 1 && r.wallRefresh.afterKick === TU.hb.perAirtime, msg: `a wall-kick gives it back (spent ${r.wallRefresh.spent}, after the kick ${r.wallRefresh.afterKick})` },
    { ok: r.swapCancel.mid === 'lunge' && r.swapCancel.leader === 'bobbin' && r.swapCancel.phase === 'none' && r.swapCancel.action === 'none', msg: `swap in mid-lunge: was ${r.swapCancel.mid}, then leader ${r.swapCancel.leader}, phase ${r.swapCancel.phase}` },
    { ok: r.backToButton.leader === 'button' && r.backToButton.started === 1, msg: `back to Button: ${r.backToButton.started} headbutt event` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 34. Lunge distance, speed and the frame counts of each phase come from tuning, and a second press during the recover is ignored.
async function t34(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const r = await page.evaluate(() => {
    const T = __t;
    T.runTo(12);
    const x0 = BB.state().player.x;
    let n0 = BB.events.length;
    T.press({ special: true });
    const samples = [T.snap()].concat(T.sample(40));
    const out = { x0, samples };
    // A second press in the recover does nothing; one after it does.
    T.start(); T.runTo(12);
    n0 = BB.events.length;
    T.press({ special: true });
    T.adv(12 * __K);                               // 1 + 12 = step 13: inside the recover
    const phaseAt = BB.state().player.headbutt.phase;
    T.press({ special: true });
    const during = T.ev('headbutt', n0).length;
    T.adv(20 * __K);                               // step 35: the recover is over, the repeat gap (headbutt.repeatFrames) is not
    const phaseLater = BB.state().player.headbutt.phase;
    T.press({ special: true });
    const inGap = T.ev('headbutt', n0).length;
    T.until((s) => s.player.headbutt.cooldownFrames === 0, 200 * __K);
    T.press({ special: true });
    out.recover = { phaseAt, during, phaseLater, inGap, after: T.ev('headbutt', n0).length };
    return out;
  });
  const sm = r.samples;
  const lungeN = countPhase(sm, 'lunge'), recN = countPhase(sm, 'recover'), stopN = countPhase(sm, 'hitstop');
  const lastLunge = sm.filter((s) => s.phase === 'lunge').pop();
  const dist = lastLunge.x - r.x0;
  const wantDist = TU.hb.speedKLs * TU.hb.activeFrames / HZ;
  const firstRec = sm.findIndex((s) => s.phase === 'recover');
  const endNone = sm.findIndex((s, i) => i > firstRec && s.phase === 'none');
  const order = sm.map((s) => s.phase).filter((p, i, a) => i === 0 || p !== a[i - 1]).join('>');
  const items = [
    { ok: lungeN === TU.hb.activeFrames, msg: `lunge phase ${lungeN} steps (want tuning activeFrames ${TU.hb.activeFrames})` },
    { ok: recN === TU.hb.recoverFrames, msg: `recover phase ${recN} steps (want recoverFrames ${TU.hb.recoverFrames})` },
    { ok: stopN === 0 && order === 'lunge>recover>none', msg: `no hit, so no hit-stop; phase order ${order}` },
    { ok: near(dist, wantDist, 0.005), msg: `lunge distance ${dist.toFixed(4)} KL (want speedKLs ${TU.hb.speedKLs} x ${TU.hb.activeFrames} / ${HZ} = ${wantDist.toFixed(4)})` },
    { ok: sm.filter((s) => s.phase === 'lunge').every((s) => near(s.vx, TU.hb.speedKLs, 0.01)), msg: `speed through the lunge ${TU.hb.speedKLs} KL/s on every step` },
    { ok: sm[0].frame === 1 && sm[TU.hb.activeFrames - 1].frame === TU.hb.activeFrames && sm[0].lunge === TU.hb.activeFrames - 1, msg: `frame counter 1 on the press step, ${sm[TU.hb.activeFrames - 1].frame} on the last lunge step` },
    { ok: endNone - firstRec === TU.hb.recoverFrames, msg: `back to none ${endNone - firstRec} steps after the recover begins` },
    { ok: r.recover.phaseAt === 'recover' && r.recover.during === 1 && r.recover.phaseLater === 'none' && r.recover.inGap === 1 && r.recover.after === 2, msg: `a press during the recover is ignored (${r.recover.during} event); so is one after the recover but inside the repeat gap (${r.recover.inGap}); one once the gap has run out starts the next (${r.recover.after})` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 35. A Headbutt smashes a smashable target (hit-stop, crumbs, a hidden cog appears) and does not smash a plain wall.
async function t35(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const r = await page.evaluate(() => {
    const T = __t;
    const out = {};
    const width = BB.state().player.width;
    const wallAt = (s, x) => s.ahead.some((a) => a.kind === 'wall' && Math.abs(a.x - x) < 0.01);
    const phases = (a, p) => a.filter((s) => s.phase === p).length;
    // 1. the crust at 60, Headbutt from 1 KL away
    T.start({ startX: 50 });
    T.runTo(60 - width / 2 - 1.0);
    out.crustBefore = wallAt(BB.state(), 60);
    const x0 = BB.state().player.x;
    let n0 = BB.events.length;
    T.press({ special: true });
    const samples = [T.snap()].concat(T.sample(60));
    const st = BB.state();
    out.smash = { x0, samples, smashes: T.ev('smash', n0).map((e) => e.data), bonks: T.ev('headbutt-bonk', n0).length, crustAfter: wallAt(st, 60), sfx: T.ev('sfx', n0).map((e) => e.data.id), cogs: T.ev('cog', n0).length, cogsState: st.cogs };
    // 2. the plain wall at 80
    T.start({ startX: 70 }); T.runTo(80 - width / 2 - 1.0);
    n0 = BB.events.length;
    const wallBefore = wallAt(BB.state(), 80);
    T.press({ special: true });
    const ws = [T.snap()].concat(T.sample(40));
    const wst = BB.state();
    out.wall = { wallBefore, wallAfter: wallAt(wst, 80), smashes: T.ev('smash', n0).length, bonks: T.ev('headbutt-bonk', n0).map((e) => e.data), maxX: Math.max(...ws.map((s) => s.x)), phases: ws.map((s) => s.phase), width, stops: phases(ws, 'hitstop') };
    // 3. walking into the crust without a Headbutt breaks nothing
    T.start({ startX: 50 }); T.runTo(58.5);
    n0 = BB.events.length;
    T.adv(90 * __K);
    const wk = BB.state();
    out.walk = { smashes: T.ev('smash', n0).length, crust: wallAt(wk, 60), x: wk.player.x };
    // 4. in the air: a jump, then a Headbutt at the apex into the 6 KL crust column at 140
    T.start({ startX: 125 }); T.runTo(135.5); T.set({ jump: true }); T.adv(3 * __K); T.until((s) => s.player.vy <= 0, 80 * __K); T.set();   // a held jump, up to its apex
    n0 = BB.events.length;
    T.press({ special: true });
    const as = [T.snap()].concat(T.sample(30));
    out.air = { smashes: T.ev('smash', n0).map((e) => e.data), started: T.ev('headbutt', n0).map((e) => e.data.air), purr: T.ev('purr', n0).map((e) => e.data.why), hitstop: phases(as, 'hitstop') };
    return out;
  });
  const sm = r.smash, ss = sm.samples;
  const lungeN = countPhase(ss, 'lunge'), stopN = countPhase(ss, 'hitstop'), recN = countPhase(ss, 'recover');
  const stopSamples = ss.filter((s) => s.phase === 'hitstop');
  const firstStop = ss.find((s) => s.phase === 'hitstop');
  const w = r.wall;
  const items = [
    { ok: r.crustBefore, msg: 'the crust is in the ahead list before (kind wall at x 60)' },
    { ok: sm.smashes.length === 1 && sm.smashes[0].id === 'crust1' && !sm.crustAfter && sm.bonks === 0, msg: `crust: ${sm.smashes.length} smash event (${sm.smashes[0] ? sm.smashes[0].id : 'none'}), gone from ahead ${!sm.crustAfter}, ${sm.bonks} bonk` },
    { ok: sm.sfx.includes('scissor-crunch') && sm.sfx.includes('headbutt-dash'), msg: `sounds ${sm.sfx.join(',')}` },
    { ok: stopN === TU.hb.hitstopFrames, msg: `hit-stop ${stopN} steps (want tuning hitstopFrames ${TU.hb.hitstopFrames})` },
    { ok: lungeN === TU.hb.activeFrames && recN === TU.hb.recoverFrames, msg: `lunge ${lungeN} steps and recover ${recN} steps as in tuning (hit-stop steps are not lunge steps)` },
    { ok: stopSamples.length > 0 && stopSamples.every((s) => s.x === stopSamples[0].x && s.vx === stopSamples[0].vx) && firstStop && sm.x0 < firstStop.x, msg: `the player stands still through the hit-stop (x ${stopSamples.length ? stopSamples[0].x : 'n/a'} on all ${stopSamples.length})` },
    { ok: sm.cogs === 1 && sm.cogsState >= 1, msg: `the cog behind the crust appears and is collected (${sm.cogs} cog event)` },
    { ok: w.wallBefore && w.wallAfter && w.smashes === 0 && w.bonks.length === 1 && w.bonks[0].id === 'wallPlain', msg: `plain wall: ${w.smashes} smash, ${w.bonks.length} bonk (${w.bonks[0] ? w.bonks[0].id : 'none'}), wall still there ${w.wallAfter}` },
    { ok: w.maxX <= 80 - w.width / 2 + 1e-6 && w.stops === 0, msg: `the player never passes the wall (max x ${w.maxX.toFixed(3)}, wall face at ${(80 - w.width / 2).toFixed(3)}), ${w.stops} hit-stop steps` },
    { ok: countPhase(w.phases.map((p) => ({ phase: p })), 'recover') >= 1 && w.phases[w.phases.length - 1] === 'none', msg: 'after the bonk: a recover, then none' },
    { ok: r.walk.smashes === 0 && r.walk.crust && r.walk.x <= 60 - 0.4 + 1e-6, msg: `walking into the crust for 1.5 s breaks nothing (x ${r.walk.x.toFixed(3)})` },
    { ok: r.air.smashes.length === 1 && r.air.smashes[0].id === 'crustTall' && r.air.smashes[0].air === true && r.air.hitstop === TU.hb.hitstopFrames, msg: `air Headbutt smashes the 6 KL column (${r.air.smashes.length} smash, air ${r.air.smashes[0] ? r.air.smashes[0].air : 'n/a'}), hit-stop ${r.air.hitstop} steps` },
    { ok: r.air.purr.includes('headbutt'), msg: `an air smash counts as a Purr chain action (purr events: ${r.air.purr.join(',') || 'none'})` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 36. A Headbutt shoves a light floating object: the distance and the frame count follow tuning.
async function t36(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const r = await page.evaluate(() => {
    const T = __t;
    const width = BB.state().player.width;
    const dishX = (s) => { const a = s.ahead.find((q) => q.kind === 'ledge' && Math.abs(q.x - 100) < 4); return a ? a.x : null; };
    T.start({ startX: 90 });
    T.runTo(100 - width / 2 - 0.8);
    const before = dishX(BB.state());
    const n0 = BB.events.length;
    T.press({ special: true });
    const xs = [dishX(BB.state())];
    // The lunge is faster than the shoved dish, so the head catches it up. It must be held at the dish's back edge and run
    // its full steps: a shoveable is the thing being shoved, never a wall that stops the lunge (no headbutt-bonk).
    const phases = [BB.state().player.headbutt.phase];
    const front = (s) => s.player.x + width / 2;
    let maxGap = -Infinity;
    let shoveStep = -1;
    for (let i = 1; i <= 45; i++) {
      T.adv(1);
      const s = BB.state();
      xs.push(dishX(s));
      phases.push(s.player.headbutt.phase);
      if (dishX(s) !== null) maxGap = Math.max(maxGap, front(s) - dishX(s));
      if (shoveStep < 0 && T.ev('shove', n0).length) shoveStep = i;
    }
    return { before, xs, shoveStep, shoves: T.ev('shove', n0).map((e) => e.data), smashes: T.ev('smash', n0).length,
      bonks: T.ev('headbutt-bonk', n0).length, phases, maxGap, endX: BB.state().player.x };
  });
  const moved = r.xs.slice(1).filter((x, i) => x !== r.xs[i]).length;
  const final = r.xs[r.xs.length - 1];
  const lungeSteps = countPhase(r.phases.map((ph) => ({ phase: ph })), 'lunge');
  const want = TU.hb.shoveKLs / HZ * (TU.hb.shoveFrames + 1) / 2;
  const items = [
    { ok: r.shoves.length === 1 && r.shoves[0].id === 'dish1' && r.smashes === 0, msg: `${r.shoves.length} shove event (${r.shoves[0] ? r.shoves[0].id : 'none'}), ${r.smashes} smash` },
    { ok: near(final - r.before, want, 0.01), msg: `dish moved ${(final - r.before).toFixed(3)} KL (want shoveKLs ${TU.hb.shoveKLs} slowing to 0 over ${TU.hb.shoveFrames} steps: ${TU.hb.shoveKLs}/${HZ} x (${TU.hb.shoveFrames}+1)/2 = ${want.toFixed(3)})` },
    { ok: moved === TU.hb.shoveFrames, msg: `it slides on ${moved} steps (want tuning shoveFrames ${TU.hb.shoveFrames})` },
    { ok: r.xs[r.xs.length - 1] === r.xs[r.xs.length - 6], msg: 'it has stopped by the end of the run' },
    // A shoved dish is not a wall (SPEC, Headbutt): the lunge does not bonk on it and does not end early.
    { ok: r.bonks === 0, msg: `${r.bonks} headbutt-bonk events (want 0: a shoveable never bonks the lunge)` },
    { ok: lungeSteps === TU.hb.activeFrames, msg: `the lunge ran ${lungeSteps} steps (want tuning activeFrames ${TU.hb.activeFrames})` },
    { ok: r.maxGap <= 0.001 && r.maxGap >= -0.05, msg: `the head caught the dish up (closest ${r.maxGap.toFixed(3)} KL, want within 0.05 of touching) and was held behind its back edge (never past 0.001)` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// Fills the meter with the flutter-and-bounce chain. Returns what the hook showed along the way.
const FILL_PROBE = () => {
  const T = __t;
  const n0 = BB.events.length;
  T.fill(3);
  const purr = T.ev('purr', n0).map((e) => ({ why: e.data.why, chain: e.data.chain, banked: e.data.banked, value: e.data.value, step: e.data.step }));
  return { purr, full: T.ev('purr-full', n0).length, sfx: T.ev('sfx', n0).map((e) => e.data.id), state: BB.state().purr };
};

// 37. The Purr meter fills from chained air actions, a landing or a hit ends the chain, and the banked steps stay.
async function t37(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const a = await page.evaluate(FILL_PROBE);
  const apexProbe = await page.evaluate(() => {
    // A pounce bounce really lifts the pair (the bounce event's height).
    const T = __t; T.start(); T.runTo(8); T.press({ jump: true }); T.adv(8 * __K);
    T.set({ down: true });
    const nb = T.ev('bounce').length;
    let g = 0; while (T.ev('bounce').length === nb && g++ < 300 * __K) T.adv(1);
    T.set();
    let apex = BB.state().player.y;
    for (let i = 0; i < 60; i++) { T.adv(1); apex = Math.max(apex, BB.state().player.y); }
    return { apex, height: T.ev('bounce')[0].data.height };
  });
  const b = await page.evaluate(() => {
    const T = __t;
    // (a) a half chain is lost on landing
    T.start(); T.swapTo('bobbin'); T.press({ jump: true }); T.adv(12 * __K);
    let n0 = BB.events.length;
    T.press({ special: true });
    const mid = BB.state().purr;
    T.until((s) => s.player.grounded, 200 * __K);
    const end = BB.state().purr;
    const half = { mid, end, ended: T.ev('purr-chain-end', n0).map((e) => ({ why: e.data.why, lost: e.data.lost, banked: e.data.banked })) };
    // (b) banked steps stay across a landing, the part-way count does not
    T.start(); T.fill(1);
    const banked1 = BB.state().purr;
    T.press({ special: true });
    const chain1 = BB.state().purr;
    n0 = BB.events.length;
    T.until((s) => s.player.grounded, 300 * __K);
    const kept = BB.state().purr;
    const keptEnded = T.ev('purr-chain-end', n0).map((e) => e.data.why);
    // (c) a wall-kick counts
    T.start({ startX: 110 }); T.runTo(120 - 0.4 - 2.4); T.press({ jump: true });
    n0 = BB.events.length;
    for (let i = 0; i < 70 && !T.ev('purr', n0).some((e) => e.data.why === 'wallkick'); i++) {
      T.adv(1);
      if (i > 8 && !BB.state().player.grounded) T.press({ jump: true });
    }
    const wk = T.ev('purr', n0).map((e) => ({ why: e.data.why, chain: e.data.chain }));
    return { half, banked1, chain1, kept, keptEnded, wk };
  });
  const c = await page.evaluate(() => {
    const T = __t;
    // (d) a hit ends the chain (the banked step stays); a second hit restarts, and the meter returns to the checkpoint
    T.start({ startX: 150 }); T.swapTo('bobbin');
    T.runTo(166.6);
    T.press({ jump: true }); T.adv(12 * __K);
    const n0 = BB.events.length;
    T.press({ special: true });
    const afterFlutter = BB.state().purr;
    T.until((s) => BB.events.slice(n0).some((e) => e.type === 'hit'), 200 * __K);
    const hitState = BB.state();
    const order = BB.events.slice(n0).filter((e) => e.type === 'hit' || e.type === 'purr-chain-end').map((e) => e.type + ':' + (e.data.why || (e.data.action || '')));
    return { afterFlutter, hit: { chain: hitState.purr.chain, banked: hitState.purr.banked }, order, hits: hitState.hits };
  });
  const d = await page.evaluate(() => {
    const T = __t;
    // restart: a full meter is spent on nothing, but banked steps return to the checkpoint's value
    T.start({ startX: 143 }); T.fill(2);
    const before = BB.state().purr.banked;
    T.runTo(168);
    const n0 = BB.events.length;
    for (let i = 0; i < 600 && !T.ev('restart', n0).length; i++) T.adv(1);
    const after = BB.state();
    return { before, restarted: T.ev('restart', n0).length, banked: after.purr.banked, chain: after.purr.chain, dashing: after.purr.dashing, x: after.player.x };
  });
  const per = TU.pu.actionsPerStep;
  const fillOk = a.purr.length === TU.pu.steps * per && a.purr.filter((e) => e.step).length === TU.pu.steps && a.purr.every((e, i) => e.banked === Math.floor((i + 1) / per));
  const items = [
    { ok: fillOk, msg: `${a.purr.length} chain actions (${a.purr.map((e) => e.why).join(', ')}) bank ${TU.pu.steps} steps at ${per} actions each (tuning steps ${TU.pu.steps}, actionsPerStep ${per})` },
    { ok: a.full === 1 && a.sfx.includes('purr-meter-full') && a.state.full === true && a.state.banked === TU.pu.steps && near(a.state.value, 1, 1e-6), msg: `${a.full} purr-full event, sfx purr-meter-full ${a.sfx.includes('purr-meter-full')}, state.purr ${JSON.stringify(a.state)}` },
    { ok: a.purr.filter((e) => e.step).every((e) => near(e.value, e.banked / TU.pu.steps, 0.001)), msg: `value is banked / steps at each step (${a.purr.filter((e) => e.step).map((e) => e.value).join(', ')})` },
    { ok: a.state.chain === 0, msg: `the chain count is 0 once the meter is full (chain ${a.state.chain})` },
    { ok: near(apexProbe.apex, apexProbe.height, 0.05), msg: `a pounce's bounce rises ${apexProbe.apex.toFixed(3)} KL above the surface (the bounce event says ${apexProbe.height}); it used to land again on the spot, never rising` },
    { ok: b.half.mid.chain === 1 && b.half.mid.banked === 0 && b.half.end.chain === 0 && b.half.end.banked === 0 && b.half.ended.length === 1 && b.half.ended[0].why === 'land' && b.half.ended[0].lost === 1, msg: `a half chain: chain ${b.half.mid.chain} in the air, lost on landing (${JSON.stringify(b.half.ended)}), nothing banked` },
    { ok: b.banked1.banked === 1 && b.chain1.chain === 1 && b.kept.banked === 1 && b.kept.chain === 0 && b.keptEnded.includes('land'), msg: `banked ${b.banked1.banked}, then chain ${b.chain1.chain}; after the landing banked ${b.kept.banked} and chain ${b.kept.chain}` },
    { ok: b.wk.length >= 1 && b.wk[0].why === 'wallkick' && b.wk[0].chain === 1, msg: `a wall-kick is a chain action (${JSON.stringify(b.wk[0])})` },
    { ok: c.afterFlutter.chain === 1 && c.hit.chain === 0 && c.hit.banked === 0 && c.order.includes('hit:tumble') && c.order.includes('purr-chain-end:hit'), msg: `a hit ends the chain: chain ${c.afterFlutter.chain} before, ${c.hit.chain} after, events ${c.order.join(' > ')}` },
    { ok: d.before === 2 && d.restarted === 1 && d.banked === 0 && d.chain === 0 && !d.dashing, msg: `a restart returns the meter to the checkpoint's value (banked ${d.before} before, ${d.banked} after, ${d.restarted} restart)` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 38. Purr Dash: three ways to start it, only with a full meter, with the designed speed, length, Hush push and ease-out.
async function t38(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const LP = longPressFrames(TU), DF = dashFrames(TU), EF = easeFrames(TU);
  const run = (kind) => page.evaluate(({ kind, DF }) => {
    const T = __t;
    T.start();
    T.fill(3);
    const full = BB.state().purr;
    const leaderBefore = BB.state().player.leader;
    const n0 = BB.events.length;
    const hush0 = BB.state().hush.x;
    let holdSteps = 0;
    if (kind === 'long') {
      T.set({ swap: true });
      for (let i = 1; i <= 60 * __K && !T.ev('purr-dash', n0).length; i++) { T.adv(1); holdSteps = i; }
      T.set();
    } else if (kind === 'chord') {
      T.press({ swap: true, special: true }); holdSteps = 1;
    } else if (kind === 'chord2') {          // Swap first (it swaps at once), then Special while Swap is still held: the swap is taken back
      T.set({ swap: true }); T.adv(1); T.set({ special: true, swap: true }); T.adv(1); T.set(); holdSteps = 2;
    } else {
      T.press({ purr: true }); holdSteps = 1;
    }
    const evs = T.ev('purr-dash', n0);
    const startState = BB.state();
    const dashX0 = startState.player.x;
    // the whole dash, one sample per step, then the ease-out
    const samples = [{ dashing: startState.purr.dashing, value: startState.purr.value, frames: startState.purr.dashFramesLeft, vx: startState.player.vx, x: startState.player.x }];
    for (let i = 0; i < DF + 60; i++) {
      T.adv(1);
      const s = BB.state();
      samples.push({ dashing: s.purr.dashing, value: s.purr.value, frames: s.purr.dashFramesLeft, vx: s.player.vx, x: s.player.x, g: s.player.grounded });
    }
    const end = T.ev('purr-dash-end', n0);
    const fin = BB.state();
    return { full, leaderBefore, leaderAfter: fin.player.leader, evs: evs.map((e) => e.data), holdSteps, samples, ends: end.length, flutter: T.ev('flutter', n0).length, headbutt: T.ev('headbutt', n0).length + T.ev('headbutt-refused', n0).length, hush0, sfx: T.ev('sfx', n0).map((e) => e.data.id), final: fin.purr, dashX0, hitEvents: T.ev('hit', n0).length };
  }, { kind, DF });
  const lg = await run('long');
  const ch = await run('chord');
  const ch2 = await run('chord2');
  const bt = await run('button');
  const idle = await page.evaluate(() => {
    const T = __t;
    // Not full: none of the three does anything (a long press on Swap still swaps, once).
    T.start(); T.fill(1);
    const n0 = BB.events.length;
    const l0 = BB.state().player.leader;
    T.set({ swap: true }); T.adv(40 * __K); T.set();
    const l1 = BB.state().player.leader;
    T.adv(20 * __K);
    T.press({ swap: true, special: true });
    T.adv(20 * __K);
    T.press({ purr: true });
    T.adv(5 * __K);
    return { dashes: T.ev('purr-dash', n0).length, swapped: l0 !== l1, banked: BB.state().purr.banked };
  });
  const sm = lg.samples;
  const dashingN = sm.filter((s) => s.dashing).length;
  const plateau = sm[70];
  const endIdx = sm.findIndex((s, i) => i > 0 && !s.dashing);
  const easeIdx = sm.slice(endIdx).findIndex((s) => near(s.vx, TU.run.runKLs, 0.001));
  const eased = sm.slice(endIdx, endIdx + EF);
  const monotone = eased.every((s, i) => i === 0 || s.vx <= eased[i - 1].vx + 1e-9);
  const ev0 = lg.evs[0] || {};
  const dashSpeed = TU.run.runKLs * TU.pu.dashSpeedMult;
  const variants = [['long press on Swap', lg], ['Swap + Special chord', ch], ['Swap, then Special while holding it', ch2], ['Purr button', bt]];
  const items = [
    { ok: lg.full.full && lg.full.banked === TU.pu.steps, msg: `meter full before the dash (banked ${lg.full.banked} of ${lg.full.steps})` },
    ...variants.map(([name, v]) => ({ ok: v.evs.length === 1 && v.ends === 1 && v.leaderAfter === v.leaderBefore && v.flutter === 0 && v.headbutt === 0, msg: `${name}: ${v.evs.length} purr-dash event, leader ${v.leaderBefore} before and ${v.leaderAfter} after, ${v.flutter} flutter, ${v.headbutt} headbutt/refusal` })),
    { ok: lg.holdSteps === LP, msg: `a long press starts the dash on hold step ${lg.holdSteps} (want longPressS ${TU.pu.longPressS} s = ${LP} steps)` },
    { ok: dashingN === DF && lg.ends === 1, msg: `dashing on ${dashingN} steps (want dashDurationS ${TU.pu.dashDurationS} s = ${DF} steps), ${lg.ends} purr-dash-end event` },
    { ok: near(plateau.vx, dashSpeed, 0.05), msg: `dash speed ${plateau.vx.toFixed(3)} KL/s (want runKLs ${TU.run.runKLs} x dashSpeedMult ${TU.pu.dashSpeedMult} = ${dashSpeed.toFixed(3)})` },
    { ok: near(ev0.hushFrom - ev0.hushX, TU.pu.hushPushKL, 0.002) && ev0.pushKL === TU.pu.hushPushKL && ev0.durationS === TU.pu.dashDurationS, msg: `the Hush is blown back ${(ev0.hushFrom - ev0.hushX).toFixed(3)} KL (want hushPushKL ${TU.pu.hushPushKL}); event durationS ${ev0.durationS}` },
    { ok: lg.sfx.includes('purr-dash'), msg: `sfx ${lg.sfx.join(',')}` },
    { ok: sm[0].frames === DF && near(sm[0].value, 1, 1e-6) && sm[Math.floor(DF / 2)].value < 0.55 && sm[Math.floor(DF / 2)].value > 0.45, msg: `the meter drains over the dash (value ${sm[0].value} at the start, ${sm[Math.floor(DF / 2)].value} half-way)` },
    { ok: monotone && eased[0].vx < dashSpeed && eased[0].vx > TU.run.runKLs && easeIdx >= EF - 1 && easeIdx <= EF + 1, msg: `ease-out: back to ${TU.run.runKLs} KL/s after ${easeIdx + 1} steps (want dashEaseOutS ${TU.pu.dashEaseOutS} s = ${EF} steps), speed falls every step` },
    { ok: lg.final.banked === 0 && lg.final.full === false && lg.final.value === 0 && !lg.final.dashing, msg: `afterwards the meter is empty (${JSON.stringify(lg.final)})` },
    { ok: lg.hitEvents === 0, msg: 'no hit during the dash' },
    { ok: idle.dashes === 0 && idle.swapped === true && idle.banked === 1, msg: `meter not full: ${idle.dashes} dashes from a long press, a chord and the button; the long press still swapped (${idle.swapped}); banked stays ${idle.banked}` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 39. Assists change nothing in these numbers: game speed 50% (driven with tickSeconds) and Extra hit give the same
// lunge, hit-stop, Purr and Dash results as the plain run, step for step.
async function t39(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const scenario = (cfg) => page.evaluate((cfg) => {
    const T = __t;
    const out = {};
    // A. a Headbutt through a crust
    T.start(Object.assign({ startX: 50 }, cfg));
    const w = BB.state().player.width;
    T.runTo(60 - w / 2 - 1.0);
    const x0 = BB.state().player.x;
    let n0 = BB.events.length;
    T.press({ special: true });
    const hs = T.sample(34 * __K);
    out.headbutt = { x0, xs: hs.map((s) => s.x), phases: hs.map((s) => s.phase).join(','), events: BB.events.slice(n0).map((e) => e.type + '@' + e.t + (e.data.id ? ':' + e.data.id : '')) };
    // B. the meter and the dash
    T.start(cfg);
    n0 = BB.events.length;
    T.fill(3);
    out.fill = { events: BB.events.slice(n0).filter((e) => e.type === 'purr' || e.type === 'purr-full').map((e) => e.type + '@' + e.t + ':' + (e.data.why || '') + ':' + (e.data.banked === undefined ? '' : e.data.banked)), state: BB.state().purr };
    const hush0 = BB.state().hush.x;
    T.set({ swap: true });
    let holdSteps = 0;
    for (let i = 1; i <= 60 * __K && !T.ev('purr-dash', n0).length; i++) { T.adv(1); holdSteps = i; }
    T.set();
    const de = T.ev('purr-dash', n0)[0].data;
    const dsm = [T.snap()].concat(T.sample(260 * __K - 1)).map((s) => [s.purr.dashing ? 1 : 0, Math.round(s.vx * 1000)]);
    out.dash = { holdSteps, hushPush: Math.round((de.hushFrom - de.hushX) * 1000), dashing: dsm.filter((q) => q[0]).length, vxs: dsm.map((q) => q[1]).join(','), t: de.hushX };
    // C. a half chain, then a hit
    T.start(Object.assign({ startX: 150 }, cfg)); T.swapTo('bobbin');
    T.runTo(166.6); T.press({ jump: true }); T.adv(12 * __K);
    n0 = BB.events.length;
    T.press({ special: true });
    T.until((s) => BB.events.slice(n0).some((e) => e.type === 'hit'), 200 * __K);
    out.hit = BB.events.slice(n0).filter((e) => e.type === 'hit' || e.type === 'purr-chain-end' || e.type === 'purr').map((e) => e.type + '@' + e.t + ':' + (e.data.why || e.data.action || ''));
    return out;
  }, cfg);
  const base = await scenario({});
  const slow = await scenario({ slow: true });
  const extra = await scenario({ extraHit: true });
  const both = await scenario({ slow: true, extraHit: true });
  const diff = (a, b) => ['headbutt', 'fill', 'dash', 'hit'].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  const dSlow = diff(base, slow), dExtra = diff(base, extra), dBoth = diff(base, both);
  const wantDist = TU.hb.speedKLs * TU.hb.activeFrames / HZ;
  const items = [
    { ok: dSlow.length === 0, msg: `game speed 50%: ${dSlow.length ? 'differs in ' + dSlow.join(', ') : 'headbutt, meter, dash and hit results identical to 100%'}` },
    { ok: dExtra.length === 0, msg: `Extra hit: ${dExtra.length ? 'differs in ' + dExtra.join(', ') : 'identical'}` },
    { ok: dBoth.length === 0, msg: `both together: ${dBoth.length ? 'differs in ' + dBoth.join(', ') : 'identical'}` },
    { ok: base.headbutt.phases.split(',').filter((p) => p === 'hitstop').length === TU.hb.hitstopFrames && base.dash.dashing === dashFrames(TU) && base.dash.holdSteps === longPressFrames(TU) && base.dash.hushPush === Math.round(TU.pu.hushPushKL * 1000), msg: `the shared numbers are the tuning ones (hit-stop ${TU.hb.hitstopFrames}, dash ${dashFrames(TU)} steps, long press ${longPressFrames(TU)} steps, push ${TU.pu.hushPushKL} KL; lunge ${wantDist.toFixed(2)} KL)` },
    { ok: base.hit.length >= 2 && base.hit.some((h) => h.indexOf('purr-chain-end') === 0 && h.endsWith(':hit')), msg: `the hit breaks the chain at 100% and with every assist: ${base.hit.join(' > ')}` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 40. Input: keyboard, gamepad and touch all reach Headbutt and Purr Dash, and the touch layout follows the leader and the left-handed option.
// (V1: the Purr Dash disc and the swipe zone are gone, so the touch part checks the Swap long press, the Special disc, no swipes and the mirror.)
async function t40(browser) {
  const items = [];
  const rec = (ok, msg) => items.push({ ok, msg });
  // keyboard
  {
    const { page, errors } = await new99(browser);
    const TU = await tuningOf(page);
    const key = async (code, steps = 1) => { await page.keyboard.down(code); await page.evaluate((n) => __t.adv(n), steps); await page.keyboard.up(code); };
    const count = (type, n0) => page.evaluate(({ type, n0 }) => __t.ev(type, n0).length, { type, n0 });
    const len = () => page.evaluate(() => BB.events.length);
    await page.evaluate(() => __t.runTo(8));
    let n0 = await len();
    await key('KeyZ');
    rec((await count('headbutt', n0)) === 1, 'keyboard Z starts a Headbutt (Button leading)');
    await page.evaluate(() => { __t.start(); __t.runTo(8); });
    n0 = await len();
    await key('KeyE');
    rec((await count('headbutt', n0)) === 1, 'keyboard E starts a Headbutt');
    await page.evaluate(() => { __t.start(); __t.swapTo('bobbin'); __t.runTo(8); });
    n0 = await len();
    await key('KeyZ');
    rec((await count('headbutt-refused', n0)) === 1 && (await count('headbutt', n0)) === 0, 'keyboard Z with Bobbin leading is refused');
    for (const code of ['KeyC', 'KeyK']) {
      await page.evaluate(() => { __t.start(); __t.fill(3); });
      n0 = await len();
      await key(code);
      rec((await count('purr-dash', n0)) === 1, `keyboard ${code.slice(3)} starts the Purr Dash with a full meter`);
    }
    for (const code of ['KeyQ', 'ShiftLeft']) {
      await page.evaluate(() => { __t.start(); __t.fill(3); });
      n0 = await len();
      await page.keyboard.down(code);
      const held = await page.evaluate(({ n0, lp }) => { let i = 0; for (; i < 60 * __K && !__t.ev('purr-dash', n0).length; i++) __t.adv(1); return i; }, { n0 });
      await page.keyboard.up(code);
      rec((await count('purr-dash', n0)) === 1 && held === longPressFrames(TU), `holding ${code === 'KeyQ' ? 'Q' : 'Shift'} for ${held} steps starts the Purr Dash (want ${longPressFrames(TU)})`);
    }
    rec(errors.length === 0, `keyboard: ${errors.length} console errors`);
  }
  // gamepad
  {
    const { page, errors } = await new99(browser, { pad: true });
    await connectPad(page);
    const len = () => page.evaluate(() => BB.events.length);
    const count = (type, n0) => page.evaluate(({ type, n0 }) => __t.ev(type, n0).length, { type, n0 });
    const padStep = async (o, n = 1) => { await setPad(page, o); await page.evaluate((n) => __t.adv(n), n); await setPad(page, {}); };
    await page.evaluate(() => __t.runTo(8));
    let n0 = await len();
    await padStep({ btn: [1] });
    rec((await count('headbutt', n0)) === 1, 'gamepad B starts a Headbutt');
    await page.evaluate(() => { __t.start(); __t.fill(3); });
    n0 = await len();
    await padStep({ btn: [4] });
    rec((await count('purr-dash', n0)) === 1, 'gamepad left shoulder starts the Purr Dash (a single button)');
    await page.evaluate(() => { __t.start(); __t.fill(3); });
    n0 = await len();
    await padStep({ btn: [5, 1] });
    rec((await count('purr-dash', n0)) === 1 && (await count('flutter', n0)) === 0, 'gamepad right shoulder and B together (the chord) start the Purr Dash, not a Flutter');
    rec(errors.length === 0, `gamepad: ${errors.length} console errors`);
  }
  // touch (V1 rewrite: the Purr Dash disc and the swipe zone are gone; Purr Dash is a Swap long press, the Special disc is the move)
  {
    const { page, ctx, errors } = await new99(browser);
    const TU = await tuningOf(page);
    const len = () => page.evaluate(() => BB.events.length);
    const count = (type, n0) => page.evaluate(({ type, n0 }) => __t.ev(type, n0).length, { type, n0 });
    const label = (id) => page.evaluate((id) => document.querySelector(`[data-testid="${id}"]`).textContent, id);
    const raf = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    const t = await page.evaluate(() => ({ hb: BB_t('move.headbutt'), fl: BB_t('move.flutter') }));
    await raf();
    rec((await page.locator('[data-testid="btn-purr"]').count()) === 0, 'there is no Purr Dash disc (the dash is a Swap long press or Swap with Special)');
    rec((await label('btn-special')) === t.hb, `with Button leading the move button reads ${JSON.stringify(t.hb)}`);
    await page.evaluate(() => __t.swapTo('bobbin'));
    await raf();
    rec((await label('btn-special')) === t.fl, `with Bobbin leading it reads ${JSON.stringify(t.fl)}`);
    const readyBefore = await page.evaluate(() => document.querySelector('[data-testid="btn-swap"]').classList.contains('ready'));
    await page.evaluate(() => { __t.start(); __t.fill(3); });
    await raf();
    const readyFull = await page.evaluate(() => document.querySelector('[data-testid="btn-swap"]').classList.contains('ready'));
    rec(readyBefore === false && readyFull === true, `the Swap disc rings (class ready) only with a full meter (empty ${readyBefore}, full ${readyFull})`);
    // long press on the Swap button (a touch held)
    const cdp = await ctx.newCDPSession(page);
    const sw = await page.locator('[data-testid="btn-swap"]').boundingBox();
    let n0 = await len();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sw.x + sw.width / 2, y: sw.y + sw.height / 2, id: 5 }] });
    const heldSteps = await page.evaluate(({ n0 }) => { let i = 0; for (; i < 60 * __K && !__t.ev('purr-dash', n0).length; i++) __t.adv(1); return i; }, { n0 });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    rec((await count('purr-dash', n0)) === 1 && heldSteps === longPressFrames(TU), `holding the Swap disc for ${heldSteps} steps starts the Purr Dash (want ${longPressFrames(TU)})`);
    // The Special disc is the move (the Headbutt for Button).
    await page.evaluate(() => { __t.start(); __t.runTo(8); });
    n0 = await len();
    await page.locator('[data-testid="btn-special"]').tap();
    await page.evaluate(() => __t.adv(1));
    rec((await count('headbutt', n0)) === 1, 'tapping the Special disc starts a Headbutt');
    // No swipes: a drag across the right half does nothing at all.
    await page.evaluate(() => { __t.start(); __t.runTo(8); });
    n0 = await len();
    const axBefore = await page.evaluate(() => BB.state().input.axisX);
    const sx = LANDSCAPE.width * 0.55, sy = LANDSCAPE.height * 0.3;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy, id: 7 }] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: sx + i * 14, y: sy + i * 14, id: 7 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.evaluate(() => __t.adv(2));
    rec((await count('headbutt', n0)) === 0 && (await page.evaluate((ax) => BB.state().input.axisX === ax, axBefore)), 'a drag across the right half starts no move and steers nothing (no swipes)');
    // left-handed layout mirrors the discs
    const before = await page.locator('[data-testid="btn-swap"]').boundingBox();
    await page.evaluate(() => BB.options({ leftHanded: true }));
    await raf(); await raf();
    const lbox = await page.locator('[data-testid="btn-swap"]').boundingBox();
    rec(!!lbox && before.x > LANDSCAPE.width / 2 && lbox.x + lbox.width < LANDSCAPE.width / 2, `left-handed: the Swap disc moves from the right half (x ${Math.round(before.x)}) to the left half (x ${lbox ? Math.round(lbox.x) : 'n/a'})`);
    rec(errors.length === 0, `touch: ${errors.length} console errors ${errors.slice(0, 1).join('')}`);
  }
  return checkAll(items);
}

// 41. Captions: the new sounds have captions in all 7 languages and show them when captions are on.
async function t41(browser) {
  const { page, errors } = await new99(browser, { cfg: { captions: true, startX: 50 } });
  const KEYS = ['caption.sfx.headbutt', 'caption.sfx.smash', 'caption.sfx.purr_full', 'caption.sfx.purr_dash', 'caption.sfx.refuse'];
  const raf = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  const r = await page.evaluate(() => {
    const T = __t;
    const out = {};
    const caps = (n0) => T.ev('caption', n0).map((e) => e.data.key);
    const w = BB.state().player.width;
    T.runTo(60 - w / 2 - 1.0);
    let n0 = BB.events.length;
    T.press({ special: true }); T.adv(12 * __K);
    out.smash = caps(n0);
    T.start({ captions: true }); T.swapTo('bobbin'); T.runTo(8);
    n0 = BB.events.length;
    T.press({ special: true }); T.adv(2);
    out.refuse = caps(n0);
    T.start({ captions: true }); n0 = BB.events.length;
    T.fill(3);
    out.full = caps(n0);
    n0 = BB.events.length;
    T.press({ purr: true }); T.adv(2);
    out.dash = caps(n0);
    return out;
  });
  await raf();
  const langs = await page.evaluate((keys) => {
    const out = {};
    for (const l of Object.keys(window.BB_STRINGS)) for (const k of keys) { const v = window.BB_STRINGS[l][k]; if (typeof v !== 'string' || !v.trim()) out[l + ':' + k] = false; }
    return { missing: Object.keys(out), langs: Object.keys(window.BB_STRINGS).sort(), en: keys.map((k) => window.BB_STRINGS.en[k]) };
  }, KEYS);
  const log = await page.evaluate(() => { const ok = new Set(Object.values(window.BB_STRINGS.en)); return { bad: [...new Set(BB.textLog.filter((e) => !ok.has(e) && !/^\d+$/.test(e)))], caption: BB.textLog.includes(window.BB_STRINGS.en['caption.sfx.purr_dash']) }; });
  const items = [
    { ok: r.smash.includes('caption.sfx.headbutt') && r.smash.includes('caption.sfx.smash'), msg: `Headbutt and smash caption keys: ${r.smash.join(', ')}` },
    { ok: r.refuse.includes('caption.sfx.refuse'), msg: `refusal caption key: ${r.refuse.join(', ')}` },
    { ok: r.full.includes('caption.sfx.purr_full'), msg: `meter-full caption key: ${r.full.join(', ')}` },
    { ok: r.dash.includes('caption.sfx.purr_dash'), msg: `dash caption key: ${r.dash.join(', ')}` },
    { ok: langs.langs.length === 7 && langs.missing.length === 0 && langs.en.every((v) => /^\[.+\]$/.test(v)), msg: `all 5 caption keys exist in ${langs.langs.length} languages (${langs.missing.length} missing), en: ${langs.en.join(' ')}` },
    { ok: log.caption, msg: 'the dash caption was drawn on screen' },
    { ok: log.bad.length === 0, msg: log.bad.length ? `text guard: ${log.bad.slice(0, 3).join(', ')}` : 'text guard: every drawn string is a catalog value or digits' },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 42. Screenshots: the lunge pose and smear, the crust smash, Bobbin's refusal, the full purr glow and the dash, at dsf 2.
async function t42(browser) {
  const shots = [];
  const problems = [];
  const names = ['headbutt-lunge', 'headbutt-smash', 'bobbin-refuse', 'purr-full', 'purr-dash'];
  const { page, errors } = await new99(browser, { dsf: 2 });
  const grab = async (name, fn) => {
    try { await page.evaluate(fn); await shotTo(page, name, shots); } catch (e) { problems.push(`${name}: ${firstLine(e.message)}`); }
  };
  await grab('headbutt-lunge', () => { const T = __t; T.start(); T.runTo(20); T.press({ special: true }); T.adv(2); });
  await grab('headbutt-smash', () => { const T = __t; T.start({ startX: 50 }); T.runTo(60 - BB.state().player.width / 2 - 1.0); T.press({ special: true }); T.until((s) => s.player.headbutt.phase === 'hitstop', 30 * __K); });
  await grab('bobbin-refuse', () => { const T = __t; T.start(); T.swapTo('bobbin'); T.runTo(8); T.press({ special: true }); T.adv(4 * __K); });
  await grab('purr-full', () => { const T = __t; T.start(); T.fill(3); T.until((s) => s.player.grounded, 200 * __K); T.adv(6 * __K); });
  await grab('purr-dash', () => { const T = __t; T.press({ purr: true }); T.adv(40 * __K); });
  const missing = names.filter((n) => !fs.existsSync(path.join(SHOT_DIR, `${n}.png`)));
  const bad = await page.evaluate(() => { const ok = new Set(Object.values(window.BB_STRINGS.en)); return [...new Set(BB.textLog.filter((e) => !ok.has(e) && !/^\d+$/.test(e)))]; });
  return {
    pass: missing.length === 0 && problems.length === 0 && bad.length === 0 && errors.length === 0,
    detail: [missing.length ? `missing: ${missing.join(', ')}` : `all ${names.length} screenshots written`, ...problems, bad.length ? `text guard: ${bad.slice(0, 3).join(', ')}` : 'text guard clean', errors.length ? `${errors.length} console errors` : 'no console errors'].join(' | '),
  };
}


// ===== Moves fixes: Headbutt repeat rate, floor pounces and the Purr chain, Level 1 move gate (tests 43 to 46) ========
// Found by the verifiers of the Headbutt and Purr work. 43 and 44 run on level 99 (plain floor from x 260, a pounce pad
// as the runway, a crack pad at 200 to 260); 45 and 46 run on Level 1.

// 43. A Headbutt cannot be repeated faster than headbutt.repeatFrames, and mashing Special never out-runs the audit's
// 1.6x speed cap (run speed times purr.dashSpeedMult), on the ground at a walk and at a run, hopping with an air Headbutt, or
// during a Purr Dash.
async function t43(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const cap = TU.run.runKLs * TU.pu.dashSpeedMult;
  const r = await page.evaluate(() => {
    const T = __t;
    const out = {};
    const run = (name, walk, hop) => {
      T.start({ startX: 270 }); T.adv(30 * __K);
      T.base = walk ? { axisX: 0.3 } : { right: true };   // the baseline push: a walk (stick 0.3) or a run (Right held)
      const x0 = BB.state().player.x, n0 = BB.events.length, N = 600 * __K;   // 10 s
      for (let i = 0; i < N; i++) {
        const p = BB.state().player;
        const o = { special: hop ? (!p.grounded && i % 2 === 0) : i % 2 === 0, jump: hop && p.grounded };
        T.set(o); T.adv(1);
      }
      T.set();
      const s = BB.state();
      out[name] = { kls: (s.player.x - x0) / (N / __HZ), starts: T.ev('headbutt', n0).length, hits: s.hits };
    };
    run('walk', true, false);
    run('run', false, false);
    run('hop', false, true);
    // During a Purr Dash: Button leads, and Special is mashed from the first dash step to the last. A lunge in a dash is
    // no faster than the dash, so the fastest the pair ever goes is the cap.
    T.start(); T.fill(3); T.swapTo('button');
    T.press({ purr: true });
    const n1 = BB.events.length, x1 = BB.state().player.x;
    let k = 0, maxVx = 0;
    while (!T.ev('purr-dash-end', n1).length && k < 400 * __K) { T.set({ special: k % 2 === 0 }); T.adv(1); maxVx = Math.max(maxVx, BB.state().player.vx); k++; }
    T.set();
    out.dash = { kls: (BB.state().player.x - x1) / (k / __HZ), steps: k, starts: T.ev('headbutt', n1).length, maxVx };
    // The other order: Special, then the dash on the next step (on the ground, and in the air). The lunge already running
    // comes down to the dash speed when the dash starts, so the dash never goes faster than the cap.
    out.rev = {};
    for (const mode of ['ground', 'air']) {
      T.start(); T.fill(3); T.swapTo('button'); T.adv((BB.tuning.headbutt.repeatFrames + 8) * __K);
      if (mode === 'air') { T.press({ jump: true }); T.adv(3 * __K); }
      const nr = BB.events.length;
      T.press({ special: true }); T.press({ purr: true });
      let top = 0;
      for (let i = 0; i < 200 * __K; i++) { const st = BB.state(); if (st.purr.dashing) top = Math.max(top, st.player.vx); T.adv(1); }
      out.rev[mode] = { top, lunges: T.ev('headbutt', nr).length, dashes: T.ev('purr-dash', nr).length };
    }
    // The repeat gap itself: first press, then a press every other step. The second Headbutt starts no sooner than repeatFrames.
    T.start({ startX: 270 }); T.adv(10 * __K);
    const n2 = BB.events.length;
    T.press({ special: true });
    out.cool0 = BB.state().player.headbutt.cooldownFrames;
    let k2 = 1, gap = null;
    for (; k2 < 200 * __K; k2++) {
      if (k2 % 2 === 0) { T.press({ special: true }); } else T.adv(1);
      if (T.ev('headbutt', n2).length === 2) { gap = k2; break; }
    }
    out.gap = gap;
    // The exact boundary: press, wait w more steps, press again. With 1 step left to wait the press starts nothing and does
    // not spend the air allowance; with 0 left it starts a Headbutt. (Two runs: a press needs a release step before it.)
    const gapN = Math.round(BB.tuning.headbutt.repeatFrames * __K);
    const edge = (w) => {
      T.start({ startX: 270 }); T.adv(10 * __K);
      T.press({ special: true });
      T.adv(w);
      const left = BB.state().player.headbutt.cooldownFrames;
      const n = BB.events.length;
      T.press({ special: true });
      return { left, started: T.ev('headbutt', n).length };
    };
    out.blocked = edge(gapN - 2);
    out.ready = edge(gapN - 1);
    // A blocked press in the air does not spend the Headbutt for the airtime: an air Headbutt, land (which gives the
    // airtime's Headbutt back), jump again while the gap is still running, press Special in the air.
    T.start({ startX: 270 }); T.adv(10 * __K);
    T.press({ jump: true }); T.adv(4 * __K);
    T.press({ special: true });
    T.until((s) => s.player.grounded, 200 * __K); T.adv(1);
    T.press({ jump: true }); T.adv(4 * __K);
    const spentBefore = BB.state().player.headbuttsLeft;
    const na = BB.events.length;
    T.press({ special: true });
    out.airBlocked = { airborne: !BB.state().player.grounded, left: BB.state().player.headbutt.cooldownFrames, before: spentBefore, after: BB.state().player.headbuttsLeft, started: T.ev('headbutt', na).length };
    return out;
  });
  // The touch Special button shows the gap: class `cooling` while it runs, gone when the next Headbutt can start.
  const raf = () => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))));
  const cooling = () => page.evaluate(() => document.querySelector('[data-testid="btn-special"]').classList.contains('cooling'));
  await page.evaluate(() => { __t.start({ startX: 270 }); __t.adv(10 * __K); });
  await raf();
  const coolBefore = await cooling();
  await page.evaluate(() => { __t.press({ special: true }); });
  await raf();
  const coolDuring = await cooling();
  await page.evaluate((n) => { __t.adv(n); }, TU.hb.repeatFrames - 1);
  await raf();
  const coolAfter = await cooling();
  const items = [
    { ok: coolBefore === false && coolDuring === true && coolAfter === false, msg: `touch btn-special has class cooling only while the gap runs (before ${coolBefore}, during ${coolDuring}, after ${coolAfter})` },
    { ok: r.walk.starts >= 8 && r.walk.kls <= cap + 0.005, msg: `mashing Special on flat ground at a walk (${r.walk.starts} Headbutts in 10 s) averages ${r.walk.kls.toFixed(2)} KL/s, at most the 1.6x cap ${cap} (walk ${TU.run.walkKLs}, run ${TU.run.runKLs}; it was 9.9)` },
    { ok: r.run.starts >= 8 && r.run.kls <= cap + 0.005, msg: `mashing Special at a run (${r.run.starts} Headbutts) averages ${r.run.kls.toFixed(2)} KL/s, at most ${cap}` },
    { ok: r.hop.starts >= 5 && r.hop.kls <= cap + 0.005, msg: `hopping with an air Headbutt on every hop at a run (${r.hop.starts} Headbutts) averages ${r.hop.kls.toFixed(2)} KL/s, at most ${cap}` },
    { ok: r.dash.starts >= 2 && r.dash.kls <= cap + 0.005 && r.dash.maxVx <= cap + 1e-6, msg: `mashing Special through a whole Purr Dash (${r.dash.steps} steps, ${r.dash.starts} Headbutts) averages ${r.dash.kls.toFixed(2)} KL/s and never goes faster than ${r.dash.maxVx.toFixed(2)} KL/s, at most ${cap}` },
    { ok: ['ground', 'air'].every((m) => r.rev[m].lunges === 1 && r.rev[m].dashes === 1 && r.rev[m].top <= cap + 1e-6 && r.rev[m].top > 0), msg: `Special and then the dash on the next step (a lunge already running): the fastest the pair goes while dashing is ${r.rev.ground.top.toFixed(2)} KL/s on the ground and ${r.rev.air.top.toFixed(2)} in the air, at most ${cap}` },
    { ok: r.gap === TU.hb.repeatFrames, msg: `the second Headbutt starts ${r.gap} steps after the first (want headbutt.repeatFrames ${TU.hb.repeatFrames}; the lunge and recover alone take ${TU.hb.activeFrames + TU.hb.recoverFrames})` },
    { ok: r.cool0 === TU.hb.repeatFrames - 1 && r.blocked.left === 1 && r.blocked.started === 0 && r.ready.left === 0 && r.ready.started === 1, msg: `player.headbutt.cooldownFrames is ${r.cool0} on the step the Headbutt starts (want repeatFrames - 1 = ${TU.hb.repeatFrames - 1}); with ${r.blocked.left} left a press starts ${r.blocked.started}, with ${r.ready.left} left it starts ${r.ready.started}` },
    { ok: r.airBlocked.airborne && r.airBlocked.left >= 1 && r.airBlocked.started === 0 && r.airBlocked.before === TU.hb.perAirtime && r.airBlocked.after === r.airBlocked.before, msg: `a press while cooling in the air starts nothing and keeps the air allowance (${r.airBlocked.before} before, ${r.airBlocked.after} after, ${r.airBlocked.left} steps left to wait)` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 44. Touching the floor ends the Purr chain, and a pounce impact on the floor is touching it. Only a surface that
// reacts to the pounce (its kind has onPounce and it did not return false) lets the bounce carry the chain on.
async function t44(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const r = await page.evaluate(() => {
    const T = __t;
    const out = {};
    const hopDown = () => { const p = BB.state().player; T.set({ down: !p.grounded && p.y > 1.0 && p.action !== 'pounce' }); T.adv(1); };
    // (a) hop-spam on plain floor: one Down per bounce, never touching the floor in between
    T.start({ startX: 270 }); T.swapTo('bobbin');
    T.press({ jump: true });
    let n0 = BB.events.length, grounded = 0;
    for (let i = 0; i < 700; i++) { hopDown(); if (BB.state().player.grounded) grounded++; }
    T.set();
    out.floorHops = { bounces: T.ev('bounce', n0).length, pounceActions: T.ev('purr', n0).filter((e) => e.data.why === 'pounce').length, purrEvents: T.ev('purr', n0).length,
      full: T.ev('purr-full', n0).length, banked: BB.state().purr.banked, chain: BB.state().purr.chain, heights: [...new Set(T.ev('bounce', n0).map((e) => e.data.height))] };
    // (b) Flutter, then a floor pounce: the chain part-way is lost at the impact, and the bounce does not count
    T.start({ startX: 270 }); T.swapTo('bobbin'); T.press({ jump: true }); T.adv(12 * __K);
    n0 = BB.events.length;
    T.press({ special: true }); T.adv(6 * __K);
    const afterFlutter = BB.state().purr.chain;
    const nb = T.ev('bounce', n0).length;
    T.set({ down: true });
    for (let g = 0; T.ev('bounce', n0).length === nb && g < 300; g++) T.adv(1);
    T.set(); T.adv(2);
    out.flutterThenFloor = { afterFlutter, ended: T.ev('purr-chain-end', n0).map((e) => ({ why: e.data.why, lost: e.data.lost, banked: e.data.banked })),
      pounceActions: T.ev('purr', n0).filter((e) => e.data.why === 'pounce').length, state: BB.state().purr };
    // (c) a crack pad reacts to the first pounce only: the first bounce chains, the second is a plain landing
    T.start({ startX: 205 }); T.swapTo('bobbin'); T.press({ jump: true }); T.adv(12 * __K);
    n0 = BB.events.length;
    const seq = [];
    for (let c = 0; c < 2; c++) {
      T.press({ special: true }); T.adv(6 * __K);
      const nb2 = T.ev('bounce', n0).length;
      T.set({ down: true });
      for (let g = 0; T.ev('bounce', n0).length === nb2 && g < 300; g++) T.adv(1);
      T.set(); T.adv(3 * __K);
      seq.push({ chain: BB.state().purr.chain, banked: BB.state().purr.banked });
    }
    out.crack = { seq, pounceActions: T.ev('purr', n0).filter((e) => e.data.why === 'pounce').length, ended: T.ev('purr-chain-end', n0).map((e) => ({ why: e.data.why, lost: e.data.lost })) };
    return out;
  });
  const f = r.floorHops, ft = r.flutterThenFloor, ck = r.crack;
  const items = [
    { ok: f.bounces >= 6 && f.heights.length === 1 && Math.abs(f.heights[0] - TU.pounce.bounceKL) < 0.01, msg: `floor pounces still bounce: ${f.bounces} bounces in 700 steps, all ${JSON.stringify(f.heights)} KL (pounce.bounceKL ${TU.pounce.bounceKL})` },
    { ok: f.banked === 0 && f.full === 0 && f.pounceActions === 0 && f.purrEvents === 0 && f.chain === 0, msg: `${f.bounces} floor-pounce hops bank ${f.banked} steps (was a full meter in 83 steps), ${f.pounceActions} pounce chain actions, ${f.full} purr-full` },
    { ok: ft.afterFlutter === 1 && ft.ended.length === 1 && ft.ended[0].why === 'land' && ft.ended[0].lost === 1 && ft.ended[0].banked === 0 && ft.pounceActions === 0 && ft.state.chain === 0 && ft.state.banked === 0, msg: `Flutter (chain ${ft.afterFlutter}) then a floor pounce: ${JSON.stringify(ft.ended)}, pounce actions ${ft.pounceActions}, meter ${JSON.stringify({ banked: ft.state.banked, chain: ft.state.chain })}` },
    { ok: ck.pounceActions === 1 && ck.seq[0].chain === 2 % TU.pu.actionsPerStep && ck.seq[0].banked === Math.floor(2 / TU.pu.actionsPerStep) && ck.seq[1].chain === 0 && ck.ended.length === 1 && ck.ended[0].why === 'land', msg: `a crack pad: first bounce counts (after it ${JSON.stringify(ck.seq[0])}), the second is a plain landing (${JSON.stringify(ck.seq[1])}, ${JSON.stringify(ck.ended)}), ${ck.pounceActions} pounce action in all` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 45. Level 1 has no Headbutt and no Purr Dash (design.md: Level 2 introduces them). A level file says so with
// `moves` (default on); the Special, the meter, the Purr button and the HUD follow it.
async function t45(browser) {
  const { page, errors } = await new99(browser);
  const lv = (id) => page.evaluate((id) => { BB.start(id, { testMode: true }); return BB.state().level; }, id);
  const l1 = await lv(1);
  const l99 = await lv(99);
  const r = await page.evaluate(() => {
    const T = __t;
    const out = {};
    BB.start(1, { testMode: true }); T.set();
    T.adv(40 * __K);
    let n0 = BB.events.length;
    T.press({ special: true }); T.adv(4 * __K);
    out.ground = { started: T.ev('headbutt', n0).length, refused: T.ev('headbutt-refused', n0).length, action: BB.state().player.action, phase: BB.state().player.headbutt.phase, vx: BB.state().player.vx };
    T.press({ jump: true }); T.adv(10 * __K);
    n0 = BB.events.length;
    T.press({ special: true }); T.adv(4 * __K);
    out.air = { started: T.ev('headbutt', n0).length, left: BB.state().player.headbuttsLeft, action: BB.state().player.action };
    // Bobbin still flutters; the chain never counts.
    BB.start(1, { testMode: true }); T.set(); T.swapTo('bobbin'); T.adv(20 * __K);
    T.press({ jump: true }); T.adv(12 * __K);
    n0 = BB.events.length;
    T.press({ special: true }); T.adv(6 * __K);
    const nb = T.ev('bounce', n0).length;
    T.set({ down: true });
    for (let g = 0; T.ev('bounce', n0).length === nb && g < 300; g++) T.adv(1);
    T.set();
    T.adv(20 * __K);
    out.bobbin = { flutters: T.ev('flutter', n0).length, bounces: T.ev('bounce', n0).length, purrEvents: T.ev('purr', n0).length, ended: T.ev('purr-chain-end', n0).length, state: BB.state().purr };
    T.set({ purr: true }); T.adv(2); T.set();
    out.button = { dashes: T.ev('purr-dash', n0).length };
    // Bobbin on the ground presses Special: with no Headbutt in the level there is nothing to refuse, so nothing happens (no
    // ring-slash mark, no wobble, no bark). On level 99 the same press is the visible refusal (test 33), as a control.
    const groundBobbin = (id) => {
      BB.start(id, { testMode: true }); T.set(); T.swapTo('bobbin'); T.adv(20 * __K);
      const g0 = BB.events.length;
      const grounded = BB.state().player.grounded;
      T.press({ special: true }); T.adv(4 * __K);
      const sfx = T.ev('sfx', g0).map((e) => e.data.id);
      return { grounded, refused: T.ev('headbutt-refused', g0).length, barks: sfx.filter((x) => x === 'bobbin-bark').length,
        refuseFrames: BB.state().player.headbutt.refuseFrames, flutters: T.ev('flutter', g0).length, started: T.ev('headbutt', g0).length };
    };
    out.bobbinGround1 = groundBobbin(1);
    out.bobbinGround99 = groundBobbin(99);
    return out;
  });
  // HUD: the Purr button and, with Button leading, the Special button are not offered where the move does not exist.
  const vis = (id) => page.locator(`[data-testid="${id}"]`).isVisible();
  const raf = () => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))));
  await page.evaluate(() => { BB.start(1, { testMode: true }); });
  await raf();
  const cls = (id, c) => page.evaluate(({ id, c }) => document.querySelector(`[data-testid="${id}"]`).classList.contains(c), { id, c });
  const hud1 = { purr: await cls('btn-swap', 'ready'), specialButton: await vis('btn-special'), off: await cls('btn-special', 'off') };
  await page.evaluate(() => { __t.set(); __t.swapTo('bobbin'); });
  await raf();
  const hud1b = { purr: await cls('btn-swap', 'ready'), specialBobbin: await vis('btn-special'), off: await cls('btn-special', 'off') };
  await page.evaluate(() => { __t.start(); });
  await raf();
  const hud99 = { purr: await cls('btn-swap', 'ready'), special: await vis('btn-special'), off: await cls('btn-special', 'off') };
  const items = [
    { ok: l1.moves && l1.moves.headbutt === false && l1.moves.purr === false, msg: `Level 1 reports moves ${JSON.stringify(l1.moves)}` },
    { ok: l99.moves && l99.moves.headbutt === true && l99.moves.purr === true, msg: `a level that says nothing (level 99) has both moves: ${JSON.stringify(l99.moves)}` },
    { ok: r.ground.started === 0 && r.ground.refused === 0 && r.ground.action === 'none' && r.ground.phase === 'none' && near(r.ground.vx, 5, 0.05), msg: `Level 1, Button, Special on the ground: ${r.ground.started} headbutt, ${r.ground.refused} refusal, action ${r.ground.action}, speed ${r.ground.vx}` },
    { ok: r.air.started === 0 && r.air.action !== 'headbutt', msg: `Level 1, Button, Special in the air: ${r.air.started} headbutt (action ${r.air.action})` },
    { ok: r.bobbin.flutters === 1 && r.bobbin.bounces >= 1 && r.bobbin.purrEvents === 0 && r.bobbin.ended === 0 && r.bobbin.state.banked === 0 && r.bobbin.state.chain === 0, msg: `Level 1, Bobbin: ${r.bobbin.flutters} Flutter and ${r.bobbin.bounces} bounce still work; the Purr meter stays at ${JSON.stringify({ banked: r.bobbin.state.banked, chain: r.bobbin.state.chain })} with ${r.bobbin.purrEvents} purr events` },
    { ok: r.button.dashes === 0, msg: `the Purr input starts no dash in Level 1 (${r.button.dashes})` },
    { ok: r.bobbinGround1.grounded && r.bobbinGround1.refused === 0 && r.bobbinGround1.barks === 0 && r.bobbinGround1.refuseFrames === 0 && r.bobbinGround1.flutters === 0 && r.bobbinGround1.started === 0, msg: `Level 1, Bobbin, Special on the ground: ${r.bobbinGround1.refused} refusal, ${r.bobbinGround1.barks} bobbin-bark, refuseFrames ${r.bobbinGround1.refuseFrames}, ${r.bobbinGround1.flutters} Flutter (nothing happens, as before the Headbutt existed)` },
    { ok: r.bobbinGround99.grounded && r.bobbinGround99.refused === 1 && r.bobbinGround99.barks === 1 && r.bobbinGround99.refuseFrames > 0, msg: `control, level 99 (has the Headbutt): the same press is refused (${r.bobbinGround99.refused} refusal, ${r.bobbinGround99.barks} bark, refuseFrames ${r.bobbinGround99.refuseFrames})` },
    // V1: all four discs are always shown (design v3), so a move the level lacks is an inert dashed disc (class off), not a hidden one.
    { ok: hud1.purr === false && hud1.specialButton === true && hud1.off === true, msg: `Level 1 HUD, Button leading: the Special disc is shown but inert (class off ${hud1.off}), the Swap disc shows no Purr ring (${hud1.purr})` },
    { ok: hud1b.purr === false && hud1b.specialBobbin === true && hud1b.off === false, msg: `Level 1 HUD, Bobbin leading: the Special disc is live (Flutter; class off ${hud1b.off}), no Purr ring ${hud1b.purr}` },
    { ok: hud99.special === true && hud99.off === false, msg: `level 99 HUD: the Special disc is live (${JSON.stringify(hud99)})` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 46. The Level 1 finale pit (770 to 776) needs the Flutter. With Button leading, a run jump from the coyote window plus an
// air Headbutt used to cross it (x 777 reached), and so did a Purr Dash. Replays the recorded route to x 745, then tries,
// with no Flutter: 20 jump and Headbutt timings, run jumps, pounce bounces off the near lip (tap and held Jump, run and
// walk, many jump and pounce timings) and a wall-kick try against the far face (a floor side is not a wall to kick).
async function t46(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page, errors } = await newGame(browser, { start: false, init: T99_INIT });
  const r = await page.evaluate(({ steps, fps }) => {
    const T = __t;
    const res = { combos: [], run: [], pounce: [], kick: [] };
    // The log is at `fps`; the engine holds each entry REP steps. n counts engine steps and is rounded up to a whole entry,
    // so the sliced log ends exactly at n.
    const REP = Math.round(__HZ / fps);
    BB.start(1, { testMode: true }); BB.replayInputs({ steps, fps });
    let n = 0;
    while (BB.state().player.x < 745 && n < steps.length * REP) { BB.advance(1); n++; }
    while (n % REP) { BB.advance(1); n++; }
    const toEdge = () => {
      BB.start(1, { testMode: true }); BB.replayInputs({ steps: steps.slice(0, n / REP), fps }); BB.advance(n); BB.advance(1); T.set();
    };
    // One try: walk to x0, jump, then do `kind` ('headbutt' at hbAt steps, 'pounce' at hbAt steps, 'kick' near the face).
    const attempt = (kind, x0, hbAt, opt) => {
      toEdge();
      T.base = opt.walk ? { axisX: 0.3 } : { right: true };   // run (Right held) or walk (stick 0.3); the old sprint is gone
      const sp = {};
      const held = opt.hold ? { jump: true } : {};
      T.set(sp);
      let g = 0; while (BB.state().player.x < x0 && g++ < 900 * __K) T.adv(1);
      const fl0 = BB.events.filter((e) => e.type === 'flutter').length;
      const n0 = BB.events.length;
      T.set(Object.assign({ jump: true }, sp)); T.adv(1); T.set(Object.assign({}, held, sp));
      let mx = 0, crossed = false, pounced = false;
      const hb = hbAt * __K;   // hbAt is in 60 Hz reference frames
      for (let k = 0; k < (kind === 'kick' ? 200 : 140) * __K; k++) {
        const p = BB.state().player;
        if (kind === 'headbutt' && k === hb) T.set(Object.assign({ special: true }, sp));
        else if (kind === 'headbutt') T.set(sp);
        else if (kind === 'pounce') {
          if (!pounced && k === hb) { T.set(Object.assign({ down: true }, held, sp)); pounced = true; }
          else if (pounced && p.pounce === 0) T.set(Object.assign({}, held, sp));
        } else if (kind === 'kick') {
          T.set(Object.assign(p.y < -0.3 && k % 2 === 0 ? { jump: true } : {}, sp));
        }
        T.adv(1);
        const q = BB.state().player;
        mx = Math.max(mx, q.x);
        if (q.grounded && q.x > 776) { crossed = true; break; }
        if (T.ev('restart', n0).length) break;
      }
      return { kind, x0, hbAt, mx: Math.round(mx * 100) / 100, crossed, flutters: BB.events.filter((e) => e.type === 'flutter').length - fl0 };
    };
    // 1. Jump and air Headbutt: jump 5 to 9 steps into the coyote window past 770, Headbutt 12 to 24 steps after take-off.
    for (const jd of [5, 6, 7, 8, 9]) for (const hbAt of [12, 16, 20, 24]) {
      toEdge();
      T.set(); let g = 0; while (BB.state().player.x < 770.0 && g++ < 600 * __K) T.adv(1);
      T.adv(jd * __K);
      const fl0 = BB.events.filter((e) => e.type === 'flutter').length;
      const n0 = BB.events.length;
      T.set({ jump: true }); T.adv(1); T.set();
      let mx = 0, crossed = false;
      for (let k = 0; k < 120 * __K; k++) {
        if (k === hbAt * __K) T.set({ special: true }); else T.set();
        T.adv(1);
        const q = BB.state().player; mx = Math.max(mx, q.x);
        if (q.grounded && q.x > 776) { crossed = true; break; }
        if (T.ev('restart', n0).length) break;
      }
      res.combos.push({ jd, hbAt, mx: Math.round(mx * 100) / 100, crossed, flutters: BB.events.filter((e) => e.type === 'flutter').length - fl0 });
    }
    // 2. Run jumps with nothing else (top speed, the fastest the brothers go on foot).
    for (const x0 of [764, 767, 769, 769.6, 770.3]) res.run.push(attempt('none', x0, -1, {}));
    // 3. Pounce bounces: walk and run, tap and held Jump, from the run-up, pounce 2 to 14 steps after take-off.
    for (const walk of [false, true]) for (const hold of [false, true]) for (const x0 of [764, 768, 769.6]) for (const d of [2, 6, 10, 14]) res.pounce.push(attempt('pounce', x0, d, { walk, hold }));
    // 4. Wall-kick off the far face: fall short, then press Jump below the lip.
    for (const walk of [false, true]) for (const x0 of [768, 769.6, 770.3]) res.kick.push(attempt('kick', x0, 0, { walk }));
    return res;
  }, { steps: route.log.steps, fps: route.log.fps || HZ });
  const all = [].concat(r.combos, r.run, r.pounce, r.kick);
  const crossed = all.filter((c) => c.crossed);
  const best = all.reduce((m, c) => Math.max(m, c.mx), 0);
  const items = [
    { ok: r.combos.length === 20 && r.run.length === 5 && r.pounce.length === 48 && r.kick.length === 6, msg: `${all.length} tries made (jump and Headbutt ${r.combos.length}, run jumps ${r.run.length}, pounce bounces ${r.pounce.length}, wall-kick tries ${r.kick.length})` },
    { ok: crossed.length === 0, msg: `none of them lands past the pit without a Flutter (${crossed.length} did; best reach x ${best}, the far edge is 776; the jump and Headbutt tries used to cross in 8 of 20)` },
    { ok: all.every((c) => c.flutters === 0), msg: 'no Flutter was used in any try' },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 47. Completability of the new moves. A recorded route (tests/route99.json, made by record-route99.js through the hook, every
// assist off, no god mode) replays from the start of level 99 and clears it. The route uses both new moves: a Headbutt smash
// of the 6 KL crust column that a jump and a Flutter cannot top, a Purr Dash banked on the springboard, and the 12 KL hazard
// crossed during the dash with a Flutter, a Swap and an air Headbutt. Only BB.replayInputs and the hook are used.
async function t47(browser) {
  const route = loadRoute(ROUTE99_PATH, 'route99.json');
  if (!route.ok) return fail(route.error);
  const { page, errors } = await newGame(browser, { start: false, init: T99_INIT });
  const o = await page.evaluate(() => BB.options());
  const gs = o.gameSpeed;
  const assistsOff = (gs === 100 || gs === 1) && !o.extraHit && !o.autoAim && !o.pauseHush && !o.outlines && !o.leftHanded;
  if (!assistsOff) return fail(`assists not all off before replay: ${JSON.stringify(o)}`);
  // No setInput here: during a replay setInput is ignored, and the recorded log is the only input.
  const r = await page.evaluate(({ log, len }) => {
    BB.start(99, { testMode: true });
    BB.replayInputs(log);
    const res = { steps: 0, cleared: false, colTop: null, maxYBeforeColumn: -Infinity, columnSmashedAt: -1, dashStepsOverHazard: 0, airHeadbuttInDash: 0, hazardStart: null, hazardEnd: null };
    let seen = 0;
    for (let i = 0; i < len; i++) {
      BB.advance(1);
      const s = BB.state(), p = s.player;
      res.steps = i + 1;
      // The geometry comes from the hook: the column is the 6 KL wall-like entry near x 140, the hazard the low one near 170.
      for (const a of s.ahead) {
        if (a.kind === 'wall' && Math.abs(a.x - 140) < 0.05) res.colTop = a.top;
        if (a.kind === 'hazard' && Math.abs(a.x - 170) < 0.05) { res.hazardStart = a.x; res.hazardEnd = a.x + a.width; }
      }
      for (; seen < BB.events.length; seen++) {
        const e = BB.events[seen];
        if (e.type === 'smash' && e.data.id === 'crustTall') res.columnSmashedAt = i;
        if (e.type === 'headbutt' && e.data.air && s.purr.dashing) res.airHeadbuttInDash++;
      }
      if (res.columnSmashedAt < 0 && p.x < 141.5) res.maxYBeforeColumn = Math.max(res.maxYBeforeColumn, p.y);
      if (res.hazardStart !== null && p.x >= res.hazardStart && p.x <= res.hazardEnd && s.purr.dashing) res.dashStepsOverHazard++;
      if (s.cleared) { res.cleared = true; break; }
    }
    const ev = (t) => BB.events.filter((e) => e.type === t);
    res.smashes = ev('smash').map((e) => e.data.id);
    res.dashes = ev('purr-dash').length;
    res.hits = ev('hit').length + ev('restart').length;
    res.headbutts = ev('headbutt').map((e) => !!e.data.air);
    return res;
  }, { log: route.log, len: route.len });
  const cardUp = await page.locator('[data-testid="screen-clear"]').isVisible();
  const items = [
    { ok: r.cleared && r.steps <= route.frames, msg: `the clear came at step ${r.steps} of the log's ${route.frames}` },
    { ok: cardUp, msg: 'the level-clear card is up' },
    { ok: r.hits === 0, msg: `${r.hits} hit or restart events in the route (want 0)` },
    { ok: r.smashes.length === 2 && r.smashes.includes('crust1') && r.smashes.includes('crustTall'), msg: `Headbutt smashes: ${r.smashes.join(', ') || 'none'} (want crust1 and crustTall)` },
    { ok: r.colTop !== null && r.maxYBeforeColumn < r.colTop - 0.2, msg: `the 6 KL column is passed by the smash, not over it: highest point before it ${r.maxYBeforeColumn.toFixed(2)} KL (a jump and a Flutter), the column top ${r.colTop} KL` },
    { ok: r.dashes === 1 && r.dashStepsOverHazard > 0, msg: `${r.dashes} Purr Dash; it was running for ${r.dashStepsOverHazard} steps while the player was over the hazard (${r.hazardStart} to ${r.hazardEnd} KL)` },
    { ok: r.airHeadbuttInDash >= 1, msg: `${r.airHeadbuttInDash} air Headbutt during the dash (the hazard crossing; Headbutts in the route, air flag: ${r.headbutts.join(', ')})` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 48. Swap long press into the Purr Dash while Button's air Headbutt is running. A Swap press hands the lead over at once and
// the dash takes it back at the 0.3 s mark. That return is a Swap like any other, so Bobbin leading means the Headbutt ends
// (Bobbin cannot headbutt). The meter has to become full DURING the hold, by the Headbutt's own smash, or the Special press
// would be the chord (no Headbutt would start and the test would prove nothing). Station: level 99, x 352 to 372 (springboard
// with an overhead crust slab at 360 that only an air Headbutt reaches).
async function t48(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const r = await page.evaluate(() => {
    const T = __t;
    T.start({ startX: 352 });
    T.fill(2);   // Bobbin banks 2 steps with Flutter and pounce bounces; the second bounce leaves him in the air, chain 0
    const pre = { purr: BB.state().purr, grounded: BB.state().player.grounded, leader: BB.state().player.leader };
    const n0 = BB.events.length;
    T.press({ special: true });   // Flutter: chain 1
    const rows = [];
    // Hold Swap (the first step is the Swap press, which makes Button the leader); press Special on the 4th step.
    for (let i = 0; i < 40; i++) {
      T.set(i === 3 ? { swap: true, special: true } : { swap: true });
      T.adv(1);
      const s = BB.state();
      rows.push({ i, leader: s.player.leader, phase: s.player.headbutt.phase, action: s.player.action, dashing: s.purr.dashing, banked: s.purr.banked, grounded: s.player.grounded });
    }
    T.set();
    return { pre, rows, smashes: T.ev('smash', n0).map((e) => e.data), dashes: T.ev('purr-dash', n0).length, full: T.ev('purr-full', n0).length,
      headbutts: T.ev('headbutt', n0).map((e) => e.data), flutters: T.ev('flutter', n0).length };
  });
  const dashAt = r.rows.findIndex((x) => x.dashing);
  const bad = r.rows.filter((x) => x.leader === 'bobbin' && (x.phase !== 'none' || x.action === 'headbutt'));
  const before = dashAt > 0 ? r.rows[dashAt - 1] : null;
  const at = dashAt >= 0 ? r.rows[dashAt] : null;
  const items = [
    { ok: r.pre.purr.banked === 2 && r.pre.purr.chain === 0 && r.pre.grounded === false && r.pre.leader === 'bobbin', msg: `set-up: Bobbin in the air with 2 banked steps and chain 0 (${JSON.stringify({ banked: r.pre.purr.banked, chain: r.pre.purr.chain })})` },
    { ok: r.flutters === 1 && r.headbutts.length === 1 && r.headbutts[0].air === true, msg: `one Flutter, then one air Headbutt (${r.headbutts.length} headbutt events, air ${r.headbutts[0] && r.headbutts[0].air})` },
    { ok: r.smashes.length === 1 && r.smashes[0].id === 'crustHigh' && r.smashes[0].air === true && r.full === 1, msg: `the air Headbutt smashes the overhead slab (${r.smashes.map((x) => x.id).join(',') || 'none'}) and that fills the meter (${r.full} purr-full), so the dash is not a chord` },
    { ok: r.dashes === 1 && dashAt >= 0, msg: `the long press starts the dash (${r.dashes} purr-dash, on the ${dashAt + 1}th held step; the long press is ${longPressFrames(TU)} steps)` },
    { ok: before !== null && before.leader === 'button' && before.phase !== 'none', msg: `the Headbutt was still running when the dash started (the step before: leader ${before && before.leader}, phase ${before && before.phase}); without this the test proves nothing` },
    { ok: at !== null && at.leader === 'bobbin' && at.phase === 'none' && at.action !== 'headbutt', msg: `on the dash step the Swap is taken back (leader ${at && at.leader}) and the Headbutt ends with it (phase ${at && at.phase}, action ${at && at.action})` },
    { ok: bad.length === 0, msg: `${bad.length} steps with Bobbin leading and a Headbutt phase or action (want 0 in all ${r.rows.length} steps)${bad.length ? ': first at step ' + bad[0].i + ' ' + JSON.stringify(bad[0]) : ''}` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// 49. The chord is Special pressed while Swap is held (or both on one step), never Swap pressed while Special is held.
// Special has already fired its move by the time the Swap comes (a Flutter cannot be taken back), so a Swap pressed
// on top of a held Special is a plain Swap. A full meter must not turn it into a dash, or the dash eats the Swap and
// spends the whole meter. T.set replaces the whole input, so every step below names both keys it means to hold.
async function t49(browser) {
  const { page, errors } = await new99(browser);
  const TU = await tuningOf(page);
  const LP = longPressFrames(TU);
  const run = (gap) => page.evaluate(({ gap, LP }) => {
    const T = __t;
    T.start();
    T.fill(3);
    // Bobbin leading, in the air (a Flutter is possible), meter full. Land and jump again if the fill left him on the ground.
    if (BB.state().player.grounded) { T.press({ jump: true }); T.adv(6 * __K); }
    const pre = { leader: BB.state().player.leader, grounded: BB.state().player.grounded, banked: BB.state().purr.banked, full: BB.state().purr.full, dashing: BB.state().purr.dashing };
    const n0 = BB.events.length;
    // Special, held for `gap` more steps, then Swap pressed on top of it (Special still held).
    T.set({ special: true }); T.adv(1);
    const afterSpecial = { flutter: T.ev('flutter', n0).length, dashing: BB.state().purr.dashing, leader: BB.state().player.leader };
    T.set({ special: true }); T.adv(gap);
    T.set({ special: true, swap: true }); T.adv(1);
    const afterSwap = BB.state();
    const swapStep = { leader: afterSwap.player.leader, dashing: afterSwap.purr.dashing, banked: afterSwap.purr.banked, dashes: T.ev('purr-dash', n0).length, swaps: T.ev('sfx', n0).filter((e) => e.data.id === 'swap-brothers').length };
    // Let go of Swap at once (a long press is a different, documented route to the dash) and keep going well past the long-press time.
    T.set({ special: true }); T.adv(2);
    T.set(); T.adv(LP + 6);
    const later = BB.state();
    const end = { dashes: T.ev('purr-dash', n0).length, banked: later.purr.banked, dashing: later.purr.dashing, leader: later.player.leader, flutters: T.ev('flutter', n0).length };
    return { pre, afterSpecial, swapStep, end };
  }, { gap, LP });
  // The mirror image: Swap first, then Special while Swap is held, IS the chord at any gap (the Swap is taken back).
  const mirror = (gap) => page.evaluate((gap) => {
    const T = __t;
    T.start();
    T.fill(3);
    if (BB.state().player.grounded) { T.press({ jump: true }); T.adv(6 * __K); }
    const leader0 = BB.state().player.leader;
    const n0 = BB.events.length;
    T.set({ swap: true }); T.adv(1);
    const afterSwap = BB.state().player.leader;
    T.set({ swap: true }); T.adv(gap);
    T.set({ swap: true, special: true }); T.adv(1);
    const s = BB.state();
    const out = { leader0, afterSwap, leader: s.player.leader, dashing: s.purr.dashing, dashes: T.ev('purr-dash', n0).length, flutters: T.ev('flutter', n0).length, headbutts: T.ev('headbutt', n0).length };
    T.set();
    return out;
  }, gap);
  // Flutter, then Swap to Button, then a Headbutt: the three moves compose in the air with a full meter.
  const compose = await page.evaluate(() => {
    const T = __t;
    T.start();
    T.fill(3);
    if (BB.state().player.grounded) { T.press({ jump: true }); T.adv(6 * __K); }
    const n0 = BB.events.length;
    T.set({ special: true }); T.adv(1);
    T.set({ special: true }); T.adv(2);
    T.set({ special: true, swap: true }); T.adv(1);
    T.set(); T.adv(2);
    const mid = { leader: BB.state().player.leader, grounded: BB.state().player.grounded, dashing: BB.state().purr.dashing };
    T.press({ special: true });
    const s = BB.state();
    return { mid, action: s.player.action, phase: s.player.headbutt.phase, headbutts: T.ev('headbutt', n0).map((e) => e.data), dashes: T.ev('purr-dash', n0).length, flutters: T.ev('flutter', n0).length, banked: s.purr.banked };
  });
  const gaps = [1, 3];
  const rs = {};
  for (const g of gaps) rs[g] = await run(g);
  const ms = {};
  for (const g of gaps) ms[g] = await mirror(g);
  const items = [
    ...gaps.map((g) => {
      const r = rs[g];
      return { ok: r.pre.leader === 'bobbin' && r.pre.grounded === false && r.pre.full === true && r.pre.banked === TU.pu.steps && !r.pre.dashing && r.afterSpecial.flutter === 1 && r.afterSpecial.dashing === false, msg: `set-up, gap ${g}: Bobbin in the air with a full meter (${r.pre.banked} of ${TU.pu.steps}); the Special press is a Flutter (${r.afterSpecial.flutter}) and not a dash (${r.afterSpecial.dashing})` };
    }),
    ...gaps.map((g) => {
      const r = rs[g];
      return { ok: r.swapStep.leader === 'button' && r.swapStep.dashing === false && r.swapStep.dashes === 0 && r.swapStep.swaps === 1 && r.swapStep.banked === TU.pu.steps, msg: `Special held ${g} step(s), then Swap pressed on top: the leader changes to ${r.swapStep.leader}, ${r.swapStep.swaps} swap sound, ${r.swapStep.dashes} purr-dash, dashing ${r.swapStep.dashing}, banked stays ${r.swapStep.banked}` };
    }),
    ...gaps.map((g) => {
      const r = rs[g];
      return { ok: r.end.dashes === 0 && r.end.dashing === false && r.end.banked === TU.pu.steps && r.end.leader === 'button' && r.end.flutters === 1, msg: `gap ${g}: still no dash ${LP + 8} steps later (${r.end.dashes} purr-dash), meter still ${r.end.banked}, leader ${r.end.leader}, ${r.end.flutters} Flutter in all` };
    }),
    ...gaps.map((g) => {
      const m = ms[g];
      return { ok: m.leader0 === 'bobbin' && m.afterSwap === 'button' && m.dashes === 1 && m.dashing === true && m.leader === 'bobbin' && m.flutters === 0 && m.headbutts === 0, msg: `the mirror order, Swap then Special ${g} step(s) later while Swap is held, is the chord: ${m.dashes} purr-dash, the Swap taken back (leader ${m.leader}), ${m.flutters} Flutter, ${m.headbutts} Headbutt` };
    }),
    { ok: compose.mid.leader === 'button' && compose.mid.grounded === false && compose.mid.dashing === false && compose.flutters === 1 && compose.dashes === 0 && compose.headbutts.length === 1 && compose.headbutts[0].air === true && compose.banked === TU.pu.steps, msg: `Flutter, Swap to Button, then Special in the air with a full meter: ${compose.flutters} Flutter, ${compose.headbutts.length} air Headbutt (air ${compose.headbutts[0] && compose.headbutts[0].air}), ${compose.dashes} purr-dash, meter ${compose.banked} of ${TU.pu.steps}` },
    noErrors(errors),
  ];
  return checkAll(items);
}

// ===== Manual movement (SPEC "Movement"), tests 50 to 58 ================================================
// The brothers move only when the player does. Every number below is derived from BB.tuning (tuning/tuning.json) the way
// the engine derives it, so a retune moves the test with the engine and nothing here types a speed or a time.
// Frames are Math.max(1, Math.round(seconds * HZ)); the per-step rates are constants (RUN / frames), so the stop, start
// and turn-around distances are exact under the trapezoidal integrator.

const moveTuningRaw = (page) => page.evaluate(() => JSON.parse(JSON.stringify({
  run: BB.tuning.run, hush: BB.tuning.hush, camera: BB.tuning.camera, throw: BB.tuning.throw, body: BB.tuning.body,
  physics: BB.tuning.physics, input: BB.tuning.input, hb: BB.tuning.headbutt, pu: BB.tuning.purr })));
const moveTuningOf = async (page) => { const t = await moveTuningRaw(page); t.hb = stepsOf(t.hb); t.pu = stepsOf(t.pu); return t; };

function moveNums(TU) {
  const R = TU.run;
  const F = (s) => Math.max(1, Math.round(s * HZ));
  const accelF = F(R.groundAccelS), decelF = F(R.groundDecelS), turnF = F(R.turnS), airRelF = F(R.airReleaseDecelS);
  return { RUN: R.runKLs, WALK: R.walkKLs, THR: R.stickThreshold, THR_REL: R.stickReleaseThreshold, air: R.airControlRatio, accelF, decelF, turnF, airRelF,
    aRate: R.runKLs / accelF, dRate: R.runKLs / decelF, tRate: (2 * R.runKLs) / turnF, rRate: R.runKLs / airRelF };
}

// 50. No input stands still, and the facing is kept when the stick is let go.
async function t50(browser) {
  const { page, errors } = await new99(browser, { cfg: { stand: true, startX: 30 } });
  const r = await page.evaluate(() => {
    const T = __t;
    const P = () => BB.state().player;
    T.adv(2);
    const a = P();
    const ev0 = BB.events.length;
    const rows = [];
    for (let i = 0; i < 120; i++) { T.adv(1); const p = P(); rows.push({ x: p.x, vx: p.vx, gait: p.gait, stick: p.stick, facing: p.facing, grounded: p.grounded }); }
    const idle = {
      moved: Math.max(...rows.map((p) => Math.abs(p.x - a.x))), vx: Math.max(...rows.map((p) => Math.abs(p.vx))),
      gaits: [...new Set(rows.map((p) => p.gait))].join(), facings: [...new Set(rows.map((p) => p.facing))].join(),
      grounded: rows.every((p) => p.grounded), sticks: Math.max(...rows.map((p) => p.stick)),
      bad: BB.events.slice(ev0).filter((e) => e.type === 'hit' || e.type === 'restart').length,
    };
    T.set({ axisX: -0.3 }); T.adv(1);
    const flip = { facing: P().facing, dir: P().dir, gait: P().gait };
    T.adv(19); T.set(); T.adv(60 * __K);
    const kept = { facing: P().facing, dir: P().dir, vx: P().vx, gait: P().gait, x: P().x };
    T.adv(60 * __K);
    const kept2 = { x: P().x, facing: P().facing };
    T.set({ right: true }); T.adv(1);
    const back = { facing: P().facing, dir: P().dir };
    T.set(); T.adv(30 * __K);
    return { a, idle, flip, kept, kept2, back };
  });
  // The left edge: holding Left at the very start stops the brothers at the edge of the level (half the body width).
  const edge = await new99(browser, { cfg: { stand: true } });
  const e = await edge.page.evaluate(() => {
    const T = __t; const P = () => BB.state().player;
    T.adv(2);
    const x0 = P().x;
    T.set({ left: true }); T.adv(40 * __K);
    return { x0, x: P().x, vx: P().vx, bw: BB.state().player.width };
  });
  return checkAll([
    { ok: r.idle.moved === 0 && r.idle.vx === 0 && r.idle.gaits === 'idle' && r.idle.sticks === 0 && r.idle.grounded, msg: `no input for 2 s: moved ${r.idle.moved} KL, |vx| ${r.idle.vx}, gait ${r.idle.gaits}, stick ${r.idle.sticks}, grounded ${r.idle.grounded}` },
    { ok: r.idle.facings === 'right' && r.idle.bad === 0, msg: `facing ${r.idle.facings} at the start (the level runs left to right), ${r.idle.bad} hit/restart while standing` },
    { ok: r.flip.facing === 'left' && r.flip.dir === -1 && r.flip.gait === 'walk', msg: `the facing flips on the first input step: ${r.flip.facing}, dir ${r.flip.dir}, gait ${r.flip.gait}` },
    { ok: r.kept.facing === 'left' && r.kept.dir === -1 && r.kept.vx === 0 && r.kept.gait === 'idle' && r.kept2.facing === 'left' && r.kept2.x === r.kept.x, msg: `after letting go the facing stays ${r.kept.facing} (dir ${r.kept.dir}) for 2 s, vx ${r.kept.vx}, gait ${r.kept.gait}, no drift (x ${r.kept.x} -> ${r.kept2.x})` },
    { ok: r.back.facing === 'right' && r.back.dir === 1, msg: `Right flips it back on its first step: ${r.back.facing}` },
    { ok: near(e.x, e.bw / 2, 0.001) && e.vx === 0 && e.x0 >= e.bw / 2 - 0.001, msg: `left edge: holding Left for 40 steps from x ${e.x0} stops at x ${e.x} (half the body width ${e.bw / 2}), vx ${e.vx}` },
    noErrors(errors),
  ]);
}

// 51. The numbers: time to top speed, stop distance, turn-around, walk, and the air control, all from tuning.
async function t51(browser) {
  const { page, errors } = await new99(browser, { cfg: { stand: true, startX: 30 } });
  const TU = await moveTuningOf(page);
  const N = moveNums(TU);
  const r = await page.evaluate(() => {
    const T = __t;
    const P = () => BB.state().player;
    const out = {};
    T.adv(5 * __K);
    const x0 = P().x;
    T.set({ right: true });
    out.accel = []; for (let i = 0; i < 12; i++) { T.adv(1); out.accel.push([P().vx, P().x - x0]); }
    const xr = P().x;
    T.set();
    out.stop = []; for (let i = 0; i < 8; i++) { T.adv(1); out.stop.push([P().vx, P().x - xr]); }
    T.adv(10 * __K);
    T.set({ right: true }); T.adv(12 * __K);
    const xt = P().x;
    T.set({ left: true });
    out.turn = []; for (let i = 0; i < 16; i++) { T.adv(1); out.turn.push([P().vx, P().x - xt, P().facing]); }
    T.set(); T.adv(10 * __K);
    T.set({ axisX: 0.3 });
    out.walk = []; for (let i = 0; i < 6; i++) { T.adv(1); out.walk.push(P().vx); }
    T.set({ right: true }); T.adv(10 * __K);
    T.set({ axisX: 0.3 });
    out.down = []; for (let i = 0; i < 5; i++) { T.adv(1); out.down.push(P().vx); }
    // Air control: a standing jump, then Right held in the air.
    T.start({ startX: 30, stand: true }); T.adv(2);
    T.set({ jump: true }); T.adv(12 * __K); T.set(); T.adv(2);
    T.set({ right: true });
    out.air = []; for (let i = 0; i < 6; i++) { T.adv(1); out.air.push([P().vx, P().grounded]); }
    // Letting go in the air, and turning in the air, both from a running jump.
    T.start({ startX: 30, stand: true }); T.adv(2);
    T.set({ right: true }); T.adv(10 * __K);
    T.set({ right: true, jump: true }); T.adv(3 * __K); T.set({ right: true }); T.adv(1);
    out.preRel = [P().vx, P().grounded];
    T.set();
    out.rel = []; for (let i = 0; i < 6; i++) { T.adv(1); out.rel.push([P().vx, P().grounded]); }
    T.start({ startX: 30, stand: true }); T.adv(2);
    T.set({ right: true }); T.adv(10 * __K);
    T.set({ right: true, jump: true }); T.adv(3 * __K); T.set({ right: true }); T.adv(1);
    T.set({ left: true });
    out.airTurn = []; for (let i = 0; i < 4; i++) { T.adv(1); out.airTurn.push([P().vx, P().grounded]); }
    return out;
  });
  const tol = 0.002;   // DT is the module's 1 / HZ
  const seqOk = (got, want) => got.every((v, i) => Math.abs(v - want[i]) <= tol);
  const ks = (n) => Array.from({ length: n }, (_, i) => i + 1);
  // Accelerate: vx_k = min(RUN, k * aRate); the step that reaches RUN is accelF; the distance then is RUN * accelF * DT / 2.
  const wantAcc = ks(12).map((k) => Math.min(N.RUN, k * N.aRate));
  const topAt = r.accel.findIndex((v) => v[0] >= N.RUN - 0.001) + 1;
  const distAcc = r.accel[N.accelF - 1][1];
  const wantDistAcc = (N.RUN * N.accelF * DT) / 2;
  // Stop: vx_k = max(0, RUN - k * dRate); zero at decelF; stop distance RUN * decelF * DT / 2.
  const wantStop = ks(8).map((k) => Math.max(0, N.RUN - k * N.dRate));
  const stopAt = r.stop.findIndex((v) => v[0] === 0) + 1;
  const wantStopDist = (N.RUN * N.decelF * DT) / 2;
  // Turn: RUN to -RUN in turnF steps at tRate; the overrun is the furthest forward point of the reversal.
  const wantTurn = ks(16).map((k) => Math.max(-N.RUN, N.RUN - k * N.tRate));
  const turnAt = r.turn.findIndex((v) => v[0] <= -N.RUN + 0.001) + 1;
  let overrun = 0; for (let k = 0; k <= N.turnF; k++) overrun = Math.max(overrun, DT * (k * N.RUN - (N.tRate * k * k) / 2));
  const gotOver = Math.max(...r.turn.map((v) => v[1]));
  // Walk: vx_k = min(WALK, k * aRate). Run to walk: down at dRate.
  const wantWalk = ks(6).map((k) => Math.min(N.WALK, k * N.aRate));
  const wantDown = ks(5).map((k) => Math.max(N.WALK, N.RUN - k * N.dRate));
  // Air: speeding up and turning scale by airControlRatio; letting go bleeds at RUN / airReleaseDecelS.
  const wantAir = ks(6).map((k) => Math.min(N.RUN, k * N.aRate * N.air));
  const wantRel = ks(6).map((k) => Math.max(0, N.RUN - k * N.rRate));
  const wantAirTurn = ks(4).map((k) => Math.max(-N.RUN, N.RUN - k * N.tRate * N.air));
  return checkAll([
    { ok: seqOk(r.accel.map((v) => v[0]), wantAcc) && topAt === N.accelF, msg: `time to top speed: ${topAt} steps = groundAccelS ${TU.run.groundAccelS} s rounded to ${N.accelF} steps; vx ${r.accel.slice(0, N.accelF + 1).map((v) => v[0]).join(', ')}` },
    { ok: near(distAcc, wantDistAcc, 0.003), msg: `distance to top speed ${distAcc.toFixed(3)} KL (want RUN x ${N.accelF} steps / ${HZ} / 2 = ${wantDistAcc.toFixed(3)})` },
    { ok: seqOk(r.stop.map((v) => v[0]), wantStop) && stopAt === N.decelF && near(r.stop[7][1], wantStopDist, 0.003), msg: `stop: zero after ${stopAt} steps (groundDecelS ${TU.run.groundDecelS} s = ${N.decelF}), stop distance ${r.stop[7][1].toFixed(3)} KL (want ${wantStopDist.toFixed(3)})` },
    { ok: r.turn[0][2] === 'left' && seqOk(r.turn.map((v) => v[0]), wantTurn) && turnAt === N.turnF, msg: `turn-around: facing left on step 1, from ${N.RUN} to ${-N.RUN} in ${turnAt} steps (turnS ${TU.run.turnS} s = ${N.turnF}); vx ${r.turn.slice(0, N.turnF).map((v) => v[0]).join(', ')}` },
    { ok: near(gotOver, overrun, 0.003), msg: `the turn carries the brothers ${gotOver.toFixed(3)} KL past the press before they come back (want ${overrun.toFixed(3)})` },
    { ok: seqOk(r.walk, wantWalk) && r.walk[5] === N.WALK, msg: `walk: ${r.walk.join(', ')} (reaches walkKLs ${N.WALK} in ${Math.ceil(N.WALK / N.aRate)} steps)` },
    { ok: seqOk(r.down, wantDown), msg: `run to walk (stick eased from full to 0.3): ${r.down.join(', ')}, down at the ground slow-down rate to walkKLs ${N.WALK}` },
    { ok: seqOk(r.air.map((v) => v[0]), wantAir) && r.air.every((v) => v[1] === false), msg: `air control: speeding up from standing is ${N.air} of the ground rate per step: ${r.air.map((v) => v[0]).join(', ')} (airborne on every step)` },
    { ok: r.preRel[0] === N.RUN && r.preRel[1] === false && seqOk(r.rel.map((v) => v[0]), wantRel) && r.rel.every((v) => v[1] === false), msg: `letting go in the air bleeds RUN / airReleaseDecelS (${TU.run.airReleaseDecelS} s = ${N.airRelF} steps) per step: ${r.rel.map((v) => v[0]).join(', ')}` },
    { ok: seqOk(r.airTurn.map((v) => v[0]), wantAirTurn) && r.airTurn.every((v) => v[1] === false), msg: `turning in the air is ${N.air} of the ground turn rate: ${r.airTurn.map((v) => v[0]).join(', ')}` },
    noErrors(errors),
  ]);
}

// 52. The stick: dead zone, walk below the threshold, run from it, either way; Left/Right booleans are a full stick;
// the keyboard runs. Both edges (the dead zone and the walk-to-run step) are Schmitt triggers: a stick resting on an edge
// does not flip the target speed on noise (a sweep up and down changes gait once each way, at different figures; noise
// around either edge never changes the gait again and never moves speed by more than the accel rate in a step).
async function t52(browser) {
  const { page, errors } = await new99(browser, { cfg: { stand: true, startX: 40 } });
  const TU = await moveTuningOf(page);
  const N = moveNums(TU);
  const dz = TU.input.deadzone;
  const vals = [dz * 0.6, dz + 0.01, -(dz + 0.01), 0.3, -0.3, N.THR - 0.01, -(N.THR - 0.01), N.THR, -N.THR, 0.75, -0.75, 1, -1];
  const r = await page.evaluate((vals) => {
    const T = __t;
    const P = () => BB.state().player;
    const rows = [];
    for (const a of vals) {
      T.set(); T.adv(15 * __K);
      T.set({ axisX: a }); T.adv(20 * __K);
      const p = P();
      rows.push({ a, vx: p.vx, gait: p.gait, facing: p.facing, stick: p.stick });
    }
    // Digital Left and Right are a full stick.
    const dig = {};
    T.set({ right: true }); T.adv(20 * __K); dig.right = { vx: P().vx, gait: P().gait, ax: BB.state().input.axisX };
    T.set({ left: true }); T.adv(20 * __K); dig.left = { vx: P().vx, gait: P().gait, ax: BB.state().input.axisX, facing: P().facing };
    T.set({ left: true, right: true }); T.adv(20 * __K); dig.both = { vx: P().vx, gait: P().gait, ax: BB.state().input.axisX };
    T.set({ right: true, axisX: 0.3 }); T.adv(20 * __K); dig.mix = { vx: P().vx, gait: P().gait };
    T.set(); T.adv(20 * __K);
    return { rows, dig };
  }, vals);
  // Hysteresis. Every run starts again at rest on the springboard runway and holds its figures for a fixed number of steps.
  const REL = TU.input.deadzoneRelease, THR_REL = N.THR_REL;
  const hy = await page.evaluate(({ dz, rel, thr, thrRel, walk }) => {
    const T = __t;
    const P = () => BB.state().player;
    const rnd = (seed) => { let q = seed >>> 0; return () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296); };
    const r2 = (v) => Math.round(v * 100) / 100;
    // One run: feed fn(i) as axisX for n steps from rest at x 30, return the per-step rows.
    const go = (fn, n) => {
      T.start({ stand: true, startX: 30 });
      T.set(); T.adv(10 * __K);
      const rows = [];
      let prev = P().vx;
      for (let i = 0; i < n; i++) {
        const a = fn(i);
        T.set({ axisX: a }); T.adv(1);
        const p = P();
        rows.push({ a, vx: p.vx, gait: p.gait, d: Math.abs(p.vx - prev) });
        prev = p.vx;
      }
      T.set();
      return rows;
    };
    const out = {};
    // Sweep up and down in 0.01 steps, three steps each (so a figure is held long enough to be read).
    const lo = 0.30, hi = 0.60, k = Math.round((hi - lo) / 0.01);
    const sweep = go((i) => { const j = Math.floor(i / 3); return r2(j <= k ? lo + j * 0.01 : hi - (j - k) * 0.01); }, 3 * (2 * k + 1));
    out.trans = [];
    sweep.forEach((r, i) => { if (i > 0 && r.gait !== sweep[i - 1].gait) out.trans.push({ t: sweep[i - 1].gait + '>' + r.gait, a: r.a, up: r.a >= sweep[i - 1].a }); });
    out.sweepLast = sweep[sweep.length - 1];
    // Noise around the run step: 0.5 plus or minus 0.04, seeded.
    const q1 = rnd(5);
    const nz = go(() => thr + (q1() * 2 - 1) * 0.04, 150);
    const first = nz.findIndex((r) => r.gait === 'run');
    out.nz = { first, after: first < 0 ? [] : nz.slice(first), worst: Math.max(...nz.map((r) => r.d)), gaits: new Set(nz.slice(Math.max(0, first)).map((r) => r.gait)).size };
    // 0.49 / 0.50 alternating, the other chatter the old threshold had.
    const alt = go((i) => (i % 2 ? thr - 0.01 : thr), 120);
    out.alt = { run: alt.slice(20).every((r) => r.gait === 'run' && r.vx === 5), worst: Math.max(...alt.map((r) => r.d)) };
    // Noise around the dead zone: just over and just under it. Starts moving, never stops again.
    const dzn = go((i) => (i % 2 ? dz - 0.01 : dz + 0.01), 120);
    out.dzn = { gaits: Array.from(new Set(dzn.slice(5).map((r) => r.gait))), minVx: Math.min(...dzn.slice(30).map((r) => Math.abs(r.vx))), worst: Math.max(...dzn.map((r) => r.d)) };
    // Never over the dead zone (0.09 and exactly the dead zone value): never starts.
    const still = go((i) => (i % 2 ? rel - 0.01 : dz), 60);
    out.still = { gaits: Array.from(new Set(still.map((r) => r.gait))), maxVx: Math.max(...still.map((r) => Math.abs(r.vx))) };
    // Eased from a walk down into the band between the release and the dead zone: keeps walking; below the release: stops.
    const band = go((i) => (i < 30 ? 0.3 : (i < 60 ? (rel + dz) / 2 : rel - 0.02)), 90);
    out.band = { walk: band.slice(20, 30).every((r) => r.gait === 'walk'), inBand: band.slice(40, 60).every((r) => r.gait === 'walk' && Math.abs(r.vx - walk) <= 0.001), stopped: band.slice(80).every((r) => r.gait === 'idle' && r.vx === 0) };
    // Stopped, then 0.12 from rest does not start (it is over the release but not over the dead zone).
    const from0 = go(() => (rel + dz) / 2, 40);
    out.from0 = from0.every((r) => r.gait === 'idle' && r.vx === 0);
    // The sticky state is per player and starts clean. A run held at the middle of the band between the release and the entry
    // figure (0.45) stays a run. After a checkpoint restart (two hits on the wide hazard at x 170 to 182) and after a new start, the
    // same 0.45 from rest is a walk: the walk/run state is not carried over.
    const mid = (thr + thrRel) / 2;
    const reachRun = () => { T.set({ axisX: thr + 0.05 }); T.adv(40 * __K); T.set({ axisX: mid }); T.adv(5 * __K); return P().gait; };
    T.start({ stand: true, startX: 150 });
    T.set(); T.adv(10 * __K);
    const stays = reachRun();
    const vxBefore = P().vx;
    const n0 = BB.events.length;
    for (let i = 0; i < 600 && !T.ev('restart', n0).length; i++) T.adv(1);
    const restarts = T.ev('restart', n0).length;
    T.adv(1);                                   // the held 0.45 from the checkpoint: the first step of a fresh player
    const afterRestart = { gait: P().gait, vx: P().vx, x: P().x };
    const stays2 = reachRun();
    T.start({ stand: true, startX: 30 });       // a new start with the stick still held
    T.set({ axisX: mid }); T.adv(1);
    const afterStart = { gait: P().gait, vx: P().vx };
    T.set();
    out.rs = { mid, stays, vxBefore, restarts, afterRestart, stays2, afterStart };
    return out;
  }, { dz, rel: REL, thr: N.THR, thrRel: THR_REL, walk: N.WALK });
  // The keyboard: ArrowRight and ArrowLeft run.
  await page.evaluate(() => { __t.set(); __t.adv(15); });
  await page.keyboard.down('ArrowRight');
  await page.evaluate(() => __t.adv(20));
  const kr = await page.evaluate(() => ({ vx: BB.state().player.vx, gait: BB.state().player.gait }));
  await page.keyboard.up('ArrowRight');
  await page.evaluate(() => { __t.adv(15); });
  await page.keyboard.down('ArrowLeft');
  await page.evaluate(() => __t.adv(20));
  const kl = await page.evaluate(() => ({ vx: BB.state().player.vx, gait: BB.state().player.gait, facing: BB.state().player.facing }));
  await page.keyboard.up('ArrowLeft');
  const items = [];
  for (const row of r.rows) {
    const mag = Math.abs(row.a);
    const want = mag <= dz ? { vx: 0, gait: 'idle' } : (mag < N.THR ? { vx: Math.sign(row.a) * N.WALK, gait: 'walk' } : { vx: Math.sign(row.a) * N.RUN, gait: 'run' });
    items.push({ ok: near(row.vx, want.vx, 0.01) && row.gait === want.gait && (want.gait === 'idle' || row.facing === (row.a < 0 ? 'left' : 'right')), msg: `stick ${row.a.toFixed(2)}: vx ${row.vx.toFixed(2)} ${row.gait}${want.gait === 'idle' ? '' : ' ' + row.facing} (want ${want.vx} ${want.gait})` });
  }
  items.push({ ok: r.dig.right.vx === N.RUN && r.dig.right.gait === 'run' && r.dig.right.ax === 1 && r.dig.left.vx === -N.RUN && r.dig.left.ax === -1 && r.dig.left.facing === 'left', msg: `Right is axisX ${r.dig.right.ax}, runs ${r.dig.right.vx}; Left is axisX ${r.dig.left.ax}, runs ${r.dig.left.vx} facing ${r.dig.left.facing}` });
  items.push({ ok: r.dig.both.vx === 0 && r.dig.both.gait === 'idle' && r.dig.both.ax === 0, msg: `Left and Right together cancel: axisX ${r.dig.both.ax}, vx ${r.dig.both.vx}, ${r.dig.both.gait}` });
  items.push({ ok: r.dig.mix.vx === N.RUN && r.dig.mix.gait === 'run', msg: `Right together with a 0.3 stick value is still a full push (the largest push wins): vx ${r.dig.mix.vx}, ${r.dig.mix.gait}` });
  items.push({ ok: kr.vx === N.RUN && kr.gait === 'run' && kl.vx === -N.RUN && kl.gait === 'run' && kl.facing === 'left', msg: `keyboard ArrowRight runs ${kr.vx}, ArrowLeft runs ${kl.vx} facing ${kl.facing}` });
  // Hysteresis items.
  const up = hy.trans.filter((t) => t.up), down = hy.trans.filter((t) => !t.up);
  const eq2 = (a, b) => Math.abs(a - b) < 0.0051;
  items.push({ ok: THR_REL < N.THR && hy.trans.length === 2 && up.length === 1 && up[0].t === 'walk>run' && eq2(up[0].a, N.THR) && down.length === 1 && down[0].t === 'run>walk' && eq2(down[0].a, Math.round((THR_REL - 0.01) * 100) / 100), msg: `sweep 0.30 to 0.60 and back: ${hy.trans.map((t) => `${t.t} at ${t.a}`).join(', ')} (want walk>run at ${N.THR} going up and run>walk at ${(THR_REL - 0.01).toFixed(2)}, the first figure under stickReleaseThreshold ${THR_REL}, coming down: one change each way, at different figures, and the release figure is under the entry figure so there is a real band); it ends ${hy.sweepLast.gait}` });
  items.push({ ok: hy.nz.first >= 0 && hy.nz.gaits === 1 && hy.nz.after.every((r) => r.gait === 'run') && hy.nz.after.every((r, i, arr) => i === 0 || r.vx >= arr[i - 1].vx) && hy.nz.worst <= N.aRate + 1e-6, msg: `${N.THR} plus or minus 0.04 of seeded noise for 150 steps: runs from step ${hy.nz.first} and never leaves run (${hy.nz.gaits} gait after), speed never falls; the biggest change in speed in a step is ${hy.nz.worst.toFixed(3)} KL/s (want at most the accel rate ${N.aRate.toFixed(3)}; the old hard edge swung it by the decel rate ${N.dRate.toFixed(3)})` });
  items.push({ ok: hy.alt.run && hy.alt.worst <= N.aRate + 1e-6, msg: `${(N.THR - 0.01).toFixed(2)} and ${N.THR} alternating: once running it stays at ${N.RUN} (worst step ${hy.alt.worst.toFixed(3)} KL/s)` });
  items.push({ ok: hy.dzn.gaits.length === 1 && hy.dzn.gaits[0] === 'walk' && hy.dzn.minVx === N.WALK && hy.dzn.worst <= N.aRate + 1e-6, msg: `${(dz - 0.01).toFixed(2)} and ${(dz + 0.01).toFixed(2)} alternating across the dead zone ${dz}: walks without ever stopping (gaits ${hy.dzn.gaits.join(',')}, slowest ${hy.dzn.minVx} after settling, worst step ${hy.dzn.worst.toFixed(3)})` });
  items.push({ ok: hy.still.gaits.length === 1 && hy.still.gaits[0] === 'idle' && hy.still.maxVx === 0, msg: `a stick that never goes over the dead zone (${(REL - 0.01).toFixed(2)} and ${dz}) never starts: gaits ${hy.still.gaits.join(',')}, top speed ${hy.still.maxVx}` });
  items.push({ ok: REL < dz && hy.band.walk && hy.band.inBand && hy.band.stopped && hy.from0, msg: `release band: a walking stick eased to ${((REL + dz) / 2).toFixed(3)} (between deadzoneRelease ${REL} and deadzone ${dz}) keeps walking (${hy.band.inBand}); under ${REL} it stops (${hy.band.stopped}); the same figure from rest does not start (${hy.from0}); the band is real: ${REL} < ${dz}` });
  items.push({ ok: hy.rs.stays === 'run' && hy.rs.vxBefore === N.RUN && hy.rs.restarts === 1 && hy.rs.afterRestart.gait === 'walk' && hy.rs.afterRestart.vx > 0 && hy.rs.afterRestart.vx < N.RUN && hy.rs.stays2 === 'run' && hy.rs.afterStart.gait === 'walk' && hy.rs.afterStart.vx < N.RUN, msg: `reset: a run held at ${hy.rs.mid.toFixed(2)} (between stickReleaseThreshold ${THR_REL} and stickThreshold ${N.THR}) stays ${hy.rs.stays} at ${hy.rs.vxBefore}; after a checkpoint restart (${hy.rs.restarts} restart event) the same stick is a ${hy.rs.afterRestart.gait} at vx ${hy.rs.afterRestart.vx.toFixed(2)}, and after a new start ${hy.rs.afterStart.gait} at vx ${hy.rs.afterStart.vx.toFixed(2)} (want walk both times, so the run state is not carried over)` });
  items.push(noErrors(errors));
  return checkAll(items);
}

// 53. Facing decides the Headbutt and the throw: Left lunges left, a light object is shoved the way the head goes (left
// as well as right), a throw goes the way the brothers face, the facing flips on the input frame, and a thrown box is not
// scooped again for rescoopLockS.
async function t53(browser) {
  const { page, errors } = await new99(browser, { cfg: { stand: true, startX: 30 } });
  const TU = await moveTuningOf(page);
  const r = await page.evaluate(() => {
    const T = __t;
    const P = () => BB.state().player;
    const row = () => ({ x: P().x, vx: P().vx, phase: P().headbutt.phase, facing: P().facing });
    T.adv(2);
    T.set({ left: true }); T.adv(4 * __K); T.set(); T.adv(30 * __K);
    const x0 = P().x;
    const facingBefore = P().facing;
    T.set({ special: true }); T.adv(1);
    const rows = [row()];
    T.set({ right: true });                          // Right held through the whole Headbutt: it must not turn the brothers round
    for (let i = 0; i < 40; i++) { T.adv(1); rows.push(row()); }
    return { x0, facingBefore, rows };
  });
  const lunge = r.rows.filter((s) => s.phase === 'lunge');
  const wantDist = (TU.hb.speedKLs * TU.hb.activeFrames) / HZ;
  const lastLunge = lunge[lunge.length - 1];
  const during = r.rows.filter((s) => s.phase !== 'none');
  const after = r.rows[r.rows.length - 1];
  // A left Headbutt shoves the dish at x 100 (x 100 to 102.4) to the LEFT, away from the brothers, by the same tuned
  // distance a right one shoves it right (test 36). They come from the right of it and the lunge holds them at its back edge.
  const sh = await new99(browser, { cfg: { stand: true, startX: 108 } });
  const sl = await sh.page.evaluate(() => {
    const T = __t;
    const w = BB.state().player.width;
    const dish = (s) => { const a = s.ahead.find((q) => q.kind === 'ledge' && Math.abs(q.x - 100) < 4); return a ? { x: a.x, w: a.width } : null; };
    T.adv(2);
    T.set({ left: true });
    for (let i = 0; i < 600 && BB.state().player.x > 102.4 + w / 2 + 0.8; i++) T.adv(1);
    T.set(); T.adv(20 * __K);
    const before = dish(BB.state());
    const facing = BB.state().player.facing;
    const n0 = BB.events.length;
    T.press({ special: true });
    let last = before, minGap = Infinity;
    for (let i = 0; i < 45; i++) {
      T.adv(1);
      const s = BB.state(), d = dish(s);
      if (d) { last = d; minGap = Math.min(minGap, s.player.x - w / 2 - (d.x + d.w)); }
    }
    return { before, last, facing, minGap, x: BB.state().player.x, w, shoves: T.ev('shove', n0).map((e) => e.data), bonks: T.ev('headbutt-bonk', n0).length, smashes: T.ev('smash', n0).length };
  });
  const shoveWant = (TU.hb.shoveKLs / HZ) * (TU.hb.shoveFrames + 1) / 2;
  // Throws on Level 1 (matchbox mb3 at x 240; Level 1 has no Headbutt, so a plain Level 1 start is the throw rig).
  const g1 = await newGame(browser, { opts: { startX: 236 } });
  const th = await g1.page.evaluate(({ NONE }) => {
    const set = (o) => BB.setInput(Object.assign({}, NONE, o || {}));
    const P = () => BB.state().player;
    const fresh = () => { BB.start(1, { testMode: true, startX: 236 }); set(); BB.advance(2); set({ right: true }); for (let i = 0; i < 120 && !BB.state().held; i++) BB.advance(1); set(); BB.advance(15); return BB.state().held; };
    const out = {};
    // facing right (the default)
    out.heldR = fresh();
    let n0 = BB.events.length; set({ throwBtn: true }); BB.advance(1); set();
    out.right = { ev: BB.events.slice(n0).filter((e) => e.type === 'throw').map((e) => e.data.vx), facing: P().facing, thrown: BB.state().thrown.map((t) => t.vx) };
    // facing left after a tap, the stick let go
    out.heldL = fresh();
    set({ left: true }); BB.advance(4); set(); BB.advance(10);
    out.leftFacing = P().facing;
    n0 = BB.events.length; set({ throwBtn: true }); BB.advance(1); set();
    out.left = { ev: BB.events.slice(n0).filter((e) => e.type === 'throw').map((e) => e.data.vx), thrown: BB.state().thrown.map((t) => t.vx) };
    // Left and Throw on the same step: the facing flips on the input frame, so the throw goes left
    out.heldS = fresh();
    n0 = BB.events.length; set({ left: true, throwBtn: true }); BB.advance(1); set();
    out.same = { ev: BB.events.slice(n0).filter((e) => e.type === 'throw').map((e) => e.data.vx), facing: P().facing };
    // Rescoop lock: a throw straight down in the air lands under the brothers; it is not scooped again until rescoopLockS has run out
    fresh();
    set({ jump: true }); BB.advance(12 * __K); set(); BB.advance(18 * __K);
    const air = !P().grounded;
    n0 = BB.events.length; set({ throwBtn: true, throwDir: 2 }); BB.advance(1); set();
    const downEv = BB.events.slice(n0).filter((e) => e.type === 'throw').map((e) => e.data.vx);
    let landedAt = -1, heldAt = -1;
    for (let i = 1; i <= 90 * __K; i++) {
      BB.advance(1);
      const s = BB.state();
      if (landedAt < 0 && s.thrown.length === 0 && !s.held) landedAt = i;
      if (s.held) { heldAt = i; break; }
    }
    out.down = { air, downEv, landedAt, heldAt };
    return out;
  }, { NONE });
  const V = TU.throw.forwardKLs;
  const lockF = Math.round(TU.throw.rescoopLockS * HZ);
  return checkAll([
    { ok: r.facingBefore === 'left' && lunge.length === TU.hb.activeFrames && lunge.every((s) => near(s.vx, -TU.hb.speedKLs, 0.01)), msg: `facing ${r.facingBefore}: Special lunges left, ${lunge.length} lunge steps at vx -${TU.hb.speedKLs} (want activeFrames ${TU.hb.activeFrames})` },
    { ok: near(lastLunge.x - r.x0, -wantDist, 0.005), msg: `left lunge distance ${(lastLunge.x - r.x0).toFixed(4)} KL (want -speedKLs ${TU.hb.speedKLs} x ${TU.hb.activeFrames} / ${HZ} = -${wantDist.toFixed(4)})` },
    { ok: during.every((s) => s.facing === 'left') && after.facing === 'right', msg: `Right held through the lunge and recover does not turn him round (facing left on all ${during.length} steps of the move); the facing follows the stick once it is over (${after.facing})` },
    { ok: sl.facing === 'left' && sl.shoves.length === 1 && sl.shoves[0].id === 'dish1' && sl.bonks === 0 && sl.smashes === 0 && sl.before && sl.last && near(sl.last.x - sl.before.x, -shoveWant, 0.01), msg: `facing ${sl.facing}: the left Headbutt shoves the dish ${sl.before && sl.last ? (sl.last.x - sl.before.x).toFixed(3) : 'n/a'} KL (want -${shoveWant.toFixed(3)}: shoveKLs ${TU.hb.shoveKLs} slowing to 0 over ${TU.hb.shoveFrames} steps, away from the brothers); ${sl.shoves.length} shove, ${sl.bonks} bonk, ${sl.smashes} smash` },
    { ok: sl.minGap >= -0.001 && sl.minGap <= 0.05, msg: `the head caught the dish up (closest gap ${sl.minGap.toFixed(3)} KL, want within 0.05 of touching) and was held at its right edge, never past it (never below -0.001); the dish keeps sliding after the lunge, so they end ${(sl.x - sl.w / 2 - (sl.last.x + sl.last.w)).toFixed(3)} KL apart` },
    { ok: th.heldR && th.heldR.id === 'mb3' && th.right.ev.length === 1 && th.right.ev[0] === V && th.right.facing === 'right', msg: `facing right: the throw goes right, vx ${th.right.ev[0]} (forwardKLs ${V}); the box in flight: ${th.right.thrown.join(',')}` },
    { ok: th.leftFacing === 'left' && th.left.ev.length === 1 && th.left.ev[0] === -V, msg: `facing left (stick let go): the throw goes left, vx ${th.left.ev[0]} (want ${-V}); the box in flight: ${th.left.thrown.join(',')}` },
    { ok: th.same.ev.length === 1 && th.same.ev[0] === -V && th.same.facing === 'left', msg: `Left and Throw on one step: the facing flips on the input frame and the throw goes left (vx ${th.same.ev[0]})` },
    { ok: th.down.air && th.down.downEv.length === 1 && th.down.downEv[0] === 0 && th.down.landedAt > 0 && th.down.landedAt < lockF - 5 * K && Math.abs(th.down.heldAt - lockF) <= 1, msg: `throw down in the air: the box lies under the brothers from step ${th.down.landedAt} but is not scooped until step ${th.down.heldAt} (rescoopLockS ${TU.throw.rescoopLockS} s = ${lockF} steps)` },
    noErrors([...errors, ...g1.errors, ...sh.errors]),
  ]);
}

// A one-off copy of level 99 for the Hush tests: a flat floor, a night-light at x 160, 300 KL long, and NO hush key, so the
// marked chase starts at length - hush.chaseLastKL = 125. It replaces BB_LEVELS[99] in that page only (before the engine boots).
function chaseRegister() {
  window.BB_LEVELS[99] = {
    id: 99, lengthKL: 300, music: { main: 'act-i-kitchen-foxtrot' },
    entities: [{ k: 'floor', x0: -5, x1: 360, y0: -20, y1: 0 }, { k: 'nl', x: 160, idx: 0, x0: 159.5, x1: 160.5, y0: 0, y1: 1.3 }],
  };
}
const CHASE_INIT = `document.addEventListener('DOMContentLoaded', function () { (${chaseRegister.toString()})(); });`;
async function newChase(browser, startX, extra) {
  const g = await newGame(browser, { start: false, init: T99_INIT + CHASE_INIT });
  await g.page.evaluate((cfg) => { __t.start(cfg); }, Object.assign({ stand: true, startX }, extra || {}));
  return g;
}

// 54. The camera leads in the facing direction: 18 of the 30 KL ahead, mirrored after the new facing has been held
// turnHoldS and panned over turnPanS; standing still keeps the lead; a chase uses the 50/50 frame whichever way he faces.
async function t54(browser) {
  const { page, errors } = await new99(browser, { cfg: { stand: true, startX: 60 } });
  const TU = await moveTuningOf(page);
  const C = TU.camera;
  let W = 0;   // the view's width in KL: it follows the screen's aspect now (the view is height-locked), read from the engine below
  const holdF = Math.round(C.turnHoldS * HZ), panF = Math.round(C.turnPanS * HZ);
  const leadR = 1 - C.leadAheadFrac, leadL = C.leadAheadFrac;
  const r = await page.evaluate(() => {
    const T = __t;
    const P = () => BB.state().player, Cm = () => BB.state().camera;
    const out = {};
    T.adv(2);
    out.start = Object.assign({}, Cm(), { off: P().x - Cm().x });
    T.set({ right: true }); T.adv(60 * __K);
    out.runR = Object.assign({}, Cm(), { off: P().x - Cm().x });
    // A quick tap the other way (under turnHoldS) and back: the frame does not move.
    const tap = [];
    T.set({ left: true }); for (let i = 0; i < 6; i++) { T.adv(1); tap.push([Cm().lead, Cm().facing]); }
    T.set({ right: true }); for (let i = 0; i < 40 * __K; i++) { T.adv(1); tap.push([Cm().lead, Cm().facing]); }
    out.tap = tap;
    // Held left: the frame mirrors after the hold, then pans.
    T.set({ left: true });
    const held = []; for (let i = 0; i < 100 * __K; i++) { T.adv(1); held.push([Cm().lead, Cm().facing, P().facing]); }
    out.held = held;
    out.heldEnd = Object.assign({}, Cm(), { off: P().x - Cm().x });
    T.set(); T.adv(90 * __K);
    out.stand = Object.assign({}, Cm(), { off: P().x - Cm().x });
    return out;
  });
  W = r.start.viewW;
  const firstLeft = r.held.findIndex((h) => h[1] === 'left') + 1;
  const panStart = r.held[firstLeft - 1][0];
  const atPan = r.held[firstLeft + panF - 1][0];
  const tapMax = Math.max(...r.tap.map((t) => Math.abs(t[0] - leadR)));
  const items = [
    { ok: r.start.facing === 'right' && near(r.start.lead, leadR, 0.001) && near(r.start.aheadKL, C.leadAheadFrac * W, 0.01), msg: `facing right at the start: lead ${r.start.lead} from the left edge, ${r.start.aheadKL} KL of the ${W} KL view ahead (want ${leadR}, ${(C.leadAheadFrac * W).toFixed(1)})` },
    { ok: near(r.start.off, leadR * W, 0.01) && near(r.runR.off, leadR * W, 0.01) && r.runR.facing === 'right', msg: `the player sits ${r.runR.off.toFixed(2)} KL from the left edge of the frame while running right (want ${(leadR * W).toFixed(2)})` },
    { ok: tapMax < 0.001 && r.tap.every((t) => t[1] === 'right'), msg: `a quick tap left (6 steps, under turnHoldS ${C.turnHoldS} s) and back does not move the frame: lead moved at most ${tapMax.toFixed(4)}` },
    { ok: firstLeft === holdF || firstLeft === holdF + 1, msg: `the frame mirrors on step ${firstLeft} of a held Left (turnHoldS ${C.turnHoldS} s = ${holdF} steps)` },
    { ok: Math.abs(atPan - leadL) <= 0.05 * (leadL - leadR) + 0.003 && atPan > panStart, msg: `${panF} steps (turnPanS ${C.turnPanS} s) after the mirror the lead is ${atPan.toFixed(3)} of its way to ${leadL} (95 percent or more)` },
    { ok: near(r.heldEnd.lead, leadL, 0.005) && r.heldEnd.facing === 'left' && near(r.heldEnd.aheadKL, C.leadAheadFrac * W, 0.1) && near(r.heldEnd.off, leadL * W, 0.1), msg: `facing left: lead ${r.heldEnd.lead}, ${r.heldEnd.aheadKL} KL ahead, the player ${r.heldEnd.off.toFixed(2)} KL from the left edge (want ${leadL}, ${(C.leadAheadFrac * W).toFixed(1)}, ${(leadL * W).toFixed(1)})` },
    { ok: near(r.stand.lead, r.heldEnd.lead, 0.001) && r.stand.facing === 'left', msg: `standing still keeps the lead: ${r.stand.lead} after 1.5 s (no recentring)` },
  ];
  // Scale (design v3 size): the view is height-locked, so at every phone and tablet size the pair stands 23 percent of the screen
  // height (Button alone 18) and the floor line sits in the bottom 12 to 18 percent. Both are read from the engine.
  const bandLo = TU.camera.groundFromBottomFrac, vH = TU.physics.viewHeightKL;
  for (const vp of [{ width: 1280, height: 600 }, { width: 844, height: 390 }]) {
    const sg = await new99(browser, { cfg: { stand: true, startX: 60 }, viewport: vp });
    const cm = await sg.page.evaluate(() => { __t.adv(90 * window.__K); return BB.state().camera; });
    const px = await sg.page.evaluate(() => { const c = document.querySelector('canvas'); return { h: c.clientHeight, w: c.clientWidth }; });
    const pairPx = cm.pairHeightFrac * px.h;
    items.push({ ok: near(cm.viewH, vH, 0.001) && cm.pairHeightFrac >= 0.18 && cm.pairHeightFrac <= 0.23 + 0.005 && cm.floorFrac >= 0.12 && cm.floorFrac <= 0.18 && near(cm.viewW * px.h / vH, px.w, 1), msg: `${vp.width}x${vp.height}: the view is ${cm.viewH} KL tall x ${cm.viewW} KL wide; the pair is ${(cm.pairHeightFrac * 100).toFixed(1)} percent of the height (${pairPx.toFixed(0)} of ${px.h} px; want 18 to 23), the floor line is ${(cm.floorFrac * 100).toFixed(1)} percent from the bottom (want 12 to 18)` });
    items.push(noErrors(sg.errors));
  }
  // The chase frame: 50/50, the same whichever way he faces, eased over leadEaseS.
  const ch = await newChase(browser, 120);
  const c = await ch.page.evaluate(() => {
    const T = __t;
    const P = () => BB.state().player, Cm = () => BB.state().camera;
    const out = {};
    T.adv(2);
    out.before = { lead: Cm().lead, active: BB.state().hush.active };
    T.set({ right: true }); T.adv(150 * __K);
    out.right = { lead: Cm().lead, aheadKL: Cm().aheadKL, active: BB.state().hush.active, facing: Cm().facing };
    T.set({ left: true });
    const l = []; for (let i = 0; i < 40 * __K; i++) { T.adv(1); l.push([Cm().lead, Cm().facing, BB.state().hush.gap]); }
    out.left = l;
    return out;
  });
  const leftSpread = Math.max(...c.left.map((v) => Math.abs(v[0] - C.chaseLead)));
  items.push({ ok: c.before.active === false && near(c.before.lead, leadR, 0.001) && c.right.active === true && near(c.right.lead, C.chaseLead, 0.003) && near(c.right.aheadKL, C.chaseLead * W, 0.1), msg: `chase from x 125: lead ${c.right.lead} (want chaseLead ${C.chaseLead}), ${c.right.aheadKL} KL ahead, was ${c.before.lead} before it` });
  items.push({ ok: leftSpread < 0.005, msg: `in the chase, turning to face left does not pan the frame: lead stays within ${leftSpread.toFixed(4)} of ${C.chaseLead} (camera facing ${c.left[c.left.length - 1][1]})` });
  items.push(noErrors([...errors, ...ch.errors]));
  return checkAll(items);
}

// 55. The Hush is a slow wall: it creeps at hush.creepKLs from startBehindKL, never trails by more than maxBehindKL, is
// pushed back by a night-light and the Purr Dash, runs at chaseKLs only in the marked chase, and Pause Hush freezes it.
async function t55(browser) {
  const ch = await newChase(browser, 20);
  const TU = await moveTuningOf(ch.page);
  const H = TU.hush, N = moveNums(TU), BW = TU.body.widthKL;
  const r = await ch.page.evaluate(() => {
    const T = __t;
    const P = () => BB.state().player, Hu = () => BB.state().hush;
    const out = {};
    // Standing: the gap closes at creepKLs until contact.
    T.adv(2);
    out.g0 = Hu().gap;
    T.adv(118); out.g2 = Hu().gap;   // 118 real steps
    const n0 = BB.events.length;
    let hitT = -1;
    for (let i = 0; i < 1200 * __K && hitT < 0; i++) { T.adv(1); const h = BB.events.slice(n0).find((e) => e.type === 'hit'); if (h) hitT = h.t; }
    out.hitT = hitT; out.activeBefore = Hu().active;
    // Moving away on the leash: running and walking keep the gap at maxBehindKL, never more.
    for (const mode of ['run', 'walk']) {
      T.start({ startX: 20, stand: true }); T.adv(2);
      T.set(mode === 'run' ? { right: true } : { axisX: 0.3 });
      let max = 0; for (let i = 0; i < 480 * __K; i++) { T.adv(1); max = Math.max(max, Hu().gap); }
      out[mode] = { max, end: Hu().gap, x: P().x };
      T.set(); T.adv(180 * __K);
      out[mode].after3s = Hu().gap;
    }
    return out;
  });
  const wantHit = (H.startBehindKL - BW / 2) / H.creepKLs;
  const items = [
    { ok: near(r.g0, H.startBehindKL - H.creepKLs * 2 / HZ, 0.01), msg: `start gap ${r.g0} KL (startBehindKL ${H.startBehindKL}, less two steps of creep)` },
    { ok: near(r.g0 - r.g2, H.creepKLs * 118 / HZ, 0.01), msg: `standing still the gap closes ${(r.g0 - r.g2).toFixed(3)} KL in 118 steps (creepKLs ${H.creepKLs}: ${(H.creepKLs * 118 / HZ).toFixed(3)})` },
    { ok: r.hitT > 0 && near(r.hitT, wantHit, 0.06) && r.activeBefore === false, msg: `standing still the Hush reaches the brothers at t ${r.hitT} s (want (${H.startBehindKL} - ${BW / 2}) / ${H.creepKLs} = ${wantHit.toFixed(2)} s), with no chase active` },
  ];
  for (const mode of ['run', 'walk']) {
    items.push({ ok: r[mode].max <= H.maxBehindKL + 0.001 && near(r[mode].end, H.maxBehindKL, 0.01) && near(r[mode].after3s, H.maxBehindKL - H.creepKLs * 3, 0.15), msg: `${mode} for 8 s (${(mode === 'run' ? N.RUN : N.WALK)} KL/s, past creepKLs ${H.creepKLs}): the gap never goes over maxBehindKL ${H.maxBehindKL} (max ${r[mode].max.toFixed(3)}, end ${r[mode].end.toFixed(3)}); 3 s of standing then gives ${r[mode].after3s.toFixed(3)} (want ${(H.maxBehindKL - H.creepKLs * 3).toFixed(3)} to within the leash holding the gap through the ${mode === 'run' ? N.decelF : 2}-step stop)` });
  }
  // The marked chase: from x 125 the front is chaseGapKL behind and runs at chaseKLs; a walker is caught, a runner is not.
  const chase = async (mode, startX) => {
    const g = await newChase(browser, startX);
    const o = await g.page.evaluate((mode) => {
      const T = __t;
      const P = () => BB.state().player, Hu = () => BB.state().hush;
      T.adv(2);
      T.set(mode === 'run' ? { right: true } : (mode === 'walk' ? { axisX: 0.3 } : {}));
      const out = { gapAtStart: null, startStep: -1, hitStep: -1, gaps: [], light: null };
      const n0 = BB.events.length;
      for (let i = 1; i <= 1500 * __K; i++) {
        T.adv(1);
        const s = BB.state();
        if (out.startStep < 0 && s.hush.active) { out.startStep = i; out.gapAtStart = s.hush.gap; }
        if (out.startStep > 0 && (i - out.startStep) % __HZ === 0) out.gaps.push(s.hush.gap);
        if (!out.light) { const c = BB.events.slice(n0).find((e) => e.type === 'checkpoint'); if (c) out.light = { step: i, x: c.data.x, hushX: s.hush.x, playerX: s.player.x, gap: s.hush.gap, slack: s.hush.slack }; }
        if (BB.events.slice(n0).some((e) => e.type === 'hit')) { out.hitStep = i; break; }
        if (mode === 'run' && out.light && i > out.light.step + 5) break;
      }
      return out;
    }, mode);
    return { o, errors: g.errors };
  };
  const walker = await chase('walk', 120);
  const stand = await chase('stand', 128);
  const runner = await chase('run', 120);
  const wantWalkHit = (H.chaseGapKL - BW / 2) / (H.chaseKLs - N.WALK);
  const wantStandHit = (H.chaseGapKL - BW / 2) / H.chaseKLs;
  const walkHit = (walker.o.hitStep - walker.o.startStep) / HZ;
  const standHit = (stand.o.hitStep - stand.o.startStep) / HZ;
  items.push({ ok: near(walker.o.gapAtStart, H.chaseGapKL, 0.5) && walker.o.hitStep > 0 && near(walkHit, wantWalkHit, 0.2), msg: `marked chase: front ${walker.o.gapAtStart} KL behind at the start (chaseGapKL ${H.chaseGapKL}); a walker (${N.WALK}) is caught after ${walkHit.toFixed(2)} s (want (${H.chaseGapKL} - ${BW / 2}) / (${H.chaseKLs} - ${N.WALK}) = ${wantWalkHit.toFixed(2)} s)` });
  items.push({ ok: stand.o.hitStep > 0 && near(standHit, wantStandHit, 0.1), msg: `standing in the chase: caught after ${standHit.toFixed(2)} s (want ${wantStandHit.toFixed(2)} s at chaseKLs ${H.chaseKLs})` });
  const grow = (N.RUN - H.chaseKLs);
  items.push({ ok: runner.o.hitStep < 0 && runner.o.gaps.length >= 4 && near(runner.o.gaps[3] - runner.o.gaps[0], grow * 3, 0.1), msg: `holding run (${N.RUN}) in the chase is never caught and gains ${grow.toFixed(1)} KL/s: the gap grew ${(runner.o.gaps[3] - runner.o.gaps[0]).toFixed(2)} KL in 3 s (want ${(grow * 3).toFixed(2)}), from ${runner.o.gaps[0] && runner.o.gaps[0].toFixed(2)}` });
  const L = runner.o.light;
  items.push({ ok: !!L && L.hushX <= L.x - H.nightLightPushKL + 0.001 && L.slack === 0 && L.gap >= H.nightLightPushKL - 1, msg: L ? `night-light at x ${L.x} in the chase: the front goes back to ${L.hushX} (at most light - nightLightPushKL ${H.nightLightPushKL} = ${L.x - H.nightLightPushKL}), ${L.gap.toFixed(2)} KL behind the player` : 'GAP: the runner never lit the night-light' });
  // Night-light push after a long stand: the front was 12 KL away, the light sends it back to the leash.
  const nl = await newChase(browser, 150);
  const n = await nl.page.evaluate(() => {
    const T = __t;
    const Hu = () => BB.state().hush;
    T.adv(2);
    T.set({ right: true });
    let c = null; const n0 = BB.events.length;
    for (let i = 0; i < 400 && !c; i++) { T.adv(1); c = BB.events.slice(n0).find((e) => e.type === 'checkpoint'); }
    return { c, hush: Hu(), x: BB.state().player.x };
  });
  items.push({ ok: !!n.c && n.hush.x <= 160 - H.nightLightPushKL + 0.001, msg: n.c ? `a night-light at x 160 puts the front at ${n.hush.x} (at most ${160 - H.nightLightPushKL})` : 'GAP: no night-light event' });
  // Purr Dash: the push is not undone by the leash.
  const d = await new99(browser);
  const dash = await d.page.evaluate(() => {
    const T = __t;
    const Hu = () => BB.state().hush;
    T.fill(3);
    T.adv(5 * __K);
    const before = Hu();
    const n0 = BB.events.length;
    T.press({ purr: true });
    const after = Hu();
    T.adv(100 * __K);
    return { before, after, later: Hu(), dashes: T.ev('purr-dash', n0).length };
  });
  const push = TU.pu.hushPushKL;
  items.push({ ok: dash.dashes === 1 && near(dash.after.gap - dash.before.gap, push, 0.3) && near(dash.after.slack, push, 0.001) && dash.later.gap >= dash.after.gap - 0.2, msg: `Purr Dash: gap ${dash.before.gap} -> ${dash.after.gap} (+${push} KL, hushPushKL), slack ${dash.after.slack}; 100 steps later the leash has not pulled it back (${dash.later.gap})` });
  // Pause Hush freezes the creep and the leash together.
  const pz = await newChase(browser, 20);
  const pr = await pz.page.evaluate(() => {
    const T = __t;
    BB.options({ pauseHush: true });
    T.adv(2);
    const a = BB.state().hush.x;
    T.adv(600 * __K);
    const stood = BB.state().hush.x;
    T.set({ right: true }); T.adv(300 * __K);
    return { a, stood, moved: BB.state().hush.x, gap: BB.state().hush.gap, hits: BB.state().hits };
  });
  items.push({ ok: pr.a === pr.stood && pr.stood === pr.moved && pr.hits === 0, msg: `Pause Hush: the front stays at ${pr.a} through 10 s of standing and 5 s of running (${pr.moved}), gap ${pr.gap}, ${pr.hits} hits` });
  items.push(noErrors([...ch.errors, ...walker.errors, ...stand.errors, ...runner.errors, ...nl.errors, ...d.errors, ...pz.errors]));
  return checkAll(items);
}

// 56. Game speed 50% changes steps per second only: the same steps give the same movement, speeds, turn-around and Hush
// creep. (The distance per real second is test 12; here the game itself is compared step for step.)
async function t56(browser) {
  const run = async (slow) => {
    const g = await newChase(browser, 20, { slow });
    const o = await g.page.evaluate(() => {
      const T = __t;
      const P = () => BB.state().player;
      const snap = (name) => { const s = BB.state(); return { name, x: s.player.x, vx: s.player.vx, gap: s.hush.gap, hushX: s.hush.x, t: s.t, facing: s.player.facing, gait: s.player.gait, lead: s.camera.lead }; };
      const phases = [];
      T.adv(60 * __K); phases.push(snap('stand'));
      T.set({ right: true }); T.adv(60 * __K); phases.push(snap('run'));
      T.set(); T.adv(30 * __K); phases.push(snap('stop'));
      T.set({ axisX: 0.3 }); T.adv(60 * __K); phases.push(snap('walk'));
      T.set({ left: true }); T.adv(30 * __K); phases.push(snap('turn'));
      T.set(); T.adv(60 * __K); phases.push(snap('stand again'));
      return { phases, opt: BB.options().gameSpeed };
    });
    return { o, errors: g.errors };
  };
  const full = await run(false);
  const half = await run(true);
  const same = full.o.phases.map((p, i) => JSON.stringify(p) === JSON.stringify(half.o.phases[i]));
  const walk = full.o.phases[3], runP = full.o.phases[1];
  return checkAll([
    { ok: half.o.opt === 0.5 || half.o.opt === 50, msg: `the assist is on in the slow run: gameSpeed ${half.o.opt} (100% run: ${full.o.opt})` },
    { ok: same.every(Boolean), msg: `step for step the 100% and 50% games are identical in all ${same.length} phases (stand, run, stop, walk, turn, stand): ${full.o.phases.map((p, i) => `${p.name} x ${p.x}${same[i] ? '' : ' != ' + half.o.phases[i].x}`).join(', ')}` },
    { ok: runP.vx === 5 && walk.vx === 2.5 && half.o.phases[1].vx === 5 && half.o.phases[3].vx === 2.5, msg: `manual speeds are not scaled by the assist: run ${half.o.phases[1].vx} and walk ${half.o.phases[3].vx} at 50% (5 and 2.5 at 100%)` },
    { ok: near(half.o.phases[0].gap, full.o.phases[0].gap, 0.0005) && half.o.phases[0].gap < 30 && half.o.phases[5].gap === full.o.phases[5].gap, msg: `the Hush creeps the same per game step: gap ${half.o.phases[0].gap} after 60 standing steps at 50%, ${full.o.phases[0].gap} at 100%` },
    noErrors([...full.errors, ...half.errors]),
  ]);
}

// 57. oneThumb is gone from the options, the options screen, the strings and the save; an old save that still holds it loads.
async function t57(browser) {
  const SEED = `(() => { try { if (!localStorage.getItem('${SAVE_KEY}')) localStorage.setItem('${SAVE_KEY}', JSON.stringify({ version: 1, levels: {}, options: { oneThumb: true, extraHit: true, leftHanded: true } })); } catch (e) {} })();`;
  const { page, errors } = await newGame(browser, { start: false, init: SEED });
  const r = await page.evaluate(() => {
    const out = {};
    out.loaded = BB.options();
    out.hasKey = Object.prototype.hasOwnProperty.call(BB.options(), 'oneThumb');
    BB.options({ oneThumb: true });
    out.afterSet = Object.prototype.hasOwnProperty.call(BB.options(), 'oneThumb');
    BB.options({ captions: true });                    // a real option change writes the save back
    out.stored = JSON.parse(localStorage.getItem('bb.save.v1')).options;
    out.strings = Object.keys(window.BB_STRINGS.en).filter((k) => /one_thumb|onethumb/i.test(k));
    out.bodyClass = document.body.className + ' ' + document.documentElement.className;
    BB.start(1, {});                                    // a real (not test) start with that save
    BB.setInput({ right: true });
    BB.advance(window.__HZ);
    out.run = { vx: BB.state().player.vx, x: BB.state().player.x, screen: BB.state().screen };
    return out;
  });
  const optBtn = await page.locator('[data-testid="opt-oneThumb"]').count();
  return checkAll([
    { ok: r.loaded.extraHit === true && r.loaded.leftHanded === true, msg: `an old save holding oneThumb still loads its other options: extraHit ${r.loaded.extraHit}, leftHanded ${r.loaded.leftHanded}` },
    { ok: r.hasKey === false && r.afterSet === false, msg: `BB.options() has no oneThumb key (loaded: ${r.hasKey}), and setting it is ignored (${r.afterSet})` },
    { ok: r.stored && !('oneThumb' in r.stored) && r.stored.captions === true && r.stored.extraHit === true, msg: `the next save drops it: stored options ${JSON.stringify(r.stored)}` },
    { ok: r.strings.length === 0 && optBtn === 0 && !/one-?thumb/i.test(r.bodyClass), msg: `no settings.one_thumb string (${r.strings.length}), no opt-oneThumb control (${optBtn}), no one-thumb class on the page` },
    { ok: r.run.screen === 'play' && r.run.vx === 5, msg: `a real run with that save plays: ${r.run.screen}, vx ${r.run.vx} after 1 s of Right` },
    noErrors(errors),
  ]);
}

// 59. The four verbs (design v3, V1): Jump, Throw, Special, Swap each reach the engine from the keyboard, from a gamepad (A, X, B, right
// shoulder) and from the touch discs. Level 1, Button holding a box: Throw, then Swap (Bobbin leads), then Jump, then Special in the
// air (Bobbin's Flutter). The Special verb with Button leading (the Headbutt) is covered in test 40 for the three devices.
async function t59(browser) {
  const items = [];
  const DEV = ['keyboard', 'gamepad', 'touch'];
  for (const dev of DEV) {
    const g = await newGame(browser, { start: false, init: T99_INIT + PAD_INIT });
    const { page, errors } = g;
    if (dev === 'gamepad') await connectPad(page);
    await page.evaluate(({ NONE }) => {
      const set = (o) => BB.setInput(Object.assign({}, NONE, o || {}));
      BB.start(1, { testMode: true, startX: 236 }); set(); BB.advance(2); set({ right: true });
      for (let i = 0; i < 120 * window.__K && !BB.state().held; i++) BB.advance(1);
      set(); BB.advance(15 * window.__K);
    }, { NONE });
    const CODE = { jump: 'Space', throw: 'KeyX', special: 'KeyZ', swap: 'KeyQ' };
    const PADB = { jump: 0, special: 1, throw: 2, swap: 5 };
    const press = async (verb) => {
      if (dev === 'keyboard') { await page.keyboard.down(CODE[verb]); await page.evaluate(() => __t.adv(1)); await page.keyboard.up(CODE[verb]); }
      else if (dev === 'gamepad') { await setPad(page, { btn: [PADB[verb]] }); await page.evaluate(() => __t.adv(1)); await setPad(page, {}); }
      else { await page.locator(`[data-testid="btn-${verb}"]`).tap(); await page.evaluate(() => __t.adv(1)); }
    };
    const evs = (type, n0) => page.evaluate(({ type, n0 }) => __t.ev(type, n0).length, { type, n0 });
    const len = () => page.evaluate(() => BB.events.length);
    const settle = (n) => page.evaluate((n) => __t.adv(n * window.__K), n);
    const held0 = await page.evaluate(() => !!BB.state().held);
    let n0 = await len();
    await press('throw'); await settle(2);
    items.push({ ok: held0 && (await evs('throw', n0)) === 1, msg: `${dev}: Throw throws the held box (held before ${held0}, throw events ${await evs('throw', n0)})` });
    await settle(40);
    const lead0 = await page.evaluate(() => BB.state().player.leader);
    await press('swap'); await settle(2);
    const lead1 = await page.evaluate(() => BB.state().player.leader);
    items.push({ ok: lead0 === 'button' && lead1 === 'bobbin', msg: `${dev}: Swap changes who leads (${lead0} to ${lead1})` });
    await settle(30);
    n0 = await len();
    await press('jump'); await settle(3);
    const air = await page.evaluate(() => !BB.state().player.grounded);
    items.push({ ok: air, msg: `${dev}: Jump leaves the ground (airborne ${air})` });
    await settle(8);
    n0 = await len();
    await press('special'); await settle(2);
    items.push({ ok: (await evs('flutter', n0)) === 1, msg: `${dev}: Special in the air with Bobbin leading is a Flutter (${await evs('flutter', n0)} flutter events)` });
    items.push(noErrors(errors));
  }
  return checkAll(items);
}

// 58. The touch layer (design v3, V1). Exactly four brass discs in an arc on the right: Jump 110, Throw 90, Special 90, Swap 70 CSS px,
// each at 40 percent opacity (tuning touch), with Pause a small HUD control that is not a disc. For both hands, both facings, the
// lead frame and the chase frame, at eight phone and iPad landscape sizes: all four discs and Pause lie inside the viewport, none
// meets another, none covers the player's box (the discs are 40 percent see-through by design, so the floor ahead is not a rule any
// more), and the left-handed layout is the exact mirror. (Rewrites the old six-button, keep-out-of-the-lane test: the Purr Dash
// disc, the swipe zone and the lane rule are gone.)
async function t58(browser) {
  const SIZES = [[844, 390], [812, 375], [896, 414], [932, 430], [667, 375], [1180, 820], [844, 340], [667, 320]];   // the last two: a phone browser tab in landscape is shorter than the device
  const DISCS = ['jump', 'throw', 'special', 'swap'];
  const WANT = { jump: 110, throw: 90, special: 90, swap: 70 };
  const FRAMES = ['lead', 'chase'];
  const items = [];
  const errs = [];
  for (const [w, h] of SIZES) {
    const bad = [];
    let seen = 0;
    const byHand = {};
    for (const lefty of [false, true]) {
      for (const frame of FRAMES) {
        // The chase frame needs the marked chase (length - hush.chaseLastKL): the one-off 300 KL copy of level 99 from CHASE_INIT.
        const g = await newGame(browser, { start: false, init: frame === 'chase' ? T99_INIT + CHASE_INIT : T99_INIT, viewport: { width: w, height: h } });
        errs.push(...g.errors);
        const TU = await g.page.evaluate(() => JSON.parse(JSON.stringify({ cam: BB.tuning.camera, body: BB.tuning.body })));
        for (const facing of ['right', 'left']) {
          const r = await g.page.evaluate(({ lefty, facing, frame }) => {
            const T = __t;
            BB.options({ leftHanded: lefty, pauseHush: frame === 'chase' });   // Pause Hush: the front stays put while the camera settles
            T.start({ stand: true, startX: frame === 'chase' ? 130 : 40 });
            T.adv(2);
            if (facing === 'left') { T.set({ left: true }); T.adv(4 * __K); T.set(); }
            T.adv(150 * __K);                                    // the lead mirrors after turnHoldS and pans over turnPanS: settled long before this
            const s = BB.state();
            const btn = {}, opa = {};
            for (const id of ['jump', 'throw', 'special', 'swap', 'pause']) {
              const e = document.querySelector('[data-testid="btn-' + id + '"]');
              const b = e ? e.getBoundingClientRect() : null;
              btn[id] = b && b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden ? [b.left, b.top, b.right, b.bottom] : null;
              opa[id] = e ? Number(getComputedStyle(e).opacity) : null;
            }
            return { x: s.player.x, bw: s.player.width, grounded: s.player.grounded, cam: s.camera, hush: s.hush, btn, opa, W: innerWidth, H: innerHeight,
              discs: document.querySelectorAll('#touch-layer .vbtn').length, layer: document.querySelector('[data-testid="touch-layer"]').hidden === false, lefty: document.querySelector('[data-testid="touch-layer"]').classList.contains('lefty') };
          }, { lefty, facing, frame });
          const px = ((r.x - r.cam.x) / r.cam.viewW) * r.W;
          const feetY = r.H * (1 - r.cam.floorFrac);
          const kl = r.H / r.cam.viewH;
          const player = [px - (r.bw / 2) * kl, feetY - TU.body.heightKL * kl, px + (r.bw / 2) * kl, feetY];
          const wantPx = (frame === 'chase' ? TU.cam.chaseLead : (facing === 'right' ? 1 - TU.cam.leadAheadFrac : TU.cam.leadAheadFrac)) * r.W;
          const tag = `${lefty ? 'left' : 'right'}-hand facing ${facing} ${frame} frame`;
          if (!r.layer || r.lefty !== lefty || r.cam.facing !== facing || !r.grounded || Math.abs(px - wantPx) > 0.01 * r.W || (frame === 'chase') !== (r.hush.active === true)) bad.push(`${tag}: rig not as intended (layer ${r.layer}, lefty ${r.lefty}, facing ${r.cam.facing}, grounded ${r.grounded}, px ${Math.round(px)} want ${Math.round(wantPx)}, chase ${r.hush.active})`);
          if (r.discs !== 4) bad.push(`${tag}: ${r.discs} discs (want exactly 4)`);
          const meets = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
          for (const id of [...DISCS, 'pause']) {
            const b = r.btn[id];
            if (!b) { bad.push(`${tag}: ${id} has no box`); continue; }
            seen++;
            if (b[0] < -0.5 || b[1] < -0.5 || b[2] > r.W + 0.5 || b[3] > r.H + 0.5) bad.push(`${tag}: ${id} [${b.map((v) => Math.round(v)).join(',')}] leaves the ${r.W}x${r.H} viewport`);
            if (DISCS.includes(id)) {
              if (Math.abs((b[2] - b[0]) - WANT[id]) > 1 || Math.abs((b[3] - b[1]) - WANT[id]) > 1) bad.push(`${tag}: ${id} is ${Math.round(b[2] - b[0])} px (want ${WANT[id]})`);
              if (Math.abs(r.opa[id] - 0.4) > 0.001) bad.push(`${tag}: ${id} opacity ${r.opa[id]} (want 0.4, flat)`);
            }
            if (meets(b, player)) bad.push(`${tag}: ${id} [${b.map((v) => Math.round(v)).join(',')}] covers the player [${player.map((v) => Math.round(v)).join(',')}]`);
          }
          // The discs do not sit on each other, nor on Pause.
          const all = [...DISCS, 'pause'];
          for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
            const a = r.btn[all[i]], b = r.btn[all[j]];
            if (a && b && meets(a, b)) bad.push(`${tag}: ${all[i]} [${a.map((v) => Math.round(v)).join(',')}] overlaps ${all[j]} [${b.map((v) => Math.round(v)).join(',')}]`);
          }
          if (frame === 'lead' && facing === 'right') byHand[lefty ? 'L' : 'R'] = { btn: r.btn, W: r.W };
        }
      }
    }
    // Left-handed is the exact mirror of right-handed.
    for (const id of [...DISCS, 'pause']) {
      const R = byHand.R && byHand.R.btn[id], L = byHand.L && byHand.L.btn[id];
      if (!R || !L) continue;
      if (Math.abs(L[0] - (byHand.R.W - R[2])) > 1 || Math.abs(L[1] - R[1]) > 1) bad.push(`${id}: left-handed [${L.map((v) => Math.round(v)).join(',')}] is not the mirror of right-handed [${R.map((v) => Math.round(v)).join(',')}]`);
    }
    items.push({ ok: bad.length === 0 && seen === 5 * 8, msg: `${w}x${h}: ${seen} boxes (4 discs and Pause, right and left hand, facing right and left, lead and chase frame): four discs at 110/90/90/70 px and opacity 0.4, inside the viewport, clear of each other and of the player, and the left hand is the exact mirror${bad.length ? ' | ' + bad.slice(0, 4).join(' | ') : ''}` });
  }
  items.push(noErrors(errs));
  return checkAll(items);
}

// Runner ----------------------------------------------------------------------------

const TESTS = [
  { n: 1, name: 'Loads from file:// with no console errors; title is BB_t text', run: t01 },
  { n: 2, name: 'Speed: run 5.0 and walk 2.5 after 0.5 s; no input stands still', run: t02 },
  { n: 3, name: 'Full jump: apex, apex time, airtime (float ON and OFF)', run: t03 },
  { n: 4, name: 'Short hop (3-frame tap): apex and airtime', run: t04 },
  { n: 5, name: 'Coyote: jump 5 frames after a ledge yes, 8 frames no', run: t05 },
  { n: 6, name: 'Jump buffer: 5 frames before landing yes, 9 no', run: t06 },
  { n: 7, name: 'Flutter: once per airtime, resets on landing', run: t07 },
  { n: 8, name: 'Pounce: threshold 0.8, hang and drop, bounce', run: t08 },
  { n: 9, name: 'Throw and scoop: speed, range, scoop box, one held', run: t09 },
  { n: 10, name: 'Hush contact: rider tumble, second hit restarts', run: t10 },
  { n: 11, name: 'Cog pickup increments cogs; ribbons separate', run: t11 },
  { n: 12, name: 'Game speed 50%, music rate, pause Hush freezes it', run: t12 },
  { n: 13, name: 'Pause: P and Esc toggle, resume, restart', run: t13 },
  { n: 14, name: 'Touch multi-touch: a short slide walks, a full slide runs, plus jump', run: t14 },
  { n: 15, name: 'Gamepad: A jumps; the left stick walks under 0.5 and runs from 0.5', run: t15 },
  { n: 16, name: 'Portrait shows rotate prompt, landscape hides it', run: t16 },
  { n: 17, name: 'Completability: recorded route clears Level 1', run: t17 },
  { n: 18, name: 'Text: every BB.textLog entry is a catalog value', run: t18 },
  { n: 19, name: 'Frame budget: 600 steps under 4 ms each', run: t19 },
  { n: 20, name: 'Screenshots: 8 shots at dsf 2', run: t20 },
  { n: 21, name: 'Audio: mp3 playable; sfx for jump, throw, cog, clear', run: t21 },
  { n: 22, name: 'Menu flow: title, menu, options, help, levels, Play, pause > levels', run: t22 },
  { n: 23, name: 'Level select: 15 cards in 5 acts; meta matches the registry', run: t23 },
  { n: 24, name: 'Unlock order: one level at a time, next level, continue', run: t24 },
  { n: 25, name: 'Save: round trip with Level 1, reload, options, reset, merge', run: t25 },
  { n: 26, name: 'Test mode never touches the real save unless save:true', run: t26 },
  { n: 27, name: 'URL parameters: ?level, ?unlock=all, ?reset=1', run: t27 },
  { n: 28, name: 'Results card: figures, buttons, retry, next, new best', run: t28 },
  { n: 29, name: 'Live mode: P and Esc end a pause; Esc backs out of options', run: t29 },
  { n: 30, name: 'Text: new screens show only catalog values or digits', run: t30 },
  { n: 31, name: 'Catalog: new keys in 7 languages, strings.js matches', run: t31 },
  { n: 32, name: 'Screenshots: menu, help, results, levels at dsf 2', run: t32 },
  { n: 33, name: 'Headbutt: Button only; Bobbin is refused, visibly', run: t33 },
  { n: 34, name: 'Headbutt: lunge distance, speed and phase frames match tuning', run: t34 },
  { n: 35, name: 'Headbutt: smashes a crust (hit-stop, cog), not a plain wall', run: t35 },
  { n: 36, name: 'Headbutt: shoves a light object by the tuned distance', run: t36 },
  { n: 37, name: 'Purr: meter fills from chained air actions; landing or a hit ends the chain', run: t37 },
  { n: 38, name: 'Purr Dash: long press, chord, button; speed, length, Hush push, ease-out', run: t38 },
  { n: 39, name: 'Assists: game speed 50% and Extra hit leave these numbers alone', run: t39 },
  { n: 40, name: 'Input: keyboard, gamepad and touch reach Headbutt and Purr Dash', run: t40 },
  { n: 41, name: 'Captions: the new sounds in 7 languages, shown when captions are on', run: t41 },
  { n: 42, name: 'Screenshots: lunge, smash, refusal, purr glow, dash at dsf 2', run: t42 },
  { n: 43, name: 'Headbutt: repeat gap, and mashing Special never beats the 1.6x speed cap', run: t43 },
  { n: 44, name: 'Purr: a floor pounce ends the chain; only a reacting surface chains', run: t44 },
  { n: 45, name: 'Moves gate: Level 1 has no Headbutt, no Purr meter, no Purr button', run: t45 },
  { n: 46, name: 'Level 1 finale: the pit needs the Flutter (no Headbutt, Purr, pounce or wall-kick crossing, at a walk or a run)', run: t46 },
  { n: 47, name: 'Completability: a recorded route clears level 99 with Headbutt smashes and a Purr Dash', run: t47 },
  { n: 48, name: 'Purr Dash from a Swap long press ends a Headbutt Button started in the hold', run: t48 },
  { n: 49, name: 'Purr chord is Special while Swap is held; Special then Swap is a plain Swap', run: t49 },
  { n: 50, name: 'Movement: no input stands still; the facing is kept; the left edge stops him', run: t50 },
  { n: 51, name: 'Movement: time to top speed, stop distance, turn-around, walk and air control match tuning', run: t51 },
  { n: 52, name: 'Movement: stick dead zone, walk under 0.5 and run from 0.5 (both edges sticky: no chatter), either way; keys and booleans run', run: t52 },
  { n: 53, name: 'Facing: Headbutt and throw go the way he faces; a thrown box is not rescooped for 0.5 s', run: t53 },
  { n: 54, name: 'Camera: leads 60% ahead in the facing direction, mirrors after a held turn, 50/50 in a chase', run: t54 },
  { n: 55, name: 'Hush as a slow wall: creep, leash, night-light and Purr Dash pushes, the marked chase, Pause Hush', run: t55 },
  { n: 56, name: 'Game speed 50% leaves manual speeds, turns and the Hush creep unchanged step for step', run: t56 },
  { n: 57, name: 'oneThumb is gone; an old save that holds it loads and drops it', run: t57 },
  { n: 58, name: 'Touch layer: four discs (110/90/90/70, opacity 0.4) in the viewport, clear of each other and the player, mirrored for the left hand (eight sizes)', run: t58 },
  { n: 59, name: 'The four verbs (Jump, Throw, Special, Swap) reach the engine from keyboard, gamepad and touch', run: t59 },
];
// Tests that replay the whole route (or several) get a longer limit than the default.
for (const t of TESTS) if ([9, 10, 11, 12, 17, 18, 20, 21, 25, 46, 47].includes(t.n)) t.timeoutMs = ROUTE_TIMEOUT_MS;

function printTable(results) {
  const rows = results.map((r) => [String(r.n), r.name, r.pass ? 'PASS' : 'FAIL', oneLine(r.detail, 200)]);
  const w = [3, 58, 4];
  console.log(`${'No'.padEnd(w[0])}  ${'Test'.padEnd(w[1])}  ${'Result'}  Detail`);
  for (const [n, name, res, det] of rows) {
    console.log(`${n.padEnd(w[0])}  ${name.padEnd(w[1])}  ${res.padEnd(w[2])}  ${det}`);
  }
  const passed = results.filter((r) => r.pass).length;
  console.log(`\n${passed}/${results.length} passed`);
}

function writeReport(results, startedAt) {
  const esc = (s) => oneLineMd(s);
  const passed = results.filter((r) => r.pass).length;
  const lines = [
    '# Playtest acceptance report',
    '',
    `Run started: ${startedAt.toISOString()}`,
    `Engine: ${INDEX_URL}`,
    `Result: ${passed}/${results.length} passed`,
    '',
    '| No | Test | Result | Detail |',
    '|---|---|---|---|',
  ];
  for (const r of results) {
    lines.push(`| ${r.n} | ${esc(r.name)} | ${r.pass ? 'PASS' : 'FAIL'} | ${esc(r.detail)} |`);
  }
  lines.push('', 'Screenshots: `tests/screenshots/` (title, options, gameplay-start, hush-chase, finale, pause, touch-overlay, portrait-prompt, menu, help, results, levels, headbutt-lunge, headbutt-smash, bobbin-refuse, purr-full, purr-dash).', '');
  fs.writeFileSync(REPORT_PATH, lines.join('\n'));
}
function oneLineMd(s) { return String(s).replace(/\s+/g, ' ').replace(/\|/g, '\\|'); }

async function main() {
  const args = process.argv.slice(2);
  const oi = args.indexOf('--only');
  const only = oi >= 0 && args[oi + 1]
    ? new Set(args[oi + 1].split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n)))
    : null;
  const picked = TESTS.filter((t) => !only || only.has(t.n));
  if (!picked.length) {
    console.error('No tests selected. Use --only with numbers from 1 to 59.');
    process.exitCode = 2;
    return;
  }
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const startedAt = new Date();
  let browser;
  try {
    browser = await launchBrowser();
  } catch (e) {
    console.error(firstLine(e.message));
    process.exitCode = 2;
    return;
  }
  const results = [];
  try {
    for (const t of picked) {
      const t0 = Date.now();
      let r;
      try {
        const limit = t.timeoutMs || TEST_TIMEOUT_MS;
        r = await withTimeout(t.run(browser), limit, `timed out after ${limit / 1000} s`);
      } catch (e) {
        r = fail(firstLine(e && e.message ? e.message : e));
      } finally {
        await closeAll();
      }
      results.push({ n: t.n, name: t.name, pass: !!r.pass, detail: String(r.detail), ms: Date.now() - t0 });
    }
  } finally {
    await browser.close().catch(() => {});
  }
  printTable(results);
  writeReport(results, startedAt);
  console.log(`Report: ${REPORT_PATH}`);
  process.exitCode = results.every((r) => r.pass) ? 0 : 1;
}

if (require.main === module) {
  main().catch((e) => {
    console.error(firstLine(e && e.stack ? e.stack : e));
    process.exitCode = 2;
  });
}

module.exports = { jumpMetrics, logFrames };
