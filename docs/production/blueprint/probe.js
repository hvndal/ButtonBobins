'use strict';
const path = require('path'); const { pathToFileURL } = require('url');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(pathToFileURL('/home/user/ButtonBobins/web-playtest/index.html').href);
  await p.waitForFunction(() => window.BB && window.BB_LEVELS[99]);
  // boss attacks per skin and phase
  for (const n of [6, 9, 12, 15]) {
    const r = await p.evaluate((n) => {
      const out = [];
      for (const frac of [1, 0.5, 0.2]) {
        const BB = window.BB; BB.start(n, { testMode: true, startX: window.BB_LEVELS[n].lengthKL * 0.74 + 2 });
        BB.options({ extraHit: true });
        const boss = () => BB.ent('boss');
        const atks = {};
        let woke = false, hits0 = 0;
        for (let i = 0; i < 160; i++) {
          const bb = boss(); const cx = (bb.x0 + bb.x1) / 2;
          BB.placePlayer(cx - 6, 5, 0); BB.advance(12);
          if (!woke && boss().wake) { woke = true; if (frac < 1) BB.poke('boss', { maxHp: boss().hp, hp: boss().hp * frac }); }
          for (const id of BB.entIds('bossatk')) { const e = BB.ent(id); const a = atks[id] || (atks[id] = { atk: e.atk, spawnX0: +e.x0.toFixed(1), vx: e.vx, y: [e.y0, e.y1].map(v => +v.toFixed(2)), playerX: +BB.state().player.x.toFixed(1), minDist: 1e9, becameLive: false });
            const P = BB.state().player; const dist = Math.max(e.x0 - P.x, P.x - e.x1, 0); a.minDist = +Math.min(a.minDist, dist).toFixed(1); if (e.live) a.becameLive = true; }
        }
        const list = Object.values(atks);
        out.push({ frac, phase: boss().phase, woke, n: list.length, sample: list.slice(0, 2), awR: BB.ent('awR').hidden, bossX: +boss().x0.toFixed(1), restarts: BB.state().restarts });
      }
      return out;
    }, n);
    console.log('L' + n, JSON.stringify(r));
  }
  const m = await p.evaluate(() => {
    const BB = window.BB, o = {};
    for (const n of [4, 7, 10, 13]) { BB.start(n, { testMode: true }); o['cogCrust' + n] = BB.ent('cogCrust').hidden; }
    for (const [n, id] of [[4, 'pin'], [5, 'form']]) {
      const s = window.BB_LEVELS[n], spec = s.entities.find(e => e.id === id);
      BB.start(n, { testMode: true, startX: spec.x0 - 7, startY: spec.y0 }); BB.options({ extraHit: true });
      const tr = [];
      for (let i = 0; i < 6; i++) { BB.placePlayer(spec.x0 - 12, spec.y0 + 6, 0); BB.advance(60); const e = BB.ent(id); tr.push({ x0: +e.x0.toFixed(1), y0: +e.y0.toFixed(2), wake: !!e.wake }); }
      o[id] = tr;
      // walk past the mid-boss to the exit
      BB.start(n, { testMode: true, startX: s.lengthKL - 2, startY: spec.y0 }); BB.placePlayer(s.lengthKL + 0.5, spec.y0 + 1, 0); BB.advance(30);
      o[id + 'ExitWithoutKill'] = BB.state().cleared;
    }
    // stages/boss levels: exit reachable with boss alive if teleported past awR (awR hidden until boss wakes)
    return o;
  });
  console.log(JSON.stringify(m));
  console.log('errors', errs.slice(0, 5));
  await b.close();
})();
