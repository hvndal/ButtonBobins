# Build plan: Levels 4 to 15

For the builder agents. Written 2 January 2027 against repo HEAD `2dac202`. Gameplay authority: `docs/design-v3.md` (V). Level scripts: `act2.md` to `act5.md`, rules and numbers: `shared.md`, layouts: `level04.json` to `level15.json`, all in this folder.

**Step 1 is done** (packages D, E1, E2, and the save file's version). The shipped layouts are `ButtonBobbin/Resources/LevelN/levelN.json`, format `SCHEMA.md`, engine calls `docs/ARCHITECTURE.md` "Levels 4 to 15: the engine", checker `tools/levels/check`. Section 2 D, E1 and E2 below are history.

**State of the data.** All 12 files pass `check/check_level.py` with 0 errors (rerun today). Nothing has been played; every duration is an estimate. No art is needed to start: each act page names an existing file for every entity. `grok-order-2.md` is for later and blocks nothing.

**Before anyone starts**
- This folder is newer than `docs/production/acts/`: `level10.json` and `act4.md` differ there. Copy these two over first.
- Edit generators, not JSON: `act2_src/l04.py` to `l06.py`; `a3work/gen7.py` to `gen9.py`; `a4work/make_act4.py`; `_work/act5/gen.py`. Never rerun `a3work/doc.py` or `_work/act5/edit_*.py`: they restore old text. From package D on, the JSON in `Resources/` is the source and the generators are history.
- File ownership is `docs/ARCHITECTURE.md`, "Rules for working side by side". This plan only adds packages to it.
- Later art drops in by name, levels stay data (RESUME.md). So no level package hard-codes a picture size or a layout number.

---

## 1. Order

| Step | Packages | Who can work at once |
|---|---|---|
| 1 | **D** data, then **E1** plumbing, **E2** movement | one integrator, in this order |
| 2 | **S1 to S9** shared families, guns, bosses, art cutter, route bot | all in parallel (separate files) |
| 3 | **Pilot: Level 4 and Level 6** | 2 levels, 4 agents. They test every shared piece: a Stage, a Boss, a mid-boss |
| 4 | Level 5, then Act III, Act IV, Act V | 3 levels at a time, 2 agents a level (part a and part b) |
| 5 | Act pass after each act | one agent: rules of section 6, then the next act |

Level 11 needs Brother Toss, Level 14 needs solo Button, Levels 5, 8, 11 and 14 need Breakaway for one ribbon each.

---

## 2. Shared mechanics to build first

### D. Data: one format (serial, first)
Owns `tools/levels/` (new), `Resources/Level4` to `Level15/levelN.json`, `localization/fragments/`.

The four acts were written apart and name the same thing differently. One script, `tools/levels/normalise.py`, writes the shipped JSON:

| Thing | Today | Becomes |
|---|---|---|
| Attack hit boxes | `hit`, `drawn`, `lanes` (4 to 6); `n` (7 to 9); `hits` (10 to 12); `n.shape` (13 to 15) | `hits`: list of `{t0,t1,x0,x1,y0,y1,vx,vy,...}` as Level 12 has it. Simulation, hazard outline and picture all read it. The script moves what it can; each boss package finishes its own |
| Boss change time | `changeS`, `setChangeS`, none | `changeS`, default 2.5 |
| Story numbers | `hpStory`, `difficulty`, prose | `difficulty.story`, rules of F8 |
| Awarded ribbons | `ribbonsAwarded`, `awards` with `rule`, `award`, `earn` | `awards: [{id, rule}]`, rules from one enum: `noBells`, `expert`, `event:<name>` |
| Gun pick | `pocketPick`, `pocket`, `gun.id: pocket`, `ammo` | `pocketPick: true`; boss levels have endless ammo |
| Cleared arena | `wonStays` (8), `keepCleared` (11) | `keepCleared` |
| Exists in a phase | `inPhase`, `phaseId`, `phases`, `appearsBy: phase:2` | `inPhase: [..]` |
| Card keys | `titleKey` at two levels of the file, `cardKey` | `boss.cardKey`; `boss.nameKey` |
| Camera pin | `fixed`, `lock`, `lockX`, `lockY`, `perPhase`, `screens` | `camera.screens: [{phase?, x0, y0}]`, size always 10.37 x 5.83 |
| Falls | `pitRule`, `pitRules`, boss `pit` | `pitRules` |

Also here:
- Apply the data fixes F1, F6, F7, F8 of section 6. The others change a fight and belong to its boss package.
- **Strings.** About 125 new English keys from the act pages go into one fragment. Four keys have two texts: `caption.sfx.hammer` (pipes / felt), `.snip` (blades / thread), `.tick`, `.inhale`. Add the level number to both sides (`caption.sfx.hammer.8`). Other languages are drafts until a native read.
- Copy `check/` to `tools/levels/check/` and teach it the new names. `test_check.py` must stay 37 of 37.

Accept: two runs give identical files; checker 0 errors on all 12; an unknown field fails the script.

### E1. Level plumbing (integrator)
Owns `Core/Game.swift`, `Entity.swift`, `Levels/LevelDef.swift`, `Kinds/KindEngine.swift`.
1. **Exit box.** Today a level clears at `p.x >= lengthKL`; the climbs are 10 to 11 wide and the boss halls end inside the file. Use `exit` with `gatedBy`.
2. Read `bpm`, `pitY`, `pitRules`, `start`, `sections` (moves, gravity, heavy) and `hush` from the level header. `beat.bpmByLevel` is wrong for nine of the twelve. Levels 1 to 3 keep their tuning values.
3. Conditions `opensBy` and `appearsBy` (`kill:`, `room:`, `switch:`, `event:`, `dash`, `toss`, ...), one evaluator. Opened gates and `keepCleared` arenas survive a restart.
4. Camera: fixed screens, landing arenas (y locked), zones. **iPad:** at 4:3 the view is only 7.8 KL wide, but every shaft and boss screen is 10.3. Default: in climbs and fixed screens the picture is scaled so that 10.37 KL always fit, and the extra height shows more wall. Stages keep today's view.
5. Night-light rule: every light refills the held gun once. Boss restart at the fight (Story: the phase).
6. `givesPocket` holds one gun; Level 11 gives two. Make it a list.
7. New card kinds: `capture` and `story` (data driven). `LevelTests` demands a Freed! picture; Level 13 has none by design, so let a level say `noFreedCard`.
8. Snapshot: everything new is a value copied with the entities.

Accept: Level 1 to 3 goldens and browser traces unchanged; an empty test level for each of stage, climb and boss can be entered, failed, retried and cleared.

### E2. Movement (integrator)
Owns `Core/Player.swift`, `Input.swift`. List, numbers and reference code: `shared.md` 1.3, `sim/Sources/envelope/Moves.swift`.
- New numbers sit in a move set. **Levels 1 to 3 keep today's set** until they are retuned on purpose; otherwise their goldens, traces and ribbons break.
- Order: pounce 260/380, Up + Special (Rise, Flutter), one shared air special, Tail-Spin, wall slide and kick, mantle, Scramble, rope and zip states, rear-gunner aim, carrier speed, gravity factor, heavy carry, solo Button, **Breakaway**, **Brother Toss** (Up + Swap). `shared.md` calls Breakaway "build later"; four ribbons need it, so it is in.
- A movement hook lets a kind hold the pair (rope, zip, horse) without editing `Player.swift`.

Accept: `check/moves.json` is re-measured from the real Core and the checker still gives 0 errors on all 12 levels. If a number moved, the level changes, not the tolerance.

### S packages (parallel; each is two new files unless noted)
Kind names are global constants. `usher`, `drip`, `moth`, `dbun`, `dbunBig`, `lockRoom`, `tin`, `pad`, `hintSpot` already exist in Swift. **Reuse the constant, give it a new `KindDef` in the new family, and never list both families in one level** (that traps).

| | Family file | Kinds | Used by | Note |
|---|---|---|---|---|
| S1 | `Carriers` | `pad`, `mover`, `spinner`, `sinkKey`, `crumble`, `launcher`, `lift` | 4 to 14 | beat clock: one phase from `simT` and bpm; tempo changes add up, never jump |
| S2 | `Ropes` | `rope`, `zip`, `tightrope`, `cloth`, `pegWall` | 4 to 11, 14 | `both`, `pluck` for the piano strings |
| S3 | `Forces` | `force`, `liquid`, `dark`, `riser`, gravity box | 5, 7 to 9, 12, 13 | cap 210 pt/s; the Hush lag rule of Level 8 |
| S4 | `Gates` | `crust`, `page`, `door`, `switch`, `trigger`, `bossWall`, `latchCase`, `pickup`, `carry`, `spawner`, `cameo` | all | a gate that is opened stays open |
| S5 | `Hazards` | `sweep`, `dropper`, `spikes` | 4, 7, 9, 11, 13, 15 | tell, active, pause; same clock as S1 |
| S6 | `Rooms`, `Foes` (4 files) | `lockRoom`, `arena`, `dbun`, `heavy`, `champion`, `usher`, `moth`, `sniper`, `hedgehog`, `silverfish`, `soldier` | 4, 5, 7, 8, 10, 11, 13, 14 | **Today's bunny starts at y = 0 and looks for ground below 1.6 KL, and today's moth flies at y = 3.4.** In the climbs and on tables both would be in the wrong place: the new ones work from their own floor |
| S7 | `Core/Guns/` (new folder) | registry, then 9 guns, one file each | 4 to 15 | see below |
| S8 | `Core/Bosses/BossDirector.swift`, `BossHits.swift`, `Game/Scene/BossRig.swift` | `midboss`, `boss` | all | see below |
| S9 | `tools/art/cut.py`, `tools/route/` (new) | - | all | see below |

**S7 guns.** `Shot.Kind` is a closed list and `Combat.swift` asks `gunId == "crossbow"` in several places. First step, serial: a `GunDef` table (magazine, `fire`, `ex`, `step`, `hitSolid(surf)`, sound, picture names) with Pepper and Crossbow moved into it, goldens unchanged, and the same on the picture side: `HeroLayer.swift` and `EffectsLayer.swift` also ask for the crossbow by name, so a `GunPainter` table (held picture, grip, shot, muzzle, impact) comes first too. Each gun then owns `Core/Guns/<Gun>.swift`, `Game/Painters/<Gun>Painter.swift`, its tests, and a fragment `tuning/fragments/<gun>.json` that the integrator merges (a missing tuning key stops the app). Then parallel: Pin, Thread, Soap, Match, Glass, Cork, Firefly, Hat-pin, Spring. Numbers: `shared.md` 6. Every gun test: damage a second against a still target within 2% of `norm`, runs empty to the flick, refill, EX, world verb, resisted and weak factor. Weapon levels (25 and 50 cogs) apply to all guns through the table.

**S8 bosses.** Take `sim/Sources/envelope/BossDirector.swift`. Add: bow, camping, `finish`, shared pool with two bodies, tempo, shuffle, `perPhase` stands, and **count what lies around as a threat** (the Count's floor webs, Jack's blocks) against the cap of V. `BossHits` moves the boxes and hurts. `BossRig` draws a boss from cut parts (pivot, angle, squash, tint, web overlay) so the same rig plays drawn frames when they arrive.

**S9 tools.** `cut.py` cuts a region from a sheet by a mask file, recolours gloves, harmonises ink and writes an art package with its source path; the package list shows every picture that comes from `Art/Pack`. `tools/route/`: a small script language (run to x, jump at x, wait for beat, shoot, hold) that plays a level in the real Core on Linux, writes `Fixtures/LNN/route.json`, light times and a hit log. Routes for Levels 1 to 3 must replay as a self-test.

---

## 3. Packages per level

Each level has two packages with separate files. `NN` is the two-digit number.

| | Part a: the level | Part b: the fight |
|---|---|---|
| Core | `Levels/LevelNN.swift`, `Kinds/<OwnFamily>.swift` | `Kinds/<Boss>.swift` |
| Picture | `Game/Painters/<OwnFamily>Painter.swift`, `LevelPainters/LevelNNPainter.swift` | `Game/Painters/<Boss>Painter.swift` |
| Data | `Resources/LevelN/levelN.json` (all but `boss`), `packs/room/` | `boss` block, `packs/boss/` |
| Tests | `Tests/BBCoreTests/LevelNNTests.swift`, `Fixtures/LNN/` | `Tests/BBCoreTests/<Boss>Tests.swift` |
| Shots | `tools/shots/levelN.txt` | its lines are handed to part a |

Part a owns the JSON file; part b sends its `boss` block to part a. Requests to the engine go into the report, one integrator applies them per batch. `tuning.json`, strings, `project.yml` and the CI part list are integrator files.

| L | Own family (part a) | Boss file (part b) | Extra shared needs | Tests only this level has |
|---|---|---|---|---|
| 4 | `SewingTable`: `sag`, `tape`, `buttonPool`, `pinRain`, `steamVent` | `Pincushion` | S1, S2, S4 to S6, Pin | tape waits and returns; the four falls cost one bell; roll jump has 0.24 s standing |
| 5 | `SewingMachine`: `feed`, `needle`, `stitcher` | `DressForm` | S1 to S6, Thread | each scramble under 1.2 s; standing on a panel is never hit; fight can be won from the thread |
| 6 | `PaperFloor`: `cutPiece`, `strip` | `SnipSnap` | S2, S4, S8 two bodies | 1,000 seeds: a way off the cut piece always exists (`neverStrand`); falling costs a bell, not the fight; screw always reachable |
| 7 | `Bathtub`: `quack`, `croc` | `Loofah` | S1 to S6, Soap | domes in a row with real steering; rail stops Quack too; whirlpool is the only fatal water |
| 8 | `Drainpipe`: `wick`, `drip`, `hammer` | `SilverQueen` | S1 to S6, Match | every web has a wick in reach; Hush never more than 2.6 KL behind, never faster than 70 in view; solid things do not change in the dark |
| 9 | `WashDrum`: `drumRib` | `Mangle` | S1 to S5 | stands are the same after every turn; nobody is carried out of view; each phase room is crossable |
| 10 | `Piano`: key banks, plucked strings, hammers, roll | `Tempo` | S1, S2, S4, S6, Glass | a runner stays on raised keys at 120; a fall from a string costs about 6 s; beat phase right at 132, 144, 156 |
| 11 | `ToyShelf`: `roller`, pop-up pages, ring hatches, cannon | `JackSprang` | E2 Toss, S1, S4 to S6, Cork, Firefly | each hatch needs the Toss and can be retried; marble cannot crush; real box is shown in picture and caption |
| 12 | `Turntable`: songs, sunk groove, disc stack | `Vox` | S1, S3, S8 tempo | gravity eases in 0.5 s; every ring order can be passed in both songs; played-back notes use the gun fired |
| 13 | `Attic`: `flashPad`, `puddle`, `sheetBun`, `billow`, `horse` | `CobwebDuel` | S1, S3 to S6, Hat-pin | Reduce Flashing removes every flash and changes no step of the simulation; capture cannot be skipped into a bad state |
| 14 | `Clockworks`: `tickGear`, `beetle`, `relic`, `chimeHammer`, `teeth`, `rewindPad`, `coralTarget` | `Pendulum` | E2 solo, S1, S2, S4, S6, Spring | no flick before the reunion; a jump on the notch lands on a still gear; rewind never starts in a fight |
| 15 | `ClockFace`: `webStrand`, `webDisc`, `webPatch`, `minuteHand`, `friend`, ending | `CobwebFinal` | S1, S4, S5, S8 | all four friends in one phase without pips; last hit always possible; the ending runs, skips and returns to the map |

`CobwebDuel` and `CobwebFinal` share `CobwebCommon.swift` (bow, monocle, cape, drawing). Level 13 part b owns it; Level 15 part b starts after it.

Steps in every part a: layout stands and loads, own kinds, route, pictures, story beats and hints, sound and captions. In every part b: `hits` for each attack, director data, test of each answer, rig, Freed! scene.

Words come from the act pages: names, cards, hints and captions only; dry and short, nobody cheers.

---

## 4. Acceptance tests

Every package: `swift test` on Linux, green iOS CI, no edit outside its files.

**Level, part a**
1. Loads; stands still for 120 steps at the start and at every light with 0 hits.
2. `check_level.py` 0 errors, no P04.
3. **Recorded route in the real Core, no assists, no debug help:** clears, at most 2 hits outside the fight, 0 restarts. Its light times go to `timing.checkpointS` and lie between 45 and 75 s. Watch Level 4 (estimates 44.9 and 42.6) and Level 11 (72.4).
4. A second route that walks past every gun reaches the boss. Exceptions by design: Level 8 (the match burns the webs; the gun cannot be lost) and the fixed guns of Level 14.
5. Report only, never a reason to change a level: a route without dash, Rise and Flutter. Proved on paper for Levels 10 and 11; Level 14 begins with a web only the Rise opens.
6. The exit cannot be reached with the boss alive, also by debug start at x just before it.
7. Dying at every light and in every room brings back the same state. Save, quit, resume gives the same.
8. All ribbons can be taken; those with `needs` fail without it.
9. Screenshots on iPhone SE, a large iPhone and iPad of: each light, each room, set piece, each boss phase, Freed!. Someone looks at them: pair visible, edges readable, nothing in Hush grey but the Hush.

**Boss, part b**
1. Every attack: the stated answer survives from 5 start places, with every hit 40 ms longer and 10 pt fatter; standing still is hit.
2. `dashable: false` really cannot be passed by dash.
3. 200 seeds: no phase skipped, no attack three times running, threats under the cap of V (3, 3, 4, 5, 5).
4. Clean time at 22 damage a second: mid-bosses 34 to 52 s plus intro; main bosses within 10% of V's table.
5. Won by a recorded route with the flick as the only gun. Allowed besides: carried throws and EX where the fight ends on `finish: heavy` (Levels 6, 15), the match as light against the Queen (8), whatever Level 14 gives you. Level 13 ends in the capture, not in Freed!.
6. Story, Regular, Expert numbers load from `difficulty`. Retry in under 1 s with no second title card.
7. Boss fully inside 10.37 x 5.83 in every pose that can hit (Level 9: see F2).

**Act pass:** three levels in a row from the title; 60 fps in the release build of the simulator as a smoke test only; texture total printed; captions, Reduce Flashing, Reduce Motion, hazard outlines and left-handed layout on for one run each.

Not provable here: feel, readable tells, fun and real frame rate. They need a person with an iPhone.

---

## 5. Who does what when two acts share something

| Shared by | Owner |
|---|---|
| `hedgehog` 4, 5; `silverfish`, `moth` 7, 8; `soldier`, bugler 10, 11 | S6, before the act starts |
| `dark` 5, 8; `riser` 7, 8 | S3 |
| `sinkKey` 8, 10; `latchCase` 4, 5; `tin` 10, 11 (bare coral toy with a ribbon) | S1; S4; S4 |
| `spinner` 5, 9, 12 | S1 |
| Sponge 7, 9; blocks 10 to 12; corks 13 to 15; thimble 4 to 6 | S4, one `carry` with a table by `what` |
| The Usher refrain (bow, something lands on him), Mother and the grey stripe (6, 9, 12, 13) | S4 `cameo` and E1 `story` card, one scene file with five variants |

---

## 6. Consistency fixes across the acts

**F1, F6, F7 and F8 are data and go into package D. F3, F4 and F9 change how a fight plays: each is a proposal for the boss package, and counts only after the act's own proof is rerun** (`act2_src/clear.py`; `a3work/timing.py`; `a4work/sim_patterns.py` and `sim_places.py`; `_work/act5/fightcheck.py`) and passes. If it fails, keep today's attack. F5 waits for routes.

| # | Where | Found | Fix |
|---|---|---|---|
| F1 | L7 fight | Arena is 17.6 KL wide; the other mid-bosses have 10.2 to 10.4. On a 16:9 screen, even at its 0.84 zoom, the view ends at 424.5 and the Captain stands at 422.2 to 426.8: half of him is off screen | Arena 417.83 to 428.2, no zoom; Captain 423.4 to 428.0; sponges at 419.0 to 421.4 and 425.0 to 427.4 (two, not three); wake 419 to 421. Tried in `synth/level07_arena.json`: checker 0 errors, `a3work/timing.py` 0 fails. Put it into `gen7.py`; the fight itself still needs part b's tests |
| F2 | L9 | View zoomed out to 0.83 (12.4 x 7.0 KL). V allows no zoom-out | Keep as the one exception, because the whole drum must be seen; the pair is then 19% of the height. If it looks small on a phone, shrink the drum radius from 4.4 to 3.6 KL and rerun the phase rooms |
| F3 | Three falling shadows | `pinDrop` 5, `cannonballs` 7, `sudsSpit` 9, `pages` 10, `blockToss` 11, `notes` 12, `webSpit` 15 and nearly `scales` 8, `threadSwing` 13: "stand between or keep walking" in 9 of 12 fights | Keep in 5 (first), 7 (one can be pounced), 8 (they bounce), 10 (one a beat), 13, 15 (they leave webs). **Change three:** 9: the blobs aim at the two low paddles, not the floor: get off them. 11: a thrown block stays 4 s as a step over his arm; he breaks it with the next lunge. 12: notes land, then roll with the record for 1.5 s: walk against the turn |
| F4 | Tells | V tightens 0.8, 0.8, 0.65, 0.5, 0.5. Averages today by level 4 to 15: 0.82, 0.82, 0.82, 0.84, 0.80, 0.81, **0.94**, 0.72, 0.74, 0.86, 0.71, 0.82. Act III is as slow as Act II and Level 10 is the slowest of all | L7, L9: small attacks to 0.70, big ones stay. L10: phase 1 keeps 1.0 (two beats, it is the lesson), `pages` to 0.75; phase 2 sweep and tick-tock follow the tempo. Act V's 1.0 tells include a 0.5 s bow: leave them. Target averages: Act II 0.82, III 0.75, IV 0.75, V 0.70 without bows |
| F5 | Lengths | Estimates with the fight: L4 5:05, L5 5:00, L7 5:03, L8 5:13, L10 5:28, L11 5:10, L13 5:33, **L14 6:10**. V: Stages 4 to 5, Climbs 4.5 to 6 minutes | Do not cut blind. Measure with the routes, then cut in this order: L14 one landing wave; L13 and L10 one wave of the middle room; L4 the third tightrope; L7 wave 2 of room C. L11 has 72 s between two lights: allowed (75), softened because arena 4 stays cleared |
| F6 | Enemy count | L13 has 66; V says 50 to 60 in a Stage. Others: 56, 51, 57, 47, 60, 46, 42 | Take 6 of the 31 Ushers out: `roomAw1m1`, `roomBw1m2`, `roomCw1m2`, `roomCw1m3` (also from `waves`), `u2`, `u4`. The line of four, the rafters and the horse stay as `act5.md` describes them; correct its totals (60 enemies, 25 Ushers). Tried in `synth/level13_60.json`: 0 errors |
| F7 | Small bodies | First Mate and lint heavy have 180 health, other heavies 300 | Keep, but call them `champion` with `hp` in the file, so 300 stays the meaning of `heavy` |
| F8 | Story rules | Acts II, III and V keep the tells, Act IV makes them 1.25x longer; Story restarts are written four ways | One table for all: boss health 75%, restart at the phase (mid-boss too), resisted gun 0.9x, dodge 0.16 s, scramble 2.4 s, Breakaway 25 s, Hush and wind slower as listed, **tells as Regular**. Drop the 1.25x |
| F9 | Camping | Standing 3 s on one spot makes you the target only in Act V | In the director for all, per level: off in Act II, 4 s in Acts III and IV, 3 s in Act V. It picks the next attack only; it never makes a stand unsafe that an attack's answer calls safe |
| F10 | Level 2 | Should its rising suds also keep close behind? | No. Level 2 keeps its browser behaviour; only Level 8 has the rule |

**Difficulty curve to aim for** (for the act passes)

| Act | New load on the player | Boss health | Threats at once | Dash-proof attacks |
|---|---|---|---|---|
| II | the floor can be thread, cloth or gone | 800, 850, 2,600 | 3 | 3, 4, 6 |
| III | the floor can be water, dark or turning | 850, 900, 3,100 | 4 | 3, 3, 5 |
| IV | the floor keeps time; gravity changes | 950, 1,000, 3,400 | 5 | 5, 3, 3 |
| V | alone, in the dark, against the clock | 1,000, 1,150, 4,500 | 5 | 4, 3, 10 |

The Count lists at most 3 threats, but his floor webs stay, so he really reaches 5. S8 counts them.

**Repeats that are meant** (leave them): jump the thing that crosses the floor (every boss has one, each with another safe place: spool, peg, chalk line, sponge, shelf, paddle, lid, record, pad, numeral); the roll of Level 4 taught before the wheel of Level 6, which adds a landing shadow; four landing arenas in each Climb (V), each with another floor; one Breakaway ribbon per Climb; the Usher's bow.

**Ideas owned by one level only.** If another level drifts toward one, change the other: thread 4, hanging fire 5, cut floor 6, standing on water 7, carried light 8, turned room 9, floor on the beat 10, Toss 11, gravity 12, flashes 13, the tick and time backward 14, friends 15.

---

## 7. Missing sound (stand-ins are named in the act pages)
Music: Levels 4 and 5, 7 and 8, 10 and 11 share one track each at two speeds; Act V has no stage or climb music of its own. Sounds first: needle hammer, tape measure, shears closing, duck honk, chain and whirlpool, drum clunk, hose jet, piano note, glass roll, record scratch, thunder, rod crackle, chain creak. Nothing is generated.

## 8. Risks
1. The movement change is under everything. If E2 moves a number, all 12 layouts are checked again.
2. Moving floors plus enemies together have never been simulated. Worst first: Level 7 rail and domes, Level 14 rewind, Level 13 horse, Level 11 Toss under fire.
3. Art from `Art/Pack`: most backdrops, Captain Loofah, Jack, Quack, the Mangle's bodies and the Count's moving frames. Its read-me names other studios' work as the target. `cut.py` marks every such picture so that it can be swapped in one pass.
4. Bosses cut from small pictures look soft: Vox 2.2x, Snip and Snap 1.7x, Tempo 3x.
5. Agents cannot judge feel. Without a person playing each act, numbers stay guesses.

## 9. Defaults chosen here
Pilot is Levels 4 and 6. Story tells equal Regular. iPad fits 10.37 KL by scale. Level 9 keeps its zoom. Breakaway ships. Levels 1 to 3 keep today's movement until retuned. Co-op, Swap Hitch and permanent upgrades are not in these packages.
