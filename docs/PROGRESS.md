# Progress
(One line per finished milestone: date, milestone, what works, what is left.)

## 2026-12-14 · M0 done, M1 pushed, CI not yet verified
- M0: docs/ARCHITECTURE.md and docs/MILESTONES.md committed (01cc6e1).
- M1: XcodeGen project.yml, SwiftUI shell, SpriteKit title scene showing app.name, StoreKit config, and macos-15 build workflow pushed (79d6fae).
- Not verified: the session cannot read GitHub Actions results for this repo, so the build status is unknown.
- Next: confirm the M1 build is green, then start M4.

## 2026-12-14 · M2 done (assets pulled, not in Xcode target)
- M2: 98 files from ElevenLabs flow IZjCCzbMSckM72Mazm5i in Art/Reference (27 PNG), Audio/Music (20 m4a), Audio/SFX (51 caf). Inventory in assets/INVENTORY.md (eb347fa).
- Left: fix boss and jingle IDs in assets/MANIFEST.md (they are session IDs); SFX S42 name vs its kettle-whistle prompt; afconvert was replaced by ffmpeg (same output formats).
- Next: M1 CI still unverified. M4 after that.

## 2026-12-14 · Browser playtest: multi-level shell (off the milestone path)
- web-playtest has a main menu, level select (15 levels, Acts I to V), results card, how-to-play card, a local save (`bb.save.v1`), and `?level`, `?unlock=all`, `?reset=1`. Only Level 1 is built. Tests 1 to 32 pass.
- Porting notes for Swift are in docs/BROWSER-TO-SWIFT.md. Left: the non-English strings for the new keys are first drafts; no menu music; gamepad cannot drive the menus.

## 2026-12-15 · Design change: manual movement (docs and tuning only)
- The game is no longer an auto-runner: walk and run, stop, turn; Hush is a slow wall except in marked chases; touch is a floating stick plus three inked buttons. CLAUDE.md, docs/design.md, docs/variable-audit.md, docs/ARCHITECTURE.md, docs/BROWSER-TO-SWIFT.md section 12 and the `manual` blocks in tuning/tuning.json record it.
- Left: the browser engine is still auto-run and reads none of the new keys; the Movement, Controls and Level 1 retune tasks come next. The new numbers are unplayed proposals.

## 2026-12-15 · Movement: manual movement in the browser engine
- web-playtest now steers: walk 2.5 and run 5.0 KL/s from the stick, stop, turn, facing, camera lead, Hush as a slow wall; `oneThumb` removed. Tests 1 to 57 pass (2, 10, 12, 14, 15, 43, 46 rewritten, 50 to 57 new, both routes re-recorded). Swift notes: docs/BROWSER-TO-SWIFT.md section 12.
- Left: Level 1 not retuned (10 sections, listed in web-playtest/SPEC.md "Movement task gaps"); touch is still the old slide (Controls task); `airJumpFlutters`, `moth.followKLs`, pounce cone, hit-stop and dazed locks not built; help strings and the CLAUDE.md genre line are stale. All new numbers are unplayed.

## 2026-12-18 · Browser playtest V2: design v3 combat and Level 1 Shelf Life
- Bells, flick, Pepper Mill (coral pounce), Purr pips and EX, Headbutt Dash, sugar cube and Old Sack are live in web-playtest; tests 1 to 64 pass (53 run). Caption keys for the six new sounds are in all 7 languages (non-English are drafts, state needs_review).
- Playtest additions marked in tuning.json and SPEC: the thrown cube arcs under gravity; the Old Sack flour dune is a simple sink timer. Route re-recorded.
- Left: Close Shave pips, Bobbin Breakaway, Tail-Spin, the real wading dune, other guns; enemy hit points are guesses; V3 next.

## 2026-12-18 · Browser playtest V3a: Level 2 Sink or Swim and the Ladle
- Level 2 (Climb, Toothpick Crossbow, rising suds, the Ladle with its 50 percent jet, Freed bridge) plays and is completable by tests/route2.json; tests 1 to 71 pass (60 run). Engine adds Climb hooks, `oneWay` pads, `hush.off`, `clearMinY`, test-mode `BB.giveGun`/`BB.poke`.
- Left (SPEC "Level 2 gaps"): Tail-Spin and Breakaway not built (Flutter and a high pad stand in), wine-glass ribbon left out, Inside the Glass is a scale warp, level is 3 min and about 20 enemies, HP and timings are playtest guesses.

## 2026-12-19 · Browser playtest V3b: Level 3 Toast of the Town and Ol' Crackle
- Level 3 (Pocket pick, three-phase Ol' Crackle: jam the slots, Hot Pursuit, The Lever, Freed floor and cards) plays and is completable by tests/route3.json; tests 1 to 83 pass (72 run). Adds test hook `BB.givePips`.
- Left (SPEC "Level 3 gaps"): Expert ribbon unreachable, the route takes 3.5 min not 1:49, all knots fall to one dash, boss music and the tail stripe are stand-ins, phase HP and timings are guesses.

## 2026-12-19 · Browser playtest V3c: Level 1 teapot finale and the rolling lid
- Section 3 is the teacup alone; the teapot is its own section (new night-light at 338.6): spout bridge, a rolling lid overhead (only a duck passes), three saucers beside the middle pour, r2 on the saucers. Tests 1 to 86 pass (75 run); route1 re-recorded.
- Numbers (lid, saucers, pour timing) are in tuning.json `level1`, marked PLAYTEST.
- Left (SPEC "Level 1 finale gaps"): ducking does not halve the box (the lid reads the duck flag), no sugar-cube raft, swinging cups or scale moment, ribbon spots and pacing wait for the retune step.

## 2026-12-19 · Browser playtest V3c retune: Level 1 ribbons, cookie tin, Old Sack turn test
- Ribbons follow design-v3: r1 atop the teacup rim, r2 in the new cookie tin (two coral pounces, `level1.tin.pounces`), r3 (spice rack, needs Bobbin's gap after Level 2) hidden and gated so the count stays 3. Old Sack turn (dune at half HP, bell after 1.2 s, gone when he is down) now has test 90.
- Route 4:17 (30,838 steps, 52 cogs, 2 of 3 ribbons, 2 hits, 0 restarts) is inside 3:24 to 4:36, nothing trimmed; tests 1 to 90 pass (79 run).
- Left (SPEC "Level 1 finale gaps"): no swinging cups, raft or scale moment, no spice-rack ribbon, ducking does not halve the box, pour2 is a playtest question.

## 2026-12-19 · Browser playtest V3d: layout defect pass
- Fixed from the v3c screenshots, UI and render only: the Crossbow title label fits its box; the Cogs panel is compact on short views (ends y 66); the Crackle bar rides below it and the phase 3 knots draw over it; the touch discs pull in on short landscape views.
- Tests 91 to 96 added, 1 to 96 pass (85 run); routes unchanged. r1 bow visible at 844x390 (start frame x 625 to 679, y 104 to 158; teacup shot is a later frame); v3c shot not reproduced; saucer hard edges are the stand-in art (SPEC).
- Left: the Level 3 knot tops are above the view at 1280x600 (camera); reset old local saves (stale ribbon ids).


## 2026-12-20 · Browser playtest: Act I whole-act check
- Tests 97 and 98 (1 to 98 pass, 87 run): Level 1, Next, Level 2, Next, Level 3 and its cards, Continue to the menu, in one run; clear steps then 30837, 21814, 25364 (now 30833, 21814, 27009) equal each level alone, save rows equal, Level 4 soon, `?level=4&unlock=all` shows the title. Routes unchanged.
- Wording only: the Crackle tuning note now names the phase split as an open owner decision. SPEC "Act I whole-act check" holds the design-against-build table.
- Owner decisions open: Crackle split 35/35/30 (switches 1,560 and 720) against the build's 1,600 and 800; ribbons 3, 2, 2 against 3 per level; the spice-rack ribbon gate; Level 2 length 182 s against about 4.5 minutes.

## 2026-12-20 · Browser playtest: owner decisions, Act I
- Crackle phases now the design's 35/35/30 (switches 1,560 and 720); route3 re-recorded, clears at step 27009 (225 s); test 76 checks the new numbers.
- Spice-rack ribbon r3 opens once Level 2 is cleared in the save (test 99); PROMPTS.md Crackle health fixed to 2,400.
- 7 of 9 Act I ribbons accepted for now (owner); the wine-glass and Expert ribbons stay gated to later levels. Tests 1 to 99 pass (88 run).
- Open: touch label size on short views (10 px, Headbutt does not fit at 12 px).

## 2026-12-20 · Level 1: ducking halves the hit box, duck again sets a cube down
- Ducking is geometry: `body.duckHeightFrac` 0.5 gives a 0.675 KL hit box while ducked (`player.hitHeight`); the lid hits unconditionally and a ducked head clears its band. A fresh Down press after release sets a carried cube down 0.9 KL ahead (0.25 s minimum carry is a playtest guess). A ducked pair now passes the Moth Usher's lowest dive (0.025 KL margin), not retuned. Tests 100 to 103; 92 of 92 pass, routes 1 to 3 unchanged.
- Left for the owner: the Spec v3 70 percent width / 85 percent height collision resize is not built (it moves every hazard, the camera and tests that read `player.height`).

## 2026-12-21 · Level 1: cold tea pit, sugar-cube raft, sugar verb
- Pit under the teacup (floor ends 332.4, solid pale-aqua tea bed at -1.2, climbs out left only), sugar-cube raft that dissolves 6 s after the first stand and forms again 3 s later; sugar runs at 0.6x with a 40 pt draw-only sink (`E.slow`, raft only). Night-light idx 4 now on the first spout.
- route1 re-recorded (30,834 steps, 52 cogs, r1 and r2, pit crossing 2.8 s); routes 2 and 3 untouched. Tests 1 to 108 pass (97 run); new 104 to 108, 84, 87 updated.
- Left: porcelain friction on the cup rim, swinging cups, the scale moment; no raft sound or caption yet.

## 2026-12-21 · Level 1: swinging cups, r1 on the highest, eased cup tip
- Three one-way `swingCup`s over the tea pit swing on the beat (pure function of sim time, carried by `e.dx`); r1 rides 0.9 KL over the highest (top 3.0). `cup.swingBeats` is 4 (2 beats peaks at 4.7 KL/s, faster than the run). The teacup dip eases in over 0.3 s and wobbles back (draw only); `cup-ring` on landing.
- route1 re-recorded (bot reads cup phase via `BB.ent` and tuning): 30,836 steps, 52 cogs, r1 and r2; routes 2 and 3 unchanged. Tests 1 to 114 pass (103 run); new 109 to 114, 84, 87, 96, 108 updated. Swift build not run (no Xcode here).
- Left: scale moment, porcelain rim friction, handle grab, chain and cup sounds; cup numbers are PLAYTEST guesses.

## 2026-12-21 · Level 1: scale moment (the whole dresser)
- A `scale` card (2 s, no press, sim frozen) fires once per run at night-light idx 5 (x 430; the design names no light, owner decision): `view.zoom` eases 1 to 0.45 and back about the floor line, HUD unscaled, faint dresser-edge silhouettes while zoom < 0.9; Reduce shake makes it a cut. `scaleMoment` in tuning.json.
- route1 re-recorded (31,076 steps, the card eats 240); routes 2 and 3 untouched. Tests 1 to 116 pass (105 run); new 115 and 116, 54 and 84 unchanged. Swift build not run (no Xcode here).
- Left: porcelain rim friction, handle grab, chain and cup sounds; zoom 0.45 and ease 0.5 s are PLAYTEST guesses.

## 2026-12-21 · Level 1: two lock-rooms and the enemy mix
- `lockRoom` (x 166 to 200 and 440 to 484, three waves, third mixed, inked walls, camera held between the ends via `camLockX1`, Mill topped up on entry) and the 300 hp `dbunBig` heavy (1.7x, Pepper Mill 2x); four field moths; level length 560 to 540 KL to pay for the rooms.
- `route1.json` re-recorded (32,561 steps, clears 4:29, 48 kills: 62 fodder, 31 specialists, 6 heavies percent, longest gap 11.6 s, 52 cogs); routes 2 and 3 untouched. New tests 117 to 124; 61, 84, 89, 99 updated. Swift build not run (no Xcode here).
- Left: rooms run 15.2 s and 21.0 s on the bot clock, short of the design's 20 to 30 s (the 4:30 budget); room and heavy numbers are PLAYTEST guesses.

## 2026-12-21 · Level 1: Old Sack finished
- Arena camera (wake at x 517.85 closes the frame: walls at 517 and 529, camera held, all of him in view at both sizes), far-layer slump from x 240, Mill scaled to a boss dps of 20 (25 weak) with a once-per-fight stagger, refill sleeper at the idx-6 light, soft dune (0.6x, 40 pt) at x 519 to 525, Freed! card then a 1.0 s sneeze into the clear card; r3 moved inside the arena.
- route1 re-recorded (32,706 steps, clears 267.2 s, 48 cogs, fight 36.4 s); routes 2 and 3 untouched. Tests 1 to 131 pass (120 run); new 125 to 131, 90, 99, 122 updated. Swift build not run (no Xcode here).
- Left: the flick alone ends him in about 27 s (under the 34 s floor) and the Mill's 25 dps is below the flick's 28; the wake at 517.85 (not 512) is a deviation; non-English `char.sack` needs review.

## 2026-12-21 · Level 1: Introduce and Develop render pass
- Draw only: shaker wake gag (taupe, web tear, hop, Mill toss, 1.5 s), coral stitch on the shaker, bowls and tin, seesaw tilt 0.1 s late with 2 wobbles, cutlery drawer dressing to x 46 (window fades in by 60), 100 ms pickup flash and glow; warm tones replace two greys.
- Routes 1 to 3 unchanged; new tests 132 to 137. Swift build not run (no Xcode here).
- Left (owner call): a real gun delay at the pounce; seesaw sound is `pounce-land` (not clearly quieter than `cup-ring`).


## 2026-12-21 · Level 1: enemy art, startle, accessibility, hints, tests
- Bunny and moth sprites (nap with Zs, '!' startle, puff and pepper-sneeze or flick-poof bursts), Reduce flashing on the Old Sack, 3 caption sounds, 2 s keyboard and controller chalk hints (7 languages), moth Home bonus (2x). Tests 138 to 147 new, 136 of 136 pass; route1 unchanged, test 122 now 49 cogs.
- SPEC Level 1 rewritten; open items listed. Owner questions: Level 1 moves flag is true/true (v3 says Level 2 introduces them); `wakeKL` 10 wakes the bunny off screen; touch hints not wired.

## 2026-12-21 · Sprite life: the cats stop looking like two sprites
- Audit: every sliced pose was already wired; the gaps were single-frame poses and no sign of who leads. Draw only, about the feet: landing squash and takeoff stretch, breath, forward lean, a 0.08 s squashed facing flip, per-kitten blinks, Bobbin's coral scarf tail, carry arms, a Swap chip, and Bobbin-leading drawn as `bobbin_leap` in front with `button_glide` behind. `render.anim` in tuning.json (PLAYTEST); Reduce shake and Reduce flashing honoured.
- Routes 1 to 3 unchanged (sim never reads the draw). Tests 148 to 151 new. No art generated; SPEC "Sprite life" lists the art still missing for approval. Swift build not run (no Xcode here).
- Left: Button's tail cannot sway (baked into the sprite); idle, walk and skid art; a real Bobbin-leading run.

## 2026-12-21 · L-silhouettes: the scale moment's dresser reads
- Dresser silhouettes (scale moment, zoom under 0.9) now a warm wood fill, top-lit edge, inner shadow and a deep-plum painted edge band; shelf rail softer. Geometry, timing, camera and zoom unchanged; fade by zoom, static (no pulse). Look is `render.dresser` in tuning.json (PLAYTEST).
- Routes 1 to 3 unchanged (draw only). Test 152 new: full fade and band at 1280x600 and 844x390, screenshots `dresser-pause-*`. Full suite 141/141.
- Owner call: the plum outline on a background object sits near "backgrounds are line-free"; it is a painted edge band, not the touchable ink.

## 2026-12-21 · M-seesaw-toss: the Pepper Mill reads as a mill
- Pepper Mill toss is an inked flat-coloured hourglass mill, `dress.millLenKL` 1.0 KL (as long as Bobbin), turning `millSpinTurns` 2 times; drawn only, no asset, route unchanged.
- Seesaw spoon not changed: `spoon.png` is a diagonal spoon on a sugar-cube tray, so it cannot be split into halves. Owner to choose new side-on art or keep the procedural spoon.
- Test 153 new; full suite 142/142. Screenshots in scratchpad only.

## 2026-12-21 · H-touch-hints: touch players get the chalk hints
- Touch gets the `tutorial.touch_*` hint at the flick, cube and pounce zones (`TOUCH_HINT` in game.js), keyboard and controller keep `keys_*`; a pad or key press switches back. New strings `tutorial.touch_cube` and `tutorial.touch_pounce` in 7 languages; `touch_throw` catalog value fixed (was swipe wording).
- Touch hint wraps to two lines within `ui.hintTouchMaxWFrac` 0.62 (PLAYTEST), centred, fades on use (flick shot, cube throw, pounce bounce). Clear of the discs at 844x390 and 1280x600.
- Test 146 flipped and extended; routes 1 to 3 unchanged. Full suite 142/142.

## 2026-12-21 · N-mill-delay: the Pepper Mill lands when the toss lands
- The gun is granted when the 1.5 s gag ends (`E.gunLater`, 180 sim steps, `shakerGagS`), not at the pounce; one `gun` event, plus `gun-wake-land`. Flag `mill` is set then. Paws are empty until it lands.
- A night-light lit mid-toss saves the steps left; a retry before any such light puts the shaker back to sleep with nothing pending. No double or lost grant.
- Routes 1 to 3 unchanged (route1's first Mill shot is at the lock-room entry, after the toss). Tests 134 and 135 rewritten, 154 new; full suite green.

## 2026-12-21 · B-pounce-cone: a pounce counts only in the 30 degree cone
- Angle from straight down, Down press to feet on the surface, at most `pounce.maxAngleDeg` 30 (boundary counts); drops under `coneMinDropKL` 0.3 (PLAYTEST) are not judged. Outside: the bounce happens but no reaction, pip or refill. Event `pounce`, state `pounceDeg/InCone/Tell`.
- Coral tell: `ok` brighter dashes plus chevron, `off` short dashes plus cross (Level 1 kinds only). `BB.placePlayer` added for tests.
- Routes 1 to 3 untouched (worst pounce 15.5 degrees). Test 155 new. Full suite 144/144. Herman to confirm: 30 degrees from vertical (design v3 is silent).

## 2026-12-21 · C-porcelain-friction: the teacup rim and swinging cups are slippery
- `level1.porcelain.gripMult` 0.6 (design v3 Rule 7): `cupT` and `swingCup` call `E.slick` while the pair stands or lands on them; start-up, stopping and turning run at 0.6, top speed and jump untouched, plain again off the rim.
- Test 156 new: rate ratio 0.600, stop run 1.67x, ring/tip/dip intact, swing cup the same. Route1 re-recorded (rim walk and cup hops changed); routes 2 and 3 unchanged.
- Full suite 145/145. If the rim feels too icy, `gripMult` is the knob.

## 2026-12-21 · G-moth-sneeze: a Sneeze Cloud knocks a swooping moth out of its arc
- `onSneezeKnock` on the moth kind: knocked (falls), stunned 1.5 s, rises 0.8 s and flies off; no cloud damage, never hits the pair, shots and cog work as before. Numbers `combat.enemy.moth.knock` (PLAYTEST), switch `combat.pepper.cloud.knocksMoths`.
- A moth not in its swoop in the cloud still takes the 60; a flick EX is unchanged. Event `moth-knocked`. Drawn tipped over with stars while stunned.
- Tests 157 to 159 new; routes 1 to 3 untouched (no Pepper EX in any). Herman to confirm: stun and recovery lengths, knock without damage.

## 2026-12-21 · E-aim: 8-way aim and the aim-lock
- Shots take an absolute angle from the stick or keys (8 sectors, `aim` in tuning; forward-up stays 55 PLAYTEST so routes 1 to 3 replay shot for shot). Down aims only in the air, light push (a full Down is the pounce).
- Aim-lock: key V, pad LT, bit 1024 in input logs; keeps the facing while the stick moves the pair. Touch has no new disc: the plant band is the lock and auto-aims at the nearest enemy in a 35 degree cone; the Auto-aim option now covers shots.
- Tests 160 to 164 new; full suite green. Herman to confirm: 55 or 45 degrees (45 means re-recording routes 1 and 2), V as the key, the lock keeping the facing versus the design's LT plant, Auto-aim default for an Assist preset.

## 2026-12-21 · F-hitstop: the global hit-stop table
- One `freeze()` for kill 66, heavy hit 50, Headbutt hit 50, hurt 100, phase break 125 and pickup 100 ms (`hitstop` in tuning.json); the simulation pauses, the input log and replay do not move, so routes stay valid (route 2 clears at step 21807, was 21814, nothing re-recorded).
- Budget 150 ms between and per second, phase breaks exempt; a Salvo freezes once; a press inside a freeze is kept; the victim tremble and hit flash honour Reduce shake and Reduce flashing (Levels 2 and 3 flashes now do too).
- Tests 165 to 169 new, 35, 39, 135 changed; full suite green. Herman to confirm: the heavy-gun list, drop-not-shorten when over budget, the pounce hold staying player-only.

## 2026-12-21 · D-collision-box: 70 x 85 percent hurt box
- Pair hurt box is 70 percent wide, 85 percent tall from the feet (`body.hitWidthFrac/hitHeightFrac` in tuning.json); duck halves that (0.574 KL). It only decides hits; pickups, floors, walls, camera keep the old geometry. Hazard Outlines draws the box.
- Test 170 new, 100 and 103 changed; full suite green. Route 2 re-recorded (grazes became misses); routes 1 and 3 unchanged.
- Herman to confirm: pair only (enemies unchanged), box cut from the top, and the easier feel (recheck Story and Regular numbers, extra hit stacks).

## 2026-12-21 · I-lockrooms: lock-rooms into 20 to 30 s
- `level1.lockRoom.minWaveGapS` (room 1: 6 s, room 2: 5 s) holds the next wave back after a fast kill; room 1 got two more bunnies (9 members, one heavy). No slowing of the pair.
- Bot clock: room 1 21.4 s (was 14.9), room 2 22.7 s (was 20.9); 50 kills (64/30/6 percent); clear 268.1 s, still under the 270 s budget (2 s spare). Slump fromX 240 to 226.
- Route 1 re-recorded (the rooms change timing); routes 2 and 3 untouched. Tests 118, 119, 121, 123, 124, 129 updated; test 123 now requires 20 to 30 s (`mix.roomS`).
- Herman to confirm: the 2 s of budget left (the Old Sack tweak in item K may need `routeBudgetS` 276), and that bot-clock 20 to 30 s is the right yardstick for a human player.

## 2026-12-21 · J-nightlight: night-light cadence of 45 to 75 s
- Level 1 lights go from seven to five (x 18, 150, 270, 404, 490; `level1.nightLight` in tuning). Bot-clock gaps 47.0, 61.9, 58.6, 48.0 s and 46.6 s from the last light to the clear; none in a room, the tea pit, a hazard or the arena. The scale moment moved to x 404, the refill sleeper stays at x 490 (idx 4).
- The old gaps were 37 to 51 s plus a 7 s pair at the pit on the bot clock (the 60 to 150 s figure fits a slower human clock); a retry in the finale now starts at x 270 or x 404.
- Route 1 re-recorded (the scale card shifts replay steps); routes 2 and 3 untouched. Test 171 new; 84, 108, 115, 116, 128, 152 updated; full suite green.
- Herman to confirm: the human-clock multiplier (PLAYTEST 1.3 to 1.8), and sleepers on the other lights (only x 490 has one).

## 2026-12-21 · K-oldsack-time: Old Sack flick-only kill past 34 s
- `combat.sack.flickMult` 0.7143 (20 / 28) on his entity only; hp 750 kept. Bot clock: flick only 27 to 31 s before, 37.2 s now (planted); Mill then flick 31.9 s (14 percent faster). Test 172 new; 62 relaxed (pip after 16 s).
- Route 1 re-recorded: the bot fires four EX volleys once the Mill is dry (`sackExMax` 4); fight 34.8 s, clear 266.5 s (270 budget, 3.5 s spare). Routes 2 and 3 untouched.
- Herman to confirm: the fight sits 0.8 s above the 34 s floor on the route (four of five pips spent); Ladle and Ol' Crackle have the same flick-versus-weak-gun inversion and are not changed.

## 2026-12-21 · A-opening: skippable opening, title-card iris, Pocket pick
- Six-beat opening (about 40 s, code-drawn placeholder art, 6 captions) before Level 1; any input after 1 s skips; seen is saved in the v1 save; Reduce flashing swaps the iris for a fade. Test mode and routes bypass it, no route re-recorded.
- 8 new strings in 7 languages (en translated, six others needs_review); title card reads `titleKeys` (Level 3 untouched). Tests 173 to 178; save-key test 22 updated for `seen`.
- Herman to confirm: beat split 7/6/9/6/5/7 and cutDip 0.12 (PLAYTEST), painted art, the six translations.

## 2026-12-21 · Fix: touch pounce hint
- `tutorial.touch_pounce` said jump alone pounces; on touch the pounce needs the floating stick pushed down (no Down button). Reworded in 7 languages ("Jump, then push the stick down over the coral crust to pounce."), context corrected, catalog and strings.js rebuilt.
- Test 146 now checks each language names the stick. No route touched; suite 167/167.

## 2026-12-21 · Fix: Bobbin leading no longer draws as sticks
- Bobbin leading now uses the pair sprite family (run frames, landing squash) like Button; the flat `bobbin_leap` plus `button_glide` composition is gone. Leader cue: a warm halo behind Bobbin (still under Reduce flashing) plus the swap chip. Solo sprites stay for flutter, wall-kick and dazed.
- Render only; tuning `leadHalo*` (PLAYTEST) replaces `bobbinLead*` offsets. Tests 150 updated. No route touched.

## Idle pose (render only)
- Standing pair now shows `rider_land` (the settled sitting pose, dust clipped) after a 0.1 s ease from the stopped run frame, plus a settle dip.
- Added Bobbin ear flick and a slow scarf tail flick (tuning anim.*), existing breath and blinks kept. Test 179, screenshots idle-*.
- No sim change; routes replay unchanged. Real idle art is listed in SPEC "Art still missing".

## 2026-12-21 · Touch auto-pounce
- On touch, a held jump over a coral surface that still answers now counts as Down on the way down (once per airtime, `pounce.touchAuto`, PLAYTEST, drop at least 0.8 KL). Options toggle `touchPounce` ("Pounce on Jump (Touch)"), on by default; keyboard and controller still push Down.
- Kinds with a spent state (bowl, tin, shaker, jar, egg cup, crackboard) say so through `coral(e)`. `BB.setInputSource` added for tests; `tutorial.touch_pounce` reworded in 7 languages (needs native review).
- Test 180, test 146 updated; no route touched (they use keyboard-style input).

## 2026-12-21 · Seesaw contrast
- Seesaw halves now brass (`#b88a3c`, ink 0.09) with a light top stripe and a coral pivot cap; fulcrum cubes warm sugar tan on a contact shadow. Draw code only; hit boxes, TIP_KL and tweening untouched.
- Brass chosen over silver so test 137 (no grey literal in level1.js) stays green. Screenshots at 1280x600 and 844x390 show the bar clear of the discs.
- Full suite run; no route touched. Seesaw art decision (procedural spoon vs side-on sprite) still open.

## 2026-12-21 · Gun in paws
- The held gun is now an inked pepper mill (barrel, cap, crank dot; a stubby crossbow for that gun) in Bobbin's paws, facing the pair and tilting with the aim. The floating brown rectangle and thin ammo bar are gone.
- Ammo shows as up to 8 pips under the mill for 1.5 s after it changes (shot, pickup, refill), then tucks away. Draw only; the pickup glow shares the paw point. No ammo, aim or shot number touched.
- Test 181, screenshots gun-* (shaker, lock room, Old Sack at 1280x600 and 844x390). No route touched.

## 2026-12-21 · Old Sack far silhouette
- The far Old Sack slump now has a darker warm rim (4 px), a warmer fill, a floor shadow and darker eyes and tie, and sits 0.6 KL higher so it clears the disc cluster. Draw only; alpha, fade and tuning unchanged.
- Test 129 and the full suite (170/170) pass; screenshots at 1280x600 and 844x390 checked. No route touched.

## 2026-12-21 · Touch disc declutter
- Touch discs, layout only: an inert Special (move not in the level) drops to 0.2 opacity, the plain discs get a darker ink edge and every label a solid ink-and-halo colour. Tuned sizes and offsets unchanged.
- Overlap guard `resolveDiscOverlap`: nudge toward the corner by at most 12 px, then shrink, never under 44 px. No overlap at 1280x600 or 844x390, so it is a guard only.
- Test 182 with six screenshots (Pepper Mill, tea pit, Old Sack arena at both sizes). No route touched.


## 2026-12-21 · Standing pose and Swap legibility
- Standing already shows the settled rider_land pose (not a mid-stride run frame); verified at both sizes. Button's eyes are closed in it, so only Bobbin blinks.
- A Swap now also tints the scarf in the new leader's colour for 1.4 s (`swapTintS`) and the chip stays 0.75 s. Draw only; no sim state or route touched.
- Test 183 with before/after screenshots at 1280x600 and 844x390. True idle art stays on the art wishlist.


## 2026-12-21 · Enemy bars and bunny readability
- Enemy bar is 0.12 KL in a 0.2 KL ink frame, amber fill with a cream left cap (no longer red only). Draw only; hp and hit boxes unchanged.
- Dust bunnies carry an always-on 2 px ink halo and a faint lint-beige wash, so they read against the curtain. Blob fallback gets the halo too.
- Test 184 with screenshots at 1280x600 and 844x390 (lock room, Pepper Mill). Full suite 173/173. No route re-recorded.

## 2026-12-22 · Old Sack boss readability
- Old Sack is a burlap-brown body (thicker ink) with a darker stitched patch, a lighter face oval, inked darker-cream web strands, a curved rip after the turn and a floor shadow. Draw only; hp, phases, timings and boxes unchanged.
- The hurt flash is a 30 percent warm lighten of the fill, never pure white. Flour puffs and the sneeze are inked tan dust circles with a dark edge.
- Test 185 (pixel sample of body and flash, hit box unchanged) with screenshots at 1280x600 and 844x390. Test 143 now spies the lightened fill. Suite 174/174, no route re-recorded.

## 2026-12-22 · Tan blob behind the cats
- The blob with three bars (tea pit) is `sackFar` (level1.js), confirmed by switching layers off; left for the far-silhouette item.
- The Purr aura also read as a large glow at 3 to 4 pips: now alpha 0.15 until full (`render.purrAura`, PLAYTEST). Meter and full glow unchanged. Test 186; no route re-recorded.

## 2026-12-22 · Touch auto-pounce fixes
- `pounce.touchAuto.minDropKL` 0.8 to 0.3 (PLAYTEST): plain jumps now fire on Level 1 bowls and tin from some start spots (partial fix). Pad jumps after a touch press are controller jumps again.
- With the toggle off, the touch hint shows `tutorial.touch_pounce_stick` (7 languages). Test 187; routes unchanged.

## 2026-12-22 · Baked tiles cropped, teacup and end gate
- No floating counter tiles under sprites; painted 3.4 KL teacup on a saucer and post; end gate is a dresser door. Draw only, no route re-recorded.

## 2026-12-22 · Solid surfaces (L07)
- Ledges are one inked plank over a solid panel and posts; counter seams gone; tea pit is a porcelain basin with tea and steam; contact shadows. Draw only, `render.ledge` and `render.shadow` (PLAYTEST).
- Test 189, screenshots at 1280x600 and 844x390; no route re-recorded. 60 fps under 6x throttle not measured on a device.

## 2026-12-22 · Teapot finale art (L08)
- Painted pot, spouts and saucer stacks, pour spouts and splashes, porcelain lid, hung cups, sugar cubes, flour clouds, matchbox walls. Draw only, `render.teapot` (PLAYTEST).
- Test 190, screenshots at both sizes; 179/179 pass; no route re-recorded. The pot is inked only to x 372 (where it is solid), not to 400.

## 2026-12-22 · Per-section backdrops (L09)
- Window every third tile with painted panels; plate rack, tins and jars, tea caddies and steam, flour sacks; Old Sack opaque on fixed shelves with parallax. Draw only, `level1.backdrop` (PLAYTEST).
- Test 191, screenshots at both sizes; 180/180 pass; no route re-recorded. Frame time unchanged within noise in headless 4x throttle; not measured on a device.

## 2026-12-22 · Cog and ribbon pop
- Gold halo, ink and cream rims, slow bob and glint on the sprite path (still under Reduce shake and flashing). Draw only, `render.pickupPop` (PLAYTEST).
- Test 192, screenshots at both sizes; no route re-recorded.

## 2026-12-22 · Review fixes: tea steam, pickup cost
- Tea steam is tapered pale aqua wisps (not grey discs). Cog and ribbon pop is baked per sprite: 1 drawImage a pickup, was 17. Draw only.
- Test 193; no route re-recorded. Frame time not measured on a device.

## 2026-12-22 · Web Audio layer (L02)
- `web-playtest/audio.js`: preload (counter `BB_SND.load`), gesture unlock, buffer sfx with jitter, buffered jingles, Music and Sound Effects (Off, Low, Full). Falls back to elements.
- `file://` skips fetch (console error). Sim, events and routes unchanged. Test 194.
- Not tried on a real iPhone or on slow 3G: owner's check.

## 2026-12-22 · Loading screen (L01)
- Night-light loading screen gates the title: sprites and sounds, retries, 15 s cap, Retry then go on; reload panel if a script fails; `?level=N` needs a tap. Strings `load.failed`, `load.retry` (7 languages).
- Test mode skips it; routes unchanged. Tried over http in headless Chromium (slow art, blocked files, sandbox), not on a phone. Native-speaker check of ja and ko still owed.

## 2026-12-22 · Auto-pause, safe areas, disc labels (L03)
- Hidden page, blur or touch portrait pauses the run and audio; discs, Pause, stick zone and HUD respect safe-area insets; small-view labels 12 px with Throw and Special icons.
- Open (owner): disc opacity 0.65 not applied, tests 58 and 182 pin 0.4. Not tried on a real phone. Test 196; no route re-recorded.

## 2026-12-22 · Controller menu navigation (L04)
- A pad alone drives title, menu, level list, pause, options and results, with a focus ring; numbers `ui.padNav` (PLAYTEST). Test 197.
- Start on the opening and Pocket cards still pauses; A passes them. Not tried with a real controller.

## 2026-12-22 · Resume no longer skips the opening
- Taps on the pause or options screen, or just before an auto-pause, no longer skip the opening on resume. Test 198; no route re-recorded.

## 2026-12-22 · Level 1 cutlery drawer rebuilt (L1-ART-1, draw only)
- Painted spoons and forks in compartments, rim, front rail, end wall; window switches on at x 46, no fade. Test 137 window check changed; no route re-recorded.

## 2026-12-22 · Level 1 seesaw is one bending spoon (L1-ART-2, draw only)
- One rubber-hose spoon bends at the neck between the two drawn heights, on a cotton reel and two tea towels; coral dot and sugar cubes gone. Tags and test 136 unchanged.

## 2026-12-22 · Level 1 has one wall (L1-ART-3, draw only)
- Shelves are painted with the wall tiles, never over a window; teal splashback, mirrored window every 4th tile with blinds. Levels 2 and 3 unchanged; no route re-recorded.
- Left: the props themselves are still the old flat bays (L1-ART-4).

## 2026-12-22 · Level 1 background props repainted (L1-ART-4, draw only)
- Small baked stamps with one moonlit finish; four arrangements per stretch and a landmark each (plate dresser, cookie jar, brass kettle, spice rack).
- Follow-up: `calm` narrowed to the cup pit and first two pours and the Sack's tile test tightened, so tea's card, teapot shelf and hooked cups and cookies' short shelf now show (844x390, 1280x600).

## 2026-12-23 · README checklists
- Level 1 start-to-finish checklist and whole-game checkpoints in README.md, from a code check and a screenshot pass at `d75ccd0`.

## 2026-12-23 · Gun feel and payoffs (render/audio only; tests 199 to 201, suite 190/190)
- Muzzle flash star on every shot (flick, pellets, bolts, EX), recoil kick on the held gun, knockback nudge on enemies away from a shot, camera shake on a bell lost (10 pt) and on a kill (5 pt, 3x heavy/boss), landing and pounce dust at the feet, footsteps from steps-wood-loop while running. Numbers in tuning.json `fx` (PLAYTEST). Reduce shake drops shake, knock, recoil and dust. Footsteps call SND.play directly so no off-grid sfx event (test 12). Routes 1 to 3 replay unchanged.
- Left: dash-hit recoil of 120 pt is still not built (a sim change, routes would move); footsteps are one wood loop everywhere, no fabric variant on soft surfaces; hit sound on enemies is the existing enemy-pop only.

## 2026-12-23 · Swift: whole-game skeleton, all 5 acts / 15 levels playable (not compiled here)
- New under ButtonBobbin/: Game/Tuning.swift (constants mirroring tuning/tuning.json keys), Game/LevelMeta.swift (15 levels, acts, music, boss cues, story keys), Game/Entities.swift, Game/LevelBuilder.swift (deterministic stage/climb/boss layouts per design-v3 act scripts), Game/Engine.swift (120 Hz fixed-step sim: run/jump/coyote/buffer, guns, enemies, boss phases, Hush, night-lights, ribbons/cogs, cards), Game/Scenes/GameScene.swift (SpriteKit render + touch buttons + HUD + cards), App/Menus.swift (title/menu/level select/options/results, all strings from the catalog), App/GameView.swift (screen state machine), Save/SaveModel.swift (cleared levels, cogs, ribbons, settings, unlock flag), Audio/AudioManager.swift (track ids per level, boss cues).
- Acts II-V gated behind the one non-consumable unlock flag (StoreManager exists from M1).
- Not verified: no Xcode in this environment, so `xcodebuild` was not run; the browser suite is untouched and still 190/190. Next: compile on a Mac, then M18+ (atlases, real art, GameController, haptics).

## 2026-12-23 · M13 first level: Level 4 "Pins and Needles" in the browser playtest (test 202, suite 191/191)
- level4.js registers BB_LEVELS[4] (Stage, 560 KL): 5 night-lights, 3 ribbons, cog arcs, 2 pits with ledges, smashable crust, hazard strip, bunny/moth/heavy waves, pin-jar gun pickup (Crossbow; Pin Gun not built), Madame Pincushion mid-boss (800 hp, kind `pincushion`). Registered in index.html; levels-meta BUILT[4]/LENGTH_KL[4]=560. Act II-V music converted from Audio/Music m4a via ffmpeg into web-playtest/assets/music.
- Tests 23/24/27/97/98 updated for level 4 being built (locked until Level 3 clears; ?unlock=all opens 1-4). Full suite 191/191.
- Left (SPEC "Level 4 gaps"): Pin Gun, thread verbs, set pieces, pincushion's real attacks and arena walls. Next: Level 5 per M13.

## 2026-12-23 · M13 level 2: Level 5 "Spool Run" (test 203, suite 192/192)
- level5.js registers BB_LEVELS[5] (Climb, 240 KL, clearMinY 32): pad staircase with landings, 9 night-lights, 3 ribbons, threader-jar gun pickup, l2bun/usher waves, Dress Form mid-boss (850 hp). Registered in index.html; levels-meta BUILT[5]/LENGTH_KL[5]=240. Tests 23/24/27 updated (unlock=all opens 1-5).
- Art/Gen: button_idle_painted.png — procedural paintbrush pass (dab layers, paper grain, line-boil ink) as a style probe over the vector drafts.
- Left (SPEC "Level 5 gaps"): Thread Seeker, climb set pieces, Dress Form attacks. Next: Level 6 per M13.

## 2026-12-23 · M13 done: Levels 6-15 built (shared template + actboss), whole game playable (test 204, suite 193/193)
- level6.js..level15.js generated from one template per type (stage/climb/boss) with per-level length, clearMinY, boss skin/hp; level6.js registers the shared `actboss` kind. All 15 levels registered in index.html + levels-meta (BUILT 1-15). Test 204 sweeps levels 6-15 (meta, lights/ribbons, boss hp, clear at exit); tests 23/24/27/30 updated for no "soon" cards. Full suite 193/193, routes 1-3 unchanged.
- Left (SPEC "Levels 6-15 gaps"): real boss patterns, per-level set pieces, Pin Gun/Thread Seeker/Soap Bar, gated ribbons. Next: art pass or Swift compile (M18).

## 2026-12-23 · Boss fights: real 3-phase patterns for levels 6/9/12/15 (test 205, suite 194/194)
- actboss (level6.js): phases at 66/33% hp, per-skin telegraphed attacks via new kind bossatk (snip/drop/ring), max 3 live, freed event on kill. Engine: restoreCheckpoint drops runtime-spawned entities missing from the checkpoint snapshot (was crashing on boss attacks after a restart). Test 205 sweeps all four boss levels. Suite 194/194.
- Left: per-boss unique mechanics (cut floor, treadmill, tempo, friends' return), arena walls, finish moves; Pin Gun/Thread Seeker/Soap Bar; level set pieces. Swift (PR #3) still uncompiled (needs a Mac).

## 2027-01-02 · Kitten sprites from the owner's art pack
- 45 frames cut/resized from pack commit 2be086a (`tools/slice_c.py`): idle, fidget, run, panic, jump, dash, throw, carry, flutter, dazed, results dance, opening beats. Draw only; old kitten frames no longer shipped.
- Left: Bobbin-leading cycle, wall/ledge (pack frames have props drawn in), pounce, skid without the second thimble (SPEC "Sprite life").

## 2027-01-02 · Act I dressed from the art pack (levels 1-3)
- Bunnies, Moth Ushers, fork, Ol' Crackle, toast, splash, muzzle burst, Brewster, cream jug, L3 stove wall (`tools/slice_act1.py`). Draw only; 195/195.
- Left: Old Sack, Ladle, teapot, cups, shaker, pickups, burners, L1/L2 walls (no fitting art; SPEC "Act I art"); the TV filter.

## 2027-01-02 · Acts II-V dressed from the art pack (levels 4-15)
- Pincushion, Snip and Snap, Mangle, gramophone, Count Cobweb and a wall per level (`tools/slice_acts.py`). Draw only; lazy per level; 195/195.
- Left: Dress Form, unbuilt mid-bosses and act enemies, jars, pads, attacks (SPEC "Acts II to V art"); the TV filter.

## 2027-01-02 · Film filter (browser playtest)
- `web-playtest/film.js`: old-cartoon WebGL overlay from the pack shader, Options Film Off/Soft/Full (7 languages), CSS fallback (file://, software GL, slow frames). Render only; test 207.
- Left: frame time on a real phone GPU (only software GL measured); Swift app untouched.

## 2027-01-02 · Swift Level 1 playable, CI green with simulator screenshots
- ButtonBobbin/Core replays the browser route step for step (`swift test`); art and audio come from `node tools/export_swift_assets.js`.
- CI builds, tests and photographs the app (artifact `screenshots`). Paid upfront: no locks; StoreKit files unused.
- Left: Levels 2 to 15, on-device feel, sound and haptics unheard, iPad check on hardware, Game Center and iCloud.

## 2027-01-02 · Swift split for parallel work (no behaviour change)
- Scene, painters, menus and kinds are one file per area; levels are definitions (`Core/Levels`) with their own resources, painter and export plug-in. Map and rules: `docs/ARCHITECTURE.md`.
- HUD, cards and touch buttons are outside the film filter. Golden state hashes of the Level 1 route guard the simulation.
- Left: Levels 2 to 15 are stubs.

## 2027-01-02 · Levels 4 to 15, step 1: data, engine, movement, save version
- The twelve layouts ship in one format (docs/production/acts/SCHEMA.md), checker 0 errors; 123 new texts in seven languages, drafts for a native reader.
- Engine for files with a header, and the full move set incl. Toss and Breakaway; Levels 1 to 3 unchanged. Save file has a version and survives older and newer apps.
- Not built: Close Shave, Swap Hitch, corner slide, ledge pop, the dash's recoil, jumping out of a mantle. No switch for Difficulty or Breakaway in Options yet.
- Next: packages S1 to S9, then the pilot levels 4 and 6. Greybox for trying moves: `-bbGym`.

## 2027-01-02 · Act I in Swift: world, hero, interface, film, Levels 2 and 3 merged
- Levels 1 to 3 run from title to results on drawn art: aimed guns with three levels, Old Sack, the Ladle, Ol' Crackle, a drawn Hush, new menus and typefaces, film look, every sprite harmonised.
- CI builds, tests and photographs the app in six parallel parts (`tools/shots/`), on a phone and an iPad.
- Left: nothing played on a device (feel, sound, frame rate); stand-ins (Ladle, burners, level 3 mill); on an iPad a boss can be cut by the edge of the screen; translations need native review.
