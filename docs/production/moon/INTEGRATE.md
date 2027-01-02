# Painted moon and moonlight: how to wire it

Paths inside this folder match the repo, except `do-not-copy/`. Base: commit 48712f1 of `claude/festive-noether-kynuml`, plus the newer wall tiles in `polish/art/final`. See `before-after.jpg`. Checked only as composites on real screenshots: nothing was built or run, and the Swift below is not compiled.

Version chosen: **fan**. Its edges all point back at the moon, it starts past the window frame, and it has one faint bar shadow. Tried and dropped: **wide** (softer, the bar shadow disappears) and **pool** (a glow beside the frame with no direction; judged on today's walls only).

## 1. Moon: copy over, no code. Can ship alone

| File | Base it was painted on |
|---|---|
| `ButtonBobbin/Resources/Level1/packs/world/art/wall_0.png`, `wall_9.png` | repo (not in the polish set) |
| `docs/production/artfix/staging/group0/wall/wall_00.png`, `wall_09.png` (same pixels) | repo |
| `ButtonBobbin/Resources/Shared/art/bg_window.png` and `web-playtest/assets/art/bg_window.png` | repo |
| `ButtonBobbin/Resources/Level2/packs/sink/sinkwall_3_0.jpg` to `sinkwall_3_3.jpg` (**all four**, the moon bleeds over the joins) | repo |
| `ButtonBobbin/Resources/Shared/packs/ui/art/opening_3.jpg` | repo (the newer opening 3 was not chosen) |

- Do not copy the polish `opening_3.jpg` or its plate after this, or the old picture style comes back.
- Left as they are: `ui_title*.jpg` and the title plates (already a flat painted crescent), and `wall_spools.webp` (browser only, painted). Level 3 bays (old and new) and the cards were checked by eye: no moon.
- `g0scripts/build.py` and `tools/export/level_02_art.py` read `web-playtest/assets/art/bg_window.png`, so they pick up the new moon. `tools/art/world_pack.py` and `tools/ui_art/opening.py` build from the old source paintings: copy these files again after running them.
- The browser test pictures in `web-playtest/tests/screenshots` still show the old moon; `run.js` writes them again when run.

## 2. Moonlight: only with the lighting recipe

Copy `docs/production/tone/lighting/` over the same folder:

- `textures/light_shafts.png` (512x221) and `textures/floor_panes_x2.png` (512x32): same names and sizes.
- `walls_act1/`: 13 wall tiles and 3 arena tiles. `wall_03`, `wall_06` and `wall_12` did not change. `wall_00` and `wall_09` are baked from the new moon tiles above; 04, 05, 07, 08, 10, 11, 13, 14, 15 from the **polish** tiles; 01 and 02 from the repo. `arena_0..2` use 09, 15 and 08.
- `scripts/beam.py`, `paint.py` and `light_art.py` are new, `bake_walls.py` is changed. To bake again: `python3 bake_walls.py <folder with wall_00..15.png> <out folder>`. **Without the polish wall tiles, bake again from the repo tiles**, or the relit room shows pans and coats that the plain one does not.
- `scripts/textures.py` still writes the old two pictures. Run `light_art.py <textures folder>` after it. `light_panes_wall.png` is not used by the recipe and was left alone.
- `recipe/Light.swift` and `recipe/tone_light.json`: only the lines below differ.

**tone_light.json**
```
{ "kind": "shaft", "tile": 0.21, "alpha": 0.15 }   ->   { "kind": "shaft", "tile": 0.948, "alpha": 0.05 }
{ "kind": "shaft", "tile": 9.21, "alpha": 0.15 }   ->   { "kind": "shaft", "tile": 9.918, "alpha": 0.05 }
```

**Light.swift, `case "shaft"`** (the other lines stay)
```swift
let sw = tw                                                        // was 2.15 * tw
n.blendMode = .add; n.color = Ink.rgb(0x9aa6ff); n.colorBlendFactor = 1   // was 0xa9c4ff
```

**Counter light.** The recipe gave no position for `floor_panes_x2`. It has to follow the wall (half camera speed), so add this at the end of `drawFloor`, inside Level 1 only:
```swift
if game.level.id == 1 {
    let a = assets.art("wall_0"), tw = a.x1 - a.x0                 // KL
    for (i, l) in t["tone.light.level1"].list.enumerated() where l["kind"].str == "shaft" {
        let x = game.camX * 0.5 + (l.d("tile") + 0.170) * tw       // world KL
        if x >= x0 && x + 1.079 * tw <= e.x1 { floorLight("\(key).moon\(i)", "floor_panes_x2", x0: x, x1: x + 1.079 * tw, top: e.y1, h: 0.27) }
    }
}
```
It is skipped where it would hang over a pit, so it can pop at a counter's end: look at that once.

**No sway.** Delete `swayShaft(n, seed: i)` from `shaders/INTEGRATE.md` (the "Shaft sway" row and the line in the code block). `swayShaft` in `ShaderPack.swift` can go.

**RECIPE.md**: "Moon shafts": about 0.4 screen each instead of 0.8. `cost.py` and the proof scenes still draw the old beams.

## 3. Measured

- Level 1 and menu pictures: nothing changed outside the upper panes (pixel exact). JPEGs were saved again with their own quality settings.
- The moon is pale ivory and brighter than before: mean 193 in `wall_0` (was 160). Bobbin's white is about 225 in the game frame, so he still stands out, by less than before. In Level 2 it stays dimmer, because that wall caps its highlights.
- Light on the wall is about a third of the plan, in the bake and in the quad. Zero light on glass and frame.

## 4. Look at these in the build

- The arena tiles were looked at on their own, not on a game frame. There (`arena_0..2`) the window panes on the wall are much weaker than planned and now slant from the moon. If the boss looks lost, raise the `1.0` in the `beam.panes` line of `bake_walls.py`.
- With today's unlit walls the new beam is almost invisible; it is tuned for the relit ones.
- On an iPhone the jump buttons cover much of the beam when the window is at the right.
