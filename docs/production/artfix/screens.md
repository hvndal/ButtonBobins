# Code-drawn and mismatched art, worst first (repo at 29636cb; GameScene.swift dirty, being edited)

Paths: S = /tmp/claude-0/s/310881475680/scratchpad/artfix ; CI = /tmp/claude-0/s/310881475680/scratchpad/blueprint/ci-53283482970/screenshots (rotate 90).
JS = web-playtest/ ; SW = ButtonBobbin/Game/ ; PACK = art pack Art/Pack (branch cursor/cuphead-pinocchio-art-pack-019b, copy in scratchpad/pack).
"Baked" = browser painters exported to ButtonBobbin/Resources/Level1/baked/*.png by tools/export_swift_assets.js, so fixing the JS painter (or swapping the file) fixes Swift.
Swift bundles Level 1 only. Every L2-15 row is browser-only.

Ranking: things always on screen and visible in the Swift build come first, then Level 1 set pieces, then menus, then browser-only levels (so row 26 can be the harshest clash yet sit low). Positions like "x 190/540" are along Level 1.

## The problem in one line
Characters and some backdrops are painted or inked raster art. Almost everything between them (wall dressing, platforms, set pieces, shots, guns, HUD, buttons, menus) is canvas/CoreGraphics shapes with flat fills and one hard outline weight, or no outline at all.

## A. Bugs that make it look worse than designed
1. **Swift wall is a blank flat teal** (no plum stripes, no tile joints, no window sill/jambs/blind). CI/play-03900.png, play-09240, 20-film-off; baked/wall_1.jpg is a solid colour. Browser shows stripes+bricks (S/shots/l1-100.png). Cause (from reading the code, not re-run): tools/export_swift_assets.js:231 calls L.backdropPanel.paint with k=ppk*0.5 (95) while the context is already in KL units (shot() line 119), so top=floorY-0.95*k is negative and the tile gap (0.03*k) exceeds the tile. Should be k=1. Window tiles (lines 232-233) also skip pn.paint, so no jamb/sill/blind. Placement SW GameScene drawBackdrop 313-340. Fixing k only restores a code-painted wall, so replace it with art as well. Always visible.

## B. Always on screen
2. **Level 1 kitchen wall**: vertical stripes, flat brick splashback, flat rose/teal shelf props (plates, jugs, cups, jars, sacks, bread bin, spice rack) with no ink, beside a fully painted window cut into it as a rectangle. The single biggest complaint. S/shots/l1-100, l1-220, l1-250, l1-430, l1-490. JS level1.js paintWall 1667-1725, props 1418-1662 (STAMPS 1477), rows/plan 1644-1760; game.js drawWindowBackdrop 2855. SW baked wall_N.jpg + drawBackdrop 313. Source art: PACK 04_level_art/act1_01_backdrop, act1_02_midground_parallax (also a painted cup shelf), web assets/art/act1.
3. **Drawer opening section** (first ~40 KL, first thing the player sees): giant flat vector spoons and forks, brown bands, rounded posts, ruled floor line. S/shots/l1-000, l1-012, l1-030; CI/play-00001, 00540. JS level1.js 2052-2170. SW baked drawer_0..6.png, drawBackdrop 332-339. Swift differs: CI/play-00001 has the painted counter strip under the drawer, browser l1-000 has the brown drawer floor.
4. **Weapons (owner's "not upgraded")**. Zoom: S/gunzoom.png, sources S/shots3/shot-base|shot-crossbow|shot-pepper|ex.png.
   - Flick shot is one small cream dot (a trail of dots in Swift). Pepper is a column of brown dots. Crossbow bolt is a line with a triangle.
   - Held Pepper Mill is a brown trapezoid over Bobbin's face; crossbow is a rectangle and an arc floating over the pair. Neither is in his paws, and there is no painted art.
   - Ammo = 8 inked dots drawn across Button's face.
   - EX/Purr dash = four flat cream capsules plus a radial gradient.
   - JS game.js drawHeldGun 3302-3344, shots 3348-3366, cloud 3367-3376, muzzle/dust 3255-3295 (muzzle uses real art, fallback star), drawPurrAura 3599, aim chevron 3394; mill level1.js drawMill 487.
   - SW drawShots 484-516 (every shot is an Assets.disc circle), burst 605-618, ring 620-627, held mill 588-600 uses baked/mill.png (a thick-ink vector hourglass), rotated. Swift has NO crossbow art at all: the only held gun is "mill" (Core has gunAmmo only).
   - Unused art that fits: PACK 10_weapons_throwables (wpn_13 button-stream gun, wpn_10 pepper shaker blast, wpn_08 needle darts, wpn_14 pin fan, wpn_21 Bobbin slingshot poses, wpn_24 pickup icons), 05_fx_pickups/fx_05_button_projectiles, fx_04_throw_muzzle_pops, fx_02 impacts.
5. **Bells** = three white circles with thick black rings floating across Bobbin's head, in every frame. JS game.js 3385-3393. SW drawPlayer 584-587.
6. **HUD**: flat navy rectangle, system font, flat bars, bowtie polygons, circle pips. Every gameplay shot. JS game.js drawHud 3968-4095 (hudText 3878). SW drawHud 642-672 (different layout again: no ribbon shapes, square pips). Art: Art/Reference/12-ui-and-pickups-sheet.png.
7. **Touch buttons and pause**: translucent flat gold discs with system-font words; pause is a square with two bars. CI/play-*, 04-opening; S/shots3/touch-hud.png (browser: dim discs with tiny glyphs, "Pause" text box). SW Controls.swift layout 29-68, brass() 69. JS index.html CSS 95-119. Existing art: web assets/art/btn_paw.png, btn_swap.png (Swift does not use them).
8. **Floor**: the counter strip is painted; any part below it is flat teal with a hard black line (from code; CI frames show the strip art reaching the screen bottom), the same kitchen drawers are the ground in all 5 acts (sewing room, waterworks, parlour, belfry), and floor ends cut square over the backdrop. S/shots/l4-000, l7-000, l13-000. JS game.js drawKindDefault 3461-3475, drawFloorArt 2712. SW drawFloor 342-360. Art: PACK act2..act5_03_platform_kit.
9. **The Hush**: flat translucent grey rectangles with a zig-zag edge, no fog art. S/shots3/hush.png. JS game.js drawHush 3865-3878. SW drawHush 631-640 (no edge at all). Art: PACK 05_fx_pickups/fx_10_hush_grey_tendrils.
10. **Blob shadows**: flat ellipses under pair and enemies, minor. JS paintShadows game.js 2810.

11. **Film filter runs over the HUD and buttons** (Swift): red/green colour fringes and grain on HUD text, so text looks misprinted. CI/21-film-full, 22-live; crop S/film.png. SW Film.swift 51, GameScene relayout 82-88 (whole scene is the effect node; HUD lives in `front`, line 20). Visible whenever Film is Soft/Full.

## C. Level 1 set pieces (seen 1:1 in Swift via baked PNGs; S/baked.png)
12. **Old Sack, the level's boss**: flat brown blob, two dot eyes, cream sticks crossing it. Worst single sprite. S/shots/l1-520, shots2/k-026, k-029. Far Sack on shelves: l1-280, l1-370. JS level1.js paintSack 1189-1262, paintFarSack 1379-1410. SW baked sack_*.png, drawEntity 434-441, drawSlump 459. Seen: x 524 (arena, whole boss fight; far copies x 206-500).
13. **Teacups / teapot finale**: vector cream-and-blue slabs (giant flat band with daisies as the "teapot"), triangle pedestals, X strings; three hung cups are textured art and so clash with the vector ones next to them; sugar raft squares; flat wavy tea bath. S/shots/l1-340, l1-400, shots2/k-020, k-021, k-022, k-018. JS level1.js 722-1065. SW baked teacup, hung_*, teabed, pot_*, pour_*, ledge_saucer*; cube.png for the raft. Art: PACK act1_03_platform_kit (painted cups, saucers), Art/Reference/21. Seen: x 334-383, a long set piece.
14. **Spoon seesaw**: vector spoon on ruled towel. l1-030, k-002, k-030. level1.js 591-660; baked seesaw_*.png. Seen: x 30, first minute.
15. **Crust bowl** (lid on a trapezoid with a dashed coral ring): l1-190, k-009. level1.js 387-416; baked set_bowl*. Art: prop sheet 20. Seen: x 190, one lesson.
16. **Shaker web / tin**: dashed coral square with black scribble over the shaker (k-010, l1-160); dashed ring over the painted tin (k-001). level1.js drawWeb 469, shaker 516; baked set_shaker*, set_tin*. Seen: x 161 and tin 323.
17. **Sleeper**: an outline-only egg with a triangle ear and "z" (reads as a placeholder). l1-490, k-025. level1.js 1740; baked sleeper.png. Seen: x 490, brief.
18. **Sugar cube** (carryable): flat inked cube (k-005, S/shots/l1-075); **matchbox wall** a thin ladder of squares (l1-520, k-026); **lid** flat oval (k-021); **flour/dune** flat white lens (baked/dune.png). game.js paintCubeFaces 2681; level1.js lid 1067, flour 1110, dune 1143, roomWall 1774. SW drawEntity 395, 429-433. Seen: cube x 76, lid 356, flour/dune at the boss 519-536; medium.
19. **End door**: flat tan panels and yellow dots. k-029. JS game.js drawDresserDoor 3449. SW door() 447-456. Seen: x 536, last seconds.
20. **Ledges**: wood plank is art, body under it is a flat brown box. l1-100, l1-160. game.js drawLedge 2732. Seen: many, whole level.
21. **Cog and ribbon halos**: flat concentric gold circles with hard rims; cogs look like stickers (and the edge-on frame reads as a ridged oval). l1-030, l1-310. game.js popHalo 3515 / popBake 3525. Swift has no halo (cogs tiny, CI/play-01500). Seen: 76 cogs, constant.
22. **Shots of UI over play**: "!" and stun stars, hint box with ruled underline in system font. level1.js drawBang 113, drawStunStars 255; S/shots/l1-075. Swift hp bars are flat rects: SW hpBar 476-482, JS game.js 3376-3383. Seen: at each hint and hit.

## D. Opening, cards, menus
23. **Opening cutscene**: completely flat vector cat, basket, window, Z's; a different game from the key art. First thing a new player sees. CI/04-opening; S/shots3/opening.png. JS opening.js 29-358. SW baked opening_0..5.jpg, drawCard 679-688. Art: PACK 01_characters/mrs_brewster_idle_talk_4f, Art/Reference/02, 05. Seen: first run, about the first thing seen.
24. **Title, menu, pause, results**: painted backdrop drowned under a navy veil, logo is plain system text, flat yellow rounded buttons, results is a text table. S/shots/title, pause; shots3/menu, results; CI/01-03. JS index.html + game.js. SW App/Menus.swift (SwiftUI; serif titles, stock toggles). Art: Art/Reference/10-title-screen, 24-logo-lockup-variants. Seen: every launch and clear.
25. **Title card / Pocket pick / Freed card**: flat rectangles and text, no weapon icons. S/shots3/titlecard.png. game.js drawCard 4104. SW drawCard 689-704. Art: PACK wpn_24_weapon_pickup_icons. Seen: start of boss levels.

## E. Levels 2-6 (browser only)
26. **L2 platforms**: orange bars with black ticks, orange slabs with a chevron, pale blue grid panel, over the painted night window. Worst mismatch in the whole game. S/shots2/k-034..k-041, k-049, k-050, k-053. level2.js drawPlate 59-66, crack 88, jar 163, sponge 190, usher 266, bridge 613. Art: PACK act1/act2 platform kits. Seen: all of Level 2.
27. **L3**: brown slab walls, sugar cube on a pink hump, yellow goblet burners, dashed red strips, butter wedge, chalk rings, flat orange boss bars/slots/triangles above the (good) toaster. S/shots2/k-054..k-057, k-063..k-067; shots3/boss-L3.png. level3.js 58-330.
28. **Boss attacks**: flat red rectangles and gold discs drawn over painted bosses. S/shots3/boss-L6b.png, boss-L9b.png. level6.js draw ~52-75 (fill at 65). Seen: boss fights 6, 9, 12, 15.
29. **L4-5**: yellow rectangle crust with chevron (k-068), red saw-tooth triangles (k-069). level99.js crust 49-65; game.js drawHazard 3437. Seen: occasional.
30. **Painted backdrops, L2-15** (including the blurred L3 kitchen, shots/l3-000): good, but mirrored tiling makes obvious kaleidoscope symmetry, and platforms/actors are sparse on them. S/shots/l2-060, l4-150, l10-200. game.js backdropTile 2842. Boss cut-outs have pale fringes (gramophone, boss-L12.png). Seen: all the time in L2-15.

## More code-drawn elements (from code, not captured)
- JS game.js: drawDresserEdges 3116 (flat wood frame in the zoom-out), drawPickupMoment 3412, drawCrumbs 3579 (gold polygons), drawRefuseMark 3626, drawCarryArms 3725, drawSwapChip 3742, drawChalkHint 3935, drawIris 4226, drawClearArt 4331. level1.js drawZ 106. level5.js dressform 34.
- Source art named above but not viewed, and not checked for third-party likeness: fx_10, fx_02, mrs_brewster_idle_talk_4f, act2-5 platform kits, Art/Reference 02, 10, 24.

## Also off
- Line weight: characters have a fine painted ink; code props have a thick uniform black stroke (shots, bells, gun, cups, sack) or none (wall props).
- Palette: flat plum/rose/teal/orange versus the key art's dim, grainy teal-and-amber (PACK act1 backdrop, Art/Reference/05).
- Pair height is about 22% of screen: scale is fine.

## Low priority (load-time fallbacks only)
Matchbox/nightlight/cog/ribbon rects (game.js 3482-3512), pincushion ellipse (level4.js ~52-75), actboss ellipses (level6.js 145-170), muzzle star (game.js 3263).

## Coverage limits
- CI frames play-11580, 17520, 18660, 20400, 24540, 28560, 30200, 30-results and 41-ipad-play are blank (white/black), 07080 grey; only 6 of 14 play frames have a picture. Good frames sit between blank ones, so at least partly a capture problem; unverified.
- 40-ipad-title is portrait with the landscape app letterboxed between large black bars; capture orientation or app sizing, unverified.
- shots3/levels.png is just the menu (the click failed): browser House, Settings and How to Play are uncaptured.
- Browser shots run with the film filter off (test mode), so live play is a little softer. 844x390 viewport.
- Not captured, from code only: L2 peg, suds, fling, jet, glass, drip, ubolt; L3 mortar, whip, timer, tray; moth and flour in motion.
- Climb startY shots show the pair mid-air with no platforms; only climb start frames (shots3/climbstart-*) are meaningful.
- S/shots/gun-*.png and shots2/fire-*.png used the wrong input key (nothing fired); use shots3/shot-*.png.
- Levels 7-15 sampled for backdrop/boss only.
