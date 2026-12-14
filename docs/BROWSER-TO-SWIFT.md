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
