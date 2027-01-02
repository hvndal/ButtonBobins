# Level files, schema 2 (Levels 4 to 15)

The shipped files are `ButtonBobbin/Resources/LevelN/levelN.json`. They are the source: edit them, then run

```
python3 tools/levels/normalise.py --tidy      # one line a thing, so a change is a small diff
python3 tools/levels/test_levels.py           # fields, texts, links, and check_level.py on all twelve (about 3 minutes; --fast skips the last)
```

`tools/levels/normalise.py` made them once from the four acts' scripts in this folder (`levelNN.json`, now history). `tools/levels/fields.py` holds every allowed field name; another name is an error. A number that only one kind (or one attack) reads goes into its `n` and needs no name there. Kinds and the moves of each level: `tools/levels/check/kinds.py`. Levels 1 to 3 have no `schema` and keep their own rules.

Units: KL, y up. 1 KL = 185.19 pt. Times in seconds.

## Header

| Field | Meaning in the engine |
|---|---|
| `bpm` | the beat clock (`game.beat`, in beats); `tuning.json beat.bpmByLevel` is only for Levels 1 to 3 |
| `pitY` | below it: back to the last light. `pitRules: [{x0, x1, phase?, yKL?, mode: "bell", putBack, safeS}]`: inside these, a fall costs one bell and puts the pair back. `putBack`: `lastGround` (the last steady stand) or the id of an entity |
| `start` | `{x, y, facing, leader}` |
| `exit` | the box that ends the level, once `gatedBy` (always `kill:<boss entity>`) has happened |
| `moves` | what the pair can do here (and the guns it may know, for the checker). A section may override it |
| `sections` | `{id, beat, x0..y1, dwellS}` and, for that box, `moves`, `gravity` (0.7, 1, 1.3), `carryHeavy` |
| `camera` | `mode`: `stage` (follows, as today, and keeps to the ground the pair walks on), `climb` (shaft `x0` to `x1`), `fixed` (a boss level; outside its screens it is a stage) |
| `camera.screens` | pinned pictures `{id, phase?, x0, y0}`, always 10.37 x 5.83 KL, on while the pair is inside and the phase runs. `zoom` (Level 9 only), `y1`: follows the pair up to there, its feet `feetAt` up the picture (0.3 if left out; Level 15) |
| `camera.zones` | `{id, x0, x1, y0, y1}` with one of: `bottom` (the lowest line of the picture), `followY` (keeps the feet in a band, as a Climb), `leadPt` (looks further ahead), `holdS` (a one-time pull-back), `orbit` (Level 8, its boss draws it) |
| | landing arenas (`arena`) hold the picture's height by themselves while they run |
| `hush` | `off`, `dress` (scenery), `rise` (Level 8, kind `riser`) |
| `pocketPick` | the title card offers the Pocket and ammunition never ends (boss levels) |
| `awards` | ribbons for a deed: `{id, rule}`, rule `noBells`, `expert` or `event:<name>` |
| `cards` | full-screen moments that stop play: `{id, kind: "story" or "capture", s, textKey?, art?}`, opened with `openStory(id)`. `exit.card`: shown as the pair walks out, before the results |
| `difficulty` | what only this level changes by mode: `{story: {..}, regular: {..}, expert: {..}}`. The rules all bosses share are `tuning.json difficulty` |
| `timeline` | story beats beside play: `{id, at or atX or on, event, s, do or steps}` |

## Entities

Every entity: `k`, `id`, a box `x0 x1 y0 y1` or a point `x y`. For any kind:

| Field | Meaning |
|---|---|
| `hidden`, `appearsBy` | not there until the condition holds |
| `opensBy` | solid until the condition holds. An opened gate stays open after a restart, except one that a boss phase opens (`phaseEnd:`) |
| `inPhase` | there only while the boss is in one of these phases (ids of `boss.phases`; before the fight the first one counts) |
| `keepCleared` | a won arena stays won after a restart |
| `needs` | a ribbon or ledge that waits for a later move |

**Conditions.** Facts, which stay true: `kill:<id>`, `room:<id>`, `switch:<id>`, `pounce:<id>`, `event:<name>`, `phaseEnd:<phase>`. Deeds done to this very gate: `dash`, `rise`, `toss`, `gun:<id>`, `carry:<what>`. Several with commas: any of them.

## Boss

`boss: {id, entity, hp, scale, weak, resist, nameKey, cardKey?, arena {x0, x1, y0, y1, floorY}, freed {gag, leaves}, phases}`. A phase: `{id, share, changeS, turn?, finish?, attacks}`.

An attack: `{id, weight, tellS, activeS, recoverS, threats, dashable, answer, hits, n?}`. **`hits` is the only truth about where it hurts**: simulation, hazard outline and picture read the same list.

| Field of a hit | Meaning |
|---|---|
| `t0`, `t1` | seconds from the end of the tell (negative: already falling during it) |
| `x0`, `x1` | level KL; with `aim: "pair"` from the pair's centre at release; with `aim: "boss"` from the boss's centre, forward positive |
| `y0`, `y1` | from `arena.floorY`; with `floorOf: "pair"` from the stand the pair was on |
| `vx`, `vy` | KL a second (with `aim: "boss"` forward is positive) |
| `force` | no box: a pull in pt a second |
| `from_` | which picture carries it |

`hitsDraft: true` means the script could not know the box, or only guessed it. The boss package writes the real ones and removes the mark; the checker lists what is left as B07.

## Words

A package writes `localization/fragments/<name>.json` (format: top of `tools/levels/strings.py`). `tools/levels/strings.py` merges all fragments; the integrator runs it.
