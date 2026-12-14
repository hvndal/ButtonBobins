# Browser playtest: spec

A throwaway test harness so Level 1 "Shelf Life" can be played in a browser before the iOS build exists. It is **not** the shipping game. The shipping game stays Swift 6 + SpriteKit (CLAUDE.md). Nothing in this folder ships in the app. It stays off the milestone path: no changes to `ButtonBobbin/` or `project.yml`.

Scope: Level 1 from start to the level-clear card, with the mechanics it needs. Levels 2 to 15 are out of scope.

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
| `game.js` | Engine: fixed-step loop, input, physics, camera, render, HUD, options, audio, test hook `window.BB`. |
| `level1.js` | Level 1 data and gameplay pieces built on the engine API. |
| `assets/sfx/*.mp3`, `assets/music/*.mp3` | Converted from `Audio/` by `tools/convert_audio.sh`. MP3 so it plays in Chromium and Safari. |
| `tools/` | The three generators above. |
| `tests/` | Playwright tests, recorded input logs, screenshots. |

Source of truth:

- Numbers: `tuning/tuning.json` at the repo root. The Swift build must read this same file from M4 onward (add it to the app bundle then). Tuning done in the browser carries over only if the numbers come from this file, so never hard-code a gameplay number in `game.js` or `level1.js`.
- Text: `localization/Localizable.xcstrings`. It is the catalog the app uses. `localization/strings-*.json` are older duplicates; do not edit them.

## Units and timing

- Physics runs at a fixed 60 Hz step, dt = 1/60 s. Rendering runs at the display rate. Art may be drawn at 24 fps on ones and twos. Physics never waits for art.
- Integrator: trapezoidal (average velocity) for position. Semi-implicit Euler under-reads the apex by about 4% at 60 Hz, so it is not used.
- 1 KL (kitten length) = view width / 30. The view is 30 KL wide and 16.875 KL tall (16:9). At 1080p, 1 KL = 64 px (audit 07.1).
- Kitten pair height = 8% of screen height = 1.35 KL. Never under 4% of screen height in zoom-outs (audit 10.3).
- Y axis points up in game logic. Canvas Y is flipped when drawing.
- Game speed (assist) changes how many fixed steps run per real second. dt itself never changes, so arcs and frame-counted timings stay the same (see Options).

## Movement (audit 07)

| Quantity | Value |
| --- | --- |
| Run | 5.0 KL/s |
| Trot | 3.5 KL/s (0.7x run) |
| Sprint | 6.5 KL/s (1.3x run) |
| Speed state | Stick right beyond 0.5 = sprint. Stick left beyond 0.5 = trot. Otherwise run. Keyboard: Right = sprint, Left = trot. |
| Ground speed blend | Ease-out that reaches the target exactly 0.15 s after the stick or key changes, then holds it |
| Air speed blend | 0.3 s |
| Release back to run | 0.2 s |
| Air control | State may change in air at half the ground rate, never below trot |
| Slopes | Not needed in Level 1 |

## Jump (audit 08)

Measured at 60 Hz with the trapezoidal step (script: `tuning/simulate_jump.py`, which the tests read back).

| Case | Apex | Time to apex | Airtime |
| --- | --- | --- | --- |
| Full jump, apex float ON (spec) | 3.54 KL | 0.433 s | 0.783 s |
| Full jump, apex float OFF | 3.52 KL | 0.400 s | 0.733 s |
| Short hop, 3-frame tap, float ON or OFF | 1.37 KL | 0.200 s | 0.417 s |

- The audit's own figures (apex 0.40 s, airtime 0.72 s) hold only with the apex float off. The float rule (half gravity while |vy| < 2 KL/s and jump held) is in the audit too. The playtest ships with the float ON, as the spec says. Tests pin the simulated values above. The toggle is `jump.apexFloat.enabled` in `tuning/tuning.json`, so the owner can compare both.
- Forward distance over one full airtime: 3.9 KL at run and 5.1 KL at sprint (float ON). 3.7 and 4.8 KL with the float off. Level builders use the float-ON numbers.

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

- Fires only when Down is held past 0.8 of stick travel, or a swipe is within 30 degrees of straight down.
- 3-frame hang, then drop at 25 KL/s.
- 3-frame hitstop on impact.
- Bounce 2.5 KL, or 3.5 KL if jump is held.
- Breaks crumbly sugar. Presses switches. Bounces off enemies.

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

- Forward lead 60% of screen width. 65% while sprinting, 55% on trot, eased over 0.4 s.
- Horizontal follow is hard-locked to the run. Vertical snaps on landing over 0.25 s. Vertical follows freely only beyond 30% from centre.
- The camera never rolls.
- Hush appears as grey creeping in from the left edge, banded by distance. During a chase, shift to a 50/50 frame (player near the middle).
- Foreground layers fade to 30% when they overlap the kitten or a hazard. Coverage cap 20% of frame.
- Warning time: any hazard must be on screen at least 1.5 s before contact at Sprint speed.

## Hush (How it plays, Level 1)

- Grey fog. Colour drains out of everything it touches. The Hush is the only thing in the game that may be grey.
- Hiss and grey edge creep signal distance. Contact is a hit.
- Level 1 has the first Hush chase in the last 35 s, ending in Bobbin's first Flutter.
- Options: Pause the Hush freezes it in place.

## Cogs, colour and night-lights (How it plays)

- Brass cogs: about 200 per level in the full game. Level 1 places about 40 for the playtest. Collecting a cog floods colour back in a soft ring around the player.
- Night-lights: checkpoints every 20 to 40 s. Lit as you pass. They push back grey around them.
- Lost Ribbons: 3 in Level 1, behind the flour sack, atop the highest hanging cup, inside the cookie tin. Ribbons count in the HUD.
- Rewards are never locked by assist options.

## Level 1 · Shelf Life (design.md "Level scripts")

Target length about 3 minutes at normal speed. The playtest version may be shorter but must keep each section below.

1. **Introduce.** Slow auto-walk on the beat past the sleeping mother's tail, first jump by 10 s. Drawer pulls on the dresser: held jump. Teal shelf of saucers, then sleepy cups whose rims need a held jump, cogs hung in the arcs to copy.
2. **Develop.** A sleepy Dust Bunny drifts down behind a slow two-beat shadow and bonks Bobbin off (scripted tumble, cannot restart). Bobbin scrambles behind, then remounts. A tin match-safe drops a matchbox: held overhead it bounces the next falling bunny. A third bunny rolls along the floor: throw it and it pops into a cog. Spice-rack fork. High road: two ink-trimmed jars to wall-kick off (a miss drops to the low road), then a sprint gap and denser cogs. Low road: knock a spoon with a matchbox, a bread board falls as a ramp, with a chalk last-throw line and a slower path if both miss. Both roads rejoin at the sugar bowls: pounce cracks each crust (swipe down through to a cog-lined slide). Night-lights around 40 s, 65 s, 90 s.
3. **Twist.** Teacups hang from hooks under the next shelf and swing on the beat. Handles grab automatically, so jump timing is the route. After a match-safe, the first Moth Usher swoops down in a wide arc onto the matchbox overhead. Night-light around 130 s.
4. **Finale.** Through the door the Count crosses the moon with the key and bows (a visual card, no dialogue). The Hush curls under the door and the cups behind go grey. Frame goes 50/50. Sprint for the dresser end. On the last leap: the swap button flashes, Bobbin springs to the front and Flutters them clear as the Hush nips Button's tail. Iris out mid-air. Then the level-clear card.

Objects: matchboxes from tin match-safes (before the second bunny, two before the spoon, one before the teacups, and at night-lights). Saucers, cups, spice jars, sugar bowls, cookie tin, bread board, flour sack.
Threats: Dust Bunnies (puff-up wheeze about 1.5 s before they move), one Moth Usher (rising wingbeat), the Hush in the last 35 s.
Lost Ribbons: flour sack (pounce the crust on the first bowl's rim, coral thread tell), highest hanging cup (wall-kick off the high road's last jar, ribbon-tail tell), cookie tin (lob a matchbox to tip the lid, rattles off the beat).

Music: M2 "Kitchen Foxtrot" (`assets/music/act-i-kitchen-foxtrot.mp3`) loops for the level. The Hush chase may swap to the Hush ambient loop. J1 plays on level clear. J2 plays on restart. Tempo 112 BPM swing. The beat clock is the sim clock (60/112 s per beat), started when the level starts. Music sync is approximate on the web.

## Controls

| Action | Keyboard | Gamepad | Touch (landscape) |
| --- | --- | --- | --- |
| Trot / sprint | Left / Right (hold) | Left stick X | Left thumb slides left / right, lift to run |
| Jump (tap, hold for height) | Space, W or Up | A | Big Jump button, bottom-right |
| Special (Flutter in L1) | Z or E | B | Button above Jump |
| Throw / scoop | X or J | X | Throw button, bottom-left of centre |
| Lob | X + Up | X + stick up | Swipe up on the throw button |
| Throw down (in air) | X + Down | X + stick down | Swipe down on the throw button in the air |
| Pounce (in air) | Down | Stick down in air | Swipe down on the right half in the air |
| Swap | Q or Shift | Right shoulder (index 5) | Swap button, left edge, top |
| Pause | Esc or P | Start | Pause icon, top-right |

- Left-handed layout (touch and on-screen labels): mirror every touch zone left to right.
- Touch targets at least 44 px CSS. All tap zones inside the safe area.
- Audio unlocks on the first tap or key press (browser rule). The title says "Tap to start" through `BB_t`.
- One-thumb mode (assist): sprint and trot automatic; only jump, throw and swap remain.

## Options (accessibility, CLAUDE.md required)

Reachable from the pause menu. Each item is a toggle or cycle, labelled with a `settings.*` string.

- Game speed 100%, 75%, 50%. Implemented by stepping fewer fixed steps per real second (`BB.tickSeconds`). Music `playbackRate` scales with it, with `preservesPitch` on. dt never changes.
- One extra hit before restart.
- Auto-aim for throws.
- Pause the Hush (freezes it in place).
- Hazard outlines (thicker ink around hazards).
- Reduce flashing (no full-frame flashes, no pulsing). Off by default; the user chooses.
- Reduce shake. Level 1 has no shake; the iris-out is a wipe, not shake.
- Sound captions. When an SFX plays, show its caption text from the catalog.
- Left-handed layout.
- One-thumb mode.

Assist never locks ribbons, cogs, Gold Reel progress or the level-clear card.

## Colour and art rules (CLAUDE.md readability)

- Everything touchable is inked (black or dark outline) and flat-coloured. Backgrounds are painted and line-free (soft gradients or texture, no ink lines).
- Grey is only the Hush. No grey props, cups, outlines or UI in Level 1. The pause overlay dims the scene with deep ink-blue, not grey. Placeholder cups are tinted, never grey.
- Water, suds and steam are pale aqua, never pure white. Level 1 has none; if any appears, use pale aqua.
- Hazards never rely on red versus teal alone. Use shape, outline or motion too.
- Button: ginger-orange body, cream muzzle and belly, charcoal-black paws, forest-green bandana, small gold bell.
- Bobbin: creamy-white fur with a thick ink outline, red bandana, silver sewing thimble on head.
- Art is placeholder shapes drawn in canvas. Do not use the scene key art as sprites.
- Palette reference: dusty rose wall glow, teal shelves, butter-yellow accents, moonlight and the pilot light (design.md, Level 1 "Look").

## Localization (CLAUDE.md)

- Every player-facing string comes from `BB_t(key)`, generated from `localization/Localizable.xcstrings`.
- No string literal may reach the player. Labels, captions, card text and HUD all go through `BB_t`. A missing key throws.
- New keys are added to `localization/Localizable.xcstrings` (the source of truth). For a key the playtest needs, add the English value under `en` with state `translated`. Add the other six languages with the English value and state `new`, so translators see it in Xcode. List every new key in the report.
- The playtest runs English only for now. Other languages are M9 work.

## Test hook (`window.BB`)

The engine exposes a deterministic API so tests do not depend on wall-clock time. A test never touches `game.js` internals.

- `BB.start(levelId = 1, opts?)` starts a run from the title or the map. `opts` may set `testMode: true` (see below) and `apexFloat: true|false`. `apexFloat` overrides `jump.apexFloat.enabled` for that run in any mode, because `BB.tuning` is frozen and the owner needs to compare both. Test 3 uses it for the float-OFF case.
- `BB.advance(frames)` runs fixed steps synchronously. Returns the state.
- `BB.tickSeconds(s)` runs the real-time accumulator for `s` seconds at the current game speed. Use it to test the speed assist.
- `BB.setInput(obj)` sets held actions: `{left, right, down, up, jump, special, throwBtn, swap, pause}`, each boolean, plus `axisX` and `axisY` in [-1, 1]. `axisY` is stick Y, positive is down; digital Down sets `axisY` to 1 when `axisY` is not given. Pounce and throw-down thresholds read `axisY`.
- `BB.state()` returns `{t, screen, level:{id,length}, player:{x,y,vx,vy,width,grounded,airtime,leader,together,fluttersLeft,dazed,apexY,apexT}, hush:{x,active}, cogs, ribbons, checkpoint, hits, held, thrown, options, events, ahead}`.
  - `player.together` is true while Bobbin rides Button. `player.width` is the body width in KL; the scoop box is 1.5x that. `held` is null or `{id, kind}`. `thrown` lists objects in flight as `{id, kind, x, y, vx, vy, distance}`, where `distance` is KL travelled since release.
- `BB.state().ahead` lists upcoming obstacles within 12 KL of the player, sorted by x: `{x, kind, width, top}` in KL. `kind` is one of `gap`, `hazard`, `ledge`, `wall`, `target`, `pickup`. Test bots use this field and nothing else from the engine.
- `BB.events` is an array of `{t, type, data}`, `t` in sim seconds. Types and data:
  - `sfx` `{id}`, where `id` is the catalog sound name, for example `kitten-jump`. Recorded even when audio cannot play.
  - `caption` `{key}`, `checkpoint` `{x}`, `cog` `{count}`, `ribbon` `{count}`, `restart` `{reason}`, `clear`, `pause`, `flutter`.
  - `hit` `{together, action}`, where `action` is `tumble` or `restart`.
  - `throw` `{id, vx, range}`, `scoop` `{id}`, `bounce` `{height}` (KL, from pounce), `colour-ring` `{x, y}`.
  - Tests assert events, not sound output.
- `BB.options()` returns a copy of the options. `BB.options({k: v, ...})` merges and returns the new copy. Keys: gameSpeed, extraHit, autoAim, pauseHush, outlines, reduceFlashing, reduceShake, captions, leftHanded, oneThumb.
- `BB.tuning` is `window.BB_TUNING`, frozen.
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
| `screen-options`, `btn-options` | Options screen, and the button that opens it (title and pause). |
| `screen-pause`, `btn-resume`, `btn-restart` | Pause overlay and its buttons. |
| `screen-clear`, `btn-continue` | Level-clear card and its button. |
| `touch-layer` | Touch overlay. Shown when `navigator.maxTouchPoints > 0` or the URL has `?touch=1`. |
| `touch-left` | Movement zone (left thumb). |
| `btn-jump`, `btn-special`, `btn-throw`, `btn-swap`, `btn-pause` | Virtual buttons. |

Tests use `page.locator('[data-testid="..."]')`. Multi-touch tests use the CDP `Input.dispatchTouchEvent` with two touch points.

## Acceptance tests (tests/)

Each test name is a row in the report.

1. Loads from `file://` with zero console errors. The title shows `app.name` and `title.*` strings from `BB_t`.
2. Run 5.0 KL/s, trot 3.5, sprint 6.5, each within 0.05 KL/s, measured 0.5 s after the input changes.
3. Full jump, apex float ON: apex 3.54 KL within 0.03, time to apex 0.433 s within 0.01, airtime 0.783 s within 0.01. Full jump with the float OFF (set in test): apex 3.52, 0.400 s, 0.733 s. These are the simulated values in the table above, not the audit's continuous ones.
4. Short hop (3-frame tap): apex 1.37 KL within 0.03, airtime 0.417 s within 0.01.
5. Coyote: walking off a ledge and pressing jump 5 frames later still jumps. 8 frames later does not.
6. Buffer: a jump pressed 5 frames before landing jumps on landing. 9 frames before does not.
7. Flutter: fires once per airtime. A second press in the same airtime does nothing. Resets on landing.
8. Pounce: fires only when `axisY` is past 0.8 (or the digital Down rule). Bounce 2.5 KL, or 3.5 KL with jump held, read from the `bounce` event's `height`.
9. Throw forward: initial speed 15 KL/s. Object range 12 KL. Scoop inside 1.5x body. Holding one blocks a second scoop.
10. Hush contact causes a rider tumble. A second hit within 3 s restarts at the last night-light. A hit while alone restarts.
11. Cog pickup increments the cog count and emits a colour-ring event. Ribbons count separately.
12. Speed: at 50%, `BB.tickSeconds(1)` moves the player half as far as at 100%. dt values in the event log are unchanged. Music playbackRate reads 0.5. Pause Hush: the Hush's x does not change over 300 frames.
13. Pause: P or Esc toggles pause. Resume continues. Restart from pause restarts the level.
14. Touch: pointer events on the virtual buttons register inputs. A sprint drag and a jump at the same time both register (multi-touch).
15. Gamepad: a mocked `navigator.getGamepads` with A pressed triggers a jump. Left stick past 0.5 gives sprint.
16. Portrait: the rotate prompt shows in portrait (CSS media query). It hides in landscape.
17. Completability, no cheats: a recorded input log (made by a scripted route while every assist is off, no god mode, Hush not paused) replays from the title with `BB.replayInputs` and must emit the `clear` event within the log's length. The log is saved in `tests/route1.json`. Test 17 fails if the log is shorter than the route.
18. Text: `BB.textLog` after a full run contains only `BB_t` values, and every value is in `en`. No other text reaches the screen. Numerals are exempt: HUD counts are digits drawn directly, not words (they are not localisable).
19. Frame budget: 600 gameplay frames average under 4 ms of JS time in headless Chromium.
20. Screenshots at deviceScaleFactor 2 for an iPhone-size landscape viewport (844 x 390 CSS, `isMobile`, `hasTouch`): title, options, gameplay start, Hush chase, finale, pause, touch overlay, and portrait prompt.
21. Audio: `canPlayType('audio/mpeg')` reports a playable format in the test browser. Sound events fire for jump, throw, cog and clear.

## Deviations (report them)

- Art is placeholder canvas shapes, not the M3 atlases.
- The 30 s opening film is replaced by a title card.
- Camera zoom is fixed at 30 KL wide. No zoom-out states.
- Only Level 1 exists. The map shows only Level 1 as playable.
- Music sync is approximate on the web.
- Apex float is ON per spec. Its effect is in the jump table above.

## Known gaps in the first playable build

Recorded from the first full run. Each one is open; none is hidden by a test.

- **Ribbons.** The route collects 0 of 3 Lost Ribbons. The highest cup (r2) is reachable from the teacups by a jump onto the hanging cup, then a jump. r1 is revealed only after the first bowl's crust is pounced, and r3 only after the cookie-tin lid is tipped. Neither hidden ribbon is tested.
- **The Hush never closes.** `hush.chaseKLs` is 4.8, below `run.runKLs` 5.0, so a run-pace player is never caught. Test 20's hush-chase shot requires the Hush within 15 KL. That is a playtest threshold, not a number from this spec. Owner: set `chaseKLs` above run speed and below sprint (5.8 is a candidate). That changes the route, so re-record it.
- **Cogs.** Level 1 places 46 cogs. `collect.cogsPerLevelPlaytest` says 40. Owner: pick one.
- **One-thumb mode keeps Special.** The "One-thumb" section says only jump, throw and swap remain. The finale pit at 770 to 776 needs Flutter, and an assist must never lock the clear. Owner decision.
- **Touch buttons are translucent.** Jump reads olive over teal and Throw reads butter over pink. The art rules say touchable things are flat-coloured. Owner: decide whether on-screen controls are in scope.
- **Route margin.** The recorded route clears on frame 9657 of 9657, with no spare frames. After any timing change, re-record with `node web-playtest/tests/record-route.js` (writes `tests/route1.json`), then run the suite.
- **Bobbin's thimble** is drawn pale blue-silver (`#9fb8e0`) so that grey stays the Hush's colour. The art brief says silver.
- **Platform.** Chromium only. iOS Safari, real multi-touch on a phone, and audio unlock on iOS are unverified.

## Acceptance for the whole task

- Every test in the list above passes in headless Chromium, with screenshots saved.
- `index.html` opens from `file://` on desktop, and in iPhone-size landscape emulation.
- No console errors. Test 18 proves no hard-coded player text.
- Generated files (`tuning.js`, `strings.js`) match their sources (the build tools rerun with no diff).
- Nothing outside `web-playtest/`, `tuning/` and `localization/Localizable.xcstrings` changes.
