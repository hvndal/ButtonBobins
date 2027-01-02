# Wall bays for Acts II to V, and velvet plates

Mocked at real scale (`sheet.jpg`) with the kittens; not run in the Xcode build. All pictures in this folder may go in the public repo: the stock is repainted under our own drawing, light and props, and no clean pattern can be lifted out. **Never commit `private/`** (stock originals, scripts, trailer clip).

## 1. Walls: 8 bays, no backdrop code needed
720x720 JPG, 5.832 KL square, full height of the view, same as the Level 3 bays.

| File | Act, levels | What it shows |
|---|---|---|
| `wall_act2_a.jpg` | II Sewing Room, 4 and 6 | plum damask, torn to lath; peg rail with cloth, scissors, spools |
| `wall_act2_b.jpg` | II | planks, pinned cutting patterns, shelf of cloth, buttons, spools, lace |
| `wall_act3_a.jpg` | III Waterworks, 7 and 9 | teal tile, copper pipes, valve, bare brick, water glow |
| `wall_act3_b.jpg` | III | brick over worn tile, lantern, chains |
| `wall_act4_a.jpg` | IV Parlour/Nursery, 10 and 12 | oxblood damask, gilt frames, panelling |
| `wall_act4_b.jpg` | IV | night-blue floral paper, snow window, drapes |
| `wall_act5_a.jpg` | V Attic, 13 and 15 | boards, beam, gears, bell, cobweb |
| `wall_act5_b.jpg` | V | brick, round clock window, beam |

1. Copy an act's two files to `ButtonBobbin/Resources/Level<N>/wall/` for its Stage and Boss levels. Levels 4 to 15 are still empty stubs in the Swift app, so nothing shows until each level is built.
2. In that level's `art.json` (now `{}`):
```json
{"wall_0": {"file": "wall/wall_act2_a.jpg", "x0": 0, "x1": 5.832, "y0": 0, "y1": 5.832},
 "wall_1": {"file": "wall/wall_act2_b.jpg", "x0": 0, "x1": 5.832, "y0": 0, "y1": 5.832}}
```
Checked in the code: `LevelPainter`'s default backdrop is `drawWall()`, which loops every `wall_N` it finds, and `Assets.swift` reads a level's own `art.json` with paths from that folder. More bays: add `wall_2` and so on.

**Climb levels (5, 8, 11, 14): not made for these.** `drawWall()` only scrolls sideways, so the panelling would hang still on screen while the kittens climb.

Each bay carries half a timber post at both sides, so any bay joins any other **of the same act**, in any order. Do not add the Level 3 `wall3_post` on top.

Measured:
- Mean luma .114 to .127 (kitchen planks .118, limit .18). Near-neutral pixels 0.1% or less.
- Joins: the same step for a-a, a-b, b-a and b-b, close to ordinary grain.
- Kittens against the wall: about 5 to 7.5 times brighter on the floor; in a sweep over both bays at four heights, never under 2.1 times (limit 2). White Bobbin against the brightest 5% near them: 1.9 at worst.

Two bays repeat about every 23 KL of camera travel, so a long level will want a third and fourth.

## 2. Plates: overwrite, same names, sizes and alpha
Copy to `ButtonBobbin/Resources/Shared/packs/ui/art/`:
- `ui_panel.png` (300x300), `ui_panel_pocket.png` (620x260), `ui_strip_caption.png` (520x96), `ui_strip_hint.png` (880x128), `ui_strip_opening.png` (1200x150). The grey lumpy inside is now dark aubergine velvet; grey stays the Hush's. Darker than before, so text contrast goes up. **This changes the colour of every menu panel, and the owner has been shown it: use it.** The strips are drawn whole, never stretched. `ui_panel` repeats every 128 px to fit the tiled 9-slice in `MenuKit.swift`.
- `card_curtain.jpg`, `card_boss.jpg` (1536x864): velvet folds and printed-paper grain. These **replace the two in `polish/art/final/`**; wire them as its INTEGRATE.md section 5 says. Text contrast, old to new: curtain cream 6.4 to 6.5 and gold 3.55 to 3.6, boss cream 8.4 to 8.5 and gold 4.7 to 4.7. This counts the brightest 1% of the whole middle of the card with an assumed gold (#e0b04a), so it is stricter than the 7.6 and 5.5 in the earlier art notes; compare old with new, not with those.

If a build script writes these PNGs, re-copy after running it.

## 3. Trailer only, not for the repo
`private/film-dust_1080x1920_screen.mov`: 1080x1920 ProRes 422 HQ, 29.97 fps, 12 s, loops. Lay it over the cut in **Screen** mode at 35 to 60%.
