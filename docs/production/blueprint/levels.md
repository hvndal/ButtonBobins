# Level and boss behaviour in the browser build (commit 2651e85a745865270b7196bca314160589f5bb50)

Data: `levels/level01.json` .. `level15.json`, `level99.json` (schema inside each file; regenerate with `node dump_levels.js [repo]`).
Units KL, y up, floor y=0. Paths below are relative to `web-playtest/`. All numbers not in data come from `tuning/tuning.json`.
What the JSON does NOT carry: everything in this file (kind behaviour, card flow, level hooks).

## 0. Defects and traps confirmed by running the build (do not port as-is)
0. The Hush still creeps 2 KL/s on L4, 6, 7, 9, 10, 12, 13, 15 (they set `chase:false` only; game.js:2007-2029, no wall or boss test). Probe: standing still on L6 (approach and inside arena x270) the front hits at 14.9 s and restarts at 17.3 s. In a boss arena (right wall x357) it must sweep the whole room in under about a minute, while 2600 hp at the flick's 28/s needs 93 s or more: L6/9/12/15 look unwinnable on foot (inferred, not played out; `extraHit`/`pauseHush` assists change it). design-v3.md:225 says the Hush never chases in Stages and rises only in L2 and L8, so port these levels with no advancing front.
1. Gramophone `ring` can never hit (L12). level6.js:23-25 spawns it 34 KL from the boss centre on the side AWAY from the player, vx pointing further away. Probe: min distance to the player 40 KL over all rings. L12 boss is contact-only.
2. Moths in L4, 6, 7, 9, 10, 12, 13, 15 have no `trig`, so level1.js:280 (`P.x < undefined` is false) launches every one on step 1 from P.x+12. Authored x/y are discarded by `make` (level1.js:269-273). The mid-level and arena moth waves never happen.
3. `cogCrust` in L4, 7, 10, 13 is visible from the start (the local `cog()` helper takes 3 args, so the 4th `hidden` argument is dropped, e.g. level4.js; probe read `hidden` as undefined), so smashing the crust reveals nothing.
4. Mid-bosses of L4 and L5 do not gate the exit (no walls, no bridge; clear is only x>=length and y>=clearMinY, game.js:2329). Probe cleared both with the mid-boss alive.
5. Pincushion follows the player leftwards with no bounds (level4.js:46-52). Dress Form drifts off its ledge and floats at ledge height (level5.js:42-47).
6. SPEC.md "Levels 6-15 gaps" and the level headers' "see SPEC Level N gaps" give one shared list only; level6.js:106-110 comment "no scripted phases" is stale (phases and bossatk exist).

## 1. Engine rules every level relies on (game.js)
- Built-in kinds :380-431 (floor, ledge, wall, hazard, cog, ribbon, nl, box, target). Solids/oneWay use authored boxes.
- makeEntities :609 (copy spec, `solid` from kind, call `make`). Step order = array order (updateEntities :1972; touch :1990).
- Level object fields read by the engine: lengthKL, clearMinY (:2329), camera.climb (:3042), hush{chase,creep,off} (:729, :2007), moves (:742), opening/titleCard (:781-787), titleKeys, exitCards (:2330), unlimitedAmmo (:1132,1144), music, refillAt (:663), onGunWake (:2288), onStart, onStep (:2336), backdropArt / paintBackdrop / backdropPanel / backdropFade / paintFloor / paintLedge.
- Hush front: creeps 2 KL/s, leash 30 KL, Stages use chase:false so it still drags by the leash unless creep:false (L1, L3) or off (climbs, L3). L4, 6, 7, 9, 10, 12, 13, 15 and 99 CREEP (only chase:false). L2, 5, 8, 11, 14 have off:true.
- Night-light: checkpoint :655 / restore :671 (snapshot of all entities and flags; entities spawned later are dropped; held gun restored). Pit restart below y=-6.
- Cards (freeze sim): openCard :2175, kinds opening/title(Pocket pick, pocketOptions :2166)/freed/sneeze/cut/act/scale :2122-2233. Camera lock via flags camLockX / camLockX1 :2233.
- Weapons that exist: flick, Pepper Mill, Toothpick Crossbow only. Purr Dash, Headbutt (smashable/shove), pounce (`onPounce`, `coral`), sponge pegs (`onBolt`), slick/slow surfaces, launch (E API :910-1037).

`BB.state().layout` is not dumped: it is a render memo of CSS-px HUD/card rects and draw tags, not level geometry (game.js:2483-2496).

`spec` link/trigger fields: `popId` cog popped at a dead enemy; `revealId`/`reveals` hidden ids shown on smash/pounce; `mate` other seesaw half; `ribbon` id carried by a swing cup; `pegs` sponge peg-pool id prefix; `cube` cube a bowl respawns; `room` lock-room owning a parked enemy; `waves` enemy ids per wave; `gate` flag needed to take a ribbon; `trig`/`band` moth launch window x; `wave`/`burp` parked bunny sent later (after Mill / by Old Sack); `side` spawn side (-1 left); `px0`/`px1`/`base` l2bun patrol limits and floor y; `px`/`py` usher post; `idx` night-light order; `scale` opens the scale card; `skin` actboss variant.

## 2. Per level

### L1 Shelf Life (540 KL, Stage; level1.js). Most complete level
Layout :1887 to about :2015 (level object :2159-2183); lock-room waves authored via room() :1870-1884 (B/BL = bunny from right/left, H heavy, M moth; :1885).
Kinds: dbun/dbunBig nap-wake-hop, `wave` bunnies 20 s after the Mill, `burp`, `room` (:158-234); moth swoop arc + sneeze knock-down (:237-336); fx bursts (:341); hintSpot (:382); sugar bowl pounce-crack (:387); cookie tin 2 pounces (:418); pepper shaker wake gag, gun granted 1.5 s later (:516); spoon seesaw +-0.45 KL (:657); tipping teacup, slippery (:752); swinging cups on the beat, one-way, carry the pair, cupH carries ribbon r1 (:816); cold tea bed (:863); dissolving sugar raft (:904); 3 pours off/drip/on (:1009); rolling lid, duck only (:1067); flour clouds (:1110); sinking flour dune (:1143); sack (:1263); sackFar (:1355, draw only); sleeper (:1740); roomWall (:1774); lockRoom: walls, camera lock, 3 waves, next at <=1 alive or 9 s, min gap per room, Mill refill (:1823-1868).
Level hooks :2159-2180: opening + title card, refillAt {4:'pepper'}, onGunWake sets flag mill, drawer painters (:2019-2158, draw only), teapot painters (:944-1000). Ribbon r3 gated on flag spiceRack (set at start if L2 cleared, game.js:745).
Mid-boss Old Sack (750 hp, x 524-528.5): slump until pair is in x in [517.85, 521.85]; walls arenaL/R rise, camera held at 517; flour cloud every 2.6 s; bunny burp 4 s (2.8 s turned); at 50% turns: dune rises x 519-525, sink 1.2 s on it costs a bell; flick does 0.714x; Mill 1.25x and one 2 s stagger; contact harmless. Death: hides gate x536, freed card, sneeze card, clear (:1306-1316). Step code :1270-1298: clouds alternate P.x+-1.6, clamped inside the arena; turned multiplies the cloud period by 0.6; 4 pooled burp bunnies at x sack-1.

### L2 Sink or Swim (218 KL, Climb, clearMinY 30; level2.js; layout :625-724)
Kinds: pad :67; plate (rings) :68; rack wall :80; crack tile falls 0.5 s, respawns 5 s :88; burnt crust (headbutt) :118; bubble lift 5 KL :134; toothpick jar -> crossbow :163; sponge takes bolts as peg ledges (pool peg1_0..5) :190-231; l2bun :232; usher sniper + ubolt :266-330; fork jabs every 2 beats :331; drip: falling drop hurts, splash bounces 1.4x :362; glass 3 s render-only warp :404; chalk swap glyph after 2 fails :422; rising suds from trigX 133.4, 70 pt/s to y 33, bell + 200 pt push :445; ladlebg background swings (trig x 62, 150) :476.
Mid-boss Ladle (750 hp, arena y 34.8): wakes at x>=179; bell swing +-4.5 KL over 4 beats, contact hurts; suds fling arcs every 2.8 s (2.0 turned); at 50% tap jet every 3.6 s with 1 s tap shake, ignores dash dodge; crossbow 1.25x + one stagger; death reveals bridge x200-212 (:498-571, fling :573, jet :590, tap :603, bridge :613).

### L3 Toast of the Town (340 KL, act boss; level3.js; layout :609-665, anchors A1=205, A3=311.6, PIT0=322; exported window.BB_L3)
titleCard (Pocket pick), exitCards ['cut','act'], unlimitedAmmo, Hush off.
Kinds: gate :58; golden slice floor :69; pot lids bounce :82; crumb wall only EX/Splinter/Purr breaks :96; cube bowls respawn 6 s :119; butter slick :141; toast mortar :158; cord whip :196; egg timer moving platform :215; egg cups rise 4 KL on pounce :228; burners :258; web knots (headbutt/dash only) :276; crumb tray shield, cube knocks down :304.
Boss Crackle (2400 hp, :334-600): sleep -> phase 1 in arena A1 (camera + gate1/2 locked): 3-slot mortar volley every 4.4 s, glow 0.8 s; cube/EX/Splinter into glowing/open slot jams 2 s (3 jams in one volley -> ribbon r_jam3); Mill into the low front vent = sneeze, cancels next move once per phase. At 65% (1560) -> 1.6 s transition -> pursuit: ride egg timer 4.4 KL/s, whip every 4.2 s, butter pats, lag rescue if >10 KL behind. Timer arrives -> stand (phase 2 volleys). At 30% (720) -> phase 3 Lever at A3: burners cycle 1-2-3, egg cups, tray every 9 s, 3 knots; hp floor drops a third per knot; third knot kills. Death: golden slice floor over pit, r_nobells if no hits, freed card (:525-541). Exit only across the slice (boss gates it). Design's rule "knot damage/timings" are PLAYTEST.

### L4 Pins and Needles (560, Stage; level4.js, fully data apart from the mid-boss)
Template with its own numbers (pits 196-199.2, 346-349.2), ledges, jar at 232 (gives Crossbow, not the Pin Gun), crust at 160, hazard 360-366, 5 lights. floor(500,560) duplicates the floor.
Mid-boss Madame Pincushion (800 hp, :39-82): wakes |dx|<8; walks 1.1 KL/s toward pair, hops on a 0.9 s on/off cycle (vy 2.6, g 9); contact only. NOT built: pin fans, yo-yo, roll turn, 50% turn, resist/weak, Freed zip line.

### L5 Spool Run (240, Climb, clearMinY 32, top y 38; level5.js)
Generator :75-113: pads 4 wide, pitch 6.5 x / 1.15 y; every 4th pad adds a solid landing ledge + night-light; per landing 3 l2bun, 1 usher + ubolt, 2 cogs; jar on landing 2 (Crossbow). Only floor is x 0-8 (a fall is a restart).
Mid-boss Dress Form (850 hp, :34-85): wakes |dx|<9; drifts 0.9 KL/s, bobs; contact only; arms are drawing. NOT built: arm swing hitboxes, pin drops, head-fall turn, arena.

### L6, 9, 12, 15: act bosses (one template; level9.js/12/15 are pure data; level6.js also defines the shared code)
Approach: floor, 2 lights, 8 cogs, 2 ribbons, 7 bunnies, 3 moths (see defect 2); walls awL (0.74 L) and awR (L-2), hidden until wake; no gun pickup (flick only), no title/freed cards, no exit cards, Hush creeping.
`actboss` (level6.js:111-177): wakes |dx|<8 and reveals walls; 3 phases at 66%/33% (design says 35/35/30); walks toward pair 1.2 (1.6 in phase 3) KL/s, hops vy 3 g 9.5; contact hurts; one attack every 2.4/1.8/1.2 s, max 3 live; onKill hides awR. No hp floors, invulnerability, freeze, weak/resist.
`bossatk` (:10-66): tell 0.8 s then live 1.1 s (1.6 in phase 3). snip = strip P.x+-1.5, y 0-0.6; drop = box P.x+-0.8 from y 6, g 12 (spider phase 3: +-1.0 from y 7); ring = see defect 1. Tell is a dashed box at the spawn height.
| L | skin | hp browser / design v3 | attacks | design pieces missing |
|6|shears|2600 / 2600|snip all phases|pencil-line floor cuts, wheel/ramp/pincer, pinned strips over void, twin HP split, hinge finish, cut-out door|
|9|mangle|2200 / 3100|drop all phases|drum rotation, flood + pegs + hose jets, roller pull, coral crank, reverse pull|
|12|gramophone|2200 / 3400|ring (inert)|spinning record, notes on beat, gravity 0.7/1.3, disc stack, horn pull/blast, own shots returned|
|15|spider|3000 / 4500|snip, drop, drop(high)|4 phases (28/28/26/18), capes/webs/bows, web climb, arena fall, friends' charms, minute-hand climb, key ending, credits|
Boss art frames by state: skinArt level6.js:88-103, bossArt :70-86 (window.BB_BOSSART, also used by L4 pincushion).

### L7, 10, 13: Stages (identical except id and backdrop; all code-free generators, level7.js:20-43)
560 KL: pits 196-199.2 and 347.2-350.4, 5 ledges, 30+1 cogs, 3 ribbons, 5 lights, 4 waves of 4 bunnies + 1 moth (defect 2), 1 heavy, jar at 235.2 (Crossbow), hazard 305-311, crust at 156.8.
MISSING entirely: mid-boss (no entity: Captain Loofah 850 / Tempo 950 / Count duel 1000), the level gun (Soap Bar / Magnifying Glass / Hat-pin Rod), lock-rooms, every set piece (L7 Admiral Quack, water skin, tap fill, plug chain; L10 beat keys, soldiers, strings, piano roll; L13 lightning, wind lanes, mousetrap, rocking horse), hazard variety, sneeze/story cards, Freed.

### L8, 11, 14: Climbs (same generator as L5, no boss entity; level8.js:20-55)
lengthKL / clearMinY / top y: L8 250/34/40.3 (34 pads), L11 260/34/41.45 (35), L14 280/36/44.9 (38). Jar on landing 2 (Crossbow).
MISSING: mid-boss (Silverfish Queen 900 / Jack Sprang 1000 / Pendulum 1150), level gun (Lucifer Match / Cork Popper + Firefly Jar / Spring Ricochet), darkness and match light, rising Hush on L8 (design-required; Hush is off), steam vents, water hammer, Brother Toss, pop-up book, dollhouse, marble, Button-alone section and reunion, gears, chime, time reversal.

### L99 (test only; level99.js)
Not in meta or menus. Defines kinds L4-15 reuse: crust (smashable) :49, dish (shoveable) :67, springboard :93, crackboard :99. Port `crust` for gameplay; the rest only if porting the acceptance tests.

## 3. Reused kinds in L4-15 (porting these 20 covers them)
floor ledge wall hazard cog ribbon nl (game.js) | dbun dbunBig moth (level1.js) | jar l2bun usher ubolt pad (level2.js) | crust (level99.js) | actboss bossatk (level6.js) | pincushion (level4.js) | dressform (level5.js).
Note l2bun hp/usher numbers are combat.l2 tuning; dbun/moth are combat.enemy.

## 4. Across all levels, not in the browser
Mid-bosses: 2 of 10 real (Old Sack, Ladle), 2 contact-only stubs (Pincushion, Dress Form), 6 absent. 50% turns only on Sack/Ladle. Act bosses: 1 of 5 real (Crackle), 4 stubs. Guns: 2 of 11 built (Pepper Mill, Crossbow). Also absent: Tail-Spin, Breakaway, Expert mode/ribbon, Story difficulty, weak/resist icons, unlock paywall, Acts II-V story beats, ribbons that need later guns.
