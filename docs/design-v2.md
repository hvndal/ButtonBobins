> **Superseded (Dec 15, 2026).** docs/design-v3.md replaces this file completely.

# Button & Bobbin: The Midnight House — Design v2 (AA, built for iOS)

Dec 15, 2026 · @Herman · reviewed by the 7-person panel (visual director, level designer, combat designer, player psychologist, brand, iOS engineer, animation lead)

**This file overrides the gameplay, level layouts, camera and numbers in design.md and variable-audit.md.** Still valid from design.md: the story, the characters, the five bosses and their personalities, the palette by act, the sound and music direction, the ribbons and unlock. Where the two disagree, this file wins.

## What changed and why

- **Not a runner.** The brothers stop, turn, duck, aim and fight. You move them; nothing moves them for you.
- **Big on screen.** Button stands at 18% of screen height, the pair at 23% with Bobbin riding. The old design had them at 8%. Scale and wonder now come from the giant objects in the background and foreground, not from a tiny hero.
- **Cuphead-level look and polish.** Frame-by-frame inked animation at 24 fps on every character and boss, line boil on everything, painted rooms, title cards, a boss in every level.
- **Vertical climbing.** One level in every act is a climb straight up a tower of objects.
- **Every level has a boss.** 5 main bosses, plus a mid-boss at the end of every stage and climb, so 15 boss fights in all.
- **The world is the level.** Giant objects are not scenery behind the play; you stand on them, climb them, knock them over and throw their parts, the way the old Chip 'n Dale games felt huge.
- **Bobbin Breakaway.** Every so often Bobbin leaps off his brother with a flash and fights alone for a few seconds.
- **Target: a top-tier Steam indie game, built for iOS.** AA polish, not a small mobile app.

## At a glance

- **Genre:** 2D run-and-throw action platformer. Hand-drawn, boss-heavy, tough but fair. iPhone and iPad, landscape. Controller recommended, full touch controls. 2-player co-op with two controllers.
- **Structure:** 5 acts, 3 levels each, always in the same order: a **Stage** (left to right, ends in a mid-boss), a **Climb** (bottom to top, ends in a mid-boss), then the act's **Boss** (one big screen, 3 or 4 phases).
- **Length:** about 3 to 4 hours for a first run with retries, 8 to 10 hours for everything (Gold Reels, all ribbons, Expert mode).
- **The hook:** Button carries, Bobbin rides on his back and throws. Swap them any time, even mid-air. Every hit knocks a bell off Bobbin's scarf.
- **Modes:** Story (more forgiving, boss checkpoints per phase) and Regular. Expert opens after the credits.
- **Price (panel's pick, your call):** Act I free, then one "Open the House" unlock at 9.99 USD, offered on the "Freed!" card after Ol' Crackle and on the house map, never mid-level. No ads, no other purchases.
- **Platforms:** one purchase covers iPhone, iPad and Apple-silicon Mac. Game Center achievements for every ribbon and Gold Reel, iCloud saves, 120 fps on ProMotion screens, the App Store controller-support flag on.
- **Download:** the base app holds Act I and stays under 500 MB. Acts II to V download as On-Demand Resources of up to 512 MB each, the next act fetched ahead. About 2 GB in total.
- **Later:** pitch Apple Arcade with the Act I slice 9 months before launch. Input, UI and saves stay platform-neutral so Steam (Deck Verified) and Switch ports can follow within 6 months; the 1920 x 1080 reference frame is their native size.

## The world is the level

The rule from the Chip 'n Dale box-throwing classic, pushed further: the background and the play are one thing.

1. **No abstract tiles.** Every platform is a real object at real scale: a saucer rim, a spice jar lid, a drawer pull, a fork tine. If you can stand on it, it looks like what it is.
2. **Three depths, all alive.** Behind you, giant objects react to you (a cup rattles when you land near it, a jar's face follows you). In your layer you stand on them. In front, huge soft-focus objects pass across the lens, and some of them swing into your layer as hazards. When a foreground object passes in front of the pair, a shot or a hazard, it fades to 35% opacity, so nothing ever hides the player.
3. **Objects move from background to foreground.** A teapot in the background tips and pours, and the stream becomes a waterfall you cross. A drawer slides out of the wall and becomes the next floor. At least one of these moments in every level.
4. **Everything you see can be used.** Bobbin can throw small parts of the set (buttons, peas, sugar cubes) and Button can push or tip anything his size.
5. **Scale moments.** Once per level, at a night-light, play pauses and the camera pulls back for 2 seconds to show the whole object you have been on (the full dresser, the whole piano), then snaps back. In a Climb it pulls back downward, so you see the drop.
6. **Inside the objects.** Every Stage has one climb at least two screens tall and one stretch where you go inside a background object (the cookie tin, the piano, a hat box).
7. **Climbs grow toward a landmark.** Far layers scroll at 0.3x, so the room's ceiling and the act's landmark get closer as you climb.

## Bobbin Breakaway

Bobbin's coral scarf fills over 35 seconds of fighting (it pauses when no enemy is on screen, and fills twice as fast for 10 s after a lost bell). When it is full he leaps off Button's back with a white flash and a harp glissando, fights alone for 3 seconds, then flips back on.

- **What he does:** zips to the nearest enemy or the boss's coral spot, lands 6 quick strikes at 20 damage (thimble bonk, tail whip), then a scarf-lash finisher for 40: 160 in all. He is safe while away, but a hit on Button still costs a bell.
- **When:** the automatic leap waits until Button is on solid ground, not on a rope or mid-jump, and no attack is mid-warning.
- **The flash:** a 3-frame star burst around Bobbin, never a full-screen flash. Reduce Flashing swaps it for a coral ink splash.
- **What you do:** Button keeps full control and can dodge and jump; there is no flick while Bobbin is away.
- **Own animation set:** leap-off (6 drawings), two strike loops (6 each, reused across targets), return flip (6), about 24 drawings, with the flash, speed lines and sparks as engine effects. Button calls "Bobbin!" as he leaves.
- **Setting:** Automatic Breakaway is on by default. Turned off, the player fires it with the Special button when the scarf is full.

## Opening and replay

- **First launch:** a 6-second inked cold open (Bobbin's Breakaway flash on Ol' Crackle), then the card "Best played with a controller / Touch controls work too," drawn as a 1930s intertitle: ornate frame, film scratches, a hand-inked controller, a projector clatter. Later launches show the card for 1.5 s; any press skips it.
- **Replay any level.** Every cleared level can be played again from the house map, keeping the best time, ribbons and Gold Reel. Bosses can be replayed in any mode.
- **A target to beat.** Each cleared level shows a grade (time, bells kept, style) next to your best, so a replay always has a goal.
- **The house map** is a cutaway dollhouse. Each room lights up when cleared, with its ribbons and Gold Reel hanging on the door. Ribbons that need a move learned later show greyed out.

## How it plays

| Verb | Touch (landscape) | Controller | What it does |
| --- | --- | --- | --- |
| Move | left thumb: floating stick | left stick | Run left or right, stop dead, duck. Push the stick less than 25% to aim without moving. |
| Jump | right thumb: big Jump button, hold for height | A | Variable jump, coyote time, buffered presses. Wall-jump off grip surfaces. |
| Climb | push up on a thread, rope, chain or ladder | stick up | Hang and climb. You can throw while hanging. |
| Flick | Throw button (toggles auto-fire) | X (hold) | Bobbin flicks small sewing buttons, endless supply, 8 directions. |
| Plant | light stick push (under 25%) | LT (hold) | Button plants his feet so the stick aims without moving. |
| Big Throw | 70 pt button, shown only when a pip is full | Y | Costs 1 purr pip. Throws the act's heavy object (matchbox, thimble, soap bar, block, cork). |
| Special | Special button | B | The leader decides: Button's Headbutt dash, or Bobbin's Flutter hover. |
| Pounce | press Jump while over something coral | down + A in the air | Bounce off anything outlined in coral. Each coral pounce adds a purr pip. |
| Swap | Swap button | RB | The brothers change places in a blink, even mid-air. |
| Purr Dash | tap the full purr meter | RT | Costs all 5 pips. A golden charge across the screen, big damage, 1 s safe. |

**Touch layout.** At most 4 buttons in a right-hand arc: Jump 110 pt, Throw 90, Special 80, Swap 70, plus Big Throw when ready. No swipes. Buttons are inked brass discs at 40% opacity inside the safe area, resizable and movable, and they hide when a controller connects. Controller prompts use the system's own button symbols, and the game pauses if a controller disconnects.

**Teaching without text.** Each verb is first needed in a safe spot. A chalk glyph drawn into the set appears only after 2 failed tries.

**Health.** Three silver bells hang on Bobbin's scarf. Each hit knocks one off with a jingle and gives 1.2 s of safety (the pair flickers). Lose all three and you restart: at the last night-light in Stages and Climbs, at the start of the fight for bosses (Story mode: at the start of the phase). Assist adds a fourth bell.

**The rider.** Bobbin always rides and throws; Button always carries and moves. Swapping changes who is on the bottom: Button leading gives the Headbutt dash and heavy pushes; Bobbin leading is lighter, gives the Flutter and slips through gaps. The thrown attack stays the same, so swapping is a movement choice, never a damage choice.

**Brother Toss (from Level 11).** With empty hands, Button throws Bobbin straight up to grab a high ledge, then hauls himself up by the scarf. Used mostly in Climbs.

**The Hush, now.** It never chases you in Stages; there it greys out parts of the set that you restore with cogs. It rises from below only in two Climbs, Level 2 and Level 8, at a speed steady play stays ahead of. The other Climbs end on set pieces of their own. In boss fights it is the boss's colour: drained areas of the arena are hazards until you hit the boss's coral spot.

**Purr meter.** 5 pips shown as a small purring cat face beside the bells. Pips fill from damage dealt (1 pip per 200 damage) and from coral pounces (1 pip each).

**Night-lights.** Checkpoints in Stages and Climbs, every 45 to 75 seconds of play. No checkpoints inside a regular-mode boss fight.

**After a fall.** The death card shows a strip of film with a marker for how far you got (phase marks for bosses) and one icon for the attack that hit you. "Try again" is already selected, so one press restarts in under a second. If iOS sends the game to the background, it pauses on that frame and resumes there; a phone call never costs a boss run.

## Visual direction: the Cuphead bar

The palette, the two-layer rule (inked cels in front, painted gouache behind), the film grain and the 1930s Technicolor storybook look all stay. What rises is the production bar.

1. **Frame-by-frame animation.** Every character, enemy and boss is drawn frame by frame at 24 fps, with no puppet rigs on faces or bodies. Heroes animate on ones for run, jump, attacks and Breakaway, on twos for everything else. About 22 hero animations (idle, run, start, stop, duck, jump, fall, land, wall-slide, wall-jump, climb, hang-throw, flick, big throw, headbutt, flutter, pounce, hit, swap, victory, death, intro), 6 to 10 drawings each, about 450 drawings. Bobbin is a separate layer pinned to an anchor on every Button drawing, so his 8 flick directions don't multiply Button's drawings.
2. **Line boil.** Drawn 3-frame boil on hero and boss idles; everywhere else a shader wobble on the ink layer.
3. **Big characters, bigger world.** Heroes at 18 to 23% of screen height. A teacup still fills half the screen behind them, and foreground objects pass huge and soft across the lens. The kittens are never the biggest thing in frame.
4. **Bosses are stars.** Each main boss fills 50 to 70% of the screen, has 3 to 4 phases with a new drawing set per phase, an intro, a taunt, 4 to 6 attacks, a hurt reaction and a defeat animation. Mechanical bosses (toaster, gramophone, Mangle, Ladle, Pendulum) move drawn rigid parts in the engine; their faces, hands and squash are drawn frame by frame. Budget: main boss about 300 drawings, mid-boss about 80, enemy about 30.
5. **Painted at full size.** Backgrounds painted at 2160 tall in 4 to 6 parallax layers, shipped at 1440 tall on iPad and 1080 on iPhone (far layers at half), streamed as 1024-wide strips.
6. **Every screen is a cartoon.** Title card before every level, iris-in and iris-out, a "Freed!" card after every boss, menus drawn as a 1930s cinema programme.
7. **Readability.** The play layer sits 20% darker and less saturated than the inked heroes, enemies and shots. Only things that hurt use hazard red with a thick black outline. Coral means pounce or weak spot, and coral cues also carry a stitched-dash pattern so they read without colour.

**Honest scope note.** This bar is set by hand-drawn animation: about 3,500 finished drawings. One freelance animator at 15 to 20 drawings a day needs 9 to 12 months, at 20 to 40 USD a drawing (roughly 70,000 to 140,000 USD). Drawings are made in Adobe Animate from Fresco roughs. The AI-generated sheets made so far set the style; AI tools are for roughs, timing tests and background paintovers, not final frames, because line weight drifts between frames. Claude Code builds the game, systems and levels around placeholder art and swaps final sheets in as they arrive.

## Production plan

1. **Vertical slice first (about 10 weeks):** Levels 1 and 3 with final heroes, Old Sack, Ol' Crackle and 3 enemies, about 900 drawings. Nothing else gets drawn until the slice holds its frame rate on an iPhone 12 and passes playtests.
2. **Then one act at a time,** Stage, Climb, Boss, with playtests at the end of each act.
3. **Engine check in the slice.** Build on SpriteKit behind a thin renderer layer. Measure texture memory with real boss sheets in the slice. If SpriteKit holds compressed (ASTC) textures inside the memory budget below, keep it; if not, swap in a small custom Metal 2D renderer before Act II.

## Spec v2 (numbers)

Units are points in a 1920 × 1080 reference frame. The height is fixed at 1080 on every device; wider iPhones show more width. These numbers replace parts 07, 08 and 10 of variable-audit.md and every "auto-run" value there.

**Size**
- Button standing: 195 tall (18% of screen height). Bobbin standing alone: 150. Pair with Bobbin riding: 250 (23%).
- Collision box: 70% of the drawn width, 85% of the drawn height. Ducking halves the height.
- Art is authored at 1080 tall and ships at 0.75x on iPhone in compressed (ASTC) atlases, one atlas set per boss phase.

**Memory and frame rate**
- Floor device: iPhone 12 (A14, 4 GB). At most 700 MB of textures resident: heroes 40 MB, the current boss phase 80 MB plus the next phase preloading, backgrounds 150 MB.
- A death never unloads textures, so Try again stays under 1 s.
- 120 fps on ProMotion screens (each 24 fps drawing holds exactly 5 refreshes), 60 fps elsewhere and when the device runs hot.

**Ground movement**
- Top speed 520 per second. Reaches it in 0.08 s, stops in 0.06 s. Turning is instant.
- Ducking stops movement. Bobbin leading: 0.9x speed, fits gaps 160 tall.

**Jump**
- Full jump: 340 high, 0.40 s to the top. Short tap: 140 high.
- Fall speed capped at 1,400 per second. Coyote time 0.10 s. Jump buffer 0.12 s.
- Air control: full; changing direction in the air takes 0.10 s.

**Walls and climbing**
- Grip surfaces (cloth, cork, rope, wood edged with coral stitching) allow wall-slide at 180 per second and wall-jump: 300 up, 260 away.
- Climbing threads, ropes and chains: 280 per second up, 360 down. Throwing while hanging is allowed; jumping off a rope goes 250 up.
- One-way platforms: drop through with down plus Jump.

**Specials**
- Headbutt: a 300-long dash in 0.20 s, breaks crusts and webs, 12 damage, 0.6 s cooldown, usable once in the air.
- Flutter: 0.45 s hover that also lifts 120, once per jump.
- Pounce: bounce of 260 off coral-outlined things.

**Throwing**
- Flick: 7 shots a second, 4 damage each, flies 1,600 per second, crosses the whole screen.
- Big Throw: 50 damage, plus the act object's own effect.
- Purr Dash: 300 damage, 1.0 s safe.
- Bobbin Breakaway: 160 damage over 3 s.

**Health and failure**
- 3 bells (4 with assist). 1.2 s of safety after a hit. Restart loads in under 1 s.

**Camera**
- Stages: follow with a look-ahead of 260 toward where you face, eased over 0.4 s. Vertical deadzone of 120 above and below.
- Climbs: horizontal position locked to the shaft. The pair sits 40% up from the bottom, so you see more above than below. Shafts are 1,500 to 1,920 wide.
- Bosses: one fixed screen per phase, no zoom-out. Scrolling phases move at a set speed with the pair kept at 35% from the left.

**Bosses (total health across all phases)**
- Main: Ol' Crackle 2,100 · Snip and Snap 2,400 (split between them) · the Mangle 2,700 · Maestro Vox 3,000 · Count Cobweb 3,900.
- Mid-bosses: 600 to 900.
- Real damage rate while dodging is about 20 a second (flick at half uptime plus pips and Breakaway), so clean fights run 1:45, 2:00, 2:15, 2:30 and 3:15.
- Phase split: 3-phase bosses 35/35/30% of health, 4-phase bosses 25% each.
- Every attack holds a readable pose and a sound sting before it lands: at least 0.8 s in Acts I and II, 0.65 s in Act III, 0.5 s in Acts IV and V. At most 3 threats at once in Acts I and II, 4 in Act III, 5 in Acts IV and V.

**The Hush in Climbs**
- Rises at 70 per second in the last third; a steady climb averages about 110. Contact costs a bell and pushes you up 200.

**Difficulty**
- Story mode: boss health 75%, phase checkpoints, Hush 70% speed, Breakaway every 25 s. It reaches the true ending and every story scene; only ribbons and Gold Reels need Regular. It is never labelled "easy."
- Expert (after credits): warning time 0.4 s, boss health 125%, Breakaway every 50 s, no night-lights in Stages.
- Options: reduce flashing (Breakaway, lightning), still line boil, toggle or hold for Throw, aim assist on touch, captions for Button's calls.

## The 15 levels

| # | Title | Type | Room | New idea | Ends with |
| --- | --- | --- | --- | --- | --- |
| 1 | Shelf Life | Stage | Kitchen dresser | Move, jump, flick, pounce; the matchbox | Mid-boss: Old Sack the flour sack |
| 2 | Sink or Swim | Climb | Sink and tiled wall | Swap, Headbutt, Flutter; wall-jump | Mid-boss: the Ladle on the tap |
| 3 | Toast of the Town | Boss | Countertop and stove | Big Throw and Purr Dash | Boss: Ol' Crackle |
| 4 | Pins and Needles | Stage | Sewing table | Thread zip lines and tightropes; the thimble | Mid-boss: Madame Pincushion |
| 5 | Spool Run | Climb | Thread rack and sewing machine | Spinning spools; climbing thread | Mid-boss: the Dress Form |
| 6 | Cut It Out | Boss | Pattern paper | Floor cut away under you | Boss: Snip and Snap |
| 7 | Rubber Duck Regatta | Stage | Bathtub | Riding and shooting from Admiral Quack; the soap bar | Mid-boss: Captain Loofah |
| 8 | Down the Drain | Climb | Inside the pipes | Light: a match holds back the Hush | Mid-boss: the Silverfish Queen |
| 9 | Spin Cycle | Boss | Laundry | Rotating floors | Boss: the Mangle |
| 10 | Keys to the Kingdom | Stage | Parlour piano | Keys that play and move on the beat; the block | Mid-boss: Tempo the metronome |
| 11 | Toy Box Brigade | Climb | Toy shelf and dollhouse | Brother Toss | Mid-boss: Jack Sprang the jack-in-the-box |
| 12 | The Maestro | Boss | Gramophone | The record sets the physics | Boss: Maestro Vox |
| 13 | Attic Storm | Stage | Attic | Lightning reveals and wind lanes | Duel: Count Cobweb takes Bobbin |
| 14 | Clockworks | Climb | Inside Old Tock | Button alone, then reunited | Mid-boss: the Pendulum |
| 15 | Midnight Forever | Boss | Old Tock's face | The cork; friends answer your throws | Final boss: Count Cobweb |

## Level scripts

Each script gives the story beat, the layout, four steps of play (introduce, develop, twist, finale) with the set piece where a background object enters your layer, the fight that ends it, and the three Lost Ribbons. Length is play time without deaths.

Ribbon rules: in Acts I to III, one ribbon per level needs a move learned later. Each Climb hides one ribbon behind a coral target only a Bobbin Breakaway can hit. Boss ribbons: no bells lost, Expert, and one arena trick per boss.

### Act I · The Kitchen

#### Level 1 · Shelf Life (Stage)
*Kitchen dresser · about 4 minutes · 112 BPM swing*

**Story.** The 30 s opening film shrinks the brothers, wakes Mrs. Brewster and shows the Count stealing the key. Her steam key points up the dresser.

**Layout.** Left to right along three dresser shelves joined by drawer-pull ladders. Cups as tall as the pair, plates as walls.

**Play.** 1, Introduce: move, stop and jump between saucers; a sleepy Dust Bunny teaches the flick. 2, Develop: Moth Ushers swoop in arcs, so you plant and aim up; coral sugar crusts teach the pounce and give the first purr pips. 3, Twist: teacups swing from hooks on the beat as moving platforms while bunnies roll below. 4, Finale (set piece): the giant teapot in the background tips over. Its spout swings down as a bridge, its pour becomes a waterfall you climb past on stacked saucers, and its lid rolls along the shelf as a moving wall you duck. Scale moment: the whole dresser.

**Mid-boss: Old Sack.** A webbed flour sack slumped at the end of the shelf. He heaves flour clouds that hang in the air (dodge under), and burps out Dust Bunnies. One phase, 600 health. Freed, he shakes off the web and sneezes you down to the sink.

**Ribbons.** On top of the highest swinging cup (jump from its handle on the beat). Inside the cookie tin (pounce the lid twice). Behind the spice rack (Bobbin's thin gap, after Level 2).

#### Level 2 · Sink or Swim (Climb)
*Sink to window ledge · about 4.5 minutes · 96 BPM Hawaiian swing*

**Story.** The water goes down the plughole, but grey suds rise with the Hush in them. The only way out is up.

**Layout.** One tall shaft: the dish rack, then the tiled wall, then the tap, then the windowsill.

**Play.** 1, Introduce: Swap unlocks. Button's Headbutt breaks burnt crusts, Bobbin's Flutter crosses wide gaps. Plates in the rack are grip surfaces for wall-jumps. 2, Develop: soap bubbles rise as lifts; forks jab out of the rack on the beat. 3, Twist: tiles crack and fall when you land; swap mid-air to Headbutt through the cracked ones. 4, Finale: the grey suds rise from below at 70 a second while drips fall from above, all the way to the tap.

**Mid-boss: the Ladle.** The webbed ladle that pulled the plug, hanging off the tap. It swings like a bell, scoops suds and flings them in an arc, then slams the tap handle to send a jet of water across the ledge. One phase, 650 health. Freed, it bows and becomes a bridge to the counter.

**Ribbons.** Under the upturned sponge (Headbutt it). In a wine glass on the sill (Flutter to its rim). Behind the soap dish (wall-jump up the back of the rack).

#### Level 3 · Toast of the Town (Boss)
*Countertop and stove · about 1:45 per clean fight · 140 BPM hot jazz*

**Before the fight.** A 60 s warm-up path along the counter teaches the Big Throw (matchbox) and lets you fill the purr meter for your first Purr Dash.

**Boss: Ol' Crackle.** The chrome toaster guarding the dumbwaiter, 2,100 health. Title card "Ol' Crackle in Burnt to a Crisp."
- **Phase 1, Popping Mad (one screen).** He stomps side to side firing toast in arcs; shadows show where they land. Hot crumbs skid across the floor. His slots gape after each volley: a Big Throw into a slot jams him for big damage.
- **Phase 2, Hot Pursuit (scrolling).** He hops backward along the counter and you ride the rolling egg timer after him, shooting while you ride. His plug cord whips low across the counter: jump it.
- **Phase 3, The Lever (one screen, the stove).** He rises on toast-rack legs. Stomps shake egg cups up as springboards; ride one up to Headbutt the web knots off his lever. Last hit drops the lever, a perfect slice pops up, "Freed!"

**After.** Crackle pops the brothers into the dumbwaiter and hauls them up.

**Ribbons.** No bells lost, Expert, and one arena trick (jam all three slots in one volley).

### Act II · The Sewing Room

#### Level 4 · Pins and Needles (Stage)
*Sewing table · about 4.5 minutes · 120 BPM foxtrot*

**Story.** The dumbwaiter opens onto a sewing table under a mustard lamp. Pins stand like a forest.

**Layout.** Left to right across fabric hills, with threads strung between spools above.

**Play.** 1, Introduce: zip down threads hanging from the thimble (the act's heavy object), which you can also throw. 2, Develop: tightrope threads only Bobbin can walk while leading; Button falls through. 3, Twist: pins fall from a tipped pin tin in waves, sticking into the floor as new platforms. 4, Finale: the Hush drags a fabric sheet from the left and the pins fall faster.

**Mid-boss: Madame Pincushion.** A tomato pincushion in a lace collar. She rains pins in fan patterns, rolls across the floor and throws her strawberry charm like a yo-yo. One phase, 700 health. Freed, she pins a thread to the sewing machine as a zip line.

**Ribbons.** At the end of the highest thread (Flutter at its tip). Inside the button box (Headbutt it open). Under the tape measure (pounce its button to reel it in).

#### Level 5 · Spool Run (Climb)
*Thread rack and sewing machine · about 5 minutes · 132 BPM swing*

**Story.** The way up is the tall thread rack beside the sewing machine, then the machine itself.

**Layout.** One tall shaft. Spools on pegs, then the machine's body, then the arm and the spool on top.

**Play.** 1, Introduce: climbing thread hanging between spools; throw while hanging. 2, Develop: spools spin when you stand on them and carry you sideways; ride them to the next peg. 3, Twist: the machine starts: the needle hammers down on the beat, the belt wheel turns into a moving ladder. 4, Finale (set piece): the needle stitches up the shaft wall; ride the fabric it pulls up and stay off the stitch line.

**Mid-boss: the Dress Form.** The hushed tailor's dummy climbs the outside of the shaft after you, then turns to fight at the top. She swings her measuring-tape arms, drops dressmaking pins and lunges headless. One phase, 750 health. Freed, she lifts the brothers onto the pattern paper.

**Ribbons.** Inside the bobbin case (Bobbin leading through the hatch). On the top peg (wall-jump the rack's back edge). In the oil can (Big Throw to knock it over).

#### Level 6 · Cut It Out (Boss)
*Pattern paper · about 2:00 per clean fight · 150 BPM tango*

**Boss: Snip and Snap.** Twin shears who argue, 2,400 health split between them. Title card "Snip and Snap in A Cut Above."
- **Phase 1, Sibling Rivalry.** They snip lines across the paper floor in turns; the cut piece drops away a beat later. Whoever you damage more gets angrier and faster.
- **Phase 2, Scissor Kick.** They lock together and spin across the screen like a wheel, then split to cut you off from both sides.
- **Phase 3, Odd One Out.** One is hushed and grey. The other begs for help: hit the grey one only, while the coloured one shields you once per cycle. Finish by Big Throwing their own loose screw back at the hinge.

**After.** The freed shears snip a door in the wall to the bathroom.

**Ribbons.** No bells lost, Expert, and one arena trick.

### Act III · The Waterworks

#### Level 7 · Rubber Duck Regatta (Stage)
*Bathtub · about 4.5 minutes · 104 BPM calypso*

**Story.** Admiral Quack, a rubber duck, offers a ride across the tub.

**Layout.** Left to right on water. You ride Admiral Quack for most of it: he moves only while you push from his back, so you can stop and fight.

**Play.** 1, Introduce: the soap bar arrives; thrown, it skids across water and knocks things over. 2, Develop: sponge islands, bubbles you shoot to pop for purr pips, Silverfish leaping over the duck. 3, Twist: the tap drips on the beat, and each drop sends a wave that lifts and drops the duck. 4, Finale (set piece): the plug chain is yanked, the tub tilts, and you climb the chain links over the whirlpool.

**Mid-boss: Captain Loofah.** A pirate loofah on a toothbrush raft. He fires soap-bubble cannonballs and swings the brush like a club. One phase, 750 health. Freed, he points you to the drain cover.

**Ribbons.** Inside the shampoo cap (soap bar to knock it open). On the hanging towel (wall-jump off the tub edge). Behind the bath plug chain (climb it).

#### Level 8 · Down the Drain (Climb)
*Inside the pipes · about 5 minutes · 88 BPM slow blues*

**Story.** In the dark pipes the brothers learn the Hush is afraid of light. They climb up through the house's plumbing.

**Layout.** A tall, dark shaft of pipes rising toward the laundry. Lit matches give a ring of light.

**Play.** 1, Introduce: pick up a lit match; carried overhead it lights a ring around the pair and lights wicks. It burns for 30 s. 2, Develop: steam vents puff on the beat to lift you; Silverfish swarm out of the dark and flee the light. 3, Twist: the pipe-organ section: pipes rise and fall as platforms to the music. 4, Finale: the Hush rises below; keep a match lit and climb.

**Mid-boss: the Silverfish Queen.** A long, armoured silverfish curled around a pipe junction, who hates light. She lunges from the dark, sheds scales as bouncing shots and curls around the shaft. Hit her when your match lights her coral belly. One phase, 800 health. Freed, she shows the way out of the pipes.

**Ribbons.** In the U-bend (drop down a side pipe with a match). Above the boiler (Flutter on a steam puff). Inside a valve wheel (Headbutt it to spin it open).

#### Level 9 · Spin Cycle (Boss)
*Laundry · about 2:15 per clean fight · 128 BPM hot jazz*

**Boss: the Mangle.** A hand-cranked wringer washer, 2,700 health. Title card "The Mangle in Wrung Out."
- **Phase 1, Wash.** Inside the drum: the floor rotates slowly while soap suds fly and socks swim at you.
- **Phase 2, Rinse.** He floods the floor; you fight from floating clothes pegs while he squirts jets from his hose.
- **Phase 3, Wring.** His rollers pull at you; stay out of them while you hit the coral crank handle.

**After.** He hears Old Tock miss a chime: the night is slowing. He wrings a sheet into a rope ladder up the laundry chute.

**Ribbons.** No bells lost, Expert, and one arena trick.

### Act IV · The Parlour and Nursery

#### Level 10 · Keys to the Kingdom (Stage)
*Parlour piano · about 5 minutes · 120 BPM ragtime*

**Story.** The music room. Tin soldiers march on the piano lid.

**Layout.** Left to right along the keyboard, inside the open lid, then along the music stand.

**Play.** 1, Introduce: the wooden block arrives; thrown, it stacks into steps. Keys you land on play a note and sink. 2, Develop: Tin Soldiers fire cork pellets in lines; pounce their wind-up keys. 3, Twist: inside the piano, hammers strike the strings on the beat as moving platforms. 4, Finale (set piece): the player-piano roll drops from the top of the frame; climb through its punched holes on the beat.

**Mid-boss: Tempo.** A metronome who sets the speed of the fight. His arm swings faster each round and everything else in the room follows his tempo. One phase, 800 health. Freed, he slows to a calm beat and lets you pass.

**Ribbons.** On the candlestick (wall-jump up the music stand). Under the sustain pedal (pounce it). Inside the sheet music (Bobbin through the fold).

#### Level 11 · Toy Box Brigade (Climb)
*Toy shelf and dollhouse · about 5.5 minutes · 116 BPM march*

**Story.** The nursery's tall toy shelf, and a dollhouse built into it. The Count's tin army holds the top.

**Layout.** One tall shaft up the shelf, with the dollhouse's three floors in the middle.

**Play.** 1, Introduce: Brother Toss: Button throws Bobbin up to a ledge he cannot reach, then climbs his scarf. 2, Develop: block towers you shoot down to make steps; Tin Soldiers fire down from above. 3, Twist: the dollhouse minute: three floors where everything is their size again, a quiet room with no enemies and a music box. 4, Finale (set piece): the tin cannon fires into the shelf wall; climb the lodged cannonballs under fire.

**Mid-boss: Jack Sprang.** A jack-in-the-box who pops out of different boxes on the shelf, throws spring-loaded punches and bounces off the walls. One phase, 850 health. Freed, he springs you up to the gramophone.

**Ribbons.** In the dollhouse attic (Brother Toss through the chimney). On the top of the rocking horse (pounce its mane). Inside the toy drum (Big Throw a block onto it).

#### Level 12 · The Maestro (Boss)
*Gramophone · about 2:30 per clean fight · 100 to 160 BPM, changing*

**Boss: Maestro Vox.** A grand gramophone with a horn for a mouth, 3,000 health. Title card "Maestro Vox in Play It Again."
- **Phase 1, Overture.** You fight on the spinning record. Sound waves from his horn fly as visible rings; jump through the gaps.
- **Phase 2, Scratch.** He scratches the record: gravity and speed change with the music. Slow songs mean floaty jumps, fast songs mean heavy ones.
- **Phase 3, Encore.** He plays all his old records at once; the floor is a stack of spinning discs at different speeds. Hit the coral needle.

**After.** The freed gramophone plays a lullaby and the tin army falls asleep.

**Ribbons.** No bells lost, Expert, and one arena trick.

### Act V · The Attic and the Clock

#### Level 13 · Attic Storm (Stage)
*Attic · about 5 minutes · 136 BPM stormy swing*

**Story.** Rain on the roof, lightning through the window. The Count waits at the far end.

**Layout.** Left to right across trunks, hat boxes and rafters.

**Play.** 1, Introduce: the dark: lightning flashes show the next few platforms for a moment. 2, Develop: wind lanes through broken panes push you sideways and carry your throws. 3, Twist (set piece): lightning topples the background wardrobe across the rafters and it becomes the floor; its flapping doors are wind lanes. 4, Finale: ride the wind-blown rocking horse across the flooded trunks to the Count.

**Duel: Count Cobweb.** The first fight with the Count, 850 health. He fights with flourish, then wins whatever you do: at 0 health he bows, catches Bobbin in a web and carries him up into Old Tock.

**Ribbons.** In the hat box (Headbutt the lid off). On the weathervane outside (wind lane jump). Behind the old portrait (Headbutt through the canvas).

#### Level 14 · Clockworks (Climb)
*Inside Old Tock · about 6 minutes · tempo follows the tick*

**Story.** Button climbs alone into the clock to save his brother.

**Layout.** One tall shaft through the clock's gears, springs and weights.

**Play.** 1, Introduce: Button alone, no Bobbin, no flick, only the Headbutt. Gears turn on the tick as moving platforms. 2, Develop: the reunion is playable: Button tugs Bobbin free by the scarf, and Bobbin's first flick fires by itself to save Button. Flick, swap and Brother Toss all return. 3, Twist: springs coil and fire on the tick; escapement teeth snap. 4, Finale: time runs backward for 30 s, everything moves in reverse, and the Hush falls back down instead of rising.

**Mid-boss: the Pendulum.** The clock's great weight, swinging across the shaft, with webbed cogs throwing teeth. One phase, 900 health. Freed, it swings the brothers up onto the clock face.

**Ribbons.** Inside the chime hammer (pounce it). On the winding drum (climb its chain). Behind the moon dial (Bobbin through the gap).

#### Level 15 · Midnight Forever (Boss)
*Old Tock's face · about 3:15 per clean fight · 120 BPM, the four themes braided*

**Final boss: Count Cobweb.** On the face of Old Tock at one second to midnight, 3,900 health. Title card "Count Cobweb in Midnight Forever."
- **Phase 1, The Waltz.** He dances across the clock face in his cape, throwing webs that stick to the floor as hazards.
- **Phase 2, The Web.** He spins a giant web across the screen; climb its threads while he drops from above. The cork arrives here as your Big Throw.
- **Phase 3, The Friends.** Every freed boss answers your Big Throws with a help move: Crackle fires toast, Snip and Snap cut his threads, the Mangle wrings his web, Maestro Vox stuns him with a chord.
- **Phase 4, One Second.** The hands move. Climb the minute hand as it sweeps while he holds the key; the last hit knocks the key loose, and you wind the clock.

**Ending.** Unchanged from design.md: dawn, colour returns, the Count is shown the corner the broom never reaches.

**Ribbons.** No bells lost, Expert, and one arena trick.
