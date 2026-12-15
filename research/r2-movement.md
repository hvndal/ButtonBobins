# R2 · Movement and game feel

## 1. Clashes and resolutions

- **Dash vs Headbutt.** Levels need the Headbutt for crusts, webs, lids, Crackle's knots and L14. With Button leading, the Special stays the **Headbutt**, gaining the dash's timing and dodge window, so no level changes. With Bobbin leading, the same dash breaks nothing (Tail-Spin). Damage stays 12; bosses take it once per 1.2 s, inside the weapons' 15% cap.
- **Touch: 4 buttons, no swipes.** Swipe-to-dash and down+Special Slide are cut. Up+Special needs the stick within 35° of up and past 62%, so running never triggers it.
- **Effects: moves start on the press.** My 0.04 s dash-start freeze goes; a Headbutt that connects gets 50 ms hit-stop. During hit-stop, presses are buffered and coyote timers pause.
- **Weapon recoil.** 8 to 20 px per shot would push the machine gun back 100 a second. Recoil is drawing and camera only. The one weapon movement cost allowed: the Magnifying Glass's 0.75x ground speed while beaming. Your own soap slick doesn't affect you.
- **Immersion surfaces.** Adopted, with floors: no surface cuts a jump below 272 or speed below 0.6x (sugar 0.6x, not half). A heavy prop (0.8x) shrinks the running-jump gap to 316.
- **Boss arenas.** A Mangle drum turning once per 12 s moves its floor at 470 a second: it turns in 45° steps every 6 s instead, warned 0.65 s ahead. Pulls cap at 210 a second. Vox's 0.7x and 1.3x gravity give jumps of 486 and 262, so platforms there sit at most 262 apart.
- **Tells vs movement.** After 0.25 s to react, a run covers 520 × (tell − 0.29): 265 in Acts I–II, 190 in Act III, 110 in Acts IV–V, 57 on Expert. Farther safe spots need a jump, duck or dodge, never a run. The star glint is the Close Shave cue.
- **Stamina vs accessibility.** Scramble stays 1.6 s, but Regular walls ask at most 1.2 s between rests. Story gives 2.4 s; the Assist toggle **Sure Claws** removes the drain. Bosses never use scramble: the Count's web and fabric strips are threads. Pins in cork are ledges that refill it.
- **Too many moves?** Inputs: 4 buttons, a stick, one modifier. Mantle, grip, Swap Hitch, rear gunner and Close Shave are automatic. One new verb per level at most.

## 2. What I adopt

- **Effects:** landing squash, dust, Headbutt speed lines.
- **Immersion:** surfaces as verbs, mantled edges, sponge 1.4x, never 8 s of plain running.
- **Weapons:** no new buttons, EX on Big Throw, pin footholds.
- **Market:** touch gate (70% of touch-only testers clear L1 in 3 tries) and aim lock while planted; I add: up+Special misfires under 5%.

## 3. Final movement spec

| Move | Value |
|---|---|
| Run | 520; Bobbin leading 468; Button alone 570. Speed in 0.08 s, stop in 0.06 |
| Jump | 340 at 0.42 s; tap 140; fall gravity 1.5x; running jump 395 |
| Fall cap, coyote / buffer | 1,900 (2,500 holding down); 0.10 / 0.12, touch 0.12 / 0.15 |
| Forgiveness | 36 round corners, 48 onto ledges, wall-jump from 30 away |
| Wall | slide 90 rising to 240; jump 320 up, 300 away, 0.14 s forced |
| Rope | 280 up, 360 down; jump 250 plus swing (up to 700) |
| Scramble / mantle | 240 for 1.6 s, slip 120 / grab within 70, haul 0.22 s |
| Special | 300 in 0.18 s, then 700 easing to run; dodge window 0.10 s (Story 0.16, Expert 0.08); 0.35 s cooldown; one air special per jump |
| Up+Special | Headbutt Rise 220 / Flutter 0.45 s, lift 120 |
| Close Shave | 35% time for 0.30 s, +1 pip, cooldown reset; once per 2 s |
| Pounce; carriers | 380 holding Jump, 260 without; jump-offs keep carrier speed, cap 832 |
| Heights | 340, 380, 420 Toss, 460 Flutter, 476 sponge, 560 Rise |

**Touch.** Stick radius 64: dead zone 10, Plant 10 to 22, run past 22. Buttons unchanged from v2.

Sources: r1-movement; arena numbers derived from r1-bosses.
