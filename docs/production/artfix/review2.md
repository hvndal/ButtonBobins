# Button & Bobbin: design director re-review of the fixed art (review 2)

Follows `/tmp/claude-0/s/310881475680/scratchpad/artfix/review.md`. All asset paths are under `/tmp/claude-0/s/310881475680/scratchpad/artfix/staging/`. My check composites and scripts are in `/tmp/claude-0/s/310881475680/scratchpad/artfix/dd_scripts/r2/`.

## 0. Status

- Every verdict rests on Python composites looked at by eye. Nothing was seen in the Swift app or in motion. Each integration step still needs a simulator capture.
- Nothing in the repo was touched. I changed no staged asset; this pass only judges.
- The changed-file set was taken from the fixers' own hash lists (`dd_scripts/g0/hash_before.txt` / `hash_after.txt`, `dd_scripts/g12/before.sha1` / `after.sha1`). It matches the fix reports. `title_screen_nosub.png` itself did not change; only its strip size in the manifest and the new `title_overlay.png`.
- Result: 27 changed or new asset files re-reviewed (16 in group 0, 2 in group 1, 9 in group 2), all 27 ACCEPT. Two files with unchanged pixels (`mill.png` toss size, `title_screen_nosub.png` strip size) are accepted on their manifest changes. The held-gun table is split by aim: 3 aims accepted as interim, straight down and flutter rejected, up on hold. 1 removal confirmed (`icon_time`), 1 deletion confirmed (`wall_farshelf`). Review 1's other ACCEPT, DROP and HOLD rows stand.
- Line numbers in the manifests came from a working tree with another agent's uncommitted edits, and the three manifests record different heads. Use the quoted search strings below, not line numbers.

## 1. Group 0 verdicts (`group0/`)

| File | Review 1 | Now | What I saw |
|---|---|---|---|
| counter_strip.png | FIX, blocking | ACCEPT | Tiled three times at the engine's own period (1000 px, the 5 px wrap padding skipped) at 3x: every tile is full width, joints and the drawer stile meet, no step (`r2/seam2.png`). A test that tiles the whole 1010 px file shows a doubled joint; that is the padding, so the code must keep skipping it. |
| counter_cap_left.png, counter_cap_right.png | ACCEPT, rebuilt | ACCEPT | Both join the new strip with no step in tile row or drawer face. The caps end 17 px higher than the strip (cap art stops at y 161, the strip's dark skirt runs to 178), so a small notch shows under each cap unless `counter_under.png` or the dark fill is drawn behind it. Code note, not an art fault. |
| drawer_floor_strip.png | ACCEPT, contrast note | ACCEPT | Contrast is lower; the cast and the cutlery now sit above it in value. |
| wall/wall_05.png | FIX | ACCEPT | Plain planks with a dark upright, no plaster streak. |
| wall/wall_10.png | FIX | ACCEPT | Streak is mirrored and moved; beside wall_01 it no longer reads as the same stamp. |
| wall/wall_14.png | FIX | ACCEPT | Plain planks with a beam shadow. Side by side, 05, 08, 14 and 15 are four different tiles (`r2/walls6.png`). |
| drawer/drawer_0.png to drawer_6.png | REJECT | ACCEPT | The flat navy band is gone: planks and rail run to the top. Inked spoons and forks lie on the back rail, one or two per screen, the painted spoons hang high as dressing, the end wall and fade are kept. It is still the plainest, darkest stretch of the level; acceptable as a drawer interior, and the item in section 5 would lift it. |
| gate_door.png | REJECT | ACCEPT, simulator check | Seen whole (`r2/gate.png`): 13 rows at the counter's scale, graduated, two split rows, cream tile cap, plinth. Reads as a tallboy that belongs to the counter. It is still regular; if it looks stamped in the simulator it goes to the human list (cupboard door, direction D8). |
| sack_far.png | new | ACCEPT | Sits on the painted hearth shelf with the wall grade. See ruling 2.1. |
| wall_farshelf.png | REJECT | Deleted, confirmed | File is gone from staging and from the manifest. |

### 2.1 Ruling: inked objects in the background layer

The sack and the drawer cutlery are inked objects the player cannot touch, which is what I rejected the far shelf for. I accept both here, for these reasons:
- The sack is the boss showing himself before the fight, so it should draw the eye. With the wall grade it sits at about the value of the lit lantern beside it, not at the cast's value. If it reads as a pickup in the simulator, darken it about 15 percent; do not remove the outline.
- The cutlery is baked into the back tiles at wall density and value, lower than any ledge. It must stay below the ledges in brightness. If testers try to stand on it, it comes out.

### 2.2 Open point for Herman: sack size

`sack_far.png` is about 1.15 x 1.29 KL. Tuning `combat.sack.slump` says 3.2 x 2.3 KL. The art cannot be drawn at 3.2 KL (it would be upscaled about 2.8x). Either the tuning box becomes the art's size or a larger sack is drawn. Tuning was not changed.

## 2. Group 1 verdicts (`group1/`)

| File | Review 1 | Now | What I saw |
|---|---|---|---|
| baked/set_shaker_asleep.png | REJECT | ACCEPT | The coral dashed arc is gone; web, jar and tile base are intact (`r2/s3.png`). |
| fx/stars.png | FIX | ACCEPT | The swish is paper cream. No pixel is near white (0 of 31,281 opaque pixels above 235 in all channels). |
| baked/mill.png (toss) | FIX | ACCEPT | Pixels unchanged. Toss box is 0.85 KL in the manifest, under the 0.9 cap. |
| manifest `held_gun`, aim fwd | was "across Button's neck" | ACCEPT, interim | Behind the pair, cap forward past Bobbin's head. Nothing crosses a face. Reads as a cannon on Bobbin's back. |
| manifest `held_gun`, aim fwdUp | | ACCEPT, interim | Shaker rises from behind the thimble. Odd but clear, and the flash is fully visible. |
| manifest `held_gun`, aim fwdDown (airborne rider frames) | | ACCEPT, interim | Cap and flash are visible in front of Button's nose. |
| manifest `held_gun`, aim down | | REJECT | The jar stands upright behind both heads and the flash lands on Button's cheek, half hidden by his face (`r2/down1.png`). It reads as a shot coming out of Button's head. For straight down, do not draw the shaker; draw the flash and the shot from below the pair's feet. |
| manifest `held_gun`, aim up | | HOLD | No preview shows the up rows. Do not wire them until one composite exists. |
| manifest `held_gun`, flutter frames (all aims) | | REJECT | While fluttering, a shaker larger than Bobbin's body floats above Button's paws with no grip, and on the down aims the flash is hidden behind Button (`r2/down2.png`). Hide the shaker during flutter; keep the flash and shots. |

### 2.3 Ruling: shaker length and layering

The fixer went beyond the brief in two ways. I accept both, and both go to Herman:
- Length 0.53 KL instead of about 0.41. About a third of it is hidden behind the pair, so the visible part is near the old size. Cost: 1.25x native on a large iPad, exactly at the ink cap.
- Drawn behind the pair (z 19.2), with the flash and fresh shots also behind. This is the only way to stop the gun crossing a face without rider frames. Cost: three code changes (section 4, step 5).

This is still an interim hold. No paw grips the gun. The real fix is on the human list.

## 3. Group 2 verdicts (`group2/`)

| File | Review 1 | Now | What I saw |
|---|---|---|---|
| panel_9.png | FIX | ACCEPT | Paper grain is visible at 1x; the face no longer reads as flat black. |
| panel_pocket.png | FIX | ACCEPT | Same. |
| strip_caption.png, strip_hint.png, strip_opening.png | FIX | ACCEPT | Same. |
| button_9_normal.png | FIX | ACCEPT | Same grain as the panels. See ruling 3.1. |
| button_9_disabled.png | FIX | ACCEPT | Normal face at 45 percent alpha, no grey. On a panel the face nearly matches the panel, so the state is carried by the dimmer border and the label: draw the label at 45 percent too. |
| touch_throw.png | FIX | ACCEPT | Teal button as drawn. Reads as live beside the other discs. |
| title_screen_nosub.png + strip 1018 x 162 at (1009, 437) | FIX | ACCEPT, interim | The strip covers the clone-stamp repair. Fixed size for every language. |
| title_overlay.png | new | ACCEPT, interim | Puts the wordmark bottoms and Button's ear tips back over the strip. The strip is tight under the wordmark and touches the "n" of Bobbin; acceptable until a display face is chosen, then re-check the longest subtitle. |
| icon_time.png | REJECT | Removed, confirmed | Gone from files, manifest and preview. The Time row shows its label only. |

### 3.1 Ruling: grain mismatch

`button_9_normal` now has stronger grain than `button_9_pressed`, `plaque_blank` and the room cells. Accepted as is. Pressed is a brown face seen for a moment, and the plaque and room cells never sit on a panel next to a normal button at the same size. If the title plaque looks flatter than the buttons under it in the simulator, give `plaque_blank` the same grain pass.

## 4. Final integration list (accepted assets only)

Not on this list: review 1's DROP rows (`group1/hud/icon_flick.png`, `group1/hud/icon_pepper.png`, `group2/hud_ribbon_missing.png`, `group2/health_bell.png`, `group2/icon_cogs.png`, `group2/icon_ribbons.png`), all of `group1/later/` (HOLD), and the rejected held-gun rows. `icon_flick` and `icon_pepper` are still in `group1/art_fragment.json` and the dropped group 2 files are still in `group2/manifest.json`: remove them before export.

Route for all groups (review 1, ruling 6): one block in `tools/export_swift_assets.js`, after the baked loop and before `art.json` is written, based on `group1/export_block.js` (untested; run on a copy and diff `art.json`). Files copied by hand are overwritten at the next export.

Manifests: `group0/manifest.json` (key `pieces`, fields `anchor`, `plug`, `code`), `group1/manifest.json` (key `assets`, field `plugs_in`; key `held_gun`), `group2/manifest.json` (key `assets`, fields `anchor`, `plug`).

### A. Drop-in (same key, same box, no Swift change expected)

| Step | Assets | Plug-in point |
|---|---|---|
| 1 Wall | `group0/wall/wall_00.png` to `wall_15.png` | Export block: for i in 0..54 set `art['wall_' + i].file` to `wall_(i % 16)`, keep each box. Swift reads `assets.art("wall_0")` onward in `GameScene.swift`; export search string `shot('wall_' + i`. |
| 2 Drawer back | `group0/drawer/drawer_0.png` to `drawer_6.png` | Same names as `baked/drawer_N.png`. Swift `assets.has("drawer_\(i)")`; export `shot('drawer_' + i`. |
| 3 Ledges | `group0/ledge_saucerA.png`, `ledge_saucerB.png`, `ledge_dresser.png`, `wall.png` | Same names in `baked/`. Swift `baked(key, "ledge_" + e.id`, `baked(key, "wall", dx: e.x0`; export `shot('ledge_' + e.id`. |
| 4 Pickups | `group1/art/cog.png`, `cog_edge.png`, `ribbon.png`, `group1/baked/set_shaker_asleep.png` | Same keys and sizes through the export block. Do not overwrite the web slicer outputs. |

### B. Needs code

| Step | Assets | Plug-in point and change |
|---|---|---|
| 5 Floor | `group0/counter_strip.png`, `counter_under.png`, `counter_cap_left.png`, `counter_cap_right.png`, `drawer_floor_strip.png` | `GameScene.swift` `private func drawFloor`, `assets.art("counter_strip")`. Set art.json `counter_strip` w=1010 h=178 (period 1000, 5 px padding skipped). Remove the `floorI` line and the `floor`/`floorK` and plum `drawerTop` fills; `counter_under` takes their place and must also run behind the caps. Start tiling at the floor's own x0 so the caps meet (left cap at floor x0 = 340, right cap at x1 = 332.4, either side of the tea bath). Key switch to `drawer_floor_strip` for floor x < 46. |
| 6 Shadows | `group0/shadow_contact.png`, `shadow_contact_warm.png`, `shadow_band.png` | `private func drawPlayer` and browser `function contactShadows`. Only after Herman's OK on derived pieces. |
| 7 Gate | `group0/gate_door.png` | Replaces the fills in `private func door(` (entity id gate); browser `drawDresserDoor`. Anchor: png bottom-left = (gate x0, y0). Body is 1.34 KL on a 1 KL collision box and overhangs behind the gate. |
| 8 Far sack | `group0/sack_far.png` | `private func drawSlump`: draw as a child of the wall layer at the manifest's `wall_anchors` (tile 12 hearth lower shelf, tile 3 pantry middle shelf), bottom centre on the shelf, keep the fade. Blocked on the size decision in 2.2. |
| 9 Shots and effects | `group1/fx/shot_flick_1..4`, `shot_flickex_1..4`, `shot_pepper`, `muzzle_1`, `muzzle_2`, `muzzle_pepper`, `puff`, `puff_pepper`, `cloud_1`, `cloud_2`, `dust_1..4`, `dash_1..4`, `collect_1..4`, `tell`, `stars` | `drawShots` (replaces `assets.disc` shot discs, rotate to the velocity), the muzzle block, `burst()`, the cloud block, the dust block, `drawPlayer` while `purr.dashLeft > 0`, `ring()`, bunny `startleF` and boss tells, stunned and knocked states. Details per file in `plugs_in`. |
| 10 Impacts | `group1/fx/hit_1..4`, `break_1`, `break_2`, `breakex_1`, `breakex_2` | Needs a new impact and shot-death event in `Core/Combat.swift` `shotsTick`. Without it hits stay silent. |
| 11 Held gun | `group1/baked/mill.png` with `held_gun` rows fwd, fwdUp, fwdDown for rider frames only; `group1/fx/bell.png` | `drawPlayer` mill block. Store the last shot's aim on the player (`Combat.spawnShot` does not today); draw gun, flash and fresh shots behind the pair; apply the render-only shot offset. Hide the shaker for straight down, for flutter, for hurt, carry, panic and victory. Toss at 0.85 KL. Bell on the scarf knot. `set_shaker_empty.png` after `game.millEver` if wanted. Say "interim hold" in the progress note. |
| 12 HUD | `group2/hud_cog.png`, `hud_ribbon_found.png`, `group1/hud/ribbon_dim.png`, `group2/hud_purr_0..5.png`, `hud_pad.png`, `strip_caption.png`, `strip_hint.png` | `private func drawHud()`: `label("cogs")`, `fill("cogbar0")`, the `fill("rib` slots, `label("purr")` and `fill("pip`, `fill("hudbg")`, `fill("capbg")`, `label("hint")`. Move HUD and controls outside the film-filter node in the same step. |
| 13 Touch controls | `group2/touch_jump.png`, `touch_throw.png`, `touch_headbutt.png`, `touch_swap.png`, `touch_pause.png`, `touch_stick_ring.png`, `touch_stick_knob.png` | `Controls.swift`: `let items:`, `let disc = SKSpriteNode`, `pause = SKSpriteNode(color`, `ring.texture =`, `knob.texture =`. Opacity 0.85, inert 0.45. |
| 14 Cards and menus | `group2/frame_9.png`, `frame_ornament_top.png`, `panel_9.png`, `panel_pocket.png`, `pocket_select.png`, `pocket_flick.png`, `pocket_pepper.png`, `strip_opening.png`, `button_9_normal.png`, `button_9_pressed.png`, `button_9_disabled.png`, `room_9_open.png`, `room_9_locked.png`, `icon_lock.png`, `icon_hits.png` | `GameScene.swift` `private func drawCard()` (`label("t3")`, `label("t4")`, `fill("opbg")`); `Menus.swift` `private struct Brass`, `private struct MenuCard`, `struct PauseView`, `struct ResultsView`, `private func room`. Frame inset by the safe area, black outside. Results rows use `hud_cog`, `hud_ribbon_found`, `icon_hits`; Time has no icon. |
| 15 Title | `group2/title_screen_en.png`, `title_screen_nosub.png`, `title_overlay.png`, `plaque_blank.png` | `Menus.swift` `struct TitleView`. Draw order: background, strip (1018 x 162 centred at (1009, 437) in the 1936 x 1152 image), `title_overlay` (top left at (470, 340), same scale), subtitle text from strings. Only after Herman agrees to REF 10. |

No slot yet: `group0/shelf_cap_left.png`, `shelf_mid.png`, `shelf_cap_right.png` (accepted; no Level 1 entity uses the three-slice shelf).

## 5. Art a human must draw

In order of how much it would improve what the player sees:
1. Held Pepper Mill, and rider frames with Bobbin gripping and aiming it in all six directions, plus flutter frames. Until then the gun has no grip, and down aim and flutter show no gun.
2. Old Sack boss. A far sack at the tuning size (3.2 x 2.3 KL) if that size is kept.
3. Teapot and pour stream.
4. Cupboard door for the gate, if the tallboy reads stamped in the simulator.
5. Open-drawer interior: a cutlery tray or lining for the drawer section, and the cutlery as separate sprites at cast density if the baked ones look soft on iPad.
6. Faceless stopwatch glyph for the Results Time row.
7. On-model title art (Button and Bobbin as they look in game) and the localised wordmark for Japan.
8. Cat-face Purr meter, if the tail gauge is not kept.
9. Larger masters for counter, ledges and walls if iPad sharpness matters (they are upscaled 1.5x to 2.3x on a large iPad).
10. A display typeface is a licence choice, not a drawing, but nothing in the interface will stop looking code-made until it is picked for all 7 languages.

## 6. Decisions for Herman (changed or new since review 1)

- Sack size: tuning 3.2 x 2.3 KL against art 1.15 x 1.29 KL.
- Held gun: 0.53 KL behind the pair as the interim, with no gun shown on down aim and flutter; or commission item 1.
- Derived pieces now also include the counter and gate rebuilds (rectified tiles, narrowed drawer fronts), the gate side shadow, the matched wall patches and the title overlay.
- Review 1's list still stands: likeness review of pack art, REF 10 as title, tail gauge, wordless buttons, typeface, iPad sharpness, Flick EX spread.
