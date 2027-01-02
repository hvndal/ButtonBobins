  // Group 1 art. Paste into tools/export_swift_assets.js AFTER the `for (const [name, b] of Object.entries(baked))` loop and
  // BEFORE art.json is written, so it also overrides the painted 'mill' and 'set_shaker_asleep'.
  // First copy staging/group1/{fx,hud,baked,art}/* and art_fragment.json into one flat folder, web-playtest/assets/swift-art/.
  // Do not overwrite web-playtest/assets/art/{cog,cog_edge,ribbon}.png: tools/slice_a.py (lines 48-50) writes them.
  const extraDir = path.join(WEB, 'assets/swift-art');
  const extra = JSON.parse(fs.readFileSync(path.join(extraDir, 'art_fragment.json'), 'utf8'));
  for (const [name, e] of Object.entries(extra)) {
    const src = path.join(extraDir, path.basename(e.file));
    fs.copyFileSync(src, path.join(OUT, e.file));
    art[name] = e;
  }
