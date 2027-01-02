# Button & Bobbin: art catalogue

Paths: REPO=/home/user/ButtonBobins  PACK=/tmp/claude-0/s/310881475680/scratchpad/pack/Art/Pack  (507 files, matches branch origin/cursor/cuphead-pinocchio-art-pack-019b)  SHEETS=/tmp/claude-0/s/310881475680/scratchpad/artfix/sheets
"App" = the Swift build (Level 1 only). "Web" = web-playtest. Swift usage is read from code; simulator captures are blank from about play-11580 (except 17100), so nothing past there is verified by eye.

## 1. What is wrong in the build (seen in shot_*.png in SHEETS)
- Room wall `baked/wall_0..54.jpg`: flat teal with a darker top stripe and flat red silhouette shelves, painted by code. Only the window tile (bg_window) is real art.
- Dresser drawer `baked/drawer_0..6`: flat plum bands and silhouette cutlery, code.
- Below the counter and the drawer top: plain colour rects (GameScene.swift drawFloor, "drawerTop").
- Opening `baked/opening_0..5`: code-drawn room, mother cat, door, window, clock, next to real sprites.
- Boss Old Sack `sack_*`, cube, seesaw, cups, saucers, teapot, spout, pour, lid, flour, dune, teabed, sleeper, hung cups, ledges (partly shelf wood), gun `mill.png`: code drawings.
- Weapons: every shot, cloud, puff, dust, bell and cog ring is a flat disc (Assets.disc). The held gun is the code-drawn mill.
- HUD (navy rect, bar rects, pip squares), touch buttons (yellow discs with text), pause (square and two bars), title/freed/pick cards (dim rect and system-style labels), Hush (three grey alpha rects): all code.
- 04-opening: touch controls draw over the opening and the caption.

## 2. Groups: style and use
| Group (sheet) | What / style | Used |
|---|---|---|
| Art/Reference (repo_reference) 27 | Concept sheets and key art, inked rubber-hose and painted | Source for web root props. Not bundled. 05-09 key art has characters and mock HUD painted in: not usable as backdrops. 10, 24, 28, 29 have English text. 12 UI sheet has labels (crop icons only). 14 paper texture and 23 house map are unused and useful |
| Art/Gen/button (repo_gen_button) 8 | Code-made puppet Button, off model | Unused. Do not use |
| web root (repo_web_root) 43 | Inked painted props and older kitten poses | 25 in manifest. Bundled in App: cog, ribbon, night-lights, matchboxes, tin, bowls, shelves, counter_strip, cup/saucer/shaker/spoon/fork, bg_window. btn_paw/btn_swap used by web touch buttons, NOT bundled. grill, tin_match unused. 18 old pngs are in no manifest (bobbin_*, button_*, pair_*, rider_run_*.png, moth_*.png, bunny_*.png) |
| web act1/ (repo_web_act1) 25 | Clean inked cels: Brewster, bunny, moth, Crackle, cream jug, fork, muzzle, splash, toast, stove plate | Web L1-3; App uses bunny, moth, muzzle (brewster/cream jug only inside opening jpgs) |
| web acts/ (repo_web_acts) 28 | Bosses (Cobweb, Mangle, pincushion, shears, Vox) and 10 painted walls | Web L2-15 only. Walls are pack 07/08 plates regraded (bg_stove = p_act1_01) |
| web kit/ (repo_web_kit) 43 | Rider/Bobbin/Button frames, consistent | Web and App (App never draws rider_panic_*, rider_victory_*, button_walk/dare_*, bobbin_tug/hop) |
| App art/ (app_level1_art) 80 | Copies of the above | Bundled |
| App baked/ (app_level1_baked) 114 | Code paintings. Art composites: set_tin*, set_shaker*, set_bowl* (sprite plus code stand/outline), hung_*/ledge_* (code with some shelf wood) | Drawn. This is the "code made" set |
| pack 01, 02 | Inked 4-frame motion sheets, flat grey ground | Partly used as kit/act1 frames |
| pack 03 | Living props with faces, inked | Only cream jug. Rest unused |
| pack 04 | Painted backdrop + midground per act (dark, with Hush wisps drawn in), inked platform kits on grey, green-screen foreground frames (keyed copies in foreground_transparent) | Unused |
| pack 05 | Inked FX | Muzzle only |
| pack 06 | Cel filter shaders | Film.swift has its own; not checked further |
| pack 07, 08 | Painted gouache plates (no ink outline), painted platform pieces, hanging dressing on green, Hush variants, 6 bonus rooms | Only the 10 wall plates and stove (web). Unused in App |
| pack 09 | Kitten motion sheets, inked, very consistent | Partly (kit/). Unused: thimble slam/hide, paw swipe, dizzy, wall slide, ledge climb, rope climb, ground pound, crouch, parry |
| pack 10 | Weapons and projectiles, inked | Unused (none) |
| pack 11, 12 | Bosses and NPCs, darker, heavier shading | Pincushion, Cobweb partly in web |
| pack 13 | Enemy roster, inked | Fork only |
| pack 14 | Clocks, props, FX, inked | Splash, probably gramophone (Vox) |
| pack 15 | Canon bosses Crackle, Snip & Snap, Mangle | Used in web (regenerated crops) |

Style rule: pack 04 kits, 05, 09, 10, 13, 14 = touchable layer. Pack 07/08 and 04 backdrops = background layer. 07/08 platform pieces are painted and low-contrast: dressing only, unless an ink outline is added.

## 3. Needs and candidates
Frame numbers are left to right, 1-4, in the 1280x720 sheet. Screen scale is about 185-190 px/KL, so a pack frame (about 300 px) is sharp up to about 1.6 KL; bigger use upscales.

| Need | App draws now | Candidate | Fit / work |
|---|---|---|---|
| Floor / counter | counter_strip (480x40) + code rects | REPO/Art/Reference/21-platform-kit-acts-i-ii.png long counter with drawers, about 1975x160 native | BEST: inked, flat, same design as shipped strip. Use instead of the 105 px pack 04 copy. Tile it; no colour rect under it. Key grey |
| Room wall | code teal | 07: p_act1_02_workshop_hearth, _03_pantry_shelves, _04_clock_nook, _05_midground_counter; 04: act1_01/02 | Very good. Dim/desaturate so inked things pop; join with mirror or crossfade; 1.5x upscale is acceptable for painted |
| Dresser drawer interior | code plum | p_act2_03_haberdashery_wall (wood drawers) or p_act1_03 | Partial: no true open-drawer interior exists |
| Shelves / ledges | code + shelf_short | Ref 21 top row (long bracket shelf about 915x165, two short); same art at lower res in pack 04 | Excellent, high res |
| Platforms: cups, saucers, rolling pin, grill, spools, pins | code | Ref 21 rows 2 and 4-5 (spoon, fork, cup, saucer, shaker, grill, rolling pin, spools, pins, pincushion, tape bridge, thread tightrope, pattern-paper floor); pack 04 act1 copper pot on chains = swing cup | Excellent. Hanging cups need a chain cut from the pot, or Ref 22 chain |
| Teapot raft, spout, tea pool | code | Ref 22 metal basin with water (pool), tug boat (raft), steam geyser, long copper pipe (spout platform); Brewster for the teapot character | Good composite (recolour copper to china if wanted) |
| Seesaw spoon | code | Ref 21 spoon on tile block; or wpn_12 f1 | Excellent |
| Sugar cube box | code | 10 wpn_09 f1 (f2-4 = break) | Excellent |
| Flour / sugar dune | code | Ref 21 flour spill; wpn_09 f4 heap | Good |
| Rope wall | code | Ref 22 chain, or rotate the Ref 21 thread line and tile | Fair; no thick rope |
| Pour stream | code | Ref 22 steam geyser; 14 mfx_04; 05 fx_06 | Partial: no liquid pour stream |
| Hazards: webbed objects | code lines | 05 fx_10 f1-2 webs over the shaker/tin | Excellent |
| Hazards: flame, spikes, lid | code / none | Ref 21 burner flame, spike (thumbtack), hot iron; Ref 20 tin with lid; 14 prp_05 spring pad | Good. Keep the hazard outline option |
| The Hush | grey rects | fx_10 f3-4 swirls along the edge, grey; p_act*_08_hush_* plates | Good; must be composed as an animated edge |
| Pickups | cog, ribbon, night-light art | Ref 20 heart bell, key, dispensers; Ref 12 checkpoint teacup, musical note; 05 fx_07, 14 mfx_05 for collect pops | Excellent (crop Ref 12 icons, labels are baked English) |
| Gun pickup | code mill tossed | 10 wpn_24 (thimble, pin, spool, key); Ref 20 dispensers (match tin, thimble cushion, soap dish, block wagon, cork tin) | Good, no pepper mill |
| Held gun: Pepper Mill (L1) | baked/mill.png | none. Nearest: wpn_13 f1 gun body (thimble + spool + key, crank look, very rich) or wpn_10 f1 shaker | GAP for a wooden mill. wpn_13 is the best "upgraded" look but changes the design |
| Flick button shots | disc | fx_05 f1-2 spinning buttons (or wpn_01); f3-4 hit break | Excellent |
| Pepper shots and cloud | disc | wpn_10 f3-4 dark cloud (recolour brown); peppercorn = recoloured wpn_13 bead, shrunk | Good |
| Toothpick crossbow | disc/none | bolt: Ref 21 pin or wpn_08 needle; gun: none (wpn_21 is a slingshot pose) | Bolt good, gun GAP |
| Later guns | not in App | Pin wpn_14/02/08; Thread wpn_15/03; Soap Ref-20 soap + wpn_19; Match wpn_05; Cork wpn_06 (thimble, not pop-gun); Spring wpn_11; supers wpn_17/20/23 | Magnifying glass, Firefly jar, Hat-pin rod: GAP |
| Muzzle, impact, dust, puffs | muzzle art + discs | 05 fx_01 dust, fx_02 hit, fx_04 muzzle, fx_06 steam; 14 mfx_01/02/03/08 | Excellent. mfx_03 has Brewster in every frame: crop dust only |
| Reactions | none | fx_08 stars/drops/notes, mfx_06 "!" tell, mfx_07 hearts | Excellent |
| Scarf bells | disc | wpn_17 f1 bell | Excellent |
| HUD frame / meters | rects | Ref 12 PURR METER (curled tail gauge, glowing segments), cog, ribbon; Ref 20 heart bell; Ref 14 paper panel; gilt frame (pack 08 p_act4_06) has a painted lantern scene inside that must be cut out | Purr meter exists: reveal its fill by masking. Plain bars/pips panel art: none |
| Touch buttons | yellow discs | repo btn_paw, btn_swap (in repo, not bundled); blank one to make matching discs, then icons: throw = fx_05 button, jump = fx_09 f3 chevrons, headbutt = fx_02 burst | Good composite. Pause icon GAP (compose bars on blank disc) |
| Cards (title, results, gun pick, freed) | dim rect + text | Ref 14 paper; gilt frame; p_act4_07 drapes / 04 foreground_transparent as proscenium; Ref 23 house map for level select; Ref 24 logo (English baked in, fine only as a brand mark, needs keying) | Good composite; no ready card or button plate art |
| Opening | code jpgs | 12 npc_05 f1/f4 mother cat (do not use f3, peace sign), brewster_*, cream_jug, npc_01 Old Tock, cobweb_*, kit bobbin/button; plate p_act1_04 clock nook or p_act1_02 | Excellent: nearly all of it exists |
| Sleeper (mother cat in level) | code | npc_05 f1 | Excellent |
| Boss Old Sack | code | Ref 22 patched cloth sack (top right, about 270x200, no face); add eyes/brows/mouth cut from Ref 27 bosses and gloves/shoes from enemy art | PARTIAL: a composite is possible, but it needs 2-3x upscale at boss size and new mood poses. Alternative: a boss with real art (Crackle) - design decision |
| Enemies L1 bunny, moth | art | already art | fine |
| Foreground framing | none | 04 foreground_transparent/act1 | Good, keep clear of controls |

## 4. No fitting art (say plainly; checked against Ref 12, 19, 20, 21, 22, 27 and the pack)
1. Wooden Pepper Mill (held gun).  2. Clothes-peg crossbow (gun).  3. Magnifying glass, firefly jar, hat-pin rod.  4. Ready-made Old Sack boss with face and moods (only a plain sack, Ref 22).  5. Pause icon, card button plates, results card, plain meter bars/pips.  6. Liquid pour stream.  7. Thick vertical rope.  8. Open-dresser-drawer interior.

## 5. Cut-out quality (SHEETS/mag_*_cut.png, on magenta)
- Enclosed grey is NOT keyed: scissor loops (shears, sewing_snapping_shears, Cobweb capes), legs of forks, salt shaker, teacups, horse, faucets, candle bases, sewing machine, safety pins, clock weights, grey floor shadows. Fix with a second colour-distance key (sample each sheet's ground) before use.
- Soft effects are semi-holed (magenta shows through): fx_01 f3, fx_03, fx_06 f3, web in cobweb_04. Re-key with a tighter tolerance.
- A few frames touch the sheet crop and may clip (jester act4 idle, clocks). Frames are not on an exact 320 px grid: slice by connected components.
- No cut-outs exist for 04 platform kits, 07/08 platform sheets or green hanging sheets: key them yourself.

## 6. Do not use / check
- The pack README itself describes its targets as "Cuphead-style", "Chip 'n' Dale" and "1940s Disney Pinocchio". Owner should review likeness before shipping pack art. (wpn_14 is solo Button and reads acceptably, slightly Chip-like.)
- White plumes (wpn_06, wpn_09 f4) break the "never pure white" rule: tint cream/aqua. Grey characters (fork, salt shaker, thimble knight, boiler; toasters/shears in Ref 27) clash with "grey is only the Hush": tint.
- clk_03 drummer: wooden puppet boy, reads as Pinocchio.
- act4_brass_candelabra (faces): reads as a well-known film candelabra. Frame 1 (no candle faces) is lower risk.
- sewing_snapping_shears (pack 02) and gas_burner_flame (pack 03) carry little cartoon characters close to Cuphead's look / off-model cats.
- Art/Gen/button; old web-root pose pngs; key art 05-09 as backdrops; any art with baked English for UI.
- 11 act1 stove, act3 boiler, act4 jester are not canon bosses (canon: Crackle, Snip & Snap, Mangle, Vox, Cobweb).

## 7. Notes on sources and checks
- Ref 19 (enemy roster) and Ref 27 (Crackle, Snip & Snap, Mangle, Vox poses) are high-res, flat inked and closer to the kitten style than pack 11/12/15. Both unused in App; prefer them for new enemies/bosses.
- Fit check at game scale: SHEETS/fit_on_game_colours.png. Kittens are about 200 px tall at 190 px/KL. wpn_13 gun reads well in hand (needs about 110 px); npc_05 matches as inked but is furrier and more shaded than the kittens, fine as Mother (about 330 px, 1.1x of native); fx_05 button and wpn_09 cube read well.
- Provenance: web kit/act1 frames are size-consistent with crops of pack 01 (rider run 274x276 vs 272x273); other attributions are by eye, not pixel-verified.
- Bundled but drawn only inside baked composites or not at all: shelf_*, matchbox_broken, tin_cookie.
- Excluded from sheets: web-playtest/tests/screenshots, docs PDFs. ButtonBobbin/Game/GameScene.swift had an uncommitted edit by the other agent while I read it.
- Sheets: repo_reference, repo_gen_button, repo_web_{root,act1,acts,kit}, app_level1_art_1-2, app_level1_baked_1-3, pack_01..15, pack_04_filtered_and_fg, cut_*_transparent, mag_*_cut, ref_*_full, shot_*, fit_on_game_colours, fullsize_platforms, fullsize_checks (all .png in SHEETS).
