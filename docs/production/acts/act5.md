# Act V: The Attic and the Clock (Levels 13, 14, 15)

Data: `level13.json`, `level14.json`, `level15.json`. Built to `shared.md`; the gameplay authority is `docs/design-v3.md` (V), story and score colour from `docs/design.md`. 1 KL = 185.19 pt. Every hit in this act costs **1 bell** (of 3). Nothing costs more.

**Mood.** A 1930s midnight cartoon, not a nursery: dark between flashes, one warm lamp a screen, dry short lines, a polite villain who means it. Nobody cheers. **No new drawings:** everything below is built from files we have; the short "nice to have later" list is at the end.

**Why the three feel different**

| | 13 Attic Storm | 14 Clockworks | 15 Midnight Forever |
|---|---|---|---|
| You are | the full pair, at your strongest | Button alone, then the pair again | the pair with every friend |
| Question | where is the floor, until the next flash? | when does the next notch move? | who do I call next? |
| Space | wide, 499 KL, one vertical launch | a shaft 85 KL tall | one clock face, redrawn four times |
| The world moves | by wind | by the tick, then backward | by the Count |
| Gun | chains along wet and metal | banks round corners | your own pick |
| Sound | storm, sheets, no steady light | silence, then the theme returns | the tango, then everyone's tune |

---

# Level 13 · Attic Storm (Stage, 136 BPM)

## Beat sheet
Times are the checker's estimates (running, 18 s a room, set-piece dwell), without deaths.

| Time | x (KL) | What happens |
|---|---|---|
| 0:00 | 0 to 20 | The freed Mangle wrings the flood out of the doorway and does not look up. The Usher in the too-big waistcoat bows the door open; a cork falls on him. Light 0. |
| 0:10 | 26 to 44 | **Introduce.** First flash. Three flash boards float over a *solid* floor, cogs on top: miss and you simply run on below. |
| 0:22 | 62 to 71 | Two flash boards over a *real* gap (steps of 200 to 280 pt). |
| 0:28 | 75 to 92 | A tin of corks, three napping bunnies in a row: one thrown cork bounces three times and gets all three. First roof drip; a cork held overhead blocks it. |
| 0:45 | 103 to 121 | The hat box. Pounce: **Hat-pin Rod**. At once four Ushers in a line and two wet bunnies on a puddle: one arc takes them all. |
| 0:57 | 139 | Light 1 |
| 1:00 | 145 to 169 | **Develop.** Lock-room 1, *Torches Out*: between flashes the Ushers' own torches are the only light. Shoot them first and you fight in the dark. |
| 1:25 | 172 to 203 | Wind lanes. High road: flash boards with a tailwind (+180). Low road: solid boards, headwind (-120), gaps of 185 pt. |
| 1:40 | 208 to 228 | **The Dust Sheets**: six cloth hills that breathe 80 pt up and down in a travelling wave. Ears move under two of them. |
| 1:57 | 233 | Light 2 |
| 2:02 | 236 to 252 | Shock the puddle: the current runs to the old fan, the fan blows the hanging sheet off its rail. Behind it the Count strides along the far rafters, tries one lunge, bows, is gone (the preview). |
| 2:15 | 262 to 266 | **Twist.** His portrait leans on the wall (ribbon). |
| 2:19 | 268 to 292 | Lock-room 2, *Under the Sheets*: the floor billows, and the wind changes side with each wave. |
| 2:46 | 296 | Light 3 |
| 2:49 | 302 | **The Mousetrap.** Pounce the cheese: launched two screens up through a line of cogs to the rafters. |
| 2:54 | 310 to 352 | A bolt tips the wardrobe across the rafters. It lands as the new floor; its doors flap and push. Gusts, a drip, three Ushers. Fall off and you land on a low road with a puddle, a wet bunny and a Sheet Bunny: a way on, not a free one. |
| 3:20 | 361 to 385 | **Finale.** Lock-room 3, *Brass Trunks*: two metal trunks carry the arc from one side of the room to the other. |
| 3:47 | 389 | Light 4 |
| 3:51 | 396 to 429 | **The rocking horse**, 18 s across the flood, one thing at a time, then two at once: three Ushers, a row of hung umbrellas (duck), a trunk drifting at you (jump), then a gust that blows you to the tail while two Ushers and the second row of umbrellas arrive together. |
| 4:35 | 459 | Light 5. The quiet lull, about 15 s: wind drops, the broom, one cog trail. |
| 4:48 | 471 to 482 | **Duel: Count Cobweb**, about 45 s. |
| 5:33 | 484 to 495 | He takes Bobbin. Button runs alone to the brass hatch. Cut to Mother. |

V says about 5 minutes; this estimates at 5:33. The legs between lights are near the 45 s floor, so the only thing left to cut without moving a light is a wave of a lock-room.

## The new idea: lightning shows the way, and you can make your own
- **Rule.** Every 2 bars (3.53 s) a flash: 0.5 s of rumble, 1.0 s lit, 0.6 s fading. Flash boards are **always solid**; only the drawing comes and goes. Between flashes a 20% rim and rain patter stay (Story 50%; the hazard-outline assist 100%). So nobody falls through something that "was not there".
- **The twist on it:** each rod arc lights everything within 350 pt for 0.6 s. From 0:45 on the player carries a small storm.
- **Taught** over solid floor (0:10), **tested** over a gap (0:25) and in the dark with torches (1:00), **twisted** when the rafters blow (3:15) and when the Count himself is the thing you can only see in flashes (the duel).
- **Reduce Flashing** (required): no flashes at all. The room breathes up to a 30% amber glow over 0.8 s, holds 1.2 s and sinks again; board rims stay at 60%. In the duel's second half a steady dim window stands behind the Count, so he is a plain dark shape the whole time. The rod glows softly. Timing and score do not change.
- **Wind.** At most 180 pt/s here, sideways only, streaks 0.5 s ahead. Jump height never changes. No main-path jump needs a tailwind, and headwind gaps are 185 pt against a reach of 288.

**Signature object moment:** the Mousetrap into the falling wardrobe, one unbroken 8 s. On: the wardrobe. Inside: the hat box. Under: the sheets.

## Hat-pin Rod on the main path
One arc jumps to 3 more targets within 350 pt. Water and brass carry it. The fan also turns from a thrown cork or a dash, and the refill beside it returns every 12 s, so walking past the gun never blocks the level.

## Enemies
66 enemies: 20 `dbun`, 31 `usher`, 12 `sheetBun`, 3 `heavy`. Boss preview: the Count on the far rafters (`countRafters`).

| Enemy | Health | Tell s | Active s | Recover s | What it does | Answer |
|---|---|---|---|---|---|---|
| Dust Bunny | 12 | 0.5 crouch | 0.5 hop, 120 pt | 0.4 | walks 150 pt/s, hops | shoot, pounce |
| Wet bunny | 12 | 0.5 | 0.5 | 0.6 | stands in water; the rod is 2x and frizzes it | arc |
| Moth Usher | 8 | 0.6 wings fold | 0.9 swoop | 0.8 climb | follows its torch beam | shoot up, step aside |
| Usher sniper | 16 | 0.6 wing beat | bolt 380 pt/s | 2.0 | holds one post, slow bolt | shoot, duck |
| Sheet Bunny | 24 | 0.7 ears rise | 0.5 long hop, 260 pt | 0.8 | the sheet stops the flick (half damage) | dash or rod rips it off |
| Heavy | 300 | 0.8 | 1.0 hop, floor shake | 1.0 | fills half a room | keep moving |

Hazards: roof drip (tell 0.9 then 0.7 on the rafters, every 2 bars); hung umbrellas (always there, seen 3 s ahead: duck until past); drifting trunk (comes at 400 pt/s, lid 110 pt high; a jump on the spot clears it, no dash); ride gust (1.76 s, once, only after the trunk has passed); rafter gust (streaks 0.5, blows 1.76 s).

## Duel: Count Cobweb (1,000 health, one fixed screen)
A hat-pin-thin rapier and perfect manners. **Weak:** Hat-pin Rod (1.25x, one stagger). **Resists:** Thread Seeker. Two low boards at 268 pt. **The bow is the joke, the warning and the gift.** He bows before every big attack (the ones whose tell starts with "full bow"), never before a small one. Three hits, or one arc, during a bow and the monocle pops: attack cancelled, 2 s open, at most once in 12 s. **No camping:** stay on one stand for 3 s and the next attack is the thread swing, aimed at your feet; the lunge also comes at the height you stand on.

**Manners** (50% = 500 health).

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `lunge` | 3 | 0.6 | 0.35 | 1.1 | 1 | yes | blade drawn back to the ear, star glint on the tip | jump it, or dash through |
| `flourish` | 2 | 1.0 | 1.9 | 1.2 | 1 | no | full bow for 0.5 s, then three slow circles of the wrist | duck, jump, duck: high, low, high, one cut every two beats |
| `threadSwing` | 1 | 0.7 | 1.3 | 1.0 | 3 | yes | legs fold, one thread glints up to the rafter | stay under him, then step between the 3 web shots |
| `bowCape` | 2 | 1.0 | 1.0 | 1.4 | 1 | no | full bow for 0.5 s, then the cape is gathered in one fist | jump the cape as it crosses the floor |

**Silhouette** (50% = 500 health). Set change 2.5 s: the last lamp blows out; only lightning, rod arcs and the monocle glint show him.

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `darkLunge` | 3 | 0.65 | 0.35 | 1.1 | 1 | yes | monocle glint and the scrape of a shoe; the line of the blade stays lit | jump, or dash through |
| `threeShadows` | 2 | 0.9 | 0.35 | 1.3 | 1 | yes | a flash shows three of him, one has the monocle glint | find the one with the glint; jump when it lunges |
| `flourish` | 2 | 1.0 | 1.9 | 1.2 | 1 | no | full bow for 0.5 s, then three circles, each with its own tick | duck, jump, duck, the same order as before |
| `bowCape` | 2 | 1.0 | 1.0 | 1.4 | 1 | no | full bow for 0.5 s, then the cape is gathered in one fist | jump the cape |

In the dark the monocle glint and the scrape of his shoes always give his place away, and a rod arc shows him for 0.6 s.

**At zero (no Freed! card):** he stays on his feet and bows. This one is not a trick. 0.8 s a web takes Bobbin, the ride and the guns. 2.0 s up the thread into Old Tock. 3.2 s Button alone. 4.0 s you have control again, for one short run to the hatch. Then 4 s of Mother, grey to the ears. Nothing the player did is called a loss: the results card comes as usual.

## Difficulty

| | Story | Regular |
|---|---|---|
| Flash | every bar, 1.4 s, rim 50% | every 2 bars, 1.0 s, rim 20% |
| Wind | 60% | 100% |
| Reduce Flashing | a slow amber glow instead of flashes | the same |
| Heavies in rooms | 1 (third room) | 3 |
| Duel | 750 health, restarts at the turn | 1,000, restarts at light 5 |

## Ribbons
1. In the big hat box: dash the side open (x 105).
2. On the weathervane: full dash jump off the umbrella *with* the tailwind (x 202): 815 pt across and 240 up, where a dash jump alone covers about 650 and the wind adds about 180. Missing it only drops you to the low road.
3. Behind the Count's portrait: dash through the canvas (x 262).

## Music and sound (existing files)
- **Stage:** `M6-act-v-count-cobwebs-tango` low-passed at 700 Hz and 8 dB down, as if from inside the walls, over `ambience-attic-clock-loop.caf` and `M7-the-hush-ambient-loop`. Our notes give the act tracks as 120 BPM, so play this one at 1.133x with pitch kept to meet 136.
- **Flash:** `old-tock-chime.caf` pitched down 12 as distant thunder. **Drip:** `drip-plink.caf`. **Ushers:** `moth-whirr-loop.caf`. **Sheets:** `steps-fabric-loop.caf`. **Rod:** `boss-web-tear.caf` up 7, cut to 120 ms. **Mousetrap:** `toaster-lever.caf` then `tumble-fall.caf` reversed. **Wardrobe:** `boss-web-tear.caf`, `pounce-land.caf` down 12. **Fan:** `flutter-hover.caf` down 7.
- **Duel:** `J3-boss-title-card-sting`, then M6 full. Every tell `boss-telegraph.caf`. Capture: music cut dead, `bobbin-bark.caf`, two seconds of only the clock.
- **To order:** a 136 BPM storm swing loop, thunder (near and far), rod crackle, wind gust, rapier swish.

## Strings (English)

| Key | Text |
|---|---|
| `level.13` | Attic Storm *(exists)* |
| `gun.hatpin` | Hat-pin Rod |
| `char.duel` | Count Cobweb, En Garde |
| `card.duel` | Count Cobweb in A Lesson in Manners |
| `tutorial.flash` | The boards are there, even in the dark. |
| `story.13.mangle` | The Mangle wrings out the storm. He has done worse. |
| `story.13.bow` | The Count bows, and takes Bobbin. |
| `story.13.alone` | Button is alone. |
| `cut.ears` | Mother is grey to the ears. |
| `caption.sfx.thunder` | [thunder rumbles] |
| `caption.sfx.gust` | [wind rises] |
| `caption.sfx.arc` | [lightning crackles] |
| `caption.sfx.trap` | [mousetrap snaps] |
| `caption.sfx.wardrobe` | [wardrobe crashes down] |
| `caption.sfx.monocle` | [monocle pops out] |

## Pictures
"Shared" is `ButtonBobbin/Resources/Shared/art`, "Grok" is `Art/Grok` at 3e6c062, `Art/Pack/` is the art-pack branch.

| In the file | Existing picture | What the code does to it |
|---|---|---|
| `floor` (f0, f1, f2, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | cut at the posts and tile; wet sheen is a 20% aqua strip on top |
| `wall` (backWall, chimney) | `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | turned upright; the chimney is the same, tinted brick brown |
| `cameo` (mangleDoor) | web-playtest `acts/mangle_freed.webp`, `mangle_wring.webp` | freed still tilted 8 degrees each beat, aqua flood strip drains under him; no smile, he just works |
| `cameo` (usherDoor) | Shared `moth_flap_1.webp` | waistcoat = the red waistcoat cut from web-playtest `acts/cobweb_1.webp` at 40%; the bow is a 30 degree turn. Same cut in Level 15 |
| `nl` (nl0, nl1, nl2, ...) | Shared `nightlight_off.png`, `nightlight_lit.png` | as it is |
| `crust`, `ledge` (hatbox0, bigHatBox, bigHatBoxBack, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` blue hat box | 3 scales; the big one is the box cut in lid, side and back, with a dark fill inside |
| `pickup` (hatBox, hatpinB) | Grok `batch6/hatpin_pickup.png`, `hatpin_body.png`, `hatpin_action_a.png`, `hatpin_action_b.png` | as it is; also the refill sleeper |
| `dbun`, `heavy` (b0, b1, nap0, ...) | Shared `bunny_nap/wake/hop/land/pop.webp` | wet = darker, aqua rim, drips from the splash sheet; heavy = 1.7x; frizz = 6 ink spikes drawn by code |
| `usher` (u0, line0, line1, ...) | Shared `moth_flap_1/2.webp`, `moth_dive_1/2.webp`, `moth_torch.webp` | as it is; a lit chain flashes them cream |
| `sheetBun` (roomAw1m2, roomAw2m1, sb0, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` white dust sheet over Shared `bunny_hop.webp` | sheet drawn over the bunny at 60% size, stretched up at the tell; the bunny ears poke through the top; ripped off = the sheet flies and fades |
| `flashPad` (fp0, fp1, fp2, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | short piece; 20% rim and rain dashes by code, full picture in the flash |
| `cog`, `ribbon` (c0, c1, c2, ...) | Shared `cog.png`, `cog_edge.png`, `ribbon.png` | as it is |
| `ledge` (brassTrunk0, brassTrunk1) | `Art/Reference/22-platform-kit-acts-iii-v.png` green trunk | tinted brass, spark line along the edge when it conducts |
| `ledge`, `pad` (trunk0, trunk1, trunk2, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` green trunk; `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | trunk as it is; trap base and the two steps are short joists |
| `spawner` (corks0) | `Art/Reference/20-throwables-pickups-prop-sheet.png` cork and cork tin | cut out; roll and bounce are turns of the one cork |
| `dropper` (drip0, drip1) | `Art/Pack/14_clocks_props_fx_expanded/mfx_04_water_splash_plume.png` | drops of frame 4 fall, frame 1 splashes; ring by code |
| `liquid`, `puddle` (pud0, pudA, pudFan, ...) | `Art/Pack/14_clocks_props_fx_expanded/mfx_04_water_splash_plume.png` | puddle of frame 1 stretched; flood = aqua fill with a 2-wave ink line by code; charge = ink bolts by code |
| `ledge` (umbrella) | `Art/Reference/22-platform-kit-acts-iii-v.png` closed umbrella | lies flat across two joists, so you stand on its length instead of in an open bowl |
| `ledge` (vane) | `Art/Reference/22-platform-kit-acts-iii-v.png` black chess knight and clock hand | knight on the hand as its arrow, all filled ink black: a horse weathervane |
| `billow` (hill0, hill1, hill2, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` dust sheet; Grok `batch6/prop_dressmaker_form.png` | sheet stretched wide, mesh-warped up and down by code; the dressmaker shape shows as a 10% shadow under one hill |
| `force` (windHigh, windLow, fanLane, ...) | `Art/Pack/05_fx_pickups/fx_03_dash_speed_smears.png` | streaks at 50%; sheet-music page of `Art/Reference/22-platform-kit-acts-iii-v.png` in scraps blows by |
| `switch` (fan) | `Art/Reference/22-platform-kit-acts-iii-v.png` red valve wheel and copper pipe foot | tinted brass, blurred while it spins: the old fan |
| `door` (curtain) | `Art/Reference/22-platform-kit-acts-iii-v.png` dust sheet | stretched tall from a joist rail; flies off to the right and fades |
| `cameo` (countRafters) | `Art/Reference/03-count-cobweb.png` | walking pose, filled 80% dark blue, lit for one flash |
| `ledge`, `page` (canvas, frameTop, frameBack) | `Art/Pack/transparent_sprites/12_bosses_part2__boss_cobweb_01_intro_opera_bow_transparent.png` | first pose, sepia, in a frame of four brass trunk edges; the dash splits it down the middle into two halves that swing |
| `launcher` (cheese) | `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row); `Art/Pack/04_level_art/act5_03_platform_kit.png` coil spring; Grok `batch6/prop_butter_pat.png` | board, spring, and a butter pat with three holes as cheese; the bar is one thick ink line that snaps over by code |
| `ledge`, `pad` (rafter0, rafter1, rafter2, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | as it is |
| `ledge` (wardrobe) | `Art/Pack/08_pinocchio_levels_part2/p_act5_08_platforms_clockwork.png` carved shelf; `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | shelf as the cornice, boards turned upright as two doors; tips over as one piece, lands as the floor, doors flap by turning on their hinge |
| `bossWall`, `lockRoom`, `roomWall`, `trigger` (roomA, roomAL, roomAR, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` dust sheet; `Art/Pack/04_level_art/act5_03_platform_kit.png` large gear slab | room walls: sheets drop from a rail. Hatch: the gear slab turned upright as a round brass door, web of `fx_10` over it |
| `horse` (horse) | `Art/Pack/transparent_sprites/03_living_props__act4_rocking_nursery_horse_4f_transparent.png` | horse without the jockey pose if one is in frame; saddle recoloured teal; splash frame at the runners |
| `sweep` (hangers0, chest, hangers1) | `Art/Reference/22-platform-kit-acts-iii-v.png` closed umbrella; green trunk | umbrellas hung in a row, swinging 6 degrees; the chest is the trunk with the waterline drawn over its lower part |
| `ledge` (broom) | `Art/Pack/10_weapons_throwables/wpn_05_matchstick_rocket.png` stick | stick at 6x as the handle, bristles are 24 ink strokes by code. The Count steps wide round it |
| `pad` (duelL, duelR) | `Art/Reference/22-platform-kit-acts-iii-v.png` joist strip (bottom row) | as it is |
| `midboss` (duel) | `Art/Pack/transparent_sprites/12_bosses_part2__boss_cobweb_01_intro_opera_bow`, `_02_idle_twirl`, `_03_cape_vanish_teleport`, `_04_web_snare_cast`, `_05_key_sword_slash`, `_09_hurt_flinch` (all `_transparent.png`) | bow 01; lunge and flourish 05 with the clock hand of `Art/Reference/22-platform-kit-acts-iii-v.png` laid over the key as a thin blade; cape 03; web shots and capture 04. Silhouette phase: the same drawings filled black, glint by code |
| backdrop | web-playtest `acts/wall_face.webp`; `Art/Pack/04_level_art/act5_01_backdrop.png` | dark between flashes, 25% brighter in one; rain is slanted lines, bolts by code. Do not use `p_act5_02_geppetto_clock_wall` (film lookalike) |

---

# Level 14 · Clockworks (Climb, the tick at 120 BPM)

## Beat sheet

| Time | Height (KL) | What happens |
|---|---|---|
| 0:00 | 0 | No band. Only the tick. Button looks at the empty seat on his back. Light 0. |
| 0:05 | 0 to 7 | **Introduce.** Two gear teeth that move one notch every second tick, over the solid floor: go just after a notch and you land before the next. A sleeping Gear Beetle to walk round. A web ceiling: the Rise breaks it. |
| 0:20 | 7 to 14 | First pedestal: the Pepper Mill, tied in web. Button hangs it on the empty rig. A felt wall to Scramble. An Usher with a torch, to avoid: there is no flick. |
| 0:45 | 14 | Light 1. **Landing 1:** two small waves of bunnies, and the Headbutt is the only weapon. It does not lock: you may climb past. Second pedestal: the Crossbow. |
| 1:10 | 15 to 21 | Kick up between two wooden plates, ride a wheel with one tooth missing. Third pedestal: the Match. |
| 1:35 | 24 | Light 2. **Develop: the hoard.** Dash through the web. Bobbin stands among his own guns in a small copy of the cape. **The reunion**, 4 s, playable. |
| 1:58 | 28.7 | A loose hairspring: the **Spring Ricochet**. |
| 2:05 | 31 to 33 | The clutch: bank one bead off the brass plate into the cup, the shutter opens. |
| 2:20 | 35 | Light 3. **Landing 2**, the first fight together again. |
| 2:50 | 37 to 49 | **Twist: the Chime.** Two ledges only the bell's ring can lift you to. A jaw of teeth, a spring, a sniper. The Pendulum crosses far behind. |
| 3:20 | 50 | Light 4. **Landing 3**, with the chime stunning everybody but you. |
| 3:50 | 51 to 62 | The going train: chains, two wheels, beetles. The Pendulum passes again, nearer. |
| 4:10 | 63 | Light 5. **Landing 4**, the tick at 132. |
| 4:40 | 64 to 75 | **Finale: time runs backward** for 30 s. Gears turn the other way, rubble flies up and becomes the next step, the Hush falls past like snow. |
| 5:05 | 75 | Light 6. The camera pulls back 2 s: the whole shaft below. |
| 5:15 | 78.4 | **Mid-boss: the Pendulum**, about 52 s. |
| 6:10 | 85 | Freed, it holds still and lifts the brothers through the plate onto the clock face. |

## The new idea: first the loss, then the tick
- **Taking Bobbin away changes the hands.** No flick, no Flutter, no Swap. Button is *faster* (570) and jumps farther (410), and it still feels worse. Every solo jump asks less than 300 pt.
- **The tick.** Gear stands move one notch every 2nd beat in 0.12 s and are dead still for 0.88 s in between; a full jump takes 0.73 s, so a jump started on the notch always lands on a gear that is standing still. (At one notch a beat it stood for 0.38 s and moved under every jump: that was luck, not skill.) Taught over floor at 0:05, tested over a drop at 0:35, twisted when the whole clock reverses at 4:40 and the gears notch on every beat, straight up and down.
- **The Chime.** The hammer lifts 2 beats ahead (1.0 s); every 8 beats a drawn ring lifts anyone in the air by 300 and stuns enemies for 1.2 s. Two ledges stand 556 pt up. A jump into the ring reaches 638, with room to spare. A jump and Rise reaches 558 and the mantle helps, so a good player can skip the wait: allowed on purpose, nobody should stand under a bell for 4 s who can do without. It strikes for ever, so a miss costs 4 s and nothing else.
- **Backward.** Stands that used to rise now sink a little, so you leave early instead of waiting. It starts when the landing fight is won, never during it. Rubble shows for 0.8 s before it is solid. When the 30 s end every pad already built stays, so being slow costs nothing but the spectacle.

**Signature object moment:** the reunion. Bobbin looks at the cape, then at Button, and throws it off. It floats all the way down the shaft you climbed. An Usher dives at Button and **Bobbin's first flick fires by itself.**

## Spring Ricochet on the main path
Beads bounce 3 times off brass, china and wood and die on cloth. The clutch cup faces the wall, so a straight shot misses and a banked one goes in. A Toss or a cork also works, and the hairspring returns in 12 s.

## Enemies
42 enemies: 12 `beetle`, 14 `usher`, 12 `dbun`, 2 `sniper`, 2 `heavy`. 6 of them form the only waves before the reunion; the rest of the solo part can be avoided.

| Enemy | Health | Tell s | Active s | Recover s | What it does | Answer |
|---|---|---|---|---|---|---|
| Gear Beetle | 40 | 1.0 antennae spark, spring clicks | 0.8 charge, 620 pt/s | 1.2 on its back foot | rides one tooth a tick, charges on the flat | jump it; shots from the front do half, a bead off the wall hits full |
| Dust Bunny, Usher, sniper, heavy | as Level 13 | | | | | |

Hazards: escapement jaws (tell 0.5, shut for 1 beat, open 1 beat; the upper one shut 2, open 2). The falling Hush is scenery and never hurts.

Landing waves: enemies come from the sides and the top with a 0.8 s shadow. Landing 3 puts the chime in the player's favour; landing 4 puts the faster tick against them.

## Mid-boss: the Pendulum (1,150 health)
Old Tock's great weight, wrapped in web, swinging across the whole shaft. Two side pads and one in the middle, 268 and 537 pt up. He skims the floor from wall to wall, 200 pt high, and passes under the pads: **floor bad, pads good**, until the teeth shut one. Stay on a pad for 3 s and he comes and drops on it. **Weak:** Spring Ricochet (1.25x; any bead jams a cog for 3 s). **Resists:** Magnifying Glass: the brass sends the beam back as a red ray, tell 0.5 s, jump it.

**Swing** (50% = 575 health).

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `bigSwing` | 3 | 0.8 | 1.5 | 1.1 | 1 | no | hauled to one wall, chain creaks, pencil line along the floor to the other wall | be on a pad, or jump it on the floor |
| `drop` | 2 | 0.7 | 0.4 | 1.3 | 1 | yes | he stops over you, chain rattles, the shadow is fixed from here | step out of the shadow, then shoot the coral bolt |
| `chimeRing` | 1 | 0.75 | 1.5 | 1.0 | 2 | no | he taps the plate twice | jump the ring as it crosses the floor |

**Teeth** (50% = 575 health). Set change 2.5 s: webbed cogs roll out of both walls; one side pad at a time is shut for 6 s, warned 1 s, the middle pad never.

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `bigSwing` | 2 | 0.7 | 1.4 | 1.1 | 1 | no | hauled to one wall, chain creaks | be on an open pad, or jump it |
| `toothThrow` | 3 | 0.6 | 1.6 | 1.2 | 4 | yes | four teeth stand up on the cog, one click each, pencil lines show the fan | stand between two teeth; a spring bead jams the cog |
| `drop` | 1 | 0.7 | 0.4 | 1.3 | 1 | yes | chain rattles, the shadow is fixed | step out of the shadow |

**Freed:** the web bursts, it polishes itself on its own rod, then waits politely like a lift.

## Difficulty

| | Story | Regular |
|---|---|---|
| Notches | every 4th beat (every 2nd in the rewind) | every 2nd beat (every beat in the rewind) |
| Scramble | 2.4 s | 1.6 s (the felt asks 1.1 s) |
| Chime | every 6 beats | every 8 beats |
| Waves | one enemy fewer, no heavies | as in the file |
| Pendulum | 863 health, restarts at the turn | 1,150, restarts at light 6 |

## Ribbons
1. On the chime hammer: pounce its head between two strokes (y 44).
2. On the winding drum: climb its chain away from the route (y 61).
3. Behind the coral moon dial: only a Breakaway hits it (y 71).

## Music and sound (existing files)
- **Alone:** no music. `ambience-attic-clock-loop.caf`, `steps-wood-loop.caf`. Tick: `ui-tap.caf` down 12, on the beat.
- **Reunion:** `bobbin-happy-chirp.caf`, `brothers-signature.caf`, then `M1-main-theme-larkspur-swing` for the rest of the climb: the brothers' own theme comes back with him.
- **Chime:** `old-tock-chime.caf`. **Beetle:** `gear-beetle-wind-up.caf`. **Jaws:** `scissor-crunch.caf`. **Clutch:** `unlock-door.caf`. **Bead:** `cog-pickup.caf` cut short, up one step per bounce. **Spring:** `kitten-jump.caf` with `toaster-lever.caf`.
- **Backward:** play the last bar of M1 reversed, then M1 with a 300 Hz high-pass and the tick reversed for 30 s.
- **Pendulum:** `J3-boss-title-card-sting`, then M1 at 1.1x with pitch kept. Freed: `colour-returns.caf`, `J1-level-clear-jingle`.
- **To order:** music-box and strings loop at 120 (and at 132), a lone-fiddle line for the solo part, chain creak, brass ring.

## Strings (English)

| Key | Text |
|---|---|
| `level.14` | Clockworks *(exists)* |
| `gun.spring` | Spring Ricochet |
| `char.pendulum` | The Pendulum |
| `card.pendulum` | The Pendulum in Swing Time |
| `tutorial.solo_rise` | Up and Special: Button breaks the web above. |
| `tutorial.bank` | Bounce a bead off the brass. |
| `tutorial.chime` | Jump into the ring. |
| `story.14.empty` | Nobody on his back. |
| `story.14.found` | Found him. |
| `story.14.cape` | The cape did not suit him. |
| `story.14.back` | Old Tock slips. Time runs backward. |
| `caption.sfx.tick` | [tick] |
| `caption.sfx.chime` | [bell rings out] |
| `caption.sfx.beetle` | [beetle winds up] |
| `caption.sfx.rewind` | [time runs backward] |
| `caption.sfx.bead` | [bead bounces] |

## Pictures

| In the file | Existing picture | What the code does to it |
|---|---|---|
| `floor`, `wall` (f, wl, wr) | web-playtest `acts/wall_gears.webp`; `Art/Pack/04_level_art/act5_03_platform_kit.png` beams | beam turned upright and tiled as the case wall |
| `nl` (nl0, nl1, nl2, ...) | Shared `nightlight_*.png` | as it is |
| `tickGear` (g0, g1, g2, ...) | `Art/Pack/04_level_art/act5_03_platform_kit.png` top row, 3 gear slabs | crop off the green smoke; notch = 0.12 s slide with a 2-frame smear |
| `ledge`, `pad` (p0, p1, web0L, ...) | `Art/Pack/04_level_art/act5_03_platform_kit.png` wood-and-iron beams; `Art/Pack/08_pinocchio_levels_part2/p_act5_08_platforms_clockwork.png` | as it is; the brass plate is a gear slab without teeth (crop the middle) |
| `cog`, `ribbon` (c0, c1, c2, ...) | Shared `cog.png`, `ribbon.png` | as it is |
| `beetle` (bt0, bt1, bt2, ...) | `Art/Pack/transparent_sprites/02_enemies_bosses__attic_gear_beetle_scuttle_4f_transparent.png` | as it is; jammed = frozen, bead stuck on top, shakes |
| `crust`, `door`, `page` (web0, hoardWeb, hoardLid, ...) | web-playtest `acts/cobweb_web.webp` (web only), `Art/Pack/transparent_sprites/05_fx_pickups__fx_10_hush_grey_tendrils_transparent.png` webs | web stretched over the hole, tears in two along the dash; the shutter is a beam that slides |
| `relic` (hoardMill, hoardBow, hoardMatch, ...) | Grok `batch1/mill_pickup.png`, `batch6/crossbow_pickup.png`, `batch6/popgun_pickup.png`; `Art/Reference/20-throwables-pickups-prop-sheet.png` matchbox | under a 60% web; pedestal is a hat box |
| `sniper`, `usher` (au0, arena0w0m2, arena1w0m2, ...) | Shared `moth_*.webp` | as it is |
| `dbun`, `heavy` (arena0w0m0, arena0w0m1, arena0w1m0, ...) | Shared `bunny_*.webp` | as it is |
| `cloth` (felt0) | `Art/Reference/22-platform-kit-acts-iii-v.png` dust sheet | stretched flat, tinted dark green, coral stitch line by code |
| `wall` (plateL, plateR) | `Art/Pack/04_level_art/act5_03_platform_kit.png` beam | turned upright |
| `arena`, `cameo`, `trigger` (arena0, reunion, bobbinCape, ...) | Shared `bobbin_stand.webp`, `bobbin_hop.webp` | cape = the back-view cape of `boss_cobweb_03` frame 2 at 35% behind him; thrown off it turns and sinks by code. Button alone is already ordered (NOTE-hero-art.md) |
| `pickup` (hairspring) | `Art/Pack/10_weapons_throwables/wpn_11_clock_spring_whip.png` coil, `wpn_21_bobbin_slingshot_pose.png` | coil asleep (frame 1) and awake (frame 2); bead is Grok `batch6/ricochet_bead.png` |
| `switch` (clutch) | `Art/Reference/22-platform-kit-acts-iii-v.png` metronome arm; `Art/Reference/20-throwables-pickups-prop-sheet.png` thimble | arm as the lever, thimble on its side as the cup |
| `spawner` (corks1) | `Art/Reference/20-throwables-pickups-prop-sheet.png` cork and cork tin | same tin as Level 13 |
| `chimeHammer`, `lift` (chimeA, hammer, chimeB) | `Art/Pack/transparent_sprites/14_clocks_props_fx_expanded__clk_06_chime_bell_hammer_transparent.png` | frames 1 to 4 on the 8 beats; ring is a growing cream ellipse by code; hammer head gets a coral stitch |
| `teeth` (jaw0, jaw1) | `Art/Reference/22-platform-kit-acts-iii-v.png` brass escapement wheel | cut in two halves that close like a jaw; red stones are the tell glint |
| `launcher` (spr0) | `Art/Pack/04_level_art/act5_03_platform_kit.png` coil spring | squash and stretch. The pack's `prp_05_jack_spring_pad` is hazard red: do not use |
| `rope` (chain0, drumChain) | `Art/Reference/22-platform-kit-acts-iii-v.png` chain (top row) | tile the links |
| `rewindPad` (rp0, rp2, rp4, ...) | `Art/Pack/04_level_art/act5_03_platform_kit.png` small gear slab | cut in 4 pieces that fly together, backward |
| `coralTarget` (moonDial) | `Art/Pack/14_clocks_props_fx_expanded/clk_05_sun_moon_dial_clock.png` moon dial | round dial only, moon tinted coral |
| `midboss` (pend) | `Art/Reference/22-platform-kit-acts-iii-v.png` brass pendulum (bottom row); `Art/Reference/22-platform-kit-acts-iii-v.png` escapement wheel | bob at 3x on a chain drawn link by link, `fx_10` web over it, two slits of cream light as eyes by code; the wheel is the toothed cog. Never the pack's `act5_pendulum_swing_4f`: it has a toy face |
| backdrop | web-playtest `acts/wall_gears.webp`, `wall_belfry.webp`; `Art/Pack/08_pinocchio_levels_part2/p_act5_04_gear_cathedral.png`, `p_act5_05_cobweb_belfry.png` | as it is, 30% darker in the solo part. `clk_03_drummer_automaton` and the owl clocks: do not use |

---

# Level 15 · Midnight Forever (Boss, 120 BPM)

## Beat sheet

| Time | What happens |
|---|---|
| 0:00 | Out through the plate onto Old Tock's face. The storm is over. 14 s, no danger: three numerals, three cogs. The camera pulls back once: the whole house, grey up to the attic. |
| 0:12 | The Usher holds the door. Everybody waits for something to hit him. Nothing does. He bows. |
| 0:15 | Title card: **Count Cobweb in Midnight Forever.** |
| 0:20 | Phase 1, The Waltz, about 57 s |
| 1:20 | Phase 2, The Web, about 57 s. He cuts it; everything falls. |
| 2:20 | Phase 3, The Friends, about 53 s |
| 3:15 | Phase 4, One Second, about 37 s: one full sweep of the hand |
| 3:50 | The key. Then the ending, about 50 s, and the credits. |

Fight time is 4,500 health at V's 22 a second: 3:25, plus 7.5 s of set changes. Ammunition is unlimited; the Pocket pick is on the title card.

## The new idea: no new move, but everyone comes back
- **Taught** in phase 1: corks lie on the face. A cork or an EX in a bow is the best hit in the fight.
- **Tested** in phase 2: the same attacks, now hanging over you, on a floor he can cut.
- **Twisted** in phase 3: each heavy throw now also calls a friend, in the order you freed them. One answer every 6 s at most.

| Call | Friend | What it does | Damage |
|---|---|---|---|
| 1st | Ol' Crackle | two slices pop up as stands for 6 s | 40 |
| 2nd | Snip and Snap | cut his thread: he drops, coral spot open 2 s, web shots gone | 40 |
| 3rd | the Mangle | wrings the face clean: no webs, no grey for 8 s | 40 |
| 4th | Maestro Vox | one chord stuns him for 2 s | 40 |

Two corks at the start and a new one every 12 s are enough for all four without spending a single pip.

**Signature object moment:** the minute hand. Nine o'clock to twelve in 37 s, one notch a tick, from a bridge to a ladder under your feet.

## The arena, phase by phase (x 18 to 28.4)

| Phase | You stand on | Camera | If you fall |
|---|---|---|---|
| 1 | the bezel floor, numerals VIII and IV (268 pt), the hub (537 pt) | fixed | no pit |
| 2 | six strands 260 to 270 pt apart, then the hub disc (8.5 KL) | follows the pair up and down (the old two fixed screens cut off its head on strand 2, and left it off screen after a fall) | back to the face, no bell |
| 3 | the fallen web across the floor, VIII and IV, Crackle's toast | fixed | no pit |
| 4 | the hand (3 one-way rungs), IX, III, the pivot; 278 to 315 pt apart | fixed | the grey below costs a bell and returns you to the pivot |

**What you are trying to do.** Waltz: shoot him, cut a bow short with a cork. Web: climb; he hangs over the disc, so from the face you can only hit him when he comes down. Friends: land heavy throws. One Second: ride the hand up to him. IX and III tip after 5 s, warned 0.8 s, and are back after 3; the pivot never does, so the hand is where the time is.

**Bows and camping** work as in the duel: bow before every big attack, cancel at most once in 12 s, 3 s on one stand makes you the next target. **Retry** starts on the face: no walk, no door, a one-beat taunt.

Each phase was also checked as a room of its own: floor to hub, face to disc, floor to toast, IX to the tip at twelve.

## Final boss: Count Cobweb (4,500 health)
**Weak:** Lucifer Match. It burns floor webs and web shots, and 20 hits in 3 s light the hem of his cape: one stagger a phase. **Resists:** Thread Seeker, 0.8x. His webs: at most 3 on the floor, 8 s each, a bell to touch, 185 pt of clean floor between them, never on the corks.

**The Waltz** (28% = 1260 health).

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `capeSweep` | 3 | 0.6 | 1.85 | 1.2 | 1 | no | cape drawn wide, one foot taps the beat | jump the hem, or stand on a numeral |
| `waltzSpin` | 2 | 1.0 | 2.3 | 1.3 | 2 | no | full bow for 0.5 s, then he counts one, two with a finger | stay low while he spins over you on one and two, jump the ring on three |
| `webSpit` | 2 | 0.6 | 0.6 | 1.0 | 3 | yes | cheeks puff, three pencil arcs to where they land | stand between the 3 shots |
| `bowGrand` | 1 | 1.0 | 1.9 | 1.5 | 2 | no | full bow for 0.5 s, then both fists full of cape | jump twice: the cape passes, then passes again one second later |

**The Web** (28% = 1260 health). Set change 2.5 s: he hauls his web down over the face; the pair climbs it, falling off only lands on the face below. Rule-break: at the phase line he cuts the hub and the whole web falls past one screen in 1.2 s, pair and all, onto the face.

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `dropFang` | 3 | 0.7 | 0.45 | 1.3 | 1 | yes | a thread creaks above you, the shadow is fixed from here | leave the shadow; he lands and is stuck for a beat |
| `snip` | 2 | 1.0 | 0.3 | 1.0 | 1 | no | full bow for 0.5 s, then two legs lift with a scissor clack, one strand shivers | jump off the strand that shivers |
| `webSpit` | 2 | 0.6 | 0.6 | 1.0 | 3 | yes | cheeks puff, three pencil arcs to where they land | stand between the 3 shots |
| `bowGrand` | 1 | 1.0 | 0.9 | 1.5 | 1 | no | upside-down bow on his thread, then the key is held out flat | duck the swing |

**The Friends** (26% = 1170 health). Set change 2.5 s: the web lies torn across the face, four charms glow on the rig, corks roll out.

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `hushBreath` | 2 | 1.0 | 2.4 | 1.3 | 1 | no | full bow for 0.5 s, then a long breath in, the face greys from one side | jump the front, or stand on the fallen web or a numeral |
| `capeSweep` | 3 | 0.6 | 1.76 | 1.2 | 1 | no | cape drawn wide, one foot taps the beat | jump the hem, or stand on a numeral |
| `waltzSpin` | 2 | 1.0 | 2.3 | 1.2 | 2 | no | full bow for 0.5 s, then he counts one, two with a finger | stay low while he spins over you on one and two, jump the ring on three |
| `bowGrand` | 1 | 1.0 | 1.9 | 1.5 | 2 | no | full bow for 0.5 s, then both fists full of cape | jump twice: the cape passes, then passes again one second later |

**One Second** (18% = 810 health). Set change 2.5 s: the face below sinks in grey; the hand starts at nine and moves one notch a tick, 37 s to twelve, then he drags it back to nine in 3 s, warned 1 s, and the pair rides it down.

| Attack | Weight | Tell s | Active s | Recover s | Most at once | Dash through | What you see | Answer |
|---|---|---|---|---|---|---|---|---|
| `keySwipe` | 3 | 0.6 | 0.45 | 1.1 | 1 | yes | he drops to your height, key drawn back behind his hat, star glint | jump it, or dash through |
| `handJolt` | 2 | 1.0 | 0.3 | 1.2 | 1 | no | full bow for 0.5 s, then he lifts both front feet, the brass hums | be in the air when he stamps the hand |
| `threadWhip` | 2 | 0.65 | 1.1 | 1.0 | 2 | yes | a thread coils twice over his head | duck both lashes |

**The last hit** must be heavy. At the end his health waits at 1 and the coral ribbon opens; the cork on III comes back every 6 s, also while III is tipped, so nobody can get stuck without pips. If the hand reaches twelve first he drags it back to nine and the phase goes on.

**Three taunts on the retry card, all bows:** mocking, hurried, sincere.

## The ending (about 50 s, skippable after the first time)

| s | Picture |
|---|---|
| 0 | The key flies loose. 0.25x for 0.6 s. |
| 2 | Button catches it. He looks at it for a while, hands it to Bobbin, and steps back. |
| 3 | **Playable:** hold Throw and Bobbin turns the key, three turns, each with one friend pulling along. No fail. |
| 8 | The hand passes twelve. |
| 11 | **Freed!** He lifts his hat, and this time he means it. |
| 14 | Six o'clock in one sweep. Colour comes back room by room, Mother first; every freed object yawns and closes its eyes. |
| 36 | He waits in the sunbeam for the broom. The brothers lead him behind the pendulum. Bobbin leaves his thimble there as a roof. |
| 42 | The kittens wake full size beside the teapot. Mrs. Brewster winks. Credits with the blooper reel, then the tea-party sting. |

## Difficulty

| | Story | Regular | Expert |
|---|---|---|---|
| Health | 3,375 | 4,500 | 5,625 |
| Restart | at the phase | at the fight | at the fight |
| Tells | as listed | as listed | 0.4 s |
| Floor webs | 2 | 3 | 3 |
| IX and III hold | 7 s | 5 s | 5 s |
| Friends' stun and drop | 3 s | 2 s | 2 s |
| Minute hand | 48 s | 37 s | 37 s |
| True ending | yes | yes | yes |

## Ribbons (awarded, so none is placed in the file)
1. No bells lost. 2. Expert. 3. All four friends in one phase.

## Music and sound (existing files)
- **Walk:** `ambience-attic-clock-loop.caf` alone, `old-tock-chime.caf` once as the camera pulls back.
- **Fight:** `J3-boss-title-card-sting`, `M6-act-v-count-cobwebs-tango` for phases 1 and 2; the web falls: cut to silence for 1.2 s.
- **Phase 3:** M6 ducked 9 dB while each friend brings 2 bars of his own tune: `M9-boss-ol-crackle`, `M10-boss-snip-and-snap`, `M11-boss-the-mangle`, `M12-boss-maestro-vox`. It is a stand-in for the four-theme braid.
- **Phase 4:** `M1-main-theme-larkspur-swing` at 1.15x with pitch kept, tick on every beat.
- **Cues:** tells `boss-telegraph.caf`; strand snip `scissor-crunch.caf`; grey wave `hush-wave-loop.caf`; web torn `boss-web-tear.caf`; hits `boss-web-tear.caf`; toast `toaster-lever.caf`; Mangle `steam-blast.caf`.
- **Ending:** `unlock-door.caf` for each turn, `M8-dawn-ending-reprise`, `colour-returns.caf`, `J5-unlock-fanfare` on the last card.
- **To order:** the four-theme braid at 120 with a climb to 160, a minute-hand hum, his inhale.

## Strings (English)

| Key | Text |
|---|---|
| `level.15` | Midnight Forever *(exists)* |
| `card.cobweb` | Count Cobweb in Midnight Forever *(exists)* |
| `tutorial.friends` | Land a heavy throw to call a friend. |
| `tutorial.turn_key` | Hold Throw to turn the key. |
| `phase.15.waltz` | The Waltz |
| `phase.15.web` | The Web |
| `phase.15.friends` | The Friends |
| `phase.15.second` | One Second |
| `story.15.usher` | Nothing hits him. He checks twice. |
| `story.15.web` | Snip. |
| `story.15.friends` | He is outnumbered. |
| `story.15.second` | One second left. |
| `story.15.key` | Button steps back. |
| `story.15.hat` | The Count lifts his hat. |
| `story.15.dawn` | Six o'clock. Mother first. |
| `story.15.roof` | A roof no broom can find. |
| `story.15.end` | The End. A Button & Bobbin Cartoon. |
| `caption.sfx.cape` | [cape sweeps] |
| `caption.sfx.snip` | [thread is cut] |
| `caption.sfx.inhale` | [long breath in] |
| `caption.sfx.hand` | [minute hand hums] |
| `caption.sfx.key` | [key turns] |

## Pictures

| In the file | Existing picture | What the code does to it |
|---|---|---|
| `floor`, `wall` (bezel, back) | `Art/Reference/22-platform-kit-acts-iii-v.png` curved clock numerals; `Art/Pack/04_level_art/act5_03_platform_kit.png` large gear slab | middle of the slab tiled as the brass rim |
| `ledge` (numVII, numVIII, numVI, ...) | `Art/Reference/22-platform-kit-acts-iii-v.png` numeral III plate | plate as it is; the other numerals are set in the same place by code (I and V strokes cut from the plates) |
| `cog` (c0, c1, c2) | Shared `cog.png` | as it is |
| `cameo` (usherHolds) | Shared `moth_flap_1.webp` | the waistcoat cut of Level 13; he holds still |
| `boss` (count) | `Art/Pack/transparent_sprites/12_bosses_part2__boss_cobweb_01` to `_10`, web-playtest `acts/cobweb_1, _2, _rage, _web, _freed.webp`, `Art/Reference/03-count-cobweb.png` | cape sweep 03 (his back, then he is gone); spin 02 frame 3 turned by flipping; web 04; grey breath 06; on the thread 07; upside-down bow = 01 turned over; hand stamp `cobweb_rage`; key swipe 05; hurt 09; end 10, hat lift 01 frame 2. `_08_spiderling_summon` is not in the fight |
| `bossWall`, `trigger` (windingDoor, windingHole) | `Art/Pack/04_level_art/act5_03_platform_kit.png` key and gear slab | slab upright as the winding door, keyhole drawn by code; the key has no face |
| `spawner` (corkA, corkB, corkC) | `Art/Reference/20-throwables-pickups-prop-sheet.png` cork and cork tin | same cork |
| `ledge` (hub, pivot) | `Art/Pack/04_level_art/act5_03_platform_kit.png` gear slab | as it is |
| `ledge`, `webDisc`, `webPatch`, `webStrand` (webPatch0, webPatch1, webPatch2, ...) | web-playtest `acts/cobweb_web.webp` web; `Art/Reference/22-platform-kit-acts-iii-v.png` corner web | strand = one rim thread stretched; disc = the whole web squashed flat; cut = two halves swing; burning = edge tint and `wpn_05` flame |
| `crumble` (toast0, toast1) | `Art/Pack/15_canon_bosses_bonus/canon_crackle_02_toast_barrage.png` | one slice laid flat, sags 20 pt under the pair |
| `friend` (crackle, snipsnap, mangle, ...) | `Art/Pack/15_canon_bosses_bonus/canon_crackle_01_idle_bounce.png`, `canon_snipsnap_02_dash_chomp.png`, `canon_mangle_02_wringer_slam.png`; web-playtest `acts/vox_2.webp` | full colour, no web, lit from behind: a dark arrival over the rim, one blow, gone. The scowls stay; they are on your side now |
| `sweep` (hushBreath) | `Art/Pack/transparent_sprites/05_fx_pickups__fx_10_hush_grey_tendrils_transparent.png` smoke | frames 3 and 4 tiled as a low front |
| `minuteHand` (hand0, hand1, hand2) | `Art/Reference/22-platform-kit-acts-iii-v.png` brass clock hand | stretched to length, three gear slabs as rungs, tip glint |
| backdrop | `Art/Pack/04_level_art/act5_01_backdrop.png` round clock window | the ring with its numerals cut out at 2.5x, the storybook castle masked and filled with a code sky (stars, one roof line). Dawn = the same with a warm gradient, colours from `p_act5_10_dawn_clocktower.png`. Mother: `12_bosses_part2__npc_05_sleeping_mother_cat` frame 1, grey by saturation |

---

# What the code needs for this act
New kinds, registered in `check/kinds.py`: `flashPad`, `billow`, `horse`, `puddle`, `sheetBun` (13); `tickGear`, `chimeHammer`, `relic`, `beetle`, `teeth`, `rewindPad`, `coralTarget` (14); `webStrand`, `webDisc`, `webPatch`, `minuteHand`, `friend` (15). The chime is the shared `lift` with `n.chime: 1`.

Fields beyond shared.md: `lightning`, `tick`, `difficulty`, `timeline`, `friends`, `ending`, `pocketPick`, `musicWanted`, `camera.screens`, and on Level 15 entities **`inPhase`** (the stand exists only in those boss phases; no `inPhase` means always).

Boss fields used by all three fights: `bow` (flag on an attack, rule on the boss), `camp`, `goal` per phase, `stations`, `retry`, and per attack a hit shape (`shape`, `speedPtS`, `widthPt`, `heightPt`, `reachPt`, `gapS`, ...) so that the numbers the player dodges are in the file and can be tested: `_work/act5/fightcheck.py`.

# Choices where the design is silent
1. Flash boards are always solid; only the drawing flickers. A hidden floor would be unfair on a phone in daylight.
2. Rod arcs light the room for 0.6 s.
3. Wind stays at 180, under the 210 cap, and never decides a main-path jump.
4. Sheet Bunny: a Dust Bunny under a cloth, the act's armoured enemy. New to the roster, drawn from parts we have.
5. Gear Beetle comes from `design.md`; V does not name it but does not drop it. 40 health.
6. `boss.freed` in Level 13 describes the capture, since the checker needs the block; no Freed! card plays.
7. V's "flooded trunks" are a pit for the pair (back to light 4), not swimming.
8. Solo Button keeps the plain jump, dash, Rise, wall kick, Scramble and rope.
9. The pedestals hold four fixed guns (Mill, Crossbow, Match, Cork), whatever is in the Pocket.
10. The reunion sits at 24 KL, between landings 1 and 2, as its own room.
11. Time backward keeps left and right as they are. Mirroring the controls was dropped as sickening.
12. Friend answers do 40 damage and come in the order they were freed, so the third ribbon is skill, not luck.
13. The grey wave in phase 3 comes from `design.md`; V asks for one new threat per phase and names none there.
14. In phase 2 falling costs nothing; the height is the punishment, because he is out of reach from below. Strands 1 to 4 are a single chain, so he only cuts the one you stand on and it is back after 3 s: jumping up is always the better answer.
15. The minute hand loops instead of ending the fight when it reaches twelve.
16. The pack's spiderlings, cuckoo diver, pocket-watch bomber and wraith are not used: the design has no such enemies. The workshop clock wall, the drummer and the owl clocks are too close to a well-known film and are left out.
17. Torches in lock-room 1 add to the lightning; V says "lit only by lightning". Take `n.torch` off the Ushers to go back.
18. After the duel Button runs 11 KL alone to the hatch before the cut to Mother, so the loss is felt in the hands once.
19. Level 15's `leaves` is the winding door, because the checker needs a gate; the key itself falls in the ending.
20. Shadow attacks (the Pendulum's drop, the Count's fang) have shadows of 140 and 150 pt and a 0.7 s tell; the shadow stops following when the tell starts. At 0.6 s the margin was 12 pt.
21. Bow: V says he bows before every big attack. "Big" is every attack the dash cannot beat, plus the spin. The plain cape sweep has no bow so the bow keeps its meaning. On Expert the tell is 0.4 s and the bow is only the hat coming off.
22. The cape sweep hides him and he steps out on the other side (V: "cape sweeps hide him").
23. IX and III tip after 5 s in phase 4. Without it the cork numeral was a safe seat and the minute hand scenery.
24. No new drawings (owner, 2 January 2027): the rapier is a clock hand of our kit laid over the key he already holds; coat-hangers became hung umbrellas; the umbrella bowl is a closed umbrella lying flat; wardrobe, fan, mousetrap, weathervane, portrait and broom are built from kit parts.

# Nice to have later (not needed to build)
Only if drawing time comes back, in this order: 1. the Pendulum with its own face under the web; 2. four friends freed and in colour; 3. the cape sweep and the waltz spin, 4 drawings each; 4. the wardrobe; 5. Bobbin in the cape and the throw-off; 6. a dawn view from the clock face.

# Checked by arithmetic
`_work/act5/fightcheck.py` takes the jump recorded from the real code and asks of every attack: is there time to do what the answer says? It fails under 0.10 s of slack. All 29 attacks pass; the tightest are the fang (0.12 s), the Pendulum's drop (0.13 s), his swing and the grey breath (0.15 s), and the drifting trunk (0.12 s). Found and fixed this way: the flourish (the third cut caught anybody who had jumped the second; slack was 0), the grey breath and cape that stopped half way across, the second cape pass that arrived before you had landed, the trunk on the horse ride that no jump could clear.

# Not proven
Neither checker plays the game. Still open until a recorded no-assist route exists: the flash rhythm, the jump into the chime's ring (arithmetic only), the billowing hills, the weathervane jump in the wind (arithmetic only), the 18 s horse ride, the Mousetrap landing, tick gears, rewind pads, the jaws, the cut strands, the turning minute hand, whether two attacks in a row can overlap, how the composed pictures look at play size, and that each of the three fights can be won. Light times are estimates, not measurements. Solo, Rise, Scramble and launch reach come from the reference code in `sim/`, not from the app.
