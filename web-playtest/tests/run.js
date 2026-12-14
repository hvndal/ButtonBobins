#!/usr/bin/env node
'use strict';
/*
 * Acceptance tests for the browser playtest (web-playtest/SPEC.md, "Acceptance tests").
 *
 *   node web-playtest/tests/run.js            all 21 tests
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
  await page.goto(INDEX_URL, { waitUntil: 'load' });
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
async function replayUntil(page, route, cond) {
  return page.evaluate(({ log, len, cond, tail }) => {
    BB.start(1, { testMode: true });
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
  }, { log: route.log, len: route.len, cond, tail: TAIL_STEPS });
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
  const contUp = (await page.locator('[data-testid="btn-continue"]:visible').count()) > 0;
  if (!cardUp || !contUp) return fail(`after clear: screen-clear visible ${cardUp}, btn-continue visible ${contUp}`);
  return pass(`clear at frame ${r.n} of ${route.frames} (x ${r.x.toFixed(1)} KL), assists off, clear card and btn-continue shown`);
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
];
// Tests that replay the whole route (or several) get a longer limit than the default.
for (const t of TESTS) if ([9, 10, 11, 12, 17, 18, 20, 21].includes(t.n)) t.timeoutMs = ROUTE_TIMEOUT_MS;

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
  lines.push('', 'Screenshots: `tests/screenshots/` (title, options, gameplay-start, hush-chase, finale, pause, touch-overlay, portrait-prompt).', '');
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
    console.error('No tests selected. Use --only with numbers from 1 to 21.');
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
