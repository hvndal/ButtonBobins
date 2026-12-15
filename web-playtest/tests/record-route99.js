// Records a Level 99 route through the BB API only (no engine internals, no god mode, no hand edits, every assist off).
//
// Usage (from the repo root):
//   node web-playtest/tests/record-route99.js          record the route and write tests/route99.json
//
// Level 99 is the test-only strip (web-playtest/level99.js). The route runs it from the start to the clear at 400 KL and
// has to use both new moves to get there:
//   - crust1 at 60 is a Headbutt smash (a plain run would be stopped; the route smashes it),
//   - the plain wall at 80 and the dish at 100 are jumped (held Jump),
//   - the 5 KL wall at 120 is topped with Bobbin: held Jump and one Flutter at the apex,
//   - the 6 KL crust column at 140 cannot be topped by a jump and a Flutter (about 5.5 KL), so it is a Headbutt smash,
//   - then the springboard at 142 to 168 banks the Purr meter (Bobbin: Flutter and a pounce bounce, three times), and the
//     12 KL hazard at 170 to 182 is crossed with the Purr Dash (8 KL/s), a held jump, a Flutter, a Swap to Button and an
//     air Headbutt (gravity is held off for the lunge), which is the Level 2 beat "Swap mid-air at the end of a Flutter,
//     then Headbutt". No other combination of the moves in the build crosses it (see SPEC, Acceptance tests, test 47).
//
// The bot reads BB.state() each step, picks inputs, calls BB.setInput, then BB.advance(1). Test 47 replays the log.

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const PLAYTEST_DIR = path.resolve(__dirname, '..');
const TESTS_DIR = __dirname;
const INDEX_URL = pathToFileURL(path.join(PLAYTEST_DIR, 'index.html')).href;
const ROUTE_PATH = path.join(TESTS_DIR, 'route99.json');

async function launchBrowser() {
  const { chromium } = require('playwright');
  try {
    return await chromium.launch();
  } catch (e) {
    return await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  }
}

// Runs inside the page. Self-contained: it may only use `window.BB`.
function record() {
  const NONE = {
    left: false, right: false, down: false, up: false, jump: false, special: false,
    throwBtn: false, swap: false, pause: false, purr: false, axisX: 0, axisY: 0,
  };
  const notes = [];
  const fail = (msg) => { throw new Error(msg + ' | ' + JSON.stringify(notes.slice(-6))); };
  const st = () => BB.state();
  // Movement is manual: the recorder holds Right (run) the whole way, like a player holding the stick, and acts on top of it.
  const put = (o) => BB.setInput(Object.assign({}, NONE, { right: true }, o || {}));
  const step = (o) => { put(o); BB.advance(1); };
  const wait = (n, o) => { for (let i = 0; i < n; i++) step(o); };
  const runTo = (x, cap) => {
    for (let i = 0; i < (cap || 4000) && st().player.x < x; i++) step();
    if (st().player.x < x) fail('runTo ' + x + ' did not get there');
  };
  const until = (fn, cap, what) => {
    for (let i = 0; i < cap; i++) { if (fn(st())) return; step(); }
    fail('timed out: ' + what);
  };
  const evCount = (type, from) => BB.events.slice(from || 0).filter((e) => e.type === type).length;
  const mark = (what) => notes.push(what + ' @ step ' + Math.round(st().t * 60) + ' x ' + st().player.x.toFixed(2));
  const swapTo = (who) => {
    if (st().player.leader === who) return;
    step({ swap: true });
    wait(14);
    if (st().player.leader !== who) fail('swap to ' + who + ' did not take');
  };

  BB.start(99, { testMode: true });
  BB.recordInputs(true);
  const n0 = BB.events.length;

  // 1. crust1 at 60: Button leads, Headbutt from 2.5 KL away.
  runTo(57.5);
  step({ special: true });
  until((s) => s.player.headbutt.phase === 'none', 80, 'crust1 Headbutt to end');
  if (evCount('smash', n0) !== 1) fail('crust1 was not smashed');
  mark('crust1 smashed');

  // 2. plain wall at 80: a held jump from 77 clears it. Then the dish at 100 from 97.
  runTo(77.0);
  step({ jump: true }); wait(55, { jump: true });
  until((s) => s.player.grounded, 200, 'landing past the wall');
  mark('wall80 passed');
  runTo(97.0);
  step({ jump: true }); wait(55, { jump: true });
  until((s) => s.player.grounded, 200, 'landing past the dish');
  mark('dish passed');

  // 3. the 5 KL wall at 120: Bobbin leads, held jump from 115.5 and one Flutter at step 26 of the flight.
  swapTo('bobbin');
  runTo(115.5);
  step({ jump: true });
  for (let k = 1; k < 140; k++) {
    step({ jump: k < 50, special: k === 26 });
    if (st().player.grounded && k > 5) break;
  }
  // The jump may land on the wall top first (5 KL); the run then carries on over the far edge to the floor.
  until((s) => s.player.grounded && s.player.y < 0.1 && s.player.x > 122.5, 400, 'landing past the tall wall');
  mark('wall120 passed');

  // 4. the 6 KL crust column at 140: Button leads, Headbutt from 2 KL away.
  swapTo('button');
  runTo(138.0);
  const nCol = BB.events.length;
  step({ special: true });
  until((s) => s.player.headbutt.phase === 'none', 80, 'column Headbutt to end');
  if (evCount('smash', nCol) !== 1) fail('the crust column was not smashed');
  mark('crustTall smashed');

  // 5. bank the Purr meter on the springboard (142 to 168): Bobbin, jump, then Flutter and a pounce bounce, three times.
  runTo(142.6);
  swapTo('bobbin');
  const nPurr = BB.events.length;
  step({ jump: true }); wait(11);
  for (let c = 0; c < 20 && st().purr.banked < 3; c++) {
    step({ special: true }); wait(6);
    const nb = evCount('bounce', nPurr);
    let g = 0;
    while (evCount('bounce', nPurr) === nb && g++ < 300) step({ down: true });
    wait(3);
  }
  if (st().purr.banked < 3) fail('the Purr meter did not fill');
  mark('purr full');
  wait(80);
  runTo(156);
  step({ purr: true });
  if (!st().purr.dashing) fail('the Purr Dash did not start');
  mark('purr dash');

  // 6. the hazard at 170 to 182 (12 KL): at the edge jump (held 45 steps), Flutter at 34, Swap at 56, Headbutt at 83.
  const nHaz = BB.events.length;
  runTo(170 - 0.4 - 2 * 8 / 60);
  step({ jump: true });
  let swAt = -1;
  for (let k = 0; k < 220; k++) {
    const o = { jump: k < 45 };
    if (k === 34) o.special = true;
    if (k === 34 + 22) { o.swap = true; swAt = k; }
    if (swAt >= 0 && k === swAt + 1 + 26) o.special = true;
    step(o);
    const s = st();
    if (evCount('hit', nHaz) || evCount('restart', nHaz)) fail('hit on the hazard');
    if (s.player.grounded && s.player.x > 183) break;
  }
  if (!(st().player.grounded && st().player.x > 183)) fail('the hazard was not crossed');
  mark('hazard crossed');

  // 7. plain floor and the crackboard to the end of the level.
  for (let i = 0; i < 4000 && !BB.state().cleared; i++) step();
  if (!BB.state().cleared) fail('no clear');
  mark('clear');
  const log = BB.recordedLog();
  const bad = BB.events.filter((e) => e.type === 'hit' || e.type === 'restart').length;
  return {
    log, notes, bad,
    smashes: BB.events.filter((e) => e.type === 'smash').map((e) => e.data.id),
    dashes: BB.events.filter((e) => e.type === 'purr-dash').length,
    headbutts: BB.events.filter((e) => e.type === 'headbutt').map((e) => e.data.air),
    options: BB.options(),
  };
}

(async () => {
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(INDEX_URL, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.BB === 'object' && window.BB !== null, null, { timeout: 5000 });
  let out;
  try {
    out = await page.evaluate(record);
  } catch (e) {
    console.error('recording failed: ' + String(e.message).split('\n')[0]);
    await browser.close();
    process.exit(1);
  }
  await browser.close();
  if (errors.length) { console.error('page errors: ' + errors.join(' / ')); process.exit(1); }
  if (out.bad) { console.error('the route has ' + out.bad + ' hit or restart events'); process.exit(1); }
  fs.writeFileSync(ROUTE_PATH, JSON.stringify(out.log));
  console.log(out.notes.join('\n'));
  console.log(`wrote ${ROUTE_PATH}: ${out.log.frames} steps, smashes ${out.smashes.join(',')}, ${out.dashes} Purr Dash, headbutt air flags ${out.headbutts.join(',')}`);
  console.log('assists: ' + JSON.stringify(out.options));
})();
