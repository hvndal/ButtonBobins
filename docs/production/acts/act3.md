# Act III, the Waterworks: Levels 7, 8 and 9

Data: `level07.json`, `level08.json`, `level09.json` in this folder, made by `a3work/gen7.py`, `gen8.py`, `gen9.py` (edit the generator, not the JSON). Gameplay follows design-v3; design.md is used for story and look only. Shared rules, units and damage are in `shared.md`. Lengths are in KL (185 pt), times in seconds of play without deaths, estimated by the checker.

**Tone** (`TONE-AND-ART-LIMITS.md`): a 1930s midnight cartoon. Moonlight through a bathroom window, water that is too deep, things that watch first. The cast is dry and never cute; nobody cheers. **No new drawings:** everything below is built from pictures that exist (see Pictures).

**How the three differ**

| | Level 7 | Level 8 | Level 9 |
|---|---|---|---|
| Shape | 435 KL walk, half of it on, in or above water, ends with a climb over a whirlpool | 79 KL shaft, mostly black | one screen, the inside of a drum |
| Question it asks | "Where can I stand on water?" | "Where is my light?" | "Where will the floor be next?" |
| Brother in front | Button pushes, Bobbin skims | Bobbin leads, Button's ears flat | either, swap to hop |
| Pace | 104 BPM, easy, with something under the water | 88 BPM, slow, then a chase | 128 BPM, hot |
| Colour | moonlit aqua, brass, one hard yellow duck | black, amber ring, mother-of-pearl | iron, copper steam, coral sheet |
| One rule | Bath water never hurts: it slows, and bubbles lift you out. Only the whirlpool costs a life | Dark never hides an edge: ink lines stay at 35% | The stands repeat after every turn, so a learned spot stays true |

**Damage.** Every hit costs 1 bell unless the row says otherwise. Three bells in every mode; the assist adds a fourth.

**Difficulty across the act**

| | Story | Regular | Expert |
|---|---|---|---|
| Boss health | 75%: 638, 675, 2,325 | 850, 900, 3,100 | 125%: 1,063, 1,125, 3,875 |
| Boss tells | as Regular | as written, never under 0.65 | 0.4 flat |
| Restart in a boss | start of the phase (L9), last light (L7, L8) | start of the fight (L9), last light (L7, L8) | as Regular |
| Resisted gun | 0.9x | 0.8x | 0.8x |
| Bells | 3 | 3 | 3 |
| Drips | every 12 beats | every 8 beats | every 8 beats |
| L7 heavy / falling links hold | 200 hp / 2.2 s | 300 hp / 1.4 s | 300 hp / 1.0 s |
| L8 Hush | 49 pt/s (V: 70% of Regular) | 70 pt/s, never more than 2.6 KL behind | as Regular |
| L9 turn / pull | every 8 s / 150 pt/s | every 6 s / 210 pt/s | every 6 s / 210 pt/s |

---

## Level 7 · Rubber Duck Regatta (Stage)

Checker: 0 errors. Estimated 4:19 to the Captain, about 5:03 with the fight (V: about 4.5 minutes; its range for Stages is 4 to 5). 104 BPM, 1 beat = 0.577 s.

### Beat sheet

| Time | x | Beat | What happens |
|---|---|---|---|
| 0:00 | 0 | story, light 0 | A Moth Usher bows on the tub edge, hat to his chest. Behind him the duck turns its head. One splash; the hat floats past. Control is never taken |
| 0:05 | 18 to 25 | introduce | A bath sponge before the soap rack (2.3 KL high). Throw it: it lands as a spring. Flutter or Rise also gets up |
| 0:08 | 26 to 69 | introduce | **Admiral Quack, three rides of about 5 s, each asking one thing more.** He goes only while you push him from his back (260 pt/s). Leg 1: ride. Leg 2: ride past a tap drip. Leg 3: a brass rail crosses at chest height; hop it or duck it while he slides under. The rail stops him too, so nobody is knocked off |
| 0:44 | 74 | develop | **Soap Bar** from the webbed dish |
| 0:47 | 88 to 106 | develop | Glazed lane, three Silverfish: one slick spins the whole line |
| | 109 to 117 | develop | Trough with two Clothespin Crocs, half a loop apart. They hurt only on the snap. Walk past open or shut jaws, or jam one with soap as a step to the towel shelf |
| 0:48 | 127 | light 1 | Ribbon 1 in the capped pipe overhead |
| | 140 to 164 | develop | **Lock-room A**, sponge mound in the middle |
| | 168 to 198 | develop | **The Skin.** Seven water domes: three close together to find the rhythm, a rest dish, one alone; the tug; two domes, lather that dissolves in 1.2 s, the last dome. Bobbin leading may skim 1 s over the water for the low cogs. A soap bar floats as a raft for 3 s |
| 1:35 | 207 | light 2 | Ribbon 2 on the towel rail |
| | 217 to 241 | develop | **Lock-room B**, two low planks and a high one. At wave 2, about 2:00, the Captain rows across the back, black against the window, and does not look round. Wave 3 brings his First Mate, whose wrench swings at the height and timing of the Captain's club |
| 2:10 | 251 | twist | **The Tap Opens.** The water climbs past you and the camera goes under: muffled band, throws at 0.6x. One crossing, 28 KL: a wreck, a jet at head height to duck or wait for, then a bubble lift out of the dark to the new water line |
| 2:29 | 281 | light 3 | |
| 2:31 | 286 to 298 | twist | **Quack again**, one leg, three drips that now push him 40 down and 60 pt aside. His back stays level |
| | 306 to 330 | twist | **Lock-room C**, the sum: fish, croc, usher, one heavy. A drip falls on the mound, so the easy perch of room A does not work twice |
| 3:15 | 338 | light 4 | |
| 3:17 | 339 to 379 | finale | **The plug is pulled** (below) |
| 3:55 | 379 to 410 | lull | The overflow ledge, moonlight, light 5 at 4:01. Then down two tiles to the emptied deep end |
| 4:19 | 412 | fight | Captain Loofah |

**New idea: standing on water.** Taught on Quack's back with nothing else on screen. Tested on the domes. A dome throws on touch, so the next one must lie within one bounce of wherever you land: they stand 389 pt apart against a 425 pt bounce (`a3work/timing.py`). Twisted when the water itself moves and the same ride is harder. Closed on the chain, where the water has become the danger.

**Signature moment: the plug chain.** The chain snaps taut, the whirlpool opens, links as big as the pair rise out of it. Two links, a hanging chain to climb, a link, a link that drops after 1.4 s, a second chain up to the swinging rubber plug, another falling link, the last link, the overflow ledge at 16 KL. A draught of 120 pt/s pulls toward the middle, drawn as streaks; every gap against it is 1.4 KL or less. One new danger at a time: the drip falls on the plug, the widest still stand, never in a gap or on a falling link. Scale: the whole tub drains under you.

**Ribbons.** 1: soap opens the cap (x 133). 2: the towel rail (x 213), needs Brother Toss, after Level 11. 3: climb the second chain above the plug (x 368, y 20.6).

### Enemies (57, about 55 in the design)

| Enemy | HP | Tell | Active | Recover | Bells | Notes |
|---|---|---|---|---|---|---|
| Silverfish | 12 | 0.65 | 1.4 | 1.0 | 1 | glint, 420 pt skitter; soap 2x, spins out on a slick |
| Clothespin Croc | 40 | 1.15 | 0.58 | 0.58 | 1 | 4-beat loop: open, open, snap, shut. Only the snap hurts; soap jams open jaws 6 s as a 240 pt step |
| Dust Bunny | 12 | 0.8 | 0.5 | 1.2 | 1 | one drifts in a bubble under water |
| Moth | 8 | 0.8 | 0.9 | 1.0 | 1 | one swoop |
| Moth Usher | 8 | 0.8 | 0.35 | 1.6 | 1 | torch pose, then dives where you stood |
| First Mate (champion) | 180 | 0.9 | 0.45 | 1.5 | 1 | a rust crab: one wrench swing, 200 pt high |
| Big bunny (heavy) | 300 | 0.9 | 0.6 | 1.4 | 1 | slam, ring 110 pt high |
| Tap drip | - | 0.8 | 0.5 | 3.3 | 1 | plink and shadow; over Quack it also dips and shoves him |
| Inlet jet | - | 0.8 | 0.7 | 3.1 | 1 | duck or wait |
| Whirlpool | - | - | - | - | back to light 4 | |

### Mid-boss: Captain Loofah, 850. Weak: Soap Bar. Resists: Toothpick Crossbow

He is the tub's old water heater: copper, eight pipe arms, a captain's cap, and the loofah he is named for lashed to one arm as a club.

Arena: x 417.83 to 428.2 (one screen, no zoom), ankle-deep water, two floating sponges at a plain jump's height. He wakes when you pass x 419. Clock test: 44 s with the intro at 22 damage a second, coral spot open 34% of the time. Coral spot: the tap in the middle of his face, tinted coral.

| Phase | Attack (weight) | Tell | Active | Recover | Bells | Read and answer |
|---|---|---|---|---|---|---|
| 1 Raft | Cannonballs (3) | 0.8 | 1.2 | 1.2 | 1 | His sides swell like cheeks; three shadows. Step between them, or pounce the coral bubble |
| | Loofah club (2) | 0.85 | 0.45 | 1.4 | 1 | Both arms up. Sweeps the floor 200 pt high: jump. The dash cannot pass |
| | Bilge (1) | 0.8 | 1.9 | 1.1 | 1 | He leans. Two low waves 560 pt apart: jump, land, jump; or a sponge |
| Turn | The raft goes down under him. He does not. The cap is last | | 2.5 s | | 0 | |
| 2 Under | Surface (3) | 0.9 | 0.6 | 1.3 | 1 | Ripple follows you 0.2 s, then stays. Run 182 pt or jump to a sponge. The dash cannot pass |
| | Cannonballs (2) | 0.8 | 1.2 | 1.1 | 1 | As before, from where he floats |
| | Spin club (1) | 0.9 | 1.7 | 1.5 | 1 | Two passes 1.0 s apart: jump each. The dash cannot pass |

Soap staggers him once (the next attack is cancelled, 2 s open: his face is all lather). Crossbow: he catches the toothpick and picks his teeth with it. **Freed:** he takes off the cap, looks into it, puts it back on, and opens the drain. Exit: down the drain.

**The brothers.** Button keeps his claws in the duck. Bobbin skims, looks down, and runs faster. On the overflow ledge neither looks over the edge.

---

## Level 8 · Down the Drain (Climb)

Checker: 0 errors. Estimated 4:25 to the Queen, about 5:13 with the fight (design: about 5 minutes). Shaft 10.3 KL wide, 79 KL tall. 88 BPM, 1 beat = 0.682 s. Bobbin leads at the start.

### The light

- The match is endless here. It lights a ring of 300 pt; firing throws a 380 pt flame. A drip puts it out; a wick or the match-safe lights it again. Ducking shields it. A drip costs the flame, never a bell.
- Dark changes what is drawn and who wakes, never what is solid. Ink outlines of stands, wicks and hazards stay at 35%.
- Every web on the main path has a wick within one step below it, so a wet match never blocks the way. There are 15 wicks, drawn as oil lamps.
- Silverfish turn tail in light and burn at 2x.

### Beat sheet

| Time | y | Beat | What happens |
|---|---|---|---|
| 0:00 | 0 | story, introduce | They drop from the overflow. Black screen, two pairs of eyes. A third pair opens higher up, with too many legs, and goes up to the right. So do you. The dead leg of the U-bend (ribbon 1) lies behind, to the left |
| 0:15 | 7.9 | light 0 | Every light in this level stands just under a landing. A landing once cleared stays cleared, so a fall never costs the same fight twice |
| | 9 | gun | **Landing 1, Lucifer Match.** The web bursts, the match lands in his paws, the grey draws back to the edge of the light. Bare floor, two waves: fish fear the light |
| | 13.3 | introduce | First web across the shaft: burn it |
| | 13.8 to 22.5 | develop | **Steam vents** every 4 beats throw you 476. Freed Crackle works the boiler behind the grate. A felt-wrapped pipe to scramble. Sniper 1. The Queen's tail slides past |
| 1:14 | 22.5 | light 1 | **Landing 2**, three waves, and a vent in the middle of the floor: over the fish, up to the ushers |
| | 24 to 34.9 | twist | **Water Hammer.** Every 8 beats a clank below, 0.9 s later a bulge runs up the pipes at 600 pt/s and each plate drops 40 as it passes. Steps are 1.35 KL, so a dropped plate never puts the next out of reach. Sniper 2, a drip over the rest plate |
| 2:10 | 34.9 | light 2 | **Landing 3**, two waves. The first organ pipes rise and fall over this floor while you fight: perches that do not stay |
| | 37.5 to 48.4 | twist | **The pipe organ.** Two rows of three pipes rise 2.6 and 3.0 KL and fall over 8 beats, each on its note. The tail passes again |
| 3:07 | 48.4 | light 3 | **Landing 4**, three waves, one lint heavy, back in the dark, two drips, a lantern at each end: the arena where the light itself is under attack |
| | 50 to 68 | finale | **The Hush rises** (below) |
| 4:11 | 68.3 | lull, light 4 | One lamp. The grey hisses back down. 10 s of quiet |
| 4:25 | 71.4 | fight | The Silverfish Queen |

**New idea: carry the light.** Taught on a wide floor with fish that run from it. Tested where drips can take it. Twisted when the stands move while you look for a wick. Closed when the thing in the dark is the Hush itself.

**Signature moment: the Hush climbs the whole plumbing stack.** The band thins to bass and a drone. Grey floods the organ you just played. It starts 1 s after the last enemy, just under the landing, and climbs 70 pt/s. While its top is below the picture it keeps to 2.6 KL under your highest stand, so it is always just out of sight and every pause brings it in; once you can see it, it only ever climbs 70. Kick up between two pipes (2.7 KL apart), ride a puff through a web you must burn, scramble the felt, step past two drips, light the lamp. Contact: 1 bell and a 200 pt push up. Arithmetic (`a3work/hush.py`): at V's 130 pt/s with a 2.7 s wait for a vent every 5 s it is in the picture about half the time and never nearer than 1.5 KL; at 90 pt/s with the same waits it catches you.

**Ribbons.** 1: left leg of the U-bend (y 7.4). A steady drip drowns the match under a web; cork it, after Level 11. 2: above the boiler (x 1.1, y 20.4): stand on vent `vent1`, ride the puff up under the hood and Flutter at the top. The hood opens only from below. 3: the coral valve wheel (x 9.4, y 62.4): Breakaway.

### Enemies (47, about 45 in the design)

| Enemy | HP | Tell | Active | Recover | Bells | Notes |
|---|---|---|---|---|---|---|
| Silverfish | 12 | 0.65 | 1.4 | 1.0 | 1 | as Level 7; in light it flees at 380 pt/s |
| Dust Bunny / Moth | 12 / 8 | 0.8 | 0.5 / 0.9 | 1.2 / 1.0 | 1 | |
| Web-wrapped Usher | 8 | 0.8 | 0.35 | 1.6 | 1 | one lick of flame and he falls |
| Lantern Usher (sniper) | 16 | 0.9 | 0.3 | 2.4 | 1 | the beam draws the line, then one web dart along it |
| Lint ball (heavy) | 180 | 0.9 | 0.6 | 1.4 | 1 | slam ring 110 pt high |
| Drip | - | 0.7 | 0.45 | 4.3 | 0 | douses the match |
| Steam vent | - | 0.68 | 0.35 | 1.7 | 0 | lifts only |
| Water Hammer | - | 0.9 | 0.3 a plate | 4.2 | 0 | drops plates |

Everything enters from the sides or above with a 0.8 s shadow, never from below.

### Mid-boss: the Silverfish Queen, 900. Weak: Lucifer Match. Resists: Soap Bar

Arena: y 71.4 to 76.9, whole shaft. **Two wall lanterns are the fight.** Each lights 520 pt, half-way up the wall, out of reach of her lunge; your match covers the middle. With both lit there is nowhere to hide. She is hurt only in light; in the dark shots ring off her with a spark and a dull chink. Clock test with intro: 46 s if she is always lit, 56 s (51 s of fighting) if she is lit 80% of the time (V: 34 to 52 s clean). Coral spot: her belly.

| Phase | Attack (weight) | Tell | Active | Recover | Bells | Read and answer |
|---|---|---|---|---|---|---|
| 1 Dark | Lunge (3) | 0.8 | 0.55 | 1.4 | 1 | Eye glint and feelers at one side; crosses the floor 170 pt high: jump. The dash cannot pass |
| | Scales (2) | 0.8 | 1.2 | 1.1 | 1 | She shivers; four scales bounce twice, 260 pt apart |
| | Tail knock (1) | 0.7 | 1.0 | 1.2 | 0 | Her tail taps the pipe; three drips and the nearer lantern goes out. Duck over the match, then relight it |
| Turn | She coils round the shaft; the camera turns with her | | 2.5 s | | 0 | |
| 2 Coil | Lunge (2) | 0.8 | 0.55 | 1.3 | 1 | From left or right, floor or shelf: the glint shows the lane. The dash cannot pass |
| | Scales (2) | 0.8 | 1.2 | 1.1 | 1 | Three bounces, shelves too |
| | Squeeze (1) | 0.9 | 0.8 | 1.5 | 1 | Two coils of her close round the spot where you stood, 260 pt apart. Stand still. If you ran, jump the low one. The dash cannot pass |

In phase 2 the view swings one bay every 12 s (1.0 s creak, 1.2 s move). In play the three shelves slide sideways under it; gravity and the floor do not change. Reduce Motion: a cut. **Freed:** the grey slides off her like a wet coat, mother-of-pearl underneath. She does not look at them. One after another the lamps on the way out come on.

**The brothers.** Bobbin holds the match at arm's length, then notices he is the one in front. Button walks in his tail-light and says nothing about it. At the lamp they stop, and both look down the shaft.

---

## Level 9 · Spin Cycle (Boss)

Checker: 0 errors on the shipped file and on the arena as it stands in each phase (`a3work/l9_p1.json` to `l9_p3.json`). Clock test: 2:28 including intro and two set changes at 22 damage a second, which leaves about 2:20 of fighting (design 2:21). 128 BPM, 1 beat = 0.469 s. Pocket pick at the title card.

### Beat sheet

| Time | Where | What happens |
|---|---|---|
| 0:00 | x 0 to 9 | The pipes empty into the laundry. Sheets, moonlight, a broom nobody is holding. One ball of lint, asleep or pretending |
| 0:05 | x 10 to 16 | **The teaching tub.** An open washtub on its side with four paddles turns a quarter every 3 s. Stand on the low paddle and it carries you to the table, which no jump reaches. Nothing here hurts |
| 0:14 | x 18 to 27 | The table: light 0, a breath. You drop into the drum |
| 0:16 | the drum | "The Mangle in Wrung Out." He wrings a towel until it stops dripping. On a retry one beat |
| 0:20 | | Wash, about 0:50 |
| 1:13 | | Rinse, about 0:50 |
| 2:05 | | Wring, about 0:43 |
| 2:48 | | Freed |

**New idea: a floor that turns.** Taught at the tub. Tested in Wash. In Rinse the floor is gone. In Wring the floor pulls.

The lower paddles hang 183 pt over the floor: duck under them, or hop over. They are safe from everything in Wash, and no paddle stays put for more than 6 s, so nobody camps.

**The drum.** Centre x 34, radius 4.4. Eight paddles stay level like the seats of a big wheel and step 45 degrees every 6 s: 0.65 s of clunk and glowing rivets, then 0.6 s of movement. Because 8 paddles at 45 degrees fall on each other's places, the stands after every step are the same:

| Stand | Top (y, KL) | Reach from the floor |
|---|---|---|
| bottom paddle | 0, flush with the floor | walk |
| lower left and right | 1.29 (239 pt) | plain jump |
| left and right | 4.4 (815 pt) | ride one step up from the lower one on the rising side |

While it moves the floor carries you 210 pt/s (126 pt in all). A paddle that is about to go over the top folds at the next warning and drops you gently. He looks in through the back of the drum: big, never solid, always shootable.

### Boss: the Mangle, 3,100. Weak: Soap Bar. Resists: Lucifer Match. Carryable: bath sponge, a new one 12 s after use

| Phase | Attack (weight) | Tell | Active | Recover | Bells | Read and answer |
|---|---|---|---|---|---|---|
| 1 Wash, 1,085 | Hose eels (3) | 0.75 | 1.6 | 1.2 | 1 | Two bulges in the suds, 90 pt high, 360 pt apart: hop, hop, or pounce their coral mouths. At a wall each rears once, 250 pt, jaws open |
| | Glove slap (2) | 0.8 | 0.45 | 1.4 | 1 | His glove rises on one side and sweeps that half 190 pt high: jump or be on a paddle. The dash cannot pass |
| | Suds spit (2) | 0.7 | 1.1 | 1.1 | 1 | Three shadows 220 pt apart: stand between |
| 2 Rinse, 1,085 | Hose sweep (3) | 0.85 | 1.5 | 1.3 | 1 | Nozzle swings; a slug of water 420 pt long, 150 thick, crosses above the pegs: one jump. The dash cannot pass |
| | Hose eels (2) | 0.75 | 1.6 | 1.1 | 1 | Now they leap between the pegs: step off the ripple |
| | Hose fork (1) | 0.9 | 2.8 | 1.4 | 1 | One jet from each side, the second 1.8 s later, so on every peg they pass at least 1.0 s apart: jump each. The dash cannot pass |
| 3 Wring, 930 | Pull (2) | 0.8 | 3.0 | 1.5 | 1 from the rollers | Streaks start 0.5 s ahead. The floor pulls to the middle at up to 210 pt/s: run outward (310 net) or jump to a towel, where there is no pull. Then the coral crank is open. The dash cannot pass |
| | Shirts (3) | 0.7 | 2.1 | 1.2 | 1 | Two shirts pressed flat as blades, 1.0 s apart: low (0 to 110 pt) jump, high (150 to 300 pt) duck |
| | Reverse (1, only after a Pull) | 1.0 | 2.6 | 1.5 | 1 from the hot wall | The crank spins back, wall rivets glow. Now everything is blown outward, the towels too, so the last answer is wrong. Run inward and lean on the rollers; they no longer bite. The dash cannot pass |

- **Threats at once:** at most 4, the drum's turn counted as one. The turn waits while an attack is in its active part.
- **Rinse:** the drum rests and fills to 2.2 KL. Three clothes pegs float 1.15 KL apart and sink 40 when stood on. Water is harmless and bubbles lift you out in under 2.5 s.
- **Wring:** water gone, paddles gone. Two towels pulled tight at 1.29 KL (you can walk under them, so the floor is open to both walls) and two higher ones. The roller tops stand 0.6 KL out of the floor, 0.8 wide: a plain jump clears them, and they bite only during a pull.
- **Soap:** once a phase the suds overflow, he chokes and skips the next attack (2 s open). **Match:** only steam, 0.8x.
- **Sponge:** a 476 bounce, straight up to the coral spot, or safely over a jet.
- **Freed!** One twist wrings the grey out of a sheet; it unrolls in colour, a rope ladder up the chute behind the hatch, and the end of it settles over his face. He leaves it there. The peg charm joins the rig. Half-way up Old Tock strikes and misses one; they look up. Cut, 4 s: the grey stripe climbs Mother's back.

**Ribbons (awarded, not placed).** No bells lost. Expert. Make an eel bite the crank: in Wash the handle dips to y 0.7 at the right wall for 1.0 s at each drum step. Stand there, let an eel rear at you, jump. If the handle is in its jaws it bites, hangs there, and the Mangle is staggered. The checker warns R01 for boss levels; that is expected.

---

## Words (English only, nobody speaks)

Mrs. Brewster speaks in steam pictures (a duck; a match; a crank) and needs no text. Existing keys used: `level.7`, `level.8`, `level.9`, `card.freed`, `gun.flick`, `caption.hush`, `caption.boss_warning`, `caption.clock`, `caption.steam`, `caption.sfx.splash`, `caption.sfx.bubble`, `caption.sfx.tap`, `caption.sfx.drip` (its text says tea; water needs its own).

| New key | English | Context |
|---|---|---|
| `char.loofah` | Captain Loofah | Mid-boss name on the title card. An old copper water heater with a captain's cap; the loofah is his club, and his name |
| `char.silverfish_queen` | The Silverfish Queen | Mid-boss name. Silverfish is the insect, not a fish |
| `char.mangle` | The Mangle | Boss name. A hand-cranked wringer washing machine |
| `card.mangle` | The Mangle in Wrung Out | Title card, as `card.crackle`. Wrung out: squeezed dry, and worn out |
| `gun.soap` | Soap Bar | Gun name |
| `gun.match` | Lucifer Match | Gun name. Lucifer is the old word for a kitchen match, nothing religious |
| `charm.peg` | Clothes Peg | Trophy charm from the Mangle |
| `tutorial.keys_quack` / `tutorial.touch_quack` | Hold a direction. He does the rest. | Chalk hint at the first ride; same text on both |
| `tutorial.keys_sponge` | Down to lift, X to throw. It bounces. | Keep the key names Down and X |
| `tutorial.touch_sponge` | Stick down to lift, Throw to throw. It bounces. | Throw is the button name |
| `tutorial.keys_match` / `tutorial.touch_match` | Duck to keep it dry. | Chalk hint at the first drip |
| `tutorial.keys_drum` / `tutorial.touch_drum` | Ride the paddle up. | Chalk hint at the teaching tub |
| `caption.sfx.quack` | [one low honk] | |
| `caption.sfx.soap` | [wet thud] | |
| `caption.sfx.croc` | [clothespin snaps] | |
| `caption.sfx.silverfish` | [something skitters] | Side of the screen shown by the caption arrow |
| `caption.sfx.plug` | [chain clanks, water roars] | |
| `caption.sfx.match` | [a match is struck] | |
| `caption.sfx.match_out` | [the match goes out] | Also tells players who cannot hear it |
| `caption.sfx.waterdrip` | [water drips] | |
| `caption.sfx.hammer` | [pipes clank below] | The warning for the plates |
| `caption.sfx.organ` | [organ pipe sings] | |
| `caption.sfx.queen` | [scales rustle] | |
| `caption.sfx.drum` | [drum clunks] | The turn warning |
| `caption.sfx.rollers` | [rollers grind] | |
| `caption.sfx.missed_chime` | [the clock misses a stroke] | Story beat |

## Music and sound (existing files)

| Where | File |
|---|---|
| L7, L8 (slower), L9 walk-in | `Audio/Music/M4-act-iii-waterworks-jug-band.m4a` |
| L9 fight | `Audio/Music/M11-boss-the-mangle.m4a` |
| L8 Hush rise, under the bass | `Audio/Music/M7-the-hush-ambient-loop.m4a`, `Audio/SFX/hush-wave-loop.caf` |
| Title cards, freed results, retry | `Audio/Music/J3-boss-title-card-sting.m4a`, `Audio/Music/J1-level-clear-jingle.m4a`, `Audio/Music/J2-retry-jingle.m4a` |
| Room tone, steps | `Audio/SFX/ambience-waterworks-loop.caf`, `Audio/SFX/steps-wet-loop.caf` |
| Drips (L7 pitched as they are, L8 down 5 semitones) | `Audio/SFX/drip-plink.caf` |
| Crocs; fish; the Queen (down 7) | `Audio/SFX/clothespin-croc-snap.caf`, `Audio/SFX/silverfish-skitter.caf` |
| Vents, Hush hissing back, drum steam | `Audio/SFX/steam-blast.caf` |
| Match strike and flame start | `Audio/SFX/burner-whoomp.caf` |
| Crank, tap wheels, Water Hammer clank | `Audio/SFX/gear-beetle-wind-up.caf`, `Audio/SFX/toaster-lever.caf` |
| Boss tells; web bursting; colour back | `Audio/SFX/boss-telegraph.caf`, `Audio/SFX/boss-web-tear.caf`, `Audio/SFX/colour-returns.caf` |
| Drain grate, hatch | `Audio/SFX/unlock-door.caf` |
| Organ pipes | `Audio/SFX/combo-ladder.caf`, one step per pipe |
| The missed chime | `Audio/SFX/old-tock-chime.caf`, eleven, then silence |
| Night-lights, pickup, ribbon | `Audio/SFX/night-light-checkpoint.caf`, `Audio/SFX/new-move-learned.caf`, `Audio/SFX/lost-ribbon-found.caf` |

To order: duck honk, soap lob and lather pop, bubble ride, chain clank, whirlpool loop, match fizzling out, organ note set (6), drum clunk, wringer grind loop, hose jet loop.

Mix: under water (L7 twist) a low-pass at 900 Hz and the band 4 dB down. In L8 outside the light the top end is cut at 3 kHz and returns with the flame.

## Pictures

**Nothing new is drawn for this act.** The earlier order of 110 drawings is withdrawn. Everything is cut, recoloured, layered, lit or animated by code from files that exist. `a3work/art_proof.py` makes the cuts and builds the cast at iPhone pixel size; `a3work/proof_cast.jpg` shows it. It is a proof, not final cut-outs.

**pack** = branch `origin/cursor/cuphead-pinocchio-art-pack-019b`, folder `Art/Pack/`; **sprites** = `transparent_sprites/` in it; **repo** = this repository; f1 to f4 = frame from the left.

### Cast

| Entity | File | How it is made to work |
|---|---|---|
| Admiral Quack | sprites `13_enemies_expanded__enm_act3_03_rubber_duck_torpedo_transparent.png` | f1 waits, f2 when he starts, f3 paddles, f4 splashes the Usher. The pair rides on the tail half, drawn in front of his head. 3.2 KL wide, drawn level; drips move the picture, not the stand |
| Silverfish | repo `Art/Reference/19-enemy-roster-sheet.png`, row 2 right | Cut two: crawling, curled (spinning on a slick). Scuttle by stepping the picture every 4 frames; burn with the match flame over it |
| Clothespin Croc | same sheet, row 3 left | Cut two: shut, open. Snap = one frame of each. Jammed = open plus the kit soap between the teeth |
| First Mate | sprites `13_enemies_expanded__enm_act3_04_rust_crab_transparent.png` | idle, run, swing, hurt |
| Captain Loofah | sprites `11_bosses_part1__boss_act3_01` to `_08` `..._transparent.png` (32 frames) | intro `01`; idle `02`; cannonballs `03`; club `04` with the kit sponge over one arm, stretched long, browned; bilge `06`; surface `04` f3 then `01` f4; spin club `05`; hurt `07`; freed `08` f1, then `01` f1, face calm and cap put on last |
| His raft | pack `07_pinocchio_levels_part1/p_act3_06_platforms_water.png`, plank | sinks by mask at the water line |
| Hose eel | sprites `13_enemies_expanded__enm_act3_02_pipe_eel_transparent.png` | swims with only head and back above the suds; rears with f3 (jaws open); mouth ring tinted coral |
| Silverfish Queen | the Silverfish cut | Code puppet: tail, 13 armour plates on a curve, head, legs and feelers as ink strokes, blue-black tint, lids drawn half shut so she is not cute. Mostly unseen: glint, feelers, then the lit part. Belly coral. Freed: the same puppet in pearl |
| The Mangle, Wash | sprites `15_canon_bosses_bonus__canon_mangle_01_idle_slosh_transparent.png`, `..._03_spin_cycle_...` | `03` f1 idle, f2 shakes before a turn, f3 and f4 during it; `01` f4 glove up, `01` f2 spit |
| The Mangle, Rinse and Wring | sprites `..._02_wringer_slam_...`, `..._04_knockout_...` | `04` f1 is the slide between bodies (lid shut, face on the belly). `02` f3 and f4 for the hoses, `02` f1 and f2 for the rollers, `04` f2 hurt, f3 and f4 freed with the sheet over his face, metal graded from grey to warm copper |
| Dust Bunny, Moth, Usher | repo `ButtonBobbin/Resources/Shared/art/` `bunny_*`, `moth_*` | the big one and the lint heavy are `bunny_wake` enlarged and darkened |
| The pair | existing hero layers (`NOTE-hero-art.md`) | no new frames |
| Mother | sprites `12_bosses_part2__npc_05_sleeping_mother_cat_transparent.png` | the grey stripe is a desaturating mask that climbs |

### Places and props

| Thing | File or code |
|---|---|
| L7 far and near wall | pack `07_pinocchio_levels_part1/p_act3_03_bath_alcove.png`, `04_level_art/act3_02_midground_parallax.png`; graded to moonlight |
| L8 walls, boiler, drained version | pack `07_pinocchio_levels_part1/p_act3_05_midground_pipes.png`, `p_act3_02_boiler_hearth.png`, `p_act3_08_hush_waterworks.png`. Never stretch: most are 960 px wide or less |
| L9 laundry and drum | pack `p_act3_04_waterwheel_pump.png` behind; the drum is code: rings and rivets in one metal crop, turned in steps |
| Racks, nailbrushes, mounds and other low ledges | tile, plank and sponge pieces of `04_level_art/act3_03_platform_kit.png`; collision is only a box |
| Tiles, brass rails, soap, sponge, plug, grate, taps, valve wheel (tinted coral) | pack `04_level_art/act3_03_platform_kit.png` |
| Tug, washtub, vent spout, straight pipe (organ, capped pipe of ribbon 1), sheet, web | repo `Art/Reference/22-platform-kit-acts-iii-v.png`; the organ pipe repeats its middle |
| Chain, hanging chain | pack `07_pinocchio_levels_part1/p_act3_07_hanging_pipes.png` (green screen) |
| Domes, splashes, hose jet on its side | sprites `14_clocks_props_fx_expanded__mfx_04_water_splash_plume_transparent.png` |
| Steam; drips; bubbles | sprites `05_fx_pickups__fx_06_aqua_steam_puffs_...`, `03_living_props__act3_dripping_brass_faucet_4f_...`, `10_weapons_throwables__wpn_19_soap_bubble_shield_...` |
| Wicks and wall lanterns | sprites `14_clocks_props_fx_expanded__prp_02_oil_lamp_flicker_transparent.png`, dimmed when out |
| Lucifer Match; match-safe | sprites `10_weapons_throwables__wpn_05_matchstick_rocket_transparent.png` (f1 out, f2 lit, flame of f3 for fire); repo `ButtonBobbin/Resources/Level1/art/matchbox.png` |
| Soap Bar gun and shot | brass tap and soap from the kit |
| Floating pegs, paddles | the shut Croc with its eye painted over in wood; plank from `p_act3_06_platforms_water.png` |
| Whirlpool, hammer bulge, light ring, towels, shirts, ladder sheet, towel rail cloth, rivet glow | code: flat shape, ink line, one shade |
| The Hush | sprites `05_fx_pickups__fx_10_hush_grey_tendrils_transparent.png` |
| Lights, cogs, ribbons | repo `ButtonBobbin/Resources/Shared/art/` |

**Work the cutter still has to do by hand or mask:** grey paper left between arms and legs in the pack sprites; the puddle on the kit sponge; the seam at the Queen's neck; slivers of the next frame.

**Do not use** pack `13_enemies_expanded/enm_act3_01_sponge_slime.png`: a square yellow sponge with arms and a grin reads as a famous cartoon character. The kit sponge has no face and is fine.

### Nice to have later (not needed to ship)

1. Silverfish Queen: a real head and belly (2 drawings).
2. The Mangle freed, face visible and calm (1).
3. Captain holding the loofah (2).
4. Silverfish and Croc, two more in-betweens each (4).
5. Admiral Quack from the side with a flat back (2).

## What the level code still needs

New kinds, already in `check/kinds.py`: `quack`, `wick`, `drip`, `hammer`, `drumRib`. Everything else uses the shared kinds. Private numbers sit in `n` and in the header blocks `enemyDefs`, `setPieces`, `light`, `drum` and `story`. `follows` on a lift keeps it under a moving duck; `wonStays` keeps a cleared landing cleared after a restart; `maxBehindKL` is the Hush's lag; `force` boxes are signed and switched by `onlyWhile`; `inPhase` on a Level 9 entity names the phases it exists in. The file stands as Wash; Rinse and Wring entities are `hidden` and the boss kind shows and hides by `inPhase` in each set change.

**Not proved.** The checker shows that stands connect with planned moves, that nothing traps the pair and that the exits wait for the boss. It does not show that the timed parts feel fair: Quack's steering, the domes in a row, the falling links, vents and hammer on the beat, the organ, the brass rail on Quack, the coil, riding a paddle, and all three fights. Each needs a recorded no-assist route in the real simulation. Jump, dash and pounce numbers come from Core; ropes, scramble, kick and Flutter from the reference code in `shared.md`.

## Decisions (one line each)

1. Quack moves only while you hold a direction on his back, 260 pt/s; off his back for 2 s he swims to the bank where you stand.
2. Bath water never costs a bell in this act; only the whirlpool does.
3. Level 7 is 435 KL after cutting the second deep, the fifth duck leg and a quarter of the Skin. It is shorter than the 540 to 600 guide because the rides are slow. Next cut, if it still drags: lock-room C's second wave.
4. Design.md's bubble riding, Hush-wave surfing, thrown match, clothespin and thimble finish are dropped: design-v3 replaced them.
5. The whirlpool draught is 120 pt/s, under the 210 cap, because the falling links already ask for speed.
6. Match ring and wick radius are 300 pt; a drip costs the flame, not a bell.
7. Level 8 has no light at the very start: the start is the restart spot and landing 1 is 18 s away.
8. The Hush climbs at V's 70 pt/s, but while it is off screen it is never more than 2.6 KL behind. Without that it trails a screen behind a steady climber and the chase is dead. Level 2 should use the same rule.
9. Hammer plates are 1.35 KL apart instead of 1.6, so a 40 pt drop keeps every jump inside 338.
10. The Queen's coil moves shelves sideways under a turning view; gravity stays down.
11. The drum is built from level paddles, not slopes, because Core collides only with upright boxes; 8 paddles at 45 degrees also keep the stands the same after every turn.
12. Paddles fold before the top, so nobody is carried out of the picture.
13. In Rinse the drum rests; in Wring there are no paddles, only towels. Solid paddles there blocked the run to the walls and made Reverse harmless.
14. Reverse comes only after a Pull has been seen; its wall costs one bell, like the rollers.
15. Level 9 opens with a 15 s walk and the teaching tub; V gives only the fight.
16. Snip and Snap's cameo and the Count at the laundry window (design.md) are left out; V does not ask for them.
17. M4 is one loop at about 128 BPM while V asks for 104 and 88. Two new mixes are the right fix; until then the beat clock follows the level's `bpm` and the music is not synced to it.
18. Story values that V does not give are mine: drips every 12 beats, falling links 2.2 s, drum turn every 8 s, pull 150 pt/s, heavies at two thirds of their health.
19. The First Mate and the Level 8 lint ball have 180 hp, not the shared 300: one is a preview, the other shares a narrow landing. Level 7's heavy keeps 300.
20. V names these attacks only in outline or not at all, so they are mine: bilge, spin club, tail knock, squeeze, glove slap, suds spit, hose fork. All tells are at or above V's 0.65 s.
21. Mid-bosses get a name only, no title-card subtitle, like Old Sack.
22. Recast for existing pictures, story unchanged: the Captain is the tub's copper water heater and the loofah is his club; the First Mate is a rust crab; V's sock eels are hose eels; V's toothbrush club is the loofah.
23. The Mangle's two existing bodies are both used: face in the lid for Wash, face on the belly with rollers on top for Rinse and Wring. The first set change is the slide from one to the other. The earlier order to redraw him from the boss sheet is withdrawn.
24. Lights stand under the landings in Level 8 and cleared landings stay cleared (new engine rule, as for broken gates).
25. Falling off Quack brings up bubbles under him, so there is no walk back; the Skin has a second lift at its rest dish.
26. Jump times are taken from Core's recorded jump: 0.72 s in the air, not 0.84.
