# R1 · Movement and game feel (Button carrying Bobbin)

Points in the 1920 × 1080 frame. Physics at fixed 120 Hz; drawings at 24 fps.

## What the benchmarks teach

- **Celeste** (public code): top speed in 0.09 s, coyote 0.10 s, half gravity at a held jump's peak, fall cap 1.5x jump speed, fast-fall. Dash: 2.7x run speed for 0.15 s, 0.05 s freeze. Wall-jump forces you away 0.16 s. Corners forgiven by pixels.
- **Cuphead:** fixed dash, no invincibility. Parry: jump again on pink. Our coral Pounce is that parry.
- **Hollow Knight:** dash invincibility is earned (Shade Cloak, 1.5 s cooldown). Hits bounce you back.
- **Kirby and the Forgotten Land:** a dodge in an attack's last 5 frames slows time, 50 frames safe.
- **Mario Wonder:** cheap extra air moves (float, wall climb-kick, spin lift).
- **Ori:** Bash slows time to aim; Moon Studios credits feel to animation, sound and particles.
- **Touch:** Dead Cells mobile dropped gestures for buttons: floating stick, movable and resizable buttons, optional swipe-dodge. Apple's Touch Controller framework reports on-screen controls as a GCController (made for Metal; test with SpriteKit).

## Spec v2, number by number

| Value | v2 | Final | Why |
|---|---|---|---|
| Top speed | 520/s | **520** (Bobbin leading 468; Button alone during Breakaway 570) | Crosses the screen in 3.7 s; Bobbin's weight is felt. |
| Speed up / stop / turn / air turn | 0.08 / 0.06 / instant / 0.10 s | **keep** | Matches Celeste. |
| Full jump | 340, top at 0.40 s | **340, top at 0.42 s**. Launch 1,836, rise gravity 5,085, half gravity while Jump is held and vertical speed is under 300 | Peak drawing reads. |
| Fall gravity | not set | **1.5x (7,630)** | Weight. Airtime 0.76 s, so a full jump at run covers **395**. |
| Short tap | 140 | **140** (release cuts rise speed to 45%) | |
| Fall cap | 1,400 | **1,900; 2,500 holding down** | At 1,400 jumps fall slower than they rise: floaty. |
| Coyote / buffer | 0.10 / 0.12 | **keep on controller; 0.12 / 0.15 on touch**; wall coyote 0.08 | No feel of the press on glass. |
| Forgiveness | none | **slide 36 around a head-bumped corner; pop up to 48 onto a ledge clipped by a dash; wall-jump from up to 30 away** | Celeste, scaled. |
| Wall-slide | 180 | **90, rising to 240 over 0.6 s** | A beat of cling to aim. |
| Wall-jump | 300 up, 260 away | **320 up, 300 away, 0.14 s forced away**, then full control | Clears the body; can return to the same wall. Chimneys 420 to 560 wide. |
| Rope climb | 280 / 360 | **keep** | One 8-drawing paw cycle moves 93; paws don't slide. |
| Rope jump | 250 up | **250, plus the rope's swing** (up to 700 sideways) | |
| Headbutt | 300 in 0.20 s, 0.6 s cooldown | **becomes the Dash** | |
| Flutter | 0.45 s, lift 120 | **keep, on up + Special** | |
| Pounce | 260 | **380 holding Jump, 260 without**; 0.05 s hitstop | Chained pounces are the fast way up. |
| Platform speed | not set | **jump-offs keep carrier speed, cap 1.6x run** | Spools, duck, belts. |
| Weapons | | **never change speed or jumps** | Gap budget stays true. |

## Dash and combat moves

**Dash (Special / B).** Same for both leaders, so swapping is never a dodge choice.

- 300 in 0.18 s, then 700 easing to run speed over 0.15 s, with a 0.04 s freeze at the start.
- Ground cooldown 0.35 s. One air special per airtime; landing, wall grip, rope grab or pounce gives it back.
- **Dodge window:** the first 0.10 s ignore hits; spamming leaves you open 80% of the time. Beams and floods must be jumped or slid. Story 0.16 s, Expert 0.08 s.
- **Close Shave:** an attack through you inside the window slows time to 35% for 0.30 s, adds a purr pip, resets the cooldown, and flicks deal 6 instead of 4 for 1.5 s. Once per 2 s, attacks only.
- **Who leads:**
  - Button: **Headbutt Dash**: 30 damage, breaks crusts and webs, recoils 120 on a hit.
  - Bobbin: **Tail-Spin**: 60% height, slips through gaps, no damage.

**Up + Special.** Button: **Headbutt Rise**, 220 up, breaks ceiling crusts. Bobbin: **Flutter**. Both use the air special.

**Slide (down + Special, ground).** 360 in 0.30 s at 125 tall, under clouds and cord whips. Jump out to keep 700: a long jump of about 530.

**Swap Hitch.** Once per airtime, a swap holds you in the air 0.10 s.

**Rear gunner.** Hanging, clinging or scrambling, Bobbin turns round and fires in 8 directions.

## How climbing feels different

Heavy arms instead of fast feet; real cat moves:

1. **Claw Scramble** on grip surfaces (cloth, cork, coral-stitched wood). Hold toward the wall and up: climb at 240 for up to 1.6 s. Holding still drains it at a quarter rate; empty, you slip at 120. Refills on any ledge, rope or floor. Fur puffs at 25% left; claws scritch and leave shredded marks in the cloth.
2. **Mantle.** A paw within 70 of a ledge top grabs it. Haul up in 0.22 s with a back-leg kick, or jump 300 from the hang. Edges make objects feel giant.
3. **Rope swing.** Push to pump (1.6 s period); jumping off keeps the swing's speed.
4. **Pose.** Button faces the wall; Bobbin faces the camera, scarf hanging.

Steady climbing now averages about 130/s (v2 assumed 110); the Hush stays at 70.

**Heights a level can ask for:** jump 340, pounce 380, Brother Toss 420, jump + Flutter 460, jump + Headbutt Rise 560.

## Touch and feel

- **Touch:** Jump 110 pt, Dash 90, Throw 90, Swap 70. Floating stick, radius 64: dead zone 10, Plant 10 to 22, run past 22. Swipe-to-dash optional, off.
- **Haptics:** light tap on landing, sharp on dash, heavy double on Close Shave, soft tick per scramble second.
- **Juice:** landing squash (2 drawings) and dust; dash speed lines, 1 to 2 smears, camera nudge 8; no freeze over 0.05 s.

## Sources

- Celeste Player.cs (github.com/NoelFB/Celeste)
- Maddy Thorson, "Celeste & Forgiveness"
- Cuphead wiki: Parry Slap, Smoke Bomb
- Hollow Knight wiki: Shade Cloak
- WiKirby: Dodge
- MarioWiki: Wonder badges
- TouchArcade: Dead Cells mobile controls
- Apple Developer: Touch Controller
- Game Developer: Ori and the Will of the Wisps Q&A
