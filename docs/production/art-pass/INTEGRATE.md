> **Director's choice (wins over the text below):** use the Level 1 tiles, the Level 3 bays and shaft, both cards, and opening stills
> 1 and 4 in `with-cast/` (captions 2 and 5). Do NOT use opening stills 2 and 3 (captions 3 and 4): the jug has torn orange scraps at its
> foot and the window scene loses the lamp and steam. Keep today's stills there. The moon repaint (docs/production/moon, coming)
> starts from these tiles. Check the iPad crossing of the shaft after wiring.

# Background and staging art: how to wire it

Everything is background only: no characters (except `with-cast/`, which uses the game's own sprites), no lettering. All of it was graded to the existing tiles and mocked on real frames: see `before-after.jpg`. Nothing has been run in the Xcode build yet. Paths below start at the repo root.

## 1. Level 1 wall: 9 tiles, straight overwrite, no code
Copy to `ButtonBobbin/Resources/Level1/packs/world/art/`, same names, same 660x718 PNG:

| Files | What is new | Where on the 16-tile loop |
|---|---|---|
| `wall_4.png` + `wall_5.png` | rail of copper pans | tile 4.4 to 5.4 |
| `wall_7.png` + `wall_8.png` | pantry door ajar | 7.9 to 8.7 |
| `wall_10.png` + `wall_11.png` | coat, apron, basket, broom | 10.5 to 11.2 |
| `wall_13.png` + `wall_14.png` | plate rack, onions, herbs | 13.5 to 14.3 |
| `wall_15.png` | glass cupboard with a cracked pane | 14.9 to 15.8 |

- **Copy all nine together**: some pictures cross a join. One tile is 5.3636 KL of wall, the wall moves at half camera speed, so tile n comes round every 171.6 KL of camera travel.
- Still 16 tiles. `wall_3` and `wall_12` (the sack shelves in `Level01Painter.sackShelves`) are untouched. Joins measure the same as before (mean step 2.5 of 255).
- This is the only copy in the repo. `tools/art/world_pack.py:101` rebuilds the tiles from the old source paintings, so re-copy these nine after running it.
- Checked on five iPhone and three iPad frames.

## 2. Level 3 wall: 7 new bays
1. Copy `wall3_pans, _door, _range, _clock, _rack, _coats, _cupboard.jpg` (720x720) to `ButtonBobbin/Resources/Level3/packs/stove/wall/`.
2. In `ButtonBobbin/Resources/Level3/packs/stove/art.json` add one entry each, same numbers as `wall3_planks`:
   `"wall3_pans": {"file": "wall/wall3_pans.jpg", "x0": 0, "x1": 5.832, "y0": 0, "y1": 5.832}` (and the other six).
3. In `ButtonBobbin/Game/LevelPainters/Level03Painter.swift` replace `bays` with:
```swift
static let bays = ["pantry", "pans", "crocks", "range", "nook", "coats", "pantry", "rack", "hearth", "cupboard", "crocks", "planks",
                   "door", "hearth", "pans", "nook", "coats", "pantry", "clock", "planks", "hearth", "rack", "crocks", "planks"]
```
Only `planks` slots changed and every new bay is exactly as wide, so all three hearths stay where they are behind the fights. Camera ranges on iPhone: pans -4..33 and 196..233, range 25..62, coats 57..94 and 228..265, rack 90..127 and 305..342, cupboard 122..159, door 163..200, clock 261..298.

Resources are folder references in `project.yml`, so the new files need no project change. Checked on one real frame (the butter counter, plate rack) and as a wall-only strip.

**Exporter:** `tools/export/level_03_art.py` rewrites the whole `art.json` (line 507). Add the seven entries and the new `shaft3` there too, or the next export drops them.

Cost: seven 720x720 textures, about 15 MB uncompressed in all.

## 3. Level 3, the black gap right of the boss (x 322 to 334)
This gap is the dumbwaiter shaft the toast slice bridges after the fight, so it stays open for play; it is now drawn as an oak-framed brick shaft, with rope and pulley.
1. Overwrite `ButtonBobbin/Resources/Level3/packs/stove/wall/shaft3.jpg` with `shaft3.jpg` (1536x864).
2. In the same `art.json` change `shaft3` to `"x0": 0, "x1": 12, "y0": -1.3, "y1": 5.45` (was `"y1": 0`). **Both or neither**, or it is squashed.
3. No code: `s.baked("shaft3", "shaft3", dx: 322, z: 1)` stays.

On iPad the fight camera stops at x 322 exactly (`arenaW`), so the shaft shows only when crossing afterwards. That crossing was not mocked: check it, and a high jump at x 322 to 334 (above y 5.45 the plain wall shows again over the lintel).

`tools/export/level_03_art.py:468` still writes the old shaft (see the exporter note above).

## 4. Opening: captions 2 to 5
The opening already has six stills with the cast painted in (`Resources/Shared/packs/ui/art/opening_0..5.jpg`), contrary to the brief. So a bare plate must not overwrite them, or the characters vanish.

- **Ready to drop in:** `with-cast/opening_1..4.jpg` (1950x900) over the same names in `ButtonBobbin/Resources/Shared/packs/ui/art/`. Same size, no data or code change.
- **Bare plates:** `opening_bg_1..4.jpg` (1950x900): clock, cream jug, window, door with light under it.
- **Recipe:** `opening.py` replaces `tools/ui_art/opening.py`; put the plates in `tools/ui_art/plates/`. Captions 1 and 6 in it are unchanged.

Captions 1 and 6 stay as they ship: the new hearth and climb plates are not better than the current stills. They are in `../spare/` if wanted.

Mean brightness, old to new: 2: .183 to .162, 3: .258 to .208, 4: .195 to .191, 5: .189 to .198. The jug still is the boldest light in the set; it was toned down so white Bobbin stays clear.

The cast keeps to the middle 960 of 1560, which is what an iPad shows.

## 5. Cards
`card_curtain.jpg` and `card_boss.jpg` (1536x864). Copy to `ButtonBobbin/Resources/Shared/packs/ui/art/` and add to `packs/ui/art.json`:
`"card_curtain": {"file": "art/card_curtain.jpg", "w": 1536, "h": 864, "ref": 0, "ax": 0, "ay": 0, "box": 0}` (and `card_boss`).

**Title and Freed! cards**, `ButtonBobbin/Game/Scene/CardLayer.swift`: give `drawFrame` a picture name and, straight after the `cardbg` fill, add
```swift
private func drawFrame(_ plate: String) -> CGRect {
    ...
    let p = assets.art(plate), cover = max(Double(w) / p.w, Double(h) / p.h)
    place("cardplate", p.texture, hud, x: w / 2, y: h / 2, w: p.w * cover, h: p.h * cover, z: 200.2)   // under the side strips (200.5) and frame (201)
```
Title card: `drawFrame(game.level.id == 3 ? "card_boss" : "card_curtain")` (later acts: add their boss levels). Freed!: `drawFrame("card_curtain")`. The plate is opaque, so the game no longer shows through the card.

**Level Clear**, `ButtonBobbin/App/Screens/MenuKit.swift`: add `var backdrop = "bg_window"` to `MenuScreen`, use it in `UIArt.image(backdrop)` (line 188), and in `ResultsView.swift` pass `backdrop: "card_curtain", dim: 0.15`. Other menus do not change.

Contrast against the brightest 1% behind the words: cream 7.6:1 and gold 5.5:1 on the curtain, 8.3:1 and 6.0:1 on the boss card. 

## Style note
The new wall pieces are a close match, not the same hand: slightly crisper than the first paintings when seen still at full size.

## Origin
Figma image generation (16 pictures, AI credits of the signed-in team), Adobe generative expand (sides of the opening plates), then Pillow grading. Ask the owner if store or credits text has to declare AI-made art.
