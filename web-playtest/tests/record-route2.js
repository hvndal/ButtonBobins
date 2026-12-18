// Records a Level 2 ("Sink or Swim") route through the BB API only (no engine internals, no god mode, no hand edits).
//
// Usage (from the repo root):
//   node web-playtest/tests/record-route2.js                 record the route and write tests/route2.json
//   node web-playtest/tests/record-route2.js --scout         run the bot and dump events and a trace to the scratchpad (no route file)
//   node web-playtest/tests/record-route2.js --cfg='{"k":1}' override bot tuning fields for one run
//
// The bot reads BB.state() and BB.world() each step (test mode), picks inputs, calls BB.setInput, then BB.advance(1).
// It climbs pad to pad, swaps to Bobbin for the wide gaps (Flutter), back to Button for the burnt crust (Headbutt Dash),
// pounces the toothpick jars (the Crossbow), plants and shoots what is ahead, jumps the Ladle's jet and walks the freed bridge.

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const PLAYTEST_DIR = path.resolve(__dirname, '..');
const TESTS_DIR = __dirname;
const INDEX_URL = pathToFileURL(path.join(PLAYTEST_DIR, 'index.html')).href;
const ROUTE_PATH = path.join(TESTS_DIR, 'route2.json');
const SCRATCH = '/tmp/claude-0/s/310881475680/scratchpad';
const CAP_FRAMES = (process.env.CAPF ? +process.env.CAPF : 420 * 120);
const CHUNK = 600;

const DEFAULT_CFG = {
  edge: 0.3,        // KL before a pad's right edge to take off
  hold: 70,         // frames of jump held
  wideGap: 2.8,     // a gap this wide needs the Flutter
  flutVy: 1.0,      // press Flutter when |vy| is at most this
  jetLead: 1.2,     // KL the jet's front is from the pair when the bot jumps
  plantL: 181.4,    // the two places the bot stands to fight the Ladle (it swaps each time a fling is launched)
  plantR: 183.4,
  shootRange: 5.6,  // KL to the bowl at which the bot fires
  engageKL: 7,      // KL ahead at which an enemy stops the bot
  engageMaxF: 500,  // frames the bot spends on one enemy before moving on
};

async function launchBrowser() {
  const { chromium } = require('playwright');
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); }
}

// Runs inside the page. Self-contained: it may only use `window.BB` and its arguments.
function routeChunk({ frames, cfg }) {
  const NONE = { left: false, right: false, down: false, up: false, jump: false, special: false, throwBtn: false, swap: false, pause: false, axisX: 0, axisY: 0 };
  if (!window.__route) {
    window.__route = { frame: 0, jumpLeft: 0, flight: null, lastSwap: -999, lastSpecial: -999, cleared: false, events: [], evSeen: 0, deaths: [], lastRestarts: 0, engage: {}, trace: [] };
  }
  const M = window.__route;
  const NAVK = ['pad', 'plate', 'crack'];
  for (let k = 0; k < frames; k++) {
    if (M.cleared) break;
    const st = BB.state();
    const p = st.player;
    const w = BB.world().ents;
    const input = { ...NONE, right: true };
    const alive = (o) => !o.dead && !o.hidden && o.x0 > -1e5;
    const byId = (id) => w.find((o) => o.id === id);

    // The route: pads in order, plus the bridge once it is out. The high ribbon pad is off the route.
    const nav = w.filter((o) => (NAVK.includes(o.k) || (o.k === 'bridge' && !o.hidden)) && o.id !== 'hiPad').sort((a, b) => a.x0 - b.x0);
    let cur = null;
    if (p.grounded) {
      cur = nav.find((o) => p.x >= o.x0 - 0.39 && p.x <= o.x1 + 0.39 && Math.abs(p.y - o.y1) < 0.06) || null;
      if (!cur && Math.abs(p.y) < 0.06) cur = { k: 'floor', x0: -5, x1: 230, y1: 0 };
    }
    let nxt = null;
    if (cur) nxt = nav.find((o) => o.x0 > (cur.k === 'floor' ? p.x + 0.5 : cur.x0 + 0.01) && o.y1 > cur.y1 - 0.01) || null;
    const wide = cur && nxt && cur.k !== 'floor' && (nxt.x0 - cur.x1 >= cfg.wideGap || nxt.y1 - cur.y1 > 1.7);

    // Enemies ahead: plant facing them and fire until they are down (or the bot has spent engageMaxF on them).
    let engaged = null;
    if (p.grounded || true) {
      for (const o of w) {
        if ((o.k !== 'l2bun' && o.k !== 'usher') || !alive(o) || (cur && cur.k === 'crack')) continue;
        const dx = o.x0 - p.x;
        if (dx < -0.2 || dx > cfg.engageKL || (o.k === 'l2bun' ? Math.abs(o.y0 - p.y) > 1.0 : Math.abs(o.y0 - p.y) > 4.5)) continue;
        const n = (M.engage[o.id] || 0);
        if (n > cfg.engageMaxF) continue;
        M.engage[o.id] = n + 1;
        engaged = o; break;
      }
    }
    // A fork jabbing on the beat: wait at the edge of its reach until the crossing fits between two jabs.
    let forkWait = false;
    if (p.grounded && cur && cur.k !== 'floor') {
      for (const f of w) {
        if (f.k !== 'fork') continue;
        const fe = BB.ent(f.id);
        const fx = fe.x, dx = fx - p.x;
        if (dx < -0.7 || dx > 2.6 || Math.abs(fe.base - p.y) > 0.1) continue;
        const per = 1.25;   // 2 beats of 96 BPM
        let bad = false;
        for (let tt = 0; tt <= 0.9; tt += 0.02) {
          const px = p.x + 2.81 * tt;
          if (px < fx - 0.75 || px > fx + 0.75) continue;
          const ph = (((M.frame / 120 + tt) + (fe.off || 0)) % per);
          if (ph < 0.4 + 0.08 || ph > per - 0.05) { bad = true; break; }
        }
        if (bad) { forkWait = true; break; }
      }
    }
    // The Ladle's flings land where the pair stood: step to the other side each time one is launched.
    const flVis = w.filter((o) => o.k === 'fling' && !o.hidden && o.x0 > -1e5).map((o) => o.id);
    if (flVis.some((id) => !(M.flPrev || []).includes(id))) { M.side = !M.side; M.events.push({ f: M.frame, type: 'fl-new', data: { px: +p.x.toFixed(2), side: M.side }, x: +p.x.toFixed(2), y: +p.y.toFixed(2) }); }
    M.flPrev = flVis;
    const plantTarget = M.side ? cfg.plantR : cfg.plantL;
    const ladle = byId('ladle');
    const fighting = ladle && ladle.state === 'fight' && !ladle.dead;
    const jar1 = BB.ent('jar1'), jar2 = BB.ent('jar2');

    if (p.grounded) {
      M.flight = null;
      M.jumpLeft = 0;
      const crust = w.find((o) => o.k === 'burnt' && alive(o) && o.id === 'crust1');
      if (engaged && !fighting) {
        input.right = false; input.axisX = 0.2; input.throwBtn = true;
        if (engaged.y0 > p.y + 1.4) input.up = true;
      } else if (fighting) {
        // The Ladle's arena: jump the jet, plant, shoot when the bowl is in range.
        const jet = byId('jet');
        const jetNear = jet && !jet.hidden && jet.x0 > -1e5 && (p.x - 0.4) - jet.x1 <= cfg.jetLead && (p.x - 0.4) - jet.x1 >= -0.4;
        if (jetNear) { input.jump = true; M.jumpLeft = 70; M.why = 'jet'; }
        if (p.x < plantTarget - 0.1) input.right = true;
        else if (p.x > plantTarget + 0.1) { input.right = false; input.left = true; input.axisX = -1; }
        else { input.right = false; input.axisX = 0.2; }
        if (ladle.x0 - p.x <= cfg.shootRange) input.throwBtn = true;
      } else if (crust && crust.x0 > p.x - 0.2 && crust.x0 - p.x < 3 && Math.abs(crust.y0 - p.y) < 0.6) {
        if (p.leader !== 'button') { if (M.frame - M.lastSwap > 60) { input.swap = true; M.lastSwap = M.frame; } }
        else if (crust.x0 - p.x <= 1.3 && M.frame - M.lastSpecial > 40) { input.special = true; M.lastSpecial = M.frame; }
      } else if (cur && cur.id && ((cur.id === 'land1' && !jar1.awake) || (cur.id === 'arena' && !jar2.awake))) {
        const j = cur.id === 'land1' ? jar1 : jar2;
        if (p.x >= j.x0 - 1.0 && p.x < j.x1) { input.jump = true; M.jumpLeft = cfg.hold; M.why = 'jar'; }
      } else if (cur && nxt) {
        if (wide && p.leader !== 'bobbin' && cur.x1 - p.x <= 3 && M.frame - M.lastSwap > 60) { input.swap = true; M.lastSwap = M.frame; }
        if (!wide && p.leader !== 'button' && w.some((o) => o.k === 'burnt' && o.id === 'crust1' && alive(o)) && M.frame - M.lastSwap > 60 && p.x > 30) { input.swap = true; M.lastSwap = M.frame; }
        const gap = cur.k === 'floor' ? 1 : nxt.x0 - cur.x1;
        const edge = cur.k === 'crack' ? 0.2 : cfg.edge;
        if (gap > 0.05 && (cur.k === 'floor' ? p.x >= nxt.x0 - 1.0 : (cur.x1 - p.x <= edge))) {
          input.jump = true; M.jumpLeft = cfg.hold; M.why = 'nav ' + (cur.id || cur.k) + '>' + (nxt.id || nxt.k);
          M.flight = wide ? { long: true, done: false } : null;
        }
      }
    } else {
      if (M.jumpLeft > 0) { input.jump = true; M.jumpLeft--; }
      if (M.flight && M.flight.long && !M.flight.done && p.leader === 'bobbin' && p.fluttersLeft > 0 && Math.abs(p.vy) <= cfg.flutVy) {
        input.special = true; M.flight.done = true;
      }
      // Pounce a sleeping jar: hold Down while falling over it.
      for (const j of [jar1, jar2]) {
        if (j && !j.awake && p.vy < 0 && p.x > j.x0 - 0.3 && p.x < j.x1 + 0.3 && p.y > j.y1 + 0.2) input.axisY = 1;
      }
      if (fighting) {
        const jet = byId('jet');
        if (p.x < plantTarget - 0.1) input.right = true; else { input.right = false; input.axisX = 0.2; }
        if (ladle.x0 - p.x <= cfg.shootRange) input.throwBtn = true;
        void jet;
      }
    }

    if (forkWait) { input.right = false; input.jump = false; }
    BB.setInput(input);
    BB.advance(1);
    M.frame++;
    const after = BB.state();
    for (; M.evSeen < BB.events.length; M.evSeen++) {
      const e = BB.events[M.evSeen];
      if (e.type !== 'sfx' && e.type !== 'caption' && e.type !== 'damage') M.events.push({ f: M.frame, t: +e.t.toFixed(2), type: e.type, data: e.data, x: +p.x.toFixed(2), y: +p.y.toFixed(2) });
    }
    if (cfg.trace && M.frame >= cfg.trace[0] && M.frame <= cfg.trace[1]) {
      const q = after.player;
      M.trace.push([M.frame, +q.x.toFixed(2), +q.y.toFixed(2), +q.vy.toFixed(2), q.grounded ? 1 : 0, q.leader, input.jump ? 1 : 0, input.special ? 1 : 0, input.right ? 1 : 0, M.why || '', (function () { const j = BB.world().ents.find((o) => o.id === 'jet'); return j && !j.hidden ? +j.x1.toFixed(2) : 0; })()]);
    }
    M.why = '';
    if (after.cleared) M.cleared = true;
    if (after.restarts > M.lastRestarts) {
      M.deaths.push({ f: M.frame, t: +after.t.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2) });
      M.lastRestarts = after.restarts; M.flight = null; M.jumpLeft = 0;
    }
  }
  const s = BB.state();
  const ld = BB.world().ents.find((o) => o.id === 'ladle');
  return { suds: BB.ent('suds') ? +BB.ent('suds').front.toFixed(2) : null, ladle: ld ? Math.round(ld.hp) : null, ammo: s.gun ? s.gun.ammo : null, frame: M.frame, t: +s.t.toFixed(3), x: +s.player.x.toFixed(2), y: +s.player.y.toFixed(2), cleared: M.cleared, cogs: s.cogs, ribbons: s.ribbons, restarts: s.restarts, screen: s.screen, bells: s.bells };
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
  await page.evaluate(() => { window.__route = null; BB.start(2, { testMode: true }); BB.recordInputs(true); });
  let res = null;
  while (true) {
    res = await page.evaluate(routeChunk, { frames: CHUNK, cfg });
    if (scoutMode && process.argv.includes('--progress')) console.log(JSON.stringify(res));
    if (res.cleared || res.frame >= CAP_FRAMES) break;
  }
  const summary = await page.evaluate(routeSummary);
  const log = await page.evaluate(() => BB.recordedLog());
  if (scoutMode) {
    fs.mkdirSync(SCRATCH, { recursive: true });
    fs.writeFileSync(path.join(SCRATCH, 'scout2.json'), JSON.stringify({ res, summary }, null, 1));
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
    BB.start(2, { testMode: true });
    BB.replayInputs(log);
    for (let i = 0; i < log.frames; i++) BB.advance(1);
    const clear = BB.events.find((e) => e.type === 'clear');
    const s = BB.state();
    return { frames: log.frames, clearFrame: clear ? Math.round(clear.t * 60) : -1, cogs: s.cogs, ribbons: s.ribbons, t: +s.t.toFixed(3), x: +s.player.x.toFixed(2) };
  }, { log });
  await page.close();
  return { ok: r.clearFrame > 0 && r.clearFrame <= r.frames && r.cogs === recorded.cogs, clearFrame: r.clearFrame, frames: r.frames, cogs: r.cogs, cogsRecorded: recorded.cogs, x: r.x };
}

module.exports = { routeChunk, routeSummary, launchBrowser, INDEX_URL, CAP_FRAMES, CHUNK, DEFAULT_CFG };

if (require.main === module) {
  main().catch((e) => { console.error('record-route2 failed:', e); process.exit(1); });
}
