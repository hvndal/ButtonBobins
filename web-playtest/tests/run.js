#!/usr/bin/env node
'use strict';
/*
 * Acceptance tests for the browser playtest (web-playtest/SPEC.md, "Acceptance tests").
 *
 *   node web-playtest/tests/run.js            all 32 tests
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
const SHOT_DIR = path.resolve(TESTS_DIR, 'screenshots');
const REPORT_PATH = path.resolve(TESTS_DIR, 'report.md');
const FALLBACK_EXE = '/opt/pw-browsers/chromium';
const LANDSCAPE = { width: 844, height: 390 };
const PORTRAIT = { width: 390, height: 844 };
const DT = 1 / 60;
const TEST_TIMEOUT_MS = 120000;
const ROUTE_TIMEOUT_MS = 480000; // route replays: up to 5 min of steps each, several per test

// SPEC "Acceptance tests" tolerances.
const APEX_TOL = 0.03; // KL
const TIME_TOL = 0.01; // s
const SPEED_TOL = 0.05; // KL/s, for run, trot and sprint (SPEC Acceptance test 2).
// SPEC "Jump" table, simulated at 60 Hz with trapezoidal integration (tuning/simulate_jump.py).
const JUMP = {
  floatOn: { apex: 3.54, tApex: 0.433, air: 0.783, frames: 47 },
  floatOff: { apex: 3.52, tApex: 0.4, air: 0.733, frames: 44 },
  hop: { apex: 1.37, tApex: 0.2, air: 0.417, frames: 25 },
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
const TAIL_STEPS = 120; // keep replaying 2 s after clear, for sfx and text

function loadRoute() {
  if (!fs.existsSync(ROUTE_PATH)) {
    return { ok: false, error: `route1.json missing (${ROUTE_PATH}); it is produced by record-route.js, not written yet` };
  }
  let log;
  try {
    log = JSON.parse(fs.readFileSync(ROUTE_PATH, 'utf8'));
  } catch (e) {
    return { ok: false, error: `route1.json is not valid JSON: ${firstLine(e.message)}` };
  }
  const frames = logFrames(log);
  if (frames === null) {
    return { ok: false, error: 'route1.json has no `frames` number, which the log object must carry (SPEC, Test hook)' };
  }
  return { ok: true, log, len: frames, frames };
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
  return page.evaluate(({ mode, NONE }) => {
    let g = 0;
    while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
    for (let i = 0; i < 30; i++) BB.advance(1);
    const pre = BB.state();
    const ev0 = BB.events.length;
    const trace = [];
    BB.setInput({ ...NONE, jump: true });
    for (let f = 1; f <= 240; f++) {
      if (mode === 'tap3' && f === 4) BB.setInput({ ...NONE });
      BB.advance(1);
      const s = BB.state();
      trace.push({ f, y: s.player.y, vy: s.player.vy, g: s.player.grounded, air: s.player.airtime, apexY: s.player.apexY, apexT: s.player.apexT });
      if (f > 1 && s.player.grounded) break;
    }
    BB.setInput({ ...NONE });
    const bad = BB.events.slice(ev0).filter((e) => e.type === 'hit' || e.type === 'restart').map((e) => e.type);
    return { groundY: pre.player.y, groundedBefore: pre.player.grounded, trace, bad };
  }, { mode, NONE });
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
    { ok: Math.abs(m.frameApexT - exp.tApex) <= TIME_TOL, msg: `${label} apex time ${m.frameApexT.toFixed(3)} s from ${Math.round(m.frameApexT * 60)} steps (want ${exp.tApex} ±0.01)${hookNote}` },
    { ok: Math.abs(m.frameAirtime - exp.air) <= TIME_TOL, msg: `${label} airtime ${m.frameAirtime.toFixed(3)} s from ${m.frames} steps (want ${exp.air} ±0.01)${hookNote}` },
  ];
}

const PAD_INIT = `(() => {
  const mk = (o) => ({
    id: 'Test Pad (standard)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(),
    axes: [o.x || 0, o.y || 0, 0, 0],
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0 && !!o.a, touched: i === 0 && !!o.a, value: (i === 0 && o.a) ? 1 : 0 })),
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

// 2. Run 5.0, trot 3.5, sprint 6.5 after 0.5 s.
async function t02(browser) {
  const { page } = await newGame(browser);
  const m = await page.evaluate(({ NONE }) => {
    const settle = (n) => { for (let i = 0; i < n; i++) BB.advance(1); };
    const vx = () => BB.state().player.vx;
    const ev0 = BB.events.length;
    // The level opens with a slow auto-walk that may not be skippable through the contract, so
    // wait (up to 900 steps) for vx to reach run speed before measuring. Report where it got there.
    let reachedAt = -1;
    for (let i = 1; i <= 900; i++) {
      BB.advance(1);
      if (Math.abs(vx() - 5.0) <= 0.05) { reachedAt = i; break; }
    }
    settle(30); // 0.5 s after the last input change, as the contract measures
    const run = vx();
    const tRun = BB.state().t;
    BB.setInput({ ...NONE, left: true }); settle(30);
    const trot = vx();
    BB.setInput({ ...NONE }); settle(60);
    BB.setInput({ ...NONE, right: true }); settle(30);
    const sprint = vx();
    BB.setInput({ ...NONE }); settle(30);
    const bad = BB.events.slice(ev0).filter((e) => e.type === 'hit' || e.type === 'restart').length;
    return { reachedAt, run, tRun, trot, sprint, bad };
  }, { NONE });
  return checkAll([
    { ok: m.reachedAt > 0, msg: m.reachedAt > 0
      ? `reached run speed after ${m.reachedAt} steps (${(m.reachedAt / 60).toFixed(2)} s)`
      : 'vx never reached run speed 5.0 within 900 steps; the opening walk may be slower than run speed' },
    { ok: Math.abs(m.run - 5.0) <= SPEED_TOL, msg: `run ${m.run.toFixed(3)} KL/s at t=${m.tRun.toFixed(2)} s (5.0 ±0.05)` },
    { ok: Math.abs(m.trot - 3.5) <= SPEED_TOL, msg: `trot ${m.trot.toFixed(3)} KL/s (3.5 ±0.05, 0.5 s after Left)` },
    { ok: Math.abs(m.sprint - 6.5) <= SPEED_TOL, msg: `sprint ${m.sprint.toFixed(3)} KL/s (6.5 ±0.05, 0.5 s after Right)` },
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

// Walk off a ledge with no input, press jump N steps after the first airborne step.
async function coyoteProbe(browser, N) {
  const { page } = await newGame(browser);
  return page.evaluate(({ N, NONE }) => {
    BB.setInput({ ...NONE });
    let prev = BB.state().player.grounded;
    let off = -1;
    for (let i = 1; i <= 900; i++) {
      BB.advance(1);
      const s = BB.state();
      if (prev && !s.player.grounded) { off = i; break; }
      prev = s.player.grounded;
    }
    if (off < 0) return { error: 'no walk-off found within 900 steps' };
    for (let k = 1; k < N; k++) BB.advance(1);
    // A jump counts if the player is airborne and rising on the press step or either of the two
    // after it, so a one-step input latency does not hide it.
    BB.setInput({ ...NONE, jump: true });
    BB.advance(1);
    let st = BB.state().player;
    let rising = !st.grounded && st.vy > 0;
    const vy0 = st.vy;
    BB.setInput({ ...NONE });
    for (let k = 0; k < 2; k++) {
      BB.advance(1);
      st = BB.state().player;
      if (!st.grounded && st.vy > 0) rising = true;
    }
    return { off, vy: vy0, grounded: st.grounded, rising };
  }, { N, NONE });
}

// 5. Coyote: 5 frames after leaving a ledge still jumps; 8 frames does not.
async function t05(browser) {
  const a = await coyoteProbe(browser, 5);
  const b = await coyoteProbe(browser, 8);
  const items = [];
  for (const [label, r, wantJump] of [['press at +5', a, true], ['press at +8', b, false]]) {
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
  return page.evaluate(({ pressAt, NONE }) => {
    let g = 0;
    while (!BB.state().player.grounded && g++ < 900) BB.advance(1);
    for (let i = 0; i < 30; i++) BB.advance(1);
    const rows = [];
    for (let s = 1; s <= 120; s++) {
      BB.setInput({ ...NONE, jump: s <= 3 || s === pressAt });
      BB.advance(1);
      rows.push({ s, g: !!BB.state().player.grounded });
    }
    BB.setInput({ ...NONE });
    return rows;
  }, { pressAt, NONE });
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
  const p5 = await bufferProbe(browser, refLand - 5);
  const p9 = await bufferProbe(browser, refLand - 9);
  return checkAll([
    { ok: airborneAt(p5) === true, msg: `press 5 before landing (landing step ${refLand}): ${airborneAt(p5) ? 'jumped on landing' : 'no jump'} (want jump)` },
    { ok: airborneAt(p9) === false, msg: `press 9 before landing: ${airborneAt(p9) ? 'jumped' : 'no jump'} (want no jump)` },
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
// Bobbin with a bot: Left (trot) and a jump when `ahead` shows an obstacle within 2.2 KL (SPEC line 215).
// Assists are off. The bot is the only input from there on; the Hush catches it.
async function t10(browser) {
  const route = loadRoute();
  if (!route.ok) return fail(route.error);
  const { page } = await newGame(browser);
  const chase = await replayUntil(page, route, { kind: 'hushActive' });
  if (!chase.ok) return fail('Hush never became active during the route replay');
  const r = await page.evaluate(({ log, n, NONE }) => {
    BB.start(1, { testMode: true });
    BB.replayInputs({ v: log.v, fps: log.fps, frames: n, steps: log.steps.slice(0, n) });
    for (let i = 0; i < n; i++) BB.advance(1);
    const hits = [];
    const restarts = [];
    let ev = BB.events.length;
    let jumpLeft = 0;
    let steps = 0;
    for (let i = 1; i <= 3600; i++) {
      const s0 = BB.state();
      const p = s0.player;
      const obstacle = (s0.ahead || []).some((a) => a.kind !== 'pickup' && a.kind !== 'target' && a.x - p.x > 0 && a.x - p.x < 2.2);
      if (obstacle && p.grounded && jumpLeft === 0) jumpLeft = 12;
      const jump = jumpLeft > 0;
      if (jumpLeft > 0) jumpLeft--;
      BB.setInput({ ...NONE, left: true, jump });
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
    { ok: !!h2 && h2.i - h1.i <= 180 && h2.together === false && h2.action === 'restart' && r.restarts.some((s) => s >= h2.i), msg: h2 ? `second hit at step ${h2.i} (${h2.i - h1.i} steps after the first): together ${h2.together}, action ${h2.action}, restart event ${r.restarts.some((s) => s >= h2.i)} (want within 180, false, restart, true)` : 'no second hit within 60 s of the chase start' },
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
    BB.setInput({ ...NONE });
    for (let i = 0; i < 60; i++) BB.advance(1);
    const t0 = BB.state().t;
    const x0 = BB.state().player.x;
    BB.tickSeconds(1);
    const s = BB.state();
    const grid = BB.events.every((e) => typeof e.t !== 'number' || Math.abs(e.t * 60 - Math.round(e.t * 60)) < 1e-6);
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
  // The 5.0 KL/s figure is not part of SPEC item 12 and the level may still be in its intro walk,
  // so it is reported only. The ratio is the test; a zero distance is a failure, not a pass.
  items.push({ ok: true, msg: `info: 100% moved ${s100.dx.toFixed(3)} KL in 1 s (run speed is 5.0 in test 2, not here)` });
  items.push({ ok: s100.dx > 0.5, msg: `100%: player moved ${s100.dx.toFixed(3)} KL in 1 s (want > 0.5)` });
  items.push({ ok: Math.abs(s50.dx - s100.dx / 2) <= 0.05, msg: `50%: moved ${s50.dx.toFixed(3)} KL (half of 100%: ${(s100.dx / 2).toFixed(3)})` });
  items.push({ ok: Math.abs(s50.dt - 0.5) <= 0.01, msg: `50%: state.t advanced ${s50.dt.toFixed(3)} s for tickSeconds(1) (want 0.5)` });
  items.push({ ok: s50.grid, msg: `50%: every event t on the 1/60 s step grid` });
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
  await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(60); }, { NONE });
  await page.keyboard.down('p');
  await page.evaluate(() => BB.advance(2));
  await page.keyboard.up('p');
  await page.evaluate(() => BB.advance(2));
  const pausedP = await vis('screen-pause');
  const frozen = await page.evaluate(() => { const t0 = BB.state().t; BB.advance(60); return BB.state().t === t0; });
  await page.keyboard.down('Escape');
  await page.evaluate(() => BB.advance(2));
  await page.keyboard.up('Escape');
  const resumed = await page.evaluate(() => { const t0 = BB.state().t; BB.advance(60); return +(BB.state().t - t0).toFixed(4); });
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
  const clickResumed = await page.evaluate(() => { const t0 = BB.state().t; BB.advance(60); return +(BB.state().t - t0).toFixed(4); });
  // Pause again, then restart from the pause menu.
  await page.keyboard.down('p'); await page.evaluate(() => BB.advance(2)); await page.keyboard.up('p');
  await page.evaluate(() => BB.advance(60));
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
    { ok: pausedAfterEsc === false && Math.abs(resumed - 1.0) < 0.01, msg: `Esc resumes (screen hidden: ${!pausedAfterEsc}, t advanced ${resumed} s in 60 steps)` },
    { ok: pausedForClick === true && resumeVisible && pausedAfterClick === false && Math.abs(clickResumed - 1.0) < 0.01, msg: `btn-resume click: pause shown ${pausedForClick}, button visible ${resumeVisible}, hidden after click ${!pausedAfterClick}, t advanced ${clickResumed} s in 60 steps` },
    { ok: pausedAfterRestart === false && after.t < before.t && after.x < before.x, msg: `Restart from pause: t ${before.t.toFixed(2)} -> ${after.t.toFixed(2)}, x ${before.x.toFixed(2)} -> ${after.x.toFixed(2)}` },
  ]);
}

// 14. Multi-touch: sprint drag on touch-left, then jump on btn-jump with a second finger.
async function t14(browser) {
  const { page, ctx } = await newGame(browser);
  await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(60); }, { NONE });
  const cdp = await ctx.newCDPSession(page);
  const lb = await page.locator('[data-testid="touch-left"]').boundingBox();
  const jb = await page.locator('[data-testid="btn-jump"]').boundingBox();
  if (!lb || !jb) return fail('touch-left or btn-jump has no box (touch layer hidden?)');
  const lx = lb.x + lb.width * 0.3;
  const ly = lb.y + lb.height * 0.5;
  const rx = lb.x + lb.width * 0.9;
  const jx = jb.x + jb.width / 2;
  const jy = jb.y + jb.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: lx, y: ly, id: 1 }] });
  for (let i = 1; i <= 10; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: lx + ((rx - lx) * i) / 10, y: ly, id: 1 }] });
  }
  await page.evaluate(() => BB.advance(30));
  const sprint = await page.evaluate(() => { const s = BB.state(); return { vx: s.player.vx, grounded: s.player.grounded, held: s.held }; });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: rx, y: ly, id: 1 }, { x: jx, y: jy, id: 2 }],
  });
  await page.evaluate(() => BB.advance(3));
  const both = await page.evaluate(() => { const s = BB.state(); return { vx: s.player.vx, grounded: s.player.grounded, airtime: s.player.airtime, held: s.held }; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.evaluate(({ NONE }) => { BB.setInput({ ...NONE }); BB.advance(2); }, { NONE });
  return checkAll([
    { ok: Math.abs(sprint.vx - 6.5) <= SPEED_TOL && sprint.grounded, msg: `drag alone: vx ${sprint.vx.toFixed(3)} (6.5), grounded ${sprint.grounded}` },
    { ok: both.grounded === false && both.airtime > 0, msg: `drag + jump finger: airborne (grounded ${both.grounded}, airtime ${both.airtime})` },
    { ok: Math.abs(both.vx - 6.5) <= SPEED_TOL, msg: `drag still held: vx ${both.vx.toFixed(3)} (6.5)` },
    { ok: true, msg: `held after both fingers: ${JSON.stringify(both.held)} (shape not documented; checked via vx and airborne state)` },
  ]);
}

// 15. Gamepad: A jumps; left stick X 0.8 sprints. Live mode (real time), pad mocked before load.
async function t15(browser) {
  const { page } = await newGame(browser, { init: PAD_INIT });
  await connectPad(page);
  await page.evaluate(() => BB.live(true));
  await page.waitForFunction(() => BB.state().player.grounded, null, { timeout: 5000 });
  await setPad(page, { a: true });
  const air = await page.waitForFunction(() => { const s = BB.state().player; return s.grounded ? false : { vy: s.vy }; }, null, { timeout: 2000 })
    .then((h) => h.jsonValue()).catch(() => null);
  await setPad(page, {});
  await page.waitForFunction(() => BB.state().player.grounded, null, { timeout: 5000 }).catch(() => {});
  // SPEC speed state: stick right beyond 0.5 sprints (6.5 KL/s), otherwise runs (5.0 KL/s).
  // Each reading is taken 0.5 s after the stick moves, once the ground blend has settled.
  const readAt = async (x) => {
    const t0 = await page.evaluate(() => BB.state().t);
    await setPad(page, { x });
    await page.waitForFunction((t0) => BB.state().t - t0 >= 0.5, t0, { timeout: 5000 });
    return page.evaluate(() => BB.state().player.vx);
  };
  const vxRun = await readAt(0.4);
  const vxSprint06 = await readAt(0.6);
  const vx = await readAt(0.8);
  await setPad(page, {});
  return checkAll([
    { ok: air !== null && air.vy > 0, msg: `button A: ${air ? `airborne, vy ${air.vy.toFixed(2)}` : 'no jump within 2 s'}` },
    { ok: Math.abs(vxRun - 5.0) <= SPEED_TOL, msg: `left stick X 0.4 for 0.5 s: vx ${vxRun.toFixed(3)} (run 5.0 ±0.05)` },
    { ok: Math.abs(vxSprint06 - 6.5) <= SPEED_TOL, msg: `left stick X 0.6 for 0.5 s: vx ${vxSprint06.toFixed(3)} (sprint 6.5 ±0.05)` },
    { ok: Math.abs(vx - 6.5) <= SPEED_TOL, msg: `left stick X 0.8 for 0.5 s: vx ${vx.toFixed(3)} (6.5 ±0.05)` },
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
  const assistsOff = (gs === 100 || gs === 1) && !o.extraHit && !o.autoAim && !o.pauseHush && !o.oneThumb;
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
  for (let i = 0; i < max && BB.state().screen === 'play'; i++) BB.advance(1);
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

// Runner ----------------------------------------------------------------------------

const TESTS = [
  { n: 1, name: 'Loads from file:// with no console errors; title is BB_t text', run: t01 },
  { n: 2, name: 'Speed: run 5.0, trot 3.5, sprint 6.5 after 0.5 s', run: t02 },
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
  { n: 14, name: 'Touch multi-touch: sprint drag plus jump', run: t14 },
  { n: 15, name: 'Gamepad: A jumps, left stick X 0.8 sprints', run: t15 },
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
];
// Tests that replay the whole route (or several) get a longer limit than the default.
for (const t of TESTS) if ([9, 10, 11, 12, 17, 18, 20, 21, 25].includes(t.n)) t.timeoutMs = ROUTE_TIMEOUT_MS;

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
  lines.push('', 'Screenshots: `tests/screenshots/` (title, options, gameplay-start, hush-chase, finale, pause, touch-overlay, portrait-prompt, menu, help, results, levels).', '');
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
    console.error('No tests selected. Use --only with numbers from 1 to 32.');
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
