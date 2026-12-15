# R1 · Effects and visual feel (Effects Director)

Units: points in the 1920 x 1080 frame. **ff = one film frame = 42 ms** (5 refreshes at 120 Hz). Effect timers run on game time, so they hold at 60 and 120 Hz.

## Three rules

1. **Feedback scales with weight.** The flick (7 shots a second) gets flash, splat and sound only. Freezes and shake are for heavy hits, kills, phase breaks and getting hurt.
2. **Every effect is a drawing:** solid inked shapes with a black outline, never soft particles.
3. **One impact, five channels:** picture, freeze, sound, haptic and the film itself land on the same frame; sound starts on the first frozen frame.

## The effects

| Effect | What it is | Spec |
| --- | --- | --- |
| Hit-stop | The game freezes for an instant so a blow registers | Flick: none. Heavy weapon or Big Throw: 50 ms. Enemy kill: 66 ms. Heavy hit on a boss: 50 ms (design.md's "3 frames" at 60 Hz). Phase break: 125 ms. Pair hurt: 100 ms. |
| Victim shake | During the freeze the target trembles, not the attacker (Sakurai) | 6 px, decaying to 0; sideways on the ground, vertical in the air. |
| Hit flash and knockback | The target flashes flat colour and is shoved | 1 ff cream (#FFF4DC), never red (red means danger). Boss: coral spot flashes on flicks, whole boss on heavy hits. Enemies pushed 8 px per flick (24 cap), 60 px by heavy hits. |
| Screen shake | The camera jolts | Trauma value 0 to 1, decaying over 0.4 s; offset = 24 px x trauma², smooth noise. Heavy hit 0.3, kill 0.2, boss stomp 0.6 (vertical), phase break 0.8, hurt 0.5. HUD and touch buttons never shake. |
| Camera punch | A directional kick or zoom | Heavy hit: 10 px toward the impact in 50 ms, back in 200 ms. Phase break: zoom to 1.05 in 80 ms, back in 400 ms. |
| Squash and stretch | Flatten on impact, stretch in speed | Drawn in: landing from over 900/s gets a 2 ff squash. Engine-side only on enemies hit hard: 110% wide, 90% tall, 80 ms. |
| Smear frames | One stretched drawing that sells a very fast move | Headbutt 2, Swap blink 1, Big Throw arm 1, Purr Dash multiple limbs for 2 ff. |
| Anticipation | A wind-up pose | Never delays the heroes: moves start on the press, wind-up drawn into frame 1. On bosses it is the tell: the specced pose plus a star glint 0.25 s before release. |
| Impact frame | One stark graphic frame at the biggest moment | Phase break and final blow: 1 ff of boss and pair as flat black on cream. Reduce Flashing: a coral ink splash. |
| Dust puffs | Solid clouds at the feet | Run start and turn: 48 px, 4 drawings. Landing: two 80 px side puffs. Wall slide: one every 120 ms. |
| Speed lines | Tapered ink strokes | 6 to 10 lines, 140 ms: Headbutt, Purr Dash, Breakaway, and screen-edge lines when falling over 1,200/s. |
| Ink splats | Shots mark the world, like Splatoon's ink | Flick on a surface: 24 px splat fading over 1.5 s; 40 on screen at most. |
| Death pop | The kill payoff | 66 ms freeze, 1 ff flash, a 6-drawing ink-smoke poof (160 px), a burst of 6 drawn stars or buttons (life 400 ms, with gravity), web scraps drifting 1 s, pop plus woodblock. |
| Hurt | The pair is hit | 100 ms freeze, the bell flies off in a drawn arc and rings on landing, then 1.2 s flicker (2 ff on, 1 off). |
| Damage numbers | Numbers floating off hits | **No**, as in Cuphead and Mario. The boss drawing shows damage: a web strip tears off every 25%. |
| Final blow | The boss kill as a showpiece, Kirby-style | 0.25x slow motion for 600 ms, zoom 1.15 on the boss, impact frame, a 70% white fade (never full), the web bursts, "Freed!" card. |
| The film reacts | The projector as feedback | Heavy hit: gate weave jumps 2 px for 1 ff. Phase break: a splice jump. Last bell: grain +30%, vignette 15% darker, bass-drum heartbeat. Death: the film stalls and winds down. |
| Haptics and rumble | Vibration in controller or phone | Core Haptics, one meaning per pattern (Apple HIG); intensity / sharpness: heavy landing 0.5 / 0.3, heavy hit 0.7 / 0.8, hurt 1.0 / 0.6, purr full 0.3 / 0.1 for 400 ms, Breakaway ramp 0.2 to 0.9. Flick: none. |
| Sound layering | Each impact stacked from parts | Snap (woodblock), body (thud, brass stab), tail (bell). Pitch ±5%, 4 copies at most, music ducked 4 dB for 300 ms on heavy hits. |

## Weapons

Each weapon gets a 1 ff star muzzle flash (60 px flick, 120 px heavy), a projectile on ones, recoil (the pair slides back 8 px for a machine gun up to 20 px for a grenade launcher, camera 6 px the other way) and an impact true to its gun type. Soap grenade: 180 px suds-ring burst, 50 ms freeze per enemy hit, a splat that stays 3 s. Flamethrower type: solid flame licks in 3-drawing loops, constant light haptic (0.2 / 0.5) while firing. Laser type: a straight boiling ink stroke, no freeze.

## The look outside play

- **Menus:** always alive (idling kittens, line boil, projector flicker). Pause freezes the film with a burnt edge under an intertitle.
- **Transitions:** the iris closes on the pair, not the screen centre (400 ms). Title cards letter themselves on over 1.2 s with a band hit; a press skips.
- **Boss intros:** title card 1.5 s, a 2 to 3 s entrance, the taunt; on retry, the 1-beat taunt only.
- **Store page:** screenshot 1 is a boss frame, the pair at full scale against a boss filling 60% of the screen, with the hand-lettered title. The app preview (30 s at most) shows a hit, a death pop and a Breakaway in its first 3 s. Then a Climb, co-op, the house map, a weapon burst, all real capture.

## Readable on a phone

- Draw order, back to front: set, splats and dust, enemies, effects, player shots, the pair, enemy shots. Nothing covers an enemy shot or the pair.
- No effect above 15% of the screen except the final blow. Full-screen flashes: 50% opacity and 3 a second at most. Reduce Motion turns shake and zoom off; haptics can be turned off.

## Sources

- Masahiro Sakurai, "Eight Hit Stop Techniques," Masahiro Sakurai on Creating Games (summary: Nintendo Wire, Dec 2022).
- Jan Willem Nijman (Vlambeer), "The Art of Screenshake"; effect breakdown on itch.io (dkliao devlog).
- Chad Moldenhauer on Cuphead's 24 fps animation inside a 60 fps game (Game Developer, 2016).
- Nintendo, "Ask the Developer: Super Mario Bros. Wonder," part 2.
- Maddy Thorson on Celeste's game feel (GameSpot summary).
- Apple Human Interface Guidelines, "Playing haptics."
- Cuphead Wiki, "Parry Slap."
