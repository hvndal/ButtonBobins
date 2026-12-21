# Browser playtest to Swift: porting log

The browser playtest in `web-playtest/` is a throwaway harness. The shipping game is Swift 6 and SpriteKit. This file records, one section per piece of browser work, what the behaviour is, which `tuning/tuning.json` keys drive it, and which folder from `docs/ARCHITECTURE.md` it belongs in. Port from this file, not from `game.js`.

Rules that carry over unchanged:

- Gameplay numbers come from `tuning/tuning.json`. Text comes from `localization/Localizable.xcstrings` by key.
- Swift folders: `ButtonBobbin/App/`, `Game/Scenes/`, `Game/Entities/`, `Game/Physics/`, `Game/Levels/`, `Input/`, `Audio/`, `Save/`, `Store/`, `Localization/`, `Resources/`.
- The browser is not the spec for feel. `docs/variable-audit.md` and `tuning/tuning.json` are.

Earlier browser work (the Level 1 engine, controls, options, art) is described in `web-playtest/SPEC.md` and is not repeated here. This log starts with the multi-level shell.

---

## 1. Level metadata and per-level tempo

Browser: `web-playtest/levels-meta.js` (`window.BB_LEVEL_META`), hand-written. One row per level 1 to 15.

Row fields:

| Field | Meaning |
| --- | --- |
| `id` | 1 to 15. |
| `act` | 1 to 5. Levels 3n-2 to 3n belong to act n. |
| `titleKey` | Catalog key `level.N`. The act heading uses `act.N` and `act.N.label`. |
| `music` | Level loop track id, for example `act-i-kitchen-foxtrot`. |
| `boss`, `bossMusic` | True on levels 3, 6, 9, 12 and 15, with the boss cue id. |
| `bpm` | Filled from tuning `beat.bpmByLevel[id]` at load. Never typed in the meta file. |
| `lengthKL` | Level length in KL once built. Level 1 is 800. Others are null. |
| `built` | True only when the level is playable. Only level 1 today. |

Shared cues: `level-clear-jingle`, `retry-jingle`, `the-hush-ambient-loop`.

A level file registers `window.BB_LEVELS[id] = {id, lengthKL, entities, onStart?, onStep?, hush?:{chase:false}, music?:{...override}}`. `name` and `music` no longer live in the level file; they come from the meta row. A level is playable only when it is both `built` in the meta and registered. `hush: {chase: false}` turns the chase off (the Hush sits at infinity).

Beat clock: `seconds per beat = 60 / bpm`, started when the level starts, advanced by the fixed 60 Hz sim step. Level 1 is exactly 60/112, which the recorded route depends on. Cup swing in Level 1 is `cup.swingBeats * beatS`.

Tuning keys: `beat.bpmByLevel` (levels 1 to 15), `beat.bpmNote`, `beat.goldenWindowMs`, `beat.goodWindowMs`, `beat.assistWindowMs`. The old `beat.bpmLevel1` is gone.

Known simplification: levels 8 (76 rising to 100), 12 (records at 90, 120, 150) and 15 (120 pushed toward 160) change tempo mid-level in the design. The browser holds the starting tempo. Swift should read a tempo curve per level when those levels are built (`Game/Levels/`).

Music mapping, to carry into `Audio/`:

- Acts I to IV: `act-i-kitchen-foxtrot`, `act-ii-sewing-room-rag`, `act-iii-waterworks-jug-band`, `act-iv-parlour-stride`.
- Act V levels 13 and 14 use `act-v-count-cobwebs-tango` as a stand-in. `docs/design.md` and `docs/art-and-audio.md` name no Act V level loop. Decide this before building those levels.
- Boss cues: `boss-ol-crackle` (3), `boss-snip-and-snap` (6), `boss-the-mangle` (9), `boss-maestro-vox` (12), and the Tango for 15.
- There is no menu music. M1 and M14 sources exist in `Audio/Music/` and are unused.

Swift folder: `Game/Levels/` (metadata table and level loader), `Audio/` (track ids, which loop plays in which level). Tuning read from the bundled `tuning.json`.

## 2. Screen flow

Browser: DOM overlays in `index.html`, driven by `game.js`. Style is a 1930s cinema programme: ink-blue panels, butter and gold, coral accents. Nothing is grey. Locked state is shown by a lock shape and dim ink-blue, not grey.

Flow:

```
title (Tap to start) -> main menu -> Play | Levels | Options | How to play
                          |            |
                          |            +-> level select -> gameplay -> pause (Resume, Restart, Levels, Options)
                          |                                    |
                          +<---------- results card <-----------+ (on clear)
```

Rules:

- Title button `btn-start` goes to the main menu. It is also the audio-unlock gesture.
- Enter on the title opens the main menu only once. In the browser a focused button takes Enter itself, and with focus elsewhere the key handler opens the menu and swallows that Enter (`preventDefault`), so the same keypress cannot land on the newly focused Play button. In Swift, give a confirm press one owner per screen change: the transition consumes the input, and the next screen sees only fresh presses.
- Main menu: Play (`btn-play`), Levels (`btn-levels-menu`, label `menu.level_select`, "The House"), How to play (`btn-help`), Options (`btn-options`).
- Play starts the first level that is built, open and not yet cleared. If none, it opens the level select.
- Level select groups cards by act. House order: Act V at the top, Act I at the bottom; within an act the levels run 1, 2, 3 left to right. Each card has one of three states, and a cleared mark, best cogs and Lost Ribbons found 0 to 3:
  - `soon`: not built. Wins over locked. Dashed card, "Coming soon".
  - `locked`: built, but the previous level is not cleared.
  - `open`: playable.
- Pause gains a Level select button. Options opened from the menu, or from pause, return to where they were opened.
- Back or Escape: closes options, or goes from levels or help back to the main menu. During a run Escape stays the pause key.
- Gamepad cannot navigate the menus yet (touch, mouse and keyboard only). Add focus navigation in Swift from the start.

Swift folder: `App/` for SwiftUI menu routing (title, main menu, level select, how to play, options). `Game/Scenes/` for the level scene, the pause scene and the results scene. Navigation state belongs in one `@MainActor` model, not spread across scenes.

## 3. Results card

Browser: `screen-clear`, built by `refreshClear()` from the object `commitClear()` returns. `BB.state().results` exposes it.

Shown on level clear:

- Cogs found out of the level total, Lost Ribbons found out of 3, time as minutes and seconds, hits taken.
- A "new best" line when this run beat the saved best cogs or the saved best time. A ribbon found for the first time is saved and flagged (`newRibbons`) but does not by itself show the line; decide in Swift whether it should. It never shows on a first clear.
- Buttons, in order:
  - `btn-next`: Next level. Shown (and `btn-continue` hidden) when the next level is built and open.
  - `btn-continue`: Continue. Shown instead of Next when there is no next playable level. It goes to the main menu.
  - `btn-levels`: Level select. Always shown.
  - `btn-retry`: Retry. Always shown. Starts a fresh run of the same level with the event log cleared.
- The clear jingle (`level-clear-jingle`) plays as the card appears. The retry jingle (`retry-jingle`) is unchanged: it plays when the player is put back at a night-light after a hit, not when Retry or Restart is pressed.

Result fields: `level, cogs, cogTotal, ribbons, ribbonTotal, ribbonIds, timeS, hits, restarts, firstClear, newBestCogs, newBestTime, newRibbons, nextLevel`.

Time is sim time (fixed-step seconds), not wall time, so pause and slow-motion assist do not change it. Keep that in Swift: time the sim, not the clock.

Text rules the browser enforces, which Swift should keep through the String Catalog: no number-in-sentence strings (there are no `%d` keys). Counts are drawn as numerals next to a label key.

Tuning keys: `collect.ribbonsPerLevel`, `collect.cogsPerLevelPlaytest`. Level totals come from the level data.

Swift folder: `Game/Scenes/` (results scene), `Save/` (the record it writes), `Localization/`.

## 4. Save format and merge rule

Browser: `web-playtest/save.js` (`window.BB_SAVE`). Storage key `bb.save.v1` in `localStorage`. This mirrors the future Swift `SaveStore` on purpose, so the Swift JSON can be the same shape.

```json
{
  "version": 1,
  "levels": {
    "1": { "cleared": true, "bestCogs": 19, "ribbons": ["r1", "r2"], "bestTimeS": 148.32, "hits": 0 }
  },
  "options": { "gameSpeed": 1, "extraHit": false, "autoAim": false, "pauseHush": false, "outlines": false,
               "reduceFlashing": false, "reduceShake": false, "captions": false, "leftHanded": false, "oneThumb": false }
}
```

Rules:

- A level row exists only after a first clear. No row means never cleared.
- Merge on every clear. The record only gets better:
  - `cleared`: sticky, never goes back to false.
  - `bestCogs`: the larger of old and new.
  - `ribbons`: union of ids. Ribbon ids are strings from the level data (`r1`, `r2`, `r3`).
  - `bestTimeS`: the smaller of old and new.
  - `hits`: the fewer of old and new.
- Unlock: level 1 is always open. Level N is open once level N-1 is cleared. One at a time, in order. Assist options never change this and never lock a reward.
- Unreadable, missing, wrong-version or hand-edited data loads as the defaults. Unknown keys are dropped. Bad rows are dropped one by one. A storage failure falls back to memory for the session.
- Options persist between visits under `options`. Only booleans and numbers are kept. `gameSpeed` must be one of the speeds in tuning.
- Test mode never reads or writes the real save unless the test asks for it with `save: true`. Swift equivalent: unit tests and UI tests use an in-memory `SaveStore`.

Tuning keys: `options.gameSpeeds` (valid `gameSpeed` values). The `collect.*` keys are not read by the save.

Swift folder: `Save/`. A `SaveStore` protocol with a local JSON file and an `NSUbiquitousKeyValueStore` mirror, last write wins (as `docs/ARCHITECTURE.md` says). Because the merge rule is "only gets better", last-write-wins on the whole blob can lose a better result from the other device. Port `recordClear` as a pure function and merge the two blobs with the same rule when iCloud reports a conflict. Version the blob with `version`, and migrate on read.

## 5. URL parameters

Browser only. They exist so a tester can jump around. In Swift they become debug launch arguments (`-level 2`, `-unlockAll`, `-resetSave`), compiled into debug builds only.

| Parameter | Behaviour |
| --- | --- |
| `?level=N` | Starts level N directly, skipping the menus. Only if N is a plain whole number, the level is built and registered, and it is open (or `unlock=all` is on). Anything else falls back to the title, quietly, with no console error. |
| `?unlock=all` | Treats every built level as open for this session. It is never written to the save. Unbuilt levels stay "coming soon". |
| `?reset=1` | Clears the stored save and its options, then removes the parameter from the address bar so a reload keeps whatever is saved afterwards. |

Combine freely: `?reset=1&level=1` clears and starts level 1. `?level=2&unlock=all` starts level 2.

In live mode `?level=N` starts running at once. Music waits for the first tap or key press (browser rule); iOS has no such rule.

Swift folder: `App/` (launch arguments parsed in one place, DEBUG only).

## 6. First-time help ("How to play")

Browser: `screen-help`, reachable from the main menu (`btn-help`), back button `btn-help-back`. One screen, three columns: keyboard, touch, gamepad. A goal line sits above them.

Catalog keys: `menu.help`, `help.goal`, `help.keyboard`, `help.touch`, `help.gamepad`, `help.keyboard.body`, `help.touch.body`, `help.gamepad.body`. Each body is one multi-line catalog value, shown with CSS `white-space: pre-line`. Do not split a body into separate keys in Swift; translators need the whole list in context.

On iPhone and iPad in Swift, the touch and gamepad columns matter. The keyboard column applies to iPad with a keyboard. Show the column that matches the connected input first.

Swift folder: `App/` (a SwiftUI view), `Localization/` (the eight keys).

## 7. Options persistence and the text guard

- Options now persist (section 4). `BB.options(obj)` and the in-game option toggles write to the save. In test mode they do not.
- Test 18 (the text guard) logs every string that reaches the canvas or DOM text in test mode and requires each to be a catalog value or digits only. Consequences baked into the browser UI, which also suit the String Catalog: time is rendered as digit pieces with a drawn colon; lock, tick and cog marks are shapes, not characters; help bodies are whole catalog values; there are no format-string keys.

Swift folder: `Localization/` (keys), `Save/` (options).

## 8. Strings added in this piece

18 new keys in `localization/Localizable.xcstrings`, all seven languages (en, ja, ko, de, fr, es, pt-BR), state `translated`:

`menu.play`, `menu.help`, `levels.locked`, `levels.soon`, `levels.cleared`, `act.1.label` to `act.5.label`, `results.hits`, `help.goal`, `help.keyboard`, `help.touch`, `help.gamepad`, `help.keyboard.body`, `help.touch.body`, `help.gamepad.body`.

The six non-English values are first drafts written for this playtest. They follow the glossary already in the catalog (for example the Hush as シジマ, 고요, die Stille, la Sourdine, el Silencio, o Psiu). A native speaker should read them before release. They are marked `translated`, not `needs_review`, because the brief for this piece asked for real translations in every language with nothing left flagged for review. That makes it easy to mistake a first draft for a reviewed string. Revisit this at M9 and re-flag them if no native speaker has read them.

Existing keys reused: `menu.level_select`, `pause.map`, `results.*`, `menu.continue`, `menu.back`, `act.N`, `level.N`.

Swift folder: `Localization/`. The catalog is shared, so there is nothing to port.

## 9. Test hook additions

For parity tests in Swift (XCTest / UI tests), the browser hook gained:

- `BB.start(levelId, {testMode, apexFloat, save, unlockAll})`. `save: true` opts a test into the real save. `unlockAll` is the test equivalent of `?unlock=all`.
- `BB.levels()`: one row per level, `{id, act, titleKey, music, boss, bpm, lengthKL, built, unlocked, playable, state, cleared, bestCogs, ribbons, bestTimeS, hits}`. `state` is `soon`, `locked` or `open`.
- `BB.save.get()` and `BB.save.reset()`.
- `BB.state().results`: the result object above, or null.
- `BB.state().screen` is one of `title, menu, levels, help, options, play, pause, clear`. `level.id` is null when there is no run.

Test levels: the browser tests register synthetic levels 2 and 3 through `window.BB_LEVELS` to exercise Next level and the unlock chain, because only level 1 is real. Swift should do the same with an injected level table, not by hard-coding fake levels in the app.

## 10. Headbutt and Purr Dash

Added to the browser engine so Level 2 can be built on it. The Swift port should match the browser's behaviour step for step. All of it runs in the fixed 60 Hz step and counts frames, never seconds, so game speed and Extra hit cannot change any of it. Every number is a `tuning/tuning.json` key. Section "Headbutt and Purr" in `web-playtest/SPEC.md` has the full rules and tests 33 to 49 are the parity checks.

**Headbutt (Button leading only).** The leader decides what Special does: Button leading starts a Headbutt, Bobbin leading flutters in the air and is refused on the ground. The lunge launches on frame 1 with no wind-up and keeps its full speed on the press step (no ramp). It runs `headbutt.activeFrames` steps at `headbutt.speedKLs`, so it covers `speedKLs * activeFrames / 60` KL, then a recover of `headbutt.recoverFrames` steps in which no new Headbutt can start. A repeat gap sits on top of the recover: the next Headbutt can start no sooner than `headbutt.repeatFrames` (72) steps after the last one STARTED (ground or air; the gap is never below `activeFrames + recoverFrames`), kept as one timestamp (`hbNext`, the frame of the next allowed start) that a Swap, pounce, wall-kick or bonk does not reset and a checkpoint restart clears. A press inside the gap does nothing at all: no lunge, no refusal, and the airtime's air Headbutt is not spent (check the gap before spending it). During a Purr Dash the lunge speed is `min(speedKLs, runKLs * dashSpeedMult)`, so the pair never goes faster than the 1.6x cap; the lunge speed is stored when the Headbutt starts, and when the dash starts a lunge already running (or speed still easing off one) is clamped to the dash speed on that step. In the air gravity is held off through the lunge (`holdHeightInAir`), and an airtime allows `headbutt.perAirtime` (1) air Headbutts, refreshed where the Flutter is (landing, any take-off, wall-kick, bounce); without that limit Headbutts chain across any pit. A hit zone `headbutt.reachKL` in front of the head checks each entity every step: a smashable breaks (it is removed, its reveal item appears, sound `scissor-crunch`), freezes the player for `headbutt.hitstopFrames` steps (the lunge frames do not count down while frozen) and adds a camera kick (skipped under Reduce shake); a shoveable slides at `shoveKLs` slowing in a straight line to a stop over `shoveFrames` steps (it stops at a solid, and carries what stands on it). A solid that is neither smashable nor shoveable stops the lunge: speed 0, a short stumble, no hit-stop, event `headbutt-bonk`. A shoveable solid never bonks, not even on the step that shoves it: the dish is what is being pushed, the player is held at its back edge, and the lunge runs its full `activeFrames` and recovers as normal (the browser used to bonk on the dish and cut the lunge from 10 steps to 7). Decide it by the kind (a `shoveable` protocol flag), not by whether the dish moved, so a dish pinned against another solid also does not bonk; the browser has no fixture for that case, so it is untested there. Walking into a smashable does not smash it. Bobbin leading and Special on the ground plays a visible refusal for `refuseFrames` steps and the `bobbin-bark` sound, but only on a level where the Headbutt is on (see the gate below). Swap during a lunge cancels it, including the Swap the Purr Dash takes back at its start (see Purr Dash). Tests 36 and 48. **A shoveable slides the way the Headbutt went**, away from the brothers, left or right: store the direction on the object when it is shoved (`shoveDir`, the lunge's `dir`), move it by `d * dir` each step, and stop it against the first solid on the side it is travelling toward (for a left shove a solid whose right edge is at or left of the object's left edge, `s.x1 <= e.x0` and `s.x1 > e.x0 - d`). The first manual-movement build shoved right whatever the facing, so a left Headbutt pushed the dish into the player and ran him past it (found by a verifier; test 53 now covers it). `Game/Entities/` (props) and `Game/Physics/`.

**Purr meter.** `purr.steps` (3) steps, one banked per `purr.actionsPerStep` (2) air actions in a chain: Flutter, a pounce bounce, a wall-kick, and an airborne Headbutt that smashes or shoves. Landing or a hit ends the chain (banked steps stay, the part-way count is lost). A checkpoint restart restores the banked steps. Full fires `purr-meter-full`. A pounce counts only if the surface it hits reacts to it: decide at the pounce IMPACT, not at the bounce take-off. The surface's kind has an `onPounce` hook (a protocol method in Swift) and it did not answer "no reaction" (the browser's `false`); an enemy, a crackable bowl and a target will. On any other surface (plain floor, ledge, wall top, dish) the impact ends the chain (`purr-chain-end`, why `land`) and the bounce that follows still happens at `pounce.bounceKL` but is not counted. Without this a hop on flat floor filled the meter in about 83 steps (the first version counted every bounce). Test 44.

**Level moves gate.** A level can switch moves off: `moves: {headbutt, purr}`, each defaulting to on (in Swift: optional fields on the level definition, absent means true). Off, the Headbutt press is ignored for Button (no lunge, no refusal, no sound) and Bobbin's ground Special is silent as well (no refusal mark, no wobble, no `bobbin-bark`, no `headbutt-refused` event, because the level teaches no Headbutt to refuse; his air Special is still the Flutter), nothing counts toward the Purr meter, the Purr Dash cannot start, and the HUD hides what belongs to the move (Special button while Button leads, Purr button, pips and aura, the meter row). Level 1 sets both off: it teaches Swap and Flutter, and with them on a run jump plus an air Headbutt, or a Purr Dash, crossed the finale pit (770 to 776) with no Flutter. Tests 45 and 46.

**Purr Dash.** With a full meter: Swap held `purr.longPressS` (0.3 s, 18 steps), Swap with Special as a chord (Special pressed while Swap is held, or both on one step; Special first and Swap later is not a chord, see section 11), a dedicated Purr Dash button, or the left shoulder on a pad. A single button is allowed beside the chord (audit "Input conflicts"). The dash holds `purr.dashSpeedMult` (1.6) times run speed for `purr.dashDurationS` (3.0 s, 180 steps), then eases back over `purr.dashEaseOutS` (0.4 s, 24 steps), and the Hush front is blown back `purr.hushPushKL`. A Swap that was part of the long press or chord is taken back, so the leader is unchanged, and if that hands the lead back to Bobbin it cancels any Headbutt Button started during the hold (lunge or recover) on the same step, so Bobbin never leads with a Headbutt phase or action live (test 48: Bobbin leading, Swap held, Button's air Headbutt smashes the overhead slab and fills the meter, the dash takes the Swap back at hold step 18). The browser fires Swap on the press and undoes it when the dash starts, which keeps the non-full path unchanged; Swift can do the same or wait the 18 steps before swapping, but then the swap-on-press feel changes and the route canary needs checking.

Tuning keys: `headbutt.*` (`activeFrames`, `speedKLs`, `recoverFrames`, `reachKL`, `holdHeightInAir`, `perAirtime`, `repeatFrames`, `smearFrames`, `shoveKLs`, `shoveFrames`, `refuseFrames`, `kickKL`, `kickFrames`, `crumbFrames`), `purr.*` (`steps`, `actionsPerStep`, `longPressS`, `dashDurationS`, `dashSpeedMult`, `dashEaseOutS`, `hushPushKL`, `auraFrames`). `smearFrames`, `refuseFrames`, `kickKL`, `kickFrames`, `crumbFrames` and `auraFrames` are render-only. `beat.bpmByLevel["99"]` is a browser test-level tempo; Swift ignores it. From the audit: launch on frame 1, hit-stop 3, smear 1 to 2, 3 steps, 0.3 s hold, 0.4 s ease-out, 1.6x cap. Everything else is a proposal, flagged as such in the `tuning.json` notes.

Events to keep, for tests and sound captions: `headbutt`, `smash`, `shove`, `headbutt-bonk`, `headbutt-refused`, `purr`, `purr-chain-end`, `purr-full`, `purr-dash`, `purr-dash-end`. Test-hook state: `player.action` (`pounce`, `headbutt`, `flutter`, `none`), `player.headbuttsLeft`, `player.headbutt` (`phase`, `frame`, `hits`, `lungeLeft`, `refuseFrames`, `cooldownFrames`: steps still to wait, 0 means the next press starts one), `level.moves` (`headbutt`, `purr`), `purr` (`value`, `steps`, `banked`, `chain`, `full`, `dashing`, `dashLeftS`, `dashFramesLeft`). Engine hooks for level code: `onHeadbutt`, `onPurrDash`, `purr()`; a level kind opts in with `smashable` (a flag or a predicate), `onSmash`, `smashSfx`, `shove` or `onPounce` (called at a pounce's impact; returning false means no reaction, so the Purr chain ends instead of counting).

**Input.** Keyboard: Z or E is Special, C or K is Purr Dash, Q or Shift held 0.3 s. Gamepad: B is Special, left shoulder is Purr Dash, right shoulder with B is the chord. Touch: the Special button is labelled by the leader (`move.headbutt` or `move.flutter`), a forward swipe on the right half is Special, a Purr Dash button sits beside Throw in the right-edge cluster (browser, interim) and glows when the meter is full (both are hidden on a level without the move, and the Special button dims, class `cooling`, while the Headbutt repeat gap runs), and the Swap button held 0.3 s is the long press. The Purr button mirrors in the left-handed layout. One-thumb mode only automates running in the browser and hides no button, so the swipe and the Purr button stay (not covered by a test).

**Headbutt rate (was an open tuning issue).** Pressing Special on every available step used to average 9.9 KL/s on flat ground in the browser (10.1 at sprint, 10.7 hopping with an air Headbutt on every hop), above sprint (6.5), the Purr Dash (8.0) and the audit's 1.6x cap. `headbutt.repeatFrames` is now 72 (1.2 s), and the measured worst case is 7.80 KL/s (ground 6.45, sprint 7.56, sprint hop with an air Headbutt 7.80; 60 steps gave 7.97, 48 gave 8.40). The 72 is a proposal chosen by measuring, not an audit number: re-run the same four mashes in Swift (test 43) and keep every case at or under `runKLs * dashSpeedMult`. Level 2 is not built, so the gap is untested against its real Headbutt spacing.

**Sounds and captions.** New sfx files `headbutt-dash`, `purr-dash`, `purr-meter-full`, `scissor-crunch` (converted from `Audio/SFX/*.caf`). Five new catalog keys `caption.sfx.headbutt`, `caption.sfx.smash`, `caption.sfx.purr_full`, `caption.sfx.purr_dash`, `caption.sfx.refuse` (en `translated`; the other six languages hold the English text with state `new`). The three `help.*.body` values were rewritten in all seven languages (first drafts) to describe the two moves.

**A bug fixed on the way.** A pounce from the floor never bounced in the browser: the bounce took off but left the step's vertical move at 0, so the ground check landed the player again on the same step. The first step of the new arc is now applied, and the apex is the 2.5 KL `pounce.bounceKL` gives. Port the fixed behaviour, not the old one. Test 37 checks it.

**Test fixtures.** Level 99 (`web-playtest/level99.js`) is a test-only level registered in the level table but absent from the metadata rows, so no menu shows it. It is 400 KL long with a clear at the end. It holds a smashable crust, a plain wall, a shoveable dish, a kick wall, a 5 KL wall, a 6 KL crust column, a wide hazard (12 KL), and a springboard station from 352 to 372 with an overhead crust slab at 360 that only an air Headbutt reaches, plus two kinds that answer a pounce (a `springboard` that always does, a `crackboard` that does once) over a floor that does not, which is what the Purr chain tests need: a pounce banks steps only on a springboard, and the test helper that fills the meter runs on one. `BB.start(99, {testMode: true, startX})` starts part-way along the level so each test stands at one station. In Swift put an equivalent fixture level in the test target only (injected level table, as section 9 says), and give the test hook a `startX`-style option for the same reason. Tests do not depend on Level 2.

**Recorded route on level 99.** `web-playtest/tests/route99.json` is an input log (assists off, no god mode, Hush not paused) that clears level 99 end to end with the Headbutt and the Purr Dash on: smash a crust, jump a wall and a dish, Swap to Bobbin and Flutter onto a 5 KL wall, Swap back and smash the 6 KL column, bank 3 Purr steps on the springboard, start the dash and cross the 12 KL hazard with a held jump, a Flutter, a Swap and an air Headbutt, then run to the end. Test 47 replays it and needs it to clear within the log's own length. Swift should keep the same kind of recorded-route test for the new moves: the replay format is the engine's own, so record a new log from the Swift build with the same bot or a person, and re-record after any timing change. The log was made by a scripted bot (`tests/record-route99.js`, which uses only the test hook), not by a person, and the dash is not strictly needed for the hazard (5 of 360 sprint timings cross without it).

**Not built in the browser: the Purr haptic, the brass line, the ambience dip.** Three Purr feedback items in the design docs are not built in the browser build and must be built in Swift. (1) A rising purr haptic as the meter fills (audit Haptics row 538, "a rising purr as the meter fills"): a Core Haptics continuous event on `Haptics/` whose intensity and sharpness rise with `purr.banked` from 0 to `purr.steps`, restarted or stepped up on each `purr` event that banks, held while the meter is full, and cleared on `purr-dash-end`; no-op where haptics are unsupported or when the haptics toggle in settings (the audit's Haptics row asks for one) is off. (2) A brass line added to the music during the Purr Dash. design.md, Purr meter, says the Dash is "a few seconds of golden speed that blows the Hush back and adds a brass line to the music", and the audit's layers row asks for 4 stems per track (rhythm, bass, melody, brass) added on the next bar. So bring the brass stem of the current track in on `purr-dash` (on the next bar) and out on `purr-dash-end`, in `Audio/` on the music bus. The audit's current-state column also says "full band at full Purr", which could be read as the band coming in when the meter is full; the design's wording is the dash, and that is what this section follows, but it is Herman's call. No brass music stem exists in `docs/art-and-audio.md` (only the `purr-dash` brass sting and the cog-pickup ding), so the stems themselves are an asset gap to fill first. (3) The audit's Mix row 421, "Purr Dash dips ambience 3 dB": lower the ambience bus by 3 dB for the dash and restore it when the dash ends, in `Audio/` (an AVAudioEngine bus gain ramp). The browser build has no haptic code and no ambience loop, and plays music as one mp3 per track through a single `Audio` element and each sound through its own `new Audio` with no buses, so none of the three has anything to match step for step. Their triggers are events the engine already fires (`purr`, `purr-full`, `purr-dash`, `purr-dash-end`), and no tuning key exists for them yet; when they are built, put their numbers in `tuning/tuning.json` (the ambience dip is the audit's 3 dB; the haptic curve and the brass fade are not in the audit, so they would be proposals).

Swift folders: `Game/Entities/` (the Headbutt and Purr Dash state machines on the pair, the smashable and shoveable entity protocols), `Game/Physics/` (the lunge's fixed-step motion and its repeat gap, hit zone and hit-stop, shove slide, the bounce fix, the pounce-impact rule for the Purr chain), `Input/` (the chord, the 0.3 s Swap hold, the swipe, the single Purr button, left-handed mirroring), `Audio/` (the four sfx and their captions, the brass stem and the 3 dB ambience dip on a Purr Dash), `Haptics/` (the rising Purr haptic), `Localization/` (the five caption keys and the help bodies), `Game/Levels/` (a level kind marks itself smashable, shoveable or pounce-reactive; the level's `moves` flags; the test level 99), `Resources/` (tuning.json keys, sfx files).

## 11. Purr Dash chord order

The chord that starts the Purr Dash is a **Special press while Swap is held**. A Swap pressed on the same step counts as held on that step, so "both on one step" is the same rule, not a second one. In the browser this is `specP && swapH` (the step's pressed mask for Special, the step's held mask for Swap) and nothing else, evaluated before Swap and Special are acted on, only with the meter full, `moves.purr` on and no dash running. When the chord fires, the Swap that was already done is taken back (the leader is the one it was before) and neither Swap nor Special is applied again that step.

The other order is not a chord. Special pressed first has already fired its move (a Flutter cannot be taken back), so a Swap pressed on top of a held Special is a plain Swap: the leader changes, no dash starts and the meter stays full. The first version also tested `swapP && specH`, which treated a Special held from earlier as part of the chord, started a dash, ate the Swap and spent the whole meter; a mid-air Flutter then Swap to Button for a Headbutt turned into an unwanted dash. Swift should use only the Special-pressed-while-Swap-held test. Holding Swap for `purr.longPressS` and the Purr button (or left shoulder) are the other ways in and do not depend on order. Tuning keys: `purr.longPressS` only for the hold; the chord has no number. Test 49 is the parity check (gaps of 1 and 3 steps in both orders, then Flutter, Swap to Button and an air Headbutt with a full meter). Swift folder: `Input/` (the chord and the 0.3 s Swap hold), with the dash itself in `Game/Entities/`.

## 12. Movement rework

**Status.** The browser engine reads the new keys (the Movement task). Auto-run, the speed states and `oneThumb` are gone from `web-playtest/game.js`; the player steers, the Hush is a slow wall, the camera leads in the facing direction. Port from this section and from `game.js` (`moveToward`, `readStick`, `updateHush`, `updateCamera`), not from the old speed states. What is NOT done is listed under "Not in the browser yet" below, and touch is still the old slide-and-swipe layout (the Controls task replaces it). Every number that is not marked FROM the audit is a proposal from the advisor spec, tuned by nobody yet and never played.

**What changed.** The game is not an auto-runner. It plays like Cuphead: the player decides where the brothers go (walk and run left and right, stop, turn around), controls are tight and readable, and boss fights are set pieces. The Hush is a slow advancing grey wall that punishes dawdling gently and is pushed back by night-lights and the Purr Dash. A fixed-pace chase exists only in a marked set piece. Touch will be a floating stick plus three big inked buttons; the keyboard and gamepad keep working. Sections 10 and 11 above stay true for the Headbutt and the Purr Dash, except that their speed figures quoted "at sprint" and their touch input (a forward swipe, the separate Purr button) are superseded.

**What the browser engine does (rules 1 to 3, 5, 8, 11 to 13 and the Hush and camera below).** All of it runs in the fixed 60 Hz step with the trapezoidal integrator (`dx = (vxOld + vxNew) * 0.5 * dt`). Frames are `round(seconds * 60)`; the per-step speed changes are constants, so time to top speed, stop distance and turn-around are exact and a test can read them from tuning.

1. Stick reading. Dead zone `input.deadzone` 0.15 (a value inside it is no input). The target speed is `walkKLs` 2.5 when the stick magnitude is below `run.stickThreshold` 0.5, `runKLs` 5.0 from 0.5 up, and 0 with no input, so there is no analog speed between the two. **Both edges are sticky (a Schmitt trigger, added after a verifier measured a speed flicker).** Motion starts when the magnitude exceeds `input.deadzone` 0.15 and stops only when it falls below `input.deadzoneRelease` 0.10; run starts at `run.stickThreshold` 0.5 and ends only when the magnitude falls below `run.stickReleaseThreshold` 0.40. Between the two figures the stick keeps its state, so a thumb or a worn stick resting near mid-travel does not flip the target between 2.5 and 5.0 on noise (the camera is locked to the player, so that was a visible judder: 0.5 plus or minus 0.04 gave a swing of 1.667 KL/s in one step, the decel rate). Keep two booleans per player (`moving`, `gaitRun`), cleared on a start and a restart, and apply the dead zone ONCE, on the raw merged axis: the browser's gamepad poll no longer cuts the dead zone itself, because a stateless cut there hides the release band. In Swift this is `InputSource` (`Input/`) producing the raw vector and the movement component (`Game/Entities/`) owning the two booleans. Digital input (keyboard, d-pad) is 1.0 and always runs. Keyboard and d-pad are digital (1.0) and always run. The facing is the sign of stick X past the dead zone, read at the start of the step before any press is handled, so a Headbutt or a throw on the same step goes the new way; with no input the last facing is kept. The facing is not changed during a Headbutt (lunge, hit-stop, recover), a wall-kick lock or a Purr Dash.
2. Stopping, starting, turning. Accelerating takes `groundAccelS` 0.083 (5 steps, 1.0 KL/s per step, 0.208 KL to top speed). Stopping takes `groundDecelS` 0.05 (3 steps, 0.125 KL from a run). A reversal takes `turnS` 0.1 (6 steps from +5 to -5, straight through zero at 1.667 KL/s per step; the brothers carry on 0.125 KL before they come back). Going from a run to a walk slows at the stop rate. There is no landing lag. A `skid` flag is true while a stop or turn begins above `skidSpeedFrac` 0.8 of top speed (state and render only).
3. Air. Speeding up and turning use the ground rates times `airControlRatio` 0.65; letting go, or going from a run to a walk, bleeds `runKLs / airReleaseDecelS` per step (0.3 s, 18 steps, 0.278 KL/s per step). The old floor of "never below trot" is gone, so the air can stop or reverse. The jump numbers are untouched.
5. Wall-kick. The existing kick (a full jump plus 6 KL/s away, stick ignored for 0.15 s) now also flips the facing away from the wall on the kick frame. After the lock, holding toward the wall brings you back.
8. Headbutt. It lunges in the facing direction at 12 KL/s for 10 steps (2.0 KL, left or right), ignores the stick during the lunge, and the facing is locked through the lunge, the hit-stop and the recover. During the recover steps the speed moves toward the stick target at the ground rates.
11. Purr Dash. `runKLs * dashSpeedMult` = 8.0 KL/s in the facing direction for 3.0 s, then eased out over 0.4 s. Holding back brakes to `runKLs`, never below it, and cannot reverse. Jump and the specials work as normal. The Hush front is pushed back 10 KL, and the leash gives way by the same amount (see Hush).
12. Marked chase set pieces. The Hush moves at `chaseKLs` and the camera holds a 50/50 frame whichever way the brothers face. The player moves freely, including turning back.
13. Scoop. A thrown box is not scooped again for `throw.rescoopLockS` 0.5 s after the throw input (audit 09.8; a throw straight down in the air lands under the brothers, who stand still where it lands). A throw goes the way the brothers face at the input frame (forward at `throw.forwardKLs`; up and down as before). Auto-aim only considers targets in front of the facing.

**Left edge.** The brothers stop at x = half the body width (0.4 KL): holding Left at the level start does nothing. My own decision, not in the audit.

**Camera.** `camera.leadAheadFrac` 0.60 means 60% of the 30 KL view (18 KL) lies AHEAD of the player in the facing direction and 12 KL behind: facing right the player sits 0.40 of the way from the left edge, facing left 0.60. The camera mirrors only after the new facing has been held `turnHoldS` 0.2 (12 steps; quick taps back do not swing the frame), then pans over `turnPanS` 0.6 s (95 percent of the move in that time); standing still keeps the last facing's lead, with no recentring. Marked chases use `chaseLead` 0.50 (ignores the facing, no pan), eased over `leadEaseS` 0.4. The vertical dead zone and ease are unchanged. The browser now eases the camera in the fixed step (it was once per drawn frame), so the frame follows the game-speed assist and is the same in every run. A Swift port should do the same. `BB.state().camera` reports `{x, lead, facing, aheadKL}`.

**Hush.** `hush.creepKLs` 2.0: standing still gives 15 s from the 30 KL start gap to contact (14.8 s, contact at half the body width). `maxBehindKL` 30 is a leash: the front is never more than that far behind the player, so standing still anywhere in a level is punished the same way. The leash is `maxBehindKL + slack`, where a Purr Dash adds `hushPushKL` to the slack (the push is not undone by the leash, so the gap is 40 right after a dash from the leash); a night-light, a respawn and a restart clear the slack. `nightLightPushKL` 30: lighting a night-light sets `hush.x = min(hush.x, nightLightX - 30)` (a front already farther back stays). `startBehindKL` 30 is the gap at the level start and every night-light respawn. `chaseKLs` 4.8, `chaseLastKL` 175 and `chaseGapKL` 12 apply only in a marked chase set piece: the chase starts at `length - chaseLastKL` and the front jumps to `chaseGapKL` behind the player. A walker (2.5) is caught about 5 s after it starts, a runner (5.0) gains 0.2 KL/s. Pause Hush freezes the creep, the leash and the night-light push together. `BB.state().hush` reports `{x, active, gap, slack}`.

**Tuning keys.** All read by the engine, in `tuning/tuning.json`.

| Key | Value | What it is |
| --- | --- | --- |
| `run.runKLs`, `walkKLs` | 5.0, 2.5 | top speed with the stick at 0.5 or more; the walk |
| `run.stickThreshold`, `stickReleaseThreshold` | 0.5, 0.40 | the walk-to-run step: run starts at 0.5, ends only under 0.40 |
| `input.deadzone`, `deadzoneRelease` | 0.15, 0.10 | motion starts over 0.15, stops only under 0.10 |
| `run.groundAccelS`, `groundDecelS`, `turnS` | 0.083, 0.05, 0.1 | ground start, stop and reversal times (frames = round(s * 60)) |
| `run.airControlRatio` | 0.65 | air speed-up and turn, as a fraction of the ground rate |
| `run.airReleaseDecelS` | 0.3 | letting go in the air, top speed to 0 |
| `run.skidSpeedFrac` | 0.8 | render-only skid flag |
| `camera.leadAheadFrac`, `turnHoldS`, `turnPanS`, `leadEaseS`, `chaseLead` | 0.60, 0.2, 0.6, 0.4, 0.50 | the lead, its mirror hold and pan, the chase ease, the chase frame |
| `hush.creepKLs`, `maxBehindKL`, `nightLightPushKL`, `startBehindKL` | 2.0, 30, 30, 30 | the slow wall |
| `hush.chaseKLs`, `chaseLastKL`, `chaseGapKL` | 4.8, 175, 12 | the marked chase |
| `throw.rescoopLockS` | 0.5 | no scoop this long after a throw |

Removed from `tuning.json`: `run.trotKLs`, `sprintKLs`, `groundBlendS`, `releaseToRunS`, the old `airControlRatio` 0.5, `camera.leadRun`, `leadSprint`, `leadTrot` and every `manual` sub-object (the `manual` values moved up under the same names). Kept for now: `touch.swipePx` and `slideSpanFrac` (the current touch code still uses them; the Controls task removes them). `options.oneThumb` is gone from the options, the options screen, the strings (`settings.one_thumb` is deleted from the catalog) and the tests; an old save that still holds `oneThumb` loads, ignores it and drops it on the next write.

**Not in the browser yet (do these in Swift, or in the browser first if you want to playtest them).**

- Rule 4, the Level 1 run gap (see the retune list below).
- Rule 6, `input.airJumpFlutters` (Jump in the air also Flutters when Bobbin leads). The key is not in `tuning.json` and no code reads it.
- Rule 7, the pounce edge trigger (the 30-degree cone is built: Down press to impact, `pounce.maxAngleDeg`, `coneMinDropKL`; Swift keeps it, with the coral tell). The browser still pounces on `down` held in the air at the old threshold, so walking off a ledge with Down held pounces. Keyboard Right+Down must keep working.
- Rule 9, hit-stop. Built as a global table (`hitstop` in tuning.json; SPEC "Hit-stop"): one freeze function, per-event lengths in ms, a 150 ms gap and 150 ms per second budget with phase breaks exempt, the simulation paused (frame counter, clock, input recording and replay feeder do not advance) while draw and audio go on. In Swift: a fixed-step loop that skips the step while `freezeLeft > 0` and latches buttons for the first step after. The pounce keeps its own player-only hold.
- Rule 10, dazed locks (Swap and Flutter locked for 3 s). The engine never had a dazed lock.
- The moth's `moth.followKLs` 3.5. The Level 1 moth still locks onto the player's x, so a walking or standing player under it cannot avoid a hit.
- Touch: the floating stick, the three buttons and their keys (`touch.ringRadiusFrac` and the rest of the Controls table in the SPEC) and Easy run. The touch layer is still the old slide (short slide walks, full slide runs, `slideSpanFrac`) plus swipes.
- Art: there are no walk, idle or skid sprites. Idle uses the first run frame, walk the run frames at a slower rate, skid the landing pose.

**Touch buttons and the lane (fixed after a verifier finding; browser, interim).** The old layer's Throw button was in the middle of the screen (42% across, on the floor line), which is where the camera now keeps the player (0.40 across facing right, 0.60 facing left) and the floor and pits he is about to cross, so it hid the Level 1 gap before the takeoff. It now sits at the right edge above Special with Purr beside it (the cluster is one column of Jump, Special and Throw, and the two upper buttons are above the top of a full jump), and test 58 fails if any visible touch button meets the player's box, the lane ahead (`camera.warningS * run.runKLs` = 7.5 KL from his front edge in the facing direction, from the floor strip up to the top of a full jump) or another button, in either facing, either hand, the lead frame and the marked-chase frame (the player 0.50 across, which leaves only about 24 percent of the width right of the lane, 158 px on a 667 px phone), at 844x390, 812x375, 896x414, 932x430, 667x375, 1180x820 and the short browser-tab sizes 844x340 and 667x320 (the column is 8 percent plus 260 px tall, so Pause moved beside Swap). Port the rule, not the pixel positions: a button must stay out of the band the camera uses for the player and the lane (about 25 to 60 percent of the width at floor height), so Swift buttons live at the right (or, mirrored, left) screen edge as the design below has them. The one thing in the design that can enter the band is the floating stick's ring, which only appears under the thumb and is a hollow ring, so check it against a screenshot of the Level 1 gap before the first Swift playtest. `Input/` and the touch overlay in `Game/Scenes/`.

**Touch (design, not built).** Landscape, right-handed by default; the left-handed option mirrors everything. The stick zone is the left half of the safe area. Where the thumb lands an inked ring appears (cream knob) and deflection is distance divided by ring radius, clamped to 1; the ring centre is clamped so the whole ring stays inside the safe area. While no thumb is down, a faint 2 px ink ring with no fill rests at the hint centre, hides on touch and fades back in. The buttons anchor to the safe bottom-right corner plus the margin, as offsets in fractions of the short side from that corner: Jump (the largest) at (0.20, 0.20); Special, left of Jump, at (0.47, 0.14); Swap, above Jump, at (0.16, 0.48). Drawn in the 1930s ink style: a thick outline, a flat cream fill, picture icons and no text, pressed state squashed to 0.92 with a darker fill. Special's icon changes with context: Throw (a paw with the item) when carrying, otherwise Headbutt when Button leads, otherwise Flutter when Bobbin leads, and it is hidden where the level disables the move. Swap shows the Purr meter as 3 pips; with a full meter, a tap shorter than `purr.longPressS` 0.3 s swaps on release and a hold of 0.3 s starts the Purr Dash (a fill arc draws during the hold), and with the meter not full Swap fires on press with no delay. Holding Swap and pressing Special also dashes. Each touch stays bound to the control it started on until it lifts; the stick plus any two buttons work together. Everything is offset by the safe-area insets, including the home indicator, and nothing sits in the notch side. Throw aim: stick neutral or forward throws forward at 15 KL/s; stick up (y at most -0.5, within 60 degrees of up) lobs at 45 degrees; stick down in the air throws straight down; stick down on the ground throws forward. The audit's straight-up fourth arc and the hold-to-preview chalk arc are deferred. `options.oneThumb` is retired and becomes Easy run (flick the stick once and the brothers keep running until you flick the other way or tap the stick zone to stop), and a Button size option (`options.buttonScale`) is new; both need String Catalog keys in all 7 languages, and so do the rewritten `help.touch.body`, `help.keyboard.body` and `help.gamepad.body`, which still describe trot and sprint in the browser. The browser's flick threshold for Easy run is not specified yet. These pending keys are not in `tuning.json`; the Controls task adds them under these names and nothing should hard-code them:

| Key | Value | What it is |
| --- | --- | --- |
| `input.airJumpFlutters` | true | Jump pressed in the air while Bobbin leads also Flutters, once per airtime (rule 6) |
| `moth.followKLs` | 3.5 | A hovering moth's follow speed |
| `touch.ringRadiusFrac`, `knobRadiusFrac` | 0.12, 0.045 | Stick ring and knob radius, fractions of the screen's short side |
| `touch.ringFollowFrac` | 1.25 | Past this many radii the ring is dragged so the thumb stays on the rim |
| `touch.restAlpha`, `restFadeInS` | 0.25, 0.5 | Resting hint opacity, and its fade-in after the thumb lifts |
| `touch.restCentreFrac` | [0.16, 0.30] | Resting hint centre, from the safe bottom-left corner (width, height) |
| `touch.jumpDiaFrac`, `specialDiaFrac`, `swapDiaFrac` | 0.26, 0.20, 0.17 | Button diameters, fractions of the short side |
| `touch.hitSlopMult` | 1.15 | Hit area as a multiple of the drawn radius |
| `touch.safeMarginFrac` | 0.04 | Margin from the safe area's corner |
| `touch.buttonScales` | [0.85, 1.0, 1.2] | The Button size option; at 1.2 keep at least a 0.02 gap between buttons |

**Keyboard and gamepad (built).** Keyboard: Left and Right arrows move (always run); Down is down (a pounce in the air, a throw-down aim); Up is aim up (a lob); Space or W jumps (hold for height); Z or E is Special; X or J is Throw (an alias of Special when carrying, nothing otherwise); Q, Left Shift or Right Shift is Swap (hold 0.3 s for the Purr Dash when full); C or K is the Purr Dash; Esc or P pauses. Gamepad (standard mapping): left stick (radial dead zone 0.15, walk below 0.5, run from 0.5) and d-pad (digital, run) move and aim; A is Jump; B and X are Special (X keeps the design's X-is-Throw habit); R1 is Swap (hold 0.3 s for the Purr Dash); L1 is the Purr Dash; Start pauses. Up to 2 pads; the co-op split is unchanged. Brother Toss has no input yet (Special with empty hands is a Headbutt or a Flutter); decide it before Level 11.

**Level 1 needs retuning, in these places (not done in the Movement task).** Level 1 is crossable by a runner at top speed 5.0, equal to the old run, and the re-recorded route clears it, so nothing here blocks the build; what follows is what no longer matches the design. For `web-playtest/level1.js`: (1) the high-road gap 285 to 287.8 becomes 285 to 288.4 (`shelfHigh2` x0 288.4), a held-jump gap needing 2.6 KL of travel against 3.9 for a full jump and 2.1 for a hop, and the comment says "run gap", not "sprint gap"; bonus routes that sprint used to unlock now need a held jump or a Flutter, never speed. (2) Six night-lights, not five (planned at 160, 255, 356, 500, 640 and 748; the file has 200, 325, 450, 640 and 748), spaced for about 4 KL/s; anything that counts night-lights or their idx needs updating; a night-light now also pushes the Hush back, which changes how the long stretches between lights feel. (3) The chase from x 625: a walking thumb is caught by the 4.8 chase in about 5 s, and the night-light at 640 now pushes the front back inside the chase; keep the floor 625 to 770 flat, with no new hazard. (4) The moth at x 386 hovers on the player's x with no follow lag, so it is unavoidable for a walker and for someone standing still under it (`moth.followKLs`). (5) The bunny warn distance and the fall prediction in the file read `runKLs`; with a walking player they are too late or too short. (6) The finale pit 770 to 776, the scripted Swap and Flutter, the ledge heights, the jars at 262 and 268, the cog arcs, the spoon target at 275.5 stay. (7) Optional: three cogs at x 36 to 39 before the coyote pit, moved from an arc so the total stays at `cogsPerLevelPlaytest` 40. (8) Camera framing: the player now sits 0.40 from the left edge facing right (it was 0.60), so every "visible 18 KL ahead" sightline, and the test 20 screenshots, are different. (9) `docs/design.md` Level 1 text ("Sprint for the dresser's end", "tiptoe is a slow auto-walk") is superseded by the note under its Level scripts heading.

**Tests.** Rewritten, not deleted: 2 (run 5.0 and walk 2.5 after 0.5 s, no input stands still), 14 (a short touch slide walks, a full slide runs, a jump finger at once), 15 (a pad stick walks under 0.5, runs from 0.5), 12 and 10 (they hold Right or walk with the stick), the assist checks in 17 and one other (no `oneThumb`); every test that relied on auto-run now holds Right (`synPlayOut`, the level 99 helper's baseline `T.base`, the coyote probe, the recorder). Tests 43 and 46 lost their sprint cases and use a walk and a run instead. Routes `tests/route1.json` and `tests/route99.json` were re-recorded by the bots in `tests/record-route.js` and `record-route99.js` (they hold Right). New: 50 (stands still, facing kept, left edge), 51 (time to top speed, stop distance, turn-around, walk, air control from tuning), 52 (dead zone, walk and run, booleans and keys), 53 (facing decides the Headbutt and the throw; rescoop lock), 54 (camera lead, mirror hold and pan, chase frame), 55 (Hush creep, leash, night-light and Purr Dash push, the marked chase, Pause Hush), 56 (game speed 50% leaves manual speeds unchanged step for step), 57 (`oneThumb` gone, an old save loads).

**Risks to measure once it is playable.** A walking thumb (stick under 0.5) makes 2.5 KL/s and is caught by the 4.8 chase in about 5 s: consider forcing run during marked chases, or `chaseKLs` 4.5 if Level 1 deaths per checkpoint pass 0.5. A walking jump (about 1.95 KL with the apex float on) may cause short-gap deaths: if gap deaths with the stick under 0.5 pass 10%, drop the walk or lower `stickThreshold` to 0.4. On a full meter, Swap on release adds up to 0.3 s of latency, which breaks audit 07.8 ("acts on the input frame") in that one case; the chord and the C, K and L1 inputs stay instant. Machine-quality translations of the new strings are unreviewed.

Swift folders: `Game/Physics/` (the movement integrator: accelerate, decelerate, turn, air control, wall-kick, Flutter, pounce edge-trigger, the Hush leash, creep and night-light push), `Game/Entities/` (the Button and Bobbin movement and action components, the Hush, the moth's follow, the scoop lockout), `Game/Scenes/` (the camera lead and its mirror pan, marked chase framing), `Game/Levels/` (the marked chase flag, night-light positions, the Level 1 retune), `Input/` (the floating stick, the three buttons, the keyboard and gamepad maps, all emitting the same intents; Easy run), `Localization/` (the new keys). Tuning read from the bundled `tuning.json`.
