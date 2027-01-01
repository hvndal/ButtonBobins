# Art/Pack

Complete Cuphead-style + 1940s Disney Pinocchio art pack for Button & Bobbin: The Midnight House. **272** listed assets, **204** transparent sprite cutouts, 14 contact sheets, and 1930s cel-filter shaders. Inventory: `MANIFEST.json`. Existing `Art/Reference/` and `Art/Gen/` are unchanged.

## Folders (272 assets)

| Folder | Count | Contents |
|---|---|---|
| `01_characters/` | 10 | Button, Bobbin, rider motion sheets; Count Cobweb and Mrs. Brewster |
| `02_enemies_bosses/` | 12 | Early enemy and boss motion sheets |
| `03_living_props/` | 16 | Living level props, Acts I–V |
| `04_level_art/` | 20 | Earlier backdrop / midground / platform / foreground slices, Acts I–V. Also `filtered/` (5 cel-filtered backdrops) and `foreground_transparent/` (5 keyed frames) |
| `05_fx_pickups/` | 10 | Micro-juice FX and pickup sheets |
| `07_pinocchio_levels_part1/` | 24 | 1940s Pinocchio gouache/watercolor level pieces, Acts I–III |
| `08_pinocchio_levels_part2/` | 24 | Same treatment, Acts IV–V, Geppetto clockwork rooms, bonus rooms |
| `09_more_button_bobbin/` | 24 | Expanded Button & Bobbin Chip 'n' Dale + Cuphead motion sheets |
| `10_weapons_throwables/` | 24 | Weapons, throwables, special attacks |
| `11_bosses_part1/` | 24 | Multi-phase boss sheets, Acts I–III |
| `12_bosses_part2/` | 24 | Act IV Jester, Count Cobweb, Old Tock, Mrs. Brewster, Mother Cat, Cuckoo Helper |
| `13_enemies_expanded/` | 24 | Expanded enemy roster, Acts I–V |
| `14_clocks_props_fx_expanded/` | 24 | Geppetto clocks, animated props, extra micro-juice FX |
| `15_canon_bosses_bonus/` | 12 | Canon bosses: Ol' Crackle, Snip & Snap, The Mangle |

`06_filter/` holds the shaders and offline filter (`cel_filter_v2.py`, `cel_filter_webgl.glsl`, `CelFilter.fsh`, `filter_showcase_v2.png`). It is not counted in the 272.

## Transparent cutouts (204)

`transparent_sprites/` holds keyed PNG cutouts named `<folder>__<sheet>_transparent.png`. Coverage: characters, enemies, living props, FX, expanded Button & Bobbin, weapons, bosses, expanded enemies, clocks/props/FX, and canon bosses. Level art is not in this set; use `04_level_art/foreground_transparent/` for the earlier foreground frames. `cutout.py` is the border flood-fill tool that produced the first batch (grey sheets).

## Pinocchio 1940s gouache level art

`07_pinocchio_levels_part1/` and `08_pinocchio_levels_part2/` are the painted multiplane level pieces: far plates, hearths, midgrounds, platform kits, hanging set dressing, Hush variants, Geppetto clock rooms, and six bonus rooms. Prefer these over the earlier `04_level_art/` slices when dressing Acts I–V.

## Contact sheets

`contact_01_*.png` through `contact_13_*.png` (14 files, including a filtered level-art preview) are the browse sheets for each group.

## Wiring the 1930s cel filter

**Browser playtest (`web-playtest`)** — `Art/Pack/06_filter/cel_filter_webgl.glsl`

The playtest draws with Canvas 2D. Overlay a second canvas (`pointer-events: none`), upload the game canvas each frame with `texImage2D`, and draw a full-screen quad with this fragment shader. Pass `u_time` in seconds (quantize to ~15 fps so grain shimmers) and `u_strength` (`1.0` matches `cel_filter_v2.py`). If WebGL is missing, fall back to CSS `filter: sepia(.18) saturate(1.2) contrast(1.08)` plus a vignette and a faint noise tile. Full notes are in the shader header.

**iOS SpriteKit (`ButtonBobbin`)** — `Art/Pack/06_filter/CelFilter.fsh`

Copy `CelFilter.fsh` into the Xcode target (SpriteKit loads shaders by filename). Put scene content under one `SKEffectNode` with `shouldRasterize = true`, assign `SKShader(fileNamed: "CelFilter")`, and set uniforms `u_strength`, `u_time`, and `u_size`. Update `u_time` in `update(_:)`. Full notes are in the shader header.

Offline preview: `python3 Art/Pack/06_filter/cel_filter_v2.py input.png output.png --strength 1.0`.
