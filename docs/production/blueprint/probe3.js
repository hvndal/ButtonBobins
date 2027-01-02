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
    // boss level: stand still in the approach (boss asleep) and in the arena, log Hush and hits
    for (const [name, x] of [['L6approach', 60], ['L6arena', 270]]) {
      BB.start(6, { testMode: true, startX: x }); const log = []; let prev = 0;
      for (let s = 1; s <= 25; s++) { const st = BB.advance(120); if (s % 5 === 0 || st.hits !== prev) log.push({ s, x: st.player.x, gap: st.hush.gap, hits: st.hits, restarts: st.restarts }); prev = st.hits; if (st.restarts) break; }
      o[name] = { log, events: BB.events.filter(e => /restart|hit|hurt|boss/.test(e.type)).slice(0, 8) };
    }
    return o;
  })));
  await b.close();
})();
