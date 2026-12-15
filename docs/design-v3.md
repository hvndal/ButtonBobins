# Button & Bobbin: The Midnight House — Design v3

Dec 15, 2026 · @Herman · closes the design network: market, psychology, weapons, movement, effects, cosmetics, story, immersion and bosses, two rounds each, decided by the game director.

**This file replaces design-v2.md.** It also overrides the gameplay, numbers, camera, money model and level layouts in design.md and variable-audit.md. Still valid from design.md: the characters' looks and voices, Mrs. Brewster, Old Tock, the nature of the Hush, the palette by act, and the sound and music direction. Where they disagree, this file wins. The research behind every decision is in /mnt/project-files/button-and-bobbin/research/ (BRIEF.md, r1-*.md, r2-*.md).

## What changed since v2

- **Bobbin's arsenal.** 10 household guns at launch, one found in every Stage and Climb, plus a secret eleventh. Each is twice as strong against every common enemy of its home level. Four more arrive in free updates. Pickups work like Contra; a loadout for bosses works like Cuphead.
- **Hands and rig.** Guns hang on the rig between the brothers and fire on Throw. Room objects are picked up and thrown by hand. The Big Throw button is gone: Y (a double tap of Throw on touch) fires the gun's EX for 1 purr pip.
- **Movement nailed.** The Headbutt becomes a true dash with a 0.10 s dodge window and a Close Shave reward. Falls are faster, corners forgive, cats scramble up cloth and mantle onto ledges. Touch stays at 4 buttons and no swipes.
- **Effects spec.** Hit-stop, shake, smears, impact frames and haptics, named and numbered, with a readability budget for phones.
- **Bosses upgraded.** Every main boss has a hook, a rule-break and a Freed! transformation. Every mid-boss turns at 50%. Boss health rises 15% to match the guns.
- **Story overhaul.** Same characters and acts. A comic dare starts the night, the mother cat greys act by act, the Count becomes Bobbin's mirror, the guns are thank-you gifts, and the ending gives the Count a roof.
- **The world answers back.** One ruler for scale, surfaces as verbs, a weight ladder, two-scale sound, and named signature object moments in every level.
- **Money.** The same 9.99 USD unlock. Cosmetics are now allowed: drawn rides, outfit pairs, weapon looks and trails at fixed prices, sold only to unlock owners, with 18 more items earned by play. Four free updates in year one.
- **Motivation.** Takes, an exact progress bar with a best-take ghost, Rehearsal for long bosses, blooper reels, grades, Shorts and a living house map.

## At a glance

- **Genre:** 2D run-and-gun action platformer. Hand-drawn, boss-heavy, tough but fair. You stop, aim, duck and fight; nothing moves the brothers for you. Landscape on iPhone, iPad and Apple-silicon Mac. Controller recommended, full touch controls. 2-player co-op with two controllers.
- **Structure:** 5 acts of 3 levels, always a **Stage** (left to right, ends in a mid-boss), a **Climb** (bottom to top, ends in a mid-boss) and the act's **Boss** (3 or 4 phases). 15 boss fights in all.
- **Length:** 3 to 4 hours for a first run with retries; 8 to 10 hours for everything.
- **The hook:** Button carries, Bobbin rides and fires. Swap any time, even mid-air. Every hit knocks a bell off Bobbin's scarf. Every Stage and Climb hands Bobbin a new gun made from that room.
- **Modes:** Story (never labelled easy) and Regular; Expert after the credits; Rehearsal for any boss phase you have reached; Boss Rush and Encores in free updates.
- **Price and model:** Act I free (3 levels, 2 guns, Ol' Crackle). **"Open the House", 9.99 USD**, one Universal Purchase for iPhone, iPad and Mac: Acts II to V, every free update, and the Sunday Best outfit pair. 5.99 USD in launch week (40% off); 4.99 USD on the anniversary and at Lunar New Year (50% off). Cosmetics from 0.99 to 5.99 USD (14.99 for the complete launch wardrobe), sold only to unlock owners. No ads, coins, currency, random items, timers, energy or dailies.
- **Platforms:** Game Center achievements for every ribbon and Gold Reel, friends-only leaderboards, iCloud saves, 120 fps on ProMotion, the App Store controller-support flag.
- **Download:** base app with Act I under 500 MB; Acts II to V as On-Demand Resources up to 512 MB each, the next act fetched ahead. About 2 GB in total.
- **Target:** 50,000 USD gross a month on iOS. Steam (Deck Verified) and Switch ports can follow within 6 months; Apple Arcade is the fallback if the launch is not featured.

## The 50,000 USD a month benchmark

**The bar.** 50,000 USD gross is about 42,500 USD net at Apple's 15% small-business rate. At an 8.00 USD average unlock (regional prices and sales) and 5% conversion of free players, that is about 4,500 unlocks and 90,000 downloads a month, 3,000 a day, every month.

**Who is above and below it.** Dead Cells mobile (8.99 USD, 5 million units, roughly 400,000 USD a month on average), Balatro mobile (9.99 USD, 4.4 million USD in its first 2 months), Bloons TD 6 (6.99 USD plus cosmetics, 100,000 to 147,000 USD a week in the US alone) and Alto's Odyssey (4.99 USD, 1 million USD in 8 months) sit above it. Grimvalor, a premium action game with 4.83 stars, peaks near it. Every game above the line had heavy Apple featuring plus a tail after launch: updates, awards, China, Arcade or cosmetics. Super Mario Run shows the risk of a lone unlock: most of its money came in the first weeks.

### Checklist

"Have" means this design covers it; it still has to be built and proved.

| Item | Status | What closes it |
| --- | --- | --- |
| Hook in the first 90 s | Have | In control within 45 s of the first tap; the Pepper Mill in hand at 1:00 of Level 1. |
| Touch controls | Partly | Designed below. Launch gate: 70% of touch-only testers clear Level 1 in 3 tries or fewer; up+Special misfires under 5%. |
| Content length | Have | 3 to 4 hours, 8 to 10 for everything, matching Grimvalor and Oddmar. |
| Combat and movement feel | Have | Specced in full below; proved in the vertical slice. |
| Weapons | Have | 11 at launch, 4 more in updates; the screenshot, the trailer and a replay reason. |
| Boss spectacle | Have | 5 main bosses with hooks and transformations, 10 mid-bosses with turns. |
| Feeling tiny | Have | The world-is-the-level rules and signature object moments. |
| Story | Have | Overhauled below. |
| Replay | Have | Grades, 45 ribbons, Gold Reels, Pocket loadouts, Rehearsal; Boss Rush and Encores in updates; friends-only boards. |
| Cosmetics | Have | Drawn, reactive, fixed-price items; earned prestige items no one can buy. |
| Photo Mode and sharing | Have | Free Photo Mode, 8 s Freed! clips, blooper reels and lobby-card frames. |
| Store page and App Preview | Partly | Scripted (see Effects); needs real capture from the slice. |
| Year-one updates | Partly | Four planned below; each still needs its own level design. |
| Apple featuring | Partly | File the Featuring Nomination 3 months before launch and before each update; lead with the hand-drawn process. |
| Localization | Partly | 7 languages at launch; Traditional Chinese in Update 3. |
| Community | Missing | From month −9: a weekly 15 s animation test (pencil, ink, colour) on X, TikTok and Instagram; a Discord; a 500-player TestFlight. |
| Creators and press | Missing | 200 keys, embargo on the launch trailer. |
| Funnel numbers | Missing | Private, aggregate counts of Act I clears and unlocks; no third-party tracking. |
| China | Missing | Needs a publisher and a game licence (ISBN); it gave Dead Cells and Cultist Simulator their biggest lifts. |
| Co-op, accessibility, Mac, controller | Have | Already at or above the benchmarks. |

### The revenue path

**A quiet month after launch:** 4,500 unlocks × 8.00 USD = 36,000 USD. A quarter of new owners spend about 7 USD on cosmetics (about 7,900 USD), and 2 to 3% of earlier owners buy each new set (about 3,000 USD), so cosmetics bring about 11,000 USD. **About 47,000 USD gross.** Update months reach 55,000 to 60,000 USD.

| Month | What ships | Gross estimate |
| --- | --- | --- |
| −9 | Weekly art posts, Discord, TestFlight; Arcade and publisher pitches with the slice | 0 |
| −3 | Featuring Nomination, pre-orders, press kit | 0 |
| 1 | Featured launch: 15 levels, 11 guns, 3 cosmetic sets. About 400,000 downloads, 18,000 unlocks | about 175,000 |
| 3 | Update 1: Boss Rush (all 15 bosses, free loadout), the Snip Blade, a set | about 55,000 |
| 5 | Update 2, Hush Night: Encores (remixed levels with fixed loadouts), the Bubble Pipe, an event set | about 55,000 |
| 7 | Update 3, Lantern Night: Traditional Chinese, the Firecracker String, a set, a 50% sale | about 60,000 |
| 11 | Update 4, The Cellar: a free mini Act VI (a Stage, then the Broom as boss), the Corkscrew Drill, a set | about 60,000 |
| 12 | Anniversary sale | 50,000 to 70,000 |

**Year one: about 650,000 USD gross, 54,000 USD a month on average.** The 50,000 USD bar is reached on average only with a featured launch and all four updates; quiet months sit near 47,000.

**Risks.** No launch feature cuts every line by about 60%; Apple Arcade is the fallback (it pays up front, allows no purchases, so every cosmetic also has an earn rule). At 3% conversion the game needs 150,000 downloads a month. Touch reviews under 4.5 stars hurt featuring and conversion. Each update needs about 35 gun drawings and a 2,800 USD set from one developer; a slip costs about 10% of months 5 to 12. Fixed prices cap big spenders (Brawl Stars lost 14% when it dropped loot boxes); accepted. The unlock always stays the whole game, so nothing reads as paying twice.

## The world is the level

The background and the play are one thing. You feel tiny when the world answers you at its own weight and you use its parts.

1. **One ruler.** 1 cm = 78 pt. The kittens are 2.5 to 3.2 cm tall. Draw objects at true scale, then add 15% to made objects, so a teacup stands about 720 pt. Every screen holds one object whose size everyone knows: a match, a coin, a sugar cube, a pea.
2. **No abstract tiles.** Every platform is a real object: a saucer rim, a drawer pull, a fork tine.
3. **Crop, don't shrink.** At play scale big objects leave the frame. You see a whole object only in the opening shrink and the night-light scale moments: once per level play pauses and the camera pulls back for 2 s (downward in a Climb, so you see the drop).
4. **Three depths, all alive.** Behind you, objects react (a cup rattles when you land near it). In your layer you stand on them. In front, huge soft objects pass the lens and some swing in as hazards; any foreground object over the pair, a shot or a hazard fades to 35% opacity.
5. **Objects cross the layers.** At least once per level a background object enters play: a teapot's pour becomes a waterfall, a wardrobe falls and becomes the floor.
6. **The weight ladder.** Crumbs scatter as you pass. Carryables (a sugar cube, a cork) can be lifted. Pushables (a matchbox) grind slowly. Fixed things still answer: they ring, wobble or slosh 0.1 s late. Big things wind up for at least 0.5 s, ease in and settle in 2 to 3 wobbles.
7. **Surfaces are verbs.** Porcelain slides (friction 0.6). Cloth sags 30 and can be gripped. Sugar sinks you 40 and runs at 0.6x. Sponge returns 1.4x your jump (476). A water skin carries Bobbin, when he leads, for 1 s. Floors: no surface cuts a jump below 272 or speed below 0.6x, and each surface has its own gap table.
8. **Hands and rig.** Guns hang on the rig, so paws stay free for one carried object. Duck over a carryable to hoist it; Throw then hurls it instead of firing (50 damage plus its effect, no pip); duck again to set it down. Heavy props (thimble, toy block) cut speed to 0.8x, never the jump, and no full-run gap is asked while one is carried. Ducking under a cup-shaped prop blocks one hit.
9. **The act carryables.** Act I sugar cube (melts to caramel in heat and jams machinery). Act II thimble (heavy; traps an enemy for 3 s). Act III bath sponge (lands as a 1.4x springboard). Act IV toy block (heavy; stacks into steps). Act V cork (bounces three times, plugs taps and horns).
10. **Every gun has a world verb,** taught on its home level's main path and used elsewhere for a shortcut or a ribbon. Shots obey materials: they ricochet off china, stick in cork and sink in sugar.
11. **Two-scale sound.** Kitten sounds are close, dry and high. Object sounds are pitched 5 to 12 semitones down with 1.5 to 3 s of reverb. Every surface has its own footstep. Under it all plays a giant room tone: the fridge hum, Old Tock's far tick.
12. **A macro lens.** The floor line sits in the bottom 12 to 18% of the screen. Far layers get a 6 to 10 px macro blur. Light falls in shafts through keyholes, grates and gaps. Macro detail everywhere: glaze crazing, crumbs like boulders, cloth fibres, beaded water.
13. **On, inside, under.** Every level has you stand on a giant object, go inside one and pass under one. Every Stage has one climb at least two screens tall.
14. **No plain running.** Never more than 8 s without an object beat; no flat stretch longer than 2 screens.
15. **Climbs grow toward a landmark.** Far layers scroll at 0.3x, so the ceiling and the act's landmark get closer as you rise.
16. **Boss arenas are usable objects.** Each holds 2 to 3 act carryables (a new one drops in 12 s after one is used) and gives one on, inside or under beat per phase.

### Signature object moments by act

- **Act I · Kitchen.** The cutlery drawer, where a spoon is a seesaw (L1). The Teacup: its rim rings when you land and it tips as you walk it; you drop into cold tea onto a sugar-cube raft that dissolves in 6 s (L1). The big brown teapot tipping its pour into a waterfall (L1). The Drip: drops a third of your height burst into crown splashes that bounce you 1.4x (L2). Inside the Glass: you climb inside a tumbler, the room warps through it and your steps ring (L2). Ol' Crackle's chrome, which reflects you live (L3).
- **Act II · Sewing Room.** The Tape Measure: ride its tongue as it whips home while the centimetre marks fly past at true scale (L4). The Button Box: wade waist-deep through sliding buttons (L4). Pins raining from a tipped tin and sticking in as platforms (L4). The Feed Dogs: fabric moves in 4-step pulses under a needle hammering on the beat (L5). The needle stitching up the shaft wall (L5). The paper floor cut away under you (L6).
- **Act III · Waterworks.** The Skin: water domes bounce you and Bobbin skitters across the bath (L7). The Tap Opens: the tub fills and the camera dips under, with muffled sound, throws at 0.6x and bubble lifts (L7). The plug-chain whirlpool (L7). Water Hammer: a bang climbs the pipes as a visible bulge and platforms drop 40 as it passes (L8). The pipe organ rising and falling to the music (L8). The turning drum (L9).
- **Act IV · Parlour and Nursery.** The Strings: piano strings are tightropes that hum when you land; a flick plucks one and shakes enemies off (L10). The player-piano roll dropping in (L10). The Pop-up Book: a Headbutt turns the page and a cardboard castle folds up as the next floor (L11). The Marble, as tall as the pair, rolling down the shelf (L11). The dollhouse minute, where everything is their size again (L11). The record that sets gravity (L12).
- **Act V · Attic and Clock.** The Dust Sheets: sheeted furniture forms hills that billow in the wind (L13). The Mousetrap: pounce the cheese plate and the snapping bar launches you 2 screens (L13). The wardrobe falling across the rafters (L13). The Chime: the hammer strikes the bell and a visible ring lifts you 300 and stuns enemies (L14). Time running backward (L14). The sweeping minute hand (L15).

## The story, overhauled

Same house, characters, acts and ending. What changes is guilt that starts it, a stake you can see, arcs told through idle poses, and a villain who mirrors Bobbin.

**One sentence.** Button dared his little brother to stay up past midnight, and now both are thimble-sized; they must climb Larkspur House before Old Tock runs down for good, while the Hush creeps toward their sleeping mother.

**The opening (about 40 s on first play, skippable).** The kittens tiptoe past the mother cat. Button points at Old Tock, puffs his chest and pulls Bobbin out of the basket; Bobbin tugs his thimble over his eyes and follows. Twelve strokes: they shrink mid-lick at the cream jug in three squash-and-pops while the jug grows into a white cliff, the one uncropped scale shot in the game. The teapot on the shelf opens an eye. The Count, on a thread past the attic window, bows to them with the key. The first grey wisp of the Hush curls under the door toward the basket. Mrs. Brewster puffs a steam key and points up.

**Three stakes, no timers.**
1. **The dare.** Comic, never a guilt trip. It is repaired, not punished.
2. **The countdown.** Old Tock's pendulum swings on the house map, slower each act, and his tick grows heavier in the music.
3. **The mother cat.** Each act ends with a 4 s cut to her basket: the Hush a step closer, a grey stripe higher up her tail, grey to the ears by Act V. She greys with story progress only, never with deaths, and no death card mentions her. At dawn the colour returns to her first.

**The brothers' arcs, shown in idles.**

| Act | Button | Bobbin |
| --- | --- | --- |
| I | Jumps first and gets flattened. Idle: chest out. | Peeks out from under the thimble, ducks back. |
| II | Watches Snip and Snap fail as a team; starts letting Bobbin lead. Idle: glances back at him. | Thimble half up. His rig starts to fill with trophies. |
| III | Scared of the dark pipes. Idle: ears flat. | Carries the match and leads. Thimble fully up. |
| IV | Keeps watch while Bobbin sleeps on a dollhouse bed (playable: you can only sit). Waits at a ledge; Bobbin jumps first and is flattened; Button laughs. | Shows off his rig like a trophy shelf. |
| V | Alone, the Headbutt is not enough; he climbs anyway. Idle: looks at the empty seat. | Taken, tempted, refuses, saves Button. |

**Last beat:** Button steps back and lets Bobbin turn the key.

**Where the guns come from.** Bobbin starts with only sewing buttons: the small one who wants to matter. Every gun is a thank-you from a small hushed object of its own room. The first coral pounce on it wakes it in colour with a 1.5 s gag, and it tosses Bobbin the gun. Later refills come from smaller sleepers of the same kind. A freed main boss gives a trophy charm for the rig instead (Crackle's golden slice, the shears' loose screw, the Mangle's clothes peg, Vox's tuning fork), and those four charms are the finale's Friends summons.

**Freed bosses come back once.** Crackle heats the boiler so Level 8's steam vents work. Snip and Snap cut the player-piano roll loose in Level 10, then run the Wardrobe. The Mangle wrings the storm flood out of the attic in Level 13. Vox sets Level 14's tick-step beat. On the house map they wait in their rooms, in colour, so the Friends phase feels earned.

**Count Cobweb, Bobbin's mirror.** He collects lost small things (buttons, thimbles, keys, ribbons) because every morning the broom sweeps his home away. Bobbin collects too.
- **Act I:** steals the key and bows to the kittens through the window.
- **Act II:** re-spins a web the shears cut, alone, fussing.
- **Act III:** shrinks from the match light; a broom bristle drifts past and he flinches.
- **Act IV:** the dollhouse is his home: one teacup, a self-portrait, a calendar with every day struck out by a broom mark. Under a doily he keeps a jar of fireflies he cannot bear to open and cannot bear to throw away.
- **Act V:** he wins the duel, takes Bobbin as an heir, not a hostage, and hoards the rig. In Level 14 Button finds Bobbin in the hoard wearing a small copy of the cape. Bobbin throws it off, and his first flick saves Button.
- **The bow is his character.** He bows before every big attack. Hit him mid-bow and his dewdrop monocle pops out; he glares and polishes it. His three death-card taunts are bows; the last one is sincere.
- **Dawn.** Colour floods the house room by room. The Count waits in the sunbeam for the broom. The brothers lead him behind the pendulum, and Bobbin leaves his thimble there as a roof. The Count lifts his hat. The kittens wake full-size beside the teapot; Mrs. Brewster winks.

**Wordless moments to draw well:** the cream-jug shrink; the struck-out calendar; the cape floating down the clock shaft; six o'clock, one time-lapse sweep through the house as every freed object yawns and closes its eyes, the mother cat last; the thimble roof and the lifted hat.

**Humour, in threes.**
- **Button jumps first:** flattened in Acts I and II; in Act IV the roles flip.
- **The Usher (a refrain):** one Moth Usher in a too-big waistcoat bows open a door at every act start and is hit by something (a thimble, a splash, a cork). In the finale he holds the door for the brothers and nothing hits him.
- **Mrs. Brewster** misreads or is misread once per act: a steam heart taken for an apple.
- **Every Freed! card is a gag:** Crackle's slice lands butter-side up.

**The Cellar (Update 4).** After the ending, the brothers go down to the cellar, where the Broom lives. The boss is the Broom, and the Count, for once, helps.

## The brothers, movement and controls

**Who does what.** Button is the bottom of the pair, Bobbin the rider, by default. Swapping flips who carries: Button leading is heavier and dashes with his head; Bobbin leading is lighter (0.9x speed), slips through gaps 160 tall, walks tightropes and skims water. Whoever rides fires, and the gun hangs on the rig between them, so it stays through a Swap. **Swapping is a movement choice, never a damage choice.** The bells always hang on Bobbin's scarf.

### Controls

| Verb | Touch (landscape) | Controller | What it does |
| --- | --- | --- | --- |
| Move, aim | Left thumb: floating stick | Left stick | Run, stop dead, duck. A light push aims in 8 directions without moving. |
| Plant | Stick pushed 10 to 22 pt from its centre | LT (hold) | Feet planted; the stick only aims; aim locks onto the nearest enemy on touch. |
| Jump | Jump button, hold for height | A | Variable jump, coyote time, buffered presses, wall-jump on grip surfaces. |
| Throw | Throw button, hold to fire | X (hold) | Fires the gun, or the endless flick when there is none. With an object in paws, hurls it. |
| EX | Double tap Throw (rim glows coral when a pip is full) | Y | The gun's EX for 1 purr pip; the flick's EX is a 50-damage sewing-button volley. |
| Special | Special button | B | Button leading: Headbutt Dash. Bobbin leading: Tail-Spin. |
| Up + Special | Stick within 35° of up and past 62%, plus Special | Up + B | Button: Headbutt Rise. Bobbin: Flutter. |
| Swap | Swap button | RB | The brothers change places in a blink, even mid-air. |
| Purr Dash | Double tap Special with a full meter (rim glows gold); the dash flows into it | RT | Costs all 5 pips: a golden charge across the screen. |
| Pick up, set down | Duck over a carryable | Down on the stick | Bobbin hoists it overhead; duck again to set it down. |
| Pounce | Jump while over something coral | Down + A in the air | Bounce off anything outlined in coral. |
| Automatic | — | — | Mantle, wall grip, Claw Scramble, Swap Hitch, rear gunner, Close Shave. |

**Touch layout.** Exactly 4 buttons in a right-hand arc: Jump 110 pt, Throw 90, Special 90, Swap 70. No swipes anywhere. Floating stick radius 64: dead zone 10, Plant from 10 to 22, run past 22. Buttons are inked brass discs at 40% opacity inside the safe area, resizable and movable, hidden when a controller connects. Touch defaults: auto-aim at the nearest enemy on, hold-to-fire (an Auto-Throw assist fires whenever an enemy is on screen). Controller prompts use the system's button symbols; the game pauses when a controller disconnects.

**Co-op.** Two controllers, one pair: player 1 moves and specials, player 2 aims, fires, swaps and throws. Takes and blooper reels are shared.

**Teaching without text.** At most one new verb per level, each first needed in a safe spot. A chalk glyph drawn into the set appears only after 2 failed tries. Close Shave and Swap Hitch are never taught: finding them is the reward.

### How it moves (final numbers)

Points in the 1920 × 1080 frame. Physics at a fixed 120 Hz; drawings at 24 fps.

| Move | Value |
| --- | --- |
| Run | 520 a second (Bobbin leading 468; Button alone 570). Full speed in 0.08 s, stop in 0.06 s, turning instant, air turn 0.10 s |
| Jump | 340 high, top at 0.42 s. Launch speed 1,836, rise gravity 5,085, half gravity while Jump is held and rise speed is under 300. Tap: 140 (release cuts rise speed to 45%) |
| Fall | Gravity 1.5x (7,630). Cap 1,900 a second, 2,500 holding down. A running jump covers 395 |
| Coyote and buffer | 0.10 / 0.12 s on controller; 0.12 / 0.15 s on touch; wall coyote 0.08 s |
| Forgiveness | Slide 36 round a head-bumped corner; pop up to 48 onto a ledge clipped by a dash; wall-jump from up to 30 away |
| Walls | Slide 90 a second rising to 240 over 0.6 s. Wall-jump 320 up, 300 away, 0.14 s forced away, then full control. Chimneys 420 to 560 wide |
| Claw Scramble | On cloth, cork and coral-stitched wood: hold toward the wall and up, climb at 240 for up to 1.6 s (holding still drains at a quarter rate); empty, you slip at 120. Refills on any ledge, rope, floor or pin foothold. Fur puffs at 25% left. Regular walls ask at most 1.2 s between rests |
| Mantle | A paw within 70 of a ledge top grabs it; haul up in 0.22 s or jump 300 from the hang |
| Ropes, threads, chains | 280 up, 360 down; jump off 250 up plus the swing's speed (up to 700 sideways); push to pump the swing (1.6 s period) |
| Special (both leaders) | 300 in 0.18 s, then 700 easing to run speed over 0.15 s. Dodge window: the first 0.10 s ignore hits (Story 0.16, Expert 0.08). Ground cooldown 0.35 s; one air special per airtime, given back by landing, wall grip, rope grab or pounce |
| Headbutt Dash | Breaks crusts, webs, lids and pages; 12 damage (bosses take dash damage once per 1.5 s); recoils 120 on a hit |
| Tail-Spin | Bobbin leading: 60% height, slips gaps, no damage |
| Headbutt Rise / Flutter | 220 up, breaks ceiling crusts / 0.45 s hover lifting 120, once per jump |
| Close Shave | An attack passing through you inside the dodge window: 0.30 s at 35% speed, +1 purr pip, dash cooldown reset, +50% damage for 1.5 s. Once per 2 s, attacks only |
| Swap Hitch | Once per airtime, a swap holds you in the air 0.10 s |
| Pounce | 380 holding Jump, 260 without; 50 ms hit-stop |
| Brother Toss | From Level 11: Button throws Bobbin straight up 420 to a ledge, then climbs his scarf |
| Carriers | Jump-offs keep the carrier's speed, capped at 832 (1.6x run) |
| Heights a level may ask | 340 jump, 380 pounce, 420 Toss, 460 jump + Flutter, 476 sponge, 560 jump + Rise |

**Rear gunner.** Hanging, clinging or scrambling, Bobbin turns round and fires in 8 directions. Climb guns are tuned to shoot upward.

**Weapons never change speed or jumps.** Gap budgets stay true whatever you carry in the rig. Guns fire through the Dash and the Swap.

**Tells against movement.** After 0.25 s to react, a run covers 520 × (tell − 0.29): 265 in Acts I and II, 190 in Act III, 110 in Acts IV and V, 57 on Expert. Safe spots farther than that need a jump, a duck or a dodge, never a run. Every boss phase keeps one attack the dash cannot pass (a beam, a flood, a floor cut).

**Health.** Three silver bells on Bobbin's scarf; each hit knocks one off with a jingle and gives 1.2 s of safety (the pair flickers). Lose all three and you restart: at the last night-light in Stages and Climbs, at the start of the fight for bosses (Story mode: at the start of the phase). Assist adds a fourth bell.

**Purr meter.** 5 pips, shown as a small purring cat face beside the bells. 1 pip per 200 damage dealt, 1 per coral pounce, 1 per Close Shave. EX costs 1; Purr Dash costs 5 (300 damage, 1.0 s safe).

**Night-lights.** Checkpoints every 45 to 75 s of play in Stages and Climbs, each with a gun refill sleeper. None inside a Regular boss fight.

**The Hush.** It never chases in Stages; there it greys parts of the set that you restore with cogs. It rises from below only in Levels 2 and 8 at 70 a second; steady climbing averages about 130. Contact costs a bell and pushes you up 200. In boss fights, drained areas of the arena are hazards until you hit the boss's coral spot.

### Bobbin Breakaway

Bobbin's coral scarf fills over 35 s of fighting (paused with no enemy on screen; twice as fast for 10 s after a lost bell). Full, he leaps off with a white flash and a harp glissando, fights alone for 3 s, then flips back on.
- **What he does:** zips to the nearest enemy or the boss's coral spot, lands 6 quick strikes at 20 damage, then a scarf-lash finisher for 40: 160 in all. The finisher takes the held gun's look (a pepper sneeze, a fan of pins) as an engine effect only, at the same damage. Gun ammo pauses.
- **Button meanwhile** keeps full control, runs at 570, can dodge and jump. A hit on him still costs a bell. If Bobbin is leading, the pair swaps in the same blink first.
- **When:** the automatic leap waits until the carrier is on solid ground, not on a rope or mid-jump, and no attack is mid-warning.
- **The flash** is a 3-frame star burst around Bobbin, never full-screen; Reduce Flashing swaps it for a coral ink splash. Button calls "Bobbin!" as he leaves.
- **Setting:** Automatic Breakaway is on by default. Off, a double tap of Swap (RB twice) fires it when the scarf is full.
- **Story 25 s, Expert 50 s.** Every Climb hides one ribbon behind a coral target only a Breakaway can hit.
- **Art:** leap-off 6, two strike loops 6 each, return flip 6: about 24 drawings; flash, speed lines and sparks are engine effects.

### Haptics

Core Haptics, one meaning per pattern, intensity / sharpness: light landing (drops over 200) 0.15 / 0.5; heavy landing (drops over 500) 0.5 / 0.3; dash 0.4 / 0.9 sharp tap; heavy hit 0.7 / 0.8; hurt 1.0 / 0.6; Close Shave a heavy double; purr meter full 0.3 / 0.1 for 400 ms; Breakaway a ramp from 0.2 to 0.9; flamethrower a constant 0.2 / 0.5 while firing; a soft tick per scramble second. The flick and rapid-fire guns: none. All haptics can be turned off.

## Bobbin's arsenal

### The rules

1. **One gun plus the flick.** The flick is endless: 4 damage, 7 shots a second (28 a second), crossing the whole screen at 1,600 a second. Every gun falls back to it.
2. **One new gun in every Stage and Climb,** woken from a small hushed object of that room (a pepper shaker, a pin tin) by a coral pounce. It arrives at 0:45 into the level (1:00 in Level 1), and its home enemies arrive within 30 s. A refill sleeper sits at every night-light, so a retry never costs the gun.
3. **A pickup replaces the gun you hold.** You can walk past it to keep the gun you brought.
4. **Ammo shows on Bobbin, not on a counter:** the mill empties, the match burns short, the pin tin rattles light. Each coral pounce refills 10%. Empty, Bobbin tosses the object away and the flick returns.
5. **Bobbin's Pocket.** Clearing a level keeps its gun. On every title card you pick one Pocket gun or the flick; a retry changes it in 1 tap. In Stages and Climbs a brought gun starts full; in boss fights ammo is unlimited.
6. **No new buttons.** Throw fires; Y (double tap Throw on touch) fires the gun's EX for 1 purr pip. An EX counts as a heavy throw for every boss trigger, exactly like a thrown act object.
7. **Home bonus.** 2x damage against every common enemy in its home level, plus a drawn death gag for its two signature enemies. This is the gun that is strong against a whole level.
8. **Weak and resisted.** Against a main boss, a weak gun gives a **stagger** (once per phase it cancels the boss's next attack) and a unique hurt drawing; no damage multiplier. Against a mid-boss, a weak gun deals 1.25x and staggers once per fight. Resisted guns deal 0.8x (0.9x in Story) with a harmless deflect gag. Nothing is resisted in Act I. Icons for a boss's weak and resisted guns appear on its title card after your first take.
9. **The cap.** No gun clears a main boss more than 15% faster than the flick, or a mid-boss more than 25% faster, in playtests. Effective boss damage a second stays between 18.5 and 24 for every gun, against 20 for the flick.
10. **Never movement.** Guns never change speed or jumps. Recoil is drawn, plus a 6 px camera kick the other way. Guns fire through the Dash and Swap; a Close Shave gives +50% gun damage for 1.5 s; in rear-gunner mode every gun fires in 8 directions.

### The launch eleven

| Lvl | Gun | Real-gun archetype | Hit · rate | Damage a second | Ammo in levels | EX (1 pip) | Weak vs | Resisted by |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Pepper Mill | Spread gun | 5 × 2.4 · 3/s, 40° fan | 36 close, 14 far | 22 s | Sneeze Cloud: 60, 300 wide, stalls enemies 1 s | Ol' Crackle, Old Sack, Madame Pincushion | Dress Form |
| 2 | Toothpick Crossbow | Piercing rifle | 12 · 2.6/s, pierces 3 | 31 | 25 s | Splinter Bolt: 70, pierces all | The Ladle | Captain Loofah |
| 4 | Pin Gun | Machine gun | 2.2 · 14/s, ±4° jitter | 31 | 20 s | Pin Burst: 12 pins × 8 | Dress Form | Pincushion, Snip and Snap, Jack Sprang |
| 5 | Thread Seeker | Homing missiles | 2 · 12/s, curves to targets | 24 | 20 s | Darning Loop: 60, ties an enemy 2 s | Snip and Snap | Count (duel and finale) |
| 7 | Soap Bar | Grenade launcher | 14 splash, 90 radius · 2.2/s, one skid | 31 | 40 bars | Five-Bar Salvo: 5 bars × 20 | The Mangle, Captain Loofah | Silverfish Queen, Tempo |
| 8 | Lucifer Match | Flamethrower | Cone 380 long, 25° | 40 | 20 s (endless in L8) | Flare-Up: fire ring, 80, burns web shots | Count Cobweb, Silverfish Queen | The Mangle |
| 10 | Magnifying Glass | Laser | Piercing beam after 0.3 s warm-up | 28 per target | 14 s | Sunspot: 90 on one spot | Tempo | Maestro Vox, the Pendulum |
| 11 | Cork Popper | Shotgun | 6 × 3.5 · 1.8/s | 38 close | 30 pops | Champagne Pop: 100 | Maestro Vox, Jack Sprang | — |
| 11 (secret) | Firefly Jar | Orbiting drones | 2 · 10/s, fireflies seek | 20 | 15 s | Lantern: 8 orbiting fireflies, 4 s shield and light | Jack Sprang (finds the real box) | — |
| 13 | Hat-pin Rod | Chain lightning (arc gun) | 10 + 3 jumps × 6 · 2.5/s | 25 single, 55 groups | 18 s | Storm Rod: 90 | Count (duel) | — |
| 14 | Spring Ricochet | Ricochet gun | 8 · 4/s, 3 bounces | 32 | 30 s | Mainspring: 80 | The Pendulum | — |

### Each gun

**Pepper Mill (Level 1).** A wooden pepper mill as long as Bobbin, cranked like a hurdy-gurdy. *How you get it:* pounce the webbed pepper shaker on the dresser; it wakes with a sneeze and tosses it over. *World verb:* a cloud makes webbed objects sneeze themselves free. *Home enemies:* Dust Bunnies blow apart in a sneeze; Moth Ushers sneeze out of their arc. *Effect and sound:* five black peppercorns with a ratchet clatter under each volley; hits puff tiny brown clouds; the EX is a big drawn sneeze cloud with a brass "ah-CHOO".

**Toothpick Crossbow (Level 2).** A clothes-peg crossbow loaded with cocktail sticks. *Get it:* from the webbed toothpick jar on the dish rack. *World verb:* bolts lodge in sponge, cork and soft wood as pegs you can stand on for 4 s. *Home enemies:* lines of Dust Bunnies skewered like kebabs; Moth Ushers pinned mid-flight. *Effect and sound:* a taut twang and a woody thock; bolts quiver where they stick; the EX splits into a fan of splinters.

**Pin Gun (Level 4).** The pin tin itself, cranked so pins spray out of its lid. *Get it:* from the tipped, webbed pin tin. *World verb:* pins fired into coral cork stay 2 s as footholds and refill Claw Scramble. *Home enemies:* Moth Ushers pinned to the wallpaper like specimens; Dust Bunnies deflate. *Effect and sound:* a sewing-machine rattle, coral-headed pins chiming in a 5-note chord, tiny star sparks on metal; spent pins litter the floor for 1.5 s.

**Thread Seeker (Level 5).** A spool on Bobbin's shoulder that fires needle-tipped thread loops. *Get it:* from the webbed needle-threader at the second landing. *World verb:* the thread trail ties off between two hits as a rope you can climb for 2 s. *Home enemies:* Moth Ushers in dark corners tangled and dropped; webbed cogs bound shut. *Effect and sound:* coloured thread draws a curved line behind each shot; a soft zip on fire, a tug and knot sound on hit.

**Soap Bar (Level 7).** Herman's grenade. Bars of soap lobbed in an arc that skid once, then burst. *Get it:* from Admiral Quack's webbed soap dish. *World verb:* on porcelain it leaves a 2 s slick; on water a bar floats as a raft for 3 s. *Home enemies:* Silverfish spin out on the slick and pop; a bar in a Clothespin Croc's mouth jams it open as a step. *Effect and sound:* a wet "thwop" and a pop, a 180 px suds-ring burst, a lather splat that stays 3 s; the EX lobs five bars at once in a fan.

**Lucifer Match (Level 8).** A kitchen match held like a torch; the flame streams forward and the match burns down as you fire. *Get it:* from the webbed match-safe by the boiler. *World verb:* burns any web, lights wicks and dark shafts, restores the Hush's drained patches; a drip puts it out until you relight it at a wick. Wind lanes stretch it to 760. *Home enemies:* Silverfish flee the light and burn; web-wrapped Ushers flare and fall. *Effect and sound:* solid flame licks in 3-drawing loops, a roar under a crackle, warm light on the set, scorch marks that stay; constant light haptic while firing.

**Magnifying Glass (Level 10).** A brass-rimmed reading glass that focuses the lamp into a beam. *Get it:* from the hushed music stand. *World verb:* melts wax into steps; in a shaft of light it lights wicks. *Home enemies:* lines of Tin Soldiers pierced at once; they melt and sit down. *Effect and sound:* a straight boiling ink stroke with a heat shimmer, a rising hum on warm-up, a sizzle on hit, no freeze; the EX burns a smoking sunspot.

**Cork Popper (Level 11).** A toy pop-gun from the nursery shelf, firing a spray of small corks. *Get it:* from the webbed pop-gun at the second landing. *World verb:* a cork plugs a tap, a drip curtain or a horn. *Home enemies:* Tin Soldiers knocked off ledges and spun around; jack-in-the-box minions corked shut. *Effect and sound:* a fat "pop" with a spring, corks bouncing on the floor, the EX a champagne-bottle bang with a foam spray.

**Firefly Jar (Level 11, secret).** A jam jar of fireflies, lid unscrewed a crack. *Get it:* wind the music box in the dollhouse minute; the doily lifts off the Count's jar. *World verb:* lights dark spots and draws Moth Ushers away from you. It trades damage for comfort. *Effect and sound:* fireflies leave dotted light trails and chirp; the EX orbits eight of them as a shield.

**Hat-pin Rod (Level 13).** A pearl-headed hat-pin used like a lightning rod. *Get it:* from the hat box in the attic. *World verb:* lightning runs along water and metal: shock a puddle to clear it, or power the old fan to open a wind lane. *Home enemies:* chains of Moth Ushers lit up at once; wet Dust Bunnies frizz. *Effect and sound:* jagged ink bolts jumping up to 3 targets, a crackle and a thunder tail pitched down; the EX calls a bolt from the storm.

**Spring Ricochet (Level 14).** A clock hairspring wound into a slingshot that fires brass beads. *Get it:* from a loose hairspring right after the reunion. *World verb:* beads bounce three times off porcelain, brass and wood and die on cloth, so you shoot round corners. *Home enemies:* webbed cogs jammed; Moth Ushers caught on the rebound. *Effect and sound:* a "boing-tick" on each bounce, pitched to Old Tock's tick; the EX unwinds the whole mainspring in a ricocheting burst.

**Free updates:** the Snip Blade (boomerang, Update 1), the Bubble Pipe (a bubble that traps an enemy, like a net gun, Update 2), the Firecracker String (cluster mines, Update 3), the Corkscrew Drill (a piercing drill, Update 4). Fifteen guns by month 11.

### Making a gun feel big

- **The pickup moment (0.4 s, no menu):** 100 ms freeze, a drawn star ring, a 3-note brass sting, the gun's name lettered in 1930s type ("PEPPER!") and shouted by Button.
- **Every gun:** a 1 ff star muzzle flash (60 px for light guns, 120 px heavy), projectiles drawn on ones, a recoil drawing, knockback, and lasting marks (husks, pinned moths, scorches, lather).
- **Art:** three grip families (crank, shoulder, aloft) at 22 Bobbin drawings each, plus 8 object overlays and 12 effect drawings per gun, plus about 80 drawings of death gags: about 385 drawings for eleven guns, under 9% of the budget, because Bobbin is his own layer.

## Effects and game feel

Units: points in the 1920 × 1080 frame. **ff = one film frame = 42 ms** (5 refreshes at 120 Hz). Effect timers run on game time.

**Three rules.**
1. **Feedback scales with weight.** The flick and rapid-fire guns (Pin Gun, Match, Glass, Firefly Jar) get a flash, a splat and a sound only. Freezes and shake are for heavy hits, kills, phase breaks and getting hurt.
2. **Every effect is a drawing:** solid inked shapes with a black outline, never soft particles.
3. **One impact, five channels:** picture, freeze, sound, haptic and the film land on the same frame; the sound starts on the first frozen frame.

| Effect | What it is | Spec |
| --- | --- | --- |
| Hit-stop | The game freezes an instant so a blow registers | Flick and rapid fire: none. Heavy gun shot, carried throw, EX, Headbutt Dash hit: 50 ms. Enemy kill: 66 ms. Gun pickup: 100 ms. Pair hurt: 100 ms. Phase break: 125 ms. At most one freeze per 150 ms and 150 ms per second (phase breaks excepted); a Salvo hitting five enemies freezes once. Presses are buffered and coyote timers pause during a freeze |
| Victim shake | During the freeze the target trembles, not the attacker | 6 px decaying to 0; sideways on the ground, vertical in the air |
| Hit flash, knockback | The target flashes flat colour and is shoved | 1 ff cream (#FFF4DC), never red. Bosses: the coral spot flashes on light hits, the whole body on heavy hits and weak-gun hits. Enemies pushed 8 px per light hit (24 cap), 60 px by heavy hits |
| Screen shake | The camera jolts | Trauma 0 to 1, decaying over 0.4 s; offset 24 px × trauma², smooth noise. Heavy hit 0.3, soap burst 0.12, EX 0.3, kill 0.2, boss stomp 0.6 (vertical), phase break 0.8, hurt 0.5; non-EX gun shake capped at 0.25. HUD and touch buttons never shake |
| Camera punch | A directional kick or zoom | Heavy hit: 10 px toward the impact in 50 ms, back in 200 ms. Phase break: zoom to 1.05 in 80 ms, back in 400 ms |
| Squash and stretch | Flatten on impact, stretch with speed | Every landing: 1 ff squash. Drops over 500: 2 ff squash and two 80 px side puffs. Enemies hit hard: 110% wide, 90% tall for 80 ms |
| Smear frames | One stretched drawing sells a very fast move | Dash 2, Swap blink 1, throw arm 1, Purr Dash multiple limbs for 2 ff |
| Anticipation | A wind-up pose | Never delays the heroes: moves start on the press with the wind-up drawn into frame 1. On bosses it is the tell: pose, sound sting, world cue (shadow, pencil line, glow), plus a star glint 0.25 s before release, which is also the Close Shave cue |
| Dash look | Shows the safe frames honestly | 1 ff hold, a smear, 6 speed lines, a dust puff; a 2 px cream rim on the pair during the 0.10 s dodge window |
| Close Shave | The reward for a perfect dodge | 0.30 s at 35% speed; the dodged attack flashes a 1 ff cream outline; drawings hold double like a slowing projector; sound drops 5 semitones and snaps back; heavy double haptic |
| Impact frame | One stark frame at the biggest moment | Phase break and final blow: 1 ff of boss and pair as flat black on cream. Reduce Flashing: a coral ink splash |
| Dust and speed lines | Solid clouds; tapered ink strokes | Run start and turn: 48 px puff, 4 drawings. Wall slide: one puff per 120 ms. Speed lines (6 to 10, 140 ms) on Dash, Purr Dash, Breakaway, and at the screen edges when falling faster than 1,600 |
| Marks | Shots mark the world | Splats drawn per surface: porcelain rings, cloth puckers, water ripples. 24 px, fading over 1.5 s (soap 3 s); 30 marks of all kinds on screen at most |
| Death pop | The kill payoff | 66 ms freeze, 1 ff flash, a 6-drawing ink-smoke poof (160 px), 6 drawn stars or buttons (400 ms, with gravity), web scraps drifting 1 s, pop plus woodblock |
| Hurt | The pair is hit | 100 ms freeze; the bell flies off in a drawn arc and rings on landing; 1.2 s flicker (2 ff on, 1 off) |
| Damage numbers | Floating numbers | None. Boss drawings show damage: a web strip tears off every 25% |
| Final blow | The boss kill as a showpiece | 0.25x slow motion for 600 ms, zoom 1.15 on the boss, the impact frame, a 70% white fade (never full), the web bursts, the Freed! card |
| The film reacts | The projector as feedback | Heavy hit: gate weave jumps 2 px for 1 ff. Phase break: a splice jump. Last bell: grain +30%, vignette 15% darker, a bass-drum heartbeat. Death: the film stalls and winds down |
| Sound layering | Each impact built from parts | Snap (woodblock), body (thud, brass stab), tail (bell). Pitch ±5%, 4 copies at most, music ducked 4 dB for 300 ms on heavy hits. Guns: 2 voices at most, ducked 6 dB under every boss tell. The gun's crack is close and dry; its impact on a giant object is pitched down with reverb |
| Slow-motion priority | Slow-downs never stack | Final blow, then phase break, then Close Shave, then hit-stop |

**Readable on a phone.**
- Draw order, back to front: set, marks and dust, enemies, effects, player shots, the pair, enemy shots.
- **Enemy shots always win:** hazard-red fill, black outline, a 4 px cream keyline, top layer; player effects get a 12 px hole cut around every enemy shot.
- **Area budget:** no single effect over 15% of the screen except the final blow; Match cone 4% (7% in wind), Sneeze Cloud 4%, at most 3 full soap bursts at once (more draw at half size); all effects together under 15%. Full-screen flashes at 50% opacity, 3 a second at most.
- Reduce Motion turns shake and zoom off. Reduce Flashing also tones down trails.

**Outside play.** Menus always idle (kittens, line boil, projector flicker). Pause freezes the film with a burnt edge under an intertitle. The iris closes on the pair, not the screen centre (400 ms). Title cards letter themselves over 1.2 s with a band hit; a press skips. Boss intros: title card 1.5 s, a 2 to 3 s entrance, the taunt; on a retry only the 1-beat taunt.

**Store page.** Screenshot 1 is a boss frame: the pair at full scale against a boss filling 60% of the screen, with the hand-lettered title. The 30 s App Preview works muted: 0 to 3 s a Breakaway on a boss with a hit and a death pop; 3 to 10 s a scale pull-back; 10 to 20 s three guns against three bosses; 20 to 27 s co-op and a climb; then the title. All real capture. Store art shows phase 1 of each boss only, so reveals belong to the player.

## Motivation design and rewards

**The promise:** every reward either says "you got better" or shows something new and drawn. Neither is for sale.

**The loop: take, read, fall, card, take.** Attempts are called takes, like a 1930s film set.
- **Death card:** a film strip with an exact progress marker (phase marks for bosses, never faked), a ghost marker at your best take, unreached phases as inked silhouettes behind a frosted cel, one icon for the attack that hit you. "Try again" is selected; one press restarts in under 1 s.
- **Boss taunts:** 3 death-card poses per main boss, new ones after 5 and 15 deaths. The Count's are bows; the last is sincere.
- **Bobbin's hint (opt-in):** after 8 deaths to one attack, Bobbin chalks its tell on the card.
- **Rehearsal:** from the death card, practise any boss phase you have reached. No grade, ribbon or win; real takes stay full length.
- **First reach:** a new boss phase holds 1.2 s with a punch-in and its name lettered on screen, once.
- **The win:** the grade and "Take 23" on a clapperboard, then a 10 s blooper reel of your 6 closest deaths at 2x in film grain (re-rendered input replays). One button shares it framed as a lobby card (boss, grade, takes).

**Sessions on a phone.** One satisfying unit in 8 to 12 minutes: a Stage, a Climb, or about 6 boss takes. Clean boss lengths: under 2:00 in Acts I and II, the Count under 3:30 with a last phase under 40 s. Night-lights, boss progress and the exact take survive an app kill; if iOS sends the game to the background it pauses on that frame, and a phone call never costs a boss run. Each clear card shows the next door with a drawn peek: the next boss's web-wrapped silhouette in a keyhole shaft of light. Every cleared level replays from the house map, keeping its best time, grade, ribbons and Gold Reel, and each shows your best next to the grade so a replay always has a target; bosses replay in any mode. A boss retry from the map takes 2 taps. No dailies, streaks, energy or notifications.

| Reward | How you earn it | What it says |
| --- | --- | --- |
| A new gun | Every Stage and Climb, by 1:00; kept in the Pocket | A power spike, and a new toy every 5 minutes |
| The Firefly Jar | Winding the dollhouse music box | You explored |
| Grade D to S | Every clear: time, bells kept, style (pounces, swaps, Close Shaves, Breakaway finishes). S needs Regular and no lost bells | Highlights the one stat that cost the next grade |
| Lost Ribbons (45) | 3 per level | Every 3 open a gallery page (concept art, taunts); each act's 9 open that act's 30 s Short; all 45 open the tea-party epilogue |
| Gold Reel | A full cog run with no restarts | That level's pencil test and a concept page |
| Act ride | All A's in an act; gold version for all S's | Prestige no purchase can imitate |
| Expert prizes | Expert clears | The Count's Opera Box |

**The drawings as rewards.**
- **Freed! transformations:** the web tears off on screen and the boss is redrawn in full colour, smiling. Each act's biggest art payoff.
- **A living house map:** a cutaway dollhouse; cleared rooms light up with their ribbons and Gold Reel on the door, and freed bosses and friends idle there; tap one for a 2 s gag. Ribbons that need a later move show greyed out. By Act V the map is a cartoon you earned.
- **The projector room:** Shorts, pencil tests and taunts in a gallery menu, all earned.

**The brothers are the glue.** Every hit is failing to protect your little brother; after a no-hit win Bobbin jingles the full scarf. Button steadies Bobbin on hard landings; Bobbin's thimble slips over his eyes near danger. In Act V the back is empty, there is no flick sound, and Button glances over his shoulder. The ending's blooper reel rolls the whole game's closest deaths under the credits.

**Money in the loop.** The unlock offer appears only on Act I's Freed! card (after Crackle's transformation, a high point) and on the house map. The rating request appears once per version, on a Freed! card from Act II on, never after a death. Nothing is ever sold on a death card, a win card or mid-level.

**Avoid:** currencies, gacha, pay-to-skip, stats on cosmetics; dailies, streaks, energy, limited-time stock; fake near-misses; "+10" numbers on every action; public global leaderboards by default (friends-only, global opt-in).

## Cosmetics

**House rules (non-negotiable).**
1. Fixed local StoreKit 2 prices, non-consumable, Family Sharing, Ask to Buy, restore through iCloud. No coins, no currency, no random drops, no timed sales of single items (bundles are the discount).
2. **Nothing changes difficulty:** hitbox, size, shot speed, shot count, arc, damage and timing stay the same. Silhouettes stay within ±5% (weapon effects ±10%). No item is mainly hazard red, coral or Hush grey; no cream fill over 40 px (cream is the hit flash). Bobbin stays white and Button ginger; items are clothes and rigs over them. Neck items never hide the scarf bells. Weapon-look sounds stay within ±1 LU of the default under the same ducking.
3. **Readability test before sale:** 5 testers name every enemy shot in frozen frames from the 3 busiest boss phases within 0.5 s.
4. **Skill can't be bought.** Expert, Gold Reel, ribbon and act-grade items are never sold; at least 1 earned item ships for every 2 sold.
5. **Only unlock owners can buy.** A free player sees exactly one offer: the house. Before the unlock, the Wardrobe offers try-ons only.
6. **The Wardrobe** is a hatbox room on the house map, open after Act I's Freed! card; Snip and Snap run it as tailors after Act II. Never shown mid-level, no badges, no pop-ups. Every item has a 12 s try-on loop and a no-reward Fitting Room run of Level 1's first stretch.
7. **Every item is a Larkspur House object at kitten scale.** A ride is under 1.5 cm in real size (a doll's teacup at 1:12, a hazelnut shell), so the kittens never look small against their own saddle.
8. **Apple Arcade:** every paid item also has an earn rule (ribbon counts and act clears, never skill tiers) for an Arcade build.

**What makes them worth buying.** The pair fills 23% of the screen in every frame, so the ride and Bobbin's shots are this game's gun skins. Every item reacts to play with its own drawn idle beat: a canopy that pops open on a Breakaway, goggles that drop on a Purr Dash, a lid that snaps shut on a Swap. In Level 13 the Count tears off whatever ride is worn, and in Level 14 it lies in his hoard.

**Earned (18).**
- Darning Saddle (a scrap of darned wool with button stirrups, stitched by Mrs. Brewster): clear Act I. Free players can earn and wear it.
- Act rides for all A's in an act, each with a gold version for all S's (10 items): Salt-Spoon Saddle (I), Strawberry-Charm Harness (II), Doll's Soap-Dish Howdah (III), Toy-Drum Saddle (IV), Wristwatch Rig (V).
- Count's Opera Box (its tiny curtain closes when you lose a bell): Expert Count Cobweb, his own gift.
- Pyjamas, Sailor Collars and the Count's Top Hat outfits: found on ribbon routes.
- Winding-Key charm for the ride: finish the game.
- Ink Blot weapon look (blue-black shots with a cream rim): all 15 Gold Reels.
- Stardust trail: all 45 ribbons.

**With the unlock:** Sunday Best (a bow tie and a lace collar the brothers straighten on idle).

**Sold (13 at launch).**

| Theme | Ride, 2.99 | Outfit pair, 2.99 | Weapon look, 2.99 | Trail, 0.99 | Bundle |
| --- | --- | --- | --- | --- | --- |
| Tea Service | Doll's Teacup Howdah (canopy clinks on landing, pops open on Breakaway) | Tea-Cosy Caps | Sugar Bowl (sugared almonds, fizzing sugar-lump grenades) | Steam Curls | 5.99 |
| Parlour | Hazelnut Carriage (rocks on turns) | Doll's Sunday Suits (tip their hats on idle) | Player Piano (every shot plays a note in the level's key; spread fires a chord) | Music Notes | 5.99 |
| Bathtime | Sponge-Raft Saddle (squishes on landing) | Thimble Divers (the thimble becomes a brass dive helmet that bubbles under water) | Bath Toys (rubber-duck soap, squeak-toy pops) | Soap Bubbles | 5.99 |

- **Film Can, 1.99:** three film stocks (Two-Strip 1932, Nitrate Gold, lobby-card frames) for Photo Mode and replays only, because in play they would blur the Hush's grey and the last-bell cue.
- **Complete Launch Wardrobe, 14.99:** all 13 launch items, said plainly; later sets are sold separately.
- **Weapon looks** reskin art and sound per gun type, never the held object; one look covers every gun, including later ones (each update draws its gun into every look).
- **Trails** are 4-drawing inked cut-paper stamps behind the pair, 6 alive and 12 on screen at most, 400 ms life, off with Reduce Flashing.
- **Free:** Photo Mode (freeze any frame, free camera, 0.5 to 2x zoom, 6 poses per brother, depth blur, poster, newspaper and lobby-card frames with the level name, 2x export to Photos or the share sheet, an optional small logo) and an 8 s Freed! clip after each boss. Our best asset, the look, ends up in players' feeds.

**Cadence and cost.** One 4-item set with each free update, plus the Hush Night and Lantern Night sets, which stay on sale for good. A ride costs about 32 drawings (about 960 USD), an outfit pair about 40 (1,200 USD); a set about 2,800 USD in all, breaking even at about 560 sales. **Plan cosmetics at about 10,000 to 11,000 USD a month; 15,000 is the upside, reachable only through the updates.**

## Premium tier, Wonder Weapons and the Wardrobe

Herman's model is the cinema: the ticket (the unlock) is cheap where incomes are lower, and the extras keep one price everywhere. Still no coins, no currency, no randomness and nothing to grind. Paid weapons may help in play, the way a favourite gun helps, but they stay inside the same damage band as the earned guns, so nobody buys a win.

### Wonder Weapons (paid guns that play differently)

Each is a full gun with its own way of playing, not a stronger copy. All sit inside the arsenal cap (a main boss falls at most 15% faster than with the flick) and count on Gold Reels and friends' boards like any gun. You keep one in Bobbin's Pocket like a cleared gun.

| Gun | Archetype | How it plays | EX | Price |
| --- | --- | --- | --- | --- |
| Teapot Steam Cannon | Charge cannon | Hold Throw to build steam, release for a scalding burst that knocks small enemies back; tap for short puffs | Whistle Blast: a screen-wide steam wave that stalls enemies 1.5 s | 4.99 |
| Gramophone Horn | Sonic wave | A widening ring of sound that pierces every enemy in a cone and bounces small shots back once every 3 s | Encore: three rings in rhythm with the level's beat | 4.99 |
| Yo-yo Flail | Melee orbit | Bobbin spins a tin yo-yo round the pair, hitting anything close and blocking one shot every 2 s | Around the World: the yo-yo laps the whole screen | 4.99 |
| The Wonder Case | All three plus their gold looks | | | 9.99 |

Each takes about 40 drawings for the gun, shots, hits and EX (about 800 to 1,600 USD) and pays back at about 300 sales.

### The premium showpieces (7.99 to 19.99 USD)

Researched against what players pay for and call worth it (League of Legends Ultimate skins, Valorant premium bundles, Fortnite reactive outfits, Brawl Stars legendaries, Rocket League goal explosions, Cuphead's 7.99 DLC selling a million copies): they transform during play, redraw the moments everyone watches, are new art rather than a recolour, and never cost more than the game. So nothing goes above 19.99.

| Item | What you see and hear | Price | New drawings | Pays back at |
| --- | --- | --- | --- | --- |
| Jewel Box Arsenal | Mother's jewellery box empties into every gun: seed-pearl volleys, sequin pins, cameo-brooch soap bombs that crack into glitter, rose-gold match sparks, glass chimes tuned to the level's key; gem colours open with act clears | 9.99 | 190 | about 790 sales |
| Music-Box Carousel ride | Grows with Bobbin's scarf: a closed music box, then a turning dancer, then a full carousel canopy; Bobbin vaults off a spinning horse on Breakaway; plays each boss's theme on its Freed! card | 14.99 | 130 | about 370 |
| Paper-Doll Book | Four outfit pairs from Mother's 1930s paper-doll book (Admiral, Ringmaster, Snow Day, Ballroom); the tabs fold and the next pair flips on at every night-light | 9.99 | 166 | about 610 |
| Curtain Call | The Breakaway becomes a toy-theatre routine: curtain sweep, cane-dance strikes, a bow; every main boss bows in a proscenium frame on its Freed! card | 7.99 | 96 | about 520 |
| Sunday Funnies Edition | The whole game as a 1930s Sunday colour comic: halftone dots, panel-strip title cards, three-panel death gags, lettered POWs, a radio announcer, Photo Mode prints a newspaper page | 19.99 | 265 | about 560 |
| Premiere Box | All five | 44.99 | | |

Curtain Call and the Jewel Box ship at launch; one more lands with each free update.

### The Wardrobe (outfits for Button and Bobbin)

Button and Bobbin always stay themselves: fur, markings, face and Bobbin's ribbon under the chin never change, and no coat or breed is ever sold. What you buy is clothes.

- **Outfit pairs, 4.99 each:** one costume for each brother, made to go together. Launch eight: Paperboy and Newsie, Bellhop and Lift Boy, Aviator and Co-pilot, Railway Conductor and Stoker, Deep-Sea Diver and Lifeguard, Fire Brigade Chief and Bucket Hand, Matinee Idols (tailcoat and opera cape), Midnight Pyjamas and Nightcap.
- **The Wardrobe Trunk, 19.99:** all eight pairs, plus each new pair from free updates for a year.
- **How it is drawn:** clothes sit on the shared body layer, pinned to anchors on every hero drawing, about 60 drawings a pair (1,200 to 2,400 USD); pays back at about 400 sales.
- **Rules:** the hitbox, the silhouette within ±5% and Bobbin's warm-white outline never change, so he stays readable against the Hush. Coral, hazard red and grey stay reserved for danger. The outfit shows everywhere, cutscenes included. Two outfits are earned and never sold: Moonlight Tails for finishing Expert, Gold Thread Suits for every Gold Reel.

The Paper-Doll Book stays as the premium showpiece for clothing: its pairs flip on at every night-light.

### The reveal (how every purchase opens)

No chest, no box, no random roll: you always know what you bought, and the reveal shows it off. Every purchase opens as a 1930s toy-theatre moment, 4 to 6 seconds, in the game's ink-and-paint style.

1. The menu dims and a cardboard proscenium folds up out of the screen, curtains closed.
2. A gramophone needle drops and plays a four-bar sting in the item's own tune.
3. The curtains part. The item is inked on, line by line, then painted in, like a 1930s title card.
4. Button and Bobbin walk in and try it: a pose for an outfit, three shots for a gun, a turn for a showpiece. A title card reads "Now showing" with the item's name.

Each kind has its own opening. Wonder Weapons arrive as a brown-paper parcel down a pneumatic tube and the string snaps. Outfits fold on from paper-doll tabs. Showpieces get the full curtain and an orchestra sting. Haptics fire on the needle drop and the string snap. After the first view, a tap skips it, and every reveal can be replayed from the wardrobe.

**Production:** one shared theatre set (about 40 drawings) plus 6 to 10 drawings an item. Storyboard frames, the stings and the needle and paper sounds come from the ElevenLabs flow first; the animators draw the final at 24 fps on twos.

### Prices by country (the cinema model)

- **Unlock:** about 40% cheaper in Brazil, Mexico, India, Turkey, Indonesia and similar stores, as Herman asked: for example R$ 34,90 in Brazil, MX$119 in Mexico, ₹549 in India, with the deeper cut (around R$ 20,90) kept for launch week and sales. Full price in the US, Japan, Western Europe, Canada, Australia and Korea; Southern and Eastern Europe in between.
- **Cosmetics, Wonder Weapons and outfits:** one price everywhere, left on Apple's automatic pricing (local prices include VAT). Only the unlock is set by hand per country.
- **Fairness rules:** a single item never costs more than the local unlock (anything above that is sold only as a set); live prices never go up; at least one item is earned for every two sold.
- **Why it is safe:** players accept steady prices and revolt at price rises and at single items priced above the game (Steam's 2023 dollar switch, Fortnite's Peak bundle). Switching stores to buy cheap gains little, because cosmetics cost the same everywhere and the unlock gap is about 4 USD.
- **Money:** the milder 40% cut lifts the month about 2% against the deep cut; the premium tier adds about 6% more, so about 54,000 USD in a steady month instead of 50,000 (estimate, from research/r3-pricing.md).

## Visual direction, art scope and production

**The Cuphead bar.** The palette by act, the two-layer rule (inked cels in front, painted gouache behind), the film grain and the 1930s Technicolor storybook look all stay.
1. **Frame-by-frame at 24 fps** on every character, enemy and boss; no puppet rigs on faces or bodies. Heroes animate on ones for run, jump, attacks, dash and Breakaway, on twos elsewhere. About 26 hero animations, now including scramble, mantle and rear-gunner poses.
2. **Layers, not multiplied drawings.** Bobbin is his own layer pinned to an anchor on every Button drawing; rides, outfits, gun overlays and trophy charms pin to anchors too, so 8 aim directions and 11 guns never multiply Button's drawings.
3. **Line boil:** drawn 3-frame boil on hero and boss idles; a shader wobble on the ink layer elsewhere.
4. **Big characters, bigger world.** Button at 18% of screen height, the pair at 23%. A teacup still fills half the screen behind them; the kittens are never the biggest thing in frame.
5. **Bosses are stars.** Main bosses fill 50 to 70% of the screen, with a new drawing set per phase, an intro, a taunt, 4 to 6 attacks, a hurt reaction, the Freed! transformation and 3 death-card taunts. Mechanical bosses move drawn rigid parts in the engine; their faces, hands and squash are drawn frame by frame.
6. **Painted at full size:** backgrounds painted 2160 tall in 4 to 6 parallax layers, shipped at 1440 on iPad and 1080 on iPhone (far layers at half), streamed as 1024-wide strips.
7. **Every screen is a cartoon:** a title card before every level, iris in and out, a Freed! card after every boss, menus drawn as a 1930s cinema programme. First launch opens on a 6 s inked cold open (a Breakaway on Ol' Crackle) and the intertitle "Best played with a controller / Touch controls work too"; later launches show it for 1.5 s.
8. **Readability:** the play layer sits 20% darker and less saturated than the inked heroes, enemies and shots. Only things that hurt use hazard red with a thick black outline. Coral means pounce or weak spot and always carries a stitched-dash pattern, so it reads without colour.

**Honest art scope.**

| Item | Drawings |
| --- | --- |
| Heroes (26 animations, Breakaway, climbing poses) | about 510 |
| 5 main bosses (about 300 each, plus 9 taunt drawings) | about 1,550 |
| 10 mid-bosses (about 80 each, plus turn drawings: 7 arena turns × 4, 3 body turns × 15) | about 875 |
| Common enemies (8 families × about 30) | about 240 |
| Guns (11) and their death gags | about 385 |
| Story: opening, mother-cat cuts, Count moments, Usher refrain, ending | about 300 |
| 5 Shorts (30 s each, reusing game drawings, about 60 new each) | about 300 |
| Freed! cards, title cards, map idles, gags | about 340 |
| **Launch total** | **about 4,500** |

At 20 to 40 USD a drawing that is about 90,000 to 180,000 USD. One animator at 15 to 20 drawings a day needs 11 to 14 months, so plan **two animators**: a character animator for heroes and bosses, and an effects-and-props animator for guns, enemies, effects and cosmetics, giving about 8 months of drawing. Cosmetic sets (about 2,800 USD each) are extra and pay for themselves. Drawings are made in Adobe Animate from Fresco roughs. AI tools make roughs, timing tests and background paintovers only, never final frames, because line weight drifts between frames. Claude Code builds the game, systems and levels around placeholder art and swaps final sheets in as they arrive.

**Production plan.**
1. **Vertical slice (about 12 weeks):** Levels 1 and 3 with final heroes, the Pepper Mill, Old Sack, Ol' Crackle and 3 enemies, about 1,000 drawings. Gates: 120 fps on ProMotion and a steady 60 on an iPhone 12 with real boss sheets; texture memory inside the budget (if SpriteKit with ASTC fails it, swap in a small custom Metal 2D renderer before Act II); the touch gate; a 20-player playtest. Nothing else is drawn until the slice passes.
2. **The slice is the marketing:** weekly animation posts start from it, and the Arcade and publisher pitches use it.
3. **Then one act at a time,** Stage, Climb, Boss, guns included, each ending in a playtest.
4. **Updates** are built in the two months before each ship date: one gun (about 35 drawings), one set, and the update's level or mode.

## Spec v3 (numbers)

Units are points in a 1920 × 1080 reference frame; the height is fixed at 1080 on every device, and wider iPhones show more width. These numbers replace Spec v2, parts 07, 08 and 10 of variable-audit.md, and every "auto-run" value there.

**Size**
- Button standing 195 tall (18% of screen height); Bobbin alone 150; the pair with Bobbin riding 250 (23%).
- Collision box 70% of the drawn width, 85% of the drawn height; ducking halves the height. No cosmetic changes it.
- Art authored at 1080 tall, shipped at 0.75x on iPhone in compressed (ASTC) atlases, one atlas set per boss phase.

**Memory and frame rate**
- Floor device iPhone 12 (A14, 4 GB). At most 700 MB of textures resident: heroes, rig, worn cosmetics and the held gun 45 MB; the current boss phase 80 MB plus the next preloading; backgrounds 150 MB.
- A death never unloads textures, so Try again stays under 1 s.
- 120 fps on ProMotion (each 24 fps drawing holds exactly 5 refreshes), 60 fps elsewhere and when the device runs hot. Physics at a fixed 120 Hz.

**Movement:** every value in the table under "How it moves" is part of this spec. Key figures: run 520, jump 340 at 0.42 s, fall gravity 1.5x, fall cap 1,900 (2,500 holding down), running jump 395, coyote 0.10 s (touch 0.12), buffer 0.12 s (touch 0.15), dash 300 in 0.18 s with a 0.10 s dodge window and 0.35 s cooldown, scramble 240 for 1.6 s, mantle within 70, Close Shave 0.30 s at 35%.

**Throwing and guns**
- Flick: 4 damage, 7 a second, 1,600 a second, full screen. Its EX: a 50-damage volley of sewing buttons.
- Carried throw: 50 damage plus the object's effect, no pip. Heavy props at 0.8x speed.
- EX: 1 purr pip; 60 to 100 damage by gun (see the arsenal table). Purr Dash: 5 pips, 300 damage, 1.0 s safe.
- Headbutt Dash: 12 damage, once per 1.5 s on bosses. Bobbin Breakaway: 160 over 3 s.
- Close Shave: +50% damage for 1.5 s, +1 pip.
- Home bonus 2x on home-level common enemies. Weak gun: a stagger on main bosses (once per phase); 1.25x and one stagger on mid-bosses. Resisted: 0.8x (Story 0.9x). Cap: main bosses at most 15% faster than the flick, mid-bosses 25%.

**The damage model.** The real damage rate while dodging is about 22 a second (gun or flick at about half uptime, plus pips, carried throws, Close Shaves and Breakaway); a strong player reaches about 28.

**Bosses (total health across all phases)**

| Boss | Health | Phase split | Clean fight at 22 a second |
| --- | --- | --- | --- |
| Ol' Crackle | 2,400 | 35 / 35 / 30% | 1:49 |
| Snip and Snap | 2,600 (split between them) | 35 / 35 / 30% | 1:58 |
| The Mangle | 3,100 | 35 / 35 / 30% | 2:21 |
| Maestro Vox | 3,400 | 35 / 35 / 30% | 2:35 |
| Count Cobweb | 4,500 | 28 / 28 / 26 / 18% (last phase about 37 s) | 3:25 |

- **Mid-bosses:** Old Sack 750, the Ladle 750, Madame Pincushion 800, the Dress Form 850, Captain Loofah 850, the Silverfish Queen 900, Tempo 950, Jack Sprang 1,000, the Count's duel 1,000, the Pendulum 1,150: 34 to 52 s clean. Each turns at 50%: an arena turn (the engine changes floor, camera or tempo; 4 drawings) or a body turn (15 drawings: Pincushion, Dress Form, Loofah).
- **Attack choice:** a weighted bag, never the same attack 3 times running. Every combo ends in a 1 to 1.5 s recovery with the coral spot open. Phase changes are 2 to 3 s invulnerable set changes. Each phase adds one threat to a learned one; the last phase is neither the longest nor the hardest.
- **Tells:** a readable pose, a sound sting and a world cue (shadow, pencil line, glow), plus a star glint 0.25 s before release. At least 0.8 s in Acts I and II, 0.65 s in Act III, 0.5 s in Acts IV and V, 0.4 s on Expert. At most 3 threats at once in Acts I and II, 4 in Act III, 5 in Acts IV and V.
- **Arena physics:** the Mangle's drum turns in 45° steps every 6 s, warned 0.65 s ahead. Pulls (rollers, the horn) cap at 210 a second. Vox's gravity of 0.7x and 1.3x gives jumps of 486 and 262, so platforms there sit at most 262 apart.

**Enemy pacing**
- **Stages (4 to 5 min):** 60% fodder (1 to 3 hits), 30% specialists (shields, armour, arcs), 10% heavies (about 300 health); 50 to 60 kills. A group every 6 to 10 s of travel; never 12 s without a threat outside planned lulls. Three lock-rooms of 20 to 30 s, three waves each, the third mixed. Gun at 0:45, its home family within 30 s. Mid-boss preview at about 2:30 (a champion enemy uses one of its attacks, or the mid-boss crosses the background). Set piece at about 3:30, then a 15 s quiet lull, then the fight. Enemies idle (bunnies nap) and startle on sight.
- **Climbs (4.5 to 6 min):** four landing arenas, one every 1.5 screens, each 2 to 3 waves; 1 or 2 snipers between them. Spawns enter from the top and sides with a 0.8 s shadow or sound, never from below the camera. 40 to 55 kills. The mid-boss passes in the background twice.

**Health and failure:** 3 bells (4 with assist), 1.2 s safety after a hit, restart in under 1 s. Night-lights every 45 to 75 s of play.

**Camera**
- Stages: follow with a look-ahead of 260 toward where you face, eased over 0.4 s; vertical deadzone 120 above and below.
- Climbs: horizontal position locked to the shaft; the pair sits 40% up from the bottom. Shafts 1,500 to 1,920 wide.
- Bosses: one fixed screen per phase, no zoom-out (effect punches only). Scrolling phases move at a set speed with the pair at 35% from the left.

**The Hush in Climbs (Levels 2 and 8):** rises at 70 a second in the last third; steady climbing averages about 130. Contact costs a bell and pushes you up 200.

**Difficulty**
- **Story:** boss health 75%, phase checkpoints, Hush at 70% speed, Breakaway every 25 s, dodge window 0.16 s, scramble 2.4 s (on touch the cling holds without a direction), resisted guns 0.9x. Reaches the true ending and every story scene; only ribbons and Gold Reels need Regular. Never labelled easy.
- **Expert (after the credits):** tells 0.4 s, boss health 125%, Breakaway every 50 s, dodge window 0.08 s, no night-lights in Stages.
- **Assists:** a fourth bell; Sure Claws (no scramble drain); Auto-Throw; aim assist on touch (on by default).
- **Options:** Reduce Flashing (Breakaway, lightning, trails), Reduce Motion (shake and zoom), still line boil, hold or toggle Throw, captions for Button's calls, haptics off, movable and resizable touch buttons.

## The 15 levels

| # | Title | Type | Room | Gun found | New verb or idea | Ends with |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Shelf Life | Stage | Kitchen dresser | Pepper Mill (spread) | Move, jump, flick, pounce, carry | Mid-boss: Old Sack |
| 2 | Sink or Swim | Climb | Sink and tiled wall | Toothpick Crossbow (piercing) | Swap and the Special | Mid-boss: the Ladle |
| 3 | Toast of the Town | Boss | Countertop and stove | Pocket pick | EX and Purr Dash | Boss: Ol' Crackle |
| 4 | Pins and Needles | Stage | Sewing table | Pin Gun (machine gun) | Thread zip lines, tightropes | Mid-boss: Madame Pincushion |
| 5 | Spool Run | Climb | Thread rack and sewing machine | Thread Seeker (homing) | Claw Scramble and rear gunner | Mid-boss: the Dress Form |
| 6 | Cut It Out | Boss | Pattern paper | Pocket pick | The floor cut away | Boss: Snip and Snap |
| 7 | Rubber Duck Regatta | Stage | Bathtub | Soap Bar (grenade) | Riding Admiral Quack | Mid-boss: Captain Loofah |
| 8 | Down the Drain | Climb | Inside the pipes | Lucifer Match (flamethrower) | Light holds back the dark | Mid-boss: the Silverfish Queen |
| 9 | Spin Cycle | Boss | Laundry | Pocket pick | A turning floor | Boss: the Mangle |
| 10 | Keys to the Kingdom | Stage | Parlour piano | Magnifying Glass (laser) | Keys that play and move on the beat | Mid-boss: Tempo |
| 11 | Toy Box Brigade | Climb | Toy shelf and dollhouse | Cork Popper (shotgun); secret Firefly Jar | Brother Toss | Mid-boss: Jack Sprang |
| 12 | The Maestro | Boss | Gramophone | Pocket pick | The record sets gravity | Boss: Maestro Vox |
| 13 | Attic Storm | Stage | Attic | Hat-pin Rod (chain lightning) | Lightning reveals, wind lanes | Duel: Count Cobweb takes Bobbin |
| 14 | Clockworks | Climb | Inside Old Tock | Spring Ricochet (ricochet) | Button alone, then reunited | Mid-boss: the Pendulum |
| 15 | Midnight Forever | Boss | Old Tock's face | Pocket pick | Friends answer your throws | Final boss: Count Cobweb |

## Level scripts

Each script gives the story beat, four steps of play (introduce, develop, twist, finale) with the signature object moments, the gun, the enemy pacing, the fight that ends it, and the three Lost Ribbons. Length is play time without deaths.

**Ribbon rules.** In Acts I to III one ribbon per level needs a move learned later. Each Climb hides one ribbon behind a coral target only a Breakaway can hit. Boss ribbons: no bells lost, Expert, and one arena trick.

### Act I · The Kitchen

#### Level 1 · Shelf Life (Stage)
*Kitchen dresser · about 4 minutes · 112 BPM swing · gun: Pepper Mill*

**Story.** After the opening, Mrs. Brewster's steam key points up the dresser.

**Play.**
1. *Introduce:* in the cutlery drawer a spoon seesaws under you; a napping Dust Bunny teaches the flick; a sugar cube teaches carry and throw.
2. *Develop:* at 1:00 a pounce wakes the webbed pepper shaker, who sneezes out the **Pepper Mill**; bunnies arrive 20 s later and burst at 2x. Moth Ushers swoop, so you plant and aim up. Coral sugar crusts teach the pounce.
3. *Twist:* **the Teacup** rings and tips as you walk its rim; you drop into cold tea onto a sugar-cube raft that dissolves in 6 s. Cups swing from hooks on the beat.
4. *Finale (set piece):* the big brown teapot tips: its spout becomes a bridge, its pour a waterfall you climb on stacked saucers, its lid a rolling wall you duck. Scale moment: the whole dresser.

**Enemies.** About 50 kills, two lock-rooms; Old Sack slumps in the background at 1:40.

**Mid-boss: Old Sack (750).** Hanging flour clouds (go under) and burped-out bunnies. *Turn:* he rips and a flour dune rises as sinking floor. Weak: Pepper Mill. Freed, he sneezes you down to the sink.

**Ribbons.** Atop the highest swinging cup. Inside the cookie tin (pounce the lid twice). Behind the spice rack (Bobbin's gap, after Level 2).

#### Level 2 · Sink or Swim (Climb)
*Sink to windowsill · about 4.5 minutes · 96 BPM Hawaiian swing · gun: Toothpick Crossbow*

**Story.** The Ladle pulls the plug; grey suds rise with the Hush in them.

**Play.**
1. *Introduce:* Swap unlocks. Button leading, the Headbutt Dash breaks burnt crusts; Bobbin leading, the Tail-Spin slips the rack's gaps and the Flutter crosses wide ones. Rack plates ring, tip and take wall-jumps.
2. *Develop:* at landing 1 the webbed toothpick jar gives the **Toothpick Crossbow**: bolts skewer lines of bunnies and lodge in the sponge wall as pegs. Forks jab on the beat; bubbles rise as lifts.
3. *Twist:* **Inside the Glass** the room warps around you; then **the Drip**: crown splashes bounce you 1.4x. Cracked tiles fall; swap mid-air to dash through.
4. *Finale:* the suds rise at 70 a second, drips falling from above, all the way to the tap.

**Enemies.** Four landings, Usher snipers between, about 45 kills; the Ladle swings in the background twice.

**Mid-boss: the Ladle (750).** Swings like a bell, flings suds in arcs. *Turn:* it slams the tap open and a jet sweeps the ledge (jump; the dash can't pass). Weak: Toothpick (pins its handle). Freed, it bows into a bridge.

**Ribbons.** Under the sponge (dash). In a wine glass on the sill (Brother Toss, after Level 11). The coral knot behind the soap dish (Breakaway).

#### Level 3 · Toast of the Town (Boss)
*Countertop and stove · about 1:49 clean · 140 BPM hot jazz · Pocket pick*

**Before the fight.** A 60 s counter path teaches the EX and fills the meter for a first Purr Dash.

**Boss: Ol' Crackle (2,400).** The chrome toaster guarding the dumbwaiter; his chrome reflects you, warping as he heats. Title card "Ol' Crackle in Burnt to a Crisp."
- **Phase 1, Popping Mad.** Toast mortars with landing shadows; slots glow 0.8 s before a volley. A sugar cube or an EX into an open slot melts to caramel and jams him for 2 s.
- **Phase 2, Hot Pursuit (scrolling).** Ride the rolling egg timer after him; jump his low cord whip; butter pats slick the counter.
- **Phase 3, The Lever.** On the stove, burners light 1-2-3; stomps spring egg cups up; ride one and dash the web knots off his lever. **Rule-break:** he raises his crumb tray as a shield; a carried cube knocks it down.

**Weak:** Pepper Mill (a burst into his vent and he sneezes away his next volley). **Freed!** Redrawn gleaming, he pops a golden slice butter-side up; it becomes the dumbwaiter floor and its charm joins the rig. A 4 s cut to the first grey stripe on Mother's tail, then the unlock card.

**Ribbons.** No bells lost; Expert; jam all three slots in one volley.

### Act II · The Sewing Room

#### Level 4 · Pins and Needles (Stage)
*Sewing table · about 4.5 minutes · 120 BPM foxtrot · gun: Pin Gun*

**Story.** The dumbwaiter opens on a sewing table under a mustard lamp. The Usher bows open the hatch; a thimble lands on him.

**Play.**
1. *Introduce:* fabric hills sag under you; zip down threads hung from the thimble, which you can carry and drop to trap an enemy for 3 s.
2. *Develop:* at 0:45 the tipped pin tin gives the **Pin Gun**: Ushers are pinned to the wallpaper like specimens (2x), and pins in coral cork become footholds. Tightrope threads carry only Bobbin leading.
3. *Twist:* ride **the Tape Measure**'s tongue home as centimetre marks fly past; then wade waist-deep inside **the Button Box**.
4. *Finale (set piece):* the tin tips; pins rain and stick in as platforms while the Hush drags a sheet in from the left.

**Enemies.** About 60 kills, three lock-rooms; at 2:30 a champion pincushion fires Madame's fan.

**Mid-boss: Madame Pincushion (800).** Pin fans and a strawberry-charm yo-yo. *Turn (body):* she rolls across the floor. Weak: Pepper Mill. **Resists the Pin Gun:** she eats the pins and fires 3 back, the first lesson that resistance exists. Freed, she pins a zip line to the sewing machine.

**Ribbons.** At the tip of the highest thread (Flutter). Inside the button box lid (dash). Inside the mustard lamp (shock its wire with the Hat-pin Rod, after Level 13).

#### Level 5 · Spool Run (Climb)
*Thread rack and sewing machine · about 5 minutes · 132 BPM swing · gun: Thread Seeker*

**Story.** Up the tall thread rack, then the sewing machine itself.

**Play.**
1. *Introduce:* **Claw Scramble** up cloth-wrapped pegs and mantle onto spools; hang from thread and fire as rear gunner. Spools spin under you, keep turning 0.5 s after you step off, and carry you sideways.
2. *Develop:* at landing 2 the webbed needle-threader gives the **Thread Seeker**: loops curve into Ushers in dark corners (2x), and a trail between two hits ties off as a rope for 2 s.
3. *Twist:* **the Feed Dogs:** fabric moves in 4-step pulses under a needle hammering on the beat; the belt wheel turns into a ladder.
4. *Finale (set piece):* the needle stitches up the shaft wall; ride the fabric it pulls and stay off the stitch line.

**Enemies.** Four landings, about 50 kills; the Dress Form climbs past outside the shaft at 1:30 and 3:30.

**Mid-boss: the Dress Form (850).** Tape-measure arms swing, pins drop. *Turn (body):* her head falls off and she lunges headless. Weak: Pin Gun (pins her to the wall), a reason to walk past the new gun. Resists: Pepper Mill (no nose). Freed, she lifts the brothers onto the pattern paper.

**Ribbons.** Inside the bobbin case (ricochet a spring bead off its latch, after Level 14). On the top peg (wall-jump the rack's back). The coral oil can (Breakaway).

#### Level 6 · Cut It Out (Boss)
*Pattern paper · about 1:58 clean · 150 BPM tango · Pocket pick*

**Boss: Snip and Snap (2,600, split).** Twin shears who argue, cutting the paper floor out from under you. Title card "Snip and Snap in A Cut Above."
- **Phase 1, Sibling Rivalry.** A dotted pencil line shows each cut 0.8 s ahead; the piece drops a beat later. The twin you hurt more speeds up.
- **Phase 2, Scissor Kick.** They lock into a rolling wheel, fold the paper into a ramp, then split into a pincer.
- **Phase 3, Odd One Out.** Only pinned fabric strips remain over the void. Hit only the hushed grey twin; the coloured one shields you once per cycle. **Rule-break:** the coloured twin cuts your strip by mistake, then catches you. Finish by throwing their loose screw, or an EX, at the hinge.

**Weak:** Thread Seeker (jams the pivot, cancelling the next wheel). **Resisted:** Pin Gun (they snip pins in half). **Freed!** They cut a door, and the cut-out drifts off as two paper kittens holding hands. The screw charm joins the rig; they open the Wardrobe as tailors. The first rating request may show here.

**Ribbons.** No bells lost; Expert; make both twins cut the same strip.

### Act III · The Waterworks

#### Level 7 · Rubber Duck Regatta (Stage)
*Bathtub · about 4.5 minutes · 104 BPM calypso · gun: Soap Bar*

**Story.** Admiral Quack offers a ride across the tub; the Usher bows on the tub edge and is splashed.

**Play.**
1. *Introduce:* push Admiral Quack from his back; he stops at an object every 6 to 8 s, so it never autoscrolls. The bath sponge is the carryable: thrown, it lands as a springboard.
2. *Develop:* at 0:45 the webbed soap dish gives the **Soap Bar**: Silverfish spin out on its slick (2x), Clothespin Crocs jam open as steps, and a bar on water floats as a raft. On **the Skin**, water domes bounce you and Bobbin leading skitters.
3. *Twist:* **the Tap Opens:** the tub fills and the camera dips under (muffled sound, throws at 0.6x, bubble lifts); drips rock the duck.
4. *Finale (set piece):* the plug chain is yanked and you climb its links above the whirlpool.

**Enemies.** About 55 kills, three lock-rooms on sponge islands; the Captain's raft passes at 2:00.

**Mid-boss: Captain Loofah (850).** Bubble cannonballs over his raft wall, a toothbrush club. *Turn (body):* the raft sinks; he surfaces under you behind a 0.8 s ripple. Weak: Soap Bar. Resists: Toothpick (he picks his teeth with it). Freed, he points to the drain.

**Ribbons.** In the shampoo cap (soap). On the hanging towel (Brother Toss, after Level 11). Behind the plug chain (climb it).

#### Level 8 · Down the Drain (Climb)
*Inside the pipes · about 5 minutes · 88 BPM slow blues · gun: Lucifer Match*

**Story.** Freed Crackle heats the boiler. In the dark, Bobbin carries the light and leads; Button's ears go flat.

**Play.**
1. *Introduce:* at landing 1 the webbed match-safe gives the **Lucifer Match**, endless here: a ring of light that burns web and lights wicks. A drip puts it out until you relight it; ducking shields it. Silverfish flee and burn (2x).
2. *Develop:* steam vents puff on the beat to lift you; Silverfish swarm from side pipes, a glint first.
3. *Twist:* **Water Hammer:** a bulge climbs the pipes and platforms drop 40 as it passes; then the pipe organ rises and falls to the music.
4. *Finale:* the Hush rises at 70 a second; keep the match lit through the drips. Scale moment: the whole plumbing stack.

**Enemies.** Four landings, about 45 kills; the Queen's tail slides past twice.

**Mid-boss: the Silverfish Queen (900).** Lunges from the dark; shed scales bounce as shots; her coral belly shows only in your light. *Turn (arena):* she coils round the shaft and the camera turns with her. Weak: Lucifer Match. Resists: Soap Bar. Freed, she lights the way out.

**Ribbons.** In the U-bend (cork the drip that drowns your match, after Level 11). Above the boiler (Flutter on a puff). The coral valve wheel (Breakaway).

#### Level 9 · Spin Cycle (Boss)
*Laundry · about 2:21 clean · 128 BPM hot jazz · Pocket pick*

**Boss: the Mangle (3,100).** A hand-cranked wringer washer, and you fight inside his drum. Title card "The Mangle in Wrung Out." Sponges lie in the arena.
- **Phase 1, Wash.** The drum turns in 45° steps every 6 s, warned 0.65 s ahead by a clunk and glowing rivets. Sock eels swim through the suds.
- **Phase 2, Rinse.** He floods the drum; fight from floating clothes pegs while hose jets sweep (jump them; the dash can't pass).
- **Phase 3, Wring.** His rollers pull you toward the middle at up to 210 a second; shirts slide out flat as blades. Hit the coral crank. **Rule-break:** he reverses the crank and the pull becomes a push.

**Weak:** Soap Bar (the suds overflow; he chokes and skips his next jet). **Resisted:** Lucifer Match (only steam). **Freed!** One twist wrings the grey out of a sheet, and it unrolls in colour as a rope ladder up the laundry chute; the peg charm joins the rig. He hears Old Tock miss a chime. A 4 s cut: the stripe climbs Mother's back.

**Ribbons.** No bells lost; Expert; make a sock eel bite the crank.

### Act IV · The Parlour and Nursery

#### Level 10 · Keys to the Kingdom (Stage)
*Parlour piano · about 5 minutes · 120 BPM ragtime · gun: Magnifying Glass*

**Story.** Tin soldiers march on the piano lid; the Usher bows and a metronome weight drops on him.

**Play.**
1. *Introduce:* keys play a note and sink as you land. The toy block (heavy) stacks into steps. Pounce a Tin Soldier's wind-up key and he sits and salutes.
2. *Develop:* at 0:45 the hushed music stand releases the **Magnifying Glass**: the beam pierces lines of soldiers, who melt and sit (2x), and melts candle wax into steps.
3. *Twist:* **the Strings:** inside the lid, strings hum as tightropes; a flick plucks one and shakes enemies off; hammers strike on the beat as platforms.
4. *Finale (set piece):* freed Snip and Snap cut the player-piano roll loose; it drops in and you climb its punched holes on the beat.

**Enemies.** About 60 kills, soldier lines firing cork pellets, three lock-rooms; Tempo ticks on the lid at 2:30.

**Mid-boss: Tempo (950).** The room follows his beat; his arm sweeps the floor. *Turn (arena):* he speeds up every 10 s. Weak: Magnifying Glass (he skips a beat). Resists: Soap Bar. Freed, he slows to a calm beat.

**Ribbons.** On the candlestick (wall-jump the music stand). Under the sustain pedal (pounce). Inside the sheet music (Bobbin through the fold).

#### Level 11 · Toy Box Brigade (Climb)
*Toy shelf and dollhouse · about 5.5 minutes · 116 BPM march · gun: Cork Popper; secret Firefly Jar*

**Story.** The Count's tin army holds the top of the nursery shelf; the dollhouse in it is his home.

**Play.**
1. *Introduce:* **Brother Toss** lifts Bobbin 420 to ledges; Button climbs his scarf. Soldiers fire down.
2. *Develop:* at landing 2 a webbed toy pop-gun gives the **Cork Popper**: bursts knock soldiers off ledges, and a cork plugs a watering can's drip curtain. **The Pop-up Book:** a dash turns the page and a castle folds up as the next floor.
3. *Twist:* **the dollhouse minute,** their size again, no enemies: one teacup, a self-portrait, a calendar struck out by broom marks. Bobbin dozes; Button sits watch. Wind the music box and a doily lifts off the **Firefly Jar**.
4. *Finale (set piece):* ride or duck **the Marble** rolling down the shelf, then climb the cannonballs the tin cannon lodges in the wall, under fire.

**Enemies.** Four landings, about 50 kills; Jack's lid pops in the background twice.

**Mid-boss: Jack Sprang (1,000).** Pops from three boxes, spring punches, wall bounces. *Turn (arena):* all lids open, two decoys. Weak: Cork Popper; fireflies gather on the real box. Resists: Pin Gun. Freed, he springs you up to the gramophone.

**Ribbons.** In the dollhouse attic (Toss through the chimney). On the rocking horse (pounce its mane). The coral toy drum (Breakaway).

#### Level 12 · The Maestro (Boss)
*Gramophone · about 2:35 clean · 100 to 160 BPM, changing · Pocket pick*

**Boss: Maestro Vox (3,400).** A grand gramophone with a horn for a mouth. The music is the boss, and every sound is visible. Title card "Maestro Vox in Play It Again." Toy blocks lie in the arena.
- **Phase 1, Overture.** On the spinning record, sound rings fly from the horn with gaps to jump through; notes fall as bombs on the beat.
- **Phase 2, Scratch.** Slow songs set gravity to 0.7x (jumps of 486), fast ones to 1.3x (262); platforms sit at most 262 apart. The record reverses.
- **Phase 3, Encore.** A stack of discs spinning at different speeds. The horn inhales, pulling at up to 210 a second for 1 s, then blasts. Hit the coral needle. **Rule-break:** he plays your own shots back at you as notes.

**Weak:** Cork Popper (a cork plugs the horn; muffled, he skips his next blast). **Resisted:** Magnifying Glass (the brass reflects it). **Freed!** A lullaby sends the tin army to sleep in rows, and his horn tips down as a slide. The tuning-fork charm joins the rig.

**Ribbons.** No bells lost; Expert; send a block down his horn during the inhale.

### Act V · The Attic and the Clock

#### Level 13 · Attic Storm (Stage)
*Attic · about 5 minutes · 136 BPM stormy swing · gun: Hat-pin Rod*

**Story.** Rain and lightning; the freed Mangle wrings the flood from the doorway. The Count waits at the far end.

**Play.**
1. *Introduce:* lightning flashes show the next platforms. The cork bounces three times. At 0:45 the hat box gives the **Hat-pin Rod**: arcs chain through flights of Ushers (2x) and run along wet floors and metal.
2. *Develop:* wind lanes push you and carry shots; **the Dust Sheets** billow as hills. Shock a puddle to power the old fan and open a lane.
3. *Twist (set piece):* pounce **the Mousetrap**'s cheese plate and its bar launches you 2 screens; then lightning topples the wardrobe across the rafters as the new floor, its doors flapping as wind lanes.
4. *Finale:* ride the wind-blown rocking horse across the flooded trunks.

**Enemies.** About 60 kills, three lock-rooms lit only by lightning.

**Duel: Count Cobweb (1,000).** Rapier flourishes; he bows before every big attack, and a hit mid-bow pops his monocle. *Turn:* lightning shows only his silhouette. Weak: Hat-pin Rod. Resists: Thread Seeker. At 0 he bows, webs Bobbin, strips the ride and the guns from the rig and carries Bobbin into Old Tock. A 4 s cut: Mother grey to the ears.

**Ribbons.** In the hat box (dash the lid off). On the weathervane (wind-lane jump). Behind the portrait (dash through the canvas).

#### Level 14 · Clockworks (Climb)
*Inside Old Tock · about 6 minutes · tempo follows the tick (Vox sets it) · gun: Spring Ricochet*

**Story.** Button climbs alone into the clock for his brother.

**Play.**
1. *Introduce:* Button alone at 570, no flick, only the dash and the Rise, his back empty. Gears turn on the tick. Enemies can be avoided; crusts block the way. Each landing's hoard pedestal holds one of Bobbin's guns, and Button carries them up.
2. *Develop:* the reunion, playable. Bobbin throws off his little cape, it floats down the shaft, and his first flick fires by itself to save Button. Flick, Swap, Toss and the Pocket return. A loose hairspring gives the **Spring Ricochet**: beads bounce off brass and wood, die on cloth, and hit round gears.
3. *Twist:* **the Chime:** the bell's visible ring lifts you 300 and stuns enemies. Springs fire on the tick; escapement teeth snap.
4. *Finale:* time runs backward for 30 s and the Hush falls instead of rising.

**Enemies.** Four landings, about 40 kills, most after the reunion.

**Mid-boss: the Pendulum (1,150).** The great weight swings across the shaft. *Turn (arena):* webbed cogs throw teeth. Weak: Spring Ricochet (beads jam the teeth). Resists: Magnifying Glass (the brass bounces it back as a hazard-red ray). Freed, it swings the brothers onto the clock face.

**Ribbons.** In the chime hammer (pounce). On the winding drum (climb its chain). The coral moon dial (Breakaway).

#### Level 15 · Midnight Forever (Boss)
*Old Tock's face · about 3:25 clean · 120 BPM, the four themes braided · Pocket pick*

**Final boss: Count Cobweb (4,500).** On Old Tock's face at one second to midnight; corks lie on the face. Title card "Count Cobweb in Midnight Forever."
- **Phase 1, The Waltz.** Cape sweeps hide him; webs stick to the floor as hazards; he bows before every big attack.
- **Phase 2, The Web.** Climb his giant web while he drops from above. **Rule-break:** he cuts it and the whole arena falls one screen.
- **Phase 3, The Friends.** Each heavy throw (an EX or a cork) makes a rig charm glow and a freed boss answer: Crackle's toast, the shears' cuts, the Mangle's wringing, Vox's stunning chord.
- **Phase 4, One Second (about 37 s).** Climb the sweeping minute hand while he holds the key; the last hit knocks it loose. Button steps back and Bobbin turns the key.

**Weak:** Lucifer Match (it burns his floor webs; the Act III lesson pays off). **Resisted:** Thread Seeker. **Ending:** six o'clock in one sweep, colour back, Mother first. Bobbin's thimble becomes the Count's roof behind the pendulum, and he lifts his hat. The game's blooper reel rolls under the credits, then the tea-party sting.

**Ribbons.** No bells lost; Expert; trigger all four friends in one phase.

## Decisions and why

1. **How many guns at launch: 10 plus a secret, not 6 plus updates.** The six-at-launch view (weapons round 1, bosses, story, market) is cheaper (about 130 drawings) and spreads trailer moments across updates. The ten view (weapons round 2, immersion) gives every Stage and Climb its own gun, which is what Herman asked for: several room-made guns, one strong against a whole level. Ten wins. Cost: about 255 more drawings (about 6% of the budget, 5,000 to 10,000 USD, 3 weeks for the second animator). Overload is handled by carrying one gun at a time, no new buttons, and pickups you may walk past. Updates still add one gun each, so there are 15 by month 11. The Firefly Jar stays as a secret because psychology wanted a "you explored" reward.
2. **Where guns come from.** Each is woken from a small hushed object of its own room (weapons' supply object, story's gift). Boss-given guns were dropped: a gun arriving after its boss helps only in the next act. Freed bosses give rig charms that power the Friends phase instead.
3. **Dash versus Headbutt.** The Special becomes a true dash with a dodge window for both leaders. With Button leading it is the Headbutt Dash and keeps every object verb (crusts, webs, lids, pages, Crackle's knots), so no level changes; with Bobbin leading it is the Tail-Spin. Damage stays 12 and counts once per 1.5 s on bosses, so spamming it never beats the cap.
4. **The Slide and swipes are cut.** Touch must stay at 4 buttons with no swipes; down + Special was too easy to misfire on glass. Duck covers low attacks.
5. **No Big Throw button.** Herman's 4-button limit made v2's fifth button impossible. Room objects are carried and thrown by hand (immersion's hands-and-rig rule), and Y or a double tap of Throw fires the gun's EX. Both count as heavy throws, so no boss trigger changes.
6. **Weak guns on main bosses: a stagger, not damage.** Weak hits of 1.5x (bosses) or 1.35x (weapons) broke the 15% cap. A once-per-phase stagger plus a unique hurt drawing is visible, worth about 7%, and keeps balance. Mid-bosses are short, so there a weak gun deals 1.25x.
7. **Resisted guns: 0.8x, none in Act I.** 0.5x (weapons round 2) punished a title-card pick made before the player knew the fight. 0.8x with a deflect gag teaches without hurting; icons appear after the first take and a retry changes the pick in 1 tap.
8. **Boss health up 15%.** Guns, Close Shaves and carried throws lift real damage from 20 to about 22 a second; the raise keeps v2's fight lengths. Snip and Snap sit at 2,600, not 2,750, to stay under 2:00, and the Count's last phase is cut to 18% so it lasts under 40 s.
9. **Guns never change movement.** The Magnifying Glass slow-walk and the recoil push were dropped; gap budgets stay true and recoil is drawn plus a 6 px camera kick.
10. **The unlock stays 9.99 USD,** with 40% off in launch week and 50% on the anniversary and Lunar New Year. It matches Dead Cells and Balatro and includes Sunday Best, so buyers get a set before anything is sold to them.
11. **Cosmetics only for unlock owners.** A free player sees one offer, the house; before the unlock the Wardrobe shows try-ons only. This keeps the Act I card clean and the game from reading as a cosmetics shop.
12. **Paid art galleries were dropped.** The Director's Reel (pencil tests for 2.99) would sell a Gold Reel reward, and a reward you can buy stops saying "you got better." All galleries are earned.
13. **Rides at kitten scale.** Rides must be under 1.5 cm real size, so the matchbox and pocket-watch rides became the Salt-Spoon Saddle and the Wristwatch Rig. The Count's cape is never wearable, because Bobbin throws it off; the ending gives a Winding-Key charm instead.
14. **Film stocks only in Photo Mode and replays;** in play they would blur the Hush's grey and the last-bell cue.
15. **Cosmetic revenue is planned at 10,000 to 11,000 USD a month, not 15,000.** The cosmetics designer's check was more conservative than the market's; 15,000 is the upside through updates.
16. **One ask per card.** Act I's Freed! card shows only the unlock offer; the rating request moves to Act II onward, once per version.
17. **Rehearsal for long bosses.** A Count take of over 3 minutes breaks a phone session; practising a reached phase from the death card fixes it without shortening real takes.
18. **No time pressure in live content.** Encores, Boss Rush and event sets stay available for good; leaderboards are friends-only with global opt-in.
19. **The guilt premise stays comic.** The mother cat greys with story progress, never with deaths, and no death card mentions her.
20. **Scramble stamina stays,** but Regular walls ask at most 1.2 s between rests, Story gives 2.4 s, and the Sure Claws assist removes the drain.
21. **Mid-bosses turn at 50% instead of having two full phases,** fitting the 80-drawing budget: seven arena turns and three body turns, about 75 drawings in all.
22. **Shorts cut from 15 to 5.** Fifteen 25 s cartoons would cost thousands of drawings; one per act, reusing game drawings, keeps the "ribbons pay in cartoons" promise at about 300 drawings.
23. **Two animators.** The launch scope grew to about 4,500 drawings; one animator would need 11 to 14 months.
24. **The first gun is the Pepper Mill at 1:00 of Level 1,** not the soap: every gun comes from its own room, and the soap grenade is Act III's centrepiece.
25. **Arena forces capped:** the Mangle's drum turns in warned 45° steps, pulls cap at 210 a second, and Vox's gravity sets platform gaps, so movement stays fair everywhere.
