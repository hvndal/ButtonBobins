// Plays web-playtest/tests/route3.json in the browser build and writes what Level3Tests compares the Swift simulation with:
//   node tools/trace/level3.js        ->  Tests/BBCoreTests/Fixtures/route3_trace.json
// Every 60 steps (a hit-stop is not a step): [step, x, y, bells, cogs, ribbons, pips, Crackle's x0, hp, state, phase, knots cut, frame]. Then the events in order.
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, openLevel } = require('../export/lib.js');

(async () => {
  const log = JSON.parse(fs.readFileSync(path.join(ROOT, 'web-playtest/tests/route3.json'), 'utf8'));
  const { page, close } = await openLevel(3);
  try {
    const out = await page.evaluate(log => {
      const KEEP = ['volley', 'mortar', 'jam', 'crackle-sneeze', 'crackle-skipped', 'phase', 'whip-tell', 'pursuit-go', 'pursuit-end', 'lag-rescue', 'burner', 'egg-cup', 'tray-up', 'tray-down', 'knot-cut', 'crackle-freed', 'wall-crumble', 'hit', 'cube-respawn', 'kill'];
      BB.start(3, { testMode: true }); BB.replayInputs(log);
      const r = v => Math.round(v * 1000) / 1000, rows = [], events = [];
      let seen = 0, tick = 0;
      for (; tick < log.frames + 400 && BB.state().screen === 'play'; ) {
        BB.advance(1); tick++;
        for (; seen < BB.events.length; seen++) if (KEEP.includes(BB.events[seen].type)) events.push([tick, BB.events[seen].type]);
        if (tick % 60 === 0) {
          const s = BB.state(), c = BB.ent('crackle'), p = s.player;
          rows.push([tick, r(p.x), r(p.y), p.bells, s.cogs, s.ribbons, s.purr.banked, r(c.x0), r(c.hp), c.state, c.phase, c.knots, s.card ? s.card.kind : '']);
        }
      }
      const s = BB.state();
      return { rows, events, end: [tick, s.screen, s.cogs, s.ribbons, s.hits, s.restarts] };
    }, log);
    fs.writeFileSync(path.join(ROOT, 'Tests/BBCoreTests/Fixtures/route3_trace.json'), JSON.stringify(out));
    console.log(out.rows.length, 'rows', JSON.stringify(out.end), JSON.stringify(out.events));
  } finally { await close(); }
})().catch(e => { console.error(e); process.exit(1); });
