# Button & Bobbin: The Midnight House

Dec 14, 2026 · @Herman

Two kitten brothers, shrunk to the height of a thimble at the stroke of midnight, run through a living house of giant everyday objects to win back the key that brings the morning. It is an original 2D platformer with manual run, grab-and-throw and boss fights, in the look of late-1930s Technicolor cartoons: 15 levels across five rooms of one house, five bosses, one brother running while the other rides on his back and throws.

The full check of 170 variables across 17 parts, the fix for each one, and the improvement loop are in Variable audit. Where its shared spec gives a number or a change (speeds, jump, kitten size, Bobbin's colour, Brother Toss in Level 11), it overrides this tab.

## At a glance

- **Genre:** 2D platformer with manual run, grab-and-throw and boss fights. You steer the brothers: walk and run left and right, stop, turn around. Single player on iPhone and iPad, landscape, with 2-player co-op when two controllers are connected. Free with Act I, one 6.99 USD unlock for the rest.
- **Length:** 15 levels of 3 to 7 minutes. About 70 minutes for a first run, 5 to 6 hours to find everything.
- **The hook:** Button runs, Bobbin rides on his back and throws. One button swaps them, even mid-air. Get hit and the rider tumbles off.
- **The world:** Larkspur House at midnight. Teacups are three-storey buildings, a spool of thread is a wheel you ride, and every object is awake and moving to the music.
- **The look:** hand-inked cel characters over painted gouache rooms, film grain, airbrushed glow, dusty rose against teal.
- **The threat:** the Hush, a grey dust-web that drains colour and turns living objects back into still things. It creeps behind you in every act.

## Inspiration pillars

Three games set the feel. They are inspiration only: the characters, levels and art are original.

- **Cuphead, for the ink and the bosses.** Hand-inked 1930s-style characters with a light line boil (each outline redrawn 2 or 3 times and cycled, so even still characters feel alive), and bosses with huge personalities: a title card before the fight, a taunt pose, a "Freed!" card at the end. Bosses stay short and intense, 2 to 3 minutes. We keep our softer storybook palette. Like Cuphead, you decide where the brothers go with tight, readable controls, and a boss fight is a set piece, not a chase.
- **Nintendo's Switch-era platformers, for the polish.** Every idea teaches itself without text, one new idea per level, used in fresh ways until it is spent. Every jump, landing and pickup feels good on its own, before any level is built.
- **The Chip 'n Dale box-throwing classic, for doing a lot with little.** One verb, pick up and throw, and a whole world built around it. Every room has its own "box": a matchbox in the kitchen, a thimble in the sewing room, a soap bar in the bathroom, a block in the nursery. It is always there to grab, it is what you throw at things, and carried overhead it blocks one hit from above (a drip, a cork pellet, a falling crumb).

**Minimal tech, maximum life.** That box-throwing game felt alive with very little: small sprites, few moves, but everything reacted. Same rule here: six verbs, and every object you can touch reacts with a face, a sound and a bob on the beat. The tricks are cheap ones: line boil, one shared beat-bob effect, palette swaps per act, two-frame face swaps.

**Length.** The story and all 15 levels stay. Only the boss fights are kept tight, so each one hits hard and ends before it drags.

## The benchmark: what a game at this level needs

This is the bar, built from the bottom up from what well-regarded indie platformers get right: Celeste, Cuphead, Super Meat Boy, Bit.Trip Runner, Unravel, Little Nightmares, Ori and the Blind Forest and Shovel Knight, with Rayman Legends' music levels as a bigger-studio reference for rhythm running. Every part of the design below is checked against these lines in the last section.

| # | Pillar | What the best do | The bar for this game |
| --- | --- | --- | --- |
| 1 | Feel | Celeste forgives a late jump (coyote time), remembers an early press (jump buffer) and lets you control jump height. Super Meat Boy restarts in under a second. | Coyote time 0.1 s, jump buffer 0.12 s, variable jump, restart under 1 s, no lives system. |
| 2 | Fair hazards | Bit.Trip Runner shows every hazard before it arrives and lets the music teach timing. Celeste and Cuphead keep the controls tight and readable, so a death is always the player's own. | You steer: walk 2.5 and run 5 kitten-lengths a second, stop in 3 frames, turn in 6. Camera leads 60% of the screen (18 of 30 kitten-lengths) ahead in the facing direction. Every hazard is seen and heard 1.5 s before contact at top speed (3.6 s of sight at run speed). |
| 3 | Few verbs, many uses | Celeste builds whole chapters from its dash plus one new object. | 6 core verbs. Each level adds one idea, and every idea comes back later with a twist. |
| 4 | Level structure | The four-step pattern Nintendo designers describe: introduce safely, develop, twist, final test. | Every level script follows introduce, develop, twist, finale. |
| 5 | Depth for all players | Celeste: a main path most people finish, strawberries and B-sides for experts, an Assist Mode. | Main path for casual players. Ribbons, Gold Reels and Shorts for experts. Assist options. |
| 6 | Pacing | Short stretches between checkpoints, so failure stings but never punishes. | A checkpoint every 20 to 40 s. A breather after every set piece. |
| 7 | Style in one screenshot | Cuphead commits to one era and one technique, from menu to credits. | One era, one technique, everywhere, including menus, maps and loading. |
| 8 | Readability | What you can touch never blends into scenery. | Inked, flat-coloured characters and objects in play. Painted, line-free backgrounds. Hazards marked by shape and motion, not colour alone. |
| 9 | Music that plays with you | Rhythm levels where jumps land on the beat. | Every level has a tempo. Hazards and living objects move on it. Music layers grow with your combo. |
| 10 | Story told through play | Little Nightmares and Unravel tell almost everything without text. | No dialogue boxes. Title cards, pantomime, steam pictograms and things you see happen. |
| 11 | Bosses as exams | Cuphead and Shovel Knight bosses have learnable, telegraphed patterns in phases. | 5 bosses, one per act, 3 phases each, each testing that act's ideas. |
| 12 | Scale and wonder | Unravel and Little Nightmares make an ordinary room feel huge through a tiny hero. | Kittens stand 2 cm tall. Every shot carries a scale cue. |
| 13 | Immersion | Ori keeps the flow unbroken and the world alive around you. | One continuous house. Each level ends where the next begins. Almost no HUD. |
| 14 | Replay | Collectibles that reveal secrets rather than pad time. | Ribbons open bonus cartoons. Gold Reels reward a full, clean run. |
| 15 | Accessibility | Colour-blind safe signals, assist settings, remappable controls. | The palette leans on red and teal, so hazards also use outline shape, motion and sound. |
| 16 | Indie scope | Shovel Knight: tight scope, modular art kits, reused rigs. | 5 art kits (one per act), shared enemy rigs, 5 bosses, no 3D. |

## The story

**The rule of the house.** In Larkspur House, an old three-storey house with a clock tower in its attic, the objects wake at midnight and dance until dawn. Old Tock, the great clock in the attic, keeps the night honest: when he strikes six, the house goes still again. There is one old rule the objects whisper about. Anyone still awake at the twelfth stroke of midnight shrinks to the size of a thimble until the morning.

**The night it goes wrong.** Two kitten brothers, Button and Bobbin, sneak down to the kitchen for the cream jug. The clock strikes twelve. They shrink. The teapot on the shelf opens one eye, then her lid, and laughs. That same minute, Count Cobweb, a spider in a moth-eaten opera cape, lowers himself on a thread through the attic and steals Old Tock's winding key. With the clock unwound, morning can never come. The house will stay awake under his web forever, and the brothers will stay thimble-sized forever.

**Why the Count does it.** Every morning, when the house goes still, the maid's broom sweeps his webs away. Every night he spins them again. He is tired of being swept. Midnight forever means he finally gets to keep a home. He is the villain, but he is not cruel, and that matters for the ending.

**What the Hush is.** With Old Tock unwound, the night never ends, and the Hush is what an endless night does to a house. Objects are meant to dance until six and then rest. Kept awake past their hour, they grow tired, then grey, then still: a drift of dust and web that rolls through the rooms and drains the colour out of everything it touches. The Count steers it with his threads, and the ones he wraps in web become his servants. Those are the bosses. Freeing a boss lets that room rest in colour again, which is why every room the brothers clear stays bright behind them.

**The journey.** The key is in the attic, at the top of the house. The brothers must climb there room by room, never lingering, because the Hush is always creeping in behind them. Each room's boss is a cursed object. Beating it tears off the web, the colour floods back, and the freed object helps them up to the next room.

1. **Act I, the Kitchen.** The brothers learn to run as a team. They meet Mrs. Brewster the teapot, see the Count steal the key and free Ol' Crackle the toaster, who pops them up the dumbwaiter.
2. **Act II, the Sewing Room.** Threads, pins and a waking sewing machine. They free Snip and Snap, twin shears who quarrel the way brothers do, except they never learned to work together.
3. **Act III, the Waterworks.** Bathtub, pipes and laundry. Down in the dark pipes they learn the Hush is afraid of light. They free the Mangle, who wrings a sheet into a rope ladder up the laundry chute.
4. **Act IV, the Parlour and Nursery.** The house's music room and the Count's tin-soldier army. In the dollhouse, for one quiet minute, everything is their size again. They free Maestro Vox the gramophone.
5. **Act V, the Attic and the Clock.** In the storm, the Count catches Bobbin in his web. Button runs alone into the clockworks, frees his brother, and together they face the Count on the face of Old Tock at one second to midnight.

**The ending.** Every freed object comes back to help in the final fight. The brothers wind Old Tock, and his hands sweep from midnight to six in one time-lapse while the whole lost night plays out on the walls. Dawn floods the clock-face window gold, and colour returns to the house room by room as every object settles to sleep at last. The Count, shrinking in the sunbeam, waits for the broom. The brothers lead him to the one corner the broom never reaches, behind Old Tock's pendulum, and he lifts his hat. The kittens grow back to full size and wake on the kitchen shelf beside the teapot. Was it a dream? Mrs. Brewster's lid lifts, and she winks. A short post-credits sting is free for everyone: the Count pouring tea for a moth from a thimble tea set. Finding all 45 Lost Ribbons opens a separate 60-second epilogue cartoon, his tea party with every friend you freed.

**The opening sequence.** No words, about 90 seconds. Iris in on the house at night, rain clearing. A title card in period lettering: "A Button & Bobbin Cartoon." The kittens tiptoe past the sleeping mother cat. Old Tock's chime counts twelve, and on each stroke the camera cuts closer: the kittens shrink in three squash-and-pop steps. The teapot wakes. Through the doorway the Count's silhouette crosses the moon in the attic window with the key. The first grey wisp of the Hush curls under the kitchen door. Mrs. Brewster puffs a steam picture of a key and points up. Button grins, Bobbin climbs on his back, and the run begins.

## Characters

**Button (the runner).** Older by four minutes. A round, coral-red ginger kitten with a cream muzzle and belly, black ink socks, a teal neckerchief with a tiny bell, and a crooked tail-tip. Loud, brave, always jumps first. His animation is weighty: big squash on landing, a proud chest-out idle. When he leads, he can **Headbutt**, a short charging dash that smashes sugar crusts, crates and webs, and he can push and ride heavy objects.

**Bobbin (the rider).** The younger brother. A small kitten in warm creamy snow-white with a thick ink outline, pink ears and big sky-blue eyes; the outline and coral scarf keep him from reading as grey against the Hush, with enormous ears, a coral-red thread scarf and a sewing thimble he wears as a helmet that slides over his eyes when he is scared. He thinks first and throws well. When he leads, he can **Flutter**: a spinning-tail hover that works as a short double jump. He is light enough to run along a thread or skitter across water for a moment, and small enough to slip through gaps Button cannot.

**Why two brothers instead of one cat.** "Cat bros" won, because a platformer needs a reason to do more than jump. Two brothers give three things at once: a swap mechanic (heavy and light) that becomes the core skill, a health system you can see on the character (the rider), and a co-op mode that costs almost nothing to build. They also give the story its heart: Act V separates them, and the Act II boss is a pair of siblings who fail exactly where Button and Bobbin succeed.

**Mrs. Brewster (mentor).** The red teapot with the teal lid, a direct nod to the inspiration video. Round, rubber-hose arms on her hips, a whistle for a laugh. She talks only in steam: puffs that form pictures (a key, a clock, an arrow, a heart). Her lid pops up when she is surprised and closes with a clink when she is pleased. She appears at the start of each act through spouts, pipes and kettles all over the house, as if she can travel through hot water.

**Old Tock (the heart of the house).** The tower clock in the attic, seen from the start through stairwells and windows. His face is the round attic window. His tick is the metronome of the whole game: 120 ticks a minute when wound. As he winds down through the game, the tick slows and grows heavier in the music.

**Count Cobweb (antagonist).** A long-legged house spider in a moth-eaten opera cape and a cork top hat, with a monocle made from a drop of dew. Theatrical, vain, oddly polite: he bows before he attacks. He appears briefly in each act watching from above, retreating up a thread. He keeps the key on a ribbon around his hat.

**The Hush.** Not a character with a face but a presence: a rolling grey bank of dust and web, soft-edged, silent except for a low hiss that ducks the music. Where it passes, colour drains to grey, objects close their eyes and stop moving, and painted backgrounds lose their warmth. It is a slow advancing wall: it creeps at 2 kitten-lengths a second and never falls more than 30 behind, so only dawdling lets it catch up, and a night-light or a Purr Dash pushes it back. Only in marked chase set pieces does it move at a fixed, faster pace (4.8), with the camera holding a 50/50 frame. Staying ahead of it is why the brothers keep moving.

**The five bosses (cursed objects).** Ol' Crackle the toaster, Snip and Snap the shears, the Mangle (a hand-cranked wringer washer), Maestro Vox the gramophone, and Count Cobweb himself. Each is wrapped in grey web with one coloured spot showing, which is always the weak point.

**Common enemies.**

| Enemy | Acts | What it does | How to beat it |
| --- | --- | --- | --- |
| Dust Bunny | I to V | A soft grey ball that rolls toward you and puffs up when close. | Pounce or throw. Pops into a cog. |
| Moth Usher | I to V | The Count's flying servants in little waistcoats. Swoop in an arc you can see coming. | Throw upward, or Flutter over. |
| Webbed object | I to V | Any grey, sleeping object in the way. | Headbutt the web off. The object wakes in colour and often helps. |
| Silverfish | III | Fast floor skitterers that flee from light. | Light, or jump over. |
| Clothespin Croc | III | A clothespin that snaps shut on a 2-beat rhythm. | Time the run through on the open beat, or jam it with a throw. |
| Tin Soldier | IV | A wind-up soldier marching in lines, firing cork pellets. | Pounce the wind-up key to unwind him. He sits down and salutes. |

**Friends you free.** Salt and Pepper (shakers who sneeze clouds that push you), Admiral Quack (a rubber duck who ferries you in Act III), a model train named Puff, and every boss after their web is torn off.

## How it plays

You steer the brothers. Walk or run left and right, stop, and turn around; nothing moves unless you move it. Most levels still read left to right, and some turn into climbs, drops or loops. The Hush is a slow advancing wall that punishes dawdling gently and is pushed back by night-lights and the Purr Dash. A fixed-pace chase exists only in a marked set piece, and a boss fight is a set piece too. The controls are meant to feel like Cuphead's: tight, readable, and always your own doing.

| Verb | Touch (landscape) | Controller | What it does |
| --- | --- | --- | --- |
| Move | left thumb: a floating stick. A visible ring appears where the thumb lands, and a faint resting ring shows where it will | left stick or d-pad | Push gently to walk (2.5 kitten-lengths a second), past halfway to run (5, the top speed). Stopping takes 3 frames and turning 6, so you can stand on a narrow saucer and the facing flips the moment you push the other way. The keyboard and the d-pad always run. |
| Jump | right thumb: the big Jump button (the largest), tap, hold for height | A | Wall-kick off any upright object. Handles and loops are grabbed automatically. |
| Pounce | stick down while in the air | stick or d-pad down in the air | A stomp. Fires when the stick moves into the down zone, so holding down as you walk off a ledge does not pounce. Breaks crumbly sugar, bounces off enemies, presses switches. |
| Special | right thumb: the Special button, left of Jump. Its icon shows the move: Headbutt (Button leads), Flutter (Bobbin leads) or Throw (an object is held) | B or X | The leader decides the move; with an object held it throws. Jump pressed again in the air also Flutters when Bobbin leads. |
| Scoop and Throw | touch an object to scoop it, moving or standing; then Special throws | B or X | Bobbin holds the object overhead, where it also blocks one hit from above. Stick neutral or forward throws forward, stick up lobs, stick down in the air throws straight down. |
| Swap | right thumb: the Swap button, above Jump, with three pips for the Purr meter | R1 | The brothers change places in a blink, even mid-air. It acts on the press; when the Purr meter is full, a tap swaps on release and a hold of 0.3 s starts the Purr Dash instead. |
| Brother Toss | OPEN: from Level 11 | OPEN | Button throws Bobbin to hit far switches or grab high ledges; Bobbin flutters back. The old input (throw with empty hands) now collides with Special, so the mapping is still to be decided before Level 11. |
| Purr Dash | hold Swap for 0.3 s when the meter is full, or hold Swap and press Special | L1, or hold R1 | A few seconds of golden speed (1.6x, 8 kitten-lengths a second, for 3 s) that blows the Hush back. |

**Controls.** Touch has no arrows and no invisible zones. The stick is a ring you can see; Jump, Special and Swap are three big buttons in the 1930s ink style (a thick outline, a flat cream fill, a picture and no words) anchored in the bottom right corner, Jump the largest. A touch stays on the control it started on, and the stick and two buttons work at once. Everything sits inside the safe area, the left-handed layout mirrors it, and a button size option scales the ring and the buttons. On a keyboard, the arrows or A and D move, Space or W jumps, Z or E is Special, Q or Shift swaps, and C or K is the Purr Dash. Easy run, in the assist options, replaces the old one-thumb mode: flick the stick once and the brothers keep running that way until you flick the other way or tap the stick zone to stop.

**Health you can see.** There is no heart bar. If the brothers are hit while together, the rider tumbles off and runs along behind, dazed, for 3 seconds before hopping back on. Get hit again in those 3 seconds, or while running alone, and you restart at the last checkpoint, instantly. Two hits, readable on the character, forgiving but tense.

**Throwables.** Every room has its own small objects, and each behaves differently.

| Object | Behaviour | First seen |
| --- | --- | --- |
| Sewing button | Bounces and ricochets off walls twice. | Level 1 |
| Sugar cube | Shatters on impact into a short-lived sticky step. | Level 1 |
| Dried pea | Rolls along the ground and knocks over anything small. | Level 3 |
| Thimble | Heavy. Holds down pressure switches, sinks in water. | Level 4 |
| Lit match | Light source. Lights wicks and keeps the Hush back. Burns down. | Level 8 |
| Clothespin | Jams gears and snapping jaws. | Level 9 |
| Marble | Rolls fast and smashes through stacks. | Level 11 |

**Purr meter.** Chaining actions without touching the floor or getting hit fills a meter shown as the kittens' purr: a soft glow and a rising haptic purr in your hands. When it is full, press Swap and the special move together for a **Purr Dash**: a few seconds of golden speed that blows the Hush back and adds a brass line to the music.

**Night-lights (checkpoints).** Little candle stubs along the route that light as you pass, every 20 to 40 seconds. They push back the grey around them, so you can see your progress as patches of colour.

**Colour comes back where you run.** Brass cogs lie scattered through grey, drained areas. Collect them and colour floods back in a ring around you. At the end of a level, the title card shows how much of the room you returned to colour.

**Collectibles and replay.**

- **Brass cogs:** about 200 per level. Collect them all with no restarts for a **Gold Reel**.
- **Lost Ribbons:** 3 per level, 45 in total, hidden on side routes that need a specific brother or object. Every 9 ribbons unlock a **Short**: a remixed, harder version of an act's level with a new music arrangement. All 45 open a separate 60-second epilogue cartoon; the short post-credits sting is free for everyone.
- **Costumes:** alternate looks found on ribbon routes (pyjamas, a sailor collar, a top hat won back from the Count).

**Co-op.** With two controllers connected, on iPad or a TV through AirPlay, player 1 runs and jumps; player 2 rides, throws, aims and calls the swap. The screen never splits, because the brothers are always one unit. On touch, the game is single player.

**Assist options.** Slower game speed (75% or 50%), an extra hit before restart, auto-aim for throws, the Hush paused, and hazard outlines on. None of them lock out ribbons.

## Visual direction

**What the inspiration video shows.** I studied stills from the 6-second clip. It is a vertical animated short: a round red teapot with a teal lid, black rubber-hose arms and legs, big white eyes with black pupils and a wide open grin, walking, hopping and lifting its lid on a teal kitchen shelf with a curled bracket. The wall behind is a soft airbrushed glow of dusty rose bleeding into teal at the edges. Steam comes out as solid teal cloud shapes, with black musical notes floating up beside it. There is visible film grain, slightly muddy blacks, and colours that look like old Technicolor prints. Characters have crisp ink outlines and flat colour; the backgrounds have no outlines and are painted.

**The direction, in one line.** A lost late-1930s Technicolor cartoon short, shot through a macro lens.

**Rules for the whole game.**

1. **Two layers, two techniques.** Everything you can touch, grab or get hurt by is inked and flat-coloured, like a cel. Everything behind is painted in gouache and watercolour, with no outlines and soft airbrush glows. A player can always tell the two apart at a glance.
2. **Rubber hose and squash.** Characters and living objects move with bendy limbs, squash and stretch, smear frames on fast moves and overlapping follow-through on tails, scarves and lids. Hand-drawn at 24 frames a second, on ones for fast action.
3. **Every living object bobs on the beat.** Cups, jars, books and spoons sway, blink and bounce in time with the music, as in early cartoons. It makes the world feel alive and teaches the tempo without a word.
4. **Faces only on the living.** Awake objects show a face: eyes, a grin, a lid or handle used as a hat or arm. Hushed objects lose their faces and turn grey. The same object reads as friend or furniture depending on colour.
5. **Macro scale.** The camera sits low, at kitten eye level. Giant foreground objects (a teacup handle, a pin, a piano leg) pass close to the lens, soft and out of focus, in front of a sharp middle layer. Back layers drift in multiplane parallax with gentle depth blur. A kitten is never the biggest thing in the frame.
6. **Film treatment.** Light grain, a faint gate weave, a soft vignette, slight colour bleed at the edges of bright shapes, warm highlights. Title cards and iris-in and iris-out transitions frame every level.
7. **Colour is the stakes.** The Technicolor world against the grey Hush is the game's strongest image. Grey is kept for the Hush only, so a grey thing always means danger or something to free.
8. **Steam and smoke are solid.** Steam, dust, splashes and sparks are drawn as solid graphic shapes, never as realistic particles.

**Palette by act.** Each act takes a complementary pair, with the kittens' coral and teal always present to tie it together.

| Act | Rooms | Main pair | Accent | Light source |
| --- | --- | --- | --- | --- |
| I | Kitchen | Dusty rose and teal (the video's palette) | Butter yellow | Stove pilot light and moon |
| II | Sewing room | Mustard and indigo | Chalk red | Sewing lamp |
| III | Waterworks | Aqua and coral | Soap white | Bathroom night-light, then matchlight |
| IV | Parlour and nursery | Burgundy and sage green | Brass gold | Candles and the fire grate |
| V | Attic and clock | Midnight blue and amber | Lightning white, then sunrise gold | Storm flashes, then dawn |

**How it differs from Cuphead.** Cuphead draws on the earlier, harder-edged rubber-hose era and is mostly boss fights. This game leans toward the softer, painted storybook look of the late 1930s, with airbrushed glow and multiplane depth. It is a platformer first, with boss fights as set pieces. Its signature image is colour draining and returning. And its scale is macro: a tiny hero in a huge real house, not a cartoon world at human scale.

**UI.** Almost none on screen. The cog count sits on Bobbin's thimble during pickups, then fades. Health is the rider. The pause menu is a 1930s cinema programme; the level select is the house drawn as a cutaway, rooms lighting up in colour as you free them.

## Sound and music

- **Score:** 1930s swing and cartoon orchestra. The music follows the action note for note: a xylophone run on a wall-kick, a trombone slide on a fall, a cymbal on a pounce.
- **Tempo is design:** every level has a set tempo, and hazards, platforms and living objects move on its beats. Old Tock's tick sits quietly in every track at 120 a minute; as he winds down across the game, it slows and deepens.
- **Layers grow with play:** a base track at the start of each section, a melody layer after a short combo, a full band when the Purr meter fills. Getting hit strips a layer away.
- **Big and small sound:** giant objects sound deep and slow (a cup set down thuds like a building); the kittens' own sounds are tiny, bright and close. The contrast makes the scale felt by ear.
- **The Hush:** a low hiss that ducks the music, muffles the high end and slows the band when it is close behind you. You hear it before you see it.
- **Recurring themes:** a jaunty brothers' theme, Mrs. Brewster's kettle whistle, the Count's tango and Old Tock's chime. The finale braids all four.

## The 15 levels at a glance

| # | Title | Room | New idea | Climax |
| --- | --- | --- | --- | --- |
| 1 | Shelf Life | Kitchen dresser | Jump, hold-jump, throw and pounce; the matchbox arrives | First Hush chase, ending in Bobbin's first Flutter |
| 2 | Sink or Swim | Kitchen sink | Swap in your hands: Headbutt and Flutter | Whirlpool climb into the plughole |
| 3 | Toast of the Town | Countertop and stove | Launchers and riding a rolling object | Boss: Ol' Crackle, a chase you win with a Headbutt on his lever |
| 4 | Pins and Needles | Sewing table | Thread: zip lines and Bobbin-only tightropes; the thimble arrives | Climbing the pin forest as it falls |
| 5 | Spool Run | Sewing machine | Riding a spool with momentum | Chase by the hushed dress form |
| 6 | Cut It Out | Pattern paper | Floor that is cut away under you | Boss: Snip and Snap, finished by lobbing their screw back |
| 7 | Rubber Duck Regatta | Bathtub | Floating inside bubbles; the soap bar arrives | Soap-bar surf on the Hush's wave |
| 8 | Down the Drain | Inside the pipes | Light: a match that holds back the Hush | Pipe-organ climb |
| 9 | Spin Cycle | Laundry | Rotating floors and loops | Boss: the Mangle, then the missed chime that turns the story |
| 10 | Keys to the Kingdom | Parlour piano | Landing on the beat plays the tune; the wooden block arrives | Run inside the piano's hammers |
| 11 | Toy Box Brigade | Nursery | Route choice on rails, and Brother Toss | The dollhouse minute, then the charge on the tin fort |
| 12 | The Maestro | Gramophone | The record sets the physics | Boss: Maestro Vox, a cabinet climb on the beat |
| 13 | Attic Storm | Attic | Lightning reveals and wind lanes | Bobbin is caught in the web |
| 14 | Clockworks | Inside Old Tock | Tick-step platforms; Button runs alone, then Brother Toss returns | Reunion, then time runs backward |
| 15 | Midnight Forever | Old Tock's face | No new verb; the cork arrives and the freed friends answer your throws | Final boss: Count Cobweb, then the night runs on to six |

## Level scripts

Each script gives the story beat, the one new idea, the callback (what returns from earlier and where this idea comes back), the run of play in four steps with a high road and a low road, the objects and threats, the set piece, the three Lost Ribbons with their tells, a score map, and the look. The italic line under each title gives the room, length, tempo and the target median deaths per checkpoint.

**Superseded wording.** The scripts below were written for an auto-runner. Where they say auto-run, sprint, trot, one-thumb, swipe, or left or right thumb, manual movement now applies (see How it plays and the variable audit's manual movement block). The Hush is a slow advancing wall except in marked chase set pieces. The beats, geometry and ideas of each level stand, and each level is retuned as it is built. Scripts that say hold throw with empty hands (Brother Toss, Levels 11, 14 and 15) wait on its open input, see the Brother Toss row.

### Act I · The Kitchen

#### Level 1 · Shelf Life

*Kitchen dresser · about 3 minutes, plus a 30 s opening film · 112 BPM swing · target deaths per checkpoint: 0 to 0.5*

**Story.** Play starts before the shrink: the kittens tiptoe past their sleeping mother. Old Tock chimes twelve and a 30 s in-engine film (skippable after one viewing) shrinks them in three squash-and-pop steps, wakes Mrs. Brewster (chipped spout, tea-cosy shawl) and shows a top-hat shadow lifting the key away; her steam key points up. Button bolts with Bobbin aboard, and the flaw is planted: when Bobbin tumbles, Button runs on without looking back.

**New idea.** Jump, hold-jump and throw, then pounce on a stretch of its own, and the rider tumble. Sprint and trot work but nothing needs them. Swap stays locked but for one scripted moment. The act's box arrives: the matchbox.

**Callback.** Nothing returns yet. Wall-kick returns in the Level 2 dish rack, pounce on the Level 3 rolling pin and Crackle, the scripted swap as Level 2's lesson, the box in every act.

**Run of play.**

1. **Introduce (0:00 to 0:40, film not counted).** The tiptoe is a slow auto-walk on the beat. Mother's tail sweeps the floor and a tap hops it (first jump by 0:10); drawer pulls up the dresser take a held jump. After the film, a teal shelf: saucer gaps, then sleepy cups whose rims need a held jump, cogs hung in the arcs to copy.
2. **Develop (0:40 to 1:55).** A sleepy Dust Bunny drifts down behind a slow two-beat shadow and bonks Bobbin off: the one scripted tumble, which cannot restart you. He scrambles behind, thimble ticking three times, and remounts on a beat. A tin match-safe drops a matchbox; held overhead, it bounces the next falling bunny. A third rolls along the floor: throw, and it pops into a cog. Then the spice rack fork. High road: a no-fail wall of two ink-trimmed jars to kick up (a miss drops you to the low road), then a sprint gap and denser cogs. Low road: knock a spoon with a matchbox and a bread board falls as a ramp (chalk last-throw line, a second match-safe, a slower path under the bracket if both miss). They rejoin at the sugar bowls, where pounce gets 30 s alone: each crust shows a hairline crack, and a swipe down breaks through to a cog-lined sugar slide. Miss one and the next bowl waits; the third cracks by itself. Night-lights at 0:40, 1:05, 1:30.
3. **Twist (1:55 to 2:35).** Teacups hang from hooks under the next shelf and swing on the beat; handles grab themselves, so jump timing is the route. After a match-safe, the first Moth Usher swoops down in a wide arc onto the matchbox overhead. Night-light at 2:10.
4. **Finale (2:35 to 3:10).** Through the door the Count crosses the moon with the key and bows. The Hush curls under the door; the cups behind go grey and still. The frame goes 50/50, grey creeping in from the left. Sprint for the dresser's end. On the last leap, the scripted swap: the swap button flashes, Bobbin springs to the front and Flutters them clear as the Hush nips Button's tail. Iris out mid-air over the sink.

**Objects.** The box: matchboxes, from tin match-safes before the second falling bunny, two before the spoon, one before the teacups, and at night-lights. Saucers, cups, spice jars, sugar bowls, cookie tin, bread board, flour sack.

**Threats.** Dust Bunnies (puff-up wheeze 1.5 s ahead), one Moth Usher (rising wingbeat), the Hush in the last 35 s (hiss and grey edge creep; contact is a hit).

**Set piece.** The first Hush chase, ending in Bobbin's first Flutter.

**Lost Ribbons.** Behind the flour sack: pounce the crust on the first bowl's rim (tell: a coral thread pokes from the crack). Atop the highest hanging cup: wall-kick off the high road's last jar (tell: a ribbon tail flutters at the rim). Inside the cookie tin: lob a matchbox to tip the lid, then trot in (tell: the lid rattles off the beat).

**Score map.** Introduce: clarinet and brushes for the tiptoe; xylophone and bass on the first shelf bar, Brewster's whistle the hook. Develop: melody stem on the bar after a short combo; muted trumpet on the high road. Twist: the cups swing on the snare. Finale: two bars of the Count's tango on violin at the moon, then the Hush drops tone and pitch into a minor key, tempo unchanged. Old Tock's tick on woodblock at 112. Stingers: "Bonk" (slide whistle down, three purr pips, pop on remount), "First Flutter" (harp glissando).

**Look.** Dusty rose wall glow, teal shelves, butter-yellow accents, moonlight and the pilot light. Button coral, Bobbin warm white with a thick outline, the pair at 8% of screen height beside cups like houses.

#### Level 2 · Sink or Swim

*Kitchen sink · about 3.5 minutes · 96 BPM Hawaiian swing · target deaths per checkpoint: 0 to 1*

**Story.** They land in a teacup floating in the washing-up. The Hush has reached the sink and webbed spoons churn the water. Button still charges ahead: when Bobbin tumbles he never looks back, though he pokes the thimble up off Bobbin's eyes without turning his head.

**New idea.** Swap, now in your hands: Button leading Headbutts (smash crust, shove floating dishes), Bobbin leading Flutters (once per jump) and skitters briefly on water. Sewing buttons bring the ricochet bell, and a steam picture teaches Purr Dash.

**Callback.** Level 1's scripted swap becomes yours to call, its no-fail wall-kick becomes a climbing shaft, and its matchbox now floats. Swap is tested by every boss and is exactly what the Act II twin shears cannot do.

**Run of play.**

1. **Introduce (0:00 to 0:50).** The teacup drifts down a gentle current of suds; jump out and back in. Steam from the kettle on the drainer draws the swap button at the left edge (the real glyph, redrawn after two misses). A burnt-on crust wall blocks a side channel: only Button's Headbutt breaks it, and a wrong try bumps you into a slow eddy that circles back to the same wall. A gap over the water needs Bobbin's Flutter; fall short and a sponge bounces you back to the cup. Night-light at 0:45.
2. **Develop (0:50 to 1:55).** Soap bubbles rise in chains and floating plates tilt under you. Swap mid-air at the end of a Flutter to Headbutt a soggy biscuit wall. A sewing tin spills buttons by the tap: throw one at the tile wall and it ricochets twice up to a bell, whose ring drops a ladle bridge (chalk last-throw line, a second tin, a slower plate route if both miss). Then the fork. High road: Flutter-only bubble chains near the tap, dense cogs, and drips that land on the beat (a matchbox overhead takes one). Low road: plate hopping, and a matchbox thrown down onto the suds floats as a step for two beats. They rejoin at the soap dish, where kettle steam draws Purr Dash (long-press swap) and a full purr blows a Hush wisp back. Night-lights at 1:15 and 1:40.
3. **Twist (1:55 to 2:55).** The dish rack is the big fork. Button's road climbs between upright plates: ink-trimmed walls, auto-run flips on each kick, forks jab on the beat after a scrape. Bobbin's road threads the cutlery basket: gaps only he fits, Flutters over spoon bowls. They meet at the rack top; night-lights at 2:15 and 2:40 on each road.
4. **Finale (2:55 to 3:35).** Night-light at the rim. A webbed ladle yanks the plug and the water spirals down. Climb the sink wall as the level drops: the world turns below, the frame stays level, 60% headroom above. Swap between Headbutting chipped tiles and Fluttering over circling cutlery. Ride the last big bubble out over the rim: 10 s of calm float onto the countertop, then the iris.

**Objects.** The box: matchboxes from match-safes on the window frame before the drips and at every night-light; thrown down onto water, they float for two beats. Sewing tins before each bell. Teacup boat, plates, bubbles, dish rack, cutlery, sponge, rubber gloves draped like mountains.

**Threats.** Webbed spoons (a slosh 1.5 s before they stir), fork jabs (a scrape), tap drips (a gathering plink), soggy Dust Bunnies, Hush wisps along the drainer, the whirlpool.

**Set piece.** The whirlpool climb, the whole sink spinning into the plughole below.

**Lost Ribbons.** Under the upturned sponge: Headbutt it over (tell: a coral thread trails out). In a wine glass: Flutter from the high road's top bubble on the beat (tell: the glass rings when a bubble brushes it). On the windowsill: ride a floating matchbox under it and Flutter up (tell: moonlight glints on the ribbon).

**Score map.** Introduce: ukulele and upright bass; steel guitar answers each swap with a two-note slide, up for Bobbin, down for Button. Develop: melody stem joins on bar lines; Purr Dash adds brass. Twist: shared bars, Button's road weighted to bass, Bobbin's to ukulele tremolo. Finale: the melody spins in a dizzy loop; the tempo holds while the Hush sags pitch and tone. Old Tock's tick on temple block at 96. Stingers: "Bell" (the button's pitched ping), "Purr Dash" (brass stab), "Plug pulled" (falling steel glissando).

**Look.** Teal water with pale aqua suds, coral rubber gloves, butter-yellow soap, moonlight caught in bubbles. Bobbin's warm white and coral scarf bright against the teal.

#### Level 3 · Toast of the Town

*Countertop and stove · about 4.5 minutes · 140 BPM hot jazz · target deaths per checkpoint: 0.5 to 1 · Boss*

**Story.** Ol' Crackle, the old chrome toaster, has been webbed and set to guard the dumbwaiter, the only way upstairs.

**New idea.** Launchers and riding a rolling object. Toaster slots and spring egg cups fire you up (capped at 1.6x a full jump; a press within 100 ms of the beat adds 25% height, for cogs and a ribbon only). A tipped egg timer rolls and you ride it.

**Callback.** Level 1's matchbox now stops falling toast and its pounce rides the rolling pin; Level 2's mid-air swap lands the final blow. Launchers return in Level 11 as jack-in-the-box pops timed like toasters.

**Run of play.**

1. **Introduce (0:00 to 0:40).** A small friendly toaster pops you up to a high shelf; jump in early and the press is buffered. Speed is locked to run here, so beats sit at fixed distances. Egg-cup springs follow. Dried peas from a pea-pod dispenser roll along the counter and topple pepper grinders into bridges (chalk line, a second pod, a slower backsplash route). Night-light at 0:35.
2. **Develop (0:40 to 1:40).** The stove. Burner rings whoomp a beat before they flare; cross on the cool beats. An egg timer tips and rolls: mount on contact, lean with the left thumb for about 25% speed, jump to leave with its speed. High road: ride the timer along the rail behind the burners and spring off its end into a cog arc. Low road: burner to burner on foot, Headbutting a webbed sugar canister awake. They rejoin at the oven. Night-lights at 1:00 and 1:25.
3. **Twist (1:40 to 2:15).** The oven door drops open as a ramp and heat shimmers up through the grill bars. A webbed rolling pin rumbles back at you: jump it, or pounce it and ride it. Toast drops from the top rack, so a matchbox overhead earns its keep. Then a calm 10 s along the oven top.
4. **Finale (2:15 to 4:30).** Ol' Crackle.

**Boss: Ol' Crackle.** A chunky 1930s chrome toaster, webbed and grumpy; a red spot with a white beat pulse and stitched X marks each phase's target. Title card "Ol' Crackle in Burnt to a Crisp," then his taunt: arms folded, smoke from both slots, lever wagged (both one beat on retry). The arena is a forward chase along the far counter to the dumbwaiter hatch, framed centred at 1.2x zoom-out as it scrolls. Every attack holds a pose and sounds a sting about 2 beats before it lands; never more than three live.

- **Phase 1, Popping Mad (night-light).** Crackle hops backward ahead of you. Toast volley: he crouches and the lever slams ("ka-chunk"); slices arc out, shadows marking where they land as tilted steps or hazards. Crumb skid: he tips back and rattles his tray like maracas, spilling a slick patch. After each volley his slots gape: drop in, he pops you sky-high, and you pounce the red spot on his crown coming down. Three pounces tear three web strips.
- **Phase 2, Jammed (night-light).** He kicks the egg timer loose and speeds up, so you ride it to keep pace. He keeps the toast volley and adds the cord whip: his plug cord coils with a ratchet rattle, then cracks low across the counter. Match-safes on the backsplash drop a matchbox every 4 bars; lob them into his three red-ringed slots. Each jam crosses his eyes and tears a strip; a miss costs only time.
- **Phase 3, The Lever (night-light).** He rises on toast-rack legs, keeps the cord whip and adds the stomp: one leg lifts with a tuba swell, the counter shakes, and egg cups spring up on the shockwave. Ride a cup as Bobbin, Flutter up, swap mid-air and Headbutt a web knot off his lever, one knot per stomp cycle, two in all.

**Finish.** The lever stands bare. One last cup launch, swap to Button at the apex, and Headbutt the lever down: 3-frame hit-stop, white flash, a perfect slice pops up, the web bursts and he shines chrome, his corners rounded soft. The "Freed!" card.

**After the boss.** Crackle pops the brothers into the dumbwaiter and hauls the rope with his cord. Inside, 15 quiet seconds: they split his peace-offering toast as mustard lamplight from the sewing room slides past a crack. Iris out.

**Objects.** The box: matchboxes from match-safes on the backsplash before the grill rack, in every boss phase, and at night-lights. Pea pods before each grinder. Toasters, egg cups, pepper grinders, egg timer, rolling pin, tea caddy.

**Threats.** Burner flares (whoomp), grill heat (rising hiss), Dust Bunnies, the webbed rolling pin (rumble), falling toast (a spring creak), the boss.

**Set piece.** A toaster hopping backward the length of the counter, firing breakfast.

**Lost Ribbons.** On top of the bread bin: an on-beat toaster pop (tell: the bin lid clicks on each downbeat). Behind the tea caddy: roll a pea to tip it (tell: it wobbles when a pea rolls by). Inside the oven light: Bobbin leading through the grill gap (tell: the bulb flickers coral).

**Score map.** Introduce: stride piano and brushes, toaster pops on the snare. Develop: muted trumpet melody on bar lines, burner flares on the ride cymbal. Twist: rolling pin on timpani, then two rest bars on the oven top. Finale: Crackle's grumbling tuba theme, a new 8-bar section per phase, switched on the downbeat. Old Tock's tick on woodblock at 140. Stingers: "Ka-chunk" (toast volley), "Cord crack" (whip and rimshot), "Stomp" (tuba swell), "Jam" (kazoo squawk), "Freed!" (the tuba turns to bright brass).

**Look.** Rose and teal tiles, oven heat, chrome reflections that show the kittens tiny and stretched; webbed, Crackle bristles with angular strands.

### Act II · The Sewing Room

#### Level 4 · Pins and Needles

*Sewing table · about 4 minutes · 168 BPM waltz in 3/4, pizzicato strings · target deaths per checkpoint: 1 to 1.5*

**Story.** The dumbwaiter opens onto the sewing table under the lamp. A slice of Crackle's toast pops up the shaft behind them, a buttered goodbye. Mrs. Brewster puffs from the iron's steam and points to the far door. High above, the Count ties the last thread across the room, bows, and climbs away.

**New idea.** Thread. Indigo zip lines either brother hangs from automatically, and coral-red tightropes, the colour of Bobbin's scarf, that only Bobbin can run. Only the leader's weight counts: Bobbin leading, Button tucks small on his back; Button leading, the rope sags and drops him.

**Callback.** Level 2's swap returns with a twist: the ground decides who leads, so swaps come every few seconds. Thread returns in Level 6, where Snip cuts the lines, and in Level 15.

**Run of play.**

1. **Introduce (0:00 to 0:40).** A tomato pincushion of squashy hills: a pounce landing bounces highest, capped at 1.6 times a full jump. An indigo zip line slides you down to a spool. Then three coral tightropes strung low over the cushion: with Button leading he slips onto the soft cushion and runs on beneath, until Bobbin takes the lead. Near zero deaths.
2. **Develop (0:40 to 1:45).** The thimble, Act II's box: a thimble stand by each night-light hands one up. Carried overhead it blocks one hit from above, and it weighs down plates. Low road: Pin Hedgehogs, spikes up on beat one of every bar, and a button tin whose gate opens when you lob a thimble onto its plate; a second plate a bar later opens the same gate, and a chalk mark shows the last throw point. High road, sprinting off the tape measure's curl: tightropes and zip lines across the lamp's cone, blocked by knots. Bobbin runs the rope, swap, Button Headbutts the knot, swap back. Harder, twice the cogs. Both rejoin on the tape's blade. Brewster's 6-fail hint: Bobbin on top, running a line.
3. **Twist (1:45 to 2:50).** Moth Ushers chew the threads you run on. A line about to go frays, with a rising violin squeak, 1.5 s before it snaps; sprint to the next, with coyote time as it parts. Moths dive from above, so a carried thimble earns its keep. Needles in a fabric bolt fling you like diving boards on the beat.
4. **Finale (2:50 to 4:00).** The Hush rolls in as grey fog and loosens the cushion's pins. The level turns into a climb: the pin forest topples in waltz time, one pin a bar, each falling pin a ramp to run up or a wall to kick from, while Bobbin zips on threads between their heads. The camera keeps 60% headroom; the Hush rises below as grey edge creep. At the top, 12 s of calm run across a stack of spools, where Bobbin eyes a full one.

**Objects.** Pincushion, pins, needles, zip lines, tightropes, thimbles from thimble stands (at every night-light and before each tin plate), button tins, a fabric bolt, the tape measure.

**Threats.** Pin Hedgehogs, Act II's own enemy (quill rattle 1.5 s before the spikes rise), Moth Ushers (whirr), fraying thread (violin squeak), falling pins (creak and timpani roll), the Hush fog (hiss; contact counts as a hit).

**Set piece.** The pin-forest climb: giant silver pins toppling like felled trees, climbed while they fall.

**Lost Ribbons.**

- On the tape measure's tip: pounce the tallest cushion hill on a downbeat. Tell: the tip twitches in time under a fluttering ribbon tail.
- Inside a sealed button tin: lob a thimble onto a hidden plate in its lid. Tell: one button inside rattles off the beat.
- On the highest tightrope across the lamp: swap to Bobbin mid-air off a zip line, no tumble. Tell: a loose coral thread end waves 1.5 s before the fork.

**Score map.** Introduce: pizzicato strings and celesta, Old Tock's tick on beat one. Develop: bar-line switch; the high road adds violin melody, the low road bassoon. Twist: tremolo strings, moth wings fluttering with the violins. Finale: full orchestral waltz; the Hush mutes the brass and sags the pitch a quarter tone while 168 BPM holds. Stingers: "Toast Up" (tuba quote of Crackle's fanfare), "Fray" (harmonic squeal), "Snap" (pizzicato pop), "Timber" (timpani and cymbal per pin), "Summit" (waltz cadence at the spools).

**Look.** Mustard and indigo, fabric painted down to the weave, chalk-red tailor's marks, the lamp in a hard cone. Indigo stays dark so white Bobbin and coral Button pop; the pair holds 8% of screen height while the pins tower.

#### Level 5 · Spool Run

*Sewing machine and ironing board · about 4.5 minutes · 150 BPM polka, accordion and oompah brass · target deaths per checkpoint: 1 to 2*

**Story.** Bobbin, thinking first, tips a full spool onto its edge and climbs aboard. They ride it toward the old treadle sewing machine. In the corner, the dress form stands very still.

**New idea.** Riding a spool with momentum. Mount on contact, jump to leave. Sprint leans forward up to 1.5 times base speed; trot brakes to 0.6. Its thread unwinds behind you, so riding off a ledge swings you below like a pendulum, the spool's speed becoming swing height. Rides never kill.

**Callback.** Level 3's egg timer returns as a ride you steer; Level 4's thread becomes its tether. The spool returns in Level 6's boss and in Level 9 as a wash-line reel.

**Run of play.**

1. **Introduce (0:00 to 0:45).** A gentle downhill. Lean forward to clear a ruler ramp, back before a tight drop. Ride off a ledge and the thread swings you to a lower shelf; miss it and you land on a felt pad.
2. **Develop (0:45 to 1:50).** The machine bed. Low road: the feed teeth drag you backward, so hold a forward lean while the needle stamps on the "oom" of every bar; a thimble overhead clangs one stamp away. High road: sprint off the presser foot onto the upper thread and run it with Bobbin through the tension discs while the riderless spool rolls below, then drop back on. Harder, twice the cogs. Both rejoin at the bobbin winder, which flings you off the machine.
3. **Twist (1:50 to 3:00).** The thread snags tight on the machine's guide: every ledge now turns the spool into a yo-yo that drops you and reels you up on the beat. The route forks for about 60 s. The Treadle Road drops under the table: ride the iron treadle as it rocks on the beat, then the drive belt up its slant to the hand wheel. Fast, fewer pickups. The Basket Road crosses the sewing basket: yo-yo between handles over yarn balls, Pin Hedgehogs on the rim, and a pan scale that lifts the far side when you lob in a thimble (a stand before it, a second pan a bar on). Slower, more cogs, a ribbon. Both land under one night-light at the ironing board's foot.
4. **Finale (3:00 to 4:30).** The Hush slips into the dress form: tall, headless, grey and silent, it lurches after you on its stand. The camera opens to a 50/50 frame. Ride the spool flat out along the ironing board. Before each slam the form rises with a creak and its shadow marks the landing 2 beats ahead; steam vents blast you up and over. At the tip the iron rocks on its heel for two bars: jump off and Headbutt it, and it skates back into the form, which topples. Then 12 s of calm down the cord. Bobbin's thimble helmet slid over his eyes in the chase; Button flicks it up without looking back.

**Objects.** Spools, the sewing machine (needle, feed teeth, tension discs, bobbin winder, drawer), treadle and belt, sewing basket and pan scale, iron and ironing board, thimbles from thimble stands (at every night-light and before the scale).

**Threats.** Needle stamps (a thread-tension squeak 1.5 s ahead), Pin Hedgehogs (quill rattle), Moth Ushers (whirr), the dress form (creak), the hot soleplate (sizzle), the Hush.

**Set piece.** The dress-form chase: a faceless figure looming in the lamp's shadow, Act II's one eerie moment.

**Lost Ribbons.**

- At the bottom of the longest thread swing: ride off the highest ledge at full lean. Tell: a ribbon tail flutters at the low point of the arc.
- Inside the machine's drawer: swap to Bobbin and slip through the keyhole. Tell: a tiny bell rings inside on every downbeat.
- On top of the iron: drop a thimble into its empty water cup so it steams at full height, then ride the steam. Tell: a hollow drip echoes from the cup.

**Score map.** Introduce: accordion and oompah tuba, Old Tock's tick on the "oom". Develop: bar-line switch; needle stamps become the snare, the high road adds clarinet, the low road tuba runs. Twist: the Treadle Road adds an offbeat squeezebox, the Basket Road glockenspiel. Finale: on the bar the form wakes, the polka drops to minor at the same 150 BPM and the Hush sags its pitch. Stingers: "Unspool" (slide whistle), "Stand Slam" (bass drum, cymbal choke), "Steam Up" (rising whistle), "Iron Skate" (trombone glissando), "Clear" (major-key tag as the form falls).

**Look.** Mustard and indigo, lamplight in a hard cone, the dress form's shadow huge on the wall, its grey reading as Hush from the first frame.

#### Level 6 · Cut It Out

*Dress pattern paper on the cutting table · about 5 minutes · 120 BPM tango, bandoneon and castanets · target deaths per checkpoint: 1.5 to 2 · Boss*

**Story.** A curtain of web blocks the way to the bathroom, guarded by Snip and Snap, the twin blades of the tailor's shears, webbed and quarrelling. On the curtain rod the Count watches, then climbs away.

**New idea.** Floor cut away under you. Blades follow the pattern paper's dotted lines, so the line shows a bar ahead where the floor will go.

**Callback.** Level 4's threads return as lines the shears cut from under Bobbin; Level 5's spool is the ride in boss phase 2. The cut floor returns in Level 13, where moths chew through dust sheets laid over gaps.

**Run of play.**

1. **Introduce (0:00 to 0:40).** Pinking scissors cut the paper along the dotted lines on the beat, and pieces drop a short way onto a lower path, never a pit.
2. **Develop (0:40 to 1:40).** Cut pieces curl into ramps or flap like trapdoors on the tango accents. Low road: run the flaps in time past Pin Hedgehogs. High road: knock pins out with thimbles (a stand before the first pin) so pinned pieces flip you onto the pattern's top edge, racing a dotted line. Harder, more cogs; a missed pin drops you to the low road. Both rejoin at the sleeve.
3. **Twist (1:40 to 2:20).** A sleeve pattern, cut free, rolls into a turning tube; trot to stay inside as the world turns and the camera stays level. It drops you at the boss night-light, 10 s of calm before the title card.
4. **Finale: boss, Snip and Snap (2:20 to 4:50).** See below.

**Boss: Snip and Snap.** Two blades with faces joined by a red screw, Snap with a moustache, always arguing. Title card: "Snip & Snap in A Close Shave." Taunt: Snap twirls his moustache, Snip yanks it, both point at the brothers with one clack. Arena: pattern paper unrolling from a bolt under a locked, centred camera (1.2 times zoom out), so you run in place as paper and coral tightropes stream in. Each phase opens at a night-light with a thimble stand riding in. Each hit: 3 frames of hitstop, white flash, brass stab, a torn strip of web. The screw wears a stitched X and a white ring pulsing on the beat.

- **Phase 1, paper and thread.** Snap cuts the paper on the dotted line (crouch, two air snips, castanet double, 2 beats ahead). Snip cuts the tightrope above (opens wide, sharpening shing). Paper going: swap to Bobbin, take the rope. Rope going: swap to Button, drop to the paper. After one full cycle, lob a thimble into a blade's jaws during its wind-up and it jams with a clank. Three jams. Brewster's 6-fail hint: a thimble in open jaws.
- **Phase 2, the split.** The screw pops out and rolls away; the blades take a side each, Snip behind, Snap ahead. New: the cross lunge, each stabbing in turn (a held point and a bandoneon swell, 2 beats). Kept: Snip's rope cuts. A spool rolls off the bolt: ride it, lean to place yourself, Flutter over Snap's low sweep, so each lunge strikes the other blade. Each clash, a hit, sets them bickering for two bars. A thimble overhead blocks one downward stab. Three clashes.
- **Phase 3, the screw.** The blades come as one open X. New: they cut a dotted ring around you, and the paper becomes a shrinking island. Kept: the cross lunge. After the first ring, the screw drops onto your island; scoop it.

**Finish.** When the blades cross above you to stab down (they meet in an X and the whole band swells, 2 beats), lob the screw up into the joint. A miss rattles down a fold to your feet for the next cross. It clicks home, the web falls away, and the blades look at each other, then at the brothers, and shake handles. "Freed!" card.

**After the boss.** Snip and Snap argue over who cuts, then cut the web curtain together, down the middle like a stage curtain. Beyond, a glint of bathroom tile and a dripping tap. A 12 s calm run down the hall.

**Objects.** Pattern paper, pins, thimbles from thimble stands (every night-light, before the first pin, each boss phase), pinking scissors, the sleeve pattern, a spool, the screw.

**Threats.** Falling floor (a scissor crunch rising 1.5 s before each cut), pinking scissors, Pin Hedgehogs (quill rattle), the boss.

**Set piece.** The shears' tango: floor and rope cut in turn, the swap played as a dance.

**Lost Ribbons.**

- On a scrap floating down from the lamp: catch it mid-cut. Tell: a paper rustle and a sliding shadow.
- Under a pinned piece: knock out its pin with a thimble. Tell: the pin head glints and hums on the beat.
- Inside the sleeve tube: swap to Bobbin and run its coral seam thread. Tell: a ribbon tail flutters at the tube's mouth.

**Score map.** Introduce: bandoneon and castanets, snips on the accents, Old Tock's tick on beat one. Develop: bar-line switch to violin melody; the high road adds piano. Twist: a habanera under the rolling sleeve. Finale: bar-line switch at each phase's night-light; phase 1 the blades' themes argue in call and response, phase 2 they pan hard left and right, phase 3 they play together, the Count's slower tango beneath like a shadow. Stingers: "Title" (orchestra hit and castanet roll), "Snip" (sharpening shing), "Snap" (castanet double), "Clash" (cymbal and brass stab), "Screw Home" (woodblock click), "Freed!" (their tango resolves into the brothers' theme).

**Look.** Mustard and indigo, pale pattern paper with chalk-red dotted lines, blades catching the lamp in white streaks; angular while webbed, redrawn rounded once freed.

### Act III · The Waterworks

#### Level 7 · Rubber Duck Regatta

*Bathtub · about 4 minutes · 128 BPM hornpipe · target deaths per checkpoint: 1 to 2*

**Story.** The hallway ends in a steamy bathroom, the tub half full of cooling water. Mrs. Brewster appears in the drip from the hot tap. Admiral Quack, a rubber duck, is stuck in grey web on the soap dish; free him and he ferries the brothers down the tub. The Count watches from the curtain rail, bows, and climbs away.

**New idea.** Bubbles you ride inside. Step into a big soap bubble and you float: hold jump to rise, let go to sink, lean to drift faster or slower. Anything sharp pops it and you drop, with coyote time to jump clear. Rides never kill.

**Callback.** Level 2's bubble chains, once only fluttered between, now carry you inside them; Level 4's thimbles return as sinkers. The bubbles return in Level 9 as suds rising in the Mangle's spinning copper tub, bent by the spin.

**Run of play.**

1. **Introduce (0:00 to 0:50).** Headbutt the web off Admiral Quack; he wakes with a honk on the downbeat. Ride his back and hop to sponge islands that squash and bounce. Tap drips fall on the beat: a soap dish slides out the first soap bar, and the next drip splats on it overhead, so the shield teaches itself. The first bubble rises over a wide sponge, so a pop costs nothing: rise over a toy boat's mast, sink, step out.
2. **Develop (0:50 to 2:00).** Bubble chains between moored toy boats. A thimble dropped on a floating rubber ball sinks it into a step; a thimble cup sits just before each, and a miss sends Quack the long way round. High road: a bubble string along the tiled wall, threading between mast tips and a dripping shelf bracket, more cogs. Low road: Quack's back across open water, where a soap bar thrown ahead floats as a raft for 2 bars. Both rejoin at the loofah.
3. **Twist (2:00 to 3:00).** Back-scrubber bristles stand like reeds and part on the beat: drift a bubble through the gaps. The loofah is a sponge maze: Bobbin squeezes the narrow holes, Button Headbutts the clogged ones. Then the webbed hairbrush rows a boat of Dust Bunnies up behind you (a 50/50 frame); they hop across on a 2-beat count: pounce them or lob soap.
4. **Finale (3:00 to 4:00).** A night-light on the tub's edge. The Hush turns the hot tap on and a grey-edged wave rushes down the tub. Admiral Quack shoves a soap bar under you and you surf the crest: lean to speed up or brake, jump toy boats, duck the swinging plug chain, all the way to the overflow hole. A wipeout drops you back on Quack; boats and the chain still hit. Then 12 s of calm glide in the overflow's shadow.

**Objects.** The soap bar is the act's box: it floats, skids on wet tile, and carried overhead blocks one hit from above. Soap dish dispensers sit before the drip lane, the low road's raft, the bunny boat and the wave, and refill at night-lights. Thimble cups, sponges, toy boats, a rubber ball, the loofah, the back-scrubber.

**Threats.** Tap drips (a plink and a ripple ring 2 beats ahead), bubble-popping bristles (a rustle), Dust Bunnies (an oar creak), toy boats (a horn toot), the plug chain (a rattle), the Hush wave (a hiss).

**Set piece.** Soap-bar surfing on the Hush's wave, the band jumping to a double-time feel on the same 128 grid while steam shapes tumble past.

**Lost Ribbons.** On the high shelf with the bath salts, by a long bubble float off the end of the high road; tell: the salt jar chimes as a bubble passes beneath it. Under the plug chain, by dropping a thimble to hold the chain down and open a hatch; tell: the chain clinks on the off-beat. Inside the toy lighthouse at the end of the tub, by surfing the wave's top line without a wipeout; tell: the lighthouse beam sweeps along that line.

**Score map.** Introduce: tuba and penny whistle, Quack honking downbeats, Old Tock's tick quick at 128. Develop: concertina on the bar after the first bubble; glockenspiel on the high road. Twist: minor verse, oar creaks on woodblock. Finale: double-time feel, full band; the Hush lowers pitch, never tempo. Stingers: "Honk" (Quack freed), "Pop" (a slide whistle down), "Splat" (drip on soap), "Gush" (a timpani roll into the finale's bar line), "Landfall" (overflow hole).

**Look.** Aqua and coral, background coral pulled toward salmon so Button stays the warmest shape. Pale aqua steam, moonlight through frosted glass, bubbles as inked rings with one glint. Bobbin warm white against the aqua; kittens at 8% of screen height even on wide wave shots.

#### Level 8 · Down the Drain

*Inside the pipes · about 5 minutes · 76 BPM double bass and brushes, rising to 100 BPM · target deaths per checkpoint: 2 to 3*

**Story.** The overflow drops into the pipes, and it is dark. The Hush is thickest here; Bobbin's thimble slides over his eyes. He pushes it up, finds an old matchbox and strikes a match: the grey shrinks back. The Hush is afraid of light.

**New idea.** Light. Bobbin carries a lit match as his held item. Its glow brings colour back in a circle and holds the Hush away. It burns about 40 s, shrinking visibly, its fizz rising in pitch and sputtering in the last 5 s; relight it at candle stubs and pilots. Throw it to light a far wick, then run the dark to catch up. Holding the match means no soap shield.

**Callback.** Act I's matchbox, once a box to throw, now holds the light. Light returns in Level 9 against the Mangle's Hush steam, and in Level 15.

**Run of play.**

1. **Introduce (0:00 to 1:00).** A flat pipe in near darkness. The match lights a ring of colour; outside it, grey shapes. Silverfish glint and skitter, panned in the dark, before they reach the ring, then flee it. The first match gutters over gapless floor, so the dark costs nothing yet; a candle stub relights it.
2. **Develop (1:00 to 2:15).** A matchbox dispenser, then the first required throw: hold to preview the arc and toss the match at a gas pilot, and a stretch of pipe glows. A chalk "last throw" line marks the floor; miss, and a second pilot waits further on. Water jets fire up from cracks on the beat and launch you up vertical pipes, the camera giving 60% headroom. High road: the upper pipes, three pilots lit in a row by three clean throws, more cogs. Low road: the sump pipe, lit by candle stubs, Silverfish and slower. Both rejoin at a stopcock wheel.
3. **Twist (2:15 to 3:30).** A long fall, steering between elbows, the camera leading 60% below, the match flaring. At the bottom the Hush blocks a junction; hold the light to it and it hisses back (touching it knocks the rider off). Then the route forks. Left, the hot pipe: frequent pilots, scalding steam bursts. Right, the cold pipe: no pilots, soap dishes under heavy drips, the Hush seeping through joints. Both rejoin at a night-light at the organ's foot.
4. **Finale (3:30 to 5:00).** The great junction, laid out like a pipe organ. Valves open on the beat and blast solid steam that carries you up, each playing a note, the tempo stepping up as you climb. Two pilots wait above the last two vents: light either and the wall glows with colour. Then the act's quiet beat: the brothers sit by the last pilot for 15 s.

**Objects.** Matchbox dispensers before every required throw; soap bars (the act's box) from soap dishes under drip runs; both refill at night-lights. Candle stubs, pilots, valves, vents, elbows, the stopcock.

**Threats.** Darkness, Silverfish (a glint and a skitter before they enter the light), water jets (a gurgle), drips (a plink), hot-pipe steam (a whistle), the Hush up close (a hiss, the screen edge greying).

**Set piece.** The pipe-organ climb, the game's most musical climb, the score building with every valve you ride.

**Lost Ribbons.** Behind a rusted grate only a thrown match can light; tell: a draught whistles through it and bends the flame toward it. Off the main line at the bottom of the long fall, by steering hard left; tell: a coral glint at the left edge past the third elbow and an echoing drip. On the organ's tallest pipe, by riding the last vent at full Purr; tell: that pipe hums a note held above the chord.

**Score map.** Introduce: double bass and brushes at 76, Old Tock's tick slow and heavy; celesta whenever light appears. Develop: muted trumpet on the bar after the first pilot; jets on tuba. Twist: bass under a cymbal swell for the fall; hot pipe adds clarinet, cold pipe strips to bass and celesta. Finale: each valve plays the next note of the brothers' theme; the tempo steps 76 to 88 to 100 at 8-bar lines, each announced by a one-bar pickup, the tick following. Stingers: "Strike" (celesta glissando), "Gutter" (last 5 s), "Wick" (a thrown match lights a pilot), "Hiss Back" (reversed cymbal), "Organ Swell" (the last pilot).

**Look.** Mostly dark, cheap to paint: grey silhouettes, amber matchlight with soft falloff, salmon coral and aqua blooming only where light reaches. Steam stays solid pale aqua, never pure white, so white Bobbin never vanishes into it.

#### Level 9 · Spin Cycle

*Laundry room · about 5 minutes · 130 BPM jug band · target deaths per checkpoint: 2 to 3 · Boss*

**Story.** The pipes empty into the laundry: washing on lines, the copper tub steaming, and in the corner the Mangle, a cast-iron wringer washer, grinding under its web. By the door leans the maid's broom, old web in its bristles.

**New idea.** Rotating floors and loops. Inside tubs and on rollers the ground turns, so running forward carries you up the wall and over the top. The world turns, the frame stays level, and you keep your speed round the curve.

**Callback.** Level 5's spool returns as a wash-line reel; Level 7's bubbles as suds in the spinning copper tub; Level 8's light against the Mangle's Hush steam. The loops return in Level 15 as Old Tock's turning hands.

**Run of play.**

1. **Introduce (0:00 to 0:40).** A washtub on its side turns slowly on the beat, cogs tracing the loop, nothing inside that hurts. A second turns faster with a gap at the top; a slip drops you into towels.
2. **Develop (0:40 to 1:40).** Clothespin Crocs snap on a 2-beat rhythm; a peg bag hangs before each, and a thrown clothespin jams the jaws. Ride the wash-line reel, leaning to brake or speed it. High road: wall-kick up the basket's ink-trimmed weave, then Bobbin's tightrope along the top line over three crocs, more cogs. Low road: two tubs back to back, loop into loop, crocs between. Both rejoin on the copper's rim.
3. **Twist (1:40 to 2:30).** Snip and Snap peek through the door and trim a sheet off the line (a 5 s cameo); the window's draught billows it into a sail. Ride it as it lifts; it wraps a turning pulley, a moving loop up to the shelf. The draught tips the broom, and the Count, watching above, flinches and scuttles up his thread.
4. **Finale: boss, the Mangle (2:30 to 5:00).** See below.

**Boss: the Mangle.** Rubber rollers for jaws, a crank arm, a boiler belly, webbed; the red spot on its gear housing wears a white ring and stitched X pulsing on the beat. Title card, then its taunt: it wrings a towel and grinds its rollers like teeth (one beat on retry). Locked, centred frame at 1.2x zoom-out; a night-light opens each phase. Each hit: 3-frame hit-stop, white flash, brass stab, a strip of web torn away.

- **Phase 1, the drum.** It spins the copper tub and you run the inside like a wheel. Sock drop: the crank winds back with a creak 2 beats ahead, a drip shadow marks the spot; a soap bar overhead blocks one. Suds rise from the drain every 4 bars, curving with the spin: ride one out of the tub's mouth and throw soap down on the spot, three times. A soap dish turns with the floor.
- **Phase 2, the steam.** It feeds a sheet through its rollers, a treadmill dragging you to its jaws. New: Hush steam, its gauge swinging red with a jug whoomp 2 beats ahead. Socks keep falling. Toss a match from the tin into a candle stub riding the sheet; its glow holds the steam off for 8 bars. Inside it, scoop clothespins from a peg bag and jam the three gears.
- **Phase 3, the housing.** Gears jammed, it rears, its housing lid opens, and it reels in the wash line to drag you in. Ride the reel up over the rollers. New: roller bite, jaws gaping with a rubber squeak 2 beats ahead. Steam keeps venting. Scoop a thimble from the mending basket (it costs your soap shield); a chalk mark on the line shows the drop point, passed twice each reel cycle.

**Finish.** Drop the thimble into the open gear housing. The gears clunk shut on it, the rollers spit out the sheet, the web snaps away in one strip, and the Mangle shudders clean, its corners rounding friendly. "Freed!" card.

**After the boss.** The Mangle wrings a sheet into a rope ladder up the laundry chute. Halfway up, Old Tock's chime echoes down and misses a stroke; through the chute window his hands lurch to one second to midnight, and the Hush rolls in thicker below. Iris out.

**Objects.** Soap bars (the act's box) from soap dishes before croc lanes and in every phase; peg bags before each required jam and in phase 2; a match tin in phase 2; the thimble basket in phase 3; all refill at night-lights. Washtubs, the reel, sheets, the broom.

**Threats.** Clothespin Crocs (a click before the closing beat), fast-tub gaps, socks, Hush steam, roller bites, the Hush at the left edge. After 6 fails at one phase, Mrs. Brewster puffs a hint from the copper's spout; at 10 she offers assist.

**Set piece.** The drum: the copper tub turning round a level frame, suds rising, socks raining.

**Lost Ribbons.** On the highest line, by Bobbin's tightrope with no stops; tell: a peg on that line ticks on the off-beat. Inside a sock on the line, by a Headbutt; tell: the sock wriggles and squeaks. Above the window, off the sail's top edge; tell: a moonlit glint at the sail's peak.

**Score map.** Introduce: washboard and banjo at 130, Old Tock's tick on the washboard rim. Develop: jug bass and kazoo on the bar after the first loop; fiddle on the high road. Twist: slide whistle; the Count's tango on banjo as he flinches. Finale: phase 1, the Mangle's grind as backbeat; phase 2 minor, steam sagging the pitch, celesta when the match lights; phase 3 full band, brass lead. Stingers: "Wring" (socks), "Whoomp" (steam), "Squeak" (bite), "Clunk" (thimble), "Freed!" (fanfare), "Missed Chime" (eleven strokes and a silence).

**Look.** Aqua and salmon coral, warm copper steam, moonlit sheets; the Mangle black iron under grey web, freed in coral paint with cream rollers.

### Act IV · The Parlour and Nursery

#### Level 10 · Keys to the Kingdom

*Parlour piano · about 4.5 minutes · 132 BPM ragtime · target deaths per checkpoint: 2 to 3*

**Story.** The Mangle's rope ladder ends behind the upright piano. Since Old Tock's missed chime the Hush rolls thicker, silencing the parlour, the house's music room, key by key from the bass end. Mrs. Brewster puffs from the kettle on the fire grate: a staircase, then an arrow up. On the chandelier the Count listens, taps his monocle and climbs away.

**New idea.** Landing on the beat plays the tune. Every key you land on sounds a note; land within 120 ms of the beat and the melody rings true and that key's cogs pay double. Beat timing pays, never kills: a grey key sinks two beats after any landing. On scored runs speed locks at run (the thumb slide rests), so a beat is a fixed 2.3 KL and a short hop lasts one beat. A tap-along calibration is offered first; Assist widens the window to 200 ms; a visual beat pulse lights the keys.

**Callback.** Level 4's thread returns as piano strings: Bobbin's tightropes now jolt when a hammer strikes them on the beat. Beat landing returns in Level 12 as Maestro Vox's key ledges and in Level 15 when the Count turns the tempo.

**Run of play.**

1. **Introduce (0:00 to 0:40).** The keyboard over solid wood, so a miss costs nothing: white keys low, black keys a hop higher. Cog trails trace the on-beat hop, and the brothers' theme plays from your own landings.
2. **Develop (0:40 to 1:50).** Grey keys appear: they tilt and lose their faces, then sink. The music desk splits the route. High road: up the sheet music, pages flipping on the beat as moving platforms, then the metronome's swinging arm (tighter, more cogs). Low road: the keys themselves, a Dust Bunny line to pounce and wider gaps over sinking keys. Both rejoin at a night-light on the lid's edge beside a spilled block tin. Two webbed latches hold the lid: throw a block at either to lift it. Miss both and you drop through the soundboard hole, a slower dark route to the same place.
3. **Twist (1:50 to 3:10).** Inside the piano, night-light at the entry. Hammers strike the strings on the beat: ride one up, then run the strings with Bobbin leading (only the leader's weight counts; Button tucks small). Dampers fall on bar 4; the first lands on the block you carry and cracks it harmlessly, teaching the act's box. A 12 s calm run along the hitch-pin rail follows.
4. **Finale (3:10 to 4:30).** The chessboard on the side table, speed free again. The Count's grey pieces hunt on the beat: knights light their L-shaped landing square one bar ahead, the grey queen draws a line along her rank a bar before she slides, pawns step one square a bar. Headbutt the grey king over to open the far edge and drop to the rug.

**Objects.** Wooden toy blocks, Act IV's box: carried overhead, one takes a hit from above. Block tins on the piano stool, at each night-light and at the lid. Keys, the metronome, sheet music, hammers, strings, dampers, chess pieces.

**Threats.** Sinking grey keys, dampers (felt thump wind-up), grey knights, queen and pawns, Dust Bunnies, Moth Ushers in ragtime arcs, the Hush greying keys behind you.

**Set piece.** Inside the piano: hammers and strings as a vast shining machine lit through the lifted lid.

**Lost Ribbons.** Timing: land every key of the first melody row on the beat and the last key grows a ribbon; tell, a music-box chime of the opening bar as the row starts. Swap: inside the metronome's case, Bobbin through the slot on the high road; tell, the tick doubles and a coral thread dangles from the slot. Object: behind the white king, freed by throwing a block at the grey bishop guarding it; tell, a bell note each time the bishop sways.

**Score map.** Introduce: stride left hand alone, your landings play the melody; Old Tock's tick is a woodblock at 132, every fourth tick heavier since his lurch. Develop: banjo and clarinet enter on the bar after the first night-light; xylophone on the high road, walking bass on the low. Twist: a one-bar pickup, then on the downbeat plucked strings and hammer percussion. Finale: full ragtime band, the Count's tango creeping into the bass under the queen. Stingers: Lid Lift (harp glissando), Damper Drop (muted low cluster), Knight Hop (woodblock pair), Queen's Rank (trombone smear), Checkmate (bright chord on the drop to the rug).

**Look.** Burgundy and sage, candlelight on ivory, brass gold on pedals and candlesticks, polished wood reflecting the kittens. Grey spreads up the keyboard like frost.

#### Level 11 · Toy Box Brigade

*Nursery · about 5.5 minutes · 116 BPM brass-band march · target deaths per checkpoint: 2.5 to 3.5*

**Story.** The nursery is the Count's barracks: grey tin soldiers drill under a grey flag on a block fort, with the attic stair behind it. The Count reviews them from the wall, bows and is gone up a thread.

**New idea.** Route choice on rails. Puff, a wooden toy train, carries the brothers round the room on a track full of switches. Throw a marble at a lever to pick the branch; each has its own challenges and cogs. A missed switch never fails you: Puff takes the default branch.

**Callback.** Level 3's launchers return as jack-in-the-box springs: the crank plays a bar and the lid pops on its last beat like Crackle's slots; an on-beat pop adds 25% height. Peas return, rolled down the track to trip switches. Switching returns in Level 14 between gear trains; Brother Toss, first used here, returns in Levels 12, 14 and 15.

**Run of play.**

1. **Introduce (0:00 to 0:40).** Block towers and bridges; a block wagon tips out toy blocks; marbles smash through stacks. The first jack-in-the-box sits on flat floor, so a late pop just bounces you lower; the next lift you to the toy shelf.
2. **Develop (0:40 to 2:10).** Tin Soldiers march in lines firing cork pellets on the beat; a Bugler blows a note a bar before his line fires. Pounce their keys and they sit and salute, paint flooding back. Board Puff. The first switch has a chalk last-throw line and two levers in a row. High road: over the bookshelves, soldiers on the spines, jacks that land you back on Puff's roof, more cogs. Low road: under the bed, Dust Bunnies in the dark, peas to roll. Both rejoin on the rug.
3. **Twist (2:10 to 3:20).** The dollhouse, built from the Act I kitchen props scaled down. For once everything is your size: a shelf of teacups, an armchair, a bunk bed. Nothing to fight. Button sits for a breath; Bobbin bounces on the bed. The toy kettle whistles, and Mrs. Brewster's steam draws Button throwing Bobbin beside the hold-throw glyph. Hold throw with empty paws (an empty-paw icon shows on Bobbin) and Button tosses him to the top bunk; he flutters back. No way to fail. Out the front door.
4. **Finale (3:20 to 5:30).** The siege of the block fort, night-light at the entry. Soldiers on the walls fire volleys; a cannon lobs marbles whose shadows mark the landing, and a block overhead takes one. Through the laundry hatch the Mangle's crank waves and lowers a wrung-sheet ladder onto the outer wall (5 s cameo). Puff charges the gate with you on his roof, throwing from his tender. At the flag tower, Brother Toss: Bobbin hits the rope and hauls the grey flag down; miss and Puff circles once more for a second toss. The gate breaks, the soldiers salute, and a 12 s calm run leads to the attic stair.

**Objects.** Toy blocks (the box) from block wagons at the start and each night-light, and Puff's tender, refilled every circuit. Marbles, peas, jack-in-the-boxes, Puff, switch levers, the dollhouse, the fort, a rocking-horse seesaw.

**Threats.** Tin Soldiers and Buglers (drum roll 2 beats before a volley), cork pellets, cannon marbles (ratchet creak), toppling towers, Dust Bunnies, the Hush trailing Puff.

**Set piece.** The dollhouse minute, the quiet heart of the game, then straight into the train charge on the fort.

**Lost Ribbons.** Object: roll a pea down a low-road spur to flip a hidden siding up to the toy shelf; tell, a switch clacks with no lever in sight. Swap: under the dollhouse bed, Bobbin leading; tell, a squeak of bedsprings. Timing: an on-beat jack pop on the high road reaches a kite on the curtain rail; tell, that jack's tune climbs a note higher.

**Score map.** Introduce: snare and toy piano; Old Tock's tick is a rim click at 116. Develop: full brass on the downbeat of Puff's whistle; piccolo on the high road, tuba and brushes on the low. Twist: the band cuts on a bar line at the dollhouse door, two bars of rest, then the brothers' theme on a music box. Finale: the march in a minor key with timpani, cannon on beat 4, one bar of the Mangle's washboard for the cameo, major-key brass once the flag falls. Stingers: All Aboard (train whistle), Switch Clack (woodblock), Jack Pop (slide whistle up), Volley (snare roll), Cannon Creak (ratchet), Flag Down (bugle fall), Salute (brass chord).

**Look.** Burgundy and sage walls, bright painted-toy colours on everything awake, a nightlight casting long soft shadows. The dollhouse glows in miniature Act I rose and teal.

#### Level 12 · The Maestro

*Parlour gramophone · about 5 minutes · records at 90, 120 and 150 BPM · target deaths per checkpoint: 3 to 4 · Boss*

**Story.** Back in the parlour every object dances stiffly to a grey, scratchy march. Maestro Vox, the great horn gramophone, has been webbed to play the Count's tune. From the curtain pelmet the Count bows to him.

**New idea.** The record sets the physics. The march (120) is home; on the waltz (90) gravity and run speed ease, on jazz (150) everything snaps. Apex height never changes, so every gap stays readable, and speed and gravity move 25% at most. Each change is announced by one bar of needle scratch and lands only on the next downbeat, eased over one bar.

**Callback.** Level 10's beat keys return as Vox's key ledges, Level 11's switches as a record changer you hit to pick the tempo; Brother Toss gets its second use. Tempo returns in Level 15 as the Count turns Old Tock's hands.

**Run of play.**

1. **Introduce (0:00 to 0:40).** Records lie flat, spinning: run with the spin to speed up, against it to slow. The first change comes over solid rug: a bar of scratch, then the waltz, and a jump floats a gap too wide for the march.
2. **Develop (0:40 to 1:40).** Sound rings roll from the horn, gaps on the beat; records change every 16 bars. High road: the mantelpiece, jazz, tight candlestick hops, more cogs. Low road: the hearth fender, waltz, wide floats over fire irons. Both rejoin at a night-light on the side table.
3. **Twist (1:40 to 2:30).** The tempo is yours. Beside a record changer sits a block crate: throw a block at its lever to drop the next record, waltz to float a chasm between music boxes, jazz to beat a closing lid. A chalk last-throw line, then a second lever; miss both and a slower route runs round the base. A 12 s calm run to the cabinet's foot.
4. **Finale: boss, Maestro Vox (2:30 to 5:00).** See below.

**Boss: Maestro Vox.** Horn for a face, tone arm for a baton, a red spot with a stitched X pulsing on his crank. Title card: "Maestro Vox in Grand Finale." Taunt: two baton taps on the horn's rim and a bow to an empty hall. A vertical climb up his cabinet, camera locked at 1.2x zoom-out, rising between phases; each phase opens at a night-light with a block crate.

- **Phase 1, the record rack (march).** Records slide out of the rack as spinning ledges; a jack-in-the-box pops you to the first. The tone arm sweeps a row (arm lifts, needle glints, scratch sting 2 beats before); horn blasts drop sound rings (inhale, tuba swell). Lob three blocks at the crank.
- **Phase 2, the key bank (records every 16 bars).** His doors open on piano-key ledges he plays: each rises flush on its beat and holds one beat, so you climb by landing on the beat; a miss drops you to the key below, never out. Records cycle waltz, jazz, march. New: a Moth Usher conga line at the current tempo (kazoo sting). The tone arm stays. One crank hit per record.
- **Phase 3, the horn (waltz, pitch sagging).** His spring runs down; the record groans flat, tempo held, and Hush fog creeps up from the horn. New: needle stabs (the arm rears, a long scratch 2 beats before); a block overhead takes one. Horn blasts stay. At the flare, Brother Toss Bobbin at the arm's clamp to knock the needle into Button's paws; miss and he flutters back for another toss.

**Finish.** Lob the needle from the horn's lip onto the record so it drops into the groove on a downbeat. Two grooves light in turn; a miss bounces back to the ledge. It lands: one bright, clean note, the web melts off, "Freed!" card.

**After the boss.** Vox plays the house's wake-up song at 120. The parlour opens its eyes in colour and the music carries up the stairs until the attic door creaks open. A 12 s calm run up the stair rail.

**Objects.** Toy blocks (the box) from crates at each night-light, the changer and every boss tier. Records, the changer, music boxes, the horn, the tone arm, the needle, fire irons, candlesticks.

**Threats.** The tone arm, sound rings, record changes, the Moth Usher conga line, needle stabs, Hush fog from the horn.

**Set piece.** The climb up Vox's cabinet, the parlour falling away below as the records change under you.

**Lost Ribbons.** Timing: a record spinning backward on the low road, crossed end to end against the spin; tell, its music plays in reverse. Object: hit the changer twice to drop the waltz early and float up to the curtain pelmet; tell, a waltz phrase hums from the pelmet. Swap: in phase 2, during the waltz, Bobbin flutters into the cabinet's record slot; tell, a white-and-coral glint and a skipping groove.

**Score map.** Introduce: the grey march, scratchy and mono; Old Tock's tick follows each record's tempo. Develop: records switch on bar lines: waltz strings, jazz clarinet, march brass. Twist: the record you drop enters on the downbeat after its scratch bar. Finale: Vox conducts the grey march, the record cycle, then the waltz sagging in pitch; at the finish a beat of silence, the bright note, the wake-up song in full colour. Stingers: Needle Scratch (the one-bar announce), Tone Arm Lift, Horn Blast, Conga (kazoo line), Crank Ping, Groove Drop, Freed! (brass fanfare).

**Look.** Burgundy and sage, brass shining on the horn, candle and firelight. Grey scratches on every record clear as you win, and at the finish the horn flushes from grey to gold.

### Act V · The Attic and the Clock

#### Level 13 · Attic Storm

*Attic · about 4.5 minutes · 104 BPM storm orchestra · target deaths per checkpoint: 3 to 4*

**Story.** Maestro Vox's song carries the brothers into the attic as a storm breaks. Lightning shows the Count's great web in the rafters, the key at its heart, and heaps of old swept-up web beside a worn broom whose shadow the Count steps wide around. This is his home ground, and here he takes Bobbin.

**New idea.** Lightning reveals and wind lanes. Flash platforms show only in lightning: every 2 bars, a 1 s afterglow, 70% brightness, never full white, never over 3 flashes a second (a reduce-flash toggle softens it). Each gives off rain patter, so the route is heard in the dark. Wind from the broken window changes horizontal speed by up to 1.5 KL/s and never touches gravity, so jump height stays true. A cork thrown into a lane rides it past its usual 12 KL.

**Callback.** The cut floor of Level 6 returns as dust sheets laid over gaps between the joists: Moth Ushers land on them and chew through one bar later. Lightning returns in Level 15, phase 1, lighting the Count's strands.

**Run of play.**

1. **Introduce (0:00 to 0:40).** Trunks, hatboxes and a sheeted dummy on solid boards; thunder lands on the downbeat. The first flash platforms float over a solid floor: miss one and you run on underneath past lower cogs. Only after three safe ones does a flash row cross a real gap. A tin of wine corks spills the act's box: carry one overhead and the first roof drip bounces off.
2. **Develop (0:40 to 1:50).** The wind lanes. High road: the rafters, flash platforms in a tailwind, an umbrella that opens when pounced and rides the gust, more cogs. Low road: the joists under on-beat drips, a headwind, solid footing. They rejoin at the chimney night-light. Vox's song rises through the floorboards for 5 s and shakes dust off a hidden platform for one bar. Then a cork tin and a hanging lamp: throw a cork into the updraft to ring it and the lamp swings down as a bridge; a miss leaves a slower ladder up the trunks.
3. **Twist (1:50 to 3:00).** Dust sheets over the gaps. Moth Ushers fly fixed lanes lit by each flash and fold their wings with a dry flutter 2 beats before landing. Throw a cork to shoo one, or sprint across before the bite.
4. **Finale (3:00 to 4:30).** The web. On its first strand the Count bows from the hub, cuts a thread, and a strand whips down and lifts Bobbin away. Button runs alone: one hit restarts, no swap, no throws, night-lights every 15 to 20 s. Nothing is new: jump, pounce, Headbutt, wall-kicks up ink-trimmed rafters, known wind lanes, no flash-only platforms. Lightning shows the cocoon, white and coral through the web, carried into Old Tock; Button Headbutts a webbed hatch and follows. In co-op, player 2 plays Bobbin in the cocoon, wriggling a dewdrop light that marks Button's route and firing the flashes; solo, Bobbin squeaks when Button is on the right line.

**Objects.** The act's box is the cork: dispensers are dented tins of wine corks, in the introduce, before the lamp and at both twist night-lights. Trunks, hatboxes, the umbrella, dust sheets, the dummy, the broom, the web.

**Threats.** Darkness between flashes, wind, roof drips (a pling 2 beats ahead), Moth lanes and their chewing, the Count's strands, the Hush under the eaves.

**Set piece.** Bobbin's capture: the game takes something from your hands as well as the story.

**Lost Ribbons.** In a hatbox seen in one flash only; it flashes twice on the same spot and rain rings on its lid (timing). On the highest rafter, pouncing the umbrella onto the strongest gust; a coral thread flutters in that lane (object). In the dummy's sleeve, Bobbin Fluttering in before the capture; the sleeve twitches with a bell note (swap).

**Score map.** Introduce: pizzicato strings, rain on snare brushes, timpani on each flash, Old Tock's tick heavy and low at 104. Develop: rushing strings, slide-whistle gusts, a clarinet on the high road, Vox muffled through the floor for 4 bars. Twist: the Count's tango creeps in low under woodwind flutters. Finale: 2 s of silence at the capture, then the lone fiddle plays the brothers' theme slowly over the tick. Stingers: Thunder Clap, Strand Whip, Moth Bite, Hatch Smash.

**Look.** Midnight blue and amber, rain on the skylight as solid streaks, pale dust sheets, lightning that cools the frame but never whites it out. Kittens at 8% of screen height against trunks like cliffs; through the clock's open back, warm brass gears.

#### Level 14 · Clockworks

*Inside Old Tock · about 5 minutes · 120 BPM music box and strings, the tick as the drum · target deaths per checkpoint: 3 to 5*

**Story.** Inside the great clock Old Tock is winding down. Button climbs alone after the cocoon, and for once he stops, turns back and goes down for his brother. Bobbin fixes his own thimble, and together they climb to the face.

**New idea.** Tick-step platforms: pallets, teeth and plates that move one notch on Old Tock's tick, which keeps the level's 120 BPM, and stand dead still between ticks. The Gear Beetle, Act V's own enemy, rides them one tooth per tick; 2 beats before it turns to charge its antennae twitch and its spring winds with a click.

**Callback.** The train switches of Level 11 return as gear trains: throw a cork at a clutch lever to shift which train carries you. Brother Toss returns at the reunion, and Level 4's thimble returns to weigh a chain lift. Tick-steps return in Level 15, phase 2.

**Run of play.**

1. **Introduce (0:00 to 0:50).** Button alone, a night-light every 15 s. The escapement wheel jerks one tooth per tick; the first tick-steps sit over a solid brass floor, so a mistimed hop only drops you to the floor line. Bobbin's dewdrop light glimmers on the right ledges. At 0:35 the cocoon passes behind Button on a turning gear. He skids, ears flat, looks back, and the run flips: he runs back down the teeth and Headbutts the cocoon as it comes round. Bobbin tumbles free. A 3 s hug. The thimble slides over Bobbin's eyes; Button reaches for it, but Bobbin pushes it up himself and grins.
2. **Develop (0:50 to 2:20).** Brother Toss again: a steam picture through the oil hole shows the actual glyph (hold throw with empty hands for 0.3 s; an empty paw shows on Bobbin; on touch, hold the left thumb), repeated after 2 misses. High road: tick-step ratchets, tossed levers, Gear Beetles, more cogs. Low road: chain weights as lifts; drop a thimble from a darning basket wedged in the case into a lift pan to sink it. They rejoin at the clutch. The bigger fork: a cork tin, then the clutch lever. Hit it to shift onto the going train (fast tick-steps, beetles, more cogs); miss or leave it for the striking train (slower toss climbs past the hammer). Both rejoin at the pendulum bay.
3. **Twist (2:20 to 3:50).** The pendulum swings across the whole space: ride it at its peak and toss Bobbin to a lever at the top of the swing. Then the Hush seeps through the oil hole, Old Tock shudders, and time runs backward. Gears reverse, ticks step back, platforms you passed come toward you, and the run goes right to left. The camera mirrors its lead with a 0.6 s pan; shafts flip the run on each kick off ink-trimmed walls. Night-lights at the pendulum and at the reversal.
4. **Finale (3:50 to 5:00).** Up the mainspring as it uncoils, Hush dripping from above; a cork from the tin at its foot, carried overhead, blocks one drip. Burst out through a panel onto the clock face. For one moment Old Tock's eye opens.

**Objects.** Cork tins at the solo start, the clutch, the pendulum bay and the mainspring's foot. The escapement wheel, gears, chain weights and their pans, the thimble basket, the clutch lever, the pendulum, the mainspring.

**Threats.** Gear teeth, Gear Beetles, the reversing clockwork, Hush drips, each with a 1.5 s cue: tooth tick, beetle click, reverse groan, drip pling.

**Set piece.** Time running backward, straight after the reunion has given Bobbin back.

**Lost Ribbons.** On a gear reached by three tick-steps landed on the tick in a row; its tooth glints and chimes on each tick (timing). Behind the pendulum bob, Brother Toss at the top of its swing; a coral thread trails from the bob (object). Inside the striking train's bell housing, Bobbin leading to slip between hammer and bell; the bell hums when he leads nearby (swap).

**Score map.** Introduce: the lone fiddle hands over to a music box, the tick the only drum; the bar after the cocoon breaks, the brothers' theme in full strings. Develop: celesta and strings, the going train adding a snare roll. Twist: on the reversal one bar plays backward, then the Count's tango hinted on accordion; the Hush sags tone and pitch, never tempo. Finale: full orchestra on the mainspring, rising a step each coil. Stingers: Cocoon Pop, Toss Squeal, Rewind, Old Tock's Eye.

**Look.** Midnight blue and amber, gleaming brass, the insides painted huge and warm, moonlight through the numbers of the face. Film weave pauses on tick-steps.

#### Level 15 · Midnight Forever

*Old Tock's clock face · about 5.5 minutes plus the ending · 120 BPM swing braid, pushed toward 160 by the Count on downbeats · target deaths per checkpoint: 4 to 5 · Boss*

**Story.** On the clock face the hands stand at one second to midnight under clearing stars. Count Cobweb waits on the minute hand, the key on his cork hat's ribbon.

**New idea.** No new verb: the house's final exam, with the friends you freed called in one by one in phase 3.

**Callback.** Loops (Level 9) return as the turning hands, the world turning and the camera level; lightning (13) and thread (4) in phase 1; tick-steps (14), light (8, 9) and tempo (10, 12) in phase 2; Brother Toss (11, 14) in the finish. Every idea ends here.

**Run of play.**

1. **Introduce (0:00 to 0:40).** Onto the bezel at VI; ride the hour hand up and over. A cork tin; Gear Beetles on the rivets.
2. **Develop (0:40 to 1:40).** Up the dial. High road: the inner numerals, then toss Bobbin to the moving minute hand's tip, more cogs. Low road: tick-step rivets on the bezel. They rejoin at the XII night-light.
3. **Twist (1:40 to 2:20).** The Count pulls the centre bolt, the hands lurch, and the brothers climb into his web across the upper face as grey stirs below VI.
4. **Finale (2:20 to 5:20).** Title card: "Count Cobweb in Midnight Forever." His taunt is a sweeping bow, one beat on retry.

**Boss: Count Cobweb.** Long legs, two big front eyes, gloved feet, round fuzzy body, moth-eaten cape; the red spot on his ribbon pulses a white ring on the beat. Arena: the upright face, locked and centred at 1.2x. Each hit: 3-frame hit-stop, white flash, brass stab, a web strip torn off.

- **Phase 1, the storm strands (45 s).** Night-light and cork tin at the hub. Lightning every 2 bars lights his threads; Bobbin leads on the tightropes. Snip: two legs lift with a scissor clack 2 beats ahead, then he cuts a strand; jump to the next. Drip: his body pulses with a pling and a grey drop falls; a cork overhead blocks it. Lob three corks into the ribbon.
- **Phase 2, the face (55 s).** Night-light at IX. He spins the minute hand to push the tempo: a bar of accordion flourish, then 10% faster on the next downbeat (cap 25%, apex height fixed). Numerals step on Old Tock's tick at that tempo, beetles riding them. New: Hush Wave, an inhale and billowing cape 2 beats ahead. Kept: Snip. An Act I matchbox dispenses lit matches; one held overhead parts a wave. Ride the minute hand round and lob matches onto wicks at III, VI and IX; each lit wick drives the Hush back.
- **Phase 3, the friends (60 s).** Night-light at XII, cork tin at the rim. He pulls every Hush in the house up the walls. New: a grey tide rising one numeral per 4 bars. Kept: Drip. After two rises the friends arrive, each waiting for its call: swap in Mrs. Brewster's steam to rise a row; lob a cork into Ol' Crackle's slot for toast platforms; swap on Snip and Snap's clack and they cut his anchors; throw a cork into the Mangle's rollers for a rope ladder; lob one onto Maestro Vox's record and rings of colour push the tide down. The Purr meter stays full.

**Finish.** The Count clings to the spinning minute hand. Hold throw with empty hands: Button tosses Bobbin into the ribbon, the key falls, Bobbin catches it. The brothers push it into the winding hole and run on the turning key, sprint held, as the braid climbs to 160. On the last bar the Count grabs the minute hand; every friend pulls with you and it passes twelve. "Freed!" lands over Old Tock.

**After the boss.** Old Tock's hands sweep from midnight through the night to six in a time-lapse, then dawn floods the window gold. Colour returns room by room, and every object settles to sleep in colour, resting at last. The Count, shrinking in the sunbeam, waits for the broom; the brothers lead him behind the pendulum, where it never reaches, and he lifts his hat. The kittens wake full size on the kitchen shelf in the reunion hug; Mrs. Brewster winks. "The End. A Button & Bobbin Cartoon." Free post-credits sting: the Count pouring tea for a moth from his thimble tea set. All 45 ribbons open a separate new 60 s epilogue cartoon: every freed friend at his tea party.

**Objects.** Cork tins at the bezel, hub and rim; the phase 2 matchbox; hands, numerals, wicks, the key.

**Threats.** Snip, Drip, Hush Wave, tempo pushes, Gear Beetles, the tide; never over three live at once.

**Set piece.** The friends' return, each called by your own throw or swap.

**Lost Ribbons.** Shaken from his cape by the second cork hit; a coral thread flutters and a bell tinkles as it falls (object). A full minute-hand sweep in phase 2, every step on the tick; the tip glints gold while it counts (timing). On the rim at XI, swapping into Mrs. Brewster's steam on a downbeat; her whistle bends up when it is right (swap).

**Score map.** Introduce: the brothers' swing at 120 with Old Tock's chime. Develop: the kettle whistle joins on the high road. Twist: the Count's tango takes over. Finale: phase 1 tango over storm timpani; phase 2 accordion pushes on downbeats, the Hush sagging pitch, never tempo; phase 3 the four-theme braid, friends' motifs entering one per 8 bars, at most 3 friend sounds at once, brass the only lead; the key run climbs to 160 into a sunrise chorus at six. Stingers: The Bow, Strand Snip, Hush Inhale, Friend Call, Key Drop, Twelve Passes, Freed!

**Look.** Midnight blue and amber, the face lit from behind, inked numerals, the tide the only grey. At dawn everything turns gold and grey leaves the game.

## Benchmark check and rework

Each part of the design was held against the benchmark. Where the first pass fell short, it was reworked and checked again until it met the bar.

| Pillar | First pass | Where it fell short | Rework that now meets the bar |
| --- | --- | --- | --- |
| 1 Feel | Auto-run with jump and throw. | No forgiveness numbers; a platformer without them feels cheap. | Set coyote time, jump buffer, variable jump, and an instant restart with no lives. |
| 2 Fair hazards | Constant run at one speed. | Little control, and the camera showed hazards too late. | Manual movement: walk and run, an instant stop, a quick turn, a 60% lead camera in the facing direction, and a 1.5 s sight-and-sound warning for every hazard. (Superseded: a constant auto-run with sprint and trot, never a stop.) |
| 3 Few verbs | One cat, six verbs, many objects. | Throwing had no strong reason, and objects were one-offs. | Two brothers: one leads, one throws. Each object behaves differently, and each idea returns later (thread in 4 and 15, light in 8 and 15, tempo in 10, 12 and 15). |
| 4 Structure | Levels written as lists of set pieces. | No clear teaching order. | Every level rewritten as introduce, develop, twist, finale. |
| 5 Depth | A single path. | Nothing for expert players. | Ribbons on brother-specific side routes, Gold Reels, unlockable Shorts, assist options. |
| 6 Pacing | Long levels with one finish line. | Too long between rests. | A checkpoint every 20 to 40 s, a breather after each set piece, and the dollhouse as a full rest beat. |
| 7 Style | "1930s cartoon" in general. | Too close to Cuphead's era and look. | Locked to the late-1930s painted storybook look with macro scale and multiplane depth, and made draining colour the signature image. |
| 8 Readability | Painted characters on painted rooms. | Red and teal can merge, and painted foregrounds hide hazards. | Inked cels for everything in play, line-free painted backgrounds, grey kept only for the Hush, hazards marked by outline shape and motion. |
| 9 Music | A score per act. | Music sat behind the play. | A tempo per level, hazards on the beat, layers that grow with the combo, two full music levels (10 and 12). |
| 10 Story | Intro and ending cutscenes with text. | Text breaks the cartoon. | All pantomime, title cards and steam pictures. Story beats happen during play: the theft in 1, the capture in 13, the reunion in 14. |
| 11 Bosses | A boss at the end of every level. | Fifteen bosses would be thin and out of scope. | Five bosses, one per act, each a cursed object in three phases that test that act's ideas. |
| 12 Scale | Objects drawn big. | Big is not the same as huge. | A low kitten-height camera, blurred giant foregrounds, deep and slow sound for big objects, and the dollhouse as contrast. |
| 13 Immersion | Separate levels with loading. | Breaks the feeling of one house. | One continuous house; each level ends where the next begins, joined by iris wipes and title cards. Health shown on the character, not in a HUD. |
| 14 Replay | Score attack. | Score alone gives no reason to return. | Ribbons unlock new cartoons and the epilogue; costumes; colour restored per room. |
| 15 Accessibility | Default settings only. | The palette and the timing could shut players out. | Speed options, an extra hit, auto-aim, a Hush pause and hazard outlines; no signal relies on red versus teal alone. |
| 16 Scope | Unique art for every level. | Too much for a small team. | Five art kits, shared enemy rigs, reused throwables, five bosses, 2D only. |

**What works well.**

- **The rider as health.** Readable at a glance, built for a platformer, and every hit tells a small story: Bobbin tumbling off and scrambling to catch up.
- **Colour as the stakes.** Grey behind you, colour where you run. Progress, danger and reward are one image, and it comes straight out of the inspiration video's Technicolor look.
- **Tiny in a living house.** The scale gives every ordinary object a second life as a level: a teacup is a boat, a spool is a wheel, a piano is a road that sings.
- **Taking a brother away.** Losing Bobbin in Level 13 strips your moves as well as your company, so the reunion in Level 14 is felt in the hands, not just watched.
- **A villain you can forgive.** The Count only wants a home the broom will not sweep, which lets the gentle ending land and suits the warm cartoon tone.
- **Friends as the final payoff.** Every boss you freed returns in Level 15, so the whole game replays in one last minute.

Concept art, fonts, music and sound effects, with links to the Adobe board and the ElevenLabs canvas: Art and audio
