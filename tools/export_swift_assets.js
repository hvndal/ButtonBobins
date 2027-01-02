// Writes ButtonBobbin/Resources from the browser build and from finished art. Run from the repo root:
//   node tools/export_swift_assets.js                         everything that has a plug-in (Shared and each level)
//   node tools/export_swift_assets.js shared 1                only these
//   node tools/export_swift_assets.js pack 1 <name> <dir>     adds a folder of finished art as Resources/Level1/packs/<name>
//   node tools/export_swift_assets.js pack shared <name> <dir>
//   node tools/export_swift_assets.js harmonise               only the last step below, for everything not done yet
//   --out <dir>                                               writes there instead of ButtonBobbin/Resources, pictures raw
//   --raw                                                     leaves out the last step
// Last step: tools/harmonise/harmonise.py gives the sprites one ink, light, grain and edge (originals in Art/Originals).
// A level exports with tools/export/level_NN.js. A package (pack) is a folder with art.json, the pictures it names, and
// perhaps audio/; the app lets a package's names win over the plain export, so an export never undoes one.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const lib = require('./export/lib.js');

const args = process.argv.slice(2);
const raw = args.includes('--raw') && args.splice(args.indexOf('--raw'), 1).length > 0;
const at = args.indexOf('--out');
const RES = at < 0 ? path.join(lib.ROOT, 'ButtonBobbin/Resources') : path.resolve(args.splice(at, 2)[1]);
const folder = t => path.join(RES, t === 'shared' ? 'Shared' : 'Level' + t);

/** Makes the sprites of these targets (all when none is given) look like one hand. */
function harmonise(targets) {
  if (raw || at >= 0) return;
  const done = spawnSync('python3', [path.join(__dirname, 'harmonise/harmonise.py'), ...targets.map(t => path.basename(folder(t)))], { stdio: 'inherit' });
  if (done.status !== 0) throw new Error('the sprites are not harmonised (needs python3 with numpy, scipy and Pillow; --raw leaves it out)');
}

async function exportTarget(target) {
  const plug = target === 'shared' ? require('./export/shared.js') : require('./export/level_' + String(target).padStart(2, '0') + '.js');
  const out = folder(target), level = plug.level || Number(target), art = {};
  lib.clear(out);
  const { page, close } = await lib.openLevel(level);
  try {
    if (target !== 'shared') {
      const layout = await page.evaluate(n => JSON.parse(JSON.stringify(
        { lengthKL: window.BB_LEVELS[n].lengthKL, entities: window.BB_LEVELS[n].entities }, (k, v) => typeof v === 'function' ? undefined : v)), level);
      fs.writeFileSync(path.join(out, 'level' + target + '.json'), JSON.stringify(layout));
    }
    await lib.copySprites(page, plug.sprites, out, art);
    await lib.bake(page, plug.paint, out, art);
  } finally { await close(); }
  fs.writeFileSync(path.join(out, 'art.json'), JSON.stringify(art));
  const sounds = lib.copyAudio(plug.soundsIn, plug.music, out, target === 'shared' ? null : path.join(folder('shared'), 'audio'));
  console.log(path.relative(process.cwd(), out), 'art', Object.keys(art).length, 'audio', sounds);
}

/** Copies a package after checking that its art.json names files that are there. */
function addPack(target, name, src) {
  if (!/^[a-z0-9_-]+$/.test(name || '')) throw new Error('a package name is a-z, 0-9, _ and -');
  const art = JSON.parse(fs.readFileSync(path.join(src, 'art.json'), 'utf8'));
  const out = path.join(folder(target), 'packs', name);
  for (const [key, a] of Object.entries(art)) {
    if (!a.file || !fs.existsSync(path.join(src, a.file))) throw new Error(key + ': no file ' + a.file);
    if (!(a.w > 0 && a.h > 0) && !(a.x1 > a.x0 && a.y1 > a.y0)) throw new Error(key + ': needs w and h (pixels) or x0, x1, y0, y1 (KL)');
  }
  fs.rmSync(out, { recursive: true, force: true });
  for (const a of Object.values(art)) {
    fs.mkdirSync(path.dirname(path.join(out, a.file)), { recursive: true });
    fs.copyFileSync(path.join(src, a.file), path.join(out, a.file));
  }
  if (fs.existsSync(path.join(src, 'audio'))) fs.cpSync(path.join(src, 'audio'), path.join(out, 'audio'), { recursive: true });
  fs.writeFileSync(path.join(out, 'art.json'), JSON.stringify(art));
  console.log(path.relative(process.cwd(), out), 'art', Object.keys(art).length);
}

(async () => {
  if (args[0] === 'pack') { addPack(args[1], args[2], args[3]); harmonise([args[1]]); return; }
  if (args[0] === 'harmonise') { harmonise(args.slice(1)); return; }
  // Shared first: a level leaves out the sounds it has.
  const all = ['shared'].concat(fs.readdirSync(path.join(__dirname, 'export')).map(f => f.match(/^level_(\d+)\.js$/)).filter(Boolean).map(m => String(Number(m[1]))));
  const wanted = all.filter(t => !args.length || args.includes(t));
  for (const t of wanted) await exportTarget(t);
  harmonise(wanted);
})().catch(e => { console.error(e); process.exit(1); });
