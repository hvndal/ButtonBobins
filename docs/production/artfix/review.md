# Button & Bobbin: design director review of staged art

Reviewed against `/tmp/claude-0/s/310881475680/scratchpad/artfix/direction.md`. All paths below are under `/tmp/claude-0/s/310881475680/scratchpad/artfix/staging/`.

## 0. Status and how I judged

- I looked at all 7 previews (group0 x5, group1, group2), a contact sheet of every PNG per group, and a zoom sheet of the doubtful pieces. My sheets: `/tmp/claude-0/s/310881475680/scratchpad/artfix/review_out/group0.png`, `group1.png`, `group2.png`, `zoom.png` (same folder).
- Every verdict rests on Python composites. Nothing has been seen in the Swift app or in motion. Each integration step in section 6 needs a simulator capture before it counts as done.
- Verdict words: ACCEPT (integrate as staged), FIX (right idea, must be changed before it goes in), REJECT (do not integrate; replacement named), DROP (duplicate of a chosen asset), HOLD (fine, but not for this milestone).
- Totals: 142 PNGs. 97 ACCEPT, 15 FIX, 11 REJECT, 6 DROP, 13 HOLD.

Overall: the wall, counter, ledges, shots, impacts, HUD glyphs, touch buttons and card frames do read as one game with the kittens. Four things would still look code-made if integrated as staged: the drawer section, the gate, the far shelf with its code-drawn sack, and the cobwebbed shaker's dashed arc. The weapons complaint is only partly answered: shots, flashes, impacts and the sneeze cloud are real art now, but the held gun is still the shaker lying across Button's neck, because no pepper mill and no aiming rider frames exist.

## 1. Rulings on the open design calls

1. Dark art-deco plaques instead of cream paper (departure from C4/E3): ACCEPTED as the one card system. Reason: they are cut from the owner's own title art, so title, cards and HUD strips share one frame language, and cream text holds on any backdrop. Condition: the plaque faces are near-flat black at screen size (zoom.png); raise the grain until it is visible at 1x, or the panels fail the section 6 flat-fill test.
2. REF 10 as the title screen: ACCEPTED as interim, Herman decides. The kittens on it are off-model against the in-game pair (Button is darker and redder, Bobbin has black eyes). That is a coherency gap on the first screen the player sees.
3. Tail gauge for the Purr meter: ACCEPTED as interim, Herman decides (design-v3 says cat face).
4. Sneeze cloud from fx_06 puffs, peppercorn from a wpn_10 lobe, collect from mfx_05, amber "!": ACCEPTED. All four read better than what direction.md proposed.
5. Duplicates between groups. Use exactly one of each:
   - Cog: world `group1/art/cog.png` + `cog_edge.png`; HUD and results `group2/hud_cog.png`. Drop `group2/icon_cogs.png`.
   - Ribbon: world `group1/art/ribbon.png`; HUD found and results `group2/hud_ribbon_found.png`; HUD missing `group1/hud/ribbon_dim.png` (a dark silhouette reads "not found"; the lilac `hud_ribbon_missing.png` reads as a second kind of ribbon). Drop `group2/icon_ribbons.png`, `group2/hud_ribbon_missing.png`.
   - Bell: on the scarf `group1/fx/bell.png` (it stays above 0.5x of native at 0.12 KL); results row `group2/icon_hits.png`. Drop `group2/health_bell.png`.
   - Gun icons: `group2/pocket_flick.png`, `group2/pocket_pepper.png` everywhere. Drop `group1/hud/icon_flick.png`, `group1/hud/icon_pepper.png`.
6. One pipeline route. I read `tools/export_swift_assets.js` lines 215 to 264 and `ButtonBobbin/Game/Assets.swift`. The export paints `wall_0..54` and `drawer_N` with the browser painters and then writes every baked entry and `art.json` (lines 259 to 264), so a tile copied into the app bundle or an `art.json` edited by hand is overwritten at the next export. Swift loads each piece by the `file` field of its `art.json` entry (`Assets.swift` lines 30 to 36; `GameScene.swift` line 316 onward asks for `wall_\(i)`), so PNG walls and shared files are fine. The route for all three groups is therefore one block in the export script, placed after the baked loop and before `art.json` is written (where group 1's `export_block.js` goes): copy the staged files, then overwrite the entries, for the wall `art['wall_' + i].file = 'wall_' + pad(i % 16) + '.png'` for all 55 keys, keeping each entry's x0/x1/y0/y1. That needs no Swift change for the wall; it is not yet run, so confirm in the simulator. Also take the dropped duplicates' keys out of group 1's `art_fragment.json` (`icon_flick`, `icon_pepper`).

## 2. Group 0: world surfaces (40 files)

| File | Verdict | Fix or note |
|---|---|---|
| wall/wall_00.png | ACCEPT | Window bay. Moon peaks at 84 percent luminance; allowed as a light core. |
| wall/wall_01.png | ACCEPT | Quiet tile with the pale plaster streak. The same streak is also in 05, 10 and 14, so the wall shows a stamped repeat: it stays here and, flipped, in 10; it comes out of 05 and 14. |
| wall/wall_02.png | ACCEPT | |
| wall/wall_03.png | ACCEPT | Pantry. Best plate in the set. |
| wall/wall_04.png | ACCEPT | |
| wall/wall_05.png | FIX | Replace with a plain plank crop taken from a different part of the source plate than wall_08 / wall_15 (which already match each other), so the quiet tiles are not four copies of one crop. |
| wall/wall_06.png | ACCEPT | Clock nook. |
| wall/wall_07.png | ACCEPT | |
| wall/wall_08.png | ACCEPT | |
| wall/wall_09.png | ACCEPT | Second window; identical to wall_00, which is fine for windows. |
| wall/wall_10.png | FIX | Flip horizontally and shift the crop so the streak is not the same shape as 01. |
| wall/wall_11.png | ACCEPT | |
| wall/wall_12.png | ACCEPT | Hearth. |
| wall/wall_13.png | ACCEPT | |
| wall/wall_14.png | FIX | Same as wall_05, from a third crop position. |
| wall/wall_15.png | ACCEPT | |
| counter_strip.png | FIX | Blocking. The tile row has a narrow tile and a 1 to 2 px step at each repeat (zoom.png, x about 100 and 1390), and the floor is under the feet in every frame. Re-cut so the repeat lands on a tile joint and a drawer stile at once, then check three repeats side by side at 3x. |
| counter_cap_left.png | ACCEPT | Needs Swift code; tiling must start at the floor's x0. |
| counter_cap_right.png | ACCEPT | Same. |
| counter_under.png | ACCEPT | |
| drawer_floor_strip.png | ACCEPT | Busy, and the same truss as the ledges. Lower its contrast about 15 percent so the ledges stay the brighter, standable thing. |
| drawer/drawer_0.png | REJECT | As staged the drawer section fails the look test: the top quarter is a flat navy band with no texture, the back board is one big brown field, and four tiny painted spoons are the only content (preview_drawer.png). See fix below the table. |
| drawer/drawer_1.png | REJECT | Same. |
| drawer/drawer_2.png | REJECT | Same. |
| drawer/drawer_3.png | REJECT | Same. |
| drawer/drawer_4.png | REJECT | Same. |
| drawer/drawer_5.png | REJECT | Same. |
| drawer/drawer_6.png | REJECT | Same; the end-wall post and fade are good and should be kept. |
| ledge_saucerA.png | ACCEPT | |
| ledge_saucerB.png | ACCEPT | |
| ledge_dresser.png | ACCEPT | |
| shelf_cap_left.png | ACCEPT | |
| shelf_cap_right.png | ACCEPT | |
| shelf_mid.png | ACCEPT | |
| wall.png | ACCEPT | Matchbox column. Inked and on-style. |
| gate_door.png | REJECT | Thirteen identical small drawer fronts stacked 7 KL high read as a stamped repeat, and the drawers are about half the scale of the floor's drawers beside them (preview_gate.png). See fix below. |
| wall_farshelf.png | REJECT | A grey inked shelf that cannot be stood on, floating over painted bays: it breaks the two-layer rule and "grey is only the Hush". See fix below. |
| shadow_contact.png | ACCEPT | Derived (blurred blob). Needs the owner's OK under the no-generation rule. If he says no, the fallback is the soft floor shadow cut from REF 12, box about (180, 330, 420, 372) (direction 2.6). |
| shadow_contact_warm.png | ACCEPT | Same. |
| shadow_band.png | ACCEPT | Same. |

Fixes for the rejects
- Drawer section: (a) carry the plank back board to the full height of the tile, with the timber rail as the top edge, so there is no flat navy band; (b) put the cutlery in as inked objects at real scale from REF 21 (spoon box (76, 272, 292, 416), fork (308, 228, 484, 416), or the shipped `spoon.png` / `fork.png`), lying on the drawer floor with contact shadows, at least one per screen width; keep the small painted spoons only as far dressing; (c) keep the dividers and the drawer_6 end wall. Until then leave the old drawer tiles out of any screenshot.
- Gate: rebuild at the counter's own scale. Stack full-size drawer fronts from `counter_strip.png` (about 0.66 KL per row, so about 10 rows for 7 KL), one drawer wide, with `counter_cap_left/right` as the sides, the cream tile row as the top, and `shadow_band.png` on the wall beside it, so it reads as a tallboy that belongs to the counter. Vary it: drop the knob on alternate rows or offset two fronts by a few px. If that still reads stamped in the simulator, the gate is a HUMAN asset (cupboard door, direction D8).
- Far shelf: delete `wall_farshelf.png`. Bake the shelf into the wall layer instead (a painted shelf already exists in the hearth and pantry plates) and parent the sack to the wall's parallax node so it stops sliding across bays. The slumped sack itself must not stay code-drawn: use the REF 22 patched sack (1808, 92, 2012, 316) at 0.75x with the 2.5 grade, as direction D1 allows for far copies.

Group 0 scale note: walls are 123 px/KL (1.6x on iPhone, 2.3x on a large iPad), ledges 130, counter 178. Accepted only because the wall is blurred background; the counter and ledges will be soft on iPad. Herman decides whether to commission larger masters.

## 3. Group 1: weapons, effects, pickups (61 files)

| File | Verdict | Fix or note |
|---|---|---|
| art/cog.png | ACCEPT | |
| art/cog_edge.png | ACCEPT | |
| art/ribbon.png | ACCEPT | |
| baked/mill.png | FIX | Interim only. Held at the staged 0.66 KL box (shaker about 0.41 KL long) it is drawn below source size, so the ink is fine and the size matches direction's 0.5 KL target: keep that. The manifest's 1.46x (iPhone) and 2.06x (iPad) apply to the 1.5 s toss, which draws the same file at its full 1.4 KL box: cap the toss at 0.9 KL so it stays inside the 1.25x ink cap on iPhone. It still lies across Button's neck; that is the best available without aiming rider frames. |
| baked/set_shaker_asleep.png | REJECT | A coral dashed arc is still drawn over the cobweb (zoom.png, top left). That is the code ring direction D6 says to delete. Mask the arc out of the source and re-export; the web and shaker under it are good. |
| baked/set_shaker_empty.png | ACCEPT | Optional, as the cutter says. |
| fx/bell.png | ACCEPT | Anchor on the scarf knot. |
| fx/break_1.png | ACCEPT | |
| fx/break_2.png | ACCEPT | |
| fx/breakex_1.png | ACCEPT | |
| fx/breakex_2.png | ACCEPT | |
| fx/cloud_1.png | ACCEPT | Strongest weapon image in the set. |
| fx/cloud_2.png | ACCEPT | |
| fx/collect_1.png | ACCEPT | |
| fx/collect_2.png | ACCEPT | |
| fx/collect_3.png | ACCEPT | |
| fx/collect_4.png | ACCEPT | |
| fx/dash_1.png | ACCEPT | 169 px/KL: 1.18x on iPhone, 1.66x on iPad. Soft on iPad; acceptable for a two-frame smear. |
| fx/dash_2.png | ACCEPT | Same. |
| fx/dash_3.png | ACCEPT | Same. |
| fx/dash_4.png | ACCEPT | Same. |
| fx/dust_1.png | ACCEPT | 186 px/KL: 1.5x on iPad, soft there. |
| fx/dust_2.png | ACCEPT | Same. |
| fx/dust_3.png | ACCEPT | Same. |
| fx/dust_4.png | ACCEPT | Same. |
| fx/hit_1.png | ACCEPT | |
| fx/hit_2.png | ACCEPT | |
| fx/hit_3.png | ACCEPT | |
| fx/hit_4.png | ACCEPT | |
| fx/muzzle_1.png | ACCEPT | |
| fx/muzzle_2.png | ACCEPT | |
| fx/muzzle_pepper.png | ACCEPT | |
| fx/puff.png | ACCEPT | |
| fx/puff_pepper.png | ACCEPT | |
| fx/shot_flick_1.png | ACCEPT | Art is about 1.8x the 0.17 KL hit size; keep, it reads. |
| fx/shot_flick_2.png | ACCEPT | |
| fx/shot_flick_3.png | ACCEPT | |
| fx/shot_flick_4.png | ACCEPT | |
| fx/shot_flickex_1.png | ACCEPT | The volley stacks into one column for the first several KL (preview.png); that is the 3 degree spread in tuning, not the art. Raise `combat.flick.ex.spreadDeg` only with Herman's OK. |
| fx/shot_flickex_2.png | ACCEPT | |
| fx/shot_flickex_3.png | ACCEPT | |
| fx/shot_flickex_4.png | ACCEPT | |
| fx/shot_pepper.png | ACCEPT | Small (68 x 39) but reads as a peppercorn with a trail at game size. |
| fx/stars.png | FIX | The swish behind the stars is near pure white. Tint it cream #f3e6c4 (rule 2.3). |
| fx/tell.png | ACCEPT | |
| hud/icon_flick.png | DROP | Use group2 `pocket_flick.png`. |
| hud/icon_pepper.png | DROP | Use group2 `pocket_pepper.png`. |
| hud/ribbon_dim.png | ACCEPT | Chosen "ribbon not found" glyph. |
| later/cork_pickup.png | HOLD | Future gun. Not for this milestone. |
| later/cork_shot.png | HOLD | |
| later/match_1.png | HOLD | |
| later/match_2.png | HOLD | |
| later/match_3.png | HOLD | |
| later/match_pickup.png | HOLD | |
| later/needle_shot.png | HOLD | |
| later/soap_pickup.png | HOLD | |
| later/soap_shot.png | HOLD | |
| later/spring_shot.png | HOLD | |
| later/thread_shot_1.png | HOLD | |
| later/thread_shot_2.png | HOLD | |
| later/thread_spool.png | HOLD | Coral thread on a weapon breaks the coral rule. Recolour the thread to counter teal or aqua before it is ever used. |

Group 1 notes
- `export_block.js` is untested. Run the export on a copy first and diff `art.json`.
- Impacts and break frames need a new hit/shot-death event in `Core/Combat.swift` `shotsTick`. Without it the shots will be art but hits will still be silent, and the weapons will not feel upgraded.
- Many shots are drawn well below pack native, so their line is thinner than the cast's. If they read weak on the dark wall in the simulator, the derived 2 px outline from direction 2.2 is the remedy, and that needs Herman's OK.

## 4. Group 2: interface (41 files)

| File | Verdict | Fix or note |
|---|---|---|
| hud_cog.png | ACCEPT | |
| hud_ribbon_found.png | ACCEPT | |
| hud_ribbon_missing.png | DROP | Use group1 `hud/ribbon_dim.png`. |
| hud_purr_0.png | ACCEPT | Interim for the cat-face meter. |
| hud_purr_1.png | ACCEPT | |
| hud_purr_2.png | ACCEPT | |
| hud_purr_3.png | ACCEPT | |
| hud_purr_4.png | ACCEPT | |
| hud_purr_5.png | ACCEPT | |
| hud_pad.png | ACCEPT | Derived blob; same owner OK as the shadows. |
| health_bell.png | DROP | Use group1 `fx/bell.png` on the scarf. |
| touch_jump.png | ACCEPT | 215 px for 110 pt: about 1.5x upscaled at 3x. Slightly soft; it is the owner's shipped button art, no larger master exists. |
| touch_throw.png | FIX | The button icon was recoloured to grey, and grey is only the Hush; it also reads as disabled next to the other discs. Use the teal fx_05 button as drawn (direction C2). |
| touch_headbutt.png | ACCEPT | |
| touch_swap.png | ACCEPT | |
| touch_pause.png | ACCEPT | |
| touch_stick_ring.png | ACCEPT | Upscaled about 1.8x at 3x; it is a plain ring, so tolerable. |
| touch_stick_knob.png | ACCEPT | |
| pocket_select.png | ACCEPT | |
| pocket_flick.png | ACCEPT | |
| pocket_pepper.png | ACCEPT | Shaker stands in for the mill icon. |
| plaque_blank.png | ACCEPT | |
| panel_9.png | FIX | Face reads flat black at screen size. Raise the REF 14 grain until visible at 1x. Tile mode only. |
| panel_pocket.png | FIX | Same grain fix. |
| button_9_normal.png | FIX | Same grain fix. |
| button_9_pressed.png | ACCEPT | |
| button_9_disabled.png | FIX | Grey face. Use the normal face at 45 percent alpha, or a darkened navy, not grey. |
| strip_caption.png | FIX | Same grain fix. |
| strip_hint.png | FIX | Same grain fix. |
| strip_opening.png | FIX | Same grain fix. |
| room_9_open.png | ACCEPT | |
| room_9_locked.png | ACCEPT | |
| icon_lock.png | ACCEPT | Likeness check with the rest of the pack art. |
| frame_9.png | ACCEPT | Inset by the safe area; black outside. |
| frame_ornament_top.png | ACCEPT | |
| title_screen_en.png | ACCEPT | Interim; off-model kittens, see ruling 2. |
| title_screen_nosub.png | FIX | The subtitle removal is a clone-stamp (confirmed in `group2_scripts/build.py`, not generated), and it left a mirrored pattern in the sky (zoom.png). The pixels that differ from `title_screen_en.png` span source rect (504, 362)-(1510, 513). The manifest's strip (about 1000 x 120 centred at (1004, 432)) leaves about 10 px above and 21 px below uncovered. Make the strip at least 1012 x 156 centred at (1007, 438), fixed size whatever the text length, and check the longest of the 7 subtitles fits. |
| icon_time.png | REJECT | A clock with a face. Direction 2.9 says baked faces are cropped out, and it is the likeness risk the cutter already flagged. I found no inked, faceless clock in the catalogue (the p_act1_04 clock is painted and line-free; pack 14 clocks are characters). So the Time row ships with its label and no icon; a faceless stopwatch glyph goes on the HUMAN list. |
| icon_hits.png | ACCEPT | |
| icon_cogs.png | DROP | Same art as `hud_cog.png`. |
| icon_ribbons.png | DROP | Same art as `hud_ribbon_found.png`. |

Group 2 notes
- Scale was read from the manifests for group 1 only. Group 0's figures are the cutter's (123 / 130 / 178 px per KL); group 2's were not machine-checked beyond the notes above.
- The largest remaining code-made tell in the interface is the typeface. Every preview uses a placeholder serif, and no display face is bundled. Plaques with system text will still look code-made. Picking the face for all 7 languages is the first interface decision.
- Touch disc opacity 0.85, inert 0.45: agreed. At 0.5 the icons wash out on the cream counter (preview.png, top left).
- Buttons without words: agreed as the design, Herman confirms; labels stay in VoiceOver and How to Play from strings.

## 5. Still code-drawn after all three groups (nothing staged)

Accepted art will ship next to these unless they are handled. In order of how much screen they take:
1. Old Sack boss and the slumped far-shelf sack (`sack_*`, drawSlump). The worst remaining code shape; visible in preview_hearth.png. HUMAN for the boss; REF 22 sack for the far copy.
2. Teacups, saucer stacks, teapot, pour stream, tea bath, sugar raft (direction D2, D3). Cup and saucer art already ships in the browser; teapot and pour are HUMAN.
3. The Hush: grey rectangles and zig-zag edge (A6). fx_10 tendrils and a drained wall recolour are available and were not cut.
4. Opening panels (E1) and the Freed card picture.
5. Spoon seesaw, sugar cube, crust bowl stand, sleeper, end door (D4 to D8).
6. Hazards, rope wall, Purr aura, aim chevron (D9, D11, D12, D13).
7. Held Pepper Mill and rider frames with Bobbin aiming (B2). HUMAN.
8. Display typeface; localised wordmark for Japan.

## 6. Integration order for the Swift app

Each step ends with a build, a simulator capture, and the section 6 look test from direction.md. Do not start a step until the fixes it depends on are in.

0. Plumbing. Extend the export script with one block that copies staged art into `web-playtest/assets/swift-art/` and writes the `art.json` entries (group 1's `export_block.js` as the base). Do not overwrite the web cog or ribbon PNGs. No visual change expected.
1. Wall. `wall/wall_00..15` after the three streak fixes, mapped to the 55 keys by `i % 16` in the export block (ruling 6). Same boxes, so no Swift change expected. Removes the largest code-made area.
2. Floor. `counter_strip.png` after the seam fix (art.json w=1010, h=178; remove the `floorI` line and the floor/floorK and plum `drawerTop` fills), `counter_under.png`, then the two caps.
3. Ledges and shelves. `ledge_saucerA`, `ledge_saucerB`, `ledge_dresser`, shelf three-slice, `wall.png`. Then `shadow_contact`, `shadow_contact_warm`, `shadow_band` replacing the hard ellipse, once Herman has OK'd derived shadows (else the REF 12 cut).
4. Shots and effects. Flick and EX shots, pepper shot, muzzles, puffs, cloud; then the new hit event in `Combat.swift` and `hit_*`, `break_*`, `breakex_*`; then dust, dash, collect, tell, stars. Muzzle offset and the 0.55 KL no-draw zone as the group 1 report gives them.
5. Held gun and bells. `mill.png` at native size and 0.5 to 0.55 KL; `fx/bell.png` on the scarf knot. Say plainly in the progress note that this is the interim hold.
6. Pickups in the world. `art/cog`, `cog_edge`, `ribbon`; `set_shaker_asleep` once the arc is gone; `set_shaker_empty` if wanted.
7. HUD. `hud_cog`, ribbons (found from group 2, dim from group 1), `hud_purr_0..5`, `hud_pad`, `strip_caption`, `strip_hint`. Move the HUD and controls outside the film-filter node in the same step.
8. Touch controls. Jump, throw (fixed), headbutt, swap, pause, stick ring and knob, at 0.85 opacity.
9. Cards. `frame_9`, ornament, `panel_9`, buttons, `panel_pocket`, pocket icons and ring, results glyphs (without `icon_time`), room cells and lock.
10. Title. `title_screen_en` / `title_screen_nosub` with `plaque_blank`, after Herman agrees to REF 10.
11. Drawer section, gate and far shelf, once rebuilt per section 2.
12. Section 5 items, starting with the far-shelf sack, cups and the Hush, which need no new drawing.

## 7. Decisions for Herman

- Derived pieces under the no-generation rule: shadow blobs and band, HUD pad, wall vignette and grades, the clone-stamped title, recoloured button faces.
- Likeness review of the pack art before anything ships (bell, key, button and burst icons, title).
- REF 10 as title with off-model kittens; tail gauge or cat face; wordless touch buttons.
- The display typeface for 7 languages.
- Held gun: commission the Pepper Mill and aiming rider frames, or accept the shaker hold.
- Old Sack, teapot, pour, cupboard door, open-drawer interior: commission.
- iPad sharpness: walls, counter, ledges, dust and dash are upscaled 1.5x to 2.3x on a large iPad.
- Flick EX spread (tuning value).
