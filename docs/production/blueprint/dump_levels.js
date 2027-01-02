'use strict';
// Usage: node dump_levels.js [repoDir]. Reads the repo (never writes it), writes ./levels/levelNN.json.
const fs = require('fs'), path = require('path');
const { pathToFileURL } = require('url');
const { execSync } = require('child_process');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const REPO = process.argv[2] || '/home/user/ButtonBobins';
const OUT = path.join(__dirname, 'levels');
const commit = execSync('git -C ' + REPO + ' rev-parse HEAD').toString().trim();
(async () => {
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); }
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(pathToFileURL(path.join(REPO, 'web-playtest/index.html')).href);
  await page.waitForFunction(() => window.BB && window.BB_LEVELS && window.BB_LEVELS[99]);
  for (const n of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,99]) {
    const d = await page.evaluate((n) => {
      const L = window.BB_LEVELS[n], T = window.BB_TUNING;
      // give every entity an id (page memory only) so BB.ent() can read its frame-0 runtime state
      const injected = new Set();
      L.entities.forEach((e, i) => { if (e.id === undefined) { e.id = '_i' + i; injected.add(e.id); } });
      const clean = v => JSON.parse(JSON.stringify(v, (k, x) => typeof x === 'function' ? '[function]' : (x === Infinity ? 'inf' : x)));
      const spec = L.entities.map(e => clean(e));
      const st = window.BB.start(n, { testMode: true, unlockAll: true });
      if (st.level.id !== n) throw new Error('wrong level ' + st.level.id + ' for ' + n);
      const seen = {};
      const entities = spec.map((s, i) => {
        const dup = seen[s.id]; seen[s.id] = true;
        const r = dup ? null : window.BB.ent(s.id);
        const o = { index: i, kind: s.k, id: injected.has(s.id) ? null : s.id, spec: Object.assign({}, s), runtime: r ? clean(r) : null, duplicateId: !!dup };
        delete o.spec.k; delete o.spec.id;
        if (o.runtime) { delete o.runtime.k; delete o.runtime.id; }
        return o;
      });
      const fields = {};
      for (const k of Object.keys(L)) if (k !== 'entities') fields[k] = clean({ v: L[k] }).v;
      const counts = {};
      for (const e of entities) counts[e.kind] = (counts[e.kind] || 0) + 1;
      // floor coverage and the gaps in it (pits), for solid kinds that form the y<=0 ground
      const ground = entities.filter(e => ['floor','teabed','springboard','crackboard','l3slice'].includes(e.kind)).map(e => [e.runtime.x0, e.runtime.x1]).sort((a, b) => a[0] - b[0]);
      const gaps = []; let end = null;
      for (const [a, b] of ground) { if (end !== null && a > end + 1e-6) gaps.push([+end.toFixed(3), +a.toFixed(3)]); end = end === null ? b : Math.max(end, b); }
      if (end !== null && end < L.lengthKL) gaps.push([end, L.lengthKL]);
      const meta = window.BB_LEVEL_META.levels[n - 1] || null;
      return {
        level: n, meta, fields,
        start: { cogTotal: st.cogTotal, ribbonTotal: st.ribbonTotal, playerX: st.player.x, playerY: st.player.y, hushX: st.hush.x, card: st.card && st.card.kind, bells: st.player.bells },
        summary: { kinds: counts, nightLights: entities.filter(e => e.kind === 'nl').map(e => ({ idx: e.spec.idx, x: e.spec.x, y: e.runtime.y0 })), groundGaps: gaps,
          maxY: Math.max(0, ...entities.filter(e => e.runtime && e.runtime.y1 !== undefined && e.runtime.y1 < 1e4 && !['wall','roomWall','l3gate','suds','glass','l3tray'].includes(e.kind)).map(e => e.runtime.y1)) },
        entities
      };
    }, n);
    const doc = {
      schema: {
        version: 1, units: 'KL (kitten-length world units); x right, y UP; floor surface at y=0; boxes are x0,x1,y0,y1. times in s unless the field ends in F (fixed 120 Hz steps)',
        meta: 'row from web-playtest/levels-meta.js (null for test level 99)',
        fields: 'every top-level field of window.BB_LEVELS[n] except entities; "[function]" marks code hooks',
        start: 'BB.state() right after BB.start(n,{testMode:true,unlockAll:true})',
        summary: 'derived: entity count per kind, night-lights, x ranges with no ground at y=0, highest box top',
        entities: '[{index (draw/step order), kind, id (null if authored without one), spec (as authored), runtime (after the kind make(), frame 0; x0=-1e6 means parked off-world until code places it), duplicateId}]'
      },
      source: { commit, dumpedBy: 'blueprint/dump_levels.js' }, ...d
    };
    fs.writeFileSync(path.join(OUT, 'level' + String(n).padStart(2, '0') + '.json'), JSON.stringify(doc, null, 1));
    console.log(n, d.entities.length, 'len', d.fields.lengthKL, 'cogs', d.start.cogTotal, 'rib', d.start.ribbonTotal, 'nl', d.summary.nightLights.map(l => l.x).join(','), 'gaps', JSON.stringify(d.summary.groundGaps), 'dups', d.entities.filter(e => e.duplicateId).map(e => e.id).join());
    console.log('   ', JSON.stringify(d.summary.kinds));
  }
  console.log('pageerrors', errors);
  await browser.close();
})();
