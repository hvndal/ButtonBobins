# Browser playtest: spec

A throwaway test harness so Level 1 "Shelf Life" can be played in a browser before the iOS build exists. It is **not** the shipping game. The shipping game stays Swift 6 + SpriteKit (CLAUDE.md). Nothing in this folder ships in the app. It stays off the milestone path: no changes to `ButtonBobbin/` or `project.yml`.

> **Manual movement is in the engine (Movement task).** The game is not an auto-runner: the player steers (walk and run, stop, turn, facing), the camera leads in the facing direction, and the Hush is a slow wall except in marked chase set pieces. The numbers are `run`, `camera` and `hush` in `tuning/tuning.json`, plus `throw.rescoopLockS`, and the behaviour is `docs/BROWSER-TO-SWIFT.md` section 12. Trot, sprint, One-thumb mode and the `oneThumb` option are gone from the engine, options, strings and tests. **Not done, and said so loudly:** (1) the touch layer is still the old one, a thumb slide (a short slide walks, a full slide runs) plus swipes; the floating stick and three big inked buttons are the Controls task; (2) Level 1's geometry, night-lights, moth, finale and route were NOT retuned for manual play: the route was only re-recorded (see Known gaps for the exact sections); (3) `input.airJumpFlutters` and `moth.followKLs` are not in `tuning.json` and no code reads them; (4) the pounce cone, the pounce and throw hit-stop and the dazed locks (section 12 rules 7, 9, 10) are not built; (5) there are no walk, idle or skid sprites, so those poses reuse the run frames.

> **V1 engine (design v3 basics).** Physics now runs at a fixed 120 Hz (`physics.fixedHz`). Every `*Frames` figure in `tuning.json` is a 60 Hz reference frame (`physics.frameRefHz`) and the engine turns it into whole steps at the live rate, so no time moved. Recorded routes (60 Hz logs) replay by holding each entry two steps. The view is height-locked (`physics.viewHeightKL` 5.832 KL tall, so the pair of 1.35 KL is 23 percent of the screen height and Button alone 18 percent; the view is as wide as the screen's aspect makes it, about 12.4 KL at 1280x600) and the floor line sits 15 percent from the bottom (`camera.groundFromBottomFrac`, band 12 to 18). Controls are the floating stick plus four brass discs (below). **Live:** the rate, the zoom and floor line, the four verbs and the touch layer. **Parked** (recorded in the `v3` block of `tuning.json`, read by nothing here): the v3 movement numbers (520 pt/s run, 340 pt jump, 5085/7630 gravities, coyote and buffer by device, the Special dash and follow, bells, the 1.2 s safety) and the unlock price. The engine keeps its KL movement model until the v3 movement task, so Level 1 plays at the old pace, about 1.8 times faster across the screen than v3 will be. Test 54 asserts the scale at 1280x600 and 844x390.

> **V2 combat (design v3 "Arsenal" and "Level 1 Shelf Life").** Live: bells (3, 4 with Extra hit, 1.2 s safety), the endless flick (4 damage, 7 a second, Throw held), the Pepper Mill (woken by a coral pounce on the shaker; 5 pellets in a 40 degree fan, 2.4 each, 3 volleys a second, 22 s of ammo, 10 percent refill per coral pounce), the Purr meter (5 pips: 1 per 200 damage dealt, 1 per coral pounce), EX (1 pip: Sneeze Cloud with the mill, five sewing buttons without) and the Purr Dash (5 pips), the Headbutt Dash (300 pt, then 700 pt/s, the first 0.10 s ignore hits), the sugar cube (lifted by ducking over it, thrown for 50 damage), and the Old Sack mid-boss. The numbers are in `combat`, `headbutt`, `purr` and `rider` of `tuning/tuning.json`. **Playtest additions, not design v3, marked as such in `tuning.json`:** (1) a thrown sugar cube arcs under `combat.cube.flightGravityPtS2` (3000) so a flat throw from the carry height drops onto a ground enemy about 4 KL away instead of sailing over it; (2) the flour dune of the Old Sack turn is a SIMPLE VERSION (`combat.sack.dune`): at half health a dune rises over x 506 to 518 in 1.5 s and a pair that stands on it for 1.2 s loses a bell and the timer restarts (it drains at twice the rate off it); it is level to walk on, the sinking is only the timer, and it goes when he is down. Not built: Close Shave pips, Bobbin Breakaway, Tail-Spin, the real dune (sinking floor you wade through), the other guns, enemy and boss hit points beyond the playtest guesses. `tests/route1.json` was re-recorded after both changes (the bot hops while the dune is up; its jump trigger is now 1.0 KL).

Scope: the multi-level shell and Level 1, played from the title through the main menu and level select to the results card. Levels 1 and 2 are built (Level 2 is V3a, below). Levels 3 to 15 are placeholders: they appear on the level select as "coming soon" and have no gameplay. Adding a level means adding a `levelN.js` file and flipping its `built` flag in `levels-meta.js`; the shell does not change. The porting notes for the Swift build are in `docs/BROWSER-TO-SWIFT.md`.

## Run it

- Open `index.html` in a desktop browser (works from `file://`, no build step, no network, no CDN).
- Or serve the folder: `python3 -m http.server 8080` inside `web-playtest/`.
- Phone: the hosted link published with the task. Only Chromium is available where this was built, so iOS Safari behaviour (audio unlock, safe areas, multi-touch, URL bar height) is unverified until someone opens the link on a phone.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Canvas, overlay UI, touch layer, portrait prompt. Loads the scripts below in order. |
| `tuning.js` | GENERATED from `tuning/tuning.json` by `tools/build_tuning.py`. Every gameplay number lives in the JSON. |
| `strings.js` | GENERATED from `localization/Localizable.xcstrings` by `tools/build_strings.py`. Exposes `BB_t(key)`. |
| `levels-meta.js` | Hand-written level table, one row per level 1 to 15: id, act, title key, music track id, boss cue, bpm, length in KL once built, and the `built` flag. `bpm` is read from `tuning.json` `beat.bpmByLevel`, never typed here. No gameplay logic, no player-facing text. |
| `save.js` | The save: schema, sanitising, the merge rule, the unlock rule, and a storage wrapper (`localStorage`, or memory). Mirrors the future Swift `SaveStore`. |
| `game.js` | Engine: fixed-step loop, input, physics, camera, render, HUD, options, audio, screens, test hook `window.BB`. |
| `level1.js` | Level 1 data and gameplay pieces built on the engine API. It registers `BB_LEVELS[1]` and holds no name, music or tempo. |
| `level2.js` | Level 2 "Sink or Swim" and the Ladle mid-boss (V3a): a Climb level with its own kinds (plates, burnt crusts, cracked tiles, bubbles, forks, drips, Usher snipers, rising suds, the Ladle, its flings, jet and bridge). Registers `BB_LEVELS[2]`. |
| `level3.js` | Stub file. Comment only, it registers nothing, so the select screen shows level 3 as "coming soon" and adding the real file is a drop-in. |
| `level99.js` | TEST-ONLY level, id 99. A strip of 400 KL with one station per Headbutt and Purr test (a smashable crust, a plain wall, a shoveable dish, a wall to kick off, a wide hazard, and from 352 to 372 a springboard with a smashable crust slab hung overhead at 360). It is the only level file in the build with the Headbutt and the Purr Dash on, and it has a clear at `lengthKL` 400, so the recorded route `tests/route99.json` can run it end to end (test 47). Registered in `BB_LEVELS[99]`, never in `levels-meta.js`, so the level select and `?level=` never show it. Only `BB.start(99, {testMode: true})` starts it. Tests do not depend on Level 2. |
| `assets/sfx/*.mp3`, `assets/music/*.mp3` | Converted from `Audio/` by `tools/convert_audio.sh`. MP3 so it plays in Chromium and Safari. |
| `assets/art/*.png` | Sprites cut from the reference sheets in `Art/Reference/` by `tools/slice_a.py` and `tools/slice_b.py`. `tools/make_render_fixes.py` made the window backdrop and the interim pieces (see Deviations). |
| `art.js` | GENERATED by `tools/build_art.py` from `tools/art_manifest_a.json` and `tools/art_manifest_b.json`. Maps each sprite name to its PNG and source box. Loaded as a script, so it works from `file://`. Ship it with `assets/art/`. |
| `tools/` | The generators above. |
| `tests/` | Playwright tests, recorded input logs, screenshots. `tests/route1.json` (Level 1, made by `record-route.js`) and `tests/route99.json` (level 99, made by `record-route99.js`) and `tests/route2.json` (Level 2, made by `record-route2.js`, a bot that reads `BB.state/world/ent`) are the three recorded routes, replayed by tests 17 and 47. |

Source of truth:

- Numbers: `tuning/tuning.json` at the repo root. The Swift build must read this same file from M4 onward (add it to the app bundle then). Tuning done in the browser carries over only if the numbers come from this file, so never hard-code a gameplay number in `game.js` or `level1.js`.
- Text: the source is `localization/strings-<lang>.json` (7 languages: en, ja, ko, de, fr, es, pt-BR). `web-playtest/tools/build_strings.py` compiles them into `localization/Localizable.xcstrings` (the catalog the app uses) and `web-playtest/strings.js`. Edit the JSON, then run the tool; never edit the compiled files by hand.

## Units and timing

- Physics runs at a fixed 120 Hz step, dt = 1/120 s (V1; was 60 Hz). Drawing runs at the display rate. Rendering runs at the display rate. Art may be drawn at 24 fps on ones and twos. Physics never waits for art.
- Integrator: trapezoidal (average velocity) for position. Semi-implicit Euler under-reads the apex by about 4%, so it is not used.
- 1 KL (kitten length) = view height / 5.832 (V1; it was view width / 30). The view is 5.832 KL tall and as wide as the screen's aspect makes it (10.37 KL at 16:9). At 1080p, 1 KL = 185 px (the pair, 1.35 KL, is 250 pt tall).
- Kitten pair height = 8% of screen height = 1.35 KL. Never under 4% of screen height in zoom-outs (audit 10.3).
- Y axis points up in game logic. Canvas Y is flipped when drawing.
- Game speed (assist) changes how many fixed steps run per real second. dt itself never changes, so arcs and frame-counted timings stay the same (see Options).

## Movement (audit 07)

Manual movement (owner decision: the game plays like Cuphead, not an auto-runner). Every figure is in `tuning/tuning.json` under `run`. The engine counts each time as whole fixed steps, `max(1, round(seconds * 60))`, and moves speed by a constant amount per step (a ramp), then integrates with the trapezoidal step, so the figures below are exact. Nothing here has been played; the figures that are not in the audit are proposals (see Known gaps).

| Quantity | Value |
| --- | --- |
| Top speed (run) | `runKLs` 5.0 KL/s. Every gap is still budgeted at this pace. |
| Walk | `walkKLs` 2.5 KL/s (half of top). |
| Horizontal input | `axisX`, the stick, in [-1, 1]. Magnitude under `input.deadzone` 0.15 is no input. From 0.15 up to (not including) `stickThreshold` 0.5 it walks at 2.5. From 0.5 it runs at 5.0, either direction. The step between walk and run is a step, not a blend, but both edges are sticky (a Schmitt trigger, so a stick resting on an edge cannot flip the speed on noise): motion starts only above `input.deadzone` 0.15 and stops only below `input.deadzoneRelease` 0.10; run starts at `stickThreshold` 0.5 and ends only below `run.stickReleaseThreshold` 0.40. A stick between the two figures keeps whatever it was doing, so 0.12 from rest does not move but 0.12 after a walk keeps walking, and 0.45 after a run keeps running but 0.45 from rest walks. The state is per player (`moving`, `gaitRun`) and is cleared on a start and a restart; digital input (1.0) is unaffected. The gamepad poll passes the raw X axis through (the dead zone is applied once, in the stick reading, where the release band can be seen), so `BB.state().input.axisX` for a pad can be under 0.15 while the pair stands still. Keyboard Left or Right, the d-pad and the `left` or `right` hook booleans are digital: a full stick, so they run. Digital and analogue sources are merged by the largest magnitude, and Left plus Right cancel. |
| No input | Stands still: speed ramps to 0 and stays. Nothing moves the pair on its own. The facing is kept. |
| Ground accel | 0 to top speed in 5 steps (`groundAccelS` 0.083 s). Distance to top speed 0.208 KL. |
| Ground stop | Top speed to 0 in 3 steps (`groundDecelS` 0.05 s). Stop distance 0.125 KL, so the pair can stand on a 2.4 KL saucer. Also the rate for slowing from run to walk. |
| Turn | Full speed one way to full speed the other in 6 steps (`turnS` 0.1 s), straight through 0, so the pair carries 0.125 KL past the press before coming back. The facing flips on the input step, not when the speed does. |
| Air control | The same ramps at `airControlRatio` 0.65 of the ground rate (accel and turn). There is no "never below trot" floor: the air can stop or reverse. |
| Air release | Letting go of the stick in the air only bleeds speed, top to 0 in 18 steps (`airReleaseDecelS` 0.3 s), so a drifting touch thumb does not cut a jump short. |
| Skid | A pose, render only: drawn when speed was above `skidSpeedFrac` 0.8 of top speed on a stop or turn. It has no sprite yet (reuses `rider_land`). |
| Facing | `right` or `left`, set by the sign of the stick beyond the dead zone, kept when the stick is let go. Starts facing right (the level runs left to right). The facing is held during a Headbutt (lunge, hit-stop and recover), the wall-kick control lock (`jump.wallKick` lockS, 0.15 s) and a Purr Dash, then follows the stick again. The Headbutt, the throw and the `ahead` list follow it. The scoop reach is symmetric about the brothers (`throw.pickupBoxMult` times the body width, centred on the brothers), so it does not follow the facing; only the rescoop lock after a throw (`throw.rescoopLockS`) is separate. There is no dazed lock (rule 10 is not built). |
| Left edge | The pair cannot go left of x = half the body width (0.4 KL). My own decision, not in the design. |
| Game speed assist | Changes steps per second only. It does not scale any figure above (test 56). |
| Slopes | Not needed in Level 1 |

## Jump (audit 08)

Measured at 120 Hz with the trapezoidal step (script: `tuning/simulate_jump.py`, which the tests read back).

| Case | Apex | Time to apex | Airtime |
| --- | --- | --- | --- |
| Full jump, apex float ON (spec) | 3.54 KL | 0.433 s | 0.783 s |
| Full jump, apex float OFF | 3.52 KL | 0.400 s | 0.733 s |
| Short hop, 3-frame tap, float ON or OFF | 1.37 KL | 0.200 s | 0.417 s |

- The audit's own figures (apex 0.40 s, airtime 0.72 s) hold only with the apex float off. The float rule (half gravity while |vy| < 2 KL/s and jump held) is in the audit too. The playtest ships with the float ON, as the spec says. Tests pin the simulated values above. The toggle is `jump.apexFloat.enabled` in `tuning/tuning.json`, so the owner can compare both.
- Forward distance over one full airtime at top speed: 3.92 KL at run (5.0 KL/s), and 1.96 KL at a walk (2.5 KL/s), float ON. 3.67 and 1.83 KL with the float off. There is no sprint any more. Level builders use the float-ON numbers; a walking jump is too short for a saucer gap, so a gap reads as run and jump.

| Quantity | Value |
| --- | --- |
| Launch speed v0 | 17.6 KL/s |
| Gravity while rising | 44 KL/s² |
| Gravity while falling | 1.6 x 44 = 70.4 KL/s² |
| Apex float | |vy| < 2 KL/s and jump held: gravity x 0.5 |
| Max fall speed | 18 KL/s |
| Variable cut | On release while rising: vy x 0.45, after a minimum hold of 3 frames |
| Coyote time | 6 frames (0.1 s) after leaving a ledge. Wall coyote 5 frames. Also after leaving a cup or a rider mount point. |
| Jump buffer | 7 frames (0.117 s) before landing |
| Wall-kick | Airborne and touching an upright wall (3 px grace): full jump, 6 KL/s away from the wall, 0.15 s control lock. Only on surfaces at least 1.5 KL tall with an ink trim. |
| Landing | Squash 3 frames, control live on frame 1. Light dust. No landing lag. |

## Flutter (Bobbin's special, audit 08.7)

- One per airtime. Press Special again in the air.
- Only Bobbin flutters. Flutter needs Bobbin as `player.leader`; Swap makes him the leader. Tests that flutter press Swap first when Button leads.
- Gives 2 KL rise, then a 0.35 s hover falling at 2 KL/s.
- Resets on landing, wall-kick, enemy bounce or launcher. Swap never refunds it.
- A second press while spent does nothing.

## Pounce (audit 08.8)

- Fires only when Down is held past 0.8 of stick travel, (the floating stick pushed down). There are no swipes on touch.
- 3-frame hang, then drop at 25 KL/s.
- 3-frame hitstop on impact.
- Bounce 2.5 KL, or 3.5 KL if jump is held.
- Breaks crumbly sugar. Presses switches. Bounces off enemies.

## Headbutt and Purr (design.md Moves and "Purr meter", audit 05, 07, 11)

Added so Level 2 can be built without touching the engine. Every number is a key in `tuning.json` (`headbutt.*`, `purr.*`), counted in fixed 60 Hz steps. Game speed and Extra hit leave every number below as it is (test 39). Numbers marked PROPOSAL are not in the audit: they are starting points to tune by feel, and the notes in `tuning.json` say the same.

### Headbutt (Button leading only)

- The leader decides what Special does: Button leading starts a Headbutt, Bobbin leading flutters in the air (the existing Flutter, unchanged) and is refused on the ground.
- Launches on frame 1 with no wind-up (audit "Takeoff response"). Phases: lunge (`activeFrames` 10 steps at `speedKLs` 12.0 KL/s, so the lunge covers `speedKLs * activeFrames / 60` = 2.0 KL), then recover (`recoverFrames` 8 steps, no new Headbutt can start). No ramp: the lunge speed applies on the press step. PROPOSAL: activeFrames, speedKLs, recoverFrames.
- In the air gravity is held off for the lunge (`holdHeightInAir` true), so an air Headbutt goes straight. Then the normal fall resumes. Needed for the Level 2 beat "Swap mid-air at the end of a Flutter, then Headbutt". PROPOSAL.
- One air Headbutt per airtime (`perAirtime` 1, `player.headbuttsLeft`), like the Flutter. A press while spent does nothing. It is refreshed on landing, on any jump or bounce take-off and on a wall-kick, the same points as the Flutter. Without it a jump could chain Headbutts across any pit (measured before the limit: 6 lunges, 20 KL from one jump). PROPOSAL.
- A repeat gap: the next Headbutt can start no sooner than `repeatFrames` (72 steps, 1.2 s) after the last one STARTED, on the ground or in the air, and the gap is never shorter than the lunge plus the recover (`activeFrames + recoverFrames` = 18). A press inside the gap does nothing: no lunge, no refusal, and the air Headbutt of the airtime is not spent. Nothing that ends a Headbutt early (a Swap, a pounce, a wall-kick, a bonk) gives the time back, and a restart at a night-light clears it. `player.headbutt.cooldownFrames` counts the steps still to wait (0 means the next press starts a Headbutt). On touch, `btn-special` takes class `cooling` while it counts. Why: with only the recover in the way, a Special pressed on every available step covered 9.9 KL/s on flat ground (10.1 at the old 6.5 KL/s sprint, 10.7 hopping with an air Headbutt on every hop), against run 5.0, the old sprint 6.5, the Purr Dash 8.0 and the audit's 1.6x cap of 8.0 (`runKLs * dashSpeedMult`). Measured with the gap, worst case over 540-step mashes, first-press phases 0 to 54 and four jump timings: ground 6.45, sprint 7.56, a sprint hop with an air Headbutt on every hop 7.80 KL/s (a 60-step gap gives 7.97, too close to the cap; 48 gives 8.40 in a single run). PROPOSAL: `repeatFrames` is the shortest round gap that keeps every case under the cap with room to spare, not an audit number. Test 43.
- During a Purr Dash a lunge goes no faster than the dash (`min(speedKLs, runKLs * dashSpeedMult)` = 8.0 KL/s), so the pair never beats the cap. A lunge already running when the dash starts (Special, then the dash a step later), and the speed still easing off a lunge, are brought down to the dash speed on that step. PROPOSAL.
- A level can leave the Headbutt out: `moves.headbutt` false in the level file. Special then does nothing for Button there (no lunge, no refusal, no sound), and the touch `btn-special` is hidden while Button leads (it still shows Flutter while Bobbin leads). Level 1 does this (see Level moves below).
- Anything in front of the head within `reachKL` (0.6 KL) is hit. A kind marked `smashable` breaks: it vanishes, its `revealId` item appears, the sound is `scissor-crunch` (or the kind's own `smashSfx`), and the player freezes for `hitstopFrames` (3, from the audit) steps. The lunge frames do not count down during the freeze. A kind marked `shove` is pushed instead, the way the head was going (away from the brothers, right or left; the engine stores that on the object as `shoveDir`): it starts at `shoveKLs` (9.0 KL/s) and slows to a stop over `shoveFrames` (18 steps), a total of `shoveKLs / 60 * (shoveFrames + 1) / 2` = 1.425 KL, and it carries what stands on it. A shoved object stops at a solid on the side it is travelling toward. PROPOSAL: reachKL, shoveKLs, shoveFrames.
- A solid that is neither smashable nor shoveable (a plain wall) stops the lunge: speed to 0, a short stumble (the recover minus one step), event `headbutt-bonk`, no hit-stop, no smash. Walking into a smashable does not smash it: only an active lunge does.
- A shoveable solid never bonks the lunge, even in the same step that shoves it. The dish is the thing being pushed, not a wall, so the player is held at its back edge, the lunge runs all `activeFrames` steps and the recover follows as normal (a bonk used to cut the lunge short at step 7 of 10: test 36). The exemption is by kind (`shove: true`), so a shoveable dish that cannot move because it is pinned against another solid also does not bonk; no fixture has that case, so it is not tested.
- Bobbin leading and Special pressed on the ground: nothing happens to the world, and the refusal is visible. A ring-slash mark shows above Bobbin and he wobbles for `refuseFrames` (24 steps, render-only), the event is `headbutt-refused` and the sound is `bobbin-bark`. A Swap during a lunge ends it where it is (Bobbin cannot headbutt), and that holds when the Swap is the one the Purr Dash takes back at its start: with Bobbin leading, a Swap hold puts Button in front, Button may start a lunge during the hold (and bank the last Purr step with it), and at hold step 18 the dash gives the lead back to Bobbin. Any lunge or recover still running is cancelled on that step, so Bobbin never leads with a Headbutt phase or action live (test 48). The refusal exists only where the Headbutt does: on a level with `moves.headbutt` false (Level 1) a Bobbin Special on the ground is silent, with no `headbutt-refused`, no bark and no wobble (test 45).
- Smear lines trail the lunge for `smearFrames` (2, from the audit's 1 to 2). The camera gets a small kick of `kickKL` over `kickFrames` on a smash, skipped under Reduce shake. Crumbs show for `crumbFrames`. These are render-only.
- The lunge uses the `pair_dash` sprite. No dedicated Headbutt sprite exists (see Known gaps).

### Purr meter and Purr Dash

- Chain air actions without touching the floor or taking a hit. Each of these counts once: a Flutter, a pounce bounce off a surface that answers the pounce (below), a wall-kick, and a Headbutt that smashes or shoves while airborne. Every `actionsPerStep` (2) actions bank one of `steps` (3, audit "Hidden meters") steps. PROPOSAL: actionsPerStep.
- A pounce counts only where it lands on something that reacts to it: the surface's kind has `onPounce` and the call did not return `false` (an enemy, a crackable bowl, a target). That is the pounce IMPACT; the bounce that follows is the `bounce` event as before (it still rises `bounceKL`), but on a surface that does not react (the plain floor, a ledge, a wall top, a dish) the impact is touching down: the chain ends there (`purr-chain-end`, `why` `land`) and the bounce does not count. So bouncing on the floor never fills the meter (it used to: a full meter in 83 steps of hop-spamming). Test 44.
- Landing on the floor, or taking a hit, ends the chain (event `purr-chain-end`). Banked steps stay; the part-way count is lost. A restart at a night-light restores the banked steps and zeroes the chain.
- Banking the last step fires `purr-full` (sound `purr-meter-full`) and the Purr button glows. The meter does not fill further while full or dashing.
- Purr Dash starts, with a full meter, on any of: Swap held for `longPressS` (0.3 s, the audit's one long-press anchor, so 18 steps), Swap and Special as a chord (Special pressed while Swap is held, or both on one step), the Purr Dash button (touch), keyboard C or K, or the gamepad left shoulder. With the meter not full, a long press or the Purr button does nothing and the Swap still swaps.
- A Swap that was part of the long press or the chord is taken back when the dash starts, so the leader is the one it was before (the swap sound has already played). If the leader changes back to Bobbin in that revert, a Headbutt Button started during the hold is cancelled on the same step (see Headbutt, test 48).
- The dash holds `dashSpeedMult` (1.6, the audit's momentum cap) times the run speed for `dashDurationS` (3.0 s = 180 steps), then eases back to the normal speed over `dashEaseOutS` (0.4 s = 24 steps, audit "Momentum conservation"). PROPOSAL: dashDurationS (design.md says "a few seconds").
- At the start the Hush front is blown back `hushPushKL` (10 KL). PROPOSAL.
- The meter drains as the dash runs. Aura: a golden glow behind the pair with a pulse of `auraFrames` steps (render-only; static under Reduce flashing), 3 pips for the banked steps and a drain bar during the dash.
- A level can leave the Purr Dash out: `moves.purr` false in the level file. Nothing counts toward the meter there, no dash can start, the pips, the aura and the touch `btn-purr` are not drawn (the HUD panel loses its meter row), and `purr-*` events never fire.
- Events: `purr` `{why, chain, banked, value, step}`, `purr-chain-end`, `purr-full`, `purr-dash` `{x, pushKL, hushFrom, hushX, durationS}`, `purr-dash-end`.

### Level moves

- A level file may carry `moves: {headbutt: false, purr: false}`. Each key defaults to true, so a level that says nothing has both. `BB.state().level.moves` is `{headbutt, purr}`. Level 1 sets both to false: it teaches Swap and Flutter (design.md), and with them on, a run jump plus an air Headbutt, or a Purr Dash, crossed the finale pit at 770 to 776 with no Flutter. Level 2 introduces them. Level 99 (test-only) and the synthetic test levels keep both. On Level 1 Bobbin's Special is silent on the ground as well: it teaches no Headbutt, so it refuses none (`refuseHeadbutt()` runs only where `moves.headbutt` is true). In the air Bobbin's Special is the Flutter on every level. Test 45 (the gate) and test 46 (the pit).
- The Swap is not gated: Level 1 still lets the player swap, as the design's "Swap stays locked" line says it should not. See Known gaps.

### Engine hooks (`BBENG.E`)

- `E.onHeadbutt(fn)`: `fn({type, ent, x, air}, E)` for `type` `start`, `smash`, `shove` or `bonk`. Register once, when the level file loads.
- `E.onPurrDash(fn)`: `fn({x, durationS}, E)` at the start of each Purr Dash.
- `E.purr()` returns the Purr state (same object as `BB.state().purr`). `E.headbutt()` returns the Headbutt state (same as `player.headbutt`).
- A level kind opts in with `defineKind(name, {smashable: true | fn(ent), onSmash(ent, E), smashSfx, shove: true, ...})`. Without either, a kind is untouched by a Headbutt.
- `onPounce(ent, E)`: called at the impact of a pounce that lands on a solid of this kind (before the hit-stop). It is also the opt-in for the Purr chain: returning `false` means the surface did NOT react (a cracked bowl, an already-triggered switch), so the impact is a plain landing; anything else (including returning nothing) means it reacted and the bounce that follows counts as a chain action. A kind with no `onPounce` never reacts. Level 99's `springboard` (always) and `crackboard` (first pounce only) are test-only examples; Level 1's `bowl` returns `false` once cracked.
- A level file may set `moves: {headbutt, purr}` (see Level moves).

## Throw and scoop (audit 09)

- Scoop: run into a loose object inside a pickup box of 1.5x body width. Carry one object. A held object blocks new scoops.
- Throw forward: X or tap. Speed 15 KL/s, range 12 KL.
- Lob: X with Up held, 45 degrees up.
- Throw down: X in the air with Down held. Pounce is Down in the air without X, so they never collide.
- Auto-aim is an assist option.
- Level 1 throwables: matchbox (the box), sewing button (bounces off walls twice), sugar cube (shatters into a short sticky step).

## Rider and hits (How it plays, health)

- Button carries Bobbin. The pair has one shared hitbox.
- First hit while together: Bobbin tumbles off and runs behind, dazed, for 3 s, then remounts on a beat.
- Hit again within those 3 s, or hit while running alone: restart at the last night-light, instantly.
- Level 1's scripted tumble (Dust Bunny bonk) cannot restart the player.
- Falls into a pit: restart at the last night-light, no rider tumble.

## Camera (audit 10)

- Forward lead `camera.leadAheadFrac` 0.60: 60% of the 30 KL view (18 KL) lies ahead of the player in the facing direction and 12 KL behind. Facing right the player sits 0.40 of the way from the left edge (12 KL), facing left 0.60 (18 KL). There is no speed-dependent lead (the 65% sprint and 55% trot leads are gone).
- Turning: the frame mirrors only after the new facing has been held `turnHoldS` 0.2 s (12 steps), so quick taps back do not swing it, then pans over `turnPanS` 0.6 s (audit 10.4). Standing still keeps the last facing's lead (no recentring).
- Marked chase set pieces use the 50/50 frame (`chaseLead` 0.50), ignore the facing, eased in and out over `leadEaseS` 0.4 s.
- The camera is eased in the fixed step, not once per drawn frame, so it follows the game-speed assist and `BB.state().camera` reports it (`x`, `lead`, `facing`, `aheadKL`). Screenshot framing changed with the new lead.
- Vertical snaps on landing over 0.25 s. Vertical follows freely only beyond 30% from centre. The camera never rolls.
- Hush appears as grey creeping in from the left edge, banded by distance. During a marked chase, the 50/50 frame.
- Foreground layers fade to 30% when they overlap the kitten or a hazard. Coverage cap 20% of frame.
- Warning time: any hazard must be on screen at least 1.5 s before contact at top speed (18 KL ahead at 5.0 KL/s gives 3.6 s; at Purr Dash speed 8.0 it gives 2.25 s).

## Hush (How it plays, Level 1)

- Grey fog. Colour drains out of everything it touches. The Hush is the only thing in the game that may be grey.
- The Hush is a slow advancing wall, not a chase. `hush.creepKLs` 2.0 KL/s from a `startBehindKL` 30 KL gap: a player who stands still is reached after (30 - 0.4) / 2 = 14.8 s (6 s of it with the front in frame, 12 KL behind, and 4 s of hiss inside `hissWithinKL` 8). Anyone moving faster than 2.0 KL/s pulls away, so only dawdling is punished, and gently.
- Leash: the front is never more than `maxBehindKL` 30 KL behind the player, so the gentle punishment holds all level and not only at the start. A Purr Dash pushes the front back `hushPushKL` 10 KL and the leash grows by the same amount (`hush.slack`), so the push is not undone at once. A night-light respawn and a restart clear it.
- Night-lights push it back: lighting one sets `hush.x = min(hush.x, nightLightX - nightLightPushKL 30)`, a full reset to the leash. Pause Hush skips this too, so a frozen front stays where it is.
- Hiss and grey edge creep signal distance. Contact (the gap at or under half the body width, 0.4 KL) is a hit.
- Marked chase set pieces only: from `chaseLastKL` 175 KL before the end (Level 1 from x 625) the front runs at `chaseKLs` 4.8 KL/s from a `chaseGapKL` 12 KL gap, with the 50/50 camera. A player holding run (5.0) is never caught and gains 0.2 KL/s, about 7 KL over the stretch. One who walks (2.5) is caught in about 5 s, and one who stands in 2.4 s. Level 1's chase ends in Bobbin's first Flutter.
- Options: Pause the Hush freezes it in place (the creep, the leash and the night-light push).
- `BB.state().hush` carries `x`, `active`, `gap` (KL behind the player) and `slack`.

## Cogs, colour and night-lights (How it plays)

- Brass cogs: about 200 per level in the full game. Level 1 places about 40 for the playtest. Collecting a cog floods colour back in a soft ring around the player.
- Night-lights: checkpoints every 20 to 40 s. Lit as you pass. They push back grey around them.
- Lost Ribbons: 3 in Level 1. Design v3 puts them atop the highest swinging cup, inside the cookie tin (pounce the lid twice) and behind the spice rack (Bobbin's gap, after Level 2). SUPERSEDED: the older text said the flour sack, the hanging cup and the tin (see "Level 1 ribbons (V3c)" below for what is built). Ribbons count in the HUD.
- Rewards are never locked by assist options.

## Level 1 · Shelf Life (design.md "Level scripts")

> **Superseded by design-v3 for the ribbons and the length.** design-v3 Level 1 says about 4 minutes (the recorded route measures 4:17, see V3c below) and puts the ribbons atop the highest swinging cup, in the cookie tin and behind the spice rack. The text below (about 3 minutes; ribbons at the flour sack, the hanging cup and the tin; the tin tipped by a lobbed matchbox) is the older design.md version, kept for the story and the section order only.

Target length (old text, superseded): about 3 minutes at normal speed. The playtest version may be shorter but must keep each section below.

1. **Introduce.** The player walks on the beat past the sleeping mother's tail (the design said slow auto-walk; the player steers now, and the opening is NOT retuned for it), first jump by 10 s. Drawer pulls on the dresser: held jump. Teal shelf of saucers, then sleepy cups whose rims need a held jump, cogs hung in the arcs to copy.
2. **Develop.** A sleepy Dust Bunny drifts down behind a slow two-beat shadow and bonks Bobbin off (scripted tumble, cannot restart). Bobbin scrambles behind, then remounts. A tin match-safe drops a matchbox: held overhead it bounces the next falling bunny. A third bunny rolls along the floor: throw it and it pops into a cog. Spice-rack fork. High road: two ink-trimmed jars to wall-kick off (a miss drops to the low road), then a run gap and denser cogs (the gap is 285 to 288.4, built for a run and a jump; see Known gaps). Low road: knock a spoon with a matchbox, a bread board falls as a ramp, with a chalk last-throw line and a slower path if both miss. Both roads rejoin at the sugar bowls: pounce cracks each crust (swipe down through to a cog-lined slide). Night-lights around 40 s, 65 s, 90 s.
3. **Twist.** Teacups hang from hooks under the next shelf and swing on the beat. Handles grab automatically, so jump timing is the route. After a match-safe, the first Moth Usher swoops down in a wide arc onto the matchbox overhead. Night-light around 130 s.
4. **Finale.** Through the door the Count crosses the moon with the key and bows (a visual card, no dialogue). The Hush curls under the door and the cups behind go grey. Frame goes 50/50. Run for the dresser end: the Hush front runs at 4.8 KL/s (a marked chase), so a runner is not caught and a walker is. On the last leap: the swap button flashes, Bobbin springs to the front and Flutters them clear as the Hush nips Button's tail. Iris out mid-air. Then the level-clear card.

Objects: matchboxes from tin match-safes (before the second bunny, two before the spoon, one before the teacups, and at night-lights). Saucers, cups, spice jars, sugar bowls, cookie tin, bread board, flour sack.
Threats: Dust Bunnies (puff-up wheeze about 1.5 s before they move), one Moth Usher (rising wingbeat), the Hush in the last 35 s.
Lost Ribbons (old text, SUPERSEDED by design-v3): flour sack (pounce the crust on the first bowl's rim, coral thread tell), highest hanging cup (wall-kick off the high road's last jar, ribbon-tail tell), cookie tin (lob a matchbox to tip the lid, rattles off the beat).

Music: M2 "Kitchen Foxtrot" (`assets/music/act-i-kitchen-foxtrot.mp3`) loops for the level. The Hush chase may swap to the Hush ambient loop. J1 plays on level clear. J2 plays on restart. Tempo 112 BPM swing, from `beat.bpmByLevel["1"]`. The beat clock is the sim clock (`60 / bpm` s per beat, so 60/112 for Level 1), started when the level starts. Music sync is approximate on the web. The track, boss cue and bpm for every level come from that level's row in `levels-meta.js` and `tuning.json`; the engine holds no Level 1 constant for them.

### Level 1 finale (V3c, design v3 "Level 1" beats 3 and 4)

The Twist is now the teacup alone and the teapot is its own section before the Old Sack. The layout stays in `level1.js` (x and y in KL); every number the finale needs is in the `level1` block of `tuning/tuning.json`, marked PLAYTEST. Seven night-lights now (idx 0 to 6): the new idx 4 sits at x 341.5 on the first spout (height 0.8, past the tea pit; it was at 338.6 on the floor before the pit existed), and the old idx 4 and 5 are idx 5 (x 430) and 6 (x 490). Every section start has a night-light (18, 150, 240, 330, 341.5, 430, 490). The renumbering is safe: checkpoint indices are scoped to the run, never saved. `LEVEL_KL` stays 560.

| Section | x | What is there |
|---|---|---|
| 2 Develop (end) | 323.5 to 325.3 | cookie tin `tin` on the floor, ribbon r2 inside it |
| 3 Twist | 330 to 340 | teacup `cupT` (334 to 337.4): rings, tips for 1.4 s; ribbon r1 hangs over its idle rim; under it the cold-tea pit (`teaBed`, x 332.4 to 340, top -1.2) with the sugar-cube raft `raft` (336.2 to 339.8, top -0.2); night-light idx 3 at 330 |
| 4 Finale (the teapot) | 338.6 to 430 | spout bridge `spout1`, `spout2`, the shoulder `teapot` (346 to 372, top 1.4), the rolling lid `lid`, arcs and moth `mD`, `pour1` (382), saucers `saucer0` to `saucer2` (383.2 to 389.8), `pour2` (390), `pour3` (398), bunnies `tp1` and `tp2` |
| 5 | 430 to 490 | cog arc |
| 6 Old Sack | 490 on | the arena, unchanged; the spice-rack ribbon r3 is gated at (548, 1.2) and opens once Level 2 is cleared in the save |

- **Pour.** Timing is `level1.pour`: cycle 3.0 s, off 1.2 s, drip 0.4 s, on for the rest; each pour starts `offsetsS` (0, 1.5, 0.8) into the cycle. The three values were hard-coded before and are carried over unchanged.
- **Rolling lid (`rollLid`).** An overhead wall, 0.7 KL wide and 1.3 KL tall, hanging 0.9 KL above the walking surface (`finale.lid`: `bottomAboveKL` 0.9, `heightKL` 1.3), so on the shoulder (1.4) its box is y 2.3 to 3.6. Drawn as a brass oval with an ink outline and a knob that rides round as it rolls. It rolls back and forth along a 9 KL span from x 356 at 1.6 KL/s. Its position is a pure function of sim time, so replays and restarts agree. It is listed in `BB.state().ahead` as a `hazard`. A standing pair is hit (`why: lid`) and so is a jump (the feet top out at 3.24, under the band's top), so only a duck gets past: a ducked pair (Down held, standing still, grounded) passes by geometry, because ducking halves the hit box (`body.duckHeightFrac`, see "Ducking and set-down" below) and the ducked head (0.675 KL) is under the band (0.9 KL); the lid hits unconditionally and no longer reads the duck flag. Design v3: "its lid a rolling wall you duck". It clinks (`cup-ring`) at each turnaround while the pair is within 12 KL.
- **Saucer stack.** Three floor-up steps (`finale.saucers`: rise 0.8, tread 2.2, no gaps, top 2.4 KL, limit 2.6) climbed on the left of the middle stream; the top ends 0.2 KL before it, and the pair jumps off the top over the pool. The bottom step starts at 383.2, outside `pour1`'s box (ends 382.7), and no saucer overlaps a pour's box. A step's rise is at most `maxRiseKL` 1.2 against a jump of 1.84.
- **Level 1 ribbons (V3c retune, design-v3).** `ribbonTotal` counts ribbon entities, so the level keeps three, named r1, r2, r3:
  - **r1, atop the cup.** Hangs at (335.7, 3.0), `level1.teacupRibbon.aboveRimKL` 2.0 above the idle rim (1.0). The swinging cups are not built; the tipping teacup stands in for the highest one. Its height is fixed and does not follow the dip: a pair standing on the rim cannot take it (the foot of the pickup is 2.6, a standing pair's head is 2.35), and a hop from the rim does, 0.05 s after landing, well inside the 0.5 s the cup rings before it tips. If the cup has already tipped (rim down to 0.3) a full jump from it still reaches it (head 3.49 over a foot of 2.6); the cup is back to idle 1.4 s after it tips.
  - **r2, inside the cookie tin.** The `tin` kind (art `assets/art/tin_cookie.png`, a 1.8 by 1.4 KL solid on the floor at x 323.5 to 325.3, after the second sugar bowl, the wave and the cog arc, clear of every moth trigger) takes `level1.tin.pounces` 2 coral pounces on the lid (PLAYTEST). The first dents it (a short squash) and gives the usual bounce, the second pops the lid (a dark mouth and a tipped lid are drawn) and shows r2 above it; a pounce on the open tin is plain touching down (`onPounce` returns false). It is pounced from the ground: a jump from the floor lands on it, then Down while falling.
  - **r3, behind the spice rack.** Needs Bobbin's gap, which opens once Level 2 is cleared in the save. It is gated on the flag `spiceRack` at (548, 1.2); `buildRun` sets the flag at the start of a Level 1 run when the save shows Level 2 cleared (V3d). With a clean save the flag stays off and r3 is not drawn, not touched and not in `BB.state().ahead`; with Level 2 cleared it is drawn, listed ahead and can be taken (test 99). The recorded route runs on a fresh save and takes two of three.
  - The old spots are gone: r1 on the seesaw (36, 2.9), r2 above the top saucer and r3 at (468, 2.9).
- **Pacing.** The recorded route is 30,834 steps at 120 Hz, 257.0 s (4:17), with cogs 52, ribbons 2 of 3, hits 2 (pour, flour), 0 restarts. design-v3 says about 4 minutes; the window is 3:24 to 4:36 (4:00 plus or minus 15 percent), so nothing was trimmed.
- **Old Sack turn (test 90).** The dune already existed (`combat.sack.dune`, see V2 combat); it now has its own test: no dune above half health, at 375 of 750 it rises over `riseS` 1.5 s, standing on it costs a bell 1.2 s (`sinkS`) after it is fully risen, and it goes when he is down. It stays the simple sink-timer version.
- **Ducking and set-down (design v3 Size and rule 8).** `body.duckHeightFrac` 0.5 (v3): while the pair ducks on the ground the overlap with entities (hazards, pickups, the lid, moths) uses a box `heightKL * 0.5` (0.675 KL) tall; the standing box, the camera, the pickup reach and the drawing stay on `heightKL`. `BB.state().player.hitHeight` is the live hit height and `player.height` stays the standing height; in the air `hitHeight` is the standing height even with Down held. The Moth Usher's lowest dive (box bottom 0.7 KL) is 0.025 KL above a ducked head, so a ducked pair on the floor now passes under it (test 103) and a standing pair is still hit; the moth was not retuned. Set-down: while a cube is carried, a fresh Down press (Down let go at least once since the lift, so the lift's own hold does not drop it), grounded and not running, after `throw.setDownMinCarryS` 0.25 s of carry (PLAYTEST), sets it down `throw.setDownAheadKL` 0.9 KL in front of the facing (on the pair if a solid is there) as a loose cube that settles on what is below; it is not lifted again for `rescoopLockS` 0.5 s. Throw on the same step wins; a thrown cube is not set down by Down. Event `setdown`. A pair that keeps Down held after the lock lifts the cube again (a duck over it lifts it). Tests 100 to 103.
- **Tests 84 to 90:** section order and night-lights, three ribbons and none on the saucers (84); the lid (time function, standing hit, ducked pass, a full jump head-on hits at every takeoff step) (85); the saucers (86); the cup ribbon (87); the tin (88); the spice-rack ribbon and the route's two ribbons (89); the Old Sack turn (90). `tests/route1.json` was re-recorded (30,834 steps; the bot stops and ducks while the lid passes, `lidReach` 4 KL in `record-route.js`, pounces the tin twice planted and hops once on the cup rim); cogs 52, ribbons 2, hits 2 (pour, flour), 0 restarts.

### Cold tea pit, sugar-cube raft, sugar surface verb (V3e)

Design v3 Twist: the Teacup rings and tips as you walk its rim; you drop into cold tea onto a sugar-cube raft that dissolves in 6 s. Rule 7: sugar runs at 0.6x and sinks the feet 40, no surface cuts a jump below 272 or speed below 0.6x. Numbers are `level1.raft` in `tuning/tuning.json`: `dissolveS` 6.0, `speedMult` 0.6 and `sinkPt` 40 are design v3; `reformS` 3.0, `bedTopKL` -1.2, `topKL` -0.2, `thicknessKL` 0.6 and `teaLevelKL` -0.45 are PLAYTEST.

- **The pit.** The floor stops at x 332.4 and starts again at 340. Between them the kind `teabed` is a solid bed at y -1.2, drawn pale aqua `#bfe8ee` with an ink surface line and a wavy tea line (never pure white). It is `floorLike`, so `BB.state().ahead` does not list a gap and the bot's long-gap logic is not triggered. Falling in costs nothing (no hit, no restart). The way out left is a rise of 1.2 (under the jump apex 1.84); the way out right to the first spout is 2.0 (over it), so the pair can climb out to the left but never to the spout from the bed.
- **Why 332.4 and not 331.** A full jump from the last floor of a 331 edge reaches only x 333.04 at rim height, but the rim needs a centre of at least 333.6 (body half width 0.4 and rim start 334). With 332.4 the rim jump window is takeoff x 331.86 to 332.76 (0.9 KL, about 0.32 s) and the left sky for climbing out is x 332.8 to 333.6.
- **The raft (`raft`).** A solid ledge, x 336.2 to 339.8 (3.6 KL), top -0.2, 0.6 thick. Its left 1.2 KL sits under the cup (the head 1.15 is over the cup's bottom 0.2), so the standable span is about x 337.8 to 339.8, and from the bed it cannot be reached from the sides at all: the cup bonks any jump under it. The raft is reached only by dropping off the rim's right end. The first stand (grounded, body overlapping, feet on the top) starts the dissolve and fires `raft` `{state:'stand'}`. After `dissolveS` (720 steps counted from that stand, whether or not the pair stays) it sets `solid` false, state `gone`, and fires `{state:'gone'}`. `reformS` after that, and only once the pair's body box is clear of the raft's box, it forms again (state `whole`, fires `{state:'whole'}`), so a pair left standing in the tea where it was waits. The raft does not use `hidden` (hidden entities are never stepped). All its fields live on the entity, so checkpoint snapshots restore it whole.
- **Draw.** Six sugar cubes. Each shrinks to a quarter and fades to pale aqua as the dissolve progresses, eating away from the left; a tea overlay is drawn over the bottom of the raft. No new sprites and no new sounds were added: there is no raft sfx and no raft caption key.
- **Surface verb engine hook.** `E.slow(f, sinkPt)` (next to `E.slick`), called from a kind's `step`: the plain-run top speed is multiplied by the smallest `f` set this step and `S.sink` takes the largest `sinkPt`. Both reset each step, so a kind has to call it every step. The jump, coyote, buffer and flutter are not touched (the 272 floor of Rule 7 is not approached because sugar does not cut the jump at all). The sink is drawn only: `drawPlayer` translates down by `sinkPt * PT` KL when `S.sink > 0`, and `player.y`, the collision box and the hit box do not change. The raft is the only user. Porcelain friction (the teacup rim) is not built.
- **Test support.** `BB.state().player.sinkPt` is the live sink (0 off sugar). `BB.restartAtCheckpoint()` (test mode only) runs the same restore a hit-restart does (`restoreCheckpoint('hit')`) and returns true, or false outside test mode or with no checkpoint.
- **Route.** `route1.json` was re-recorded (30,834 steps, clears at 30,833 in the test 97 chain): the bot hops from the last floor to the rim (`pitTrig` 0.4), runs off the rim onto the raft, waits on it and goes to the spout; the pit crossing takes about 2.8 s (under the 8 s the design allows). Cogs 52, ribbons r1 and r2, no restarts. Routes 2 and 3 were not touched.
- **Tests.** 104 layout (bed solid, rise 1.2 and 2.0, not a gap, raft box, tuning numbers); 105 the dissolve is 720 steps after the first stand within one step, the pair falls into the tea, the raft stays gone while the pair stands in its box and forms the moment the box is clear, and re-forms 3 s after it went when nobody is near; 106 sugar speed 0.6x on the raft and 1.0x off it, sink 40 pt on the raft and 0 off, same jump apex; 107 the crossing (rim, raft, spout, 0 hits, 3.5 s) and a pair in the bed cannot reach the spout but climbs out left; 108 a night-light restart puts the cup (tipped) and the raft (dissolving) back. Tests 84 (the fifth night-light stands on the spout), 87 (the cup hop takes off from the last floor) and 96 were updated for the geometry. The new tests hide the moths (their triggers are all behind the pit, so a run that starts at x 326 sets them all off).

### Level 1 finale gaps (open, none hidden by a test)

- **The collision box is not resized to 70 / 85 percent.** Design v3 Spec v3 Size ("Collision box 70% of the drawn width, 85% of the drawn height; ducking halves the height") is built only for the duck: the ducked hit box is half the standing height (done, below). The 70 percent width and 85 percent height (`body.heightKL` 1.35 to 1.1475) are NOT built: they would shift every hazard, the camera and every test that reads `player.height`, so they are an owner decision to take as their own task.
- **Not built from design v3 beat 3:** no swinging cups (the tipping teacup stands in for the highest one and carries r1) and no scale moment (the whole dresser). The teacup only rings and tips. The cold-tea pit, the sugar-cube raft and the sugar surface verb are built (next section); the porcelain friction of the teacup rim is not.
- **Spice-rack ribbon (V3d).** r3 opens from the save once Level 2 is cleared (the flag `spiceRack`, set at run start); a first play still cannot take it. The route runs on a clean save and takes two of three ribbons.
- **The duck is the only way past the lid.** A pair that meets it from behind or in front has to duck or wait out of its span; nothing else clears it (a jump's feet top out at 3.24, under the band's top at 3.6).
- **The middle pour is passed over, not jumped:** the saucers are the main route and the pair leaves the top step over the pool, so on the usual route only `pour1` and `pour3` hurt.
- **All finale numbers are PLAYTEST guesses** (lid speed, span and size, saucer rise and tread, the night-light position); v3 gives none of them. The pacing around the finale was not retuned.

#### Design questions for the owner

1. Pour2 is a playtest question: should it sit on the main route? Now the saucer stack is the main route (design v3: "its pour a waterfall you climb on stacked saucers") and the pair leaves the top step over pour2's pool, so pour2 never hurts. Options: leave it, move the pool under the stack's far side, or make the climb optional.


### V3d layout pass (render and UI only; no gameplay change)

- **Short-view HUD rule.** A view under `hud.shortViewBelowPx` (430 CSS px) takes a compact Cogs panel (ribbons and Purr pips share a row), y 2 to 66, so it clears the lid band, the flour discs and the cup bow; taller views keep y 2 to 94. The Ol' Crackle bar is held `hud.clearGapPx` below the panel (same x and marks); the phase 3 knots draw after the panel through a per-kind `overlay` hook. Discs under `touch.short.belowViewHeightPx` take `touch.short.scale` (0.6, none under 44 px) so Throw and Headbutt clear him at 844x390; the v3 numbers in `touch.buttons` are untouched. All PLAYTEST. The Cogs panel text (label and counts) draws after the overlays with a 3 px ink outline, so no knot hides it (rect `hud-label`). Test hook: `BB.state().layout` ({cardLabels, rects: hud and crackle-hp, order}).
- **Level 3 knot tops are above the view at 1280x600.** The knots stand at 3.9 to 5.0 KL and the view top is about 4.93 KL above the floor, so the top knot (centre 5.05 KL) is mostly off screen. This is a camera gap (the frame is height-locked); the camera was not changed in this pass.
- **Saucer art (recorded, not changed).** The saucer steps tile a shelf sprite across the collision box and clip it at the box, but the boxes are 0.3 to 3.6 sprite widths wide (saucer2 shows 0.29 of a tile), so the right edge is cut hard. This is the stand-in art against the box (see the shelf-plank stand-in gap); a fix needs a box change or art in the box proportions, so the draw was left alone.
- **Old saves keep stale Level 1 ribbon ids.** Old r2 and r3 changed meaning in V3c (now the cookie tin and the spice rack), so a local playtest save made before it should be reset (`?reset=1`).
- **The r1 bow at 844x390 is visible in the current build.** At the start frame (player at 331, 30 steps, no input) test 96 pins it at x 625 to 679, y 104 to 158 CSS px, clear of the panel bottom at 66; r1 has no hidden flag. The teacup shot (x 372 to 422) is a later frame, after Button has walked right. The v3c shot that lacked it was not reproduced, so no cause is claimed.
- **Cogs panel text is a second pass.** The panel background, bars and icons draw in `drawHud`, the knots after it, and the text (label, cog and ribbon counts, cream with a thin ink outline) in `drawHudText` after the overlays (`order`: world, hud, overlay:l3knot, hud-text, card), so a knot never hides a word.

### Act I whole-act check (tests 97 and 98; no gameplay change)

- **Chain.** Test 97 plays Level 1, clicks Next, plays Level 2, clicks Next, plays Level 3 (title, freed, cut and act-end cards in order) and clicks Continue back to the menu, in one page and one save, each level by its own recorded route. The clear step of each level equals the level alone (replay step index 30833, 21814 and 27009 after the V3d route3 re-record; tests 17, 70 and 80 print 30834, 21814 and 27009 because test 17 counts steps taken). Test 98 checks the save rows for Levels 1 to 3 (cleared, best cogs, ribbon ids) equal each level alone (Level 1: 52 cogs, r1 and r2; Level 2: 33 cogs, none; Level 3: 29 cogs, r_nobells), Level 4 still reads as soon, and `?level=4&unlock=all` falls back to the title. Routes: `route1.json`, `route2.json`, `route3.json`, unchanged.
- **Design against build, Act I** (V3d: the owner accepted the design's phase split and the spice-rack ribbon, and accepted 7 of 9 ribbons for now):

| Item | Design v3 | Build | Result |
| --- | --- | --- | --- |
| Ol' Crackle hit points | 2,400 (design-v3.md:551) | 2,400 (tuning.json:551) | matches |
| Crackle phase split | 35 / 35 / 30 percent (design-v3.md:551): phases switch at 1,560 and 720 | `phase2Frac` 0.65 and `phase3Frac` 0.30 switch at 1,560 and 720 (tuning.json:552-553); route3 re-recorded, test 76 checks the numbers | matches |
| Old Sack and the Ladle | 750 each (design-v3.md:557, 622, 639) | 750 each (tuning.json:449, 530) | matches |
| Ribbons per level | 3 (design-v3.md:366) | Level 1: 3 placed (level1.js:483, 490, 519); Level 2: 2 (level2.js:638, 649); Level 3: 2 (level3.js:640-641): 7 of 9 in Act I | accepted for now (owner). Left as they are because the design gates them to later levels or unbuilt content: Level 2's wine-glass ribbon needs Brother Toss, after Level 11 (design-v3.md:641), and Level 3's third is the Expert ribbon (design-v3.md:655), and Expert is not built |
| Level 1 ribbon r3, the spice rack | reachable after Level 2 (design-v3.md:624) | gate `spiceRack` is set at run start once the save shows Level 2 cleared (game.js buildRun, level1.js:519); test 99 | matches |
| Length | Level 1 about 4 minutes (design-v3.md:610); Level 2 about 4.5 minutes (627); Level 3 1:49 clean (644) | recorded routes 257 s (30,834 steps), 182 s, 225 s (27,009 steps) | Level 1 is inside the Stage window of 4 to 5 minutes (563); Level 2 is short of a Climb's 4.5 to 6 minutes (564); Level 3 is a bot run with cards and a first-take fight, not a clean 1:49 |

## Level 2 · Sink or Swim and the Ladle (V3a, design v3 "Level 2")

A Climb: `lengthKL` 218, `clearMinY` 30 (the exit needs height as well as x), `camera: {climb: true}`, the horizontal Hush is off (`hush.off`; the grey fog here is the rising suds). A diagonal staircase of pads, four landings, then the arena. Gun: the Toothpick Crossbow. Numbers: `combat.crossbow`, `combat.l2` and `combat.ladle` in `tuning/tuning.json`.

- **Introduce.** Plates ring (`cup-ring`) when stood on. A wide gap at x 26.4 to 29.6 needs Bobbin leading and a Flutter; after 2 failed tries a chalk Swap glyph shows (no text). A burnt crust (Button's dash) blocks pad 5; Bobbin's Tail-Spin is replaced by Flutter (see gaps).
- **Develop.** Landing 1 holds the webbed toothpick jar: a coral pounce gives the Crossbow (65 rounds). Bolts: 12 damage, 2.6 a second, pierce 3, home bonus 2x on Dust Bunnies and Usher snipers, EX Splinter Bolt 70 (1 pip, pierces all). Bolts that hit the sponge lodge as solid pegs for 4 s (pool of 6, newest replaces oldest). Forks jab on a beat, bubbles lift, Ushers wind up 0.6 s then fire one slow bolt.
- **Twist.** Inside the Glass: a render-only scale warp of 3 s (flag `warp`), SIMPLE VERSION. Then the Drip: a drop falls (a hit), its crown splash bounces the pair 1.4x a jump apex. Cracked tiles fall 0.5 s after standing and return after 5 s.
- **Finale.** Grey suds start 9 KL below the pair at x 133.4 and rise 70 pt/s (0.378 KL/s) up to the tap (y 33.0); a touch costs a bell and pushes the pair up 200 pt. Pause the Hush freezes them. Drips fall on the way.
- **Ladle (750 HP).** Swings like a bell (contact costs a bell), flings suds in arcs. Weak to the Toothpick (x1.25); the first bolt pins the handle: a 2 s stagger, once. At 50 percent the tap slams open: ladle-turn, then a jet sweeps the ledge every 3.6 s (1 s shake first); it must be jumped, the Headbutt Dash's 0.10 s dodge does not slip it (`hit` option `ignoreDodge`). Freed, the Ladle bows into a 12 KL bridge (walkable, stays).
- **Ribbons.** r1 under the sponge roof between two burnt crusts (needs the dash). r2 on a high pad reached by a Flutter (this stands in for the coral knot behind the soap dish, see gaps).
- **PLAYTEST guesses (not in design v3, marked in `tuning.json`):** Dust Bunny HP 12, Usher HP 24 and fire interval, fork beats and out time, drip fall and splash time, bubble speed, fling timings and arc, jet 7 KL/s by 2.0 by 0.9 KL (tuned so a plain jump clears it and the dash cannot), stagger 2 s, the pad pitch and heights.

### Engine additions (V3a)

`E.launch(hKL)`, `E.option(name)`, `E.event(type, data)`, `E.jumpApexKL()`, `E.bells()`, `E.slow(f, sinkPt)` (V3e); `E.hit(scripted, why, {ignoreDodge})`; level fields `clearMinY`, `camera.climb`, `hush.off`; solid field `oneWay` (a Climb pad: passable from the sides and below, landing from above only; shots pass through); `BB.start` opt `startY` (test mode). Test-mode hooks: `BB.ent(id)` (a copy with all kind fields), `BB.entIds(kind)`, `BB.giveGun(id)`, `BB.poke(id, patch)`. Nine `caption.sfx.*` keys (crossbow, peg, jet, splash, bubble, tile, ladle, fling, tap) are in all 7 languages (non-English state needs_review); the new sound names alias existing mp3s.

### Level 2 gaps (open, none hidden by a test)

- **Tail-Spin is not built.** Bobbin's Tail-Spin teaching beat uses Flutter.
- **Bobbin Breakaway is not built.** The coral-knot ribbon behind the soap dish is relocated to a high pad reached by a Flutter (r2).
- **The wine-glass ribbon is left out:** design v3 puts it after Level 11.
- **Inside the Glass is a render-only 3 s scale warp**, not a real lens through a tumbler.
- **Shorter and thinner than the design:** the recorded route clears in 182 s (design: about 4.5 minutes), the climb is a diagonal staircase, not a zigzag, and there are about 20 enemies (design: about 45 kills). The Ladle swings in the background twice, as designed.
- **The route skips both ribbons and has one restart** (a Dust Bunny hit near x 128). The dash-only ribbon r1 is placed but not routed.
- **No real Crossbow art or audio.** Drawn procedurally; sounds alias existing mp3s.
- **Every HP and timing listed under PLAYTEST above is a guess.**

## Level 3 · Toast of the Town and Ol' Crackle (V3b, design v3 "Level 3")

A Stage, `lengthKL` 340, Hush off. Entered through a title card that doubles as the Pocket pick (flick, Pepper Mill or Toothpick Crossbow; the pick sets the opening gun, `BB.state().pocket`). Layout anchors (`window.BB_L3`): arena x 205 to 311.6, pit from 322, golden slice (12 KL wide) over the shaft at the end. Numbers: `combat.crackle` in `tuning/tuning.json`, 2400 HP, phases at 1600 and 800.

- **Phase 1, Popping Mad.** Three slots in the toaster glow 0.8 s, then fire a volley of mortars (flight 1.3 s, blast 0.95 KL). A cube thrown into a lit slot, or an EX, jams it: Crackle is stunned 2.0 s. Three jams in one volley set the `jam3` flag. Pepper into the vent makes him sneeze once per phase: 1.2 s stall and the next move is skipped (event `crackle-skipped`). Flick and Pepper shots never jam.
- **Phase 2, Hot Pursuit.** A pursuit: a whip every 4.2 s (0.9 s tell), a timer wall at 4.4 KL/s, butter pats (`E.slick`, speed-change rate x0.2 on the pat). Ends at the phase floor.
- **Phase 3, The Lever.** Burners 1, 2, 3 light in turn (glow 0.8 s, heat 2.4 s, gap 0.3 s). The crumb tray rises 2 s after the burners and shields him; a carried cube lowers it. Egg cups rise and block ground shots from about x 312.5; three knots (jar-lid wall) hold the lever.
- **Freed.** hp is clamped to the phase floor until the phase ends, so the switches fire at exactly 1560 and 720. The Freed card (2.4 s, no skip) then shows, the slice becomes a standable floor over the shaft (tested with a hidden-slice control), and the exit follows the cut card (4 s, or a press after 0.5 s) and the act card.
- **Ribbons (3 in the design, 2 built).** Revealed at Freed: `r_nobells` if no bell was lost, `r_jam3` if `jam3` was set. The Expert ribbon needs Expert, which is not built.
- **Cards.** `BB.state().card` is `{kind, frame, sel, options}` (`title`, `freed`, `cut`, `act`) or null; `BB.state().pocket` is the pick. Test hook `BB.givePips(n)` banks Purr pips in test mode only. `BB.state().layout` reports where the last frame drew the card labels, the Cogs panel, the Crackle bar and the draw order (CSS px).
- **PLAYTEST guesses (not in design v3, marked in `tuning.json`):** phase thresholds, volley spacing, mortar flight and blast size, whip and timer timings, burner times, egg-cup rise, knot damage, tray timings, cube respawn.

### Level 3 gaps (open, none hidden by a test)

- **The Expert ribbon is unreachable.** Expert is not built; only two ribbons exist.
- **The bot route takes about 3.75 minutes, not 1:49** (`tests/route3.json`, 27010 steps, clears at step 27009, 225 s: re-recorded in V3d for the 35 / 35 / 30 split; re-record with `record-route3.js` after any Level 3 timing change). The re-recorded route takes no hit, so it earns `r_nobells` at Freed (test 81 follows the hits it took).
- **All three knots fall to one dash.**
- **Retry cannot change the Pocket;** the pick is made once on the title card.
- **Cards are drawn on canvas,** so VoiceOver cannot read them (menus milestone M9).
- **Boss music is a stand-in.**
- **The Mother's-tail stripe is a placeholder card.**
- **The unlock paywall is a later milestone.**
- **The Hush is off on Level 3.**
- **An EX only jams from a jump close to him.** From the floor the pepper cloud is centred 0.57 KL up, under the 0.9 KL slot band. Owner decision: move the band or the cloud.
- **The phase 3 sneeze cancels the tray rise, not a volley.** Pepper range (about 3.2 KL) means those shots are reachable only from the burner area.
- **Freed floor:** tested for real through the route replay (no fallback needed).
- **HP and every timing not in v3 are PLAYTEST guesses.** Art is procedural.
- **The HawkScan scan was not run** (no key, no running target).

## Controls

| Action | Keyboard | Gamepad | Touch (landscape) |
| --- | --- | --- | --- |
| Move (walk, run) | Left / Right (hold): always run | Left stick X: under 0.5 walks, from 0.5 runs | Floating stick on the left 40 percent of the screen: the ring (64 px radius) appears where the thumb lands; a push under half the radius walks, past it runs; lift to stop |
| Jump (tap, hold for height) | Space, W or Up | A | Jump disc, 110 px, nearest the thumb in the bottom-right corner |
| Special (Headbutt with Button leading, Flutter with Bobbin leading) | Z or E | B | Special disc, 90 px, above Jump. Its label follows the leader (`move.headbutt`, `move.flutter`). Where the level has no such move it stays shown but inert, with a dashed edge |
| Purr Dash (needs a full Purr meter) | C or K, hold Q or Shift for 0.3 s, or Q + Z | Left shoulder (index 4), or Right shoulder + B | No disc of its own: hold the Swap disc for 0.3 s (the Swap disc gets a double ring when the meter is full), or Swap with Special |
| Throw / scoop | X or J | X | Throw disc, 90 px, left of Jump (mirrored in the left-handed layout). Pressed, not released |
| Lob | X + Up | X + stick up | Push the stick up, then Throw |
| Throw down (in air) | X + Down | X + stick down | Push the stick down, then Throw |
| Pounce (in air) | Down | Stick down in air | Push the stick down in the air |
| Swap | Q or Shift | Right shoulder (index 5) | Swap disc, 70 px, at the top of the arc |
| Pause | Esc or P | Start | A small 44 px HUD square in the top-left corner (top-right in the left-handed layout), not a disc |

The four discs (Jump 110, Throw 90, Special 90, Swap 70 CSS px; my reading of the v3 point sizes, 1 pt = 1 CSS px) are brass, flat 40 percent opacity, in an arc around the right thumb; positions are in `tuning.json` touch.buttons. There are no swipes: a drag on the right does nothing (test 40). The keyboard and the gamepad map to the same four verbs (test 59). The old Purr Dash disc and the 0.55 opacity cooling dim are gone; the cooling cue is a dashed edge.

- Purr Dash is on a single button as well as the chord and the Swap hold (audit "Input conflicts": allow it beside the chord), so a player with one free thumb can reach it. The chord is Special pressed while Swap is held, or both pressed on the same step. Special pressed first has already fired its move, so Special-then-Swap is not a chord: a Swap pressed on top of a held Special is a plain Swap (leader changes, no dash, meter kept; test 49). Use the Purr button or the Swap hold.
- The Swap disc shows a double ring when the meter is full and a solid halo while the dash runs. No assist hides a disc.
- Left-handed layout (touch and on-screen labels): mirror every touch zone left to right.
- Touch targets at least 44 px CSS. All tap zones inside the safe area.
- Audio unlocks on the first tap or key press (browser rule). The title says "Tap to start" through `BB_t`.
- Movement is manual, so there is no one-thumb or auto-run assist. It was removed (`oneThumb`, `settings.one_thumb` and its control are gone; an old save that holds `oneThumb` loads and drops it, test 57).

## Options (accessibility, CLAUDE.md required)

Reachable from the title, the main menu and the pause menu. Back returns to the screen that opened it. Each item is a toggle or cycle, labelled with a `settings.*` string. Every change is saved (see Save).

- Game speed 100%, 75%, 50%. Implemented by stepping fewer fixed steps per real second (`BB.tickSeconds`). Music `playbackRate` scales with it, with `preservesPitch` on. dt never changes.
- One extra hit before restart.
- Auto-aim for throws.
- Pause the Hush (freezes it in place).
- Hazard outlines (thicker ink around hazards).
- Reduce flashing (no full-frame flashes, no pulsing). Off by default; the user chooses.
- Reduce shake. Level 1 has no shake; the iris-out is a wipe, not shake.
- Sound captions. When an SFX plays, show its caption text from the catalog.
- Left-handed layout.
- Easy run (assist) is a Controls-task item: a touch aid for holding run. Not built.

Assist never locks ribbons, cogs, Gold Reel progress or the level-clear card.

## Screens and flow (multi-level shell)

DOM overlays in a 1930s cinema-programme style over the canvas: ink-blue panels, butter and gold, coral accents, inked and flat-coloured, painted line-free backdrops. Nothing is grey, including the locked state.

```
title -> main menu -> Play | Levels | How to play | Options
                         Levels -> level select -> gameplay -> pause (Resume, Restart, Levels, Options)
                                                        |
                         results card <-----------------+ (on clear)
```

- `ui` (title, menu, levels, help) says which screen shows while no run exists. While a run exists, `BB.state().screen` is `play`, `pause`, `options` or `clear`.
- **Title.** `btn-start` ("Tap to start") goes to the main menu and unlocks audio. `btn-options` is also on the title.
- **Main menu** (`screen-menu`): Play (`btn-play`), Levels (`btn-levels-menu`, label `menu.level_select`, "The House"), How to play (`btn-help`) and Options (`btn-options`).
  - Play starts the first level that is built, open and not yet cleared. If there is none it opens the level select.
- **Level select** (`screen-levels`, back `btn-levels-back`): grouped by Act, in house order (Act V at the top, Act I at the bottom; inside an act, levels run 1, 2, 3 left to right). One card per level, `btn-level-N` for N from 1 to 15. A card is a `<button>`, `disabled` unless it is open. It shows the Act title card, the level title, a cleared mark, best cogs, and Lost Ribbons found 0 to 3 as three slots. It has `data-state`, `data-cleared`, `data-best-cogs`, `data-ribbons` and `data-level`.
  - `soon`: not built. Dashed card, "Coming soon" (`levels.soon`). Wins over locked.
  - `locked`: built, but the level before it is not cleared. Lock shape in dim ink-blue (`levels.locked`). Not grey.
  - `open`: playable. Gold card.
- **Pause** gains a Level select button, `btn-levels` (label `pause.map`), which leaves the run for the level select. Options opened from pause return to pause.
- **Results card** (`screen-clear`): see below.
- **How to play** (`screen-help`, back `btn-help-back`): one screen, three columns, keyboard, touch and gamepad, plus a goal line. Each body is one catalog value (`help.keyboard.body`, `help.touch.body`, `help.gamepad.body`).
- Back and Escape: Escape closes options, or goes from the levels or help screen back to the main menu. During a run it is still the pause key.
- `btn-options` and `btn-levels` are each one DOM element that moves between screens, so a test finds exactly one visible at a time.
- Keyboard: Enter activates the focused button; the first button of each screen takes focus when the screen changes. Gamepad cannot drive the menus yet (Known gaps).

Per-level lookups (nothing Level 1 specific stays in `game.js`):

- Tempo: `beat.bpmByLevel` in `tuning.json`, `S.beatS = 60 / bpm`. `BBENG.E.beatS()` gives it to level kinds. Level 1's cups swing on `cup.swingBeats * beatS`.
- Music: the level's row in `levels-meta.js` for the loop, the boss cue and the shared cues (`level-clear-jingle`, `retry-jingle`, `the-hush-ambient-loop`). A level file may override with `music: {main, chase, clear, retry}`.
- Hush: a level with `hush: {chase: false}` never starts the chase.
- Name: `level.N` in the catalog, from the meta row.
- A level is playable only when its meta row has `built: true` and its file registered `BB_LEVELS[id]`.

## Results card

- Shown on clear. The Level 1 flow is unchanged up to the card (the iris-out, then the card).
- Rows, each a label and digits (test ids `results-cogs`, `results-ribbons`, `results-time`, `results-hits`): cogs found out of the total, Lost Ribbons found out of 3, time, hits. Time is minutes and seconds from the sim clock (`S.simT`), not wall time, so pause and game speed do not change it. A "new best" line (`results.new_best`) shows when this run beat the saved best cogs or the saved best time. A ribbon found for the first time is saved (and flagged as `newRibbons` in `BB.state().results`) but does not by itself show the line. The line never shows on the first clear.
- Buttons:
  - `btn-next` (Next level): shown, and `btn-continue` hidden, when the next level is built and open.
  - `btn-continue` (Continue): shown instead when there is no next playable level. It goes to the main menu.
  - `btn-levels` (Level select): always shown.
  - `btn-retry` (Retry): always shown. It starts a fresh run of the same level with the event log cleared.
- Pause's `btn-restart` is unchanged in behaviour: it restarts the current level (`S.L.id`) from the pause menu.
- The card's data is `BB.state().results`: `{level, cogs, cogTotal, ribbons, ribbonTotal, ribbonIds, timeS, hits, restarts, firstClear, newBestCogs, newBestTime, newRibbons, nextLevel}`. It is null unless the card is up.
- Writing the clear to the save happens once, when the card appears.

## Save

- Key `bb.save.v1` in `localStorage`. JSON:

```json
{
  "version": 1,
  "levels": { "1": { "cleared": true, "bestCogs": 19, "ribbons": ["r1", "r2"], "bestTimeS": 148.32, "hits": 0 } },
  "options": { "gameSpeed": 1, "extraHit": false, "autoAim": false, "pauseHush": false, "outlines": false,
               "reduceFlashing": false, "reduceShake": false, "captions": false, "leftHanded": false }
}
```

- A level row exists only after a first clear.
- Merge on every clear: `cleared` is sticky, `bestCogs` is the larger, `ribbons` is the union of ids, `bestTimeS` is the smaller, `hits` is the fewer. A worse replay changes nothing. Assist options never lock a reward.
- Unlock: level 1 is always open. Level N opens once level N-1 is cleared. One at a time, in order.
- A missing, unparsable, wrong-version or hand-edited save loads as the defaults. Unknown keys and bad rows are dropped one by one. If storage throws (private mode, quota), the save lives in memory for the session and nothing crashes.
- Options persist between visits under `options` and are applied at load. Only a known key with a boolean, or a `gameSpeed` from `tuning.json` `options.gameSpeeds`, is accepted.
- **Test mode never reads or writes the real save** unless the test passes `save: true` to `BB.start`. A plain test-mode start uses an in-memory save. It starts with default options if the options in force came from the real save; options a test sets itself with `BB.options(...)` are kept.
- The schema is mirrored for the Swift `SaveStore`; see `docs/BROWSER-TO-SWIFT.md`.

## URL parameters

| Parameter | Behaviour |
| --- | --- |
| `?level=N` | Starts level N directly. N must be a plain whole number, the level built, registered and open (or `unlock=all` on). Anything else falls back to the title, quietly, with no console error. |
| `?unlock=all` | Every built level is open for this session. Never written to the save. Unbuilt levels stay "coming soon". |
| `?reset=1` | Clears the stored save and its options, then removes the parameter from the address bar (`history.replaceState`) so a reload keeps what is saved after. |

They combine: `?reset=1&level=1`, `?level=2&unlock=all`. `?touch=1` is unchanged.

## Colour and art rules (CLAUDE.md readability)

- Everything touchable is inked (black or dark outline) and flat-coloured. Backgrounds are painted and line-free (soft gradients or texture, no ink lines).
- Grey is only the Hush. No grey props, cups, outlines or UI in Level 1. The pause overlay dims the scene with deep ink-blue, not grey. Placeholder cups are tinted, never grey.
- Water, suds and steam are pale aqua, never pure white. Level 1 has none; if any appears, use pale aqua.
- Hazards never rely on red versus teal alone. Use shape, outline or motion too.
- Button: ginger-orange body, cream muzzle and belly, charcoal-black paws, forest-green bandana, small gold bell.
- Bobbin: creamy-white fur with a thick ink outline, red bandana, silver sewing thimble on head.
- Sprites are cut from the reference sheets and listed in `tools/art_manifest_*.json`. Each is drawn render-only: fitted to the object's existing collision box and bottom-centre anchored, with no collision size, position or timing change. Where the proportions do not fit, the sprite is drawn anyway and listed under Known gaps.
- When only one kitten has a sprite in a pose (glide, flutter, leap, throw), the partner is drawn behind it, so the pair never vanishes.
- Key art 05 is used only as the window backdrop, with the painted kittens and sill plate removed. No other key art is a sprite.
- Dust bunnies are tinted warm dust tan, not grey. The reference is grey; grey is only the Hush.
- Palette reference: dusty rose wall glow, teal shelves, butter-yellow accents, moonlight and the pilot light (design.md, Level 1 "Look").

## Localization (CLAUDE.md)

- Every player-facing string comes from `BB_t(key)`, generated from `localization/Localizable.xcstrings`.
- No string literal may reach the player. Labels, captions, card text and HUD all go through `BB_t`. A missing key throws.
- New keys are added to `localization/Localizable.xcstrings` (the source of truth). For a key the playtest needs, add the English value under `en` with state `translated`. Add the other six languages with the English value and state `new`, so translators see it in Xcode. List every new key in the report.
- The playtest runs English only for now. Other languages are M9 work.
- Exception, the multi-level shell: its 18 new keys (`menu.play`, `menu.help`, `levels.locked`, `levels.soon`, `levels.cleared`, `act.1.label` to `act.5.label`, `results.hits`, `help.goal`, `help.keyboard`, `help.touch`, `help.gamepad`, `help.keyboard.body`, `help.touch.body`, `help.gamepad.body`) carry real translations in all seven languages (en, ja, ko, de, fr, es, pt-BR), state `translated`, none marked for review. The six non-English sets are first drafts. A native speaker should read them before release. Test 31 checks all seven languages are present for these keys.
- Exception, Headbutt and Purr: 5 new caption keys (`caption.sfx.headbutt` "[whoosh]", `caption.sfx.smash` "[crunch]", `caption.sfx.purr_full` "[purr swells]", `caption.sfx.purr_dash` "[golden whoosh]", `caption.sfx.refuse` "[Bobbin mews]"), added after `caption.sfx.door`. English is `translated`; the other six languages carry the English text with state `new`, per the rule above, so translators see them. The three `help.*.body` values were also rewritten in all seven languages (state `translated`, same 7 lines) so the Special line names Headbutt for Button and Flutter for Bobbin, and the Swap line adds Purr Dash. Those translations are first drafts like the others. The labels `move.headbutt`, `move.flutter` and `move.purr_dash` already existed. Test 41 checks the caption keys in all seven languages.
- The text guard (test 18) shapes the UI: numbers and the time are digits only (time is minutes and seconds in separate digit pieces with a drawn colon), lock, tick and cog marks are drawn shapes, a help body is one whole catalog value shown with `white-space: pre-line`, and there are no `%d` keys.

## Test hook (`window.BB`)

The engine exposes a deterministic API so tests do not depend on wall-clock time. A test never touches `game.js` internals.

- `BB.start(levelId = 1, opts?)` starts a run from any screen. `opts` may set `testMode: true` (see below), `apexFloat: true|false`, `save: true` and `unlockAll: true`. `apexFloat` overrides `jump.apexFloat.enabled` for that run in any mode, because `BB.tuning` is frozen and the owner needs to compare both. Test 3 uses it for the float-OFF case. `save: true` makes a test-mode start use the real `localStorage` save (otherwise test mode uses memory only). `unlockAll: true` is the test form of `?unlock=all`. `startX` (test mode only, a number of KL, clamped to the level) begins the run part-way along the level with the Hush placed behind it and the checkpoint there; the Headbutt and Purr tests use it to reach a station without crossing the ones before it. It is ignored in live mode. In live mode `BB.start` uses the real save and the URL's `unlock=all` setting.
- `BB.advance(frames)` runs fixed steps synchronously. Returns the state.
- `BB.tickSeconds(s)` runs the real-time accumulator for `s` seconds at the current game speed. Use it to test the speed assist.
- `BB.setInput(obj)` sets held actions: `{left, right, down, up, jump, special, throwBtn, swap, pause, purr}`, each boolean, plus `axisX` and `axisY` in [-1, 1]. `axisY` is stick Y, positive is down; digital Down sets `axisY` to 1 when `axisY` is not given. Pounce and throw-down thresholds read `axisY`. `axisX` is the stick, and it is the horizontal input: its magnitude gives walk or run (see Movement). The `left` and `right` booleans map to a full stick (-1 and +1) and are merged with `axisX` by the largest magnitude, and `setInput` merges partial objects, so a mask persists until a test clears it. A test that wants the pair to move must hold Right or an `axisX`: no input stands still.
- `BB.state().screen` is `title`, `menu`, `levels`, `help` or `options` when no run exists (`options` whenever the options overlay is up), and `play`, `pause` or `clear` in a run. `level.id` is null and `player` is null when there is no run. `BB.state().results` is the results object while the card is up, otherwise null.
- `BB.levels()` returns one row per level 1 to 15: `{id, act, titleKey, music, boss, bpm, lengthKL, built, unlocked, playable, state, cleared, bestCogs, ribbons, bestTimeS, hits}`, where `state` is `soon`, `locked` or `open`. It reads the save in force.
- `BB.save.get()` returns a copy of the save JSON in force (the real one in a live session or with `save: true`, the in-memory one in test mode). `BB.save.reset()` clears its levels and options and returns the fresh copy.
- `BB.state()` returns `{t, screen, level:{id,length,moves:{headbutt,purr}}, player:{x,y,vx,vy,width,grounded,airtime,leader,together,fluttersLeft,dazed,apexY,apexT,facing,dir,gait,stick,skid}, hush:{x,active,gap,slack}, camera:{x,lead,facing,aheadKL}, cogs, ribbons, checkpoint, hits, held, thrown, options, events, ahead, purr, card, pocket}`. `card` is `{kind, frame, sel, options}` while a Level 3 card is up (otherwise null) and `pocket` is the Pocket pick (`flick`, `pepper` or `crossbow`).
  - `player.action` is `pounce`, `headbutt`, `flutter` or `none`. `player.headbuttsLeft` is the air Headbutts left this airtime (like `fluttersLeft`). `player.headbutt` is `{phase, frame, hits, lungeLeft, refuseFrames, cooldownFrames}`: `phase` is `none`, `lunge`, `hitstop` or `recover`, `frame` counts steps since the press (the press step is 1), `hits` is smashes and shoves in this Headbutt, `lungeLeft` is lunge steps still to run, `refuseFrames` counts down the Bobbin refusal, `cooldownFrames` is the steps still to wait before the next Headbutt can start (0: the next press starts one; it is 71 on the step a Headbutt starts with `repeatFrames` 72). `purr` is `{value, steps, banked, chain, full, dashing, dashLeftS, dashFramesLeft}`: `value` is `banked / steps` (0 to 1), or the remaining share of the dash while it runs. `input.purr` echoes the held Purr input.
  - Movement fields: `player.facing` is `right` or `left`, `player.dir` is 1 or -1, `player.stick` is the stick magnitude after the dead zone (0 to 1), `player.gait` is `idle` (stick 0), `walk` or `run` (the sticky walk-or-run state: run from 0.5, back to walk only under `run.stickReleaseThreshold` 0.4), and `player.skid` is true while the skid pose is drawn. `hush.gap` is KL between the front and the player and `hush.slack` is the Purr Dash push still banked on the leash. `camera.x` is the left edge in KL, `camera.lead` is the fraction of the view that lies to the left of the player (0.40 facing right, 0.60 facing left, 0.50 in a marked chase), `camera.facing` is the facing the frame has settled on, and `camera.aheadKL` is the KL of view ahead of the player. State read before the first `advance` shows x 0: the player is placed on step 1.
  - `player.together` is true while Bobbin rides Button. `player.width` is the body width in KL; the scoop box is 1.5x that. `held` is null or `{id, kind}`. `thrown` lists objects in flight as `{id, kind, x, y, vx, vy, distance}`, where `distance` is KL travelled since release.
- `BB.state().ahead` lists upcoming obstacles within 12 KL of the player, sorted by x: `{x, kind, width, top}` in KL. `kind` is one of `gap`, `hazard`, `ledge`, `wall`, `target`, `pickup`. Test bots use this field and nothing else from the engine.
- `BB.events` is an array of `{t, type, data}`, `t` in sim seconds. Types and data:
  - `sfx` `{id}`, where `id` is the catalog sound name, for example `kitten-jump`. Recorded even when audio cannot play.
  - `caption` `{key}`, `checkpoint` `{x}`, `cog` `{count}`, `ribbon` `{count}`, `restart` `{reason}`, `clear`, `pause`, `flutter`.
  - `hit` `{together, action}`, where `action` is `tumble` or `restart`.
  - `headbutt` `{x, air}`, `smash` `{id, kind, x, air}`, `shove` `{id, kind, x, air}`, `headbutt-bonk` `{id, kind, x}`, `headbutt-refused` `{reason}`.
  - `purr` `{why, chain, banked, value, step}`, `purr-chain-end` `{why, lost, banked}`, `purr-full`, `purr-dash` `{x, pushKL, hushFrom, hushX, durationS}`, `purr-dash-end`.
  - `throw` `{id, vx, range}`, `scoop` `{id}`, `bounce` `{height}` (KL, from pounce), `colour-ring` `{x, y}`.
  - Tests assert events, not sound output.
- `BB.options()` returns a copy of the options. `BB.options({k: v, ...})` merges and returns the new copy. Keys: gameSpeed, extraHit, autoAim, pauseHush, outlines, reduceFlashing, reduceShake, captions, leftHanded. `oneThumb` is not a key any more: setting it is ignored and a save that holds it loads without it.
- `BB.givePips(n)` (test mode only): sets the Purr pips banked, clamped to 0 to the meter size, so a test has an EX in hand without earning the pips. It returns true when it set them and false (and does nothing) outside test mode, with no run, or on a level without the Purr. Used with `BB.giveGun` and `BB.poke` to set a fight up (tests 74 to 76).
- `BB.restartAtCheckpoint()` (test mode only): restores the last night-light (or the start) the way a hit-restart does and returns true; false outside test mode or with no checkpoint. `BB.state().player.sinkPt` is the draw-only sugar sink in pt.
- `BB.tuning` is `window.BB_TUNING`, frozen.
- `BB.artReady()` returns a promise that resolves once every sprite in `art.js` has loaded or failed. A failed sprite keeps its placeholder. Test 20 awaits it before each screenshot.
- `BB.textLog` (test mode only, enabled by `BB.start(1, {testMode: true})`): every string that reaches the canvas or DOM text, wrapped at `fillText` and DOM text writes. The tests check each entry is a catalog value.
- `BB.recordInputs(true|false)`, `BB.recordedLog()` and `BB.replayInputs(log)`: deterministic input logs for the completability test. `BB.recordedLog()` returns an opaque JSON-serialisable object; the engine owns its format. Replay starts from the current run, one log frame per fixed step, and the held inputs are cleared when the log ends. The log object has a `frames` number: the count of fixed steps it covers. While a replay runs, `setInput` calls are ignored, so a replay is exactly its log.
- `BB.live(on)`: when off, the render loop still draws but does not advance the simulation. It is off by default in test mode (`testMode: true`) so tests drive time with `BB.advance` and `BB.tickSeconds`. Outside test mode it is on.
- `BB.audio()` returns `{music, playbackRate, sfxCount}`. `music` is the current track id (for example `act-i-kitchen-foxtrot`) or null. `playbackRate` is the music element's rate. `sfxCount` is the number of `sfx` events so far this run.
- Apex fields: `player.apexY` is the highest y (KL) reached in the current airtime. `player.apexT` is seconds since takeoff at that apex. Both reset on takeoff.

### DOM contract (`data-testid`)

Tests and the engine agree on these ids. Keep them exact.

| Id | Element |
| --- | --- |
| `game` | The game canvas (`<canvas id="game">`). |
| `rotate-prompt` | Portrait prompt. Shown by a CSS media query only. |
| `screen-title`, `btn-start` | Title screen and its "Tap to start" button. |
| `screen-menu`, `btn-play`, `btn-levels-menu`, `btn-help` | Main menu, Play, Levels (opens the level select) and How to play. |
| `screen-levels`, `levels-list`, `btn-levels-back` | Level select, its list, and its back button. |
| `btn-level-1` to `btn-level-15` | The level cards, with `data-state`, `data-cleared`, `data-best-cogs`, `data-ribbons`, `data-level`. |
| `screen-help`, `btn-help-back` | How to play card and its back button. |
| `screen-options`, `btn-options`, `btn-options-back` | Options screen, the button that opens it (title, main menu and pause; one element that moves), and its back button. |
| `screen-pause`, `btn-resume`, `btn-restart`, `btn-levels` | Pause overlay and its buttons. `btn-levels` is one element that moves between pause (label "Level select" from `pause.map`) and the results card. |
| `screen-clear`, `btn-next`, `btn-continue`, `btn-retry` | Results card and its buttons. `btn-next` and `btn-continue` are never both visible. |
| `results-cogs`, `results-ribbons`, `results-time`, `results-hits` | The four result rows on the card. |
| `touch-layer` | Touch overlay. Shown when `navigator.maxTouchPoints > 0` or the URL has `?touch=1`. |
| `touch-left` | Movement zone (left thumb). |
| `btn-jump`, `btn-special`, `btn-purr`, `btn-throw`, `btn-swap`, `btn-pause` | Virtual buttons. `btn-special` is labelled by the leader (`move.headbutt` or `move.flutter`). `btn-purr` is labelled `move.purr_dash`; it has class `ready` while the meter is full and `on` during a dash. |

Tests use `page.locator('[data-testid="..."]')`. Multi-touch tests use the CDP `Input.dispatchTouchEvent` with two touch points.

## Acceptance tests (tests/)

Each test name is a row in the report.

1. Loads from `file://` with zero console errors. The title shows `app.name` and `title.*` strings from `BB_t`.
2. Speed (REWRITTEN for manual movement, not deleted; the old test pinned run 5.0, trot 3.5 and sprint 6.5). With no input the pair stands still (vx 0, no movement over 0.5 s, gait `idle`). Right held: run 5.0 KL/s within 0.05, measured 0.5 s after the input. Letting go: vx 0 within 0.5 s. A stick at 0.3: walk 2.5 KL/s within 0.05, gait `walk`, stick 0.3. Left: -5.0 and facing left. No hit or restart in the windows.
3. Full jump, apex float ON: apex 3.54 KL within 0.03, time to apex 0.433 s within 0.01, airtime 0.783 s within 0.01. Full jump with the float OFF (set in test): apex 3.52, 0.400 s, 0.733 s. These are the simulated values in the table above, not the audit's continuous ones.
4. Short hop (3-frame tap): apex 1.37 KL within 0.03, airtime 0.417 s within 0.01.
5. Coyote: walking off a ledge and pressing jump 5 frames later still jumps. 8 frames later does not.
6. Buffer: a jump pressed 5 frames before landing jumps on landing. 9 frames before does not.
7. Flutter: fires once per airtime. A second press in the same airtime does nothing. Resets on landing.
8. Pounce: fires only when `axisY` is past 0.8 (or the digital Down rule). Bounce 2.5 KL, or 3.5 KL with jump held, read from the `bounce` event's `height`.
9. Throw forward: initial speed 15 KL/s. Object range 12 KL. Scoop inside 1.5x body. Holding one blocks a second scoop.
10. Hush contact causes a rider tumble. A second hit within 3 s restarts at the last night-light. A hit while alone restarts. (Rewritten at the bot: it walks at a 0.3 stick, 2.5 KL/s, so the marked chase front at 4.8 KL/s catches it; every assertion is unchanged.)
11. Cog pickup increments the cog count and emits a colour-ring event. Ribbons count separately.
12. Speed assist (REWRITTEN: Right is held, since nothing moves on its own): at 50%, `BB.tickSeconds(1)` moves the player half as far as at 100% (2.5 against 5.0 KL). dt values in the event log are unchanged. Music playbackRate reads 0.5. Pause Hush: the Hush's x does not change over 300 frames. Test 56 is the step-for-step version of the same claim.
13. Pause: P or Esc toggles pause. Resume continues. Restart from pause restarts the level.
14. Touch (REWRITTEN for V1): the floating stick on the left 40 percent of the screen. Its ring appears where the thumb lands (tuning `touch.stick`, radius 64 px) and hides on lift. A push of 0.35 of the radius walks (2.5 KL/s, gait `walk`), a full push runs (5.0, gait `run`). A second finger on the Jump disc jumps while the stick is held and the speed holds.
15. Gamepad (REWRITTEN): a mocked `navigator.getGamepads` with A pressed triggers a jump. Left stick X inside the 0.15 dead zone stands still, 0.4 walks (2.5), 0.6 runs (5.0), and 0.8 runs the same 5.0 (there is no sprint).
16. Portrait: the rotate prompt shows in portrait (CSS media query). It hides in landscape.
17. Completability, no cheats: a recorded input log (made by a scripted route while every assist is off, no god mode, Hush not paused) replays from the title with `BB.replayInputs` and must emit the `clear` event within the log's length. The log is saved in `tests/route1.json`. Test 17 fails if the log is shorter than the route. `route1.json` was RE-RECORDED for manual movement (the old log could not drive it): 9692 frames, 20 cogs, 0 restarts, clear at x 800, with the recorder's baseline input holding Right (`tests/record-route.js`). It passes, so test 17 is NOT marked expected-to-fail. The route is a bot's, made against the un-retuned Level 1; it must be re-recorded after any Level 1 retune.
18. Text: `BB.textLog` after a full run contains only `BB_t` values, and every value is in `en`. No other text reaches the screen. Numerals are exempt: HUD counts are digits drawn directly, not words (they are not localisable).
19. Frame budget: 600 gameplay frames average under 4 ms of JS time in headless Chromium.
20. Screenshots at deviceScaleFactor 2 for an iPhone-size landscape viewport (844 x 390 CSS, `isMobile`, `hasTouch`): title, options, gameplay start, Hush chase, finale, pause, touch overlay, and portrait prompt.
21. Audio: `canPlayType('audio/mpeg')` reports a playable format in the test browser. Sound events fire for jump, throw, cog and clear.

Multi-level shell, tests 22 to 32. They use only `window.BB` and the `data-testid` ids. Tests 24 and 28 register synthetic levels 2 and 3 through `window.BB_LEVELS` and flip their `built` rows in `window.BB_LEVEL_META`, because only Level 1 is real; the tests never edit an engine internal.

22. Menu flow: the page opens on the title with the menu hidden. `btn-start` goes to `screen-menu`. `btn-play` and `btn-levels-menu` carry `menu.play` and `menu.level_select`, and the menu shows exactly one visible `btn-options`. Options opens from the menu and Back returns to it. How to play (`btn-help`) shows the goal and the keyboard, touch and gamepad texts from the catalog, and Back returns. `btn-levels-menu` opens `screen-levels` with `btn-level-1`, and Back returns. `btn-play` starts level 1 with the level's act loop playing. In pause there is one `btn-levels` labelled `pause.map`; clicking it leaves the run (no level, music stopped, `screen-levels` shown). Escape on the level select returns to the menu. `btn-level-1` starts a fresh run. On the title, Enter with no button focused (a click on a blank spot) opens the menu and does not also press Play. No console or page errors.
23. Level select: 15 `btn-level-N` cards; five act headings, each with its `act.N.label` and `act.N` text; Act V's cards come above Act IV's, down to Act I at the bottom, and within an act the levels run 1, 2, 3 left to right; every card shows its `level.N` title. Meta rows map levels to acts 1 to 5, three each. Every row's `bpm` equals `tuning.json` `beat.bpmByLevel` and every row names a music track. In the shipped build level 1 is open and levels 2 to 15 are `soon` (disabled, `data-state="soon"`, "coming soon" text). `built` is true exactly for registered levels (the `level2.js` and `level3.js` stubs register nothing). `lengthKL` equals the level's own length for built levels and is null otherwise, and a started level plays the track its row names.
24. Unlock order, with synthetic levels 1, 2 and 3 (level 1 is replaced in that page only): a fresh save reads `1:open 2:locked 3:locked 4:soon 5:soon`. Clearing 1 gives `1:open+ 2:open 3:locked`, and the card shows `btn-next` and no `btn-continue`. The level select shows level 2 open and enabled and level 3 locked, disabled and labelled `levels.locked`; clicking the locked card does nothing. `btn-level-2` starts level 2. Clearing 2 opens 3, and `btn-next` starts level 3. Level 4 is not built, so level 3's card shows `btn-continue` and no `btn-next`, and `btn-continue` returns to the main menu. A new test-mode start begins from an empty save again, and `unlockAll: true` opens every built level at once.
25. Save round trip, with the real route (`tests/route1.json` replayed with `save: true`): nothing is stored before the first clear. After it, `bb.save.v1` holds exactly `{version, levels, options}`, the level 1 row holds exactly `cleared, bestCogs, ribbons, bestTimeS, hits`, it matches the results card, and `BB.save.get()` equals the stored JSON. After a reload level 1 is still cleared with the same figures and its card shows cleared, the best cogs and the ribbon count. With nothing left to clear, Play opens the level select. Options changed on the options screen are written and are back after a reload. A plain test-mode start does not take the saved options and does not write the save. `BB.save.reset()` empties the save and removes the key. An unparsable save and a wrong-version save load as the defaults; a save with bad fields (a string for `cleared`, a negative cog count, duplicate or non-string ribbon ids, a fractional hit count, an unknown level 99, an unknown `gameSpeed`, a non-boolean option) is cleaned field by field. The merge rule is checked on `BB_SAVE`: a worse replay keeps the best cogs and time, takes fewer hits and adds ribbons; a better replay raises cogs, lowers the time and is flagged as a new best; level N opens when N-1 is cleared; the unlock-all override opens any level. No console errors.
26. Test-mode isolation: a real (live) load reads a seeded save and its options. A test-mode start ignores them. Clearing a level and setting options in test mode leave the stored save byte for byte unchanged, and options a test sets itself survive the next test-mode start. With `save: true` the stored save is read and applied, and a clear and an option change are written.
27. URL parameters: `?level=1` starts level 1 directly. `?level=7`, `?level=2` (not built), `?level=0`, `?level=-3`, `?level=abc`, an empty `?level=`, `?level=99` and `?level=1.5x` all fall back to the title with no console error. With synthetic levels: `?level=2` while level 2 is locked falls back to the title, and `?level=2&unlock=all` starts level 2. `?unlock=all` opens every built level and not the unbuilt ones, the level 2 card is enabled, nothing is written to the save, and a plain load afterwards has level 2 locked again. `?reset=1` clears a seeded save and its options and removes itself from the address, so a later reload keeps what was saved after. `?reset=1&level=1` clears, then starts level 1.
28. Results card, with a synthetic level 2 (3 cogs, 1 ribbon, 1 hazard): the card's figures match `BB.state().results` (3 of 3 cogs, 1 ribbon, about 6 s, 1 hit), and its four rows read the `results.*` labels followed by those digits, the time as minutes and seconds. A level with `hush: {chase: false}` never starts the chase. With no level 3 built the card shows `btn-continue`, `btn-levels` and `btn-retry` and no `btn-next`, and shows the results title. The first clear shows no "new best" line. `btn-retry` starts level 2 again at time 0 with 0 cogs and no `clear` event. A repeat of the same clear is no new best. A better layout (4 cogs, shorter, no hazard, the other ribbon) shows the new-best line and merges the save (cogs 4, ribbons `r1` and `r2`, hits 0, the shorter time). A worse replay afterwards changes nothing. With level 3 built the card shows `btn-next`, which starts level 3, and `btn-levels` on the card opens the level select with the music stopped.
29. Live pause: in live mode P and Esc each pause, freeze time, resume with the same key, and time moves again, through the real frame loop. Options opened from pause come back to pause on Escape. This test fails if the live-mode pause fix is removed.
30. Text guard on the new screens: after a run through the results card, level select, pause, main menu, How to play and options, every logged string is a catalog value or digits only, and each of 15 chosen keys from the new screens (menu, levels, act, results, help, `pause.map`) appeared in the log at least once, so the check cannot pass by showing nothing.
31. Catalog (runs in Node, no browser): each of the 18 new keys has all 7 languages with a non-empty value and state `translated`, `strings.js` matches the catalog value for value, the ja and ko help bodies are not English, every help body has the same line count as English, and `strings.js` has as many English keys as the catalog.
32. Screenshots at deviceScaleFactor 2, 844 x 390 CSS: `menu`, `help`, `results` (a cleared synthetic level with a next level built) and `levels` (levels 1 to 3 built, 4 and 5 stubbed).

Headbutt and Purr, tests 33 to 49. They use only `window.BB` and the `data-testid` ids, and run on the test-only level 99 (`BB.start(99, {testMode: true, startX})`), never on Level 2. Page-side helpers (`window.__t`) and the pad mock live in `tests/run.js`.

33. Headbutt is Button only. One air Headbutt per airtime: after the first, pressing every step for the rest of the airtime starts no second lunge (`headbuttsLeft` 1, then 0), and landing and a wall-kick give it back. Button leading on the ground: one `headbutt` event, `player.action` `headbutt`, phase `lunge` at frame 1 on the press step, sound `headbutt-dash`, speed `speedKLs`. Bobbin leading on the ground: no `headbutt`, one `headbutt-refused` event, sound `bobbin-bark`, no change to his speed, `refuseFrames` (24) steps of visible refusal and then 0. Bobbin in the air: Special is the Flutter, not a Headbutt. Button in the air: a Headbutt that holds its height through the lunge. A Swap in mid-lunge ends it.
34. Lunge numbers match tuning: 10 lunge steps (`activeFrames`), 8 recover steps (`recoverFrames`), no hit-stop without a hit, phase order lunge, recover, none, a distance of `speedKLs * activeFrames / 60` = 2.0 KL, the speed on every lunge step, the frame counter 1 to 10, a press during the recover is ignored, a press after the recover but inside the repeat gap is ignored too, and one once `repeatFrames` steps have passed starts the next.
35. Smash, and not a wall. A crust (`crust1`) in front: one `smash`, it leaves the `ahead` list, no bonk, sounds `headbutt-dash` then `scissor-crunch`, hit-stop `hitstopFrames` (3) steps with the player standing still and the lunge frames not counting down, the cog behind the crust appears and is collected. A plain wall (`wallPlain`): no smash, one `headbutt-bonk`, the wall stays, the player never passes it, no hit-stop. Walking into the crust for 1.5 s breaks nothing. An air Headbutt smashes the 6 KL column and counts as a Purr chain action.
36. Shove. A dish (`dish1`) is shoved by `shoveKLs / 60 * (shoveFrames + 1) / 2` = 1.425 KL over `shoveFrames` (18) steps and then stops. One `shove` event, no `smash`. The lunge is held at the dish's back edge (the gap from the player's front to the dish never goes beyond 0.001 KL ahead of it or 0.05 KL behind), there is no `headbutt-bonk`, and the lunge runs the full `activeFrames` (10) steps. A bonk on the dish used to end it at step 7.
37. Purr fill. Six chained air actions (Flutter, then a pounce bounce on a springboard that answers the pounce, three times over) bank 3 steps at `actionsPerStep` 2, one `purr-full`, sound `purr-meter-full`, `value` = banked / steps. A pounce's bounce rises 2.5 KL above the surface (the `bounce` event says 2.5). A half chain is lost on landing (`purr-chain-end`, `why` `land`) and banked steps stay. A wall-kick is a chain action. A hit ends the chain. A restart returns the meter to the night-light's value.
38. Purr Dash. With a full meter: a Swap long press (starting on hold step 18 = `longPressS`), the chord, Swap-then-Special, and the Purr button each give one `purr-dash`, no Flutter or Headbutt, and the leader is the one it was before. The dash lasts 180 steps (`dashDurationS`) at `runKLs * dashSpeedMult` = 8.0 KL/s, the Hush front moves back `hushPushKL` (10 KL), the meter drains, the speed eases back to 5 KL/s over 24 steps (`dashEaseOutS`), the meter ends empty and `purr-dash-end` fires once. With the meter not full a long press, the chord and the button start no dash, the long press still swaps and `banked` stays.
39. Assists leave the numbers alone. The same four scenarios (Headbutt, meter fill, Purr Dash, a hit mid-chain) run at game speed 100% and 50% (through `tickSeconds` at the slow rate), with Extra hit, and with both. The results are identical to 100% with no assist, and the shared figures are the tuning ones (hit-stop 3, dash 180 steps, long press 18, push 10 KL, lunge 2.0 KL). The hit still breaks the chain under every assist.
40. Input. Keyboard: Z and E start a Headbutt, Z with Bobbin leading is refused, C and K start the Purr Dash (full meter), holding Q or Shift for 18 steps starts it. Gamepad: B starts a Headbutt, the left shoulder starts the Purr Dash, the right shoulder and B together start it and do not Flutter. Touch (with `?touch=1` emulation): `btn-purr` is labelled from the catalog, `btn-special` reads `move.headbutt` with Button leading and `move.flutter` with Bobbin leading, `btn-purr` is at least 44 px and does not overlap `btn-special`, it has class `ready` only with a full meter, a tap starts the dash, holding `btn-swap` for 18 steps starts it, a forward swipe on the right half starts a Headbutt, and the left-handed layout moves `btn-purr` to the left half. V1: the touch part has no Purr Dash disc and no swipe zone. It checks the Swap disc long press (18 steps at 60 Hz, 36 now), the Special disc tap, that a drag across the right half does nothing, the left-handed mirror, and no console errors (the touchend error came from `fullscreen.js` calling preventDefault on a non-cancelable touchend; it now checks `e.cancelable`).
41. Captions. The five new caption keys exist in all seven languages, the English values are as listed under Localization, and with captions on the Headbutt, smash, refusal, meter-full and dash captions reach the event log and the canvas, passing the text guard.
42. Screenshots at deviceScaleFactor 2, 844 x 390 CSS: `headbutt-lunge`, `headbutt-smash`, `bobbin-refuse`, `purr-full` and `purr-dash`.
43. Headbutt repeat rate. A press every other step for 10 s averages at most `runKLs * dashSpeedMult` = 8.0 KL/s in four cases on plain floor (REWRITTEN: sprint is gone, so the cases are `walk`, `run` and `hop`): flat ground at a walk (stick 0.3), flat ground at run speed, a run hop with an air Headbutt on every hop, and the whole 3 s of a Purr Dash with Button leading (the fastest the pair ever goes in the dash is also at most 8.0, whether Special is mashed after the dash starts or pressed a step before it, on the ground or in the air). The second Headbutt starts exactly `repeatFrames` steps after the first. `player.headbutt.cooldownFrames` is `repeatFrames - 1` on the start step; with 1 step left a press starts nothing, with 0 left it starts one. A press while cooling in the air starts nothing and keeps the air Headbutt of the airtime. On touch `btn-special` has class `cooling` only while the gap runs.
44. Floor pounces and the Purr chain, on level 99. Hop-spamming floor pounces on plain floor (a Down on every bounce, never touching down in between) gives many `bounce` events of 2.5 KL and banks 0 steps: no `purr` event, no `purr-full`. A Flutter and then a floor pounce ends the chain (`purr-chain-end`, `why` `land`, `lost` 1) and the bounce does not count. On the crackboard the first pounce counts (Flutter plus pounce banks one step) and the second is a plain landing (`purr-chain-end`, `why` `land`), one pounce action in all.
45. Level moves gate, on Level 1 and level 99. `level.moves` is `{headbutt: false, purr: false}` on Level 1 and both true on level 99. On Level 1 Button's Special does nothing on the ground or in the air (no `headbutt`, no `headbutt-refused`, speed untouched), Bobbin's Special on the ground is silent too (no `headbutt-refused`, no `bobbin-bark`, no wobble: `refuseFrames` stays 0, and no Flutter), Bobbin still flutters and bounces but the Purr meter stays empty with no `purr` events, the Purr input starts no dash, and with touch the `btn-purr` and (Button leading) the `btn-special` are hidden, while `btn-special` shows with Bobbin leading. Level 99 shows both buttons, and a control on level 99 shows the refusal still works there (one `headbutt-refused`, one `bobbin-bark`, `refuseFrames` above 0).
46. The Level 1 finale pit needs the Flutter. The recorded route is replayed to x 745, then 79 tries with Button leading and no Swap are made: 20 jump and air Headbutt timings (jump 5 to 9 steps into the coyote window, an air Headbutt 12, 16, 20 or 24 steps after take-off), 5 full-speed jumps, 48 pounce bounces (walk and run, tap and held Jump, from x 764, 768 and 769.6, the pounce 2, 6, 10 or 14 steps after take-off) and 6 wall-kick tries against the far face. Each try is made at a walk and at a run. None lands past the pit (the Headbutt tries did for 8 of the 20) and none uses a Flutter. (Rewritten for manual movement: the run and sprint attempts became walk and run; every assertion stands.) A floor's side is not a wall to kick: only a kind with `wall: true` is, which the pit's faces are not. Throwing a box or other tricks are not tried.
47. Headbutt and Purr content is completable, no cheats. `tests/route99.json` (a recorded input log, assists off, no god mode, the Hush not paused) is replayed on level 99 from x 0 with `BB.replayInputs` and must clear within its own `frames` (4652 steps), with the clear card visible and no console error. During the replay there are 0 hits and 0 restarts, the smashes are exactly `crust1` and `crustTall` (so the 6 KL column at 140 is passed by smashing it, not jumped: the highest point before the column is 5.54 KL, under the column top minus 0.2), one `purr-dash` occurs and it runs over the 12 KL hazard at 170 for at least one step, and an air Headbutt fires while the dash runs. The route also uses the held jump, the Flutter, the springboard chain, a Swap (Button to Bobbin and back) and a wall top. The dash is part of the route, not proven to be the only way: a scan of 360 timings at the old 6.5 KL/s sprint found 5 that cross the hazard without a dash, by under a KL of margin (landing near x 183.1 against about 182.4 needed). Re-record with `node tests/record-route99.js` after any timing change, then run the suite. The recorder is a scripted bot that uses only `window.BB`; it is not a human route.
48. Swap taken back at dash start ends a Headbutt. On level 99 from x 352 with `T.fill(2)` (2 of 3 steps banked, Bobbin leading and airborne, chain 0): Special (a Flutter, chain 1), then Swap held for 40 steps with Special pressed on the 4th held step (the meter is not full on that step, so Special starts a Headbutt and is not the chord; the smash is what fills it). Button's Headbutt smashes `crustHigh` and banks the last step. The dash starts on held step 18, one `purr-dash`; the step before it Button is leader with the Headbutt in `recover`; on the dash step the leader is Bobbin and the Headbutt phase is `none`. For every step of the run, Bobbin leading with a Headbutt phase or action is 0 steps. Before the fix it was 7.
49. The chord is Special pressed while Swap is held, nothing else. On level 99 with Bobbin leading in the air and a full meter (`T.fill(3)`): Special is a Flutter (1 `flutter`, no dash). Then, with Special still held, Swap is pressed 1 step later and 3 steps later (two runs): the leader becomes Button, the swap sound plays once, there is no `purr-dash`, `dashing` stays false and `banked` stays 3 of 3. Swap is let go at once and 26 steps (2 with Special still held, then 24 with nothing held, past `longPressS` of 18) are run: still no dash, meter still full, one Flutter in all. The mirror order, Swap pressed, then Special pressed 1 and 3 steps later while Swap is held, is the chord: one `purr-dash`, no Flutter, no Headbutt, the leader back to Bobbin. Flutter, Swap to Button, then Special in the air with a full meter gives one air `headbutt` and no dash. Before the fix a held Special plus a Swap press started a dash, ate the Swap and emptied the meter.
50. Movement: no input stands still, the facing is kept, the left edge stops him. No input for 2 s: moved 0 KL, vx 0, gait `idle`, stick 0, grounded, facing right at the start, no hit or restart. The facing flips on the first input step (left, `dir` -1, gait `walk`), and after letting go it stays left with vx 0 and no drift. Right flips it back on its first step. Holding Left from x 0.4 for 40 steps stops at x 0.4 (half the body width), vx 0.
51. Movement numbers match tuning, read per step. Time to top speed: 5 steps (`groundAccelS` 0.083 s), speeds 1 2 3 4 5, distance 0.208 KL. Stop: 3 steps to zero (`groundDecelS` 0.05 s), 0.125 KL. Turn-around: facing flips on step 1, +5 to -5 in 6 steps (speeds 3.333, 1.667, 0, -1.667, -3.333, -5), 0.125 KL carried past the press. Walk: reaches 2.5 in 3 steps. Run to walk (stick eased from full to 0.3): slows at the ground slow-down rate to 2.5. Air control: speeding up from standing is 0.65 of the ground rate per step (0.65, 1.3, 1.95, ...), letting go in the air bleeds `runKLs / airReleaseDecelS` (4.722, 4.444, ...), turning in the air is 0.65 of the ground turn rate.
52. Movement: the stick's dead zone and the walk-or-run threshold, both ways. `axisX` 0.09 stands still (idle). 0.16, 0.30 and 0.49 walk at 2.5 (gait `walk`), 0.50, 0.75 and 1.0 run at 5.0 (gait `run`), and the same for negative values facing left. The `right` and `left` booleans are `axisX` 1 and -1 and run; Left and Right together cancel (axisX 0, idle); Right with a 0.3 stick value is still a full push (the largest wins); keyboard ArrowRight and ArrowLeft run. Both edges are sticky (rewritten from 'the step is a threshold'): a sweep of `axisX` 0.30 up to 0.60 and back down in 0.01 steps changes gait exactly twice, walk to run at 0.50 going up and run to walk at 0.39 (the first figure under `stickReleaseThreshold` 0.40) coming down; 150 steps of seeded noise 0.50 plus or minus 0.04 enter run once and never leave it, and no step moves the speed by more than the accel rate (the old hard edge swung it by the decel rate, 1.667 KL/s against 1.0); 0.49 and 0.50 alternating hold run; 0.14 and 0.16 alternating hold the walk and never go idle; a stick that never exceeds 0.15 never starts; a walking stick eased to 0.125 (between `deadzoneRelease` 0.10 and `deadzone` 0.15) keeps walking, under 0.10 it stops, and 0.125 from rest does not start. The release figures must be under the entry figures (a real band). The state is per player and resets: a run held at 0.45 stays a run, but after a checkpoint restart (two hits on the wide hazard) and after a new start the same 0.45 from rest is a walk.
53. Facing carries the actions. Facing left: Special lunges left, 10 steps at -12 KL/s, -2.0 KL; Right held through the lunge and recover does not turn the pair round (facing left on all 18 steps), and the facing follows the stick afterwards. Throw goes the way the pair faces (vx +15 facing right, -15 facing left), and Left with Throw on the same step throws left (the facing flips on the input step). A box thrown down in the air lies under the pair from step 11 but is not scooped until step 30 (`throw.rescoopLockS` 0.5 s). A left Headbutt shoves a dish to the LEFT (found by a verifier: the shove used to go right, toward the player, and run him past the dish): from the right of the dish at x 100, facing left, `dish1` moves -1.425 KL (`-(shoveKLs / 60 * (shoveFrames + 1) / 2)`), one `shove` event, no `headbutt-bonk`, no `smash`, and the head is held at the dish's right edge (gap between -0.001 and 0.05 KL), never past it.
54. Camera. Facing right at the start the lead is 0.40 from the left edge, 18 KL of the 30 KL view ahead, and the player is 12 KL from the left edge while running right. A quick tap left (6 steps, under `turnHoldS`) and back does not move the frame. The frame mirrors on step 12 of a held Left (`turnHoldS` 0.2 s), and 36 steps after it the lead has covered 95% or more of the pan (`turnPanS` 0.6 s). Facing left the lead is 0.60 and the player sits 18 KL from the left edge. Standing still keeps the lead (no recentring). In a marked chase the lead is 0.50 (15 KL ahead, was 0.40), and turning to face left does not pan it. V1: the view is height-locked, so 'the 30 KL view' is now the screen's width in KL (12.4 KL at 1280x600) read from `BB.state().camera.viewW`; and at 1280x600 and 844x390 the pair is 23 percent of the height (want 18 to 23) and the floor line is 15 percent from the bottom (want 12 to 18).
55. The Hush as a slow wall. Start gap 30 KL (less two steps of creep). Standing still the gap closes at 2.0 KL/s and the Hush reaches the pair at 14.8 s with no chase active. Running (5.0) or walking (2.5) for 8 s never takes the gap over `maxBehindKL` 30, and 3 s of standing then gives a gap of 24 (to within the leash holding it through the stop steps). Marked chase, on a synthetic floor level (a chase from x 125, with a night-light at 160): the front starts 12 KL behind, a walker is caught after about 5.0 s (want 5.04), standing is caught after 2.4 s, and holding run is never caught and gains 0.2 KL/s. A night-light at x 160 puts the front at 130 (at most the light minus `nightLightPushKL`). A Purr Dash moves the gap from 30 to 40 (`hushPushKL` 10, `slack` 10) and 100 steps later the leash has not pulled it back. Pause Hush freezes the front through 10 s of standing and 5 s of running, with no hit. The chase tests use the synthetic level because Level 1's finale cannot be walked to its end by a bot yet (see Known gaps).
56. Game speed 50% leaves manual speeds, turns and the Hush creep unchanged step for step. The same six-phase script (stand, run, stop, walk, turn, stand) is run at 100% and at 50% (through `tickSeconds` at the slow rate) and the positions are identical step for step. Run is 5.0 and walk is 2.5 at 50%, and the Hush gap is the same after 60 standing steps.
57. `oneThumb` is gone. An old save that holds it still loads its other options (`extraHit`, `leftHanded`), `BB.options()` has no `oneThumb` key, setting it is ignored, the next save drops it, there is no `settings.one_thumb` string, no `opt-oneThumb` control and no one-thumb class on the page, and a run with that save plays and runs at 5.0 KL/s.
58. Touch layer (REWRITTEN for V1): exactly four discs, Jump 110, Throw 90, Special 90, Swap 70 px at opacity 0.4, plus a small Pause square. At eight phone and iPad landscape sizes, both hands, both facings, lead and chase frames: all inside the viewport, none meets another or the player's box, and the left hand is the exact mirror. The old lane-ahead rule is gone (the discs are see-through by design).
59. The four verbs: Jump, Throw, Special and Swap each reach the engine from the keyboard (Space, X, Z, Q), a mocked gamepad (A, X, B, right shoulder) and the touch discs (Level 1: Throw the held box, Swap to Bobbin, Jump, Special in the air is a Flutter).
60. The flick (V2): Throw held for 3 s fires a shot every `round(120 / flick.perS)` steps (7.06 a second, within 0.1 of 7), every hit is 4 damage (the `damage` event carries `raw`), a Dust Bunny (12) goes down after 3, and no gun is in hand.
61. The Pepper Mill (V2): a coral pounce on the shaker puts it in paws with a full magazine (66 rounds = 22 s x 3 a second) and banks a pip; one volley is 5 pellets of 2.4 in a 40 degree fan (one dead ahead); held Throw fires every 40 steps and each volley costs one round; a second Throw press inside `exTapS` spends 1 pip on the Sneeze Cloud (one cloud, one `ex` event); a pounce on the bowl refills 10 percent of the magazine and banks a pip.
62. Special and the Purr meter (V2): the Headbutt Dash covers 300 pt in 22 steps, follows at 700 pt/s and eases off over 18 steps, the first 12 steps (0.10 s) are the dodge window, and a hazard reached inside the window costs nothing until it ends; one pip per coral pounce (five fill the meter, four do not start the Purr Dash), the Purr Dash spends all five, is safe and lasts 1.0 s; one pip per 200 damage dealt (flicking Old Sack).
63. Bells (V2): three to start, each hit takes one (2, 1, 0), 1.2 s of safety between hits, the third hit is a restart at the last night-light with all three back.
64. The sugar cube (V2): ducking over it lifts it; thrown flat from the carry height with a Dust Bunny 4.8 KL ahead it drops onto the bunny for 50 (`raw`), is spent, and the bunny is down; a throw at nothing comes down on the floor inside the 12 KL range (fails if the cube has no gravity).

**Manual movement migration (Movement task).** No test was deleted. These were REWRITTEN, keeping their intent, because they encoded the old speed states or relied on auto-run: 2 (speed states), 10 (the bot is a walker), 12 (speed assist), 14 (touch), 15 (gamepad), 43 (the Headbutt repeat cap: walk, run and hop cases replace run, sprint and sprint hop) and 46 (finale pit: walk and run attempts replace run and sprint). 13 and 17 and 47 changed one line each: 13 holds Right before the pause so a restart shows as x falling back, 17 and 47 no longer read `oneThumb`. Helpers changed so the whole of tests 5 and 33 to 49 keeps its assertions: the coyote probe, `synPlayOut` and the level 99 harness (`T.base`) hold Right unless a test asks to stand. Test 17 and test 47 replay RE-RECORDED logs (`tests/route1.json` 9692 frames, `tests/route99.json` 4652 steps) whose recorder baseline input holds Right. 9 new acceptance tests (50 to 58) were added: 50 to 57 by the Movement task and 58 by the fixer pass that followed the verifiers, which also EXTENDED (kept every assertion, added new ones) test 52 (sticky walk-or-run and dead-zone edges, no chatter) and test 53 (a left Headbutt shoves a dish left). The rest stand as they were.

Tests 36 and 45 gained assertions (the no-bonk shove and the silent Bobbin press on Level 1); every assertion they had still holds. Tests 1 to 35 otherwise stood as they were at that step (the Movement task changed some, see the migration paragraph above). (At that earlier step the recorded route `tests/route1.json` was not re-recorded; the Movement task re-recorded it, see test 17 above.) Tests 33, 34, 37 and the Purr input rows of 40 changed for the repeat gap and the springboard: each waits for the gap or banks over a springboard and keeps every assertion it had (test 34 gains the in-gap press, test 37 reads "pounce" for "floor pounce").

Test edits for the new flow (the only existing test changed): test 17 used to require `btn-continue` visible after the clear. The card now shows `btn-next` instead of `btn-continue` when a next level is built and open, so test 17 accepts either one. This edit is forward-looking: with only Level 1 built, `btn-continue` is what shows, test 17 passed unedited before the change, and in this build the assertion behaves as before. Tests 1 to 16 and 18 to 21 are unchanged, and the recorded route `tests/route1.json` is not re-recorded (Level 1 plays frame for frame as before; it still clears on frame 9657 of 9657). Test 20 still takes its 8 screenshots; test 32 adds 4.

Level 2 tests (V3a, 65 to 71; 60 run in all): 65 Crossbow (jar pickup, 12 damage, 2.6 a second, pierce 3, home bonus, sponge pegs 4 s); 66 Ladle weak 1.25x and one stagger of 2 s; 67 the 50 percent turn, jet every 3.6 s, dash cannot slip it, a jump does; 68 suds 70 pt/s, Pause the Hush, stop at the tap; 69 the Freed bridge is walkable and stays; 70 `route2.json` clears Level 2 and the clear card shows; 71 cracked tile 0.5 s, chalk glyph after 2 tries, splash 1.4x.

## Deviations (report them)

- Art is cut from the reference sheets, not the M3 texture atlases.
- Two interim pieces, to replace with painted art: the bowls (`bowl.png`, `bowl_cracked.png`) are procedural flat colour with ink, and Bobbin's dazed pose (`bobbin_dazed.png`) is built from his leap pose.
- Kittens have no painted pose for every state. The partner-behind rule (see Colour and art rules) covers the gaps.
- The 30 s opening film is replaced by a title card.
- Camera zoom is fixed at 5.832 KL tall (height-locked). No zoom-out states.
- Only Level 1 is built. Levels 2 to 15 appear on the level select as "coming soon". `level2.js` and `level3.js` are empty stubs.
- Time on the results card is sim time, not wall time.
- Live-mode pause fix: in a real browser P or Esc could pause but not resume, because the frame loop did not step while paused. `frame()` now steps once per frame while paused in live mode. Test mode is unaffected. Test 29 covers it.
- Music sync is approximate on the web.
- Apex float is ON per spec. Its effect is in the jump table above.
- Pounce-bounce fix (an engine bug found while testing the Purr meter): a pounce from the floor never bounced. The bounce branch took off but left the step's vertical move at 0, so the ground check landed the player again on the same step. The branch now applies the first step of the new arc (trapezoidal, as the other take-offs). The bounce apex is 2.50 KL as `pounce.bounceKL` says, and test 37 asserts it. Test 8 reads only the event's `height`, so it is unaffected. Level 1 play changes slightly where a pounce lands on the floor; the recorded route did not need a re-record (test 17 passes).
- Level 99 is a test fixture. It has no row in `levels-meta.js`, so it is not in `BB.levels()`, the level select or `?level=`. It needs `beat.bpmByLevel["99"]` in `tuning.json` (96) so the beat clock has a tempo; the Swift build ignores that key.
- `BB.start` gained a test-mode-only `startX` option (see Test hook) so a test can stand at one station without crossing the ones before it.

## Known gaps in the first playable build

Recorded from the first full run. Each one is open; none is hidden by a test.

- **Ribbons (superseded).** This first-build note is out of date: the ribbons were moved to design-v3's spots in the V3c retune (cup rim r1, cookie tin r2, spice rack r3, hidden), the route takes two of three, and tests 87 to 89 cover them. See "Level 1 ribbons (V3c)".
- **The Hush closes only on the player who stands or walks.** `hush.chaseKLs` 4.8 is below `run.runKLs` 5.0, so a player holding run in a marked chase is never caught (the old gap kept); a walker is caught in about 5 s. Outside a chase the Hush creeps at 2.0 KL/s and a stander is reached in 14.8 s. Test 20's hush-chase shot requires the Hush within 15 KL of the player, which is a playtest threshold, not a number from this spec. If Level 1 deaths per night-light pass 0.5, fall back `chaseKLs` to 4.5 (tuning note). All the Hush numbers are proposals nobody has played.
- **Cogs.** Level 1 places 46 cogs. `collect.cogsPerLevelPlaytest` says 40. Owner: pick one.
- **Level 1 still allows Swap.** The design's Level 1 line has Swap locked until Level 2 ("Swap stays locked"); the engine does not gate it, only the Headbutt and the Purr Dash. Not changed.
- **The Purr Dash lead.** The lead is now 0.60 ahead at every speed, 18 KL of a 30 KL view. At the dash's 8.0 KL/s that is 2.25 s to see what is coming, against 3.6 s at run speed, over the 1.5 s warning. Not changed. A play session on Level 2 should say whether it is enough.
- **One-thumb mode is gone, and no replacement exists yet.** With manual movement there is nothing to automate. A player with one free thumb has the Controls task's floating stick and buttons; an Easy run assist (a touch aid for holding run) is listed there and not built. The old gap, that the finale pit needs Flutter so an assist must not hide Special, still holds for any future assist.
- **Touch buttons.** Jump and Swap are the paw and swap discs from sheet 12. Throw, Flutter and Pause are still translucent CSS buttons (Throw reads butter over pink). The art rules say touchable things are flat-coloured. Owner: decide whether those three get disc art.
- **Shelf-plank stand-ins.** Saucers, the two cup rims, the hanging cup and the cookie-tin ledge still draw as shelf planks, and the cookie-tin lid as the spoon. `saucer.png`, `cup.png` (on cups A to C only) and `tin_cookie.png` are a different shape from their collision boxes, so a height fit leaves bare collision at the ends. Fixing it needs a box change or art in the box proportions.
- **Hazard and interim art.** The hazard (the mother's tail) is an ink zigzag with no painted sprite. The bowls and Bobbin's dazed pose are interim (see Deviations).
- **Missing `assets/art/`.** With `art.js` but no `assets/art/`, Chromium logs one console error per sprite and test 1 fails. Ship the two together.
- **Route margin.** The recorded route clears on frame 9657 of 9657, with no spare frames. After any timing change, re-record with `node web-playtest/tests/record-route.js` (writes `tests/route1.json`), then run the suite. The level 99 route is the same: it clears on the last step of its own log (step 4652 of 4652). After any change to level 99, the Purr or Headbutt numbers or the jump, re-record with `node web-playtest/tests/record-route99.js` (writes `tests/route99.json`; it fails loudly if a step of the route cannot be done) and run the suite.
- **Platform.** Chromium only. iOS Safari, real multi-touch on a phone, and audio unlock on iOS are unverified.
- **`?reset=1` address clean-up** (`history.replaceState`) and **`localStorage` on `file://`** were verified in headless Chromium only (test 27 and test 25). Other browsers are unverified; a browser that blocks `replaceState` would leave `?reset=1` in the address and clear the save again on a reload.
- **Hosted link.** This step did not publish or refresh the hosted playtest link, and nothing was pushed from this step. The commits are on the branch locally.
- **Security scan.** The HawkScan DAST scan was not run (no API key and no running scan target in this environment).
- **Readability rules on the new screens are checked by eye, not by a test.** Locked cards are lock-shaped and dim ink-blue, not grey; touchables are inked and flat-coloured. Only the screenshots (`menu`, `help`, `results`, `levels`) show it. No test measures a colour.
- **Translations are first drafts.** The 18 new shell keys (menu, level select, results hits, How to play) have real ja, ko, de, fr, es and pt-BR text, but none was reviewed by a native speaker. They are not marked for review. Re-check at M9.
- **No menu music.** The title, menu and level select play nothing. M1 and M14 exist in `Audio/Music/` and are unused. Only 4 mp3s are converted in `assets/music/`; the other levels' loops and boss cues are named in `levels-meta.js` but have no file, and `tools/convert_audio.sh` is not extended.
- **Act V loop is a stand-in.** Levels 13 and 14 use `act-v-count-cobwebs-tango`. The design names no Act V level loop.
- **Tempo changes.** Levels 8, 12 and 15 hold their starting tempo. The design changes it mid-level.
- **Gamepad cannot drive the menus.** Touch, mouse and keyboard do. In-game gamepad is unchanged.
- **Only Level 1 is real.** `btn-next`, `?level=2` and the unlock chain run in tests against synthetic levels. They have not been played with real level 2 and 3 content.
- **Quirk, test hook only.** A level cleared with `BB.start` while its predecessor is uncleared shows as "locked" on the select. A player cannot reach this.
- **`?level=N` in a live page** starts running at once; its music waits for the first tap or key press (browser rule).
- **Headbutt and Purr numbers are proposals.** `activeFrames`, `speedKLs`, `recoverFrames`, `reachKL`, `shoveKLs`, `shoveFrames`, `refuseFrames`, `kickKL`, `kickFrames`, `crumbFrames`, `actionsPerStep`, `dashDurationS`, `hushPushKL` and `auraFrames` are not in the audit. Only the hit-stop (3), smear frames (1 to 2), launch on frame 1, 3 meter steps, the 0.3 s hold, the 0.4 s ease-out and the 1.6x cap are. They need a play session on a real Level 2 before they are final.
- **No Headbutt, Purr aura or Purr Dash sprites.** The lunge reuses `pair_dash`; `pair_headbutt` is still the pounce stand-in. The aura, smear lines, crumbs, pips, drain bar and refusal mark are drawn in code. The aura at a full meter is subtle on a bright backdrop. Painted art is needed (a lunge pose with a lowered head, a purr glow, a golden dash trail).
- **The Headbutt repeat gap and the dash cap are proposals.** `repeatFrames` (72) was chosen by measuring: with only the lunge and recover in the way, mashing Special reached 9.9 to 10.7 KL/s, above the Purr Dash (8.0) and the audit's 1.6x cap. 72 steps keeps the worst measured case (a hop with an air Headbutt on every hop, measured at the old 6.5 KL/s sprint) at 7.80 KL/s; test 43 now measures it at the 5.0 top speed. It makes two Headbutts in a row at most 1.2 s apart, 6 KL at run speed. Level 2's layouts (design.md: "swap between Headbutting chipped tiles and Fluttering") must be tried against it, and Level 2 is not built, so it is untested against real content. The lunge during a Purr Dash is capped at the dash speed so the dash itself stays at the cap.
- **A pounce on the floor no longer counts for Purr.** It still bounces 2.5 KL. Only a surface whose kind answers the pounce (`onPounce`, not returning `false`) chains it. Level 1's `bowl` answers once. No enemy answers a pounce yet (see below), so until a level has one only Flutter, wall-kick and an air Headbutt hit fill the meter.
- **Level 1 has no Headbutt and no Purr Dash** (`moves` in `level1.js`). Button's Special does nothing there, Bobbin's Special on the ground does nothing either (no refusal, no bark), and the `btn-special` button is hidden while Button leads: it was a UI decision, the other choices being a greyed button or a refusal like Bobbin's. The HUD panel loses its meter row.
- **Level 99 ships in the live page.** `index.html` loads `level99.js`; the level is hidden (no meta row, so no select card and no `?level=` start), not absent.
- **Assist invariance is tested at 50% only**, not 75%. Game speed only changes steps per second, so 75% takes the same path, but no test runs it.
- **The Swap long press flips the leader first.** A Swap fires on press, so a long press shows the leader flipped and plays the swap sound for up to 17 steps before the dash takes the swap back. Kept so the non-full path (and the route canary) is byte-identical. A tester may notice the flicker.
- **Special-then-Swap is not a chord.** Special pressed a step or more before Swap has already fired its move, so the Swap is a plain Swap and a full meter is kept (test 49). A player who presses Special slightly before Swap meaning the chord gets a Flutter or Headbutt and a swap, not a dash. The Purr button and the Swap hold are the sure ways. Swap then Special, or both on one step, is a chord.
- **Non-English caption translations are English text.** The five new `caption.sfx.*` keys carry English in the six other languages with state `new`. The rewritten help bodies are first drafts that need a native reader.
- **Touch, gamepad hardware and audio are unverified.** The long press, tap and swipe were tested with CDP touch events and a mocked gamepad in headless Chromium only. Whether the three sounds are audible and distinct on a phone, and whether the Purr button is comfortable one-handed, are untested.
- **The Hush creeps with `chase: false`.** That is the design now: the creep (2.0 KL/s from a 30 KL gap, leashed) is the slow wall, and `chase` only switches the marked set piece. On level 99 the front still moves, as before; tests allow for it.
- **Headbutt pushes nothing but smashables and shoveables.** No enemy reacts to it yet; Level 2 kinds must opt in through `smashable` or `shove`.
- **The Purr rising haptic, the brass line in the music and the 3 dB ambience dip are not built.** Three Purr feedback items from the docs are not built in the browser build. (1) `docs/variable-audit.md` Haptics row: "a rising purr as the meter fills" (the Hidden meters row says the meter is "a glow and rumble"); the browser build has no haptic code (the design's haptics are Core Haptics, which a web page does not have), so this is Swift work for `ButtonBobbin/Haptics/` (see BROWSER-TO-SWIFT section 10). (2) `docs/design.md` Purr meter: the Purr Dash is "a few seconds of golden speed that blows the Hush back and adds a brass line to the music" (the audit's layers row asks for 4 stems per track: rhythm, bass, melody, brass, and its current-state column says "full band at full Purr", so whether the band also comes in when the meter is merely full is for Herman to decide). There is no brass stem in the asset list in `docs/art-and-audio.md`, only the `purr-dash` brass sting, so the stem itself is an asset gap as well as Swift work for `ButtonBobbin/Audio/`. (3) The audit's Mix row: "Purr Dash dips ambience 3 dB". The browser build has no ambience loop at all (`game.js` plays one music mp3 per track through a single `Audio` element, and each sound effect through its own `new Audio`), so there is nothing to dip yet; it is Swift work for `ButtonBobbin/Audio/`. Their triggers are already events the engine fires (`purr` with `banked`, `purr-dash`, `purr-dash-end`), and BROWSER-TO-SWIFT section 10 lists the values to use. The glow, the aura and the sound effects `purr-meter-full` and `purr-dash` do exist.
- **The Purr Dash is not strictly required for the level 99 hazard.** Test 47's route uses it, and the 12 KL gap is crossed with the dash, a held jump, a Flutter, a Swap and an air Headbutt. A scan of 360 timings at the old 6.5 KL/s sprint found 5 that cross without the dash. The route now moves at the 5.0 top speed, and the scan was not repeated, with under a KL of margin, so it is the comfortable way and not the only one. The 5 KL wall (the highest jump plus Flutter is 5.54 KL) and the 6 KL column (smash only) do need what the route does there.
- **`route99.json` is a bot recording**, made by `tests/record-route99.js` from `window.BB`. It proves the level clears with the moves on and every assist off. It is not a human route, so it says nothing about how hard Level 2 will feel.
- **A pinned shoveable is untested.** A shoveable dish that cannot move (against another solid) does not bonk the lunge, because the exemption is by kind. No fixture has one.
- **`tuning.json` `beat.bpmLevel1` is gone**, replaced by `beat.bpmByLevel` (levels 1 to 15) and `beat.bpmNote`. Swift must read the new key.

### Movement task gaps (manual movement)

Recorded when the engine stopped being an auto-runner. Each one is open and none is hidden by a test.

- **Level 1 was not retuned for manual play.** The route was re-recorded and clears, but the level was built for a pace the player no longer has to keep. Sections that need retuning, and a play session to say how: (1) the shelf gap at 285 to 288.4 (`shelfHigh2` x0 288.4; the comment says "run gap") needs a run and a held jump, or Flutter for the bonus routes; the old sprint gap is the same gap at run speed now; (2) the night-lights: the file has them at 200, 325, 450, 640 and 748, the plan was six at 160, 255, 356, 500, 640 and 748, and anything counting a light by index must be checked; lights now also push the Hush back; (3) the finale chase from x 625: a walker is caught in about 5 s, the floor must stay flat there, and the night-light at 640 pushes the front back inside the chase; (4) the Moth (about x 386) hovers over the player's x with no `moth.followKLs`, so a player who walks or stops under it is hit (a walker probed from x 620 was hit about 94 steps in, before the chase); (5) the Dust Bunny warning distance and its fall prediction read `runKLs`, so a walker gets less warning; (6) the cog arcs and the coyote-pit cogs were laid for the old paths and are unchanged; (7) the opening "slow auto-walk" and "sprint for the dresser" wording in design.md and in the Level 1 section above; (8) how the Hush creep and the leash feel across the whole level; (9) the camera framing: the player sits 0.40 from the left edge facing right, so every screenshot framing changed (test 20's shots are re-taken); (10) `route1.json` must be re-recorded after any of this.
- **Touch sizes are my reading.** 110/90/90/70 and the stick 64/10/22 are taken as CSS px, and the discs sit in an arc I laid out so that none meets another or the player at eight phone and iPad sizes (test 58). Real devices may want them in a different place. The right-hand discs cover the floor ahead at 40 percent opacity by design.
- **Help text.** `help.touch.body` is rewritten in all 7 languages (the non-English values are my drafts, unreviewed). `help.keyboard.body` still says "Left: trot. Right: sprint." and `help.gamepad.body` "trot or sprint", and `tutorial.touch_throw` says "Swipe up to throw." (it is not used by the game). Easy run is not built.
- **Level 1 pace.** The view is 5.8 KL tall but the movement is still the KL model: the run is 5 KL/s, which is about 1.8 times faster across the screen than the v3 run (520 pt/s). At 1280x600 the view is 12.4 KL wide, so 7.5 KL ahead of the player is 1.5 s of sight at a run, exactly `camera.warningS`. The camera lifts a little (about 0.2 KL) at the top of a full jump (`camera.vertFreeFrac` 0.05).
- **Not built from the movement design (docs/BROWSER-TO-SWIFT.md section 12).** Rule 4, the Level 1 run gap (see Level 1 above); rule 6, `input.airJumpFlutters` (no key, no code, so a jump press in the air still follows the old Flutter rule); rule 7, the pounce 30-degree cone and edge trigger; rule 9, the pounce and throw hit-stop; rule 10, the dazed locks; and `moth.followKLs`. Nothing reads these keys, so they are not in `tuning.json`.
- **Stand-in art.** Idle uses `rider_run_1`, walk reuses the run frames at a slower rate, and skid uses `rider_land`. There are no real idle, walk or skid sprites.
- **My own decisions, not in the design.** The left-edge clamp at x 0.4; the `ahead` list follows the facing; the facing is held during a Headbutt, the wall-kick lock and a Purr Dash; a thrown box cannot be rescooped for 0.5 s (`throw.rescoopLockS`, needed because a held Left or Right would otherwise scoop it again at once); the camera is eased in the fixed step.
- **All the new numbers are proposals that nobody has played.** `walkKLs`, `groundDecelS`, `turnS`, `airReleaseDecelS`, `skidSpeedFrac`, `turnHoldS`, `creepKLs`, `maxBehindKL`, `nightLightPushKL`, `rescoopLockS`, `run.stickReleaseThreshold` 0.40 and `input.deadzoneRelease` 0.10 are not in the audit.
- **`CLAUDE.md` still calls the game an auto-runner.** It was not edited (instruction). The genre line needs the owner's correction.

## Acceptance for the whole task

- Every test in the list above (1 to 64; the numbers missing from the list are retired tests) passes in headless Chromium, with screenshots saved.
- `index.html` opens from `file://` on desktop, and in iPhone-size landscape emulation.
- No console errors. Test 18 proves no hard-coded player text.
- Generated files (`tuning.js`, `strings.js`) match their sources (the build tools rerun with no diff).
- Nothing outside `web-playtest/`, `tuning/`, `localization/Localizable.xcstrings` and `docs/BROWSER-TO-SWIFT.md` changes. `ButtonBobbin/` and `project.yml` are untouched.
