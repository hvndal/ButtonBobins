# Button & Bobbin: art direction and replacement table

Second opinion on taste and coherency. No AI generation anywhere below: every row is cut, crop, key, recolour, tile or compose of art that already exists, or it is marked HUMAN with a spec.

Paths
- REPO = /home/user/ButtonBobins
- REF = REPO/Art/Reference
- WEB = REPO/web-playtest/assets/art
- PACK = /tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack (= branch origin/cursor/cuphead-pinocchio-art-pack-019b, Art/Pack)
- TS = PACK/transparent_sprites (file names are `<folder>__<sheet>_transparent.png`)
- Boxes are `(left, top, right, bottom)` in source pixels. f1..f4 = drawings left to right on a 1280x720 pack sheet. Slice pack sheets by alpha gaps, not by quarters.
- Units. The view is 5.832 KL tall (tuning.json physics.viewHeightKL); the pair is 1.35 KL (23 percent); the ground line is 15 percent up from the bottom. Sizes below are in KL where it matters, and in px at my test frame of 1688 x 780, which is 134 px per KL (not 190: 190 is the export density `ppk`). Multiply test-frame px by 1.5 for an iPhone at 3x (about 200 px per KL), by 2.1 for a 12.9 inch iPad (about 281 px per KL).
- Sizes I give for props are visual targets. The real size of each piece must come from its entity box in level1.js / the baked file it replaces, so art fits the existing collision. I did not read those boxes.

What I checked by eye
- CI frames play-00001, 03900, 09240, 04-opening, 22-live, 01-title (rotated): /tmp/claude-0/s/310881475680/scratchpad/artfix/dd_out/ci_a.png and ci_b.png
- A test frame built only from existing art at game scale: /tmp/claude-0/s/310881475680/scratchpad/artfix/dd_out/mock_frame.png (script dd_scripts/mock.py). Set it beside ci_a.png. It reads as one game; the CI frames do not.
- Ink zoom at game scale: /tmp/claude-0/s/310881475680/scratchpad/artfix/dd_out/ink_zoom.png
- Pepper smoke recoloured brown, gun body, needles: /tmp/claude-0/s/310881475680/scratchpad/artfix/dd_out/wpn_test.png
- Pepper Mill pieces beside the kittens at iPhone scale (held shaker, brown beads, puff, sneeze cloud): /tmp/claude-0/s/310881475680/scratchpad/artfix/dd_out/pepper_test.png
- Sheets: REF 12, 20, 21, 22; pack 04, 05, 07, 10; web root and acts.
Not checked: anything in motion, the Swift EX, levels 2 to 15 in Swift (not bundled), pack 04 act1_01/02 at full size, pack 11 to 15 at full size.

How far to trust the boxes
- Measured by a connected-component pass (dd_scripts/cc.py) on REF 12, 20, 21, 22: every box written as four plain numbers with no "about". Some neighbours merged into one box (REF 22 sponge + geyser, boat + chain; REF 12 cog + its label): trim by eye.
- Estimated by eye, marked "about" or "approx.": the timber post in p_act1_03, the flame and flour spill on the counter, a single drawer front, the piano keys, the fleck cluster and cloud lobes in wpn_10, the REF 12 floor shadow. Re-measure before cutting.
- Frame numbers on pack sheets were read off the contact sheets; wpn_13 frames overlap when sliced by alpha gaps, so cut that sheet by hand.
- Exact file names for short names used below: mother cat = PACK/12_bosses_part2/npc_05_sleeping_mother_cat.png; "!" = PACK/14_clocks_props_fx_expanded/mfx_06_cartoon_exclamation_pop.png; flash ring = mfx_01_hitstop_flash_rings.png; hearts = mfx_07_heal_heart_chime.png; gilt frame = inside PACK/08_pinocchio_levels_part2/p_act4_06_platforms_parlour.png; drapes = p_act4_07_hanging_drapes.png and PACK/04_level_art/foreground_transparent/act1_04_foreground_frame_transparent.png; shipped muzzle = WEB/act1/muzzle_1.webp, muzzle_2.webp.
- Only four treatments were actually tried: the wall grade, the REF 21 key and composite, the brown smoke recolour, and the pepper pieces at phone scale. Every other row is a plan from looking at the source sheets, not a tested composite.

Note: the CI frames I viewed show the wall with code shelves, plates and jugs (flat rose on flat teal), not the blank teal described in screens.md row 1. Either way the wall is code-drawn and is replaced below.

---

## 1. Diagnosis in one paragraph

The game has three kinds of picture on screen and only one of them is "the art we made". (a) Inked cels with paper grain: the kittens, bunny, moth, counter strip, cog, ribbon, night-light. (b) Painted, line-free night scene: the window. (c) Code shapes: flat fill, one fat uniform black stroke or none, no grain, no shading: wall, shelves, drawer, cutlery, Old Sack, cups, every shot, the gun, bells, HUD, buttons, cards. (c) covers about 80 percent of the pixels in play-03900 and play-09240. The fix is not to polish (c). It is to delete it: every pixel becomes either (a) or (b).

## 2. One visual language

Anchor: the shipped kittens (WEB/kit, WEB/rider_run_*.png) and WEB/bg_window.png. Everything is graded to sit with those two.

### 2.1 Two layers, never mixed
| | Touchable layer | Background layer |
|---|---|---|
| What | anything that collides, hurts, is collected, is fired, or is a button | walls, far rooms, dressing that cannot be stood on |
| Line | inked, dark warm ink | no ink line |
| Colour | flat local colour plus one soft shade and paper grain | painted, graded dark and cool |
| Sources | WEB root/kit/act1, REF 12/19/20/21/22/27, pack 05/09/10/13/14, pack 04 platform kits | WEB/bg_window, WEB/acts/wall_*.webp, pack 07/08 plates |
| Never | a painted (line-free) thing you can stand on | an inked thing you cannot touch |

Pack 07/08 "platforms_*" pieces and the painted shelves inside the plates are line-free: dressing only. If one must be a platform, it needs an ink line, which is a derived stroke (see 2.2), so prefer the REF 21/22 inked pieces.

### 2.2 Line weight
Judged by eye on ink_zoom.png (3x zoom of the test frame; kittens, REF 21 cup, fx_05 button, fx_02 burst; no pack 10 sprite was in the zoom):
- Kittens, bunny: 2 to 3 px, warm near-black (#1b1410 to #2a1c16), slightly uneven.
- REF 21 props (cup, counter, shelf): 3 px outer contour, 1 to 2 px inner. Matches.
- Pack 05/10 FX and shots: 1 to 1.5 px, and the line is dark teal or navy, not black. Thinner than the cast.
Rules
- Target contour: 2.5 to 3 px at the reference frame (1.25 to 1.5 px at 1x). Never the 5 to 6 px uniform stroke the code shapes use now.
- Do not scale an inked sprite below 0.5x or above 1.25x of native: the line goes hairline or fat. Painted plates may go to 1.5x with a 1 px blur.
- What the caps mean on devices: the kittens (355 px native for about 1.4 KL) sit at about 0.8x on iPhone and 1.1x on iPad: fine. The REF 21 counter (178 px native for about 1 KL of floor) is 1.1x on iPhone but about 1.6x on a large iPad, and the pack plates (720 px for the 5.832 KL wall) are 1.6x on iPhone and 2.3x on iPad. So: plates are acceptable only because they are blurred background moving at half speed; the counter and REF 21 props will be slightly soft on iPad until redrawn larger. Both beat flat code shapes, but say so to Herman rather than call it final for iPad.
- The shipped kitten cut-outs show a pale fringe on dark backgrounds (visible in pepper_test.png around the tail and feet). Once the wall goes dark this will show: erode the alpha 1 px or re-key.
- Pack FX and projectiles are allowed their thinner coloured line (effects are lighter than objects in 1930s cels) but must be drawn at 0.8x native or larger. If a shot still reads weak on the dark wall, add a 2 px outline from the sprite's own alpha in ink #1b1626 at 90 percent. That is a derived stroke, not a cut or recolour: flag it to Herman if the strict rule matters.
- Ink is never pure #000000 and never the cold navy #1a1a3a the code uses.

### 2.3 Palette
Sampled from the shipped art.
| Role | Colour | Where it comes from |
|---|---|---|
| Ink | #1b1410 | kittens |
| Paper cream (lights, HUD text, flashes) | #f3e6c4, flash #fff4dc | counter tiles, design-v3 flash |
| Button ginger | #e2571c | kitten |
| Coral (scarf, ribbon, pounce targets ONLY) | #e8694f | scarf, ribbon |
| Counter teal | #2f5f73 | counter drawers |
| Night navy | #1c2a4a | window sky |
| Brass / gold (pickups, UI rims, shots) | #c99a3a | cog, btn rims |
| Shelf wood | #b5813f | REF 21 shelf |
| Aqua (water, suds, steam) | #a9d8d0 | pack fx_06 |
| Hush grey (the Hush ONLY) | #8b8f96 | fx_10 |
Rules
- Delete the code palette: flat plum #6b3a57, rose #c9605a, flat orange, flat navy HUD #232d6b, translucent yellow discs.
- Grey is only the Hush. Pepper smoke is brown (recolour works, see wpn_test.png). Grey metal props (spoon, fork, grill, thimble) are allowed only because they are warm pewter with ink; shift any that read neutral grey 8 degrees warm.
- Nothing pure white. White plumes (wpn_06, wpn_09 f4, sugar cube) are tinted cream #f3e6c4 or aqua.
- No coral projectiles (coral marks pounce targets): use fx_05 f2 teal, or a gold recolour of it. The fx_02 / fx_04 bursts have a coral rim; the shipped muzzle pop is the same art, so keep them, but shift the rim 15 degrees toward amber so hits do not read as targets.
- Hazards never rely on red versus teal: keep the shape language (flame, spike) plus the hazard-outline option.

### 2.4 Shading and grain
- Touchable art already carries its own shading and paper grain. Do not add gradients, glows or drop shadows in code.
- Anything composed new (HUD chips, card panels, button blanks) is filled with REF/14-texture-painted-paper.png multiplied over the flat colour at 35 to 50 percent, so nothing on screen is a perfectly flat fill.
- Film filter (grain, flicker, colour fringe) applies to the world node only. HUD, touch buttons, captions and cards sit outside it. The fringing on "Cogs 7/76" in 22-live reads as a misprint.

### 2.5 Background grade (what makes the cast pop)
Every painted plate gets the same grade before it ships, so the wall is one quiet cool mass and the inked layer is the only warm, sharp thing. Values used in mock_frame.png:
1. Saturation x 0.62
2. Contrast x 0.72
3. Brightness x 0.78
4. Mix 28 percent toward night teal (34, 62, 78)
5. Gaussian blur 1.1 px at the reference frame (2 px for the far layer)
Ceilings, checked after grading: no pixel in a plate brighter than 55 percent luminance except lamp or candle cores (cap those at 70 percent), and local contrast low enough that a painted jar or shelf never looks like a ledge. In the mock the candle glow is still slightly hot: take brightness to 0.72 for plates with a lit lamp.
Then a floor vignette: the bottom 170 px of wall darkens to about 45 percent black-navy, so feet and the counter edge always sit on dark.
Reference for "right": WEB/acts/wall_*.webp are pack plates that were already regraded for the browser. Match new plates to those, not to the raw pack files.

### 2.6 Shadows that ground sprites
- Kill the hard flat ellipse (screens.md row 10).
- Contact shadow: one soft ellipse, width 0.8 x sprite width, height 1/7 of its width, blur 45 percent of its height, colour sampled dark navy (8, 14, 28), 45 percent alpha, multiply. Shrinks and fades with jump height (to 55 percent width, 20 percent alpha at apex).
- On the cream counter tiles the shadow colour is warm umber (60, 40, 24) at 35 percent, so it does not look like a blue hole in cream.
- Platforms and shelves cast a soft 26 px shadow band on the wall below them (see under the shelf in the mock). This one cue is what glues inked platforms to a painted wall.
- Build the ellipse once as a baked soft PNG (a blurred dark blob is not a drawing; if that is still "generated", cut the soft floor shadow that sits under the objects in REF 12, box around (180, 330, 420, 372), and reuse it).

### 2.7 Scale
- Kittens 18 to 23 percent of screen height: already right (about 22 percent). Keep.
- Props are thimble-scale truth, sized against the 1.35 KL pair: a teacup on its tile about 0.9 KL tall, the spoon about 1.5 KL long, a cog 0.45 KL, the shaker 0.9 KL (visual targets from the test frame; the collision boxes in level1.js decide). The giant vector cutlery in the drawer goes.
- Projectiles: flick button 0.3 KL, peppercorn 0.16 KL, bolt 0.7 KL long. Muzzle: design-v3 says 60 px light and 120 px heavy on its 1080-high frame, which is 0.32 KL and 0.65 KL (tuning.json feel.muzzle.radiusKL is 0.34).
- HUD glyphs 64 to 96 px, touch buttons 150 px (main) and 104 px (secondary).

### 2.8 Joins and tiling
- Never mirror-tile a plate (screens.md row 30: kaleidoscope). Use a sequence of different plates, each a full "bay" of wall.
- Hide every join behind a vertical divider cut from existing art: the timber post at the right edge of p_act1_03 (box about (1180, 0, 1280, 720)) or the window jamb in WEB/bg_window.png. A post every bay also gives the wall a rhythm the flat teal never had.
- How the wall is built today (tools/export_swift_assets.js 222 to 234): one tile is the window's aspect, 5.36 KL wide by 5.832 KL tall, exported at 110 px per KL (590 x 642 jpg), and the wall scrolls at half speed. Level 1 (about 540 KL) needs 55 tiles. A pack plate scaled to wall height is 10.4 KL wide, so one plate = 2 tiles, and the level needs about 27 plate-widths. Four plates cannot fill that without obvious repeats, so most of the wall must be quiet.
- Level 1 wall plan: feature bays separated by quiet tiles. A 16-tile cycle: window, quiet, pantry (p_act1_03, 2 tiles), quiet, clock nook (p_act1_04, 2 tiles), quiet, window, quiet, hearth (p_act1_02, 2 tiles), quiet, counter crocks (p_act1_05 upper 60 percent, 2 tiles), quiet, quiet. Run it about 3.5 times; flip alternate cycles. One cycle is 86 KL of wall, which is 172 KL of travel at half speed, so a player sees each feature about three times in the level.
- Quiet tile: a featureless crop of plank or plaster wall from a plate, tiled. Candidates by eye from the contact sheet, not yet cut: the plank wall left of the clock in p_act1_04 and the dark wall right of the post in p_act1_03. If neither gives a clean 590 px wide patch, the quiet tile is the counter-teal night colour with REF/14-texture-painted-paper.png multiplied at 40 percent and the same grade: a recolour, and still not a flat fill.
- Swapping the 55 jpgs at the same size and names needs no Swift change. The sequence lives in the export script (`backdropPanel.kind`), so the browser painter changes there. Raise the wall export from 110 to about 123 px per KL so plates are stored at native height.
- Parallax: design-v3 line 495 asks for 4 to 6 painted layers. With existing art two are honest: the wall at half speed (as now) and, optionally, p_act1_01_multiplane_far at quarter speed seen through the window bays. Do not invent more layers. Half-speed scroll also helps painted shelves read as background: they drift against the real platforms.
- Do not use pack 04 act1_01_backdrop / act1_02_midground_parallax as the wall: aqua wisps are painted into them and would read as permanent Hush or steam. p_act1_08_hush_kitchen is the drained twin of p_act1_02, useful for the Hush (row 9).

### 2.9 Things not to ship (likeness and rules)
- The pack README names Cuphead, Chip 'n' Dale and 1940s Pinocchio as targets. Herman should review pack art for likeness before release. Not to use at all: clk_03 drummer, act4 candelabra with faces, sewing_snapping_shears (pack 02), gas_burner_flame (pack 03), Art/Gen/button.
- Rename on import: wpn_13 to wpn_17 carry Cuphead weapon names (peashooter, spread, chaser, lobber, charge). Keep those words out of file names, code and strings.
- Crop out baked characters and faces: wpn_10 f3/f4 (shaker faces), wpn_14 (kitten in every frame), wpn_21 to 23, mfx_03 (Brewster).
- Crop out baked English: REF 12 labels and "SUDS", REF 10, 24, 28, 29.

---

## 3. Replacement table, ordered by how much "code-made" each removes

Row numbers in brackets are screens.md rows. "Swift" = ButtonBobbin/Game/GameScene.swift, "JS" = web-playtest.

### A. The wall and floor (the biggest area on screen; do first)

| # | Offending element | Replace with (exact source) | Treatment |
|---|---|---|---|
| A1 [1, 2] | Level 1 wall: flat teal, code shelves, plates, jugs, bread bin, hanging cups (baked/wall_0..54, JS level1.js paintWall and props) | PACK/07_pinocchio_levels_part1/p_act1_03_pantry_shelves.png, p_act1_04_clock_nook.png, p_act1_02_workshop_hearth.png, p_act1_05_midground_counter.png; far layer p_act1_01_multiplane_far.png; windows WEB/bg_window.png | Scale each plate to wall height (about 1.5x, within the painted cap), grade per 2.5, order and joins per 2.8, floor vignette. Export as the same baked/wall_N tiles so Swift needs no code change. Delete every code prop on the wall: the plates already contain painted crocks, herbs, kettles, clock. |
| A2 [8] | Floor: 480x40 counter strip stretched, flat teal and a hard line under it, square cut ends | REF/21-platform-kit-acts-i-ii.png counter, box (24, 522, 1300, 700) (the stretch left of the flame; the full counter is (24, 380, 2024, 696) with flame and flour on top) | Key the grey, scale to 150 px tall. Tile on a whole number of drawers (cut at a drawer stile, about every 255 source px) so the seam falls on a stile; my mock shows a visible seam when cut mid-tile. Counter reaches the bottom of the screen: no colour rect. End caps: the left and right 40 px of the full counter. |
| A3 [20] | Ledges: plank art on a flat brown box; code shelves | REF 21 long shelf (52, 64, 988, 248), short shelf (1068, 68, 1408, 184), bracket shelf (1776, 68, 1996, 248). Lower-res copies already ship as WEB/shelf_long, shelf_short, shelf_bracket | Key. Remove the brown box entirely; a shelf is a plank on brackets with a soft wall shadow under it (2.6). Long runs: tile the middle of the long shelf, caps from its ends. |
| A4 [3] | Drawer opening: giant vector spoons and forks, plum bands, posts (baked/drawer_0..6) | Wall: PACK/07.../p_act2_03_haberdashery_wall.png is the only wooden-drawer interior, but it is a sewing room. Better: p_act1_05_midground_counter.png lower half (plain dark wood plank) tiled as the drawer's back board. Cutlery: REF 21 spoon (76, 272, 292, 416) and fork (308, 228, 484, 416), or WEB/spoon.png, fork.png | Grade the wood per 2.5 but warmer (mix toward (60, 40, 28) instead of teal) so the drawer reads "inside wood, before the room". Cutlery at real scale (spoon 1.1 KL), lying in a row as inked foreground objects with contact shadows, some as platforms. A true open-drawer interior (side walls, dovetails, lip) is HUMAN: painted, line-free, 2048 x 780, tileable in x, one plate plus a 300 px "drawer lip" end piece. |
| A5 [10] | Blob shadows | none needed | Rule 2.6. |
| A6 [9] | The Hush: grey alpha rectangles, zig-zag edge | TS/05_fx_pickups__fx_10_hush_grey_tendrils_transparent.png f3 and f4 (swirls) for the leading edge; f1/f2 webs for things it has touched; behind the edge, the wall itself drained | Edge: f3 and f4 alternated on twos, stacked vertically every 0.8 KL with random flips, 1.2 KL wide, drifting. Behind the edge: the same wall tiles with saturation 0 and a 30 percent mix to #8b8f96 (a recolour of the shipped plates; for hearth bays use p_act1_08_hush_kitchen.png directly). No rectangles. Soft plumes are semi-holed in the pack cut-out: re-key with a tighter tolerance first. |
| A7 [11] | Film fringe on HUD text | none | HUD, buttons, captions and cards outside the effect node (2.4). |

### B. Weapons (the owner's second complaint)

General rules for every gun
- No disc is ever drawn again. Every shot is a sprite rotated to its velocity, animated on twos (two frames or a spin).
- Render-only muzzle offset so flash and the first 0.3 KL of each shot start at Bobbin's paws, not on Button's face. Do not move the sim origin.
- Flash rotates with aim. 60 px for flick, crossbow, pin, thread; 120 px for pepper, cork, match EX.
- Every hit draws an impact; every kill a burst; the existing nudgeF knockback is drawn.
- The held object hangs between the brothers at Bobbin's paws, drawn BEHIND Bobbin's head and in front of his body, tilted with aim, never across a face.
- design-v3 has no upgrade tiers. "Upgraded" here means the feel package the design already specifies. Power tiers would be a new design decision for Herman.

B0. Shared FX (all guns)
| Element | Source | Treatment |
|---|---|---|
| Muzzle flash | shipped WEB/act1 muzzle_1/2 (same art as TS/05_fx_pickups__fx_04_throw_muzzle_pops f2, f3) | Rotate to aim; two sizes; rim shifted to amber (2.3) |
| Impact | TS/05_fx_pickups__fx_02_hit_impact_bursts f1 (small spark, 40 px) for flick/pin/thread; f2 (110 px) for heavy; f3 (burst with puffs) for kills; f4 for the fade frame | 3 frames on twos: f1, f2 or f3, f4. Amber shift |
| Kill puff | fx_02 f3 then TS/05...fx_01_landing_dust_rings f4 | Tint by enemy (dust brown for bunny) |
| Landing / run dust | fx_01 f1 to f4 | Already aqua-cream; use as is, 4 frames |
| Dash smear (Purr dash, replaces the cream capsules) | TS/05...fx_03_dash_speed_smears f1 to f4 | Re-key (semi-holed); behind the pair |
| Pickup ring | PACK/14 mfx_01 flash ring, else fx_07 f3 star burst | 100 ms freeze, ring scales 0.6 to 1.4 |
| "!" tell, stun stars, hearts | TS/05...fx_08_cartoon_reactions f2 (stars), PACK/14 mfx_06 ("!"), mfx_07 | Replaces code drawBang / drawStunStars |
| Scarf bells [5] | TS/10...wpn_17 f1 bell (plain gold bell, no glow) at 22 px, three in a row | design-v3 lines 162 and 219: health is three SILVER bells that always hang on Bobbin's scarf. So they stay on him, but as bell art at about 0.1 KL hanging from the scarf knot (follow the scarf anchor), not three discs floating beside his head. wpn_17 f1 is gold: desaturate to warm silver (this is a sanctioned non-Hush silver; keep it warm, #cfc8b8). A lost bell drops and bounces once. |
| Ammo | see per gun | Never dots across Button's face |
| Gun name lettering ("PEPPER!") | HUMAN or font | Player-facing text: must come from localised strings in 7 languages, so it is lettering set in the game font on a fx_08-style burst plate, not baked art |

B1. Per gun (held / pickup / projectile / flash / impact / HUD)
Px in this table: projectile, held and icon sizes are test-frame px (134 px per KL). Flash sizes "60 px" and "120 px" are design-v3's own numbers on its 1080-high frame (0.32 and 0.65 KL).
| Gun | Held | Pickup (sleeper in world) | Projectile | Flash | Impact | HUD / pocket icon |
|---|---|---|---|---|---|---|
| Flick (start) | nothing held: Bobbin's paw. Use kit rider_throw frames for the pose | none | TS/05_fx_pickups__fx_05_button_projectiles f2 (teal button), 40 px, spinning (rotate 40 degrees per frame plus a 70 percent x-squash every other frame). Not f1 (coral) | B0, 60 px | fx_05 f3 (button cracking) then f4 (shards), 2 frames, plus fx_02 f1 | fx_05 f2 at 56 px |
| Flick EX (button volley) | same | none | same sprite hue-shifted to brass #c99a3a (there is no clean gold button: f3 and f4 are mid-break), 52 px, 5 in a fan | 120 px | fx_02 f2 | none |
| Pepper Mill (L1) | DECISION for Herman, see B2. Interim: WEB/shaker.png cut off its tile base (top 120 px of the 162 x 188 file), 0.5 KL, cap forward, tilted with aim. Tested in pepper_test.png: it reads as a real object in the same ink as the kittens, but it sits on Button's forehead unless it is anchored at Bobbin's paws and drawn behind his head | WEB/shaker.png on its tile (ships today); asleep state = fx_10 f1/f2 web draped over it (replaces the code dashes and scribble) | The bead with its speed lines from TS/10...wpn_13 (beads at (501, 317, 635, 356); take one), recoloured dark brown (greys and teals remapped #28140c to #d2965a), 0.16 KL, rotated to velocity (it has a trail, so never random rotation), 5 per shot in a 40 degree fan. Tested at phone scale in pepper_test.png: reads as peppercorns. Not the wpn_10 f2 flecks: they are a few px each at native size and would break the scale cap | 120 px, tinted brown-amber | small brown puff, 0.45 KL, 2 frames: the loose satellite lobes of wpn_10 f4 (about (905, 300, 975, 380) and (1205, 410, 1260, 450)), recoloured. Do not box-crop f3: my test cut left a hard straight edge (pepper_test.png, centre) | interim: shaker at 56 px |
| Pepper EX (Sneeze Cloud) | same | none | cloud body from wpn_10 f4, right 60 percent of (896, 177, 1263, 458), face and shaker excluded; greys remapped dark #3a1e12 to light #e2b278. Tested beside the kittens in pepper_test.png: it is the strongest single weapon image available. Cut from x 1060 rightwards and mask the jet stem by hand (my box at x 1010 still caught the shaker's corner). 2 KL wide, scale pulse on twos | none | as above on each enemy inside | none |
| Toothpick Crossbow (L2, browser only) | HUMAN, B2 | HUMAN (jar of cocktail sticks). Interim: REF 20 cork tin (1676, 520, 2016, 788) is wrong (corks); leave the code jar until drawn | REF 21 pin (760, 748, 904, 948): the pin shaft only, rotated horizontal, head recoloured wood; or one needle from TS/10...wpn_08 f1 with the coral ribbon cropped off. 90 px | 60 px | fx_02 f1 plus the bolt sprite left stuck for 4 s (the foothold) | HUMAN with the gun |
| Pin Gun (L4, not built) | HUMAN (cranked pin tin). Nearest: REF 20 match tin (40, 496, 296, 788), wrong content | REF 21 pincushion (1112, 732, 1324, 948) as the sleeper | wpn_08 f1 single needle, ribbon cropped, 60 px; or wpn_14 bolts with the kitten cropped out | 60 px | wpn_08 f4 sparks | TS/10...wpn_24 f2 (safety pin) |
| Thread Seeker (L5) | REF 21 spool (76, 720, 260, 948) or TS/10...wpn_03 f1, 100 px | PACK/03 rolling_thread_spool f1 | TS/10...wpn_15 f2, f3 (needle with wisp trail), recolour coral wisps to aqua | 60 px | wpn_15 f4 | wpn_24 f3 (spool) |
| Soap Bar (L7) | REF 20 soap (912, 184, 1052, 400), recoloured from pink to cream-aqua (coral rule) | REF 20 soap dish (820, 572, 1156, 796) | same soap, 70 px, tumbling | none (lobbed) | TS/05...fx_06_aqua_steam_puffs f1 to f3 as lather | soap at 56 px |
| Lucifer Match (L8) | TS/10...wpn_05 f1 (unlit) and f2 (lit) | REF 20 match tin (40, 496, 296, 788) / WEB/tin_match.png | wpn_05 f3 flame jet | the flame itself | wpn_05 f4 burst; smoke puff recoloured from aqua-white to cream | match at 56 px |
| Magnifying Glass (L10) | HUMAN | HUMAN | beam: HUMAN | none | fx_02 f1 | HUMAN |
| Cork Popper (L11) | HUMAN pop-gun. Interim thimble from TS/10...wpn_06 f1 | REF 20 cork tin (1676, 520, 2016, 788) | wpn_06 f3 corks / REF 20 cork (1700, 224, 1808, 384), 44 px | wpn_06 f2 plume tinted cream | wpn_06 f4 | cork at 56 px |
| Firefly Jar (L11 secret) | HUMAN | HUMAN | HUMAN | none | fx_07 f3 | HUMAN |
| Hat-pin Rod (L13) | HUMAN. Nearest: REF 21 pin (932, 748, 1076, 948) enlarged past the ink cap, so no | HUMAN | HUMAN (lightning) | fx_02 f1 | fx_02 f2 | HUMAN |
| Spring Ricochet (L14) | TS/10...wpn_11 f1 coil | wpn_11 f1 | bead: HUMAN. Interim: the teal bead cut from wpn_13 f2 | 60 px | wpn_11 f4 | wpn_11 f1 at 56 px |

Wonder Weapons (paid, not built): Teapot Steam Cannon = TS/10...wpn_18 steam frames, body HUMAN; Gramophone = WEB/acts/vox_1.webp horn as reference only (it is a boss), body HUMAN; Yo-yo = wpn_03 f1 to f4 (complete as is).

B2. Held-gun assets that need a human (spec for each: inked like the kittens, 2.5 to 3 px warm ink at the reference frame, flat colour plus one shade, paper grain, transparent PNG, drawn at 2x display size)
| Asset | Size at reference frame | Frames / states | Notes |
|---|---|---|---|
| Wooden Pepper Mill (held) | 120 x 70 px display, draw at 240 x 140 | 8 aim angles are done by rotation, so: 1 body, 2 crank positions (on twos), 3 fill states (full, half, empty, for "ammo visible in the object"), 1 tossed-empty | Turned wood #b5813f, brass crank, grinder mouth is the muzzle. Cranked like a hurdy-gurdy per design-v3. |
| Decision, not mine to make | | | The only real "gun" drawing in the pack is wpn_13 (brass thimble barrel with key grip). It reads very well in hand at 110 px and would make the weapons look upgraded today, but it is not a pepper mill and carries a Cuphead weapon name. Options for Herman: (a) commission the mill above and ship the shaker interim; (b) accept wpn_13 as a generic "rig" body that every gun clips onto, with the object (shaker, spool, match) sitting in the thimble cup; (c) hold the painted shaker itself. I recommend (a), with (b) as the interim only if he signs off the likeness and the design change. |
| Clothes-peg Toothpick Crossbow (held) | 130 x 80, draw at 260 x 160 | body, 2 string states (drawn, loosed), bolt loaded / empty | Wooden peg, thread string, cocktail-stick bolt |
| Cocktail-stick jar (pickup) | 110 x 150 | asleep, awake | |
| Pin tin with crank, Magnifying glass, Pop-gun, Firefly jar, Hat-pin rod (held + pickup + icon each) | about 120 x 80 held, 110 x 130 pickup, 56 px icon | body + 2 action frames + 3 fill states where ammo applies | Not needed until those levels exist in Swift |
| Gun name burst plates | 360 x 140 | 1 blank plate | Lettering from strings |

### C. HUD and controls (always on screen)

| # | Offending element | Replace with | Treatment |
|---|---|---|---|
| C1 [6] | HUD: navy rectangle, system font, flat bar, square pips, "Purr" text | Cog counter: REF 20 cog (44, 916, 296, 1184) or shipped WEB/cog.png at 64 px plus the number. Purr meter: design-v3 line 221 says "5 pips, shown as a small purring cat face beside the bells". No cat-face meter exists in the art: HUMAN (inked cat face, 64 px at 1x, 6 states: 0 to 5 pips lit, plus a 2-frame purr when full). Interim, and a decision for Herman: the owner's own REF/12-ui-and-pickups-sheet.png curled-tail gauge (1600, 96, 1888, 384) at 96 px, which is labelled PURR METER on his sheet but contradicts the design text. Bells: on the scarf (B0), not in the HUD; a HUD echo is optional. Ribbons: WEB/ribbon.png at 48 px, dimmed copy for "not found yet" | No panel. Glyphs sit directly on the picture, each on a small soft dark-navy pad (same blurred blob as the contact shadow, 40 percent) so they hold on the bright moon. Purr fill: the gauge art is drawn lit; show the unlit state by a desaturated, 50 percent darkened copy and reveal the lit copy with a mask along the tail's arc (5 steps). Numbers in the game's display face (whatever docs/studio-plan.md "Japanese and Korean typography" fixes; I did not read which face, and it must cover ja and ko), cream #f3e6c4 with a 2 px ink edge; never the system font. Top-left cluster order: cog + count, ribbons; Purr meter under them. Tested in mock_frame.png top-left (needs the pad). |
| C2 [7] | Touch buttons: translucent yellow discs with English words | WEB/btn_paw.png (Jump / main), WEB/btn_swap.png (Swap). For Throw and Headbutt: blank the paw out of btn_paw (fill the centre with its own teal, sampled) to get a matching rim, then add an icon: Throw = fx_05 f2 button; Headbutt = fx_02 f2 burst in cream. Jump keeps the paw (btn_paw as drawn); Swap keeps btn_swap. tuning.json says four discs plus the floating stick, so that is the full set | 150 px main, 104 px secondary, 85 percent alpha, 100 percent and 0.94 scale when pressed. No words on buttons, my recommendation (icons need no translation and the owner's own button art has none); this changes what ships now, so it is in section 7. Labels stay in How to Play and VoiceOver, from strings. Left-handed layout mirrors positions. |
| C3 [7] | Pause: square with two bars | Blank rim from btn_swap (centre filled with its own red, then recoloured to brass) plus two cream bars | The two bars are the one code-drawn mark allowed; better, cut two cream tile blocks from the REF 21 counter top and stand them upright. 72 px. |
| C4 [22] | HP bars over enemies (flat rects), hint box with ruled underline | HP: none for normal enemies (hit flash and knockback carry it); bosses use a row of wpn_17 bells or a REF 14 paper strip with an inked edge. Hint box: REF/14-texture-painted-paper.png cut to a torn-edge caption strip | Caption text in the display face, ink on cream |
| C5 [21] | Cog and ribbon halos: flat concentric gold circles; cogs tiny in Swift | TS/05...fx_07_pickup_collect_pops f2 sparkle behind uncollected ribbons only; cogs get no halo | Cogs at 0.35 KL (64 px), spin using WEB/cog.png and cog_edge.png (2 frames plus flips = 4-step spin). Collect = fx_07 f3, f4. |

### D. Level 1 set pieces

| # | Offending element | Replace with | Treatment |
|---|---|---|---|
| D1 [12] | Old Sack boss: flat brown blob, dot eyes | HUMAN. Only source is the REF 22 patched sack (1808, 92, 2012, 316), 204 x 224 native, no face. Boss size needs 2.5 to 3x, past the 1.25x ink cap | Spec: inked flour sack with rope neck and blue patch (keep the REF 22 design), rubber-hose arms with cream gloves, face. 560 x 620 px display, draw at 2x. States: idle (2), wind-up, slam, hurt, slump/freed (matching sack_* and drawSlump), far-shelf silhouette (1, 160 px: here the REF 22 sack at 0.75x works as is, no face needed at that distance). Interim until drawn: the REF 22 sack at 1.25x for the far copies only; the boss fight keeps its current sprite. Alternative for Herman: make Level 1's boss one that has finished art. |
| D2 [13] | Teacups, saucers, teapot band, pedestals, sugar raft, tea bath | Cup: REF 21 (532, 240, 736, 416) (ships as WEB/cup.png). Saucer: (784, 284, 980, 416) (WEB/saucer.png). Hung cups: same cup with its tile base cropped, hung on REF 22 chain (1096, 44, 1244, 336) recoloured brass to thread-cream, or the copper pot on chains in PACK/04_level_art/act1_03_platform_kit.png. Raft: TS/10...wpn_09 f1 sugar cube tinted cream. Tea bath: REF 22 basin water surface (top of (1540, 144, 1820, 328)) tiled, tinted tea amber with an aqua edge. Spout ledge: REF 22 copper pipe (0, 356, 2048, 480) segment. Teapot: HUMAN (china teapot platform, 700 x 520 display, blue-band pattern matching the cup; states: lid on, lid off, pouring) | All vector cups, triangles and X-strings deleted. Interim teapot: the painted kettle inside plate p_act1_02 is background only, so until drawn use the REF 22 basin as the pot body. |
| D3 [13] | Pour stream | HUMAN: liquid pour, 90 x 400 display, 3-frame loop, amber tea with aqua highlights, inked | Interim: REF 22 steam geyser column (1204, 28, 1544, 336), lower stalk only, flipped vertical and tinted amber |
| D4 [14] | Spoon seesaw on ruled towel | REF 21 spoon on tile (76, 272, 292, 416) / WEB/spoon.png; pivot = one cream tile block from the counter top | Rotate the spoon sprite about the pivot; contact shadow |
| D5 [18] | Sugar cube (carryable), lid, flour, dune, matchbox wall | Cube: wpn_09 f1 (f2 to f4 = crack and crumble for breaking). Flour / dune: REF 21 flour spill (1630, 470, 1975, 525, from the counter row) stretched no more than 1.25x and stacked; heap: wpn_09 f4 tinted cream. Lid: REF 20 tin lid, right part of (1676, 520, 2016, 788). Matchbox wall: WEB/matchbox.png stacked (ships) | Cream tint on anything white |
| D6 [15, 16] | Crust bowl on trapezoid with dashed coral ring; shaker web scribble; tin ring | Bowl: WEB/bowl.png, bowl_cracked.png on a cream tile block. Web: fx_10 f1, f2, or the REF 22 corner web (1828, 952, 2028, 1188) | Delete every dashed ring and code stand. "Pounce me" is shown by a coral ribbon tag or coral rim that is part of the art, plus the hazard-outline option. |
| D7 [17] | Sleeper: outline egg with a triangle ear | PACK/12 npc_05 f1 (mother cat curled in basket; tested at game scale in sheets/fit_on_game_colours.png). Do not use f3 | 330 px; Z's from fx_08 or lettered in the display face |
| D8 [19] | End door: flat tan panels, yellow dots | One drawer front cut from the REF 21 counter (one drawer is about (300, 590, 520, 690)), scaled and stood upright as a cupboard door; brass knob is already on it | Within 1.25x only if the door is at most 1.3 KL tall; if the door must be bigger, HUMAN: inked cupboard door, 260 x 420 display, closed / ajar |
| D9 | Hazards (flame, spikes) | REF 21 burner flame (about (1310, 385, 1530, 530)), thumbtack (1400, 948, 1568, 1164), hot iron (1668, 916, 1884, 1164) | Replace red saw-tooth triangles everywhere |
| D11 | Rope wall | No thick rope exists. Interim: REF 21 thread tightrope line (about (110, 1020, 1185, 1040)) rotated vertical and tiled, or REF 22 chain (1096, 44, 1244, 336) tiled | HUMAN for a proper one: inked twisted rope, 0.25 KL wide, 2 KL tileable segment plus a knot end |
| D12 | Purr aura (radial gradient) and EX dash capsules | TS/10...wpn_20 f3/f4 gold swirl with the key cropped out, or wpn_17 f2 ray burst with the bell cropped out, behind the pair; dash = fx_03 smears | No code gradients |
| D13 | Aim chevron | TS/05...fx_09 f3 single chevron, cream, 0.2 KL | |
| D10 | Enemies L1 | already art (bunny, moth) | Add hurt frame use: WEB/bunny_puff.png on hit |

### E. Opening, cards, menus

| # | Offending element | Replace with | Treatment |
|---|---|---|---|
| E1 [23] | Opening cutscene: flat vector cat, basket, window, Z's (baked/opening_0..5) | Room: p_act1_04_clock_nook.png graded (lighter grade: brightness 0.9, it is a story panel). Mother: PACK/12 npc_05 f1 / f4. Brothers: WEB/kit frames. Cream jug and Brewster: WEB/act1. Window: WEB/bg_window.png | Recompose each of the six panels from these; export to the same file names. Hide touch controls during the opening (they sit over the caption in 04-opening). Caption on a REF 14 paper strip. |
| E2 [24] | Title / menu: plain serif text, flat yellow rounded buttons, navy veil | Backdrop: WEB/bg_window.png full-bleed (already there; remove the veil, use the floor vignette instead). Logo: REF/24-logo-lockup-variants.png, one lockup keyed, as the brand mark (brand mark only, not translated). Buttons: plates cut from REF 14 paper with an inked edge, or HUMAN: one inked brass-framed plate, 520 x 110 display, normal / pressed | Kittens on the sill from WEB/kit idle frames so the title has the cast on it. Text from strings in the display face. VoiceOver labels unchanged. |
| E3 [24, 25] | Pause, results, title card, Pocket pick, Freed card: dim rect and text | Panel: REF 14 paper, torn edge, ink border. Frame for results: gilt frame from PACK/08 p_act4_06 with its painted scene cut out. Proscenium: PACK/04_level_art/foreground_transparent/act1 drapes (keep clear of controls). Gun icons: row B1 HUD column. Cogs, ribbons, bells: the same glyphs as the HUD | One card system, five uses. Results is a paper card with glyph rows, not a text table. |
| E4 | Level select ("The House") | REF/23-house-cutaway-map.png | Check for baked English first; rooms become the 15 level buttons |
| E5 | Settings | SwiftUI stays (accessibility), but on a REF 14 paper background with the display face for headings | Stock toggles are fine; tint brass |

### F. Levels 2 to 15 (browser only today; same rules, terse)

| # | Offending element | Replace with | Treatment |
|---|---|---|---|
| F1 [26] | L2: orange bars, chevron slabs, blue grid panel, jar, sponge, bridge | REF 21 rolling pin on tile (1652, 252, 1988, 404), grill (1260, 252, 1584, 384), tape bridge (1380, 788, 1956, 924), shelves; REF 22 sponge (1204, 150, 1400, 336, left part of the merged box), basin; PACK/04 act1_03 and act3_03 platform kits (whisk, soap, taps) | Key the kits (no cut-outs exist). Jar: HUMAN with the crossbow. |
| F2 [27] | L3: brown slab walls, yellow goblet burners, dashed red strips, butter wedge, chalk rings, orange boss bars | Burners: REF 21 flame. Walls: WEB/matchbox.png stacks or counter drawer fronts. Toast / stove plate: WEB/act1. Butter, mortar, whip, timer, tray: HUMAN (each about 200 x 160 display, inked) | Boss attack bars: see F3 |
| F3 [28] | Boss attacks: flat red rectangles, gold discs | Per boss from existing sheets: Mangle water = mangle_flood art / fx_06; Shears = WEB/acts shears_lunge; Vox notes = fx_08 f4 notes; Cobweb = cobweb_web, fx_10 f1/f2; Crackle = toast, flame | Telegraph = the "!" (mfx_06) plus a coral rim on the attacking part, never a rectangle |
| F4 [29] | L4/5 crust rectangles, red saw-tooth | REF 21 thumbtack, pins (760, 748, 904, 948), pincushion; PACK/04 act2_03 kit | |
| F5 [8, 30] | Same kitchen counter as the floor in all 5 acts; mirrored backdrops; pale fringes on boss cut-outs | Floors: Act II REF 21 pattern-paper floor (16, 1172, 2036, 1332); Act III REF 22 copper pipe (0, 356, 2048, 480); Act IV REF 22 piano keys (0, 808, 2048, 936 approx.); Act V REF 22 timber truss (0, 1148, 2048, 1340 lower band). Walls: WEB/acts/wall_*.webp plus the other pack 07/08 plates per act, sequenced per 2.8, no mirroring | Re-key the bosses with a second colour-distance pass and a 1 px alpha erode to remove fringes |
| F6 | Uncaptured code-drawn items (drawDresserEdges, drawPickupMoment, drawCrumbs, drawRefuseMark, drawCarryArms, drawSwapChip, drawChalkHint, drawIris, drawClearArt, drawZ, dressform) | Crumbs: wpn_09 f3 fragments. Refuse mark and "!": mfx_06 / fx_08. Swap chip: WEB/btn_swap.png small. Iris: keep (a black iris wipe is period-correct and is not a drawing). Carry arms: kit frames with arms (rider_throw). Dress form: PACK/07 p_act2_04 mannequin is painted, so HUMAN inked dress form, 300 x 520 display. Dresser edges: REF 21 counter end caps | |
| F7 | Load-time fallbacks (matchbox/nightlight/cog/ribbon rects, ellipses, star) | none | Acceptable only as invisible-until-loaded placeholders; better to draw nothing than a rectangle |

---

## 4. Needs a human-drawn asset (full list)

Priority order. All inked to match the kittens unless marked painted.
1. Wooden Pepper Mill, held (B2). Blocks "weapons look upgraded" being fully true on Level 1.
2. Old Sack boss (D1).
2b. Purr meter cat face, 6 states (C1), unless Herman keeps the tail gauge.
2c. Thick rope segment (D11).
3. Open-drawer interior plate, painted (A4).
4. China teapot platform and the pour stream (D2, D3).
5. Menu button plate, 520 x 110, normal and pressed (E2). Low effort, high visibility.
6. Clothes-peg crossbow and its jar (B2): needed when Level 2 reaches Swift.
7. Gun name burst plate (B2).
8. Cupboard end door, only if it must exceed 1.3 KL (D8).
9. Later guns: pin tin, magnifying glass, pop-gun, firefly jar, hat-pin rod, ricochet bead (B2).
10. L3 props: butter, mortar, whip, timer, tray; L5 dress form (F2, F6).

Everything else in section 3 can be built today from existing files.

## 5. Order of work (what removes the code-made look fastest)

1. Wall plates graded and sequenced, with posts at joins (A1). Largest area; changes every frame.
2. Counter from REF 21 to the screen bottom, shelves without boxes, soft shadows (A2, A3, A5).
3. Shots, muzzle, impacts, sneeze cloud as sprites; gun out of the faces (B0, B1 flick and pepper).
4. HUD glyph cluster and art touch buttons; film filter off the HUD (C1 to C3, A7).
5. Drawer opening with real-scale cutlery (A4 interim).
6. Level 1 set pieces: cups, seesaw, cube, bowl, web, sleeper, door (D2 to D8).
7. The Hush as tendril edge plus drained wall (A6).
8. Opening panels and cards (E1 to E3).
9. Title and menus (E2, E4, E5).
10. Levels 2 to 15 (F).

## 6. Acceptance test (look, do not measure)

Take any gameplay screenshot and ask: is there a pixel that is a flat fill with a fat uniform stroke, or a flat fill with no line at all? If yes, it is not done. Then squint: the kittens, the enemy and the shots should be the three brightest, warmest things; the wall should read as one dark cool mass; nothing on the wall should look standable; every standing thing should have a soft shadow under it.

## 7. Open decisions for Herman

- Pepper Mill held art: commission (recommended), or accept wpn_13 as a shared "rig" body, or hold the shaker.
- Old Sack: commission, or change Level 1's boss to one with finished art.
- Derived ink outline on pack FX (2.2): allowed under "no generation", or not.
- Pack likeness review before any pack art ships (2.9).
- Purr meter: cat face per design-v3 (needs drawing) or the tail gauge from his own UI sheet (exists).
- Touch buttons without words (icons only).
- iPad sharpness: REF 21 pieces and pack plates are upscaled 1.6x to 2.3x on a large iPad; accept for now or commission larger masters.
- Which display face carries the HUD numbers and card text in all 7 languages (not checked against studio-plan).
- Whether gun power tiers are wanted at all; design-v3 has none.
