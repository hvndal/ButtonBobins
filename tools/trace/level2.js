// Plays web-playtest/tests/route2.json in the browser build and writes what Level2Tests compares the Swift simulation with:
//   node tools/trace/level2.js        ->  Tests/BBCoreTests/Fixtures/route2_trace.json
// Every 60 ticks: [tick, x, y, bells, cogs, ribbons, pips, gun ammo or -1, the Ladle's x0, its hp, the suds' top, frame].
// Then the events in order, and how it ended.
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, openLevel } = require('../export/lib.js');

(async () => {
  const log = JSON.parse(fs.readFileSync(path.join(ROOT, 'web-playtest/tests/route2.json'), 'utf8'));
  const { page, close } = await openLevel(2);
  try {
    const out = await page.evaluate(log => {
      const KEEP = ['smash', 'peg-lodge', 'splash-bounce', 'glass-start', 'swap-glyph', 'suds-start', 'ladle-swing', 'ladle-stagger', 'ladle-turn', 'jet', 'ladle-freed', 'hit', 'kill', 'ex', 'gun'];
      BB.start(2, { testMode: true }); BB.replayInputs(log);
      const r = v => Math.round(v * 1000) / 1000, rows = [], events = [];
      let seen = 0, tick = 0;
      for (; tick < log.frames + 400 && BB.state().screen === 'play'; ) {
        BB.tick(1); tick++;
        for (; seen < BB.events.length; seen++) if (KEEP.includes(BB.events[seen].type)) events.push([tick, BB.events[seen].type]);
        if (tick % 60 === 0) {
          const s = BB.state(), l = BB.ent('ladle'), p = s.player;
          rows.push([tick, r(p.x), r(p.y), p.bells, s.cogs, s.ribbons, s.purr.banked, s.gun && s.gun.ammo !== undefined ? r(s.gun.ammo) : -1, r(l.x0), r(l.hp), r(BB.ent('suds').front)]);
        }
      }
      const s = BB.state();
      return { rows, events, end: [tick, s.screen, s.cogs, s.ribbons, s.hits, s.restarts], gun: s.gun };
    }, log);
    fs.writeFileSync(path.join(ROOT, 'Tests/BBCoreTests/Fixtures/route2_trace.json'), JSON.stringify(out));
    console.log(out.rows.length, 'rows', JSON.stringify(out.end), JSON.stringify(out.gun), JSON.stringify(out.rows[100]), JSON.stringify(out.events).slice(0, 3000));
  } finally { await close(); }
})().catch(e => { console.error(e); process.exit(1); });
