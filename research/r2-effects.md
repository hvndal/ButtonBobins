# R2 · Effects and visual feel (Effects Director)

Units as in R1: points in the 1920 x 1080 frame; ff = one film frame = 42 ms.

## 1. Clashes and resolutions

**Weapons against phone readability.** Flame cones, Pepper Cloud, Salvo bursts and a full-screen laser can bury enemy shots on a phone.
- **Enemy shots always win:** hazard-red fill, black outline, 4 px cream keyline, top layer. Player effects get a 12 px hole cut around any enemy shot.
- **Area budget:** Match cone 4% of the screen (7% in wind), Pepper Cloud 4%, 3 full soap bursts at once (more draw at half size). All effects together under 15%.
- **Rapid fire stays light:** Grinder, Match, Glass and Fireflies get no freeze and no shake, like the flick.
- **No stacking:** one freeze per 150 ms, 150 ms per second at most (phase breaks excepted). A Salvo hitting five enemies freezes once.
- **Sound:** 2 weapon voices at most, ducked 6 dB under every boss tell.

**Dash.** Movement's 0.04 s start freeze becomes 1 ff, then a smear, 6 speed lines and a dust puff. During the 0.10 s dodge window the pair wears a 2 px cream rim, so safe frames are visible and honest. A Headbutt Dash hit gets 50 ms of freeze.

**Close Shave.** 0.30 s at 35% speed: the dodged attack flashes a 1 ff cream outline, drawings hold double like a slowing projector, sound drops 5 semitones and snaps back, and movement's heavy double haptic fires. Priority: final blow, then phase break, then Close Shave, then hit-stop, so slow-downs never multiply.

**Weapon looks (cosmetics)** change art and sound, never information:
- same frame counts, timing and layer; silhouette within ±10%;
- no hazard red, coral, Hush grey, or cream fills over 40 px (cream is the hit flash);
- loudness within ±1 LU of the default, under the same ducking;
- before sale, 5 testers name every enemy shot in frozen frames from the 3 busiest boss phases within 0.5 s.
Ink Blot becomes blue-black with a cream rim.

**Trails and film stocks.** Trails become drawn cut-paper sprites behind the pair, off with Reduce Flashing. Film stocks tint set layers only; shots, bells, coral spots and the Hush keep their colours.

**Movement's new fall cap (1,900).** Nearly every jump now lands fast, so landing and speed-line thresholds move up.

## 2. What I adopt

- **Weapons:** the pickup moment (star ring, brass sting, lettered name), visible ammo, recoil drawings, lasting marks.
- **Bosses:** weak hits get the full-body flash and a unique hurt drawing; resisted hits a dull "tink" and the shot bouncing off, turning hazard red only when it becomes a hazard (the Pendulum's lens).
- **Psychology:** the first-reach phase punch-in, no "+10" numbers.
- **Immersion:** objects answer 0.1 s late and settle in 2 to 3 wobbles.

## 3. Final spec: numbers that changed

| Item | R1 | R2 |
| --- | --- | --- |
| Falling speed lines | over 1,200/s | over 1,600/s |
| Landing | 2 ff squash over 900/s | 1 ff squash always; 2 ff squash, 80 px puffs and 0.5/0.3 haptic after drops over 500 pt |
| Light landing haptic | none | 0.15/0.5 after drops over 200 pt |
| Soap freeze | 50 ms per enemy | 50 ms per burst |
| Freeze stacking | not set | 1 per 150 ms, 150 ms per second |
| Weapon shake | not set | soap 0.12, EX 0.3; non-EX total capped at 0.25 |
| Weapon pickup | not set | 100 ms freeze |
| Dash | not set | 1 ff hold, 6 lines, 2 px cream rim while safe |
| Close Shave | not set | 0.30 s at 35%, double holds, -5 semitones |
| Marks on screen | 40 splats | 30 of all kinds |
| Enemy shots | top layer | plus 4 px cream keyline and 12 px cut-out |
| Trails | none | drawn sprites, 6 alive, 400 ms life |
