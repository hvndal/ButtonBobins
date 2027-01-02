'use strict';
const { pathToFileURL } = require('url');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  await p.goto(pathToFileURL('/home/user/ButtonBobins/web-playtest/index.html').href);
  await p.waitForFunction(() => window.BB && window.BB_LEVELS[99]);
  console.log(JSON.stringify(await p.evaluate(() => {
    const BB = window.BB, o = {};
    for (const n of [4, 6, 7, 10, 13]) {
      BB.start(n, { testMode: true });
      const ids = BB.entIds('moth');
      BB.advance(2); const a = ids.map(i => BB.ent(i).state);
      BB.advance(120 * 6); const s = BB.state(); o['moths' + n] = { after2steps: a, after6s: ids.map(i => BB.ent(i).state), playerX: s.player.x, hits: s.hits };
    }
    for (const [n, id] of [[4, 'pin'], [5, 'form']]) {
      const spec = window.BB_LEVELS[n].entities.find(e => e.id === id);
      BB.start(n, { testMode: true, startX: spec.x0 - 6, startY: spec.y0 });
      const tr = [];
      for (let i = 0; i < 5; i++) { for (let j = 0; j < 12; j++) { BB.placePlayer(spec.x0 - 30 * (i > 0 ? 1 : 0.2), spec.y0 + 5, 0); BB.advance(10); } const e = BB.ent(id); tr.push({ x0: +e.x0.toFixed(1), y0: +e.y0.toFixed(2), wake: !!e.wake }); }
      o[id] = tr;
    }
    return o;
  })));
  await b.close();
})();
