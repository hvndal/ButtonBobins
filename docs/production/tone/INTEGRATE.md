# Tone pass: what to build, in what order

Director's review of the three proof sets in `/tmp/claude-0/s/310881475680/scratchpad/tone/` (lighting, characters, words). Nothing here has been built into the repo. The proofs are composites: the Swift is not compiled and nothing has been timed on a phone.

All paths below are relative to `/tmp/claude-0/s/310881475680/scratchpad/tone/` unless they start with `ButtonBobbin/` or `tuning/`.

## 1. Verdict

**Is it still a children's game?** No, once all three parts are in. Today's build (teal wall, yellow button plates, constant grins, a blue HUD box) reads as a nursery app. The lit frames read as a midnight cartoon short: dark indigo rooms, moon shafts, a boss with a shadow twice his height, kittens that smirk and do not wave.

**Is it still charming?** Yes. The kittens keep their drawings, the grin returns on rewards and on the results card, and Bobbin stays the doubtful one.

**Is it still readable on a phone?** Yes in the four Level 1 scenes: the pair is 3.5 to 5.7 times brighter than its surroundings and shots score 0.49 and 0.59 against a 0.30 line. Four defects must be fixed first; they are in section 3 (R1 to R4).

**What still looks like a nursery after this pass** (nobody has proofed a fix):
- The flour clouds look like biscuits (`tone.md` 4c has the recolour).
- The opening still has no pictures of its own. The mock reuses the title picture behind all six captions.
- The Mangle in Act III is grey metal. Grey belongs to the Hush only, so it needs the same warm tint Ol' Crackle got.

## 2. Two teams solved the same things twice. One value each.

No proof shows lighting and characters combined. Use these:

| Item | Use | Do not use | Why |
| --- | --- | --- | --- |
| Rim light | `Lit.shader`: width 0.022 KL (boss 0.030), alpha 0.95, Act I colour `#d4e4ff` | White `_sil` copies at 0.018 KL, `#a9c4ff`, 0.75 | No extra nodes or texture memory, and it was proofed in the scenes |
| Warm rim on the far side | Not at first. Add it to the shader (`#ffb25c`, 0.60, opposite direction) only if the far edge scores under 0.30 on a 0.14 wall | A second silhouette copy | It was needed only because the baked shade was so dark |
| Side shade on Old Sack and Ol' Crackle | Shader: plum `#92606e`, strength 0.80, soft edge from 0.35 to 0.90 | Shade baked into the PNGs; shader colour `#5f63a0` at 0.95 | See R1 and R2 |
| Side shade on the pair | Shader: `#b07a86`, 0.45 | | As proofed |
| Shade on bunny and moth | The baked belly shade in `characters/foes/`. Shader shade strength 0 | Both together | The belly is always underneath, so it can stay baked |
| Cast shadow | `#050716`; pair scale 1.3, alpha 0.55; enemy 1.5, 0.58; boss 1.38, 0.80; fades over window glass | `#0a0f28` at 0.30 and 0.40 | At 0.30 it cannot be seen on a wall this dark |
| Bunny colour | The baked umber in `characters/foes/bunny_*`. Draw these files with no wash (`tone.bunnyWash` 0, see step 3) | Lighting's extra `#ffd6a8` tint; `bunnyWash` 0.5 on top | Three warm layers would stack |
| Face overlays, `web_*` | Own node with `Lit.shader`, rim alpha 0, same shade as the base. The shade position must be computed from the base frame's rectangle, not the overlay's (pass the base rectangle as an attribute; step 4 adds that attribute anyway) | Overlay without the shader; overlay with its own rim | Without shade the face is a bright patch on the far side. With its own rim the feathered edge gets a light line |
| `_eyes` sprites | No shader, full brightness | | Eyes stay the brightest part |
| Dark boss shape (entrance, asleep) | Shader `a_dark`, `#10142c` at 0.85, with the `_eyes` sprite on top | `_sil` tinted `#2a2452` | Same look, no extra files |
| Hands of Old Sack | Mittens (`rig/staging_sack_ui` base, as in `characters/sack/`) | Batch 3 fists | The ripped frames exist only with mittens |

So the `_sil` files do not ship. The `_eyes` and `web_*` files do.

## 3. Rejected, with the reason

| # | Rejected | Reason | Replace with |
| --- | --- | --- | --- |
| R1 | Side shade baked into `characters/sack/*.png` and `characters/foes/crackle_*.png` | It flips with him when he turns. Its hard edge reads as a two-colour costume, and it turns the spilled flour pink. It would also double with the shader | Rebuild those files with the shade term off (step 2c), then shade in the shader |
| R2 | Lighting's boss shade `#5f63a0` at 0.95 | I measured the shaded far fist in `lighting/frames/4_sack_after.png`: saturation 0.08 to 0.10. That is grey, and grey is only the Hush | Plum `#92606e` at 0.80. The characters bake with this colour measures 0.31 |
| R3 | The moon panes on the counter top as proofed, and the floor darkened to 0.72 | Two separate faults. (a) Inside the moon panes the cream tiles go grey: in `lighting/frames/4_sack_after.png` 63 to 86% of the counter-top pixels under the panes are near-neutral, against 0 to 16% beside them and a limit of 10%. The darkening multiply is not the cause: on its own it leaves 0%. The cause is cool pane light on warm cream. (b) The drawer and bunny frames are too dark (0.15 and 0.16 against 0.18) | (a) Make the floor pane quad a saturated indigo and weaker, so moonlit tiles read blue-violet, not grey. Start from `#8ea0ff` at two thirds of the proofed strength. Not proofed: tune until gate G2 passes. (b) Raise the floor bake from 0.72 to 0.85, as the lighting team suggests |
| R4 | Bobbin `_grit` while firing | At 390 pt it is shut eyes and bared teeth: he looks hurt, not determined. He also may never be the fierce one | `aim_*` plus `_set` when firing. Keep `_grit` for the hurt frame only |
| R5 | Thread logo as the default | It is cut from a generated reference sheet, which the studio plan may bar, and it is soft on iPad | The name set in the sharp title font (`?logo=type`) until the owner decides |
| R6 | "Curtain", "Midnight. Mother is fast asleep.", "New trick" | They change the meaning (`words/owner-alternates.json`) | The defaults in `strings-en.changed.json` |
| R7 | The six non-English string files as final text | Machine drafts. TRANSLATION-RULES asks for a native reader | Merge English now. Merge the other six after review. Exception: the five Korean boss cards whose 「 」 are missing from Hahmlet go in now, as that is a display bug |
| R8 | `tone.md` numbers that the proofs overturned: additive lamp pools at 0.32, rim offset 0.035 KL, torch cone 3 KL at 0.25, flat ambient multiply | Lighting showed each one fogs the wall, looks like a sticker edge or turns grey | The values in `lighting/recipe/tone_light.json` |
| R9 | Enemies placed in front of a lamp | Two bunnies by the lantern score 0.21 and 0.28 against 0.30 | Level rule: no spawn within 1.5 KL of a lamp centre |
| R10 | The opening mock's picture | It is the title picture six times. It tested type only | `tone.md` Rank 3 is still to do |
| R11 | Rig blink overlay on top of the new faces | Leaves light slivers over the eyes | Blink on bare frames and on `_half` only |

## 4. Accepted

### Lighting (`lighting/recipe/RECIPE.md`, `Light.swift`, `tone_light.json`)
- No SKLightNode. Grade, depth fog, lamp and moon light are baked into the wall tiles.
- Moon shafts, lamp halos, torch cone, shot glow and muzzle light as additive sprites; floor panes and night-light as opaque multiply-x2 quads.
- Cast shadows from the sprite's own texture; contact shadows from `shadow_contact.png`.
- Bright standing edge: recolour the existing `floorI` node.
- Depth fog `#1d2358`, 0 to 0.30, fixed. It is indigo and never moves, so it cannot be taken for the Hush.
- Film: `film.full.vignette` 0.75 to 0.35, `film.soft.vignette` 0.40 to 0.20, `film.full.grain` 0.75 to 0.60. This is required, not optional: the corners are now darkened on the background layer, and two frames are already at the low end with Film off.
- Acts II to V: the act tints and key colours of `tone.md` section 3, as shown in `lighting/acts_2_to_5.png`. Build after Act I passes its gates.

### Characters (`characters/anchors.json`)
- Kitten kit: the separate PR #11 sprites in `/tmp/claude-0/s/310881475680/scratchpad/rig/staging` (`button4_*`, `bobbin4_*`). The 74 overlays in `characters/faces/` carry the same `ref` and anchor. Draw each with the same `figure()` call, right after its base frame (Button z 20.05, Bobbin z 19.55).
- Old Sack: lowered brow, forward lean and turned windup mittens on the six fight poses; `_eyes` and `web_*` layers; `sack_freed` unchanged.
- Dust bunny: scowl, crouch, umber fur, `_eyes` layer for asleep in the dark, and the big one.
- Moth: cap pulled down, indigo wings, grey paper removed.
- Ol' Crackle: the warm tint (he was grey metal).

**When each face shows** (this replaces `tone.md` 2c):

| State | Button | Bobbin |
| --- | --- | --- |
| Run, no threat | `_set` | bare `seat_1` (his small smile) |
| Threat within 12 KL, aiming, firing | `_set` | `aim_*` plus `_set` |
| Headbutt dash | `_grit` | `_set` |
| Boss fight | `_set`; `_grit` on the dash | `_set` |
| Taking a hit | `_grit` | `_grit` |
| One bell left, or the Hush within 6 KL | `_wide` | `_wide` |
| Idle 4 s or more | `_half` | `_half` |
| Cog chain of 5, Lost Ribbon, Purr full, enemy popped | bare grin, 0.6 s | bare `fire_*` laugh, 0.4 s |
| Level clear, Freed card, results | bare grin | bare laugh |

- Missing overlays: `fall` uses `_set`; `fall` and `skid` need no `_wide` (already drawn alarmed); `aim_down` and `flutter_aim_down` use `_half` where `_grit` or `_wide` is missing.
- Rules: grin under 15 percent of a level; no grin while a boss health bar shows.
- Why `_set` is the default and `_grit` is rare: `_set` has a smirk, which is wry. `_grit` on every frame is only an angry cartoon.

### Words, type, screens (`words/SPEC.md`)
- Title font: Fraunces at SOFT 0, opsz 144, weight 800 (`words/fonts/BBDisplaySharp-ExtraBold.ttf`), with `BBTitleLine-SemiBold.ttf` and `BBMenu-Medium.ttf`.
- Title picture: moonlit window, two small dark kittens with lit eyes, tall shadow, the Count across the moon.
- Menus: plain words, gold line under the focused one, no button plates.
- Touch controls: hollow rings with icons. Positions and sizes unchanged.
- HUD: purr face and cog count, no panel.
- Level card, boss card, pause, The House and results as specified. Results keeps the one grinning picture.
- English strings: the 15 keys in `words/strings-en.changed.json`, plus `words/catalog-only.changed.json`.
- Limelight for act numbers, file unchanged (`words/mocks/fonts/Limelight-Regular.ttf` with its OFL text), unless the owner prefers one file fewer.

## 5. Order of work for the Swift team

**Before step 1: three art sets the proofs stand on are not in the repo.** I checked `ButtonBobbin/Resources`.
- Walls: the repo has 55 files `Level1/baked/wall_N.jpg` at 590 by 642. The lit tiles are made for the staged set of 16 at 660 by 718 (`/tmp/claude-0/s/310881475680/scratchpad/artfix/staging/group0/wall`). That set and its layout must go in first.
- Kittens: the repo draws one composite sprite, `rider_run_1..4`, in `HeroLayer.drawPlayer`. The face overlays register to the separate kit and rig in `/tmp/claude-0/s/310881475680/scratchpad/rig/staging` (`HeroRig.swift`, `art.json`; I confirmed `button4_run_1` has ref 386.12 there). Faces (step 9) cannot start until that rig is in. Lighting of the pair (step 6) can: it works on the composite.
- Old Sack: no drawn `sack_idle_*` in Resources yet. The staged sprites are in `/tmp/claude-0/s/310881475680/scratchpad/rig/staging_sack_ui`.

Each step ends with `xcodebuild -scheme ButtonBobbin -destination 'platform=iOS Simulator,name=iPhone 16' build`. The `tone` block in `tuning/tuning.json` is shared with the browser playtest, so keep it render-only. No box, timer or route changes: golden hashes must not move.

1. **Baseline.** Build and run the tests before any change. Capture the four Level 1 scenes (drawer, window room, bunny room, Old Sack arena) at 844 by 390, Film off.
2. **Art export (Python, offline).**
   - a. Walls: the 16 tiles and 3 arena tiles in `lighting/walls_act1/` replace the staged tiles one for one (same order and size; they are `.jpg`, so the file extension changes in the manifest). Check which tiles really stand in the arena; the proof assumed 9, 15 and 8.
   - b. Not exported yet: the lit drawer tiles and the counter strip. Export them with `lighting/scripts/s1_drawer.py` and `floorbake` in `lighting/scripts/lit.py`, with the floor bake at 0.85 (R3).
   - c. Rebuild Old Sack and Ol' Crackle with the side shade off: in `characters/build_foes.py`, the `noir()` calls at lines 69, 77 and 149. `noir()` has no off switch: add a parameter that sets the mask `t` to zero. Do not set `ksh` to 0, which makes the far side black. Keep the tint, brow, lean, mittens and `_eyes`.
   - d. Copy the nine textures of `lighting/textures/` (1.6 MB), `characters/faces/`, the rebuilt `sack/` and `foes/` into `ButtonBobbin/Resources`, and add them to `art.json` from `characters/anchors.json`. Leave 2 px of clear padding around every frame.
3. **Tuning.** Add the `tone` block: `tone_light.json`, the values of section 2, `face` (`threatKL` 12, `grinHoldS` 0.6, `maxGrinShare` 0.15) and `bossEntrance` from `tone.md` section 3. `tuning.json` is shared with the browser playtest, which has no lighting and still draws the grey bunny. `film` and `render.art.bunnyWash` are read by the playtest (`bunnyWash` is not read by Swift at all today). So do not edit those two keys. Put the new film numbers and `bunnyWash` 0 inside the `tone` block and have Swift read them from there; the playtest team moves the shared keys when it ports the lighting.
4. **`Light.swift`.** Add it as `ButtonBobbin/Game/Scene/Light.swift` and make it compile; it never has. Add `var roomDark: CGFloat = 1` to `GameScene`. Load the shader at level start so the first actor does not hitch.
   - The shader reads `v_tex_coord` as a whole texture. Textures are loaded singly today. CLAUDE.md requires one atlas per level, so pass the frame rectangle as a fifth attribute now, or the rim will read the neighbouring frame later.
5. **Room.** `drawRoomLight()` after `painter.backdrop(...)` in `GameScene.render()`. Recolour `floorI` and add `floorLight(...)` in `WorldSurfaces.drawFloor`, clipped to each floor. Check gates G1 to G3 on screenshots before going on.
6. **Actors.** In `HeroLayer.drawPlayer`, after the last `figure("pair", ...)`: `contact`, `cast`, `lit`. The same in the enemy and boss painters after `baked(...)`. Key light: nearest lamp within 5 KL, else the room's moon direction, eased over 0.25 s. Cast shadows for the nearest three enemies only.
7. **Moving lights.** Shot glow (required: the pepper shot is dark without it), muzzle light, torch cone on the moth (`#ffc266`, 4.1 KL, 0.42), night-light quad and halo.
8. **Enemies.** Swap in bunny and moth, draw them with no wash, add the asleep-in-the-dark look (dark shape plus `_eyes` until the pair is within 6 KL).
9. **Faces.** Overlay drawing, then the state table of section 4. Test both facings.
10. **Old Sack.** Drawn sprites with mittens, then the entrance of `tone.md` 4b (3.6 s first time, 1.6 s on retry) as a sim-paused card. Reduce Flashing: light eases over 0.5 s. Reduce Shake: no push, no shake.
11. **Screens (SwiftUI).** Fonts, then title, menus, HUD rings, cards, pause, The House, results, in that order. The font change is in `tools/ui_art/fonts.py:45` on the interface branch, not in this checkout (I did not confirm which branch; `local/ui` is the likely one). Options, credits, unlock and the death card are not mocked; build them from the same parts.
12. **Strings.** First add all catalog-only keys (about 46, including the three in `catalog-only.changed.json`) to `localization/strings-en.json`, or the rebuild of `Localizable.xcstrings` deletes them. Then merge English and the Korean glyph fix. Rebuild the catalog and `web-playtest/strings.js`.
13. **Device check.** iPhone 12 and one 120 Hz phone, Old Sack arena, Film off and Full, 60 s, with `showsFPS`, `showsDrawCount`, `showsNodeCount`. If it misses 60 fps, drop in this order: shafts to one per screen, lamp halos, enemy cast shadows. Keep the edge line, contact shadows, rim and the boss shadow.
14. **Acts II to V**, then the open items of section 1.

## 6. Gates (844 by 390, Film off unless stated)

| Gate | Pass line |
| --- | --- |
| G1 Frame brightness | mean 0.18 to 0.24 in all four scenes, also with Film Soft |
| G2 Grey | near-neutral pixels at most 10% on the wall and on the counter top, moonlit parts included; far side of Old Sack and Crackle at saturation 0.25 or more |
| G3 Standing edge | contrast 0.35 or more against the wall above it |
| G4 Pair | at least 2 times brighter than a ring around it |
| G5 Threats and shots | edge contrast 0.30 or more on both sides, every enemy on screen |
| G6 Faces | set brow visible on a still at phone size; grin under 15% of a 60 s recording of Level 1 |
| G7 Unchanged play | golden state hashes and routes identical; `node web-playtest/tests/run.js` passes |
| G8 Speed | 60 fps on iPhone 12 in the Old Sack arena with Film Full |
| G9 Accessibility | Reduce Flashing, Reduce Shake and Increase Contrast paths work; VoiceOver reads the title and menus; no text under 12 pt or target under 44 pt |

The measuring scripts are `lighting/scripts/measure.py` and `words/_work/contrast.js`.

## 7. Decisions for the owner

1. Logo: the name in the title font (my default) or the cut thread lettering.
2. May art cut from the generated reference sheets (logo, card ornament) ship at all?
3. Results heading: "Level Clear" (default) or "Curtain".
4. Limelight for act numbers (default) or the title font.
5. Opening length: 40 s (design v3) or 24 s (`tone.md`).
6. A native reader for the six translated languages before they merge.

## 8. Not verified

- The combination of lighting and characters has never been rendered together. Step 5 and step 6 screenshots are the first time.
- The R3 pane colour, the plum shade in the shader and the shade rule for face overlays are my starting values, not proofed.
- The three before and after pictures I return each still show something rejected here: the grey far fist and grey moonlit counter (lighting), the baked hard-edged shade on Old Sack (characters).
- Scene layouts in the lighting proofs are built from staged pieces, not from level positions.
- Cost figures are estimates from sprite sizes.
