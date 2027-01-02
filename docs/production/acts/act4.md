# Act IV: Levels 10, 11 and 12

Levels: `level10.json`, `level11.json`, `level12.json` (same folder). They are written by `a4work/make_act4.py`; change that file, never the JSON. This page is written by `a4work/make_md.py` from the JSON, so the boss tables below are what the files say.
Authority is design-v3. From design.md only the story, look and score moods were used: its chessboard, beat scoring, toy train, cabinet climb and needle finish are superseded.

**Mood.** A 1930s cartoon at midnight, not a nursery. One lamp, long shadows, tin faces that do not change, a march that is a little too slow. The bosses mean it. Lines on cards are short and dry. Nobody cheers, nothing is candy-coloured, nothing is gory. **Pictures:** no new drawings; everything is cut from files we have or drawn by code (the picture lists). `a4work/artproof.jpg` shows Vox and a soldier cut straight from our own sheets at playing size.

**How the three differ**

| | 10 Keys to the Kingdom | 11 Toy Box Brigade | 12 The Maestro |
|---|---|---|---|
| The player's question | When does the floor move? | How do two brothers get up? | What is gravity doing now? |
| Shape | 545 KL to the right, one 12 KL climb, over drops | 80 KL straight up in a 10.3 KL shaft | three fixed screens on one turntable |
| Rhythm | strict beat, lines of soldiers | bursts, then silence, then a siege | tempo changes mid-fight |
| Ground | keys, strings, hammers: everything sounds and moves on the beat | toys that carry, fold, roll, lodge | spinning records |
| Gun | beam that pierces a line | wide burst that knocks off ledges | your choice, endless |
| Boss | stands in the middle, you circle him | moves between three boxes, you find him | you stand on him |

**Rules used in all three.** Every hit costs one bell, whatever it is; contact with a boss body never hurts. Every beat-timed number sits on the one beat clock. "KL" is a kitten length, 185 pt. Times are at Regular; section 4 gives Story.

---

## 1. Level 10, Keys to the Kingdom (Stage)

120 BPM, one beat 0.50 s, a run covers 260 pt a beat. **One white key is 260 pt wide, so running flat out plays one note on every beat.** That is the level's whole idea, built into the floor.

### Beat sheet
Times are the checker's estimates until a route is recorded.

| Time | x | Beat | What happens |
|---|---|---|---|
| 0:00 | 0 to 44 | Introduce | Under the piano. The Usher bows, a metronome weight drops on him. Three brass pedals; the third is coral. Two tin soldiers stand with their backs turned, dead still: the coral key is the first thing you see of them. Up the bench |
| 0:16 | 44 to 72 | Introduce | The keyboard, over solid felt: a miss is a 0.6 KL step, not a fall. Keys sink 40 pt and sing. Three black keys rise as steps |
| 0:28 | 74 to 84 | Introduce | The brass lock, 611 pt, too high for any jump. Two toy blocks stack into steps (or one block and a Rise) |
| 0:48 | 104 to 110 | Develop | Light 1. The hushed music stand gives the **Magnifying Glass** at about 0:50 |
| 0:54 | 118 to 133 | Develop | Four soldiers in a row, then two more: one beam, one line |
| 1:03 | 141 to 148 | Develop | A candle 481 pt tall: the beam sags it into two wax steps, or Rise over it. Ribbon 1 above |
| 1:08 | 152 to 180 | Develop | Lock-room A, on books |
| 1:37 | 196 to 222 | Develop | Light 2. Dead grey keys over the drop, and **the piano plays itself**: on every beat every second key goes down 110 pt, then the others. One key is missing between runs, 260 pt. Going down with a key hurts nobody, but you must time the jump out. The only drop in the level that costs a restart, 7 KL after a light |
| 1:50 | 228 to 232 | Develop | The folded sheet music: only Bobbin leading slips the 200 pt fold |
| 1:58 | 242 to 268 | Develop | Lock-room B: a firing line of three on the music shelves. Their corks pass over your head until you climb to them, where one beam takes the line |
| 2:28 | 262 to 288 | Preview | Tempo's shadow ticks along the lid overhead. Below, a practice metronome a third of his size uses his sweep |
| 2:36 | 286 to 324 | Twist | Light 3, then in under the lid. Two strings over the soundboard, and the first hammer: the next string is 444 pt up, so you wait for the beat |
| 2:52 | 324 to 389 | Twist | Four more strings, two more hammers, each the only easy way up. A fall lands on the soundboard among the dust and costs about 6 s: steps in each bay lead back to its hammer |
| 3:23 | 393 to 426 | Twist | Light 4, lock-room C on the iron frame, soldiers posted on two strings: one flick drops the lot |
| 3:58 | 436 to 449 | Finale | **The roll drops in.** 12 KL straight up on nine punched holes, two Ushers. The last hole stands level with the lid |
| 4:22 | 459 to 505 | Lull | Light 5. 16 s of lid and reflections; Bobbin jumps first and is flattened |
| 4:38 | 507 to 517 | Fight | Tempo, about 48 s |
| 5:28 | 517 to 545 | Out | The keys rise as a stair |

Kills: 60 (34 soldier, 8 dbun, 14 usher, 3 heavy, 1 champion). Cogs: 70.

### The new idea: a floor that plays
- **Taught:** keys on solid felt at 0:16. Run and you hear a tune; stop and it stops. Nothing punishes you.
- **Tested:** grey keys at 1:37. Same key width, now they move by themselves and there is air under them. Flat-out running is one key a beat, so a runner who starts on a raised key stays on raised keys.
- **Twisted:** inside the lid the floor is strings and hammers. A hammer strikes up on beat 1, holds 0.9 s and falls on beat 4; it throws you to the next string. A flick at a string shakes everyone off it, including you if you stand on it and the shot is yours (drawn hum, no damage).
- **Examined:** lock-room C puts soldiers on strings, so the flick clears a wave.
- **Finished:** the roll jogs down half a KL on one bar and back up on the next, because Snip and Snap are arguing about which way it winds. Then Tempo turns the beat itself into the attack.

**Signature moment:** the player-piano roll. Trigger at x 436. 0.0 s Snip and Snap cut the cord; 0.6 s the paper falls the full height of the screen; 1.8 s it settles; 2.3 s the holes can be climbed. Nothing can hurt the pair before 2.3 s. It is also the "climb at least two screens tall" every Stage needs. On, inside, under: on the keys, inside the lid, under the piano.

### Enemies
Health, then tell / active / recover in seconds.

| Enemy | HP | Pattern | T / A / R | How to beat it |
|---|---|---|---|---|
| Tin Soldier | 24 | Marches 120 pt/s. In a line the front one calls and all fire together on beat 1 of every second bar: one cork pellet each, 520 pt/s, at 170 pt height | 0.5 / 0.1 / 1.2 | Duck or jump the pellet. Pounce the coral key: he sits and salutes. The glass pierces the line, 2x |
| Dust Bunny | 12 | Hops 0.6 s apart, as in Act I | 0.5 / 0.5 / 0.6 | One pounce |
| Moth Usher | 8 | Hovers 480 pt up, torch blinks, swoops in a shallow arc | 0.5 / 0.6 / 0.9 | Shoot, or pounce in the swoop |
| Bugle Major (heavy) | 300 | Lifts the bugle, blows at the floor: a brass wave 90 pt high runs both ways at 700 pt/s. Below half health he blows twice, 0.5 s apart | 0.7 / 0.6 / 1.2 | Jump the wave. In recover he slumps and shows the key: a pounce does 50 |
| Practice metronome (one) | 300 | Tempo's sweep, small: 2.5 KL reach, 30 to 130 pt high | 0.8 / 0.5 / 1.2 | Jump it. It is the lesson for the boss |

Lock-rooms (waves start 5 s apart or when clear): A = 2 soldiers and a bunny; 2 Ushers and a soldier; 2 soldiers, an Usher, a Bugle Major. B = a line of 3 on the right shelf; 2 Ushers and 2 bunnies; a soldier on each shelf, an Usher from above, a Bugle Major from behind. C = 2 soldiers on the right string and an Usher; 3 soldiers on both strings and a bunny; an Usher, a soldier on each string, a Bugle Major. So A is a flat floor, B is two heights, C is a floor you can shake.

### Mid-boss: Tempo (950), weak to the Magnifying Glass, resists the Soap Bar
A mantel metronome webbed into a drill-master, 777 pt tall, in the **middle** of a 10.2 KL arena, one full screen, so there is a left half and a right half and you can pass in front of him. He has no face. Stacked blocks help you reach the weight; they are never needed.

| Phase | Attack | Weight | Tell s | Active s | Recover s | Threats | Dash through | Answer | Tell pose |
|---|---|---|---|---|---|---|---|---|---|
| In time (50%) | sweep | 3 | 1.0 | 1.1 | 1.2 | 1 | **no** | jump the weight on the beat | the rod cranks back to one wall and the weight slides to its tip; squeak, chalk line along the floor. It then crosses on a rod that stretches and shrinks (one line drawn by code) |
| In time (50%) | ticktock | 2 | 1.0 | 1.62 | 1.2 | 1 | **no** | your half jumps on its beat, rests on the other | he rocks side to side, the lit half of the floor glows first |
| In time (50%) | pages | 2 | 0.9 | 1.1 | 1.0 | 3 | yes | keep walking | he taps the music shelf, three shadows fall one beat apart |
| Accelerando (50%) | sweepBack | 3 | 0.91 | 1.9 | 1.2 | 1 | **no** | jump it out, jump it back | as sweep, the key in his side whirs |
| Accelerando (50%) | ticktock | 2 | 0.91 | 1.48 | 1.2 | 1 | **no** | as before, faster | as before |
| Accelerando (50%) | overwind | 2 | 0.91 | 1.9 | 1.4 | 2 | **no** | jump the low pass, duck the high one | rod spins one full circle above him and the sparks show low, then high |

- **The sweep:** the rod lies flat and stretches from his foot to the weight like rubber; the weight and its wake are 2.4 KL wide, too wide to dash through at any speed.
- **Tick-tock** lights the half of the floor that will jump, beat by beat: left, right, left, right. Hop on your half, or step across with him.
- **Turn at 50% (arena):** he speeds up every 10 s: 132, 144, then 156 BPM, where he stays. All beat-timed numbers shrink with him; no tell goes below 0.5 s (the shortest is 0.77).
- **Weak:** the Magnifying Glass does 1.25x. Once in the fight a full second of beam makes him skip a beat: his next attack is cancelled and he hangs open for 2 s.
- **Freed:** an even tick, he nods off, and three keys light as a stair to the sheet-music shelf.

### Ribbons
1. On the candlestick, x 144, y 9.9: kick off the music-stand post or Rise from the candle.
2. Under the sustain pedal, x 22: pounce it.
3. In the fold of the sheet music, x 226: swap to Bobbin and Tail-Spin through.

### Pictures
**Nothing here is new.** R = `Art/Reference/` in the repo. W = `web-playtest/assets/art/` in the repo. G = `Art/Grok/` (batch 6 at 3e6c062, batches 7 to 11 on `origin/cursor/grok-order-2-art-2907`). P = `Art/Pack/` on `origin/cursor/cuphead-pinocchio-art-pack-019b`, whose rights are still open, so each P row says what to use without it. "By code" = flat colour, ink line, paper grain, position and light, drawn by the game.
How people move without new drawings: cut into parts on the sheet, then turned, stretched and lit by code, two held drawings a beat. White gloves are recoloured plum, as in Act II.

| Drawn as | Entities | Source | Note |
|---|---|---|---|
| rugAndBoards | rug | R `22-platform-kit-acts-iii-v.png` | joist strip darkened; the rug is a flat burgundy band with a fringe, by code |
| pianoBenchRung | bench | R `22-platform-kit-acts-iii-v.png` | joist strip, one bay |
| pianoBenchSeat | benchSeat | R `22-platform-kit-acts-iii-v.png` | joist strip with a flat velvet band and button dots by code |
| nightlight | nl0 (x6) | W `nightlight_lit.png`<br>W `nightlight_off.png` |  |
| brassPedal | pedalSoft, pedalSost | W `spoon.png` | the bowl of the spoon, tinted brass, pressed = tilted down |
| sustainPedal | pedalSustain | W `spoon.png` | the same in coral with a code stitch |
| ribbon | r2, r1, r3 | W `ribbon.png` |  |
| cog | cog1 (x70) | W `cog.png`<br>W `cog_edge.png` |  |
| tinSoldier | soldier1 (x34) | R `19-enemy-roster-sheet.png` | row 3, first pair: standing, and firing a cork gun with the cork on its string. March = rocks on his round base, two tilts a beat. Hurt = spins. Sits = drops half behind his base in full colour. Key tinted coral. Use this one, not the pack's soldier (a smiling child with two keys) |
| keybedFelt | keybedA, keybedB | drawn by code | dark green felt band, paper grain |
| whiteKeys | keysA (x4) | R `22-platform-kit-acts-iii-v.png` | the keyboard strip is the colour guide; at this size each key is redrawn by code: ivory face, ink line, wood lip. Down, glow = position and light |
| blackKey | black0, black1, black2 | R `22-platform-kit-acts-iii-v.png` | same way |
| dustBunny | dbun1 (x8) | W `act1/bunny_hop.webp`<br>W `act1/bunny_land.webp`<br>W `act1/bunny_nap.webp`<br>W `act1/bunny_wake.webp`<br>W `act1/bunny_pop.webp` | as in Act I |
| pianoCheekWood | keyslipA, keyslipB | R `22-platform-kit-acts-iii-v.png` | joist strip, walnut |
| toyBlock | blocksA, blockOne, blocksB | R `20-throwables-pickups-prop-sheet.png` | letter block, whole and cracked |
| fallboardLock | fallboardLock | R `22-platform-kit-acts-iii-v.png` | the plate and keyhole of the green trunk's clasp, enlarged on a code brass slab |
| hushedMusicStand | musicStand | G `batch6/mag_pickup.png` | already reads as a glass asleep on a stand; grey until woken |
| hymnBook | hymnal (x4) | R `22-platform-kit-acts-iii-v.png` | the sheet-music board laid on a code book block |
| musicDeskWood | deskA, deskB | R `22-platform-kit-acts-iii-v.png` | joist strip, rosewood |
| waxCandle | candle | drawn by code | a plain column of wax, no face, with a flame of three shapes; sags and steps by code. Not the pack's candelabra or candle ghost |
| waxStep | wax0, wax1 | drawn by code | puddled wax, same colour |
| glassSleeper | glassSleeperA | G `batch6/mag_pickup.png` |  |
| musicStandPost | standPost | R `22-platform-kit-acts-iii-v.png` | the brass pendulum's rod, widened, with code claw marks |
| candlestickArm | sconce | R `22-platform-kit-acts-iii-v.png` | the same brass, turned flat |
| mothUsher | roomAw1m0 (x14) | W `act1/moth_flap_1.webp`<br>W `act1/moth_flap_2.webp`<br>W `act1/moth_dive_1.webp`<br>W `act1/moth_dive_2.webp` | the bow is the first drawing tilted; the weight that lands on him is cut from the metronome |
| bugleMajor | roomAw2m3, roomBw2m3, roomCw2m3 | R `19-enemy-roster-sheet.png` | row 3, second pair: bugle down, bugle blowing, at 1.7x and darker. Slump = leans on his bugle with the key turned to us (mirrored) |
| webCurtain | roomAL (x7) | W `acts/cobweb_web.webp` | strands stretched floor to ceiling; torn = they fall |
| greyKeys | keysGrey0 (x4) | R `22-platform-kit-acts-iii-v.png` | the strip's dead grey keys as guide, same code key; glow half a beat before it moves |
| foldedSheetMusic | sheetMusic | R `22-platform-kit-acts-iii-v.png` | the sheet-music board, folded once by code |
| stackOfSheets | penny | R `22-platform-kit-acts-iii-v.png` | the same board five times |
| composerBustBase | bust | R `22-platform-kit-acts-iii-v.png` | the white chess king, cropped by the top of the frame |
| musicShelfPlank | scoreShelfL (x4) | R `21-platform-kit-acts-i-ii.png` | short wooden shelf with its brackets, darkened |
| tempoFar | tempoFar | R `22-platform-kit-acts-iii-v.png` | the metronome in flat silhouette: a shadow on the wall, not a second drawing |
| practiceMetronome | champion1 | R `22-platform-kit-acts-iii-v.png` | the metronome, body and rod cut apart, 250 pt tall, grey |
| soundboardWood | soundboard0, soundboard1, soundboard2 | R `22-platform-kit-acts-iii-v.png` | joist strip, pale spruce, rosette holes by code |
| ironFrameBar | rib, capo | R `22-platform-kit-acts-iii-v.png` | the long pipe turned upright, gold |
| pianoString | stringA (x8) | drawn by code | one bright copper line with a wound pattern; hum = two blurred copies |
| feltDamper | damperA (x6) | R `20-throwables-pickups-prop-sheet.png` | a cork stretched to a block, felt red band by code |
| feltHammer | hammerA, hammerB, hammerC | R `20-throwables-pickups-prop-sheet.png` | a cork on a wooden shank |
| ironFrame | frame, rollBed | R `22-platform-kit-acts-iii-v.png` | the long pipe with its bolts, gold, tiled |
| tuningPinBlock | tuningPins | R `21-platform-kit-acts-i-ii.png` | the pincushion's pins without the cushion, steel, on a joist bay |
| rollHole | hole0 (x9) | R `22-platform-kit-acts-iii-v.png` | the sheet-music board's torn paper edge, tiled 1,500 wide, slots punched by code |
| snipSnapFreed | snipSnap | W `acts/shears_freed.webp`<br>W `acts/shears_argue.webp` | the tug = both drawings pulled by code |
| pianoLid | lid | drawn by code | black lacquer band; the pair drawn upside down in it at 20% |
| photoFrame | lidVase, lidPhotoFrame | R `22-platform-kit-acts-iii-v.png` | the sheet-music board inside a code gilt frame, lying flat |
| tempo | tempo | R `22-platform-kit-acts-iii-v.png`<br>P `14_clocks_props_fx_expanded/clk_09_metronome_tick.png` | body and rod cut apart, 777 pt tall, no face: he is worse without one. The coral web button is cut from R27. Every pose is the rod's angle, the weight's place on it, a lean of the body and the light. The repo picture alone is enough; the pack one is sharper |
| sheetMusicShelf | musicShelf | R `21-platform-kit-acts-i-ii.png` | long wooden shelf, darkened |
| keyStair | stair0, stair1, stair2 | R `22-platform-kit-acts-iii-v.png` | the code key, lit |

Backgrounds: far W `acts/wall_parlour.webp`; mid P `08_pinocchio_levels_part2/p_act4_02_hearth_mantel.png` and `p_act4_05_midground_parlour.png`, or the wall alone without the pack; front P `p_act4_07_hanging_drapes.png` (key its green out) at 90% black. Inside the lid: the same parlour wall turned to 15% light, with two rows of out-of-focus strings and a hammer rail by code; one amber crack of light where the lid is propped. Palette: R `08-act-iv-key-art-parlour.png`.

---

## 2. Level 11, Toy Box Brigade (Climb)

116 BPM march, one beat 0.517 s. 80 KL tall, camera locked to the 10.3 KL shelf.

### Beat sheet

| Time | y | Beat | What happens |
|---|---|---|---|
| 0:00 | 0 to 4.8 | Introduce | Light 0. A block ledge 420 pt up, one tap over a jump: **Brother Toss**. Then a hatch with a brass ring right above the next block: only a tossed Bobbin can pull it down |
| 0:07 | 7.2 | Introduce | Landing 1, arena 1. Soldiers fire down from the abacus above |
| 0:31 | 8 to 17 | Introduce | The abacus: three beads slide across as carriers. The next ring hatch is over the top bead: **toss while it carries you under**. The rocking horse (ribbon 2) |
| 0:53 | 18 | Develop | Landing 2, light 1. The webbed pop-gun gives the **Cork Popper**; arena 2 posts soldiers on a seed-box shelf and the watering can: knock them off |
| 1:25 | 19 to 23 | Develop | The watering can's drip curtain: cross in the gap, or cork the rose for good |
| 1:32 | 22.5 to 29 | Develop | **The Pop-up Book.** Dash the page over and a castle folds up under your feet, tier by tier, with soldiers already on it. Jack looks out of a lid behind it |
| 1:43 | 30 | Develop | Landing 3, light 2, arena 3: cork snipers on the doll porch, you underneath |
| 2:15 | 34 to 43 | Twist | **The dollhouse minute.** No enemies, no hazards, no music but the box |
| 2:53 | 44 to 54 | Finale | Light 3. **The Marble** comes down the shelf. Duck in the gaps between the books, stand in the nooks at the turns, or jump on top and use it as a step to the next tier |
| 3:16 | 56 | Finale | Landing 4, arena 4 |
| 3:42 | 57 to 65 | Finale | The tin cannon lodges balls in the wall: climb them under fire. Jack watches from his lid. At the top the fort's ring gate: **the last Toss, off a ball that is working loose** |
| 4:05 | 66 to 72 | Lull | Light 4. The fort's gate stair, 11 s |
| 4:17 | 72.6 | Fight | Jack Sprang, about 50 s |
| 5:10 | 79.8 | Out | Jack lifts his lid and throws you up to the gramophone |

Kills: 46 (20 soldier, 9 dbun, 7 usher, 8 sniper, 2 heavy). Landing arenas: 1 = open floor, two soldiers and two bunnies, then soldiers, Ushers, a bunny; 2 = two soldiers up on a shelf, one and a bunny below, then one on each perch, two Ushers and a Bugle Major; 3 = crossfire, one sniper above with a soldier, a bunny and an Usher, then two snipers, two bunnies, an Usher; 4 = the cannon joins in, three soldiers and an Usher, then both sides and a Bugle Major.

### The new idea: Brother Toss
- **Input (default, design silent):** standing, Button leading, hold Up and press Swap. Bobbin goes 420 straight up, grabs a ledge or ring, drops his scarf, Button climbs in 0.5 s. Nothing in reach: he flutters back. Both are safe from the throw until Button's feet are on the ledge, at most 1.0 s: the move is forced on you under fire, so it may not be a trap. Then 0.6 s before the next one.
- **Taught:** the 420 ledge on solid floor. Then the hatch, where nothing else works: its ring only takes Bobbin's weight.
- **Tested:** the abacus hatch at y 13, thrown from a moving bead. Bobbin goes straight up from where he left; the hatch is overhead for about a second each way.
- **Twisted:** the chimney flue in the dollhouse (ribbon), 93 pt wide, where you cannot see him land. The loft is sealed, so he takes the ribbon and drops back down the flue.
- **Finished:** the fort gate at y 66.5, thrown from a cannonball that holds 6 s, with a sniper watching.
- **Used again:** Level 12's record stack, Level 14's reunion.

**Signature moment:** the dollhouse minute. Everything is their size: low ceilings, one teacup, one chair, a self-portrait, a calendar with every day struck out by a broom mark. This is the Count's home and nobody says so. Bobbin yawns and sleeps on the doll bed with the rig in his arms; Button can only sit (any press after 3 s wakes them). **Secret:** duck on the music box crank three times. The doily slides off a jar of fireflies he could not bear to open.

The mood is wrong-footing, not sweet: after three arenas somebody has simply laid a table for one.

The Pop-up Book is the loud moment before it, the Marble the loud one after.

### Set pieces
- **Marble:** glass, 250 pt, as tall as the pair, 330 pt/s (slower than a run), one every 8 s, never more than three on the shelf. It rolls out of a hollow book on the top tier, drops tier to tier and leaves through another on the lowest. Rumble and a glow 0.8 s before each, and the next one is always in sight a tier above you. Safe places: the gap in the middle of each tier (222 pt wide, 139 deep: duck and it crosses on the book edges) and the nook at each turn, where it falls past you. Its side costs a bell. Its top is a ride and a step: from there a jump reaches the next tier. It flattens soldiers.
- **Cannonballs:** a shadow ring on the plaster 0.8 s, then the ball sticks for 6 s, loosens in the last 0.8 s, falls, and is fired again 3 s later. Six marks, 259 pt apart. The gunner can be shot; the cannon keeps time without him, so the way never closes.
- **Drip curtain:** 0.6 s warning, 0.5 s of drops, every 1.6 s.

### Enemies
Soldier, bunny, Usher and Bugle Major as in Level 10, with two changes: soldiers here stand on edges, and the Cork Popper knocks them off (2x; a fall counts as a kill). Ushers can be drawn away by the Firefly Jar.

| Enemy | HP | Pattern | T / A / R | How to beat it |
|---|---|---|---|---|
| Tin Sniper | 16 | Kneels on a ledge above; a glint and a dotted line to where you stand, locked 0.2 s before the shot; pellet 900 pt/s | 0.7 / 0.1 / 1.6 | Move after the lock. Bobbin fires up in 8 directions from ropes and walls |
| Cannon gunner | 16 | Works the cannon, never aims at the pair | - | Leave him or shoot him |

### Mid-boss: Jack Sprang (1,000), weak to cork and fireflies, resists the Pin Gun
Three boxes in a 10.3 KL arena. He smiles the whole time and never blinks. He is always in one of them. You pass in front of the boxes; their lids are 241 pt high and can be stood on; 0.6 s later the lid flips you 300 up, harmlessly, which is also the way over his arms.

| Phase | Attack | Weight | Tell s | Active s | Recover s | Threats | Dash through | Answer | Tell pose |
|---|---|---|---|---|---|---|---|---|---|
| Pop goes (50%) | springPunch | 3 | 0.7 | 0.7 | 1.2 | 1 | **no** | jump it, hop on a lid, or be on his other side | he folds down behind the lid facing you until only his eyes show; the crank clicks twice, a chalk line runs to the wall |
| Pop goes (50%) | wallBounce | 2 | 0.8 | 1.5 | 1.2 | 1 | yes | leave the gap he aims at, then pass under him | he crouches on his lid, a dotted arc is chalked from wall to floor gap |
| Pop goes (50%) | blockToss | 2 | 0.7 | 1.1 | 1.0 | 3 | yes | keep walking, three shadows | he weighs a block in each glove and throws them over his shoulder; three shadows come down |
| All lids open (50%) | shellGame | 3 | 0.8 | 1.25 | 1.5 | 4 | **no** | off the lids, jump the real one's arm, then hit the one that jingled | all three lids rattle, only the real one jingles and shakes its bells (drawn and captioned) |
| All lids open (50%) | doublePunch | 2 | 0.65 | 1.25 | 1.2 | 2 | **no** | jump twice, or stand on a lid | lid lifts on both sides, left glint then right glint |
| All lids open (50%) | wallBounce | 2 | 0.7 | 2.0 | 1.2 | 1 | yes | as before, both gaps | as before |

- **The lunge** (spring punch, double punch): he goes off like a mousetrap, glove first, along the floor to the wall. The spring stays out 0.2 s, so nobody dashes through it.
- **Turn at 50% (arena):** all lids open, two decoys. Only the real box **jingles and shakes its bells** in the tell, drawn and captioned, so it reads without sound. A decoy hit gives a puff of sawdust and no damage.
- **Weak:** a cork jams the lid, he knocks from inside for 2 s with the key showing. Fireflies settle on the real box.
- **Freed:** he bows, folds himself in and holds the lid open as a spring: 1,500 pt straight up.

### Ribbons
1. Dollhouse attic loft, y 40.4: stand on the bedroom hearth and toss Bobbin up the flue, 413 pt to the loft floor.
2. On the rocking horse, y 15.7: pounce its mane.
3. In the coral toy drum, y 64.6, beside the cannon wall: only a Breakaway breaks it.

### Pictures

| Drawn as | Entities | Source | Note |
|---|---|---|---|
| toyBoxLid | toyBoxLid | R `22-platform-kit-acts-iii-v.png` | the trunk lid's wood and brass, stretched |
| shelfSide | wallL, wallR | R `22-platform-kit-acts-iii-v.png` | joist strip turned upright, dusty rose |
| nightlight | nl0 (x5) | W `nightlight_lit.png`<br>W `nightlight_off.png` |  |
| alphabetBlocks | tossLedge (x7) | R `20-throwables-pickups-prop-sheet.png` | three letter blocks in a row, colours knocked down to rust, teal and bone |
| cog | cog1 (x49) | W `cog.png`<br>W `cog_edge.png` |  |
| shelfBoard | shelfA0, shelfA1 | R `21-platform-kit-acts-i-ii.png` | long wooden shelf |
| shelfFlapWithRing | flap, abacusHatch, fortGate | R `21-platform-kit-acts-i-ii.png` | the same shelf piece, hinged by code, with the R22 chain and ring hanging from it |
| bookSpineShelf | landing1 (x6) | P `04_level_art/act4_03_platform_kit.png` | book row laid flat. Without the pack: code spines on the wooden shelf |
| tinSoldier | arena1w0m0 (x20) | R `19-enemy-roster-sheet.png` | row 3, first pair: standing, and firing a cork gun with the cork on its string. March = rocks on his round base, two tilts a beat. Hurt = spins. Sits = drops half behind his base in full colour. Key tinted coral. Use this one, not the pack's soldier (a smiling child with two keys) |
| dustBunny | arena1w0m2 (x9) | W `act1/bunny_hop.webp`<br>W `act1/bunny_land.webp`<br>W `act1/bunny_nap.webp`<br>W `act1/bunny_wake.webp`<br>W `act1/bunny_pop.webp` | as in Act I |
| mothUsher | arena1w1m1 (x7) | W `act1/moth_flap_1.webp`<br>W `act1/moth_flap_2.webp`<br>W `act1/moth_dive_1.webp`<br>W `act1/moth_dive_2.webp` | the bow is the first drawing tilted; the weight that lands on him is cut from the metronome |
| abacusBead | bead0, bead1, bead2 | R `21-platform-kit-acts-i-ii.png` | the thread spool on its side, no thread, three dull colours |
| abacusFrame | abacusTopL, abacusTopR | R `21-platform-kit-acts-i-ii.png` | long wooden shelf |
| tinSniper | sniper1 (x8) | R `19-enemy-roster-sheet.png` | the same firing drawing, lower half hidden by the ledge, lit from below; the dotted line is code |
| toyShelfBoard | horseShelf, snipePerch, coralDrumShelf | R `21-platform-kit-acts-i-ii.png` | shelf end with its bracket |
| rockingHorse | rockingHorse | P `transparent_sprites/03_living_props__act4_rocking_nursery_horse_4f_transparent.png` | mane recoloured coral. Without the pack: the R22 black chess knight on a code rocker |
| ribbon | r2, r1, r3 | W `ribbon.png` |  |
| tinDrum | drumTop | P `04_level_art/act4_03_platform_kit.png` | the drum at the lower right. Without the pack: the R20 cork tin with code rope lacing |
| webbedPopGun | popGun | G `batch6/popgun_pickup.png` | web strands over it; awake = popgun_body and its two actions |
| bugleMajor | arena2w1m4, arena4w1m4 | R `19-enemy-roster-sheet.png` | row 3, second pair: bugle down, bugle blowing, at 1.7x and darker. Slump = leans on his bugle with the key turned to us (mirrored) |
| seedPacketStack | canShelf | R `20-throwables-pickups-prop-sheet.png` | match boxes, recoloured, no text |
| wateringCanDrips | canDrips | drawn by code | pale aqua drops with an ink edge |
| wateringCan | canSpout | R `22-platform-kit-acts-iii-v.png` | the wash tub turned on its side behind the shelf edge, with the copper elbow as its spout; corked = the R20 cork in it |
| popUpBookBase | bookBed0, bookStep | R `21-platform-kit-acts-i-ii.png` | the long strip of pattern paper, as open pages |
| popUpPage | bigPage | R `22-platform-kit-acts-iii-v.png` | the sheet-music board upright, blank side, folded over by code in three steps |
| popUpPullTab | pageTurn | drawn by code | paper tab with a coral stitch and an arrow |
| popUpCastle | castle0 (x4) | drawn by code | four flat cardboard shapes with ink edges and windows lit from behind; each folds up by scaling from its hinge. It must look like card, so flat is right |
| jackFar | jackFar1, jackFar2 | P `transparent_sprites/12_bosses_part2__boss_act4_01_intro_popup_transparent.png` | second drawing, only the lid and the eyes in the dark. Without the pack: the R22 jack-in-the-box |
| matchboxStep | doorstep | W `matchbox.png` |  |
| dollhousePorch | dollPorch | R `21-platform-kit-acts-i-ii.png` | short wooden shelf |
| dollhouseFloor | dhKitchenA (x5) | R `22-platform-kit-acts-iii-v.png` | joist strip, thin |
| dollhouseDoormat | dhHall | drawn by code | flat mat with a worn middle |
| dollTable | dollTable | R `21-platform-kit-acts-i-ii.png` | short shelf on two brackets; one chair is the same, half size |
| dollTeacup | oneTeacup | W `cup.png` | doll size |
| struckCalendar | strokeCalendar | drawn by code | paper, rows of day boxes, each struck by one broom stroke; no numbers |
| countPortrait | selfPortrait | R `03-count-cobweb.png` | head and shoulders, flattened to four browns, oval frame by code |
| dollStairs | dhStair1 (x4) | R `22-platform-kit-acts-iii-v.png` | the wooden stair |
| dollBed | dollBed | R `20-throwables-pickups-prop-sheet.png` | the soap dish as the bedstead with a patched blanket by code |
| musicBox | musicBox | R `20-throwables-pickups-prop-sheet.png` | the round tin with its hinged lid, closed and open, a code crank |
| fireflyJarDoily | fireflyJar | G `batch6/firefly_pickup.png` | doily: a code lace circle that slides off |
| dollHearth | hearth | R `21-platform-kit-acts-i-ii.png` | the iron grill standing on white tile |
| dollhouseWallpaper | dhLoftWall | drawn by code | Act I rose and teal stripe, torn edge |
| dollhouseRoof | dhLoftRoof, roofRidge | R `22-platform-kit-acts-iii-v.png` | joist strip with code shingles |
| dollChimney | flue | drawn by code | a dark slot with a brick edge |
| dollTrunk | dormer | R `22-platform-kit-acts-iii-v.png` | the green trunk, small |
| hollowBook | marbleHole, marbleSpout | R `22-platform-kit-acts-iii-v.png` | the blue hat box turned to show its side as a book end, round black hole by code |
| slopedBookRow | tier0a (x8) | P `04_level_art/act4_03_platform_kit.png` | as bookSpineShelf, groove shaded in |
| bookGap | pocket0 (x4) | drawn by code | dark gap, one bookmark |
| pencilStub | rung0, rung2, rung4 | R `22-platform-kit-acts-iii-v.png` | the umbrella's shaft, cut short, painted as a pencil |
| readingLampChain | rung1, rung3 | R `22-platform-kit-acts-iii-v.png` | the plug chain |
| marble | marble | R `22-platform-kit-acts-iii-v.png` | the marble, 250 pt; the twist turns by rotation, the highlight stays still |
| tinCannon | tinCannon | R `22-platform-kit-acts-iii-v.png`<br>R `20-throwables-pickups-prop-sheet.png` | the black rook on its side as the barrel, on the toy wagon's wheels; recoils by code |
| lodgedCannonball | ball0 (x6) | drawn by code | black iron ball, one highlight, cracked plaster lines; shakes before it falls |
| castleGatePlank | fortFloorL, fortFloorR | R `20-throwables-pickups-prop-sheet.png` | letter blocks, darkened |
| topShelfBoard | jackFloor | R `21-platform-kit-acts-i-ii.png` | long wooden shelf |
| jackBox | jackBox0, jackBox1, jackBox2 | P `transparent_sprites/12_bosses_part2__boss_act4_01_intro_popup_transparent.png` | first drawing; the rattle is code. Decoys are the same box without the bells. Without the pack: the R22 box |
| jack | jack | P `transparent_sprites/12_bosses_part2__boss_act4_01_intro_popup_transparent.png`<br>P `transparent_sprites/12_bosses_part2__boss_act4_02_idle_boing_transparent.png`<br>P `transparent_sprites/12_bosses_part2__boss_act4_03_toy_block_toss_transparent.png`<br>P `transparent_sprites/12_bosses_part2__boss_act4_04_spring_lunge_transparent.png`<br>P `transparent_sprites/12_bosses_part2__boss_act4_07_hurt_flinch_transparent.png`<br>P `transparent_sprites/12_bosses_part2__boss_act4_08_knockout_defeat_transparent.png` | these six sheets ARE Jack: fold down, lunge on the spring, block toss, limp, lid on his head. Taken down for the mood: red and yellow to rust and mustard, gloves plum, pupils smaller, lit from below, web strands and the R27 coral button over the box. Skip sheets 05 and 06. Without the pack: one R22 drawing, head, spring and box cut apart |
| jackFreedSpring | jackSpring | P `14_clocks_props_fx_expanded/prp_05_jack_spring_pad.png` | recolour the red pad. Without the pack: the spring cut from R22's jack |
| sideboardEdge | gramophoneShelf | R `21-platform-kit-acts-i-ii.png` | long wooden shelf, mahogany |

Backgrounds: far P `08_pinocchio_levels_part2/p_act4_03_nursery_toyshelf.png`, cropped to wall, lamp and books, very dark, scrolling at 0.3x (without the pack: W `acts/wall_parlour.webp`); mid P `p_act4_04_parlour_bookshelf.png`. Landmark at the top from the first screen on: the R27 horn in silhouette against the lamp. Dollhouse: three flat rose and teal walls by code, one warm light, everything else black.
Brothers: Toss = W `kit/button_carry_1` (arms up), then `bobbin_leap` turned upright; Bobbin on the ring and hauling = `kit/bobbin_tug_1`, `_2`; the scarf is a code ribbon; Button climbing it = `kit/button_hang` with a code bob. Sit watch = G `batch7/button_idle_1` in the doorway, back to the light. Bobbin asleep = `bobbin_dazed` without the stars, lids by code.

---

## 3. Level 12, The Maestro (Boss)

Title card "Maestro Vox in Play It Again". 3,400 health, 35 / 35 / 30. About 2:40 clean at 22 damage a second with the set changes, about 37 attacks, never more than a quarter of them rings; the design's figure is 2:35.

### Shape
A 13 KL walk along the sideboard (light, record sleeves, the Count bowing from the pelmet), then three fixed screens side by side on the same gramophone: **the record** (x 14), **the record rack** (x 28), **the stack** (x 42). In each the pair has the left 6.9 KL and Vox fills the right third, all of him in the picture, 4.7 KL tall. At each phase line he swings his tone arm round and it carries the pair across in the 2.5 s change. The last shot of a phase never spills into the next. Toy blocks lie in every screen, a new one 12 s after use.

| Phase | On, inside, under | The ground | What is new |
|---|---|---|---|
| Overture, 100 BPM | on the record | one record, turning toward him at 90 pt/s | rings and notes |
| Scratch, 100 or 160 BPM | inside the rack, in the sunken groove | a sunk record that reverses, five records sticking out at most 231 pt apart | the tone arm |
| Encore, 132 BPM | under the horn blast | three stacked discs turning against each other at 90, 150 and 210 pt/s | the inhale, and your own shots |

### The new idea: the record sets gravity
- **Taught:** phase 2 opens with the slow song, and the 2.5 s set change before the first attack is free time to feel it. Tells and attack speeds stay in seconds whatever the song; only the gaps between rings and notes move to the nearest beat. Jumps go 486 high.
- **Tested:** after every two attacks: a bar of scratch, the label changes colour **and** pattern (wave for slow, zigzag for fast), and over 0.5 s gravity goes to 1.3x, jumps to 261. The record under you reverses at the same moment.
- **Twisted:** the same rings and notes as phase 1 now need different timing; the arm does not wait for you to adjust.
- Phase 3 returns to normal gravity, so the last phase is not the hardest.

**Signature moment:** the first slow song, when the whole room floats half a second after the needle lands.

### Attacks

| Phase | Attack | Weight | Tell s | Active s | Recover s | Threats | Dash through | Answer | Tell pose |
|---|---|---|---|---|---|---|---|---|---|
| Overture (35%) | rings | 2 | 0.75 | 3.7 | 1.3 | 3 | yes | hop the low kind, walk through the high kind | horn swells once for each ring, each gap is drawn on the bell before it leaves |
| Overture (35%) | notes | 2 | 0.75 | 2.0 | 1.0 | 4 | yes | keep walking | his hand flicks the score upward, shadows land on the beat |
| Overture (35%) | heldNote | 2 | 0.9 | 2.3 | 1.3 | 1 | **no** | duck until it has passed | he breathes in through the crank, cheeks out, and a dotted line marks the height |
| Scratch (35%) | rings | 1 | 0.75 | 2.9 | 1.3 | 2 | yes | hop the low kind, walk through the high kind | as before; slow song floats the hop, fast song snaps it |
| Scratch (35%) | toneArm (new) | 3 | 0.7 | 1.5 | 1.4 | 1 | **no** | jump the needle shoe, or be on a record | the arm lifts, needle glints, scratch sting |
| Scratch (35%) | notes | 2 | 0.75 | 1.4 | 1.0 | 3 | yes | keep walking | as before |
| Encore (30%) | inhaleBlast (new) | 3 | 0.65 | 2.15 | 1.5 | 2 | **no** | run from the pull, then duck on the bottom disc or stand on the top one | horn flares, streaks run toward it 0.5 s before the pull; the blast height is chalked |
| Encore (30%) | playback | 3 | 0.7 | 3.1 | 1.2 | 5 | yes | hop the low ones, stand still under the high ones | he chews, then plays your own shots back, recoloured hazard red with your gun's shape |
| Encore (30%) | rings | 1 | 0.7 | 2.7 | 1.3 | 2 | yes | hop the low kind, walk through the high kind | as before |

- **Rings:** each ring shows its gap on the bell before it leaves. The order of low and high rings is shuffled every time (never three alike), so you read the bell, not your memory. "Hop" rings are solid only up to 148 pt; "walk" rings are solid from 300 pt up, so jumping is the mistake.
- **Held note:** a long tube of sound at head height, 2.3 s. Duck.
- **Inhale and blast:** 1.0 s of pull at 210 pt/s, then 0.25 s of silence, then 0.9 s of blast between 144 and 500 pt. Duck on the bottom disc, or be on the top one. The top disc turns fastest and throws you off in under a second if you stand still.
- **Play it again (the rule-break):** he chews and plays back what you fired into him: four notes, five if you fed him more than 20 shots in the last inhale. Low, high, low, high, always at the height of the disc you stand on, so no step of the stack is a hiding place. The high ones pass just over your ears: stand still and they miss, hop and they do not. Guns that fire a lot teach their owner to stop during the inhale. At most five threats, never more.
- **Coral spot:** the needle. In recover it dips to 220 pt above the disc.
- **Weak:** a cork plugs the horn, he skips the next attack with a squeak (once per phase). **Resisted:** the Magnifying Glass, 0.8x, the brass throws a harmless glint.
- **Freed:** the shared 15-level ending, then a lullaby; the tin army lies down in rows; his horn tips down as a slide to the rug. The tuning fork joins the rig. Cut to Mother, then results.

Awards (not placed in the level): no bells lost; Expert; a block thrown down the horn during the 1.0 s inhale. He chokes on it, the blast comes out as a click and a puff of sawdust.

### Pictures

| Drawn as | Entities | Source | Note |
|---|---|---|---|
| sideboardTop | sideboard | R `21-platform-kit-acts-i-ii.png` | the same |
| recordSleeves | recordSleeves | R `20-throwables-pickups-prop-sheet.png` | match box fronts, square, browns |
| cog | cog1, cog2, cog3 | W `cog.png`<br>W `cog_edge.png` |  |
| nightlight | nl0 | W `nightlight_lit.png`<br>W `nightlight_off.png` |  |
| toneArmRest | armGate1, armGate2 | R `27-boss-pose-sheet.png` | tone arm cut from the third Vox drawing, standing |
| webCurtain | curtain | W `acts/cobweb_web.webp` | strands stretched floor to ceiling; torn = they fall |
| recordTurning | recordOne, recordTwo, stack0 | R `22-platform-kit-acts-iii-v.png` | the record in its tray, disc only; turning = the highlight and label slide, by code |
| cabinetTop | deckA (x6) | R `22-platform-kit-acts-iii-v.png` | the tray's carved rim, tiled |
| toyBlock | blocks1, blocks2, blocks3 | R `20-throwables-pickups-prop-sheet.png` | letter block, whole and cracked |
| recordSpindle | spindle | drawn by code | brass pin |
| recordLedge | disc0 (x5) | R `22-platform-kit-acts-iii-v.png` | the record, edge on, half out of a slot |
| recordStackMid | stack1 | R `22-platform-kit-acts-iii-v.png` | the record four deep |
| recordStackTop | stack2 | R `22-platform-kit-acts-iii-v.png` | the record three deep |
| inhaleStreaks | inhale | drawn by code | pale aqua lines |
| vox | vox | R `27-boss-pose-sheet.png` | bottom row: three drawings of Vox himself, ink line, facing left, coral button on the box: conducting, roaring, broken. About 390 px tall for 870 pt on screen, so horn, head, arms, tone arm and box are cut apart, traced to clean shapes and moved as a puppet. Gloves recoloured plum. Ring and blast = drawing 2 with the horn swelling. Inhale = horn narrowing. Held breath = drawing 1, horn puffed. Cork = the R20 cork in the horn. Freed = drawing 1 without the brow, arms down. Not W `acts/vox_1`, which has no face |
| hornBell | hornGate | R `27-boss-pose-sheet.png` | the horn from drawing 2, turned down |
| hornSlide | hornSlide0, hornSlide1, hornSlide2 | R `27-boss-pose-sheet.png` | the same horn lying on its side, stretched |
| rugAndBoards | landingRug | R `22-platform-kit-acts-iii-v.png` | joist strip darkened; the rug is a flat burgundy band with a fringe, by code |

Backgrounds: far W `acts/wall_parlour.webp`. The pelmet: P `p_act4_07_hanging_drapes.png` with the Count (W `acts/cobweb_1.webp`) small in the shadow at the top; without the pack, the curtain from R `04-boss-lineup.png`. The army asleep: the soldier cut from R19, tipped over, in rows. Mother: P `transparent_sprites/12_bosses_part2__npc_05_sleeping_mother_cat_transparent.png` with the grey stripe by code, as in Act III.
**The weakest pictures, in order:** Vox has three drawings for nine attacks, so his puppet must be rigged with care; Jack's sheets are cheerful and need the darker grade; the rocking horse and the watering can are stand-ins.

**Nice to have later, not needed to ship (6):** Vox breathing in (1), Vox asleep (1), soldier sitting and saluting (1), Jack glaring (1), Bobbin asleep (1), the Count's portrait as his own brushwork (1).

---

## 4. Difficulty

| | Story | Regular | Expert (from the design) |
|---|---|---|---|
| Boss health | 713 / 750 / 2,550 | 950 / 1,000 / 3,400 | 1,188 / 1,250 / 4,250 |
| Clear time at 22 a second | 37 s / 39 s / 2:03 | 48 s / 50 s / 2:41 | - |
| Boss restart | Vox at the start of the phase | start of the fight | start of the fight |
| Tells | 1.25x (**default**) | as in the tables | 0.4 s |
| Dodge window | 0.16 s | 0.10 s | 0.08 s |
| Resisted gun | 0.9x | 0.8x | 0.8x |
| Breakaway | every 25 s | every 35 s | every 50 s |
| L10 soldiers' volley | every third bar (**default**) | every second bar | every bar (**default**) |
| L10 Tempo's top speed | 144 (**default**) | 156 | 156 |
| L11 Marble | every 11 s (**default**) | every 8 s | every 8 s |
| L11 cannonball holds | 8 s (**default**) | 6 s | 6 s |
| L12 fast song | 1.15x gravity (**default**) | 1.3x | 1.3x |
| L12 played-back notes | 3 (**default**) | 4 or 5 | 5 |

Ribbons, story scenes and the ending are the same in both; ribbons need Regular, as the design says. Hardest spots to watch in playtests: the grey keys (x 201 to 219), the third Marble tier, the toss off the last cannonball, and the first fast song.

## 5. Story beats and text

Wordless except for names, cards and captions. Events are `story` rows in each JSON. New keys (English only, add to `localization/strings-en.json` under the translation rules):

| Key | English | Where |
|---|---|---|
| `char.tempo` | Tempo | mid-boss name |
| `char.jack` | Jack Sprang | mid-boss name |
| `boss.tempo` | Tempo in Right on Time | title card (**default**) |
| `boss.jack` | Jack Sprang in Don't Turn the Crank | title card (**default**) |
| `boss.vox` | Maestro Vox in Play It Again | title card (design) |
| `phase.vox.1` / `.2` / `.3` | Overture / Scratch / Encore | first-reach lettering |
| `freed.tempo` | His own time, at last. | Freed! card |
| `freed.jack` | The lid stays open. | Freed! card |
| `freed.vox` | The band goes home. | Freed! card |
| `gun.glass` | Magnifying Glass | Pocket |
| `gun.cork` | Cork Popper | Pocket |
| `gun.firefly` | Firefly Jar | Pocket |
| `charm.tuningfork` | Vox's Tuning Fork | rig trophy |
| `award.hornblock` | Blocked Horn | Level 12 ribbon |
| `caption.sfx.soldiers` | [drum roll] | volley tell |
| `caption.sfx.key_note` | [piano note] | first key only |
| `caption.sfx.hammer` | [felt thump] | hammers |
| `caption.sfx.tick` | [loud ticking] | Tempo's tells |
| `caption.sfx.crank` | [crank winding] | Jack's tells |
| `caption.sfx.jingle` | [bells jingle] | the real box |
| `caption.sfx.marble` | [glass rolling] | Marble tell |
| `caption.sfx.scratch` | [record scratches] | gravity change |
| `caption.sfx.inhale` | [deep breath in] | Vox's pull |
| `caption.sfx.lullaby` | [soft lullaby] | Freed |

| Level | Beat | What you see |
|---|---|---|
| 10 | `story.usherWeight` | the Usher refrain, this act's object is a metronome weight |
| 10 | `story.countKeys` | the Count hears the keys, bows, climbs away |
| 10 | `story.twins` | Snip and Snap return once, in colour, still arguing |
| 10 | `story.roleFlip` | the joke of Acts I and II reversed: Bobbin jumps first, is flattened, Button laughs |
| 11 | `story.march` | the Count reviews his tin army |
| 11 | `story.firstToss` | Bobbin points up, Button spits on his paws |
| 11 | `story.dollhouse`, `story.sitWatch`, `story.fireflies` | the villain's home; the older brother keeps watch; the jar |
| 11 | `story.springUp` | Jack sends them on |
| 12 | `story.pelmet`, `story.lullaby` | the Count's last bow in the parlour; the army sleeps |
| 12 | `story.motherIV` | 4 s: the grey stripe has reached her back, one ear turns to the music |

Idle poses for the act: Button sits facing outwards; Bobbin polishes his rig.

## 6. Music and sound, from the files we have

Both tracks measure about 120 BPM (autocorrelation, +-1).

| Level | Music | Fit |
|---|---|---|
| 10 | `M5-act-iv-parlour-stride.m4a` | exact at 120. Tempo phase 2 needs 1.10x, 1.20x, 1.30x time-stretch |
| 11 | `M5-act-iv-parlour-stride.m4a` at 0.967x | plays 116, but it is the same ragtime as Level 10. **Gap:** a brass march would set the level apart. In the dollhouse it cuts on the bar line, two bars of nothing, then `M13-pause-menu-lullaby-loop.m4a` quietly as the music box |
| 12 | `M12-boss-maestro-vox.m4a` | 0.83x for 100, 1.10x for 132, 1.33x for 160, pitch kept in phases 1 and 3, pitch **bent** in phase 2 on purpose: it is a record. 1.33x must be listened to; if it is thin, a second take at 160 is needed |
| all | `J3-boss-title-card-sting`, `J2-retry-jingle`, `J1-level-clear-jingle`, `ambience-parlour-loop.caf` | as elsewhere |

| Cue | File | Use |
|---|---|---|
| Piano keys, strings | `combo-ladder.caf` | slice one note, repitch in the engine; one octave lower for strings. **Gap:** a real piano note would be better |
| Soldiers' volley | `tin-soldier-volley.caf` | tell and shot |
| Hammers | `pounce-land.caf`, 7 semitones down | strike |
| Tempo | `old-tock-chime.caf` short and up; `boss-telegraph.caf` | tick and tell |
| Roll cut, falls | `scissor-crunch.caf`, `tumble-fall.caf` | set piece |
| Gun wakes | `gun-wake.mp3` (browser only, needs a .caf) | music stand, pop-gun |
| Toss | `throw.caf`, then `bobbin-bark.caf` | up, and caught |
| Hatch, gates | `unlock-door.caf` | ring, lids |
| Page turn, castle | `steps-fabric-loop.caf` one hit, `toaster-lever.caf` | **Gap:** a paper fold |
| Drip curtain | `drip-plink.caf` | on the beat |
| Jack's lid | `toaster-lever.caf`, `gear-beetle-wind-up.caf` | pop and crank |
| Marble | `cup-ring.mp3`, 12 down, looped (browser only) | **Gap:** a glass roll |
| Vox scratch | `boss-web-tear.caf` reversed | **Gap:** a needle scratch, this is the level's main cue |
| Vox inhale, blast | `steam-blast.caf` reversed, then forward | pull and blast |
| Freed, colour | `boss-web-tear.caf`, `colour-returns.caf` | all three |
| Dollhouse | `bobbin-happy-chirp.caf`, `purr-meter-full.caf` very low | falling asleep |

No sound was generated. The gaps need: brass march, piano note, paper fold, glass roll, needle scratch.

## 7. What the engine needs for this act

1. `sinkKey` with `n.keyPt`: one box is a bank of keys, each 260 pt wide sinks and sounds alone. With `n.dipPt`, every second key goes down by that much for one beat in two, on the beat clock (0.1 s move).
2. `tightrope` with `both: true` (Button may lead here) and `pluck: true`: a shot at the string throws off enemies on it.
3. `mover` with `riseS`, `holdS` (hammers) and `set` (the roll moves as one piece, rider keeps its place).
4. Blocks: stack up to three, can be set down anywhere. `blockOne` in the file only stands in for a placed block so the checker can see the step.
5. `door` with `opensBy: toss`, three of them; the Toss itself, also from a moving bead and a `crumble`. `arena.keepCleared`: a cleared arena stays cleared after a death.
6. `roller` along a `path` with `fallPtS` for the drops, rideable, flattens soldiers. `crumble` with `firstAtS`.
7. `dropper.plugBy`: a cork stops it for good.
8. Boss `hits`: each attack lists its moving boxes in KL from the start of its active time (`t0 t1 x0 x1 y0 y1 vx vy`; x is level x, y is above `arena.floorY`; `aim: pair` is relative to where the pair stood when the shadow appeared; `grow` leaves the tail behind; `mirror` may flip it; `boxes: any` may move it to another of Jack's boxes; `to: wall` always ends at the arena edge; `floorOf: pair` counts height from the surface the pair stands on at release). Simulation, hazard outlines and the picture all read the same list.
9. Boss `perPhase` cameras, `stands`, `onPhaseEnd` gates, `songs` with a 0.5 s ease of gravity, `tempo` scaling (Tempo only), `shuffle` for the rings.

## 8. Proof, and what is not proved

- `check_level.py`: 0 errors in all three (2, 2 and 3 warnings: `V01` route proof, and `R01` in Level 12 because boss ribbons are awarded). No P04: the way to every exit stays inside the main-path limits.
- `a4work/variants.py`: Levels 10 and 11 with every gun taken away still reach the exit, lights and ribbons. With no block set down, Level 10 stops at the brass lock, as intended. Level 12's rack also holds at 0.7x gravity.
- `a4work/plain.py`: the main way through Levels 10 and 11 can also be done with no dash, Rise or Flutter at all (a few jumps are then tighter than the main-path limits), apart from the lessons that are about something else (the two stacked blocks, the page dash, the three ring hatches).
- `a4work/sim_places.py` (new): a 60 Hz search with run, jump and duck only, over several start phases of the beat. Grey keys, strings with hammers (also from the soundboard after a fall), the roll, the beads, the Marble and the cannonballs can all be crossed from every starting point. Vox's rings, held note, tone arm, blast and played-back notes are searched on the real records, discs and stack with their belts, in both songs and in every order of rings. No enemies are in it.
- `a4work/sim_patterns.py`: every boss attack on a flat floor, with every hit 40 ms longer at both ends and 10 pt fatter; Tempo at all four speeds. All can be dodged. Every phase has one attack the dash cannot beat at any tempo: run and dash alone fail from every spot, or for Jack's first lunge from about 40% of the floor.
- `a4work/boss_main.swift`: the real shared boss clock on this data, 200 seeds each, both difficulties: no phase skipped, never the same attack three times running; the clear times in section 4.
- **Not proved:** a played route. Enemy fire on top of a moving floor, the Toss itself, two hazards at once and the feel of every tell need recorded no-assist routes once those moves exist in Core. `V01` says the same.

## 9. Choices I made where the design is silent or disagrees

1. Level 10 is 545 KL and about 5:30 with the fight; the design says about 5 minutes.
2. The set piece comes at about 4:00, not 3:30, because lock-room C sits before it.
3. The gun in Level 11 arrives at landing 2, as the script says, which is about 0:56 and not 0:45.
4. Level 11 has no light at landing 4: with honest wait times the lights would stand too close together. The Marble, arena 4 and the cannon climb are about 72 s from light to light; arena 4 stays cleared after a death, so the second try is about 46 s.
5. Tempo stands in the middle of his arena and has no face; the design gives neither.
6. Jack's lids are harmless springs.
7. Vox has a short walk in and one light outside the fight. His three phases are three screens in a row, so each can be checked.
8. A low ring is open from 148 to 720 pt, a high ring from the floor to 300: a closed 300 pt hole in the middle failed the dodge search. The design says "gaps to jump through".
9. The floor of Vox's rack is a sunk record 204 pt down, not a pit: a fall in a boss fight would mean a full restart.
10. The header bpm of Level 12 is 100; the changes are in `boss.tempo` and `boss.songs`. Gravity changes with the song, attack speed does not.
11. Toss input: Up + Swap; safe until Button is up; 0.6 s before the next. Every Story number marked default.
12. The first Toss ledge can also be reached by Rise; the three ring hatches and the flue need the Toss.
13. A fall from the piano strings lands on the soundboard. In Core today a pit sends you back to the last light, and there are six strings and three hammers in a row.
14. The heavy is a bugler and the champion a small metronome, because we have those drawings; the drum major and the drill sergeant did not exist.
15. Tempo's and Jack's card titles, and every Freed! line, are mine.
16. Pack pictures carry open rights questions; every P row names its repo stand-in.
