# Act II, the Sewing Room: Levels 4, 5 and 6

Level files: `level04.json`, `level05.json`, `level06.json` (this folder). They are written by `act2_src/l04.py`, `l05.py`, `l06.py`: change the script, run it, run the checker. Gameplay is design-v3 lines 657 to 701; the older design.md gave characters, palette and sound only.

Times are the checker's estimates, not a played route. Damage to the pair is always one bell per hit, 1.2 s safe after. "Tell / active / recover" is in seconds. Defaults of mine are in section 5. Reviewed once by a second designer: section 6 lists what changed.

**Mood:** midnight, one lamp, something moving behind the cloth. Real threat, dry short lines, no cheering. **Art:** no new drawings; everything below is built from pictures we have (section 4).

| | L4 Pins and Needles | L5 Spool Run | L6 Cut It Out |
|---|---|---|---|
| Shape | Long table: hills, a two-screen climb, a shelf, one 46 KL ride, a fight inside a tin | One shaft, 80 KL straight up, floor never stops you falling back | One screen whose floor is the problem |
| What the thumbs do | Run, ride, balance | Cling, hang, shoot behind you | Watch the floor, pick a side |
| Who leads | Bobbin on thread, Button at the lid | Either | Bobbin on the chalk line, Button elsewhere |
| Danger comes from | Ahead and above | Behind and below while you hang | Under your feet |
| Tempo | 120 foxtrot | 132 swing | 150 tango |
| Length | about 5:05 | about 5:00 | 0:12 walk, about 2:03 fight |

---

## 1. Level 4, Pins and Needles (Stage)

570 KL. Lights at x 10, 128.6, 214.5, 284 (shelf), 421.5 (in the box), 507.

### Beat sheet

| Time | x | Beat | What happens |
|---|---|---|---|
| 0:00 | 2 | Introduce | The hatch opens, the Usher bows, a thimble lands on him. |
| 0:07 | 24 to 44 | | Three cloth hills give 30 pt under each landing. Two Dust Bunnies nap on them. |
| 0:17 | 47 to 54 | | A loose thimble, then a sleeping Pin Hedgehog. Drop the thimble on him: he drums inside it for 3 s. |
| 0:24 | 60 to 80 | | Two spools lead up to an optional zip over three bunnies. Walking below also works. |
| 0:33 | 85 to 94 | | **First test:** the only way over is the zip (1,389 pt, too far to jump). The hint stands before it, and nothing attacks here. |
| 0:46 | 101 | Develop | Pounce the webbed pin tin: the **Pin Gun**. A bunny naps 5 KL on, then Ushers dive at x 104, 110 and 121 and are pinned to the wallpaper. |
| 0:51 | 130 | | Coral cork block, 481 pt high. Fire two pins as steps, or use the Rise. |
| 0:57 | 150 to 178 | | Lock-room A, about 24 s: open floor, two spools. |
| 1:22 | 180 to 211 | | Tightropes. The first hangs low over cloth, so failing is free. The next two cross the open drawer. |
| 1:34 | 218 to 246 | | The climb, 12 KL (2.06 screens): folded cloth, then a chimney between two book spines. |
| 1:53 | 249 to 277 | | Lock-room B under the lamp. **A thread runs between the two spools:** Bobbin can hold the high line while bunnies pass under. Madame powders her nose in the background. |
| 2:23 | 284 to 296 | | Light, then the **champion pincushion** fires Madame's fan at reduced size. |
| 2:36 | 300 to 314 | | The highest thread, with ribbon 1 past its tip. |
| 2:46 | 330 to 381 | Twist | **The tape measure** runs home with you on it, 10 s. |
| 2:57 | 388 to 396 | | The box lid hangs open: two steps down, so you see the floor before you land on it. |
| 3:00 | 397 to 418 | | **Inside the button box, and it is lock-room C:** waist deep, buttons sliding, two dry stacks to fight from. Climb out by the tall stacks, leave through the split seam. |
| 3:32 | 421.5 | | Light, still in the box. |
| 3:38 | 441 to 452 | | **Under the hot iron**, three steam vents in turn. |
| 3:51 | 459 to 484 | Finale | **Pin rain**, straight out of the iron. The tin tips; eight giant pins stick in as steps over the gap while the Hush drags a grey sheet across the set behind you. |
| 4:11 | 484 to 527 | Lull | 15 s. Two spools, a line of cogs, a light, a thimble. |
| 4:26 | 527 to 538 | Fight | Madame Pincushion, one fixed screen, about 40 s. |
| 5:06 | 543 to 570 | Way out | The zip she pins to the sewing machine. |

### The new idea: thread

- **Taught:** the first zip is optional over solid ground. The first tightrope is 1.3 KL above cloth.
- **Tested:** the zip at 0:33 is the only way. The tightropes at 1:25 and 1:29 cross a real drop with one Usher on each. Falling at the zip, the tightropes, the tape or the pin rain costs one bell and puts you back on the last solid thing (the tape comes back for you), not at the light.
- **Twisted:** the tape measure is a thread that moves you. Ushers fly three fixed lanes at you: low (jump), head height (duck), low (jump).
- **Paid off:** the freed boss makes the last thread.
- **Rule for both:** zips catch either brother automatically and run at 600 pt/s rising to 832; Jump lets go with 250 up. A tightrope holds only Bobbin leading. With Button leading it sags for 0.4 s, then drops him.

### Signature object moments

- **The tape measure.** 46 KL at 832 pt/s. Step on: 0.8 s rattle, then it goes. The centimetre marks pass at true scale (78 pt each, about 11 a second) and click. Three s after you leave, the tongue slides back out.
- **The button box.** Run at 0.6x, sunk 130 pt (drawn; the floor is solid). Every 4 s the buttons slide 120 pt/s one way for 2 s, warned 0.8 s by a rattle. Nothing in here asks for more than a 240 pt gap. Nothing falls on you in here: the slide and the wave are enough.
- On, inside, under: on the hills and the tape, inside the tin, under the iron.

### Enemies

57 kills: 32 bunnies, 15 Ushers, 5 hedgehogs, 3 heavies, 1 champion, and Madame. Without her that is 57% fodder, 36% specialists, 7% heavies.

| Enemy | Health | Pattern | Tell / active / recover | Answer |
|---|---|---|---|---|
| Dust Bunny | 12 | Wakes at 10 KL, hops toward you at 150 pt/s, 120 pt high, every 0.5 s. Touch hurts. Pin Gun 2x, deflates | 0.3 startle / hop 0.5 / none | Shoot or pounce |
| Moth Usher | 8 | Enters 12 KL ahead, dives through an arc from 3.4 to 0.7 KL at 420 pt/s. Pin Gun 2x, sticks to the wallpaper | 0.8 whirr and torch / 1.5 dive / gone, or round again in a room | Aim up, or run under the start of the arc |
| Pin Hedgehog (new) | 24 | Walks at 90 pt/s. On beat 1 of every second bar the quills rise | 1.0 rattle / 1.0 quills up / 2.0 down | Pounce only while the quills are down; shots always work; the thimble traps him |
| Heavy bunny | 300 | Hops at 70 pt/s, 60 pt high, once a second. One in the last wave of each room | 0.5 / 0.5 / 0.5 | Jump over, keep firing |
| Champion pincushion | 300 | Madame's fan, 3 pins at 480 pt/s, at 0, 25 and 50 degrees, every 3.2 s. A spool gives cover | 1.0 / 0.4 / 1.8 | Jump the low pin |
| Steam vent | - | Pale aqua puff, three vents a third of a cycle apart | 0.8 hiss / 0.6 / 1.6 | Follow one cycle behind |
| Loose pin | - | One in the air at a time, shadow on the step | 0.8 / 0.25 / 2.0 | Leave the shadow |
| Steps of the pin rain | - | Each pin falls 2 beats (1.0 s) after the last and stays. Never hurts | 0.8 / 0.25 / stays | Wait for it, then jump. Gaps are 204 pt and steps at most 241 pt up |

Waves: A = 3 bunnies / bunny, Usher, hedgehog / 2 bunnies, Usher, heavy. B = 3 bunnies / hedgehog, Usher, bunny / 2 bunnies, hedgehog, heavy. C = 3 bunnies / 2 Ushers, bunny / 2 bunnies, heavy, Usher (no hedgehogs: quills cannot be read in buttons).

### Mid-boss: Madame Pincushion, 800 (Story 600)

About 36 s of hits at 22 a second, plus a 2.5 s turn. Weak: Pepper Mill, 1.25x and one stagger (she sneezes three pins out). Resists the Pin Gun, 0.8x (Story 0.9x).

| Phase | Attack | Weight | Tell / active / recover | What happens | Answer |
|---|---|---|---|---|---|
| 1, 50% | Pin fan | 3 | 0.8 / 0.5 / 1.2 | She inhales and swells. 3 pins at 520 pt/s at 0, 25, 50 degrees | Jump the low pin, or stand more than 500 pt away and jump late |
| | Strawberry yo-yo | 2 | 0.8 / 1.1 / 1.3 | Charm flies out 1,000 pt at head height, comes back at knee height. Dash does not pass it | Duck, then jump |
| | Hop | 1 | 0.8 / 0.6 / 1.0 | Shadow marks the landing, 300 pt wide | Run under |
| Turn | | | 2.5 safe | Lace collar pops off, arms and legs tuck in | |
| 2, 50% | Roll | 3 | 0.9 / 3.0 / 1.5 | Spins on the spot, crosses at 900 pt/s, rests 0.4 s on the wall, comes back. Drawn 250 pt high, **hit body round and 190 pt**. Dash does not pass it | Jump twice. The press has 0.24 s of room standing still, 0.35 s running at her |
| | Pin fan, yo-yo | 2, 1 | 0.8 / as above / 1.0, 1.2 | The same | The same |

- **Resistance lesson:** every 12 Pin Gun hits she swallows, pauses 0.8 s with full cheeks, and fires 3 pins back at 520 pt/s.
- The coral spot is the strawberry cap. It opens in every recovery.
- **Freed:** curtsies, a pin pops out like a cork, she darns her own lace, then pins the zip line across.

### Difficulty

| | Story | Regular |
|---|---|---|
| Boss | 600, restarts at the phase | 800, restarts at light 5 |
| Pin Gun on her | 0.9x | 0.8x |
| Dodge window | 0.16 s | 0.10 s |
| Everything else | Same layout, same tells | Same |

Hardest places, in order: the roll (11 s from light 5), the two tightropes over the drawer (36 s from light 1, with lock-room A between), the pin rain (19 s from light 4). A fall costs a bell, not the walk back.

### Ribbons

1. Past the tip of the highest thread (x 313.6, y 15.6): Flutter off the end. The Rise also reaches it.
2. In the lid of the button box (x 424, y 5.8): Headbutt Dash through the paper lining from the top button stack.
3. In the mustard lamp (x 291, y 18.2): needs the Hat-pin Rod from Level 13.

---

## 2. Level 5, Spool Run (Climb)

Shaft 1,907 pt wide, exit at y 80. Landing arenas at y 12.7, 27.7, 41.6, 54.8. Lights at y 0, 15.7, 39.5, 53.3, 68.3.

### Beat sheet

| Time | y | Beat | What happens |
|---|---|---|---|
| 0:00 | 0 | Introduce | A cloth-wrapped peg 574 pt high, made for the **Claw Scramble** (a perfect Rise and a mantle also get there). |
| 0:08 | 4 | | First spinning spool: 150 pt/s sideways, runs on 0.5 s after you step off. |
| 0:14 | 6 to 10 | | Hang on a thread. One Usher hovers and does nothing: learn to fire behind you. Behind the rack, the wall-jump to ribbon 2. |
| 0:30 | 12.7 | | Landing 1, two waves. |
| 0:58 | 15.7 | | Light. Two spools turning opposite ways at 180 pt/s. |
| 1:05 | 19 to 26 | | Thread with a real sniper on it, then a second scramble. |
| 1:20 | 24 to 36 | Develop | The Dress Form passes outside, back to the glass. Landing 2: pounce the needle-threader for the **Thread Seeker**, three waves. **A thread hangs over the floor:** hang above the bunnies and shoot the Ushers. |
| 1:50 | 30 to 38 | | Dark corners with eyes in them. Loops bend into them. Tie a rope between two hooks (fast), or ride the bobbin winder (always there). |
| 2:12 | 41.6 | | Landing 3, on the sewing machine. **Its middle third is cloth that steps on the beat:** the feed dogs with no needle yet. |
| 2:40 | 43 to 48 | Twist | **The feed dogs:** three layers of cloth step 90 pt on every beat, right, left, right, under a hammering needle. |
| 2:55 | 48.7 to 53 | | The belt wheel turned into a ladder, carrying you up. |
| 3:10 | 54.8 | Finale | Landing 4. **The needle comes up through the floor on beat 1** and splits it in two; it bursts any bunny under it. The Dress Form passes again, and this time the coral stitch on her chest faces you. |
| 3:40 | 57 to 67 | | **The stitch:** the needle sews up the wall; two cloth panels ride up, 4.6 KL each, one after the other. |
| 4:05 | 68.3 | | Light on the left, a thimble on the hem below. |
| 4:07 | 69.8 | Fight | The Dress Form, about 42 s. |
| 4:50 | 74 to 80 | Way out | The ceiling web tears; she holds out a hand as a step, and her arms lift the brothers onto the pattern paper. |

### The new idea: hands full, still shooting

- **Taught:** the first peg has no enemy near it. The first thread has one harmless target.
- **Tested:** the second thread has a sniper; the third peg is climbed right after it. The boss's spinning arms ask for the same thing again.
- **Twisted:** the cloth itself moves (feed dogs), then the cloth is the lift (panels).
- Every scramble asks for at most 1.2 s of the 1.6 s grip. Every landing spans the shaft, so a fall costs seconds, never a bell.

### Signature object moments

- **Feed dogs:** 132 BPM, one 90 pt step a beat (198 pt/s on average, under the 210 cap). Needles fall on beats 1 and 3 of the bar, in turn: layers 1 and 3 on beat 1, layer 2 on beat 3. The pulse carries you toward the needle, so you walk against it, then cross with it.
- **Stitch-up:** a panel starts when boarded and takes 3.64 s (2 bars). At the top of panel A, panel B is waiting 204 pt away, a little lower. The stitch line snaps through the seam between them on beat 1 and above panel A on beat 3. Standing on a panel is always safe; jumping across on a snap is not.

### Enemies

51 kills: 26 bunnies, 17 Ushers, 2 snipers, 3 hedgehogs, 3 heavies. Nothing enters from below. Each arrival has a 0.8 s shadow or sound.

| Enemy | Health | Pattern | Tell / active / recover | Answer |
|---|---|---|---|---|
| Bunny, Usher, hedgehog, heavy | as L4 | Hedgehog quills follow 132 BPM: every 2 bars, 3.6 s | 0.9 / 0.9 / 1.8 for the quills | Thread Seeker 2x on Ushers |
| Usher sniper | 16 | Hovers at the wall. Torch narrows to a line, one dart at 560 pt/s | 0.8 / 0.1 / 2.1 | Climb or drop 250 pt; kill it while hanging |
| Dark-corner Usher | 8 | Only its eyes show. Dives when you pass its height | 0.9 eyes widen / 1.4 / gone | Homing loops; or keep moving |
| Needle | - | Hazard 0.4 KL wide, stops dead in the cloth | 0.8 glint / 0.23 / 0.79 | Cross on beats 2 and 4 |
| Stitch line | - | Coral-edged thread pulled tight with a snap | 0.8 / 0.45 / 0.57 | Wait half a bar |

Waves: landing 1 = 3 bunnies, Usher / 2 Ushers, 3 bunnies. Landing 2 = 3 bunnies / 3 Ushers, bunny / heavy, 2 bunnies, Usher. Landing 3 = 3 bunnies / hedgehog, 2 Ushers, bunny / heavy, bunny, Usher, hedgehog. Landing 4 = 2 bunnies, 2 Ushers / hedgehog, 2 bunnies, Usher / heavy, 2 bunnies, Usher.

### Mid-boss: the Dress Form, 850 (Story 638)

About 39 s of hits plus the turn. Weak: Pin Gun, 1.25x and one stagger (pinned to the wall by her hem, 2 s). Resists: Pepper Mill, 0.8x (Story 0.9x). One fixed screen: a peg at each side, 278 pt up, and a thread hanging in the middle. No point of the floor is more than 400 pt from one of them.

| Phase | Attack | Weight | Tell / active / recover | What happens | Answer |
|---|---|---|---|---|---|
| 1, 50% | Low tape arm | 3 | 0.8 / 0.5 / 1.2 | Arm coils at the hip, sweeps the whole floor, 110 pt high. Dash does not pass it | Jump or take a peg |
| | High tape arm | 2 | 0.8 / 0.5 / 1.1 | Arm coils at the shoulder, sweeps from 170 to 420 pt. Dash does not pass it | Duck (ducking halves the pair to 125 pt) |
| | Pin drop | 2 | 0.8 / 0.7 / 1.0 | 3 pins, shadows 260 pt apart, the middle one on you | Run one body width |
| Turn | | | 2.5 safe | Her head, a turned wooden knob, drops off, rolls to the edge and stops facing you | |
| 2, 50% | Spinning arms | 3 | 0.9 / 1.6 / 1.3 | Headless, she winds up and spins with both tape arms out, 0 to 230 pt, all over the floor. A jump comes down too soon. Dash does not pass it | Hang on the thread or take a peg, and **keep shooting** |
| | Headless lunge | 2 | 0.8 / 0.45 / 1.5 | Leans back, stand creaks, crosses 1,100 pt at 250 pt high. Dash does not pass it | Jump late, peg or thread |
| | Pin drop | 2 | 0.8 / 0.7 / 1.0 | The same | The same |

- The coral spot is the stitched heart on her chest. She has no face; the heart is how you read where she is looking. It opens in every recovery, longest after a lunge.
- **Freed:** finds her head, puts it on backwards, turns it round with a click, curtsies, lifts the brothers.
- Body: 407 x 704 pt, 65% of the screen.

### Difficulty

| | Story | Regular |
|---|---|---|
| Scramble grip | 2.4 s; on touch the cling holds by itself | 1.6 s |
| Boss | 638, restarts at the phase | 850, restarts at light 4, two seconds away |
| Everything else | Same | Same |

Hardest places: the third feed layer (needle and a moving floor), the thread with the sniper, the spinning arms.

### Ribbons

1. In the bobbin case (x 9.6, y 34): needs the Spring Ricochet from Level 14.
2. On the top peg (x 7.55, y 11.5): wall-jump up the back of the rack.
3. In the coral oil can (x 1.4, y 51): a Bobbin Breakaway.

---

## 3. Level 6, Cut It Out (Boss)

12 s walk, one screen of arena (x 23.2 to 33.6), 7 s of quiet hall. Pocket pick before it: one gun or the flick, unlimited ammo (design-v3, arsenal rule 5).

### Beat sheet

| Time | Beat | What happens |
|---|---|---|
| 0:00 | Walk | Pattern paper. Two shears argue in shadow on the lit screen behind. |
| 0:03 | Lesson | A dotted line draws itself around two pieces; each drops 241 pt onto a safe lower table. Nobody can be hurt here. |
| 0:12 | Title | "Snip and Snap in A Cut Above." On a retry only a one-beat taunt. |
| 0:16 | **1, Sibling Rivalry** (910 health, about 41 s) | Six paper pieces over the void, one chalk line 296 pt above: a plain jump for Bobbin. |
| 1:00 | **2, Scissor Kick** (910, about 41 s) | They lock into a wheel. The right end folds into a ramp. |
| 1:44 | **3, Odd One Out** (780, about 36 s) | Four pinned strips. Only the grey twin counts. |
| 2:19 | Hinge | Health waits at 1. Throw the loose screw, or an EX, at the hinge. |
| 2:23 | Freed! | Handshake, cut door, paper kittens. |
| 2:28 | Hall | The Count alone on the curtain rod, re-spinning. Then the 4 s cut to Mother. |

### The new idea: the floor is the attack

- **Taught:** the lesson pieces at 0:03.
- **Tested:** phase 1 cuts one piece at a time. A hole is 296 pt, a plain jump.
- **Twisted:** phase 2 cuts the piece under you and another not next to it, while the wheel crosses. Phase 3 has almost no floor left, and the one who saves you is the one who cut it.
- **Falling:** costs one bell and a paper scrap floats the pair back to the nearest piece, 1.2 s safe. It never restarts the fight by itself.
- A cut piece drops one beat (0.4 s) after the blades close and a new one unrolls after 5 s. At most 2 are missing. I ran every single missing piece, every missing neighbouring pair, the folded ramp and every missing strip through the checker, plus that the screw lies on a strip: the floor can always be crossed.

### The fight, 2,600 (Story 1,950), one shared pool, 35 / 35 / 30

Weak: Thread Seeker jams the pivot, cancels the next attack and opens the spot for 2 s, once a phase. Resists: Pin Gun, 0.8x (Story 0.9x); they snip each pin in half. The more damaged twin moves and jabs 15% faster; tells never shrink.

| Phase | Attack | Weight | Tell / active / recover | What happens | Answer |
|---|---|---|---|---|---|
| 1 | Cut | 4 | 0.8 / 0.4 / 1.2 | Pencil line draws round your piece, blades run along it, it drops one beat later | Step off (222 pt at most) |
| | Rope snip | 2 | 0.8 / 0.3 / 1.1 | Snip opens wide round the chalk line; it is gone for 6 s | Drop to the paper |
| | Jab | 2 | 0.8 / 0.35 / 1.0 | A pencil line shows the lane, 60 to 200 pt high, to 150 pt past where you stand: no corner is out of reach | Jump, dash, or hop on the chalk line |
| 2 | Wheel | 3 | 0.9 / 3.0 / 1.5 | They lock together at the left edge, roll right at 900 pt/s (1.9 s), run up the fold and fly back (1.1 s). Drawn 260 pt, **hit body round and 190 pt**. Its shadow, 300 pt wide, marks the landing 0.8 s ahead. Dash does not pass it | Jump once, then step off the shadow |
| | Pincer | 2 | 0.8 / 0.4 / 1.3 | A twin at each side, both stab to the middle | Jump straight up, or dash through one |
| | Cut, two pieces | 2 | 0.8 / 0.4 / 1.0 | Your piece and one that is not its neighbour. Only the four left pieces: the two under the fold are never cut | Step off |
| 3 | Strip cut | 3 | 0.8 / 0.4 / 1.2 | The grey twin marks your strip. 0.4 s later the coloured one, helping badly, marks the strip you are on by then. Each drops 2 beats after its cut. At most 2 gone; a cut never leaves you with nowhere to go | Next strip: 130 pt away, 130 pt up or down; then one more if the second mark followed you |
| | Grey lunge | 3 | 0.8 / 0.5 / 1.3 | The grey blade crosses level, low (50 to 150 pt) or high (270 to 370 pt). The pencil line shows which | Low: stand on a high strip. High: stand on a low one. Or jump it, or dash |
| | Cross snip | 1 | 0.9 / 0.6 / 1.5 | Both blades close in an X above you, lowest point 180 pt. Dash does not pass it | Duck |

- **Shield:** once per attack cycle the coloured twin opens over the pair for 1.5 s and takes one hit for them. He flinches. He is not a target: hits on him do nothing, so ignore him and look for the grey one.
- **Rule-break,** once, at half of phase 3: the coloured twin cuts your strip by mistake, gasps, and catches the pair on the flat of his blade. No damage.
- **Finish:** at 1 health nothing is cut any more; only the grey lunge goes on. The screw lands on the standing strip nearest you and comes back after 4 s if lost. The hinge faces you for the whole wait. After 8 s the hint `tutorial.hinge` appears.
- On the last hit the paper unrolls whole again, so the way to the cut door is solid.
- A thimble lies at the left roller, a new one 12 s after use. Dropped on a twin it holds him 1.5 s, not 3.
- On, inside, under: on the chalk line (1), under the flying wheel (2), on the blade itself (3).

### Difficulty

| | Story | Regular |
|---|---|---|
| Health | 1,950, about 1:30 | 2,600, about 1:58 |
| Restart | At the phase | At the start, one-beat taunt |
| Dodge window | 0.16 s | 0.10 s |
| Breakaway | Every 25 s | As the base rule |

Ribbons: no bells lost; Expert; make both twins cut the same strip (stay put when the grey twin marks it, so the second mark lands there too, then leave: 0.8 s from the first cut to the drop).

---

## 4. Shared lists

### Story beats and strings

Everything is played without words. These are the only new lines, English only.

| Key | Text | Where |
|---|---|---|
| `char.pincushion` | Madame Pincushion | Name card, L4 |
| `char.dressform` | the Dress Form | Name card, L5 |
| `card.title.snipsnap` | Snip and Snap in A Cut Above | Title card, L6 |
| `gun.pin` | Pin Gun | Pickup, pocket |
| `gun.thread` | Thread Seeker | Pickup, pocket |
| `tutorial.thimble` | Down lifts it. Throw drops it. Aim for a head. | L4, x 45 |
| `tutorial.zip` | Jump to a thread. It does the rest. | L4, x 79 |
| `tutorial.pin` | Pins hold in coral cork. Briefly. | L4, x 99 |
| `tutorial.tightrope` | Thread takes Bobbin. Not Button. | L4, x 179 |
| `tutorial.scramble` | Push into cloth to climb. Claws tire. | L5, y 0 |
| `tutorial.rear_gunner` | Hanging? Keep throwing. | L5, y 6.5 |
| `tutorial.hinge` | The screw. The hinge. | L6, 8 s into the finish |
| `caption.sfx.pins` | [pins rattle] | Pin Gun, hedgehog |
| `caption.sfx.zip` | [thread zips] | Zip line, Thread Seeker |
| `caption.sfx.tape` | [tape measure snaps home] | L4 |
| `caption.sfx.buttons` | [buttons slide] | L4 |
| `caption.sfx.needle` | [needle hammers] | L5 |
| `caption.sfx.creak` | [dress stand creaks] | L5 |
| `caption.sfx.snip` | [blades close] | L6 |
| `caption.sfx.paper` | [paper falls] | L6 |

Already in the game and reused: `level.4` to `level.6`, `char.snipsnap`, `card.freed`, `caption.steam`, `caption.boss_warning`.

| Level | Silent beats, in order |
|---|---|
| 4 | The Usher bows, the thimble lands on him. Button leads over the hills, Bobbin has to lead on thread: the first time Button lets him. Madame under the lamp. The Hush drags its sheet. Madame mends her lace. |
| 5 | The Dress Form passes twice, the second time looking. Button glances back at Bobbin on every ledge (Act II idle). She lifts them both. |
| 6 | Two siblings argue and fail as a team while the kittens watch. The coloured twin catches the pair. They shake handles. The screw charm joins the rig. The Count mends his web alone. Mother: the grey stripe is higher. Then results, and the Wardrobe opens on the map. |

### Music and sound, existing files only

| Where | File | Use |
|---|---|---|
| L4 | `Audio/Music/M3-act-ii-sewing-room-rag.m4a` | Plays as is: I measured about 120 BPM |
| L5 | the same file | Played at 1.10x with the pitch kept, for 132 BPM |
| L6 fight | `Audio/Music/M10-boss-snip-and-snap.m4a` | I measured about 140 BPM; 1.07x gives 150 |
| Title card, clear, retry | `J3`, `J1`, `J2` | As in Act I |
| Hush sheet, Mother | `Audio/Music/M7-the-hush-ambient-loop.m4a` | Under the music |
| Room tone | `ambience-sewing-room-loop.caf` | All three |

| Event | SFX file (`Audio/SFX/`) |
|---|---|
| Hills, folded cloth, feed dogs, scramble | `steps-fabric-loop` |
| Table, spools, rack | `steps-wood-loop` |
| Pin Gun fire, hedgehog quills, pin rain | `pin-hedgehog-quills`, pitched up for the gun, down 7 semitones for giant pins |
| Zip line, Thread Seeker, tape measure | `throw`; the tape adds `gear-beetle-wind-up` looped as the marks pass |
| Spools turning, belt ladder, bobbin winder | `gear-beetle-wind-up` at low volume |
| Buttons sliding | `cog-pickup` down 9 semitones, scattered |
| Steam vents | `steam-blast` |
| Needle, stitch line, tape arm | `scissor-crunch`, short, down 5 semitones |
| Dress Form creak, lunge | `unlock-door` down 7 semitones |
| Shears: cut, jab, pincer | `scissor-crunch` |
| Paper piece falling | `tumble-fall` down 5 semitones, `pounce-land` |
| Ushers, bunnies | `moth-whirr-loop`, `dust-bunny-wheeze` |
| Every boss tell | `boss-telegraph` |
| Gun wakes, web tears, colour returns | `new-move-learned`, `boss-web-tear`, `colour-returns` |
| Thimble lands | `cup-ring.mp3` (in `Resources/Shared/audio`) |

These stand in until real recordings exist. The four I would record first: needle hammer, tape measure, paper tearing, shears closing.

### Picture list: nothing new is drawn

Sources: **R19, R20, R21, R27** = `Art/Reference/19-enemy-roster-sheet.png`, `20-throwables-pickups-prop-sheet.png`, `21-platform-kit-acts-i-ii.png`, `27-boss-pose-sheet.png`. **Pack** = `Art/Pack/` on `origin/cursor/cuphead-pinocchio-art-pack-019b`. **Grok** = `Art/Grok/` (batch 6 in commit 3e6c062, batches 7 and 8 on `origin/cursor/grok-order-2-art-2907`). **Web** = `web-playtest/assets/art/`.

"Cut" = take it off the sheet with a hand-made mask. "Code" = drawn by the game: flat colour, ink line, paper grain, rotation, squash, light. `act2_src/rigproof.py` builds all three bosses this way; its rough result is `tmp_act2/rigproof.png`.

**Do not use:** `Pack/02_enemies_bosses/sewing_snapping_shears_4f` (a cup-headed figure with a straw, far too close to an existing game), `Pack/10_weapons_throwables/wpn_14_spread_pin_fan` and `Pack/09_more_button_bobbin/bb_duo_08_climb_rope` (off-model brothers), `Pack/03_living_props/act2_*` (bowling pins, and a cat face that is not ours).

**Gloves:** the only rule against white gloves is in the Grok order sheet, for new drawings. R27 has cream gloves too. Here they are cut off with the arms (Snip, Snap) or recoloured plum by a mask (Madame), so nothing in Act II shows one.

**All three levels**

| Entity (`k`) | Picture |
|---|---|
| `dbun`, `heavy` | `Resources/Shared/baked/bunny_*`, `bunny_*_big` |
| `usher`, `sniper` | Web `act1/moth_flap_1`, `_2`, `moth_dive_1`, `_2`, `moth_torch` |
| `hedgehog` | Cut from R19: quills down, quills up. Walk = code bob. Trapped = the R20 thimble over him, shaking |
| `cog`, `ribbon`, `nl` | Web `cog`, `cog_edge`, `ribbon`, `nightlight_lit`, `nightlight_off` |
| `carry` thimble | Cut from R20, whole and cracked |
| `tightrope`, `zip`, `rope` | Cut from R21, coral thread between eyelet posts; tile the thread, recolour indigo for zips and ropes |
| `roomWall`, `bossWall` | Code: web strands over `Pack/05_fx_pickups/fx_10_hush_grey_tendrils`; torn = the strands fall |
| Brothers hanging, clinging, zipping, balancing | Web `kit/button_hang` with Grok batch 8 Bobbin seats and aims on top. Cling = `button_hang` turned 90 degrees against the wall. Balance = `bobbin_stand` with a code sway. The weakest fit in the act |

**Level 4**

| Entity | Picture |
|---|---|
| Backdrop | `Pack/07_pinocchio_levels_part1/p_act2_02_tailor_table`, `p_act2_03_haberdashery_wall` (shelf); grey version `p_act2_08_hush_sewing` |
| `cameo` usherWaistcoat | The Usher, with code tilt for the bow and the R20 thimble dropped on him |
| `cameo` pincushion | Madame in flat silhouette against the lamp: darker and better than a second drawing |
| `cameo` hushSheet | `p_act2_08_hush_sewing` wiped in behind a moving edge of `fx_10_hush_grey_tendrils` |
| `floor` tablecloth, lace, `sag` hills | Code: flat cloth shape with an ink edge; the lace edge from `p_act2_07_hanging_ribbons` |
| `floor` table, lampShelf, sewingMachineBed | R21 wooden shelf, tiled; the machine bed is the same shape in near-black |
| `ledge` spools, drawerKnob | Cut from R21, three spool heights; the knob is a spool top, recoloured brass |
| `ledge` corkBlock, `pegWall` | The R20 cork, stretched into a block; coral patch in code |
| `pad` foldedCloth, `ledge` bookSpine, patternBooks | Folded stack cut from `p_act2_06_platforms_sewing`; spines = the same stack turned upright |
| `tape` tongue, tapeCase | Tape and metal ends cut from R21; tile the middle |
| `ledge` boxWall, boxLid, `floor` buttonBox | R20 match tin, stretched in nine slices |
| `crust` paperLining | R21 pattern paper |
| `ledge` buttonStack, `buttonPool` | Button stacks cut from `p_act2_06_platforms_sewing`; the pool is single buttons from them, scattered in two sliding layers |
| `ledge` ironSole | Cut from R21, turned flat. Enlarged about 4x, so it stays in shadow with a code heat rim |
| `steamVent` | `Pack/05_fx_pickups/fx_06_aqua_steam_puffs` |
| `pickup`, pinTinLid, held gun | Grok `pintin_pickup`, `pintin_body`, `pintin_action_a`, `_b`; the lid is cut from the pickup |
| `pinRain`, `dropper`, pin shots | R21 pins, no cushion; the falling blur is code |
| `champion` | R21 pincushion with the coral thread collar: no face, which reads as something she left running |
| `latchCase` mustardLamp | `Pack/04_level_art/act2_02_midground_parallax`, lamp cut out |
| `midboss` Madame Pincushion | Web `pin_hop` (the one pose without shears), gloves recoloured plum. Swell, hop and recovery = squash and stretch; the roll = her ball and pins cut free and spun; hurt = the face from `Pack/11_bosses_part1/boss_act2_07`; full cheeks = swell plus R21 pinheads at the mouth; freed = Web `pin_freed` without the shears. Strawberry charm = the small green-leafed pincushion on R21 |

**Level 5**

| Entity | Picture |
|---|---|
| Backdrop | `p_act2_05_midground_spools`, then `p_act2_04_mannequin_corner`, then `p_act2_01_multiplane_far` |
| `wall`, `pad` rack parts, `floor` | R21 shelf pieces |
| `cloth` clothPeg | R21 tall spool, its thread tiled upward |
| `spinner`, `mover` bobbinWinder | R21 spool on its side; turning = thread lines scrolled in code |
| `pegWall` hooks, `rope` beltRungs | R21 eyelet posts; the belt is R21 thread doubled, with pin rungs |
| `pickup` needleThreader, held gun | **Changed:** the gun is Bobbin's R21 spool with an R21 pin as its needle; asleep = grey with web strands. Shots from `Pack/10_weapons_throwables/wpn_15_chaser_thread_wisps`, without any figures |
| `dark` with eyes | Code: darkness and the Usher's two eyes |
| `latchCase` bobbinCase, oilCan | R20 cork tin (case) and R20 match tin in coral (oil can, now an oil tin) |
| `feed`, fabricPanel, hem | Code: flat cloth strips with a stitched ink edge in the three cloth colours |
| `needle`, `stitcher` | R21 pin without its head; the stitch is R21 thread |
| Whole machine for scale | `Pack/14_clocks_props_fx_expanded/prp_04_sewing_machine_chug`, background |
| `cameo`, `midboss` Dress Form, dressFormArms | Grok `prop_dressmaker_form`. Layers: knob (her head), body, stand. Arms = R21 tape. Coral heart = code stitch. Lunge = leaned 28 degrees; spin = body squeezed in x, arms out. No face is ever drawn |
| `pad` patternPaper | R21 paper strip |

**Level 6**

| Entity | Picture |
|---|---|
| Backdrop | `p_act2_02_tailor_table`, blurred; the void is flat indigo |
| `floor`, `cutPiece`, `ledge` paperFold, paperBolt | R21 pattern paper cut in pieces; dotted line, curl and fall in code; the bolt is an R21 spool in cream |
| `strip` | Code cloth strip with an R21 pin at each end |
| `boss` Snip and Snap | R27 row 2, pose 1, cut at the screw: each twin is one blade, one coloured handle and his face, arms removed. They hop, lean, jab and lunge by rotation; the wheel is both halves spun about the screw; grey = no colour; angry faces from pose 2; hurt from pose 3. Snap's moustache keeps them apart in silhouette |
| `carry` screw, charm | The R27 screw, cut out |
| `cameo` snipSnapShadows, paperKittens | The twins as flat shadow; the kittens are the brothers' idle outline filled with R21 paper |
| `cameo` countCobweb | Web `acts/cobweb_1`, `_2` |
| `bossWall` webCurtain, door | Code web, cut along a line |

**Later, if anyone draws again:** Snip and Snap at full size (the R27 halves are 1.7x too small for the screen, Madame 1.3x), the brothers clinging to a wall, the iron, one hurt pose for the Dress Form.


---

## 5. Defaults, conflicts and what is not proved

**Defaults I chose where the design is silent**
1. The Pin Hedgehog from design.md is Act II's specialist; design-v3 names no specialist here. Health 24.
2. Zip speed 600 rising to 832; tightrope sags 0.4 s before it drops Button.
3. The tape measure waits for the pair and comes back, so it can never leave without you.
4. Pins of the pin rain stay. A step that disappears would be a third rule in 15 s.
5. The iron is the "under" moment of Level 4; design-v3 asks for one and names none.
6. Landing arenas in Level 5 are about 2.5 screens apart, not 1.5: 1.5 would make a 35 KL climb, half of what 5 minutes needs.
7. Level 5's last light is 2 s before the boss, not 10 to 20: a light further down would be under 40 s from the one before.
8. Landing 1 has no gun lesson; the gun comes at landing 2 (about 1:20), as design-v3 says.
9. Level 6 has a 12 s walk with one harmless lesson. design-v3 gives no approach.
10. Falling in Level 6, and at the four big gaps of Level 4, costs a bell, not the fight or the walk back.
11. The wheel rolls up the fold, flies back and lands on its shadow: design-v3 names the wheel and the ramp, not how they meet.
12. Mid-bosses get a name card only. design-v3 gives a title card text for Level 6 and none for these.
13. Resisted-gun gag: 12 pins in, 3 out.
14. L5 and L6 play the existing tracks faster, to keep design-v3's tempo without new music.

**Open**
- Level 4 runs about 5:05, design-v3 says about 4:30. The set piece starts near 3:50, not 3:30. Six lights at 45 s or more set a floor of about 4:45; going lower means dropping a light. Decide after a played route.
- The tightropes over the drawer are still 36 s from their light. The bell rule softens it; a light between room A and the drawer would break the 45 s rule.

**For the engine team**
- New kinds are in `check/kinds.py` under "Act II": `sag`, `hedgehog`, `tape`, `buttonPool`, `pinRain`, `steamVent`, `feed`, `needle`, `stitcher`, `latchCase`, `cutPiece`, `strip`.
- New fields: `trigAxis: "y"` (Usher wakes by height), `lane` (flies straight), `eyesOnly`, `trigger: "board"` with `oneWayS` on a mover, `hit` and `drawn` on an attack (the hit body may be smaller than the picture), `lanes`, `secondMarkS`, `maxGone`, `neverStrand`, `cuttable`, `landsOn`, `hitsEnemies`, `appearsBy: "phase:2"`, `"phase:3"`, `"phase:3finish"` and `"event:<name>"`, `pitRules` (a list of x ranges where a fall costs a bell and puts the pair back; it replaces `pitRule`), `bodies` on a boss with two hit boxes, `finish` and `finishHintKey`.
- The finish state needs `finishCuts: false`, and `shield.covers: "pair"`: the coloured twin protects the brothers, not the grey twin.
- Screen-filling `dropper` boxes (`loosePins`) are spawn areas, not hurt boxes.

**Checker limits I met**
- It does not see a zip that drops more than about 1.35 KL. Level 4's first zip drops 2.7, so the checker ignores it; it is optional, and the ground below leads on. The two zips that must work drop 0.7.
- It treats a hidden zip or mover as always there. In Levels 4 and 5 a solid wall or lid, not the hidden flag, holds the exit.
- D07 in Level 4 (4.6 flat screens at x 334) is the tape ride: the checker does not count a moving stand.
- R01 in Level 6 is expected: two of its ribbons are awarded, not placed.

**Not proved:** timing of every hazard, the tape ride, the feed dogs, the fights and all durations. Each needs a recorded route in the real engine with no assists.

---

## 6. Review pass: what was wrong and what changed

| Where | Problem | Fix |
|---|---|---|
| L4, L6 | The roll and the wheel were 250 to 260 pt tall and crossed at 900 pt/s. Against the recorded jump a standing player had 0.10 to 0.12 s to press (0.00 to 0.02 s against a square box) | Hit body round, 190 pt: 0.24 s standing, 0.35 s running at it. `act2_src/clear.py` measures it |
| L4 | Madame's arena was 12 KL wide on a fixed 10.4 KL screen: she could stand off screen | 10.3 KL |
| L4 | A fall at the drawer or the pin rain cost a lock-room and 36 s | One bell, put back. The pin rain is now 19 s from its light |
| L4 | Three lock-rooms with the same floor | Open floor, a thread to hold, a tin full of moving buttons |
| L4 | An 11 KL blind drop into the button box | Two steps down |
| L4 | An Usher dived at you on the first zip you must take, and nothing explained zips | Usher gone, hint added |
| L5 | You restarted under the boss and came up inside her | Light and last steps swapped to the left |
| L5 | The fight never used the level's idea, and all three Act II fights ended in "jump the thing crossing the floor" | Spinning arms: hang on the thread and shoot |
| L5 | Four equal landings | Plain floor, a thread, moving cloth, a needle through the middle |
| L5 | Needle, hedgehog and moving floor at once on the third layer | Hedgehog gone |
| L5 | A panel's last stop sat inside the stitch line; the other stitch never mattered | Standing is safe, crossing is timed |
| L6 | The chalk line was 463 pt up, out of Bobbin's reach | 296 pt |
| L6 | The screw lay in the void under the strips | On a strip, and it follows the one nearest you |
| L6 | "Be at the other height" did not dodge the grey lunge: the strips are 130 pt apart, the pair is 250 pt tall | A low and a high blade lane that do |
| L6 | The coloured twin shielded the grey one. design-v3 says he shields **you** | Turned round |
| L6 | The ribbon could not be earned: the first strip fell before the second cut | A second mark 0.4 s after the first |
| L6 | The last pieces under the fold could be cut; the far left was safe from every jab | Fold pieces stay; the jab's lane goes past you |
| L6 | Two Pocket guns | One, as design-v3 says |
| All | About 175 new drawings ordered; cheery hint lines | None ordered; hints dry and short |
