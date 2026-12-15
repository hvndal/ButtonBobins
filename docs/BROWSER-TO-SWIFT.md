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

**Headbutt (Button leading only).** The leader decides what Special does: Button leading starts a Headbutt, Bobbin leading flutters in the air and is refused on the ground. The lunge launches on frame 1 with no wind-up and keeps its full speed on the press step (no ramp). It runs `headbutt.activeFrames` steps at `headbutt.speedKLs`, so it covers `speedKLs * activeFrames / 60` KL, then a recover of `headbutt.recoverFrames` steps in which no new Headbutt can start. A repeat gap sits on top of the recover: the next Headbutt can start no sooner than `headbutt.repeatFrames` (72) steps after the last one STARTED (ground or air; the gap is never below `activeFrames + recoverFrames`), kept as one timestamp (`hbNext`, the frame of the next allowed start) that a Swap, pounce, wall-kick or bonk does not reset and a checkpoint restart clears. A press inside the gap does nothing at all: no lunge, no refusal, and the airtime's air Headbutt is not spent (check the gap before spending it). During a Purr Dash the lunge speed is `min(speedKLs, runKLs * dashSpeedMult)`, so the pair never goes faster than the 1.6x cap; the lunge speed is stored when the Headbutt starts, and when the dash starts a lunge already running (or speed still easing off one) is clamped to the dash speed on that step. In the air gravity is held off through the lunge (`holdHeightInAir`), and an airtime allows `headbutt.perAirtime` (1) air Headbutts, refreshed where the Flutter is (landing, any take-off, wall-kick, bounce); without that limit Headbutts chain across any pit. A hit zone `headbutt.reachKL` in front of the head checks each entity every step: a smashable breaks (it is removed, its reveal item appears, sound `scissor-crunch`), freezes the player for `headbutt.hitstopFrames` steps (the lunge frames do not count down while frozen) and adds a camera kick (skipped under Reduce shake); a shoveable slides at `shoveKLs` slowing in a straight line to a stop over `shoveFrames` steps (it stops at a solid, and carries what stands on it). A solid that is neither smashable nor shoveable stops the lunge: speed 0, a short stumble, no hit-stop, event `headbutt-bonk`. A shoveable solid never bonks, not even on the step that shoves it: the dish is what is being pushed, the player is held at its back edge, and the lunge runs its full `activeFrames` and recovers as normal (the browser used to bonk on the dish and cut the lunge from 10 steps to 7). Decide it by the kind (a `shoveable` protocol flag), not by whether the dish moved, so a dish pinned against another solid also does not bonk; the browser has no fixture for that case, so it is untested there. Walking into a smashable does not smash it. Bobbin leading and Special on the ground plays a visible refusal for `refuseFrames` steps and the `bobbin-bark` sound, but only on a level where the Headbutt is on (see the gate below). Swap during a lunge cancels it, including the Swap the Purr Dash takes back at its start (see Purr Dash). Tests 36 and 48.

**Purr meter.** `purr.steps` (3) steps, one banked per `purr.actionsPerStep` (2) air actions in a chain: Flutter, a pounce bounce, a wall-kick, and an airborne Headbutt that smashes or shoves. Landing or a hit ends the chain (banked steps stay, the part-way count is lost). A checkpoint restart restores the banked steps. Full fires `purr-meter-full`. A pounce counts only if the surface it hits reacts to it: decide at the pounce IMPACT, not at the bounce take-off. The surface's kind has an `onPounce` hook (a protocol method in Swift) and it did not answer "no reaction" (the browser's `false`); an enemy, a crackable bowl and a target will. On any other surface (plain floor, ledge, wall top, dish) the impact ends the chain (`purr-chain-end`, why `land`) and the bounce that follows still happens at `pounce.bounceKL` but is not counted. Without this a hop on flat floor filled the meter in about 83 steps (the first version counted every bounce). Test 44.

**Level moves gate.** A level can switch moves off: `moves: {headbutt, purr}`, each defaulting to on (in Swift: optional fields on the level definition, absent means true). Off, the Headbutt press is ignored for Button (no lunge, no refusal, no sound) and Bobbin's ground Special is silent as well (no refusal mark, no wobble, no `bobbin-bark`, no `headbutt-refused` event, because the level teaches no Headbutt to refuse; his air Special is still the Flutter), nothing counts toward the Purr meter, the Purr Dash cannot start, and the HUD hides what belongs to the move (Special button while Button leads, Purr button, pips and aura, the meter row). Level 1 sets both off: it teaches Swap and Flutter, and with them on a run jump plus an air Headbutt, or a Purr Dash, crossed the finale pit (770 to 776) with no Flutter. Tests 45 and 46.

**Purr Dash.** With a full meter: Swap held `purr.longPressS` (0.3 s, 18 steps), Swap with Special as a chord (Special pressed while Swap is held, or both on one step; Special first and Swap later is not a chord, see section 11), a dedicated Purr Dash button, or the left shoulder on a pad. A single button is allowed beside the chord (audit "Input conflicts"). The dash holds `purr.dashSpeedMult` (1.6) times run speed for `purr.dashDurationS` (3.0 s, 180 steps), then eases back over `purr.dashEaseOutS` (0.4 s, 24 steps), and the Hush front is blown back `purr.hushPushKL`. A Swap that was part of the long press or chord is taken back, so the leader is unchanged, and if that hands the lead back to Bobbin it cancels any Headbutt Button started during the hold (lunge or recover) on the same step, so Bobbin never leads with a Headbutt phase or action live (test 48: Bobbin leading, Swap held, Button's air Headbutt smashes the overhead slab and fills the meter, the dash takes the Swap back at hold step 18). The browser fires Swap on the press and undoes it when the dash starts, which keeps the non-full path unchanged; Swift can do the same or wait the 18 steps before swapping, but then the swap-on-press feel changes and the route canary needs checking.

Tuning keys: `headbutt.*` (`activeFrames`, `speedKLs`, `recoverFrames`, `reachKL`, `holdHeightInAir`, `perAirtime`, `repeatFrames`, `hitstopFrames`, `smearFrames`, `shoveKLs`, `shoveFrames`, `refuseFrames`, `kickKL`, `kickFrames`, `crumbFrames`), `purr.*` (`steps`, `actionsPerStep`, `longPressS`, `dashDurationS`, `dashSpeedMult`, `dashEaseOutS`, `hushPushKL`, `auraFrames`). `smearFrames`, `refuseFrames`, `kickKL`, `kickFrames`, `crumbFrames` and `auraFrames` are render-only. `beat.bpmByLevel["99"]` is a browser test-level tempo; Swift ignores it. From the audit: launch on frame 1, hit-stop 3, smear 1 to 2, 3 steps, 0.3 s hold, 0.4 s ease-out, 1.6x cap. Everything else is a proposal, flagged as such in the `tuning.json` notes.

Events to keep, for tests and sound captions: `headbutt`, `smash`, `shove`, `headbutt-bonk`, `headbutt-refused`, `purr`, `purr-chain-end`, `purr-full`, `purr-dash`, `purr-dash-end`. Test-hook state: `player.action` (`pounce`, `headbutt`, `flutter`, `none`), `player.headbuttsLeft`, `player.headbutt` (`phase`, `frame`, `hits`, `lungeLeft`, `refuseFrames`, `cooldownFrames`: steps still to wait, 0 means the next press starts one), `level.moves` (`headbutt`, `purr`), `purr` (`value`, `steps`, `banked`, `chain`, `full`, `dashing`, `dashLeftS`, `dashFramesLeft`). Engine hooks for level code: `onHeadbutt`, `onPurrDash`, `purr()`; a level kind opts in with `smashable` (a flag or a predicate), `onSmash`, `smashSfx`, `shove` or `onPounce` (called at a pounce's impact; returning false means no reaction, so the Purr chain ends instead of counting).

**Input.** Keyboard: Z or E is Special, C or K is Purr Dash, Q or Shift held 0.3 s. Gamepad: B is Special, left shoulder is Purr Dash, right shoulder with B is the chord. Touch: the Special button is labelled by the leader (`move.headbutt` or `move.flutter`), a forward swipe on the right half is Special, a Purr Dash button sits left of Jump and glows when the meter is full (both are hidden on a level without the move, and the Special button dims, class `cooling`, while the Headbutt repeat gap runs), and the Swap button held 0.3 s is the long press. The Purr button mirrors in the left-handed layout. One-thumb mode only automates running in the browser and hides no button, so the swipe and the Purr button stay (not covered by a test).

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

**Status.** The design change is documented and the new tuning keys have landed, but the browser engine is still the auto-run engine: it reads none of the new keys, and the suite still pins the old behaviour. The Movement task (engine), the Controls task (touch) and the Level 1 retune come next. Port from this section, not from the speed states in `game.js`. Every number that is not marked FROM the audit is a proposal from the advisor spec, tuned by nobody yet and never played.

**What changed.** The game is not an auto-runner. It plays like Cuphead: the player decides where the brothers go (walk and run left and right, stop, turn around), controls are tight and readable, and boss fights are set pieces. The Hush is a slow advancing grey wall that punishes dawdling gently and is pushed back by night-lights and the Purr Dash. A fixed-pace chase exists only in a marked set piece. Touch is a floating stick plus three big inked buttons; the keyboard and gamepad keep working. Sections 10 and 11 above stay true for the Headbutt and the Purr Dash, except that their speed figures quoted "at sprint" and their touch input (a forward swipe, the separate Purr button) are superseded.

**Behaviour, 13 rules plus the moth.** The numbering follows the advisor spec. All of it runs in the fixed 60 Hz step.

1. Stick reading. A radial dead zone of `input.deadzone` 0.15: below it, no move input. From 0.15 to `run.stickThreshold` 0.5 the brothers walk at `walkKLs` 2.5; from 0.5 up they run at `runKLs` 5.0. Keyboard and d-pad are digital and always run. The facing is the sign of stick X past the dead zone; with no input you keep the last facing.
2. Stopping. The ground stop takes 3 frames (`groundDecelS` 0.05). It is a deceleration, not a snap to 0, so the pose and the integrator stay smooth, but it reads as instant. Draw a skid pose only if the speed was above `skidSpeedFrac` 0.8 times top speed. There is no landing lag (audit 08.9). Accelerating takes 5 frames (`groundAccelS` 0.083), a full reversal 6 (`turnS` 0.1), and the facing flips on the input frame, so a Headbutt or a throw goes the new way at once.
3. Air. Acceleration and turning use the ground rates times `airControlRatio` 0.65. Releasing the stick bleeds speed over `airReleaseDecelS` 0.3. Pushing against your motion reverses at the turn rate times 0.65. The old floor of "never below trot" is gone, so the air can stop or reverse. The jump numbers are untouched.
4. Run gap. Level 1's one sprint gap (the high road, 285 to 287.8) is already crossable at run speed, so it becomes a held-jump gap: widened to 3.4 KL (`shelfHigh2` starts at 288.4), it needs 2.6 KL of travel, which a held full jump (3.9) makes and a short hop (2.1) does not. Bonus routes that sprint used to unlock now need a held jump or a Flutter, never speed. The level file carries it; see the Level 1 retune below.
5. Wall-kick. Airborne and touching an ink-trimmed wall at least 1.5 KL tall, within `wallCoyoteFrames` 5: Jump gives a full jump plus 6 KL/s away (above top run on purpose). Stick input is ignored for 0.15 s (`lockS`) and the facing flips away on the kick frame. After the lock, holding toward the wall brings you back, so climb shafts come from the player's own input and replace "auto-run flips in shafts". There is no wall cling or slide. The kick refreshes Flutter and the air Headbutt, as now.
6. Flutter. Special in the air while Bobbin leads, or Jump in the air if `input.airJumpFlutters` is on, once per airtime (`perAirtime` 1): a 2 KL rise, then a 0.35 s hover at 2 KL/s fall. Air control at 0.65 applies throughout. Flutter never changes the facing. Swap never refunds it. Check a late Jump press near the ground against coyote time and the jump buffer, and add a test: it must not become a Flutter.
7. Pounce. Edge-triggered: it fires only when the stick crosses into the down zone while airborne (y at least 0.8 and within 30 degrees of straight down, so |x| is at most 0.577 y). Holding down as you walk off a ledge does NOT pounce. It works while carrying (the item stays overhead). Throw-down is Special with the stick down in the air, so the two never collide.
8. Headbutt. It lunges in the facing direction at 12 KL/s for 10 frames and ignores the stick during the lunge. During the recover frames, speed blends toward the stick target at the ground rates. The facing is locked through the lunge, the hit-stop and the recover.
9. Hit-stop (3 frames, from a pounce, a throw or a Headbutt). Everything freezes, no velocity integrates, the facing cannot change, and Jump is buffered (`bufferFrames` 7). The stick is re-read on the first live frame, not latched. Special and Swap presses during hit-stop are dropped (current behaviour).
10. Dazed (Bobbin knocked off, 3 s). Button has full movement and jump. Swap and Flutter are locked. Special still Headbutts if the level allows it (it is off in Level 1). Throw is allowed only if he was carrying. No knockback on any hit; `hitGraceS` 0.5 is kept.
11. Purr Dash. 8.0 KL/s (1.6 times 5.0) in the facing direction at the moment it starts, for 3.0 s, then eased out over 0.4 s. Holding back brakes to `runKLs`, never below it, and cannot reverse. Jump and the specials work as normal. The Hush is pushed back 10 KL.
12. Marked chase set pieces. The Hush moves at `chaseKLs` and the camera holds a 50/50 frame. The player still moves freely, including turning back. There is no speed lock outside beat-scored set pieces (Levels 10 and 12, later).
13. Scoop. While not carrying and outside `rescoopLockS` (0.5 s after a throw input, audit 09.8), touching the pickup box (1.5 times the body) scoops automatically, whether moving or standing. A held item blocks new scoops. Carry 1, kept through Swap.

**Moth.** A hovering moth follows at `moth.followKLs` 3.5 instead of locking onto x, so running (5.0) escapes it and walking (2.5) does not; without this, standing still under it is an unavoidable hit.

**Camera.** `camera.manual.leadAheadFrac` 0.60 means 60% of the 30 KL view (18 KL) lies AHEAD of the player in the facing direction and 12 KL behind. It does not mean what the live `leadRun` 0.60 means: the engine today puts the player 0.60 of the way from the LEFT edge, which is only 12 KL ahead. The lead mirrors after the new facing has been held for `turnHoldS` 0.2, over a `turnPanS` 0.6 s pan; standing still keeps the last facing's lead, with no recentring. Marked chases use `chaseLead` 0.50, which ignores the facing, so there is no pan. `leadEaseS` 0.4, `vertSnapS`, `vertFreeFrac`, the kitten size keys and `warningS` 1.5 stay. A hazard 18 KL away at 5 KL/s gives 3.6 s of sight, at the Purr Dash's 8.0 KL/s 2.25 s.

**Hush.** `hush.manual.creepKLs` 2.0 replaces the live 4.2 (same key name: the Movement task overwrites the live one, so only one value is ever live). `maxBehindKL` 30 is a leash: the front is never more than 30 KL behind the player. `nightLightPushKL` 30: lighting a night-light sets `hush.x = min(hush.x, nightLightX - 30)`. `startBehindKL` 30 stays for the level start and every night-light respawn. `chaseKLs` 4.8, `chaseLastKL` 175 and `chaseGapKL` 12 stay and apply only in a marked chase set piece.

**Tuning keys.** All in `tuning/tuning.json`, in `manual` sub-objects of `run`, `camera` and `hush`. Read by the engine today: none.

| Key | Value | Supersedes (remove when Movement lands) |
| --- | --- | --- |
| `run.manual.walkKLs` | 2.5 | new |
| `run.manual.groundAccelS` | 0.083 | `run.groundBlendS` 0.15 |
| `run.manual.groundDecelS` | 0.05 | new |
| `run.manual.turnS` | 0.1 | new |
| `run.manual.airControlRatio` | 0.65 | `run.airControlRatio` 0.5 (same name, moves up) |
| `run.manual.airReleaseDecelS` | 0.3 | `run.releaseToRunS` 0.2 |
| `run.manual.skidSpeedFrac` | 0.8 | new, render-only |
| `camera.manual.leadAheadFrac` | 0.60 | `camera.leadRun`, `leadSprint`, `leadTrot` |
| `camera.manual.turnPanS` | 0.6 | new |
| `camera.manual.turnHoldS` | 0.2 | new |
| `hush.manual.creepKLs` | 2.0 | `hush.creepKLs` 4.2 (same name, moves up) |
| `hush.manual.maxBehindKL` | 30 | new |
| `hush.manual.nightLightPushKL` | 30 | new |

Also removed when Movement lands: `run.trotKLs`, `run.sprintKLs` (move them to a rides section if the Level 5 spool lean needs them), and `touch.swipePx`, `touch.slideSpanFrac` (no swipes any more). Kept with a new meaning: `run.runKLs` 5.0 is the top speed, and `run.stickThreshold` 0.5 is the walk-to-run step, no longer the sprint and trot trigger.

**Pending keys, not in `tuning.json` yet.** The Movement and Controls tasks add these under these names; do not hard-code them.

| Key | Value | What it is |
| --- | --- | --- |
| `input.airJumpFlutters` | true | Jump pressed in the air while Bobbin leads also Flutters, once per airtime |
| `throw.rescoopLockS` | 0.5 | No auto-scoop for this long after a throw input |
| `moth.followKLs` | 3.5 | A hovering moth's follow speed |
| `touch.ringRadiusFrac`, `knobRadiusFrac` | 0.12, 0.045 | Stick ring and knob radius, fractions of the screen's short side |
| `touch.ringFollowFrac` | 1.25 | Past this many radii the ring is dragged so the thumb stays on the rim |
| `touch.restAlpha`, `restFadeInS` | 0.25, 0.5 | Resting hint opacity, and its fade-in after the thumb lifts |
| `touch.restCentreFrac` | [0.16, 0.30] | Resting hint centre, from the safe bottom-left corner (width, height) |
| `touch.jumpDiaFrac`, `specialDiaFrac`, `swapDiaFrac` | 0.26, 0.20, 0.17 | Button diameters, fractions of the short side |
| `touch.hitSlopMult` | 1.15 | Hit area as a multiple of the drawn radius |
| `touch.safeMarginFrac` | 0.04 | Margin from the safe area's corner |
| `touch.buttonScales` | [0.85, 1.0, 1.2] | The Button size option; at 1.2 keep at least a 0.02 gap between buttons |

**Touch.** Landscape, right-handed by default; the left-handed option mirrors everything. The stick zone is the left half of the safe area. Where the thumb lands an inked ring appears (cream knob) and deflection is distance divided by ring radius, clamped to 1; the ring centre is clamped so the whole ring stays inside the safe area. While no thumb is down, a faint 2 px ink ring with no fill rests at the hint centre, hides on touch and fades back in. The buttons anchor to the safe bottom-right corner plus the margin, as offsets in fractions of the short side from that corner: Jump (the largest) at (0.20, 0.20); Special, left of Jump, at (0.47, 0.14); Swap, above Jump, at (0.16, 0.48). Drawn in the 1930s ink style: a thick outline, a flat cream fill, picture icons and no text, pressed state squashed to 0.92 with a darker fill. Special's icon changes with context: Throw (a paw with the item) when carrying, otherwise Headbutt when Button leads, otherwise Flutter when Bobbin leads, and it is hidden where the level disables the move. Swap shows the Purr meter as 3 pips; with a full meter, a tap shorter than `purr.longPressS` 0.3 s swaps on release and a hold of 0.3 s starts the Purr Dash (a fill arc draws during the hold), and with the meter not full Swap fires on press with no delay. Holding Swap and pressing Special also dashes. Each touch stays bound to the control it started on until it lifts; the stick plus any two buttons work together. Everything is offset by the safe-area insets, including the home indicator, and nothing sits in the notch side. Throw aim: stick neutral or forward throws forward at 15 KL/s; stick up (y at most -0.5, within 60 degrees of up) lobs at 45 degrees; stick down in the air throws straight down; stick down on the ground throws forward. The audit's straight-up fourth arc and the hold-to-preview chalk arc are deferred. `options.oneThumb` is retired and becomes Easy run (flick the stick once and the brothers keep running until you flick the other way or tap the stick zone to stop), and a Button size option (`options.buttonScale`) is new; both need String Catalog keys in all 7 languages, and so do the rewritten `help.touch.body`, `help.keyboard.body` and `help.gamepad.body`. The browser's flick threshold for Easy run is not specified yet.

**Keyboard and gamepad.** Keyboard: Left and Right arrows or A and D move (always run); Down or S is down (a pounce in the air, a throw-down aim); Up is aim up (a lob); Space or W jumps (hold for height); Z or E is Special; X or J is Throw (an alias of Special when carrying, nothing otherwise); Q, Left Shift or Right Shift is Swap (hold 0.3 s for the Purr Dash when full); C or K is the Purr Dash; Esc or P pauses. Gamepad (standard mapping): left stick (radial dead zone 0.15, walk below 0.5, run from 0.5) and d-pad (digital, run) move and aim; A is Jump; B and X are Special (X keeps the design's X-is-Throw habit); R1 is Swap (hold 0.3 s for the Purr Dash); L1 is the Purr Dash; Start pauses. Up to 2 pads; the co-op split is unchanged. Brother Toss has no input yet (Special with empty hands is a Headbutt or a Flutter); decide it before Level 11.

**Level 1 retune.** Level 1 assumes top speed 5.0, equal to the old run, so most geometry stands. For `web-playtest/level1.js`: (1) the high-road gap 285 to 287.8 becomes 285 to 288.4 (`shelfHigh2` x0 288.4), a held-jump gap needing 2.6 KL of travel against 3.9 for a full jump and 2.1 for a hop, and the comment says "run gap", not "sprint gap"; bonus routes that sprint used to unlock now need a held jump or a Flutter, never speed. (2) Six night-lights, not five, spaced for about 4 KL/s: `nl(160,0)`, `nl(255,1)` (before the fork, both roads pass it), `nl(356,2)`, `nl(500,3)` (clear of the cog row at 505 to 511), `nl(640,4)` and `nl(748,5)` kept; anything that counts night-lights or their idx needs updating. (3) The chase from x 625 stays at `chaseKLs` 4.8 with a 12 KL gap; keep the floor 625 to 770 flat, with no new hazard. (4) The finale pit 770 to 776, the scripted Swap and Flutter, the ledge heights, the jars at 262 and 268, the cog arcs, the spoon target at 275.5 and the bunny warn distance stay. (5) Optional: three cogs at x 36 to 39 before the coyote pit, moved from an arc so the total stays at `cogsPerLevelPlaytest` 40. (6) The moth at trigger 386 gets `moth.followKLs`. `docs/design.md` Level 1 text ("Sprint for the dresser's end", "tiptoe is a slow auto-walk") is superseded by the note under its Level scripts heading.

**Tests to rewrite (in the Movement and Controls tasks, with a note in `web-playtest/SPEC.md`).** Test 2: run 5.0 and walk 2.5, each within 0.05, 0.5 s after the input. Test 14: the stick ring and a jump at once. Test 15: a pad stick past 0.5 gives run. The oneThumb test becomes Easy run. Test 17 (`tests/route1.json`): re-record by hand-scripted manual input. Test 20's hush-chase shot (the Hush within 15 KL) still holds at the chase start (gap 12), but the framing changes with the new lead. The `SPEC.md` gap "The Hush never closes" (its note "set `chaseKLs` above run") is stale: above top speed the chase cannot be won without a dash.

**Risks to measure once it is playable.** A walking thumb (stick under 0.5) makes 2.5 KL/s and is caught by the 4.8 chase in about 5 s: consider forcing run during marked chases, or `chaseKLs` 4.5 if Level 1 deaths per checkpoint pass 0.5. A walking jump (about 1.95 KL with the apex float on) may cause short-gap deaths: if gap deaths with the stick under 0.5 pass 10%, drop the walk or lower `stickThreshold` to 0.4. On a full meter, Swap on release adds up to 0.3 s of latency, which breaks audit 07.8 ("acts on the input frame") in that one case; the chord and the C, K and L1 inputs stay instant. Machine-quality translations of the new strings are unreviewed.

Swift folders: `Game/Physics/` (the movement integrator: accelerate, decelerate, turn, air control, wall-kick, Flutter, pounce edge-trigger, the Hush leash, creep and night-light push), `Game/Entities/` (the Button and Bobbin movement and action components, the Hush, the moth's follow, the scoop lockout), `Game/Scenes/` (the camera lead and its mirror pan, marked chase framing), `Game/Levels/` (the marked chase flag, night-light positions, the Level 1 retune), `Input/` (the floating stick, the three buttons, the keyboard and gamepad maps, all emitting the same intents; Easy run), `Localization/` (the new keys). Tuning read from the bundled `tuning.json`.
