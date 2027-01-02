# Shared contract for Levels 4 to 15

Written against Core at commit 27cf92e. Authority: `docs/design-v3.md` (V). Everything marked **default** is my choice where V is silent; all are collected in section 8.
Files next to this one: `check/` (checker, kind registry, measured moves, fixtures, tests), `sim/` (copy of Core plus reference code for the missing moves and the boss clock; nothing in the repo was touched).

Units: level files are in KL, y up, floor at 0. **1 KL = 185.19 pt**, 1 pt = 0.0054 KL. Screen 10.37 x 5.83 KL at 16:9. Pair box 148 x 250 pt (0.8 x 1.35 KL), x is the body centre, y the feet.

## 1. Movement geometry may rely on

### 1.1 What Core has today against V

| Move | Core today (measured) | V | Verdict |
|---|---|---|---|
| Run | 520, Bobbin leading 468 | same | done. Solo 570 and heavy carry 0.8x missing |
| Jump | 338 high at 0.42 s, tap 135, level centre travel **374** | 340, 140, 395 | done. Plan with 374, not 395 |
| Dash (Button) | 300 in 0.18 s, then 700 easing, 1 per airtime, holds height | same | done. No 120 recoil, no 1.5 s boss limit |
| Dash (Bobbin) = Tail-Spin | refused on the ground; Special in the air is Flutter | same dash, 60% height, slips gaps 160 tall | **build** |
| Up + Special: Rise / Flutter | no Rise; Flutter lifts 370 on Special alone | Rise 220, Flutter hover 0.45 s lifting 120 | **build / change** |
| Pounce | bounces 463, held 648 | 260, held 380 | **change** |
| Wall jump | 338 up, 523 away, 0.15 s lock, reach 9, no slide | 320 up, 300 away, 0.14 s, reach 30, slide 90 to 240 | **change / build** |
| Mantle | none (ledge top at 338 is the limit) | paw within 70, 0.22 s | **build** (forgiveness only) |
| Claw Scramble, ropes, zip, rear gunner | none | 240/s for 1.6 s; 280 up, 360 down; 8-way fire while hanging | **build** |
| Swap | 0.2 s cooldown, mid-air, keeps speed | same | done |
| Carry | cube: duck to lift, 50 damage, arc | plus thimble, sponge, block, cork; heavy = 0.8x | **extend** |
| Leaving a moving platform | pair rides it, its speed is lost on jumping | speed kept, cap 832 | **build** |
| Brother Toss | none | 420 straight up, Button climbs the scarf | **build before L11** |

### 1.2 Reach tables (pt)

**Where each row comes from.** [C] = real Core code, run as it is. [R] = my reference code in `sim/` tuned to V's numbers, so it measures what V asks, not what the app does yet; re-measure when the movement train lands.

**How a gap is measured:** edge to edge, in pt. The table is *centre travel*: take-off with the body centre on the edge, landing with the centre on the far edge. The engine also accepts half a body at each end (+148) and 0.10 s coyote (+52); that is the player's forgiveness and is never designed in. Checked in real geometry: a level running jump clears 523 edge to edge today = 374 + 149.

| Move (landing height) | -400 | -200 | 0 | +100 | +200 | +300 | Top |
|---|---|---|---|---|---|---|---|
| Jump, Button leading [C] | 483 | 428 | **374** | 346 | 315 | 268 | 338 |
| Jump, Bobbin leading [C] | 435 | 386 | 336 | 312 | 284 | 242 | 338 |
| Tap jump [C] | 310 | 256 | 197 | 149 | - | - | 135 |
| Jump, Button alone (L14) [R] | 530 | 470 | 410 | 380 | 346 | 294 | 338 |
| Jump, heavy carry [R] | 386 | 343 | 299 | 277 | 252 | 215 | 338 |
| Jump + dash [C] | 864 | 810 | **752** | 716 | 672 | 603 | 338 |
| Jump + Flutter (+400: 488) [R] | 734 | 685 | 636 | 609 | 578 | 541 | 458 |
| [R] Jump + Rise (+400: 520, +500: 461) | 762 | 707 | 653 | 625 | 596 | 561 | 558 |
| Pounce, held [R] | 480 | 425 | 371 | 343 | 315 | 277 | 380 |
| Pounce, not held [R] | 413 | 358 | 303 | 274 | 232 | - | 260 |
| [R] Sponge / dome 1.4x (+440: 276) | 530 | 475 | 420 | 393 | 365 | 337 | 476 |
| Jump off a carrier at the 832 cap [C] | 776 | 688 | 600 | 557 | 507 | 432 | 338 |
| Gravity 0.7x (+440: 380) [R] | 647 | 592 | 537 | 510 | 482 | 449 | 486 |
| Gravity 1.3x [R] | 399 | 345 | 290 | 262 | 226 | - | **261** |

Walls and hanging (all [R] unless noted):
- Wall jump: 320 up, 301 away with hands off. Two grip walls: +307 a kick at 420 apart, +205 at 560 apart (350 pt/s). One grip wall gives **one** kick, so a jump plus one kick gets over a single grip wall up to about 610 (the kick is back at the face some 50 below its top), and with a Rise first about 830.
- Scramble: gains 384 on full stamina; ask at most 288 (1.2 s) between rests. From the floor a cloth face is good to 626 on budget, 722 at full stamina. With a Rise before the grab and a kick at the end it goes to about 1,110, so a cloth face that must need a rest is taller than that.
- Mantle catches a top up to 70 above the feet: a plain jump then gets onto **408**. So anything meant to stop a jump is at least 430 high, and a Flutter-only ledge sits at 430 to 450.
- Rope: 280 up, 360 down, jump off 250 up (spec, not simulated). Swing sideways speed up to 700 (spec).
- Pull or wind of 210 against a jump: 374 - 210 x 0.72 = 223; with it 524 (arithmetic, not simulated).
- Dash-jump (dash on the ground, then jump) reaches 600, and with an air dash on top **978** [C]. A pit meant to be impassable is wider than 1,150 (978 + 148).

**What a level may ask**

| | Main path | Ribbon or shortcut | Never |
|---|---|---|---|
| Plain jump | gap 300, step 300 | table value, step 335 | more |
| Jump + dash | gap 620 | 740 | dash-jump chains |
| Jump + Flutter / Rise | step 400 / 500 | 450 / 550 | both in one airtime |
| Pounce, held | step 340 | 375 | |
| Gravity 1.3x (L12) | gap and step **240** (V says 262, which measures 261: no margin) | 255 | |
| On a surface at 0.6x, or carrying a heavy prop | gap 240 | 290 | a full-run gap |

Ceilings: 250 to stand; 160 to 250 only with Tail-Spin; a run of low ceiling longer than 300 needs the low pose to hold until there is headroom (**default**: it does, at run speed).

### 1.3 Build order

**Before any L4-15 geometry** (they change the tables or the planner assumes them):
1. Pounce 260/380; Flutter and Rise on Up + Special; **one shared air special per airtime** for dash, Tail-Spin, Rise and Flutter (V's height list tops out at 560, so they cannot stack). Today `fluttersLeft` and `hbAirLeft` are separate counters.
2. Tail-Spin with the 150 pt low box.
3. Wall slide, 320/300 wall jump, 30 pt reach, no second kick off the same side until ground, ledge, rope, pounce or the other wall (**default**: without it one wall is a free ladder, measured 270 a kick at 516 pt/s, faster than the Scramble).
4. Mantle. Claw Scramble. Rope, chain and thread with swing. Zip line. Rear gunner aim.
5. Carrier speed kept on jump-off; `launcher` height; force volumes; gravity multiplier; heavy carry 0.8x; solo 570.
6. Level plumbing: one-way pads, exit box (not `x >= length`), per-level pit, `opensBy` gates, Climb camera, `hush.mode`, per-section move sets.
7. Brother Toss, any time before Level 11.

Reference code for 1, 3, 4 (not rope, zip), and parts of 5: `sim/Sources/envelope/Moves.swift` and `sim/v3-moves.patch` (my changes to `Player.swift` and `Game.swift`). It is measurement code: no art states, sounds, touch rules or rope.

**Build later, never let geometry depend on them:** Close Shave, Swap Hitch, Breakaway (one coral target ribbon per Climb), Purr Dash, EX, 36 pt corner slide, 48 pt ledge pop, coyote, mantle.
**Can be left out without touching any level:** co-op and Swap Hitch. I recommend leaving both out of the first release; co-op is the owner's call (PLAN O5). Close Shave and Breakaway stay because grades and ribbons use them.

**Order of teaching** (`UNLOCK` in `check/kinds.py`; the checker rejects anything earlier): L1 pounce. L2 swap, dash, Tail-Spin, Flutter, Rise, wall jump, sponge. L4 zip, tightrope, heavy carry. L5 Scramble, rope, carrier. L11 Toss. L13 wind. L14 starts with `moves: ["solo","dash","rise","kick","scramble","rope","carrier"]` in its first section.

**Effect on existing levels:** Level 1 passes the checker unchanged with V's smaller pounce. In Level 2 (browser data) the checker cannot reach ribbon r2 with Level 2 moves (V gives L2 one ribbon that needs the Toss, so this may be intended: mark it `needs`), and lights 1 to 3 stand next to live bunnies; the L2 retune has to fix both.

## 2. Level JSON, schema 2

A superset of the Level 1 export: `lengthKL` and the flat `entities` list keep their names and meaning, extra keys are ignored by today's loader. Files: `Resources/Levels/L##/level.json`. An unknown kind still traps in `Entity(spec:)`, so a kind is registered in Core and in `check/kinds.py` in the same change.

```jsonc
{ "schema": 2, "level": 4, "id": "L04", "type": "stage",        // stage | climb | boss
  "act": 2, "titleKey": "level.4", "bpm": 120, "music": "act-ii",
  "lengthKL": 560, "pitY": -6,                                   // below pitY = back to the last light
  "start": {"x": 1, "y": 0, "facing": 1, "leader": "button"},
  "exit": {"x0": 558, "x1": 560, "y0": -1, "y1": 4, "gatedBy": "pin"},
  "camera": {"mode": "stage", "zones": []},                      // climb: x0,x1 = shaft 8.1..10.37 KL; fixed: x0,y0 of the one screen
  "moves": ["pounce", "..."],                                    // optional; left out = everything taught so far
  "hush": {"mode": "dress"},                                     // off | dress (greys the set, never hurts) | rise {fromY,toY,speedPtS:70}, L2 and L8 only
  "gun": {"id": "pin", "atS": 45, "source": "tinPickup"},
  "sections": [{"id": "tape", "beat": "twist", "x0": 270, "x1": 400, "y0": -1, "y1": 12, "dwellS": 14,
                "moves": [], "gravity": 0.7, "carryHeavy": false}],   // last three optional overrides
  "timing": {"checkpointS": [6.5, 54.0, 117.0]},                 // arrival times from a recorded route; replaces the estimates
  "boss": { },                                                   // section 4
  "entities": [ ] }
```

- `beat`: introduce, develop, twist, finale, lull, fight. All four play beats are required in Stages and Climbs. `dwellS` is the time a set piece adds beyond crossing it.
- **Every entity:** `k`, `id` (needed when anything points at it), a box `x0 x1 y0 y1` or a point `x y`. Optional for any kind:

| Field | Meaning |
|---|---|
| `hidden`, `appearsBy` | not there until the condition holds (`reveals` on a coral object does the same) |
| `opensBy` | solid until the condition holds: a move (`dash`), `kill:<id>`, `room:<id>`, `switch:<id>`, `pounce:<id>`, `carry:<what>`, `gun:<id>`, `boss`, `auto` |
| `surf` | porcelain, cloth, sugar, sponge, butter, paper, metal, wood, brass: friction, footsteps, shot behaviour |
| `wall: true` | grip wall (slide and kick). Leave it off on anything that must hold the pair in |
| `path` [[dx,dy],...], `periodS` or `beats`, `phase` | movement of a carrier; offsets in KL from the authored box |
| `needs` | later move or gun a ribbon waits for (`toss`, `gun:hatpin`, `breakaway`) |
| `respawnS` | source comes back; required on whatever opens a gate |
| `tellS activeS everyS`, or `beats` + `off` | timed hazards, on the beat clock |
| `hp room waves side trig popId` | as in Level 1. A moth or usher needs `trig` or `room` |
| `dormant`, `wake` {x0,x1,y0,y1} | boss or champion that is asleep or away until the pair enters the box |
| `n` {name: number} | anything private to the kind (PLAN section 2, `EntityData.n`) |

- Night-lights are `nl` with `idx` 0,1,2... in file order. Each has a refill sleeper by rule, so none is authored. L1's hard-coded "light 4 refills" becomes this rule.
- **Move from code to data when the loader is generalised:** bpm key `beat.bpmByLevel.1`, the music name, `idx == 4` refill, `spiceRack`, and sack arena numbers in `Game.init`, `checkpoint` and `sackStep`.
- Size guide (**default**): Stage 540 to 600 KL wide (560 KL is 199 s of pure running; three rooms add 54 s net, set pieces about 30 s, fight about 40 s = 5.4 min). Climb **65 to 85 KL tall** (12 to 14 screens): at V's 130 pt/s this is 95 to 120 s, plus four arenas at about 30 s, set pieces 30 s and the fight. The browser climbs, 35 to 45 KL, are far too short.

## 3. Mechanics used by two or more of Levels 4 to 15

Build each once, in the engine or `Kinds_Common.swift`; level packages only place them. `kind` is the registry name.

| Mechanic (`kind`) | Levels | Contract |
|---|---|---|
| Beat clock | 5, 8, 10, 12, 14, 15 | one phase from `simT` and bpm; kinds take `beats`, `off`; tempo changes integrate phase (10, 12, 14), never jump |
| Carrier (`mover`) | 4, 5, 7, 8, 10, 11, 12, 14, 15 | path or rotating; sets dx, dy; momentum on jump-off, cap 832; never crushes (pushes out, else costs a bell and respawns on top) |
| Belt or spinning top (`spinner`) | 5, 12, 14 | `beltPtS` up to 210, runs on 0.5 s after you step off |
| Sinking or tipping stand (`sinkKey`) | 7, 10, 14 | eases down 40 to 90 in 0.1 s, returns in 0.3 s, plays its note |
| Timed platform (`crumble`) | 6, 7, 11, 13, 14, 15 | 0.8 s warning, `holdS`, gone, `respawnS` at most 5 s. Boss floors may stay gone, never the last one |
| Launcher (`launcher`) and lift (`lift`) | 7, 8, 9, 11, 13, 14 | exact `launchPt`; sponge, dome, vent 476, chime 300, mousetrap 2,160; bubble and vent columns are lifts |
| Rope, thread, chain (`rope`), ladder sheet | 5, 7, 9, 14 | 280/360, jump off 250, swing 1.6 s period |
| Tightrope (`tightrope`) | 4, 6, 10 | one-way, Bobbin leading only in 4 and 6; the piano strings hold both and a flick shakes enemies off |
| Cloth (`cloth`) | 4, 5, 13 | Scramble face; cloth tops sag 30 |
| Gun footholds (`pegWall`) | 4, 5, 11, 13 | pins 2 s, crossbow pegs 4 s, lodged cannonballs 6 s (**default**). Always has a second way or a respawning gun |
| Gates (`crust`, `page`, `door`) | 4, 5, 8, 11, 13, 14 | `opensBy`; a broken gate stays broken after a restart |
| Push and pull (`force`) | 9, 12, 13 | cap 210 pt/s on ground and in air, drawn by streaks that start 0.5 s before; carries shots; switches sign in 9 and 12 |
| Water (`liquid`) | 7, 9, 13 | surface y can move; `skin` (bounce, Bobbin skims 1 s), `deep` (throws 0.6x, slower fall), `flood`. Jump height never changes |
| Dark and light (`dark`) | 5, 8, 13 | draw and wake rule only, never changes collision; light sources: match 380 cone, wick 300 radius, lightning 0.6 s full, fireflies |
| Rising front (`riser`) | 7 (bath water, harmless), 8 (Hush) | L8: 70 pt/s, contact = bell and a 200 push up; pauses while a card or the fight runs. L7: same mover with `harm: false` |
| Sweep (`sweep`) | 9, 10, 12, 15 | tell, beam or arm crosses; `dashable:false`; answer is jump or duck |
| Droppers (`dropper`) | 4, 5, 9, 11, 12, 15 | shadow under the pair for the tell, falls, sticks or breaks. At most 3 in the air |
| Ring (`ring`) | 12, 14, 15 | grows at `speedPtS`, has a 300 gap or is jumped; the chime's ring lifts instead of hurting |
| Rolling body (`roller`) | 4, 6, 11 | 0.8 s rev-up, jump height at most 260 to clear, bounces off arena walls |
| Lock-room, landing arena (`lockRoom`, `arena`) | 4, 5, 7, 8, 10, 11, 13, 14 | L1 room logic with waves in data; landing arenas lock the camera's y, spawn from top and sides with a 0.8 s shadow |
| Enemy families | see right | `dbun` all; `usher`, `sniper` 4 to 15; `silverfish` 7, 8; `soldier` 10, 11, 12; `heavy` 300 hp and `champion` all |
| Carryables (`carry`, `spawner`) | 4 to 15 | thimble (heavy, traps 3 s, blocks a hit), sponge (lands as launcher 476), block (heavy, stacks to 3), cork (3 bounces, plugs). Arena spawner 12 s |
| Background cameo (`cameo`) | 4, 5, 7, 8, 10, 11 | draw only, drives the mid-boss preview |
| Section overrides | 12 (gravity), 14 (solo), 4 and 10 (heavy) | moves, gravity and run multiplier by box |
| Set-piece timeline | all | a list of {atS or trigger, action, id}, replayed from the snapshot |

Used once, so they stay in their level: cut paper floor (6), rotating drum (9), Pop-up Book (11), dollhouse (11), record scratch (12), camera coil (8), time backwards (14), falling web and minute hand (15).

## 4. Boss framework

Reference: `sim/Sources/envelope/BossDirector.swift` (`BossSpec`, `BossState`, `BossDirector`), run with `sim/run.sh`, then `sim/.build/release/envelope --boss`. Over 200 seeds: no phase skipped, never the same attack three times running, same seed gives the same fight.

**Split of work.** The director decides when and which. The level's kind draws it, moves it and owns the hit boxes, reading `mode`, `left` and `attack`. State is a value inside the snapshot, so restart, Rehearsal and replays cost nothing extra.

**Loop:** sleep, intro (title card 1.5 s, entrance 2.5 s, taunt; on a retry only a one-beat taunt), then tell, active, recover, next attack. Set change between phases. Freed.

**Phases.** `share` of health: main bosses 35/35/30, the Count 28/28/26/18, mid-bosses 50/50. Damage stops at the phase line (no carry-over), then 2.5 s invulnerable: floor, camera and art change. At most one new threat per phase, and every phase has an on, inside or under beat.

**Attacks:** `{id, weight, tellS, activeS, recoverS, threats, dashable, answer}`.
- Weighted bag from a seeded generator: seed = level x 1000 + take number.
- Tell at least 0.8 s in Acts I and II, 0.65 in III, 0.5 in IV and V, 0.4 flat on Expert. Pose, sound sting and a world cue together; star glint 0.25 s before release.
- Distance to the safe spot by running: at most 265 pt in Acts I and II, 190 in III, 110 in IV and V. Further means the answer is jump, duck or dash.
- Live threats at most 3, 3, 4, 5, 5 by act. Every phase has one attack with `dashable: false`.

**Hurt windows.** The boss takes damage whenever it is not in intro or set change. The coral spot is open in `recover` (1 to 1.5 s, at least one attack per phase) and during a stagger. Spot open: full flash, and heavy throws count for triggers. A phase that ends on a deed has `"finish": "heavy"`: health waits at 1 until an EX or carried throw lands on the open spot (Snip and Snap's hinge, the last hit on the Count). EX, carried throws and the dash always stay possible, so no fight depends on ammo.

**Damage rules.** Body dash 12, once per 1.5 s. Weak gun: main boss, one stagger per phase (next attack cancelled, 2 s open, own hurt drawing) and no multiplier; mid-boss, 1.25x and one stagger per fight. Resisted: 0.8x (Story 0.9x), deflect gag. Health: Story 75%, Expert 125%.

**Contact.** Touching a boss body is harmless unless the attack says so (**default**, as Old Sack).

**Checkpoint.** Bosses restart at the start of the fight (Story: of the phase). Mid-bosses restart at the last light, which stands 10 to 20 s before them. No light inside a fight.

**Freed! ending, one sequence for all 15:**

| Time | What happens |
|---|---|
| 0 | last hit: shots and hazards vanish, the pair is safe, input off |
| 0 to 0.6 s | 0.25x speed, 1.15 zoom on the boss, impact frame, 70% fade (reduced-flash: ink splash, no zoom) |
| 0.6 to 2.0 s | the web bursts and tears off; boss redrawn in colour; grey leaves the room from him outward |
| 2.0 to 4.4 s | Freed! card with his gag. Any press after 1 s skips to the next step |
| then | he **leaves** something that opens the exit (`boss.freed.leaves` = the entity with `opensBy: "kill:<boss>"`) and idles; control returns |
| act bosses | charm joins the rig, 4 s cut to Mother, then results |

Leaves: L4 zip line, L5 lift by her arms, L6 cut door, L7 the drain, L8 light on the way out, L9 rope-ladder sheet, L10 calm beat (the way is a key stair), L11 spring, L12 horn slide, L14 pendulum ride, L15 the key. **L13 is the exception:** no Freed! card. At 0 he bows, webs Bobbin and takes the guns; the level ends on the cut to Mother and Level 14 starts alone.

**The fights as data** (ids and answers from V; numbers inside an attack belong to the level package)

| L | Boss | HP | Weak / resisted | Phase or turn at 50% | Arena carryable |
|---|---|---|---|---|---|
| 4 | Madame Pincushion | 800 | pepper / pin (fires 3 back) | fans, yo-yo; then rolls | - |
| 5 | Dress Form | 850 | pin / pepper | arms, pins; then headless lunge | - |
| 6 | Snip and Snap | 2,600 | thread / pin | cuts; wheel, ramp, pincer; grey twin on strips, hinge `finish` | thimble |
| 7 | Captain Loofah | 850 | soap / crossbow | cannonballs, club; then surfaces under you | - |
| 8 | Silverfish Queen | 900 | match / soap | lunge, scales; then the shaft turns. Hurt only in light | - |
| 9 | The Mangle | 3,100 | soap / match | 45 degree drum steps; flood, jets; rollers pull then push | sponge |
| 10 | Tempo | 950 | glass / soap | arm on the beat; then speeds up every 10 s | - |
| 11 | Jack Sprang | 1,000 | cork, firefly / pin | three boxes; then two decoys | - |
| 12 | Maestro Vox | 3,400 | cork / glass | rings, notes; gravity 0.7 / 1.3; horn pull and blast, own shots back | block |
| 13 | Count Cobweb, duel | 1,000 | hatpin / thread | rapier, bow; then silhouette only | - |
| 14 | The Pendulum | 1,150 | spring / glass | swing; then cog teeth | - |
| 15 | Count Cobweb | 4,500 | match / thread | waltz; web climb, arena falls; friends; minute hand, `finish` | cork |

- Snip and Snap share one pool: 2,600, two hurt boxes; the more damaged twin is 15% faster (**default**). In phase 3 only the grey twin counts.
- The Count's last phase drives on the minute hand and is timed at about 37 s clean.

## 5. Damage scale

V gives two figures: 20 a second for the flick on a boss at full uptime, and 22 a second real with dodging (28 raw at half uptime, plus EX, throws, Breakaway). They agree if guns are set **relative to the flick** and the boss has one `scale`:
`damage = raw x scale x norm(gun) x weak or resist`. `scale` is 1.0 for a boss that moves and 0.714 for a target that stands still (Old Sack, already tuned this way: 0.714 x 0.778 = Pepper's 0.5556). Fight lengths still need a device playtest.

## 6. The remaining guns

In Swift today: flick and Pepper Mill. Ten to build. The Crossbow exists in the browser; eight more exist nowhere. Steps are at 120 Hz. Italics are **default** (V gives no number).

| L | Gun (`id`) | Hit | Every | Speed / range pt | Ammo | EX, 1 pip | norm | World verb |
|---|---|---|---|---|---|---|---|---|
| 2 | Toothpick Crossbow `crossbow` | 12, pierces 3 | 46 steps | 1,300 / 1,150 | 65 | 70, pierces all | 0.90 | pegs in sponge, cork, soft wood, 4 s |
| 4 | Pin Gun `pin` | *2.3*, +-4 degrees | 9 steps | *1,500 / 1,000* | *267* (20 s) | 12 x 8 in *a 60 degree fan* | 0.91 | pins in cork 2 s, refill Scramble |
| 5 | Thread Seeker `thread` | 2, homing *360 degrees/s, 700 lock, within 60 of aim* | 10 | *900 / 1,200* | 240 | 60, ties 2 s | 1.10 | rope between two hits, 2 s |
| 7 | Soap Bar `soap` | 14 splash, radius 90 | 55 | *lob 700 at 35 degrees, gravity 2,400*; one skid *200* | 40 | 5 x 20 | 0.95 | slick 2 s, raft 3 s, jams a Croc |
| 8 | Lucifer Match `match` | *4* in a cone 380 x 25 degrees (760 in wind) | *12* | - | 20 s, endless in L8 | ring 80, *radius 250*, burns web shots | 0.70 | burns web, lights wicks; a drip puts it out |
| 10 | Magnifying Glass `glass` | *2.8* per target, beam | *12*, after 36 warm-up | full screen, *width 30* | 14 s | 90 on one spot | 1.00 | melts wax to steps, lights wicks |
| 11 | Cork Popper `cork` | 6 x 3.5, *30 degree fan, full to 220, 40% at 520* | 67 | *1,200 / 520* | 30 | 100, *400 cone, knocks back* | 0.74 | plugs taps, curtains, horns |
| 11 | Firefly Jar `firefly` | 2, seeks *within 800* | 12 | *600* | 15 s | 8 orbit 4 s, block *one hit each* | 1.30 | light *250*, lures Ushers |
| 13 | Hat-pin Rod `hatpin` | 10, then 3 jumps x 6 *within 350* | 48 | *instant / 600* | 18 s | 90 column, *120 wide* | 1.10 | runs along water and metal, powers the fan |
| 14 | Spring Ricochet `spring` | 8, 3 bounces | 30 | *1,300 / 2.5 s* | 120 | *10 beads x 8* | 0.88 | bounces off china, brass, wood; dies on cloth |

- Pin at 14/s does not divide 120, so 2.3 damage every 9 steps keeps 31 a second.
- Common rules: 2x and a death gag on home enemies; +10% ammo per coral pounce; refilled at every light; unlimited in boss levels; empty turns to the flick; no gun moves the pair. Pickup replaces the held gun and may be walked past, so **a main path never needs a gun's foothold unless a pickup with `respawnS` stands beside it**.
- `norm` applies to bosses only. Code: one `Gun_<name>.swift` each with `fire`, `ex`, `step`, `hitSolid(surf)`; numbers in `tuning.json` under `combat.<id>`. Shared pieces to write once: pierce count, homing, lob with skid, beam, cone, chain, bounce, lodge.

## 7. The checker

```
python3 check/check_level.py L04/level.json          # exit 0 clean, 1 errors, 2 unreadable; --json for machines
python3 check/test_check.py ; python3 check/test_moves.py      # 37 of 37 and 38 of 38 pass
sim/run.sh                                            # re-measures the COPY in sim/; copy the new Core over it first when movement changes
```
It slides flight paths recorded from the Swift simulation through the level's solids, so the tables above and the verdicts come from one file (`check/moves.json`). About 5 to 40 s a level. `--legacy` reads the old Level 1 export and the blueprint dumps, without header and design checks; without it a missing `schema` is an error. Errors use the outer limits (the table); P04 is the warning for the main-path limits.

| Code | Error when |
|---|---|
| F01-F04 | header field, entity field or box wrong; unknown kind; dangling id; light order |
| M01, M02 | a move not taught yet; gravity without a measured table |
| P01-P03 | nothing under the start; exit not reachable on budget, or a gate that never opens; light, pickup or ribbon out of reach |
| P04 (warning) | the way to the exit asks more than the main-path column of 1.2 |
| B01 | the exit can be reached with the boss alive, or there is no boss |
| S01, S02 | a place you can get into but not on from, that is not a pit; a gate whose key or gun does not come back |
| C01, C02 | start or light over nothing, in a wall, on a moving stand, off the main path; enemy within 600 pt, hazard within 300 pt, inside a room doorway or a boss's reach |
| T01 | lights not 45 to 75 s apart; a light in a boss fight |
| R01, D01-D07, B02-B05 | ribbons, beats, Hush, shaft width, gun, rooms, pacing; boss health, shares, tells, threats, dash-proof attack, recovery, Freed |

- **Checkpoint time:** travel at full speed, plus 18 s net per lock-room, heavies, `dwellS`; climbs at 130 pt/s. On Level 1 it gives 47.5, 61, 49, 49 s where the recorded route took 47.5, 63, 61, 49 (the 12 s miss is the teapot, which has no `dwellS` in the old file). Estimates fail only outside 40 to 80; `timing.checkpointS` from a route is held to 45 to 75.
- **It does not prove** timing windows, enemy pressure, moving hazards, rope swings, Toss ledges, or that a fight can be won. Those print `V01 needs route proof`: acceptance still needs a recorded no-assist route in `RouteTests`.
- It found the known faults in the browser's Levels 4 and 5 (exit open with the mid-boss alive).

## 8. Decisions and conflicts, one line each

Defaults chosen:
1. Running jump is planned at 374, not V's 395 (measured).
2. One shared air special per airtime.
3. Mantle: the 70 pt is measured from the feet, as forgiveness; from the paws it would make 600 pt ledges reachable and void V's height list.
4. No second kick off the same wall side.
5. Up + Special in the air and on the ground gives Rise; Flutter in the air only. On a keyboard Up also jumps, so the keyboard needs its own key.
6. Tail-Spin stays low until there is headroom.
7. Gravity 1.3x asks at most 240, since 262 has no margin.
8. Wind uses the same 210 cap as the pulls.
9. Climbs are 65 to 85 KL tall to reach V's 4.5 to 6 minutes.
10. Boss bodies do not hurt by touch; stagger 2 s; attack seed from level and take.
11. Guns are normalised to the flick for bosses; italic gun numbers.
12. Cannonball footholds last 6 s; the faster twin is 15% faster.
13. Wall jump and Rise are taught in Level 2 (V names the wall-jump there and gives Rise no level); Level 14 starts with the move list in 1.3; Level 10's freed Tempo leaves a key stair (V only says a calm beat).
14. Recommended, not decided: no co-op and no Swap Hitch in the first release.

Conflicts to know about:
15. `beat.bpmByLevel` disagrees with V for L4 (168 / 120), L5 (150 / 132), L6 (120 / 150), L7 (128 / 104), L8 (76 / 88), L9 (130 / 128), L10 (132 / 120), L12 (90 / 100 to 160), L13 (104 / 136). V wins; the level header carries bpm.
16. L4's finale has the Hush "drag a sheet in" and L14's has it fall; V also says it only rises in L2 and L8. Both are `dress`: scenery, no contact.
17. Browser L4-15 let the Hush creep and hold wrong boss health (L9, L12 and L15). Do not port either.
18. V's unlock card after Crackle is void: the release is paid up front. The rest of the Freed! order stands.
19. V's L1 to L3 ribbons that need later moves stay as they are; the checker accepts them through `needs`.
20. L2's rising Hush and bridge appear by code; the L2 file needs `riser` and `appearsBy` before its exit can be proved.
