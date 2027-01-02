# Tone pass: from nursery to midnight short

Scope: code only. No new drawings. Everything below is cut, recolour, layer, light, animate, retime, reword or re-pick from what already exists. Target mood: a 1930s midnight cartoon short, wry, eerie, tense, stylish, not gory, same characters and story. Not an imitation of any one game or film.

Hard rules kept throughout:
- Hero, threats and shots are the brightest things on screen. Darkening goes on background layers only.
- Grey is only the Hush. "Dark" here means low-key and tinted (navy, indigo, umber, plum), never desaturated toward neutral. Vignettes are coloured.
- Water, tea, suds, steam stay pale aqua and take no warm light.
- Hazards never rely on red versus teal alone: every threat keeps its ink outline, its rim and its shape cue.
- Every flash, flicker and shake has a Reduce Flashing / Reduce Shake variant.
- Lighting is baked multiply and additive sprites (no SKLightNode), so iPhone 12 holds 60 fps and the canvas build matches.
- Numbers go in `tuning/tuning.json` (proposed keys under a new `"tone"` block) so browser and Swift share them.

What I looked at: the build shots in `/tmp/claude-0/s/310881475680/scratchpad/shots.TviV` (title, levels, options, opening, play frames, results, iPad), the mock `/tmp/claude-0/s/310881475680/scratchpad/artfix/dd_out/mock_frame.png`, the kitten sheet `/tmp/claude-0/s/310881475680/scratchpad/pr11sheets/fixed.png`, the staged art in `artfix/staging` and `grokqa/staging`, `Art/Grok` batches 1 to 11 (commits 3e6c062, 7c55d2f), the act walls in `web-playtest/assets/art/acts`, `film.js`, `tuning.json`, `strings-en.json`, and the cue list in `docs/art-and-audio.md`. I cannot hear audio; music picks are made from the cue names and the "where it plays" table, and need one listen to confirm.

---

## 1. Why it reads as a children's game (what is on screen now)

Measured from the screenshots (luma 0 to 1):

| Thing | Now | In the mock that works |
| --- | --- | --- |
| Back wall | flat teal `#285c68`, L 0.31, saturation 0.62 | painted, L 0.11 |
| Wall props (jugs, tins, plates) | flat salmon `#b66f63` / `#995953`, L 0.42 to 0.51 | stoneware in shadow, L 0.28 |
| Counter top | `#e2bf85`, L 0.76, the biggest bright area on screen | same L 0.74 (too bright there too) |
| Whole frame mean | 0.30 to 0.32 | 0.22 |
| Button's fur | `#c34209`, L 0.44, darker than the props behind him | |

1. **Lighting: there is none.** The play field is an evenly lit teal card with salmon cut-outs. No light source, no direction, no pool, no falloff. The wall is three times brighter than in the mock and the decor is brighter than the hero. Even flat light plus teal-and-salmon is a preschool palette; it is the single largest cause, because it covers about 70 percent of the pixels for the whole level.
2. **Two art styles at once.** Inked, painted kittens and counter sit on vector flat-shape walls, flat jugs, flat saucers and a flat vector Old Sack. The flat layer is the "educational app" layer. The opening (`04-opening.png`) is the worst case: a flat orange cat with `ᴗ ᴗ` eyes, a zig-zag Z, a flat clock, and the painted kittens pasted in front.
3. **Faces: one expression, and it is delight.** Every Button run frame in the build is a wide open-mouth grin with round pupils. Bobbin's fire frame in the new sheet is a closed-eye laugh. Nobody on screen ever looks worried, wary or set on anything, so nothing seems to be at stake. The scowling Old Sack drawings exist (`sack_idle_1`, `sack_windup`, `sack_ripped_1`) but the build still draws a smiling vector sack with an X of string.
4. **Threats are soft and pale.** The boss's flour clouds are cream blobs with dots (they read as biscuits). Dust bunnies are lavender plush. No threat casts a shadow, has a rim, or arrives with a beat of silence. There is no entrance: the sack is simply there.
5. **HUD and controls are toy-shaped.** A solid blue box with yellow blocks and the word "Purr"; four pale yellow translucent discs with dark rounded words on them; a yellow pause tile. They are the brightest, flattest, most saturated items in the frame and sit on top of the action.
6. **Menus.** Butter-yellow pill buttons with heavy rounded type on a blue blur; "Level Clear!" with an exclamation mark; salmon iOS toggles; the level list is a stack of rounded cards all reading "Coming soon". Nothing says cinema, midnight or 1930s. The title has no logo, no characters, no frame.
7. **Type.** System serif black for titles, SF Rounded heavy for buttons, Avenir Next Heavy on the pads, Trebuchet in the browser. Rounded heavy sans is the default face of children's apps.
8. **Words.** Nursery-narrator voice: "Tiptoe, tiptoe. Mother is fast asleep." "Pop, pop, pop!" "Level Clear!" "New move!" "Player 2 joined!" "[achoo]". Exclamation marks on most cards.
9. **Pacing.** Forty seconds of six captioned picture-book cards before play. No silence anywhere. No held beat before a boss. Hit-stop is fine and stays.
10. **Sound.** A jaunty foxtrot at the same level from first frame to last, under everything, including the boss. Continuous cheerful music with no dynamics is the audio version of flat lighting.

What already works and is not the problem: the kitten drawings themselves, the ink line, the counter and drawer art, the painted window and curtain, the painted act walls, the film filter, the boss drawings, the story.

---

## 2. Changes, ranked by effect

Rank is pixels covered times screen time, then cost. Items 1 to 4 fix most of it.

### Rank 1. Put the play field in the dark and light it (all levels)

**1a. Retire the flat teal wall and flat salmon props in Level 1.** The painted walls are already cut: `artfix/staging/group0/wall/wall_00.png` to `wall_10.png`, `preview_hearth.png` (mean L 0.19). Use them as the only wall. The flat midground stamps in `level1.js` (the "midground: line-free warm silhouettes", draw only, not collidable) stay as shapes but are recoloured:

- Midground stamp fill: from salmon L 0.42 to 0.51 to wine-plum `#3a2030` to `#4a2c38` (L 0.16 to 0.21, saturation 0.41 to 0.45, so clearly a colour and not grey), top-lit edge `#6a4658` 2 px on the key side only. They become shapes in shadow, not pastel cut-outs.
- `render.art.backdropVeil`: 0.30 stays, the veil colour becomes indigo `#141a3a`.
- Measured problem with the staged kitchen walls: they are dark enough (mean L 0.12 to 0.16) but 19 to 47 percent of their pixels are near-neutral (saturation under 0.15), which breaks "grey is only the Hush". They need a tint, not only a darken (1b).
- Anything the pair can stand on, break or be hurt by is untouched by this (those are inked and flat by rule).

**1b. Background grade, every act** (wall and midground layers only; key `tone.act[n]`). Target: back-wall mean L 0.12 to 0.16, never above 0.18, and near-neutral pixels under 10 percent.

The grade is a tint blend, not a plain multiply (a multiply cannot add colour to a grey painting): `out = mix(px, luma(px) * tint * gain, amount)`, then `out *= mul`. Bake it into the wall textures offline or run it once per wall on load; it is not a per-frame cost.

Walls by level, from `art.js` and the level files: Level 1 to 3 `wall_00..15` and `bg_stove`; 4 to 6 `wall_spools`; 7 `wall_bath`; 8 `wall_pipes`; 9 `wall_arches`; 10 and 11 `wall_parlour`; 12 `wall_chairs`; 13 `wall_belfry`; 14 `wall_gears`; 15 `wall_face`.

| Act | Wall | Mean L | Near-neutral share | Tint, amount | Mul | Warm practical | Cool key |
| --- | --- | --- | --- | --- | --- | --- | --- |
| I Kitchen | `wall_00..15` | 0.12 to 0.16 | 0.06 to 0.47 | indigo-umber `#5a4a86`, 0.50, gain 2.2 | 1.0 | candle / lantern `#ffb25c` | moon `#a9c4ff` |
| II Sewing Room | `wall_spools` | 0.17 | 0.20 | plum `#6a4a8a`, 0.40, gain 2.2 | 0.85 | candle `#ffb25c` | moon `#b7c8ff` |
| III Waterworks | `wall_bath` | 0.21 | 0.09 | deep teal `#2c6a70`, 0.25, gain 2.0 | 0.72 | lantern `#ffa64a` | water glow pale aqua `#a8f0e4` (additive, takes no warmth) |
| III | `wall_pipes`, `wall_arches` | 0.16, 0.12 | 0.02, 0.09 | none | 1.0 | candle `#ffa64a` | same |
| IV Parlour | `wall_parlour` | 0.28 | 0.16 | oxblood-violet `#6a3a5a`, 0.35, gain 2.0 | 0.60 | candelabra, lantern `#ffbe6e` | snow window `#b9c6f2` |
| IV | `wall_chairs` | 0.18 | 0.08 | none | 0.80 | three table lamps `#ffbe6e` | none |
| V Attic / Clock | `wall_belfry`, `wall_gears`, `wall_face` | 0.11 to 0.16 | 0.01 to 0.12 | none | 1.0 | lanterns `#ff9c3c` | clock-face moon `#c2d2ff` |

The mock frame itself has 18 percent near-neutral pixels (the stoneware jars sample at about `#494743`); it is the right brightness but would need the same Act I tint before it is a target.

**1c. Light direction and sources per room.** Put each light where the painting already has a window, candle or lamp, so nothing is invented.

| Room | Key light (direction) | Practicals (additive pools) | Notes |
| --- | --- | --- | --- |
| Kitchen, window stretches | Moon through `bg_window`, from screen left and above, 35 degrees below horizontal | none | a skewed window-pane patch of light on the counter, see 1d |
| Kitchen, shelf / hearth stretches | none (room dark) | one candle or lantern every 9 to 11 KL at shelf height (they are painted in `wall_05`, `wall_10`, `preview_hearth`) | pool radius 3.2 KL, flicker plus or minus 6 percent at 7 Hz (Reduce Flashing: steady) |
| Kitchen, Old Sack arena | Moon from the window at screen left, behind the pair, same 35 degrees: the pair stand in the light, he stands in the dark at the right against bare wall | none | see Rank 4; his shadow is thrown on the wall behind him |
| Sewing Room (4 to 6) | Moon through the window of `wall_spools`, right of centre | the small candle painted at its left | thread and needles take a strong cool rim |
| Waterworks (7, 8) | none | floor lantern low-left of `wall_bath`; candle left of `wall_pipes` | under-light from below the waterline: pale aqua additive gradient on the bottom 20 percent of the wall, 0.18 alpha, slow 0.25 Hz drift |
| The Mangle's vault (9) | one barred shaft from top right of `wall_arches`, cold | none | the darkest room in the game; additive shaft alpha 0.12 |
| Parlour and Nursery (10, 11) | Snow-blue bay window of `wall_parlour`, centre, frontal-high | candelabra left, lantern right | |
| Maestro Vox (12) | none | the three table lamps of `wall_chairs`, pools radius 2.6 KL | between lamps the wall falls to L 0.08; the fight crosses light, dark, light |
| Attic (13) | Two roof shafts of `wall_belfry`, from above, 20 degrees off vertical | lanterns | shafts as additive quads, alpha 0.10, dust motes 12 per screen |
| Clockworks (14) | none | the lanterns of `wall_gears` | warm pools only, long dark gaps |
| Clock face (15) | The clock face of `wall_face`, back light, centre | none | everything in front reads as a rimmed silhouette |

Light sprites (one 256 px radial gradient texture and one 256 px cone, generated in code, tinted per use):
- Practical pool: additive, centre alpha 0.32, radius as above, falloff squared. Key `tone.light.pool`.
- Moon patch on the counter: four skewed quads (the window's panes), additive `#a9c4ff` alpha 0.16, sheared 35 degrees away from the window. Key `tone.light.pane`.
- Ambient dark: a flat multiply `#1a1f3e` at alpha 0.28 over wall and midground, with holes where pools are (draw pools after it).

**1d. Counter and platforms: keep readable, stop them glowing.** The counter top at L 0.76 is the brightest large area on screen. Multiply the counter top by `#cdbfae` (to L about 0.60) and draw a 2 px top-edge highlight at L 0.85 in the key colour. The edge line is what the eye uses to read the platform; the fill does not need to be bright. Drawer fronts: multiply `#b8bcc8` (L 0.30 to 0.24). Shelves and saucers: same rule, fill down 20 percent, bright top edge. Do not touch coral crusts, hazards or pickups.

**1e. Shadows.**
- Contact shadow (exists: `shadow_contact.png`, `shadow_contact_warm.png`): alpha from the current soft value to 0.55 under the pair, 0.5 under enemies, width 1.1 times the body, squashes to 0.6 width at jump apex.
- Cast shadow on the back wall for the pair, enemies and bosses: the sprite's own silhouette, tinted `#0a0f28`, alpha 0.30, scale 1.25, offset away from the key by 0.5 KL in x and 0.15 KL up, parallax 0.5 like the wall. One cached tinted copy per frame image. Boss cast shadow scale 1.6, alpha 0.40. This is the cheapest "noir" in the whole list: a kitten-sized hero throwing a tall shadow.
- Wall props drop shadow (the current lavender offset shadow at L 0.24): recolour to `#0a0f28` alpha 0.5 and offset away from the key, not always down-right.
- Key `tone.shadow.{contact, cast, castBoss}`.

**1f. Rim light.** A tinted copy of the sprite silhouette drawn behind it, offset toward the key so a thin line shows outside the ink on the lit side.
- Offset 0.035 KL (about 2 px at 390 pt tall). Colour: the room's key or nearest practical.
- Alpha: pair 0.60, enemies and bosses 0.75, pickups 0.5, shots none (shots glow instead).
- Bobbin is cream on dark: give him the cool rim only, never warm, so he does not go yellow.
- Shots: additive disc behind each shot, radius 0.45 KL, alpha 0.35, colour of the shot; muzzle flash lights the pair for 5 frames (additive copy of the pair sprite, alpha 0.25). Key `tone.rim`.

**1g. Vignette and film.** The current full-frame film vignette at Full is 0.75 times 0.52, a 39 percent dim at the corners, applied over threats that enter from the edges.
- Split it. New background vignette under the gameplay layer: multiply indigo `#0b1030`, 0 at r 0.40 rising to 0.60 at the corners. Key `tone.bgVignette = 0.60`.
- Film vignette over everything: cap `film.full.vignette` 0.75 to 0.35 and `film.soft.vignette` 0.40 to 0.20 (corner dim at most 18 percent).
- Film grade (two shader constants in `film.js`, to be lifted into `tuning.film` as `highlightWarm` and `lift`): the warm split tone makes the night brown. Shadows term `vec3(-0.085,-0.030,0.105)` keep; highlights warm term `vec3(0.105,0.050,-0.095)` scale by 0.6; lifted blacks `lift` 0.055 to 0.030 so blacks are deep but not crushed. `film.full.grain` 0.75 to 0.60. That is five film numbers in all: two vignettes, grain, highlight warmth, lift.

**1h. Foreground silhouettes.** Cut from existing art (curtain edge from `bg_window`, hanging herbs and jar tops from `wall_05`, drawer handles), filled `#070a18`, parallax 1.3, blurred 2 px. Only in the top 12 percent of the screen and the outer 10 percent of the left and right bottom corners, never inside the play band, never over HUD, and hidden wherever an enemy's `ahead` box is within 2 KL. Key `tone.fgSilhouette`.

Pass / fail on a 844 by 390 play screenshot with Film off (starting thresholds; calibrate on the first graded frame):
- mean luma of the wall and midground layer at most 0.16; whole frame mean 0.18 to 0.24 (the build is 0.30 to 0.32; the mock is 0.22);
- near-neutral pixels (saturation under 0.15 and luma over 0.12) in the background layer at most 10 percent; the only neutral grey on screen is the Hush;
- the pair's mean luma at least 2 times the mean of a 3 KL ring around them;
- every enemy, hazard and shot has a luma contrast of at least 0.30 against the pixels just outside its outline, at the screen centre and at the screen edge;
- every standable top edge has a luma contrast of at least 0.35 against the wall above it, everywhere, including the dark stretches of Rank 8.

### Rank 2. Faces: the grin is earned, not constant

Which kit: this plan targets the new separate sprites of PR #11 (`Art/Grok/batch7` Button bodies, `batch8` Bobbin, the bottom row of `fixed.png`). The five `rider_aim_*` composites in `grokqa/staging/rider` are used only as the donor for Button's determined face. If the old rider composites stay in the build, the same overlay data applies to `rider_run_1..4`.

What the drawings give us (checked in `/tmp/claude-0/s/310881475680/scratchpad/tone/work/newkit.png` and `preview_aim_all.png`):
- Button, batch 7: every run frame is a wide open grin; `button_idle_1` an open smile; `button_land` a closed-eye laugh; `button_skid` open-mouthed alarm (useful for worry). There is no closed-mouth Button in batch 7.
- Button in all five `rider_aim_*` frames: brows down, jaw set, small closed smirk. This is the only determined Button that exists, and it is a good one.
- Bobbin, batch 8: `bobbin_aim_*` open and alert; `bobbin_fire_*` closed-eye laugh; `bobbin_seat_1` small closed smile.

Two tests, both viewed at 64 px tall (`/tmp/claude-0/s/310881475680/scratchpad/tone/work/expr_test2.png`):
- Graft of the eyes and brow from `rider_aim_downfwd` onto `button_run_1`: the set brow reads at 64 px and is drawn, not synthetic. My automated ellipse mask did not cover the mouth, so the grin still shows under it; the graft needs a hand mask that takes the whole muzzle to the chin.
- Code lid (fur-colour wedge plus ink line, clipped to the eye whites): reads clearly at 64 px; crude at 4 times zoom, fine at game size; works on any frame from two ellipses of data.
Conclusion: feasible both ways, neither finished. The mouth is the hard part, so 2a comes first.

**2a. Determined Button faces, cut once offline (four new PNGs made only from existing pixels).** For each of `button_run_1..4`: graft the face (brow, eyes, muzzle, closed smirk, down to the chin line) from `rider_aim_fwd` (or `rider_aim_downfwd` for the angrier one), scaled about 1.1, aligned on the nose, hand-masked, feathered 2 px into the fur. Save as `button_run_set_1..4`. Same for `button_rise` and `button_fall` if the angle holds; if not, those use 2b. One review pass by the owner on a contact sheet before they go in.

**2b. Lid and brow overlay in code (all other frames, and blinks).** Per frame, store two eye-white ellipses in the art manifest (`eyes: [[cx,cy,rx,ry],[...]]`; for `button_run_1` at 512 px about `[337,283,19,25]` and `[370,279,13,23]`). Draw, clipped to each ellipse grown by 2 px:
- a lid: fur colour sampled from the frame (`#c34209` for Button, `#f3e6cf` for Bobbin), a wedge covering the top 35 percent of the eye at the outer corner down to 55 percent at the inner corner (slants toward the nose);
- the brow: ink `#140e0c`, width 0.09 of the eye height, along the lid's lower edge.
- Shapes traced from the existing drawings: slant and weight from Button in `rider_aim_downfwd`; the flat half-lid (level cut at 45 percent, no slant) from `purr_0` and `purr_1`.
- Presets: `wry` (flat half-lid, one eye 10 percent lower: idle, menus, results), `set` (slanted 35/55: danger), `fierce` (slanted 45/70: dash, boss phase break).
- Blink: lid to 100 percent for 3 frames every 3 to 6 s. This alone takes the doll look off the idle.
- Bobbin gets `wry` and `set` only, never `fierce`: he is the small worried one, which is the contrast the pair needs.
- The overlay alone does not close a grin, so it is used on frames whose mouth is already small or closed, and for blinks.

**2c. When each face shows.**

| State | Button | Bobbin |
| --- | --- | --- |
| Run, no threat on screen | `button_run_set_1..4` (2a) | `bobbin_seat_1` |
| Run with a threat on screen or within 12 KL | `button_run_set_1..4` from the `rider_aim_downfwd` donor (angrier) | `bobbin_aim_fwd` |
| Aiming / firing | same set faces | `bobbin_aim_*`; `bobbin_fire_*` (the laugh) only on a kill shot or at most 1 shot in 8, otherwise hold the aim frame with recoil |
| Headbutt dash | set face plus `fierce` lid | `bobbin_aim_fwd` plus `set` lid |
| Boss arena, whole fight | set always; no grin frame | alert always |
| Hurt, one bell left, Hush within 6 KL | `button_skid` (alarm) | `bobbin_aim_fwd` with no lid (wide eyes) |
| Idle 4 s or more, no threat | `button_idle_1/2` plus `wry` lid and blink | `bobbin_seat_2` plus blink |
| Cog chain of 5, Lost Ribbon, Purr full, enemy popped | the drawn grin `button_run_1..4` for 0.6 s, then back | `bobbin_fire_fwd` laugh for 0.4 s |
| Landing from a long fall | `button_land` (the laugh) only if no threat is on screen; else set | |
| Level clear, Freed! card | full grins | laugh |

Rule for the code: grin time under 15 percent of a level; zero grin while a boss health bar is on screen. Key `tone.face.{threatKL: 12, grinHoldS: 0.6, bobbinLaughEvery: 8}`.

**2d. Purr HUD face.** `purr_0` (half-lidded, unimpressed) and `purr_1` are the wry faces and are the right default. Wire the faces in place of the blue box (Rank 5) and map pips 0 to 2 to `purr_0/1`, 3 to 4 to `purr_2/3`, 5 to `purr_4`, full to `purr_full_a/b`. The HUD cat looks bored until the player earns it, which is the tone in one icon.

Pass / fail: in a 60 s recording of Level 1, frames where Button's mouth is open in a grin: under 15 percent. At 844 by 390, the set brow is visible on a still frame without zooming.

### Rank 3. The opening: cut the picture book

The 40 s opening is the first thing a player sees and is the most childish screen in the build (flat vector cat, zig-zag Z, caption strip).

- Length (owner decision: 40 s is the design v3 figure): propose `opening.lengthS` 40 to 24 and `opening.beatsS` `[7,6,9,6,5,7]` to `[4,4,5,4,3,4]`. With `letterS` 1.2 each caption (40 characters or fewer) is fully shown for at least 1.8 s. If 40 s stays, everything else in this section still applies. `skipAfterS` 1.0 stays.
- Draw every beat as shadow play: all flat shapes (Mother, basket, clock, jug, teapot, the Count) filled `#070a18` as silhouettes against the painted `bg_window` moon or a single warm pool; only eyes stay lit (two cream ellipses cut to slits for Mother asleep, one round eye for the teapot's blink, two for the Count). The painted kittens are the only inked, coloured things and carry a rim. This hides the style clash completely and needs no drawing.
- Mother: remove the Z glyph. Show breathing (scale y 1.00 to 1.03, 0.25 Hz) instead.
- The Count's bow: silhouette only, top hat and legs from `cobweb_1.webp` filled black, lowered past the window on a thread in 0.5 s, a slow courteous bow with the key (the one gold thing on screen), 0.8 s hold, exits up. At this point in the story he is a friend (see the `opening.key` context), so he is polite, not threatening; a gentleman seen only as a shape does the work without saying anything.
- The Hush beat: the only grey on screen, a slow creep under the door toward the black shape of Mother's basket. Music out for this beat (see Rank 7).
- Captions: silent-film intertitle style, not a coloured strip: centred, small caps, cream `#efe3c8` on black, one line, 1.2 s letter fade (`letterS` stays). New wording in Rank 6.
- Iris in and iris out stay (they are period and correct).

### Rank 4. Boss entrances and menace

**4a. Wire the drawn Old Sack.** Replace the vector `paintSack` picture with the staged sprites (`grokqa/staging/sack/`, `Art/Grok/batch9`): slumped and webbed = `sack_slump` under `sack_web`; awake = `sack_idle_1/2` (scowl, fists on hips); attack = `sack_windup` then `sack_slam`; hurt = `sack_hurt`; after the rip = `sack_ripped_1/2` (bared teeth), `sack_ripped_hurt`; burp and sneeze frames as drawn; freed = `sack_freed`. Boxes unchanged: the drawn sack is upright and his box is wide (the vector one is 4.5 by 3.4), so scale the sprite to the box height and let it overhang or widen it slightly, as `render.art.crackleWiden` already does for Ol' Crackle. This alone turns a smiling blob into a bruiser.

**4b. Entrance beat, 3.6 s on first meeting, 1.6 s on retries** (key `tone.bossEntrance`). It runs as a sim-paused card, like the existing `scale` and title cards (the step counter does not advance, recorded input is not consumed), so routes and golden hashes do not change. In the arena the moon window is at screen left behind the pair and he stands at the right against bare wall.

| t (s) | Picture | Sound |
| --- | --- | --- |
| 0.0 | Arena locks. A cloud crosses the moon: the window's pane light and the key fade to 30 percent over 0.5 s, background to 0.55. Pair flips to set faces; they keep their rim. | Music cut to silence in 0.3 s. Room ambience only. |
| 0.5 | He is a near-black shape at the right (sprite multiplied `#10142c` at 0.85, so he is dark indigo, never grey). He rises from `sack_slump` to `sack_idle_1` in the dark, 0.9 s. | `boss-telegraph.caf` at 60 percent |
| 1.4 | Eyes only: his two eye whites, cut from `sack_idle_1`, at full brightness in the dark shape, lids (2b) opening over 0.25 s. Hold 0.5 s. | silence |
| 2.1 | Title card: black card, cream type, iris. Hold 1.0 s. | J3 boss title card sting |
| 3.1 | The cloud clears: the pane light sweeps left to right across the counter in 0.25 s and reaches him; the dark multiply lifts; his cast shadow (scale 1.8, alpha 0.5) jumps up the wall behind him. `sack_windup`, then `sack_slam`. Camera push 1.00 to 1.06 over 0.4 s and back. Shake `fx.shake.hurtPt` (10 pt, 14 frames). Hit-stop `bossPhase` 125 ms. | `pounce-land.caf` pitched down 30 percent; music back in on the slam |
| 3.6 | Control returns. | |

Reduce Flashing: the light eases back over 0.5 s, no sweep. Reduce Shake: no push, no shake. Retry: start at 2.1 with a 0.5 s card, skippable by any press.

**4c. During the fight.**
- He is side-lit from the left: cool rim alpha 0.8 on the side facing the window (the side the pair shoots at), the far side in shade (multiply `#8088b0`), eyes exempt from the shade so they stay the brightest part of him. His cast shadow stays on the wall behind him for the whole fight.
- Telegraphs: before each slam, his cast shadow on the wall grows 1.8 to 2.2 over the existing telegraph time. Shape cue, not colour.
- Flour clouds: recolour from cream biscuit to pale flour with an ink outline at `E.hazardInk()` weight, a cool rim, and a 0.5 KL multiply shadow on the floor below that grows as they fall (reads as weight and shows where it lands).
- Phase break (the rip, `sack_ripped_1`): background multiply flickers 0.55, 0.30, 0.55 over 0.25 s; 125 ms hit-stop (exists); music drops one voice or ducks 6 dB for 1 s. Reduce Flashing: one 0.3 s ease to 0.45 and back.
- The health bar: thin cream line with an ink border along the top edge, 40 percent of the screen width, not a yellow block in a navy tube.

**4d. Freed.** Colour and light return: background multiply back to 1.0 over 1.2 s, practicals warm up, `colour-returns.caf`. This is where the grin frames and the bright palette are allowed. The contrast between 4b and 4d is the whole emotional shape of a level; without the dark half the release is worth nothing.

**4e. The other bosses** (`acts/*.webp`, `act1/crackle_*`): same five-step beat with the boss's own silhouette. The painted boss drawings in `Art/Reference/04-boss-lineup.png` already have heavy brows, teeth and cobwebs; nothing to add. Each gets one signature light: Ol' Crackle lit from inside the slots by `crackle_glow` (orange under-light, everything else dark); Snip and Snap a cold top light that glints on the blades (additive streak 2 frames per snip); the Mangle aqua under-light; Maestro Vox a single warm spotlight cone from above that follows him; Count Cobweb back-lit by the clock face, a rimmed silhouette with lit eyes until phase 2 (hazard outlines and all his shots stay fully visible throughout).

**4f. Small enemies.** Dust bunny: keep the drawing; `render.art.bunnyWash` stays, add cool rim and contact shadow, and while napping show only a silhouette with one lit eye that opens when the pair comes within 6 KL. Moth: it carries a torch (`moth_torch`), so make it the moving light of the level: additive cone 3 KL long, alpha 0.25, from the torch, and the pair is rim-lit warm when inside it. A searchlight is tense; a plush moth is not.

### Rank 5. HUD and touch controls

- Cogs / Purr panel: remove the solid blue box. Replace with the staged icons (`artfix/staging/group*/hud_purr_N.png`, cog icon) directly on the picture with a 40 percent black soft shadow behind for legibility. Cog count as tabular numerals, cream, ink stroke 2 px. No word "Purr" on screen; the face is the label (VoiceOver keeps the string).
- Touch discs: from pale yellow fill at about 0.45 alpha with words, to ink ring only (2.5 px cream ring at 0.55 alpha, fill `#0b1030` at 0.18), icon instead of word (`btn_paw.png`, `btn_swap.png` exist; Throw uses the cog or current gun icon as in the mock). Pressed: ring to 1.0 alpha, fill 0.35. Words stay available as the VoiceOver label and in the first-use hint.
- Pause: the same ring style, two bars, top corner.
- Nothing in the HUD is brighter than Bobbin's helmet except at the moment of change (a 6-frame pop when a value changes).

### Rank 6. Title, logo, menus, type, words

**6a. Title.** The current title is white system text and three yellow pills on a blurred window.
- Backdrop: `bg_window` unblurred, moon upper third, graded to L 0.14, slow drift 2 px per second, film Full. Two black kitten silhouettes (cut from `rider_idle_1`, filled `#070a18`, cool rim 0.7) on the sill, small, looking up at the moon; their eyes blink. Behind them, every 12 s, the Count's silhouette (from `cobweb_1.webp`) lowers 1.5 KL on a thread in the far pane and retracts. Do not use the waving-from-a-teacup art of `Art/Reference/10-title-screen.png`; the deco frame and curtain from that image can be cut and kept.
- Logo: cut the wordmark from `Art/Reference/24-logo-lockup-variants.png` (bottom-left clock-face lockup or top-right thread lockup, not the cat-ear one). Recolour coral to bone `#efe3c8` with the black keyline kept and the teal drop shadow changed to `#0a0f28`; the ampersand alone stays coral `#e8604c`. The clock-face lockup, hands at one minute to midnight, with the minute hand ticking once per second and never arriving, is the strongest single image available.
- Subtitle "The Midnight House": small caps, tracked 0.18 em, gold `#d8b25a`.
- Menu items: text only, no pills. Cream small caps, 0.14 em tracking, a gold hairline under the focused item, a 44 pt tap height. "Tap to start" fades at 0.5 Hz (Reduce Flashing: steady).
- Launch: black, J4 sonic logo, iris opens on the moon.

**6b. Level select ("The House") and results.**
- Cards: drop the rounded gold outlines. Each act is a strip of its wall painting (`wall_*.webp`) at L 0.12 with three level titles set like a cinema programme; unplayable levels show only the title dimmed to 40 percent. Delete the phrase "Coming soon" on every card; say it once at the foot.
- Results: a cinema programme card: black, deco rule lines, right-aligned tabular numerals. Numbers count up with the `combo-ladder` tick.
- Toggles: tint from salmon to gold `#d8b25a` on, `#2a2f4a` off.

**6c. Typography.** No font files are bundled today, so this can ship with faces already on iOS.

| Use | Now | Change to (iOS, no download) | Browser stack |
| --- | --- | --- | --- |
| Titles, cards, boss cards | system serif black | Bodoni 72 Oldstyle Bold (or Didot Bold), title case, tracking minus 0.01 em | `"Bodoni 72","Didot","Bodoni MT",Georgia,serif` |
| Menu items, labels, HUD words | SF Rounded heavy; Avenir Next Heavy | Futura Medium, small caps or caps, tracking 0.14 em | `Futura,"Century Gothic","Trebuchet MS",sans-serif` |
| Body, options, hints | system | Avenir Next Regular / Medium | system-ui |
| Numerals | mixed | Futura Medium, tabular | same |
| Japanese | system | titles Kaisei Decol, body Zen Maru Gothic (already chosen in `docs/studio-plan.md`; until bundled: Hiragino Mincho ProN W6 for titles, Hiragino Sans W4 body) | |
| Korean | system | titles Hahmlet, body Gowun Dodum (as in the plan; interim Apple SD Gothic Neo) | |

Confirm on the iOS 17 simulator that Bodoni 72 Oldstyle, Didot and Futura resolve by name and that `.smallCaps` renders for Futura; if not, use caps at 0.85 size. Rules: no rounded heavy sans anywhere; no exclamation marks in set type except "Freed!"; titles never wider than 70 percent of the screen; the text-size setting and VoiceOver labels are unchanged. Caps and tracking apply to Latin scripts only.

**6d. Voice for words.** Dry, brief, a beat late, like intertitles and a cinema programme. Understatement over exclamation. Never mean, never cute. Mother stays "Mother" (that word is period and a little ominous, keep it). Sound captions must still say literally what the sound is.

Proposed English (all are existing keys; all seven languages follow `localization/TRANSLATION-RULES.md`; all seven languages follow the rules file):

| Key | Now | Proposed |
| --- | --- | --- |
| `opening.tiptoe` | Tiptoe, tiptoe. Mother is fast asleep. | Midnight. Mother is fast asleep. |
| `opening.dare` | Button dares Old Tock. Bobbin tags along. | Button dares Old Tock. Bobbin has doubts. |
| `opening.shrink` | Twelve licks of cream. Pop, pop, pop! | Twelve licks of cream. Pop. Pop. Pop. |
| `opening.key` | The teapot blinks. The Count bows with the key. | The teapot opens one eye. The Count bows, key in hand. |
| `opening.hush` | The Hush curls under the door, toward Mother. | keep (it is already the right voice, and the glossary word must stay) |
| `opening.steam` | Mrs. Brewster puffs a steam key. Up! | Mrs. Brewster puffs a steam key. Up. |
| `card.shelf` | Button & Bobbin in Up the Shelves | Button & Bobbin in A Long Way Up |
| `results.title` | Level Clear! | Curtain |
| `results.retry` | Try Again | Once More |
| `results.new_best` | New best! | New best |
| `results.gold_reel` | Gold Reel! | Gold Reel |
| `results.short_unlocked` | A new Short is open! | A new Short is showing. |
| `tutorial.new_move` | New move! | New trick |
| `coop.joined` | Player 2 joined! | Player 2 is in. |
| `cut.stripe` | A grey stripe creeps along Mother's tail. | A grey stripe on Mother's tail. That is new. (44 of 48) |
| `caption.sfx.sneeze` | [achoo] | [enormous sneeze] |
| `levels.soon` | Coming soon | Not yet showing (this key is used by `LevelSelectView.swift` but is missing from `localization/strings-en.json`; add it to the source with context and all seven languages) |

Each was read against its full context note and `max_chars` (longest: `opening.key`, 54 of 56). The opening keeps every name its context requires (Mother, Old Tock, the Count, the Hush, Mrs. Brewster) and the three pops; the change is punctuation and one dry clause. Glossary terms (the Hush, Count Cobweb, night-light, Gold Reel, Freed!) are untouched. The context notes of `opening.dare` ("Playful") and `opening.steam` ("Warm, encouraging") should be updated to "dry" so translators follow. Other sound captions stay literal and unchanged (`[warning fanfare]`, `[gun wakes up]`, `[the Hush hisses]`).

Keep: all level names (the puns are dry already), boss card lines ("Ol' Crackle in Burnt to a Crisp" is exactly right), "Intermission", "Back to the Show", "Freed!", all settings labels, all tutorial instructions (clarity beats tone there). `pause.restart_checkpoint` "Back to Last Night-Light" stays.

Chalk tutorial hints: keep the text, show for 2 s as now, but draw as chalk on the dark wall at 70 percent alpha rather than on a panel.

### Rank 7. Music and sound

Picks are from the cue list; the browser build only ships M2 to M6, M10, M11, M7, J1, J2, so items marked (add) need the file copied from `Audio/Music` into `web-playtest/assets/music`.

- **Title:** not M1 Larkspur Swing from the first frame. Start on `ambience-kitchen-loop` plus `old-tock-chime` once, 4 s of near silence, then M13 pause lullaby (add) at 0.4 gain as the title bed: a lullaby in a dark house is the right unease. M1 moves to the credits and the Act I clear.
- **Level select:** M14 (add) at 0.45.
- **Levels:** keep the act tracks (M2 to M5) but use dynamics, which is where the tension comes from:
  - music in play at 0.75 of the player's Options level (a multiplier, `tone.audio.playMusicMul`; the Options gains in `audio.music` are not changed), room ambience loop raised under it;
  - low-pass the act track to 1.2 kHz and drop 6 dB when the Hush is within 10 KL or one bell is left; M7 Hush ambience fades up to 0.5 under it. M7 is the only eerie cue in the set; it should be heard in every level for at least a few seconds;
  - 0.4 s of silence at every night-light scale moment and before every mid-boss;
  - the act track restarts from its top after a boss entrance, not mid-phrase.
- **Old Sack and other mid-bosses:** silence on entrance (Rank 4b), then M9 Ol' Crackle chase (add) is reserved for Level 3; for mid-bosses use the act track at full gain with M7 under it at 0.3. If one listen shows M10 or M11 is darker than M2, use that for Act I mid-bosses instead.
- **Bosses:** M9, M10, M11, M12, M6 as planned, each entered from silence with J3.
- **Level clear:** J1 stays, but delay it 0.6 s after the last hit so the hit lands in quiet.
- **Fall / retry:** J2 at 0.7 gain; no change.
- **Act I end:** J6 cliffhanger (add) over the `cut.stripe` card, then 2 s of M7 alone.
- **SFX to lean on** (all exist): `old-tock-chime` far off every 60 to 90 s of play, pitched down 2 semitones; `hush-wave-loop` panned to the Hush side; `silverfish-skitter` once, off-screen, in dark stretches with no enemy (a sound with no source is the cheapest scare there is); `moth-whirr-loop` audible 2 s before the moth is on screen; `drip-plink` in the silences. `bobbin-happy-chirp` and `button-triumph`: only on the grin events of 2a, not on every pickup.
- Kitten voices: `kitten-jump` at 60 percent gain, pitch jitter stays. A squeak on every jump is the most toy-like sound in the set.

### Rank 8. Pacing and camera

- Scale moment (`scaleMoment.holdS` 2.0): keep, and use it as a dread beat: during the pull-back, the background multiply eases to 0.7, ambience only, and one thing moves in the far dark (the Count's thread, or the far Old Sack's eye opens). Nothing else.
- Dark stretches: at least one 6 to 8 KL stretch per level with no practical light, where the wall and decor fall to black. Platform top-edge highlights (1d), pit edges, enemy rims at alpha 0.9 with lit eyes, pickups and shots all stay at full strength, so everything the player acts on is still readable. Assist option "Hazard Outlines" forces full outlines there.
- Night-lights: they are the checkpoints and the emotional safe places. Each lit night-light (`nightlight_lit.png`) gets the largest warm pool in the level (radius 4 KL, alpha 0.4) and the pair relaxes to `wry` faces inside it. Dark between, warm at the light: the level's rhythm becomes visible.
- Hit-stop table: no change.
- Kill pop: after an enemy pops, a 0.25 s ink-smoke puff (existing `fx/cloud_N`, `fx/dust_N`, tinted indigo `#2a2f5a` with a 2 px cream rim so it shows on a dark wall) instead of pastel stars, and no sparkle. Not gory, just dry.
- Hush: when it is on screen, the film grain doubles inside it and colour is pulled only from what it touches (already the rule); add that it eats light too: pools and rims inside the Hush fade to zero. The thing that drains colour should also drain light.

---

## 3. Proposed tuning block

```json
"tone": {
  "note": "Render and audio only. No box, timer or route changes.",
  "bg": { "targetMeanL": 0.14, "maxMeanL": 0.18, "maxNeutralShare": 0.10, "ambientMul": "#1a1f3e", "ambientAlpha": 0.28, "bgVignette": 0.60, "bgVignetteColor": "#0b1030", "bgVignetteFromR": 0.40 },
  "act": {
    "1": { "tint": "#5a4a86", "tintAmount": 0.50, "tintGain": 2.2, "mul": 1.0, "warm": "#ffb25c", "key": "#a9c4ff", "keyFrom": "left-above", "keyDeg": 35 },
    "2": { "tint": "#6a4a8a", "tintAmount": 0.40, "tintGain": 2.2, "mul": 0.85, "warm": "#ffb25c", "key": "#b7c8ff", "keyFrom": "right-above", "keyDeg": 35 },
    "3": { "tint": "#2c6a70", "tintAmount": 0.25, "tintGain": 2.0, "mul": 0.72, "warm": "#ffa64a", "key": "#a8f0e4", "keyFrom": "below", "perWall": { "wall_pipes": { "tintAmount": 0, "mul": 1.0 }, "wall_arches": { "tintAmount": 0, "mul": 1.0 } } },
    "4": { "tint": "#6a3a5a", "tintAmount": 0.35, "tintGain": 2.0, "mul": 0.60, "warm": "#ffbe6e", "key": "#b9c6f2", "keyFrom": "front-above", "perWall": { "wall_chairs": { "tintAmount": 0, "mul": 0.80 } } },
    "5": { "tintAmount": 0, "mul": 1.0, "warm": "#ff9c3c", "key": "#c2d2ff", "keyFrom": "behind" }
  },
  "platform": { "topMul": "#cdbfae", "frontMul": "#b8bcc8", "edgePx": 2, "edgeL": 0.85 },
  "light": { "poolRadiusKL": 3.2, "poolAlpha": 0.32, "poolEveryKL": [9, 11], "flickerPct": 6, "flickerHz": 7, "paneAlpha": 0.16, "nightLightRadiusKL": 4.0, "nightLightAlpha": 0.40, "mothConeKL": 3.0, "mothConeAlpha": 0.25 },
  "shadow": { "contactAlpha": 0.55, "castAlpha": 0.30, "castScale": 1.25, "castOffsetKL": [0.5, 0.15], "bossCastAlpha": 0.40, "bossCastScale": 1.6, "color": "#0a0f28" },
  "rim": { "offsetKL": 0.035, "pair": 0.60, "threat": 0.75, "pickup": 0.50, "shotGlowKL": 0.45, "shotGlowAlpha": 0.35, "muzzleLightAlpha": 0.25, "muzzleLightFrames": 5 },
  "fgSilhouette": { "color": "#070a18", "parallax": 1.3, "topBandPct": 12, "cornerPct": 10, "blurPx": 2 },
  "face": { "threatKL": 12, "grinHoldS": 0.6, "bobbinLaughEvery": 8, "maxGrinShare": 0.15, "blinkEveryS": [3, 6], "blinkFrames": 3,
            "lid": { "wry": [0.45, 0.45], "set": [0.35, 0.55], "fierce": [0.45, 0.70] }, "browWidth": 0.09, "ink": "#140e0c" },
  "bossEntrance": { "firstS": 3.6, "retryS": 1.6, "bgMul": 0.55, "shadowSlideS": 0.9, "eyesHoldS": 0.5, "cardS": 1.0, "pushZoom": 1.06, "keyAlpha": 0.35, "phaseFlicker": [0.55, 0.30, 0.55], "phaseFlickerS": 0.25 },
  "audio": { "playMusicMul": 0.75, "dangerLowpassHz": 1200, "dangerDuckDb": -6, "hushBedGain": 0.5, "silenceBeforeBossS": 0.3, "clearJingleDelayS": 0.6, "jumpVoiceGain": 0.6 }
}
```

Changes to existing keys: `film.full.vignette` 0.75 to 0.35; `film.soft.vignette` 0.40 to 0.20; `film.full.grain` 0.75 to 0.60; new `film.highlightWarm` 0.6 and `film.lift` 0.030 (today constants in the shader); `opening.lengthS` 40 to 24 and `opening.beatsS` to `[4,4,5,4,3,4]` if the owner agrees.

---

## 4. Leave alone

- The kitten designs, proportions and colours; Bobbin's cream, coral scarf and thimble; Button's ginger. No redesign, no darker fur, no "edgy" eyes. The change is which face is shown when, not who they are.
- The ink line and flat colour on everything touchable. Do not texture or shade the gameplay sprites themselves beyond rim and the boss's half-shade.
- The counter, drawer, window, curtain and painted act walls as drawings (they only get graded).
- The boss drawings, the boss card lines, the level-name puns, "Intermission" and the cinema-programme pause.
- The story, Mother, Mrs. Brewster, the Hush rule (grey only), aqua water, the hazard rules, all assist options and their wording.
- Hit-stop, physics, boxes, routes, camera lead, character size on screen (already about 18 percent of screen height).
- The film filter as a system (five numbers change, see 1g). Iris transitions.
- No gore, no jump-scares with loud stings, no red-on-black, no skulls. Menace comes from shadow, silence, silhouettes and a set jaw.
- The app icon and store listing until the in-game look has changed (screenshots must come from the real build).

## 5. Order of work and checks

1. Rank 1a to 1g on Level 1 in the browser build; compare against the pass / fail lines at 844 by 390 and 1280 by 600, Film off and Full.
2. Rank 4a and 4b (drawn Old Sack, entrance).
3. Rank 2a and 2b (frame selection, lids).
4. Rank 5 (HUD, pads), Rank 6a to 6c (title, menus, type).
5. Rank 3 (opening), Rank 6d (words, seven languages), Rank 7 (audio).
6. Port the `tone` block to Swift; same screenshots on device.

Risks to watch: white Bobbin against pale aqua in Act III once the aqua glow is added (keep the glow on the wall layer only); readability at the screen edges after the background vignette (the pass line on edge contrast covers it); Reduce Flashing paths for candle flicker, key snap and phase flicker; the 400 MB texture budget (the light, cone and silhouette textures are generated or tinted copies, a few MB at most); the golden state hashes are unaffected provided the boss entrance runs as a sim-paused card (4b) and the shorter opening is a card-length change only; re-run `node web-playtest/tests/run.js` after each step.

Owner decisions needed: opening length (40 s in design v3, 24 s proposed); `results.title` "Curtain"; which logo lockup (clock face or thread); whether the determined Button faces of 2a pass on a contact sheet; music picks after one listen (M13 as the title bed, which track for Act I mid-bosses).

Work files from this review: `/tmp/claude-0/s/310881475680/scratchpad/tone/work/expr_test2.png` (face graft and clipped lid test), `/tmp/claude-0/s/310881475680/scratchpad/tone/work/expr_test.png` (first brow test), `/tmp/claude-0/s/310881475680/scratchpad/tone/work/walls.png` (all room paintings with their light sources), `/tmp/claude-0/s/310881475680/scratchpad/tone/work/newkit.png`, `/tmp/claude-0/s/310881475680/scratchpad/tone/work/angry.png`.
