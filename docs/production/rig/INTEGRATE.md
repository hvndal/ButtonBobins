# PR 11 art (7c55d2f, Art/Grok/batch7-11): integration note for Swift

Base folder for every path below: `/tmp/claude-0/s/310881475680/scratchpad/rig/`.
Nothing here is committed. The Swift sketch type-checks against stubs in `work/tc/` with Swift 6.0.3; it has never run with SpriteKit or in the app.

## 1. Kitten rig

### Copy
| From | To |
|---|---|
| `staging/{button,bobbin,gun,blink,fx}/`, `staging/art.json`, `staging/rig.json` | `ButtonBobbin/Resources/Shared/packs/kittens4/` |
| `staging/HeroRig.swift` | `ButtonBobbin/Game/Scene/HeroRig.swift` |

Leave `staging/proof/` out of the app. Do not hand-edit `rig.json` or `art.json`: change `scripts/cfg.py` or `scripts/table.py`, then run `python3 -I scripts/build.py`. Field meanings are in `rig.json` under `_schema`.

### Edit
1. `Core/Combat.swift`: drop `private` on `Aim`, `aimDir`, `aimNow`, `autoAimed`. They only read state; routes do not change.
2. `GameScene.swift`: `var hero = HeroRigState()`.
3. `Assets.swift`: `func json(_ name: String) -> JSONValue?`, searching `folders` from last to first.
4. `HeroLayer.swift`, `drawPlayer()`: `let rigged = flag && drawRig(x: x, y: y, squash: squash)`. When false, run the old branches. When true, skip the old pair and partner figures, the `yScale` squash on "pair" and the held-gun block. Keep bells, lead halo and the tossed mill.
5. `EffectsLayer.swift`, `drawShots()`: wrap the old muzzle block in `if !drawRigFlash() { ... }`.
6. `EffectsLayer.swift`, pellets: add `shotOffset(age:)` to the drawn position, and **do not draw a pellet for the first 6 sim frames (0.05 s)**. The pellets are dark and sat behind the star; most of the "purple cloud" the QA saw was them. Draw only, the sim keeps its shots. `age` is the shot's starting `life` minus its current `life`, so the starting value has to be kept.
7. `tuning.json`, `render.anim`: `rigAimHoldS` 0.35, `rigFireS` 0.125, `rigBlinkEveryS` 3.4, `rigBlinkS` 0.12. A missing key stops the app (`JSONValue.d`), so add them in the same commit.
8. `fx.muzzle.frames` is 5 (0.04 s). The proof shows the flash for about 10 frames. Recommended: 10.

Ship it behind a flag, off by default.

### Draw order (z)
Bobbin body 19.5, his blink 19.6, gun 19.7, his arms 19.8, **Button 20**, Button's blink 20.1, flash 24.
Exception: straight down while seated has the gun at 22 and the arms at 22.1, in front of Button (`rig.layer`).

### What changed from the QA'd version
| QA point | Done | Note |
|---|---|---|
| Seat 0.10 KL lower | Run, idle, skid 0.10. Land 0.07 | Land is already flat; more hid the gun |
| Arm's cut end on Button's head | Gun and arms moved **behind** Button | Goes past the QA, which kept the order. It is what makes him read as sitting behind the head, and nothing can cover Button's eyes any more |
| No-gun seat | 0.06 to 0.14 KL further back | This is what removes the totem on idle |
| Rise | 10 degree lean for every pose except straight down. Aimed up or sitting: lower and further back | Aiming forward, only 0.05 lower and 0.06 back: lower than that, Button's raised paws cover the gun |
| Fire face | Open eyes on fwd, upfwd, up. Shouting face only on the two down aims | `fire_fwd`, `fire_upfwd`, `fire_up` removed from staging |
| Down in the air | Always on Button's back side | Rise to fall is now a 0.19 KL glide over 0.1 s, was a 0.43 KL hop |
| Down-forward in the air | Lift 0.35 to 0.15 (rise), 0.12 to 0.02 (fall) | The firing pose leans 0.07 KL into the shot so the gun clears Button's paws |
| Flutter gap | Bobbin 0.10 to 0.15 KL lower, drawn behind Button's paws | Button now visibly holds him. The partner offset `dx` is times `facing`; the shipped code does not do that, so facing left was off by 0.16 KL |
| Muzzle flash | `muzzle4_1`, `muzzle4_2`: dark spikes and the grey disc in the ring are gone | Points right. The shipped one points left, so it was backwards in game |
| Ground down aims | Removed from rig, checks and proof | The sketch clamps the aim at -22 degrees on the ground |
| Idle fidget, last-run-frame hold | In the sketch | The fidget shows only with empty paws and uses the baked frames |

### Sizes
Height of the thimble above the feet point, without the gun, drawn from `rig.json` (view is 5.832 KL high):

| State | Aiming forward | Sitting | Shipped frame | Share of screen |
|---|---|---|---|---|
| run_1 / 2 / 3 / 4 | 1.36 / 1.28 / 1.28 / 1.34 KL | 1.34 / 1.26 / 1.25 / 1.32 | 1.24 (run_1) | 21.4 to 23.3% |
| idle 1 / 2 | 1.38 / 1.39 | 1.36 / 1.37 | 1.31 | 23.3 to 23.8% |
| skid | 1.49 | 1.45 | 1.21 | 25% |
| rise | 1.71 | 1.59 | 1.57 (`rider_jump_2`, the frame the game really uses) | 27 to 29% |
| fall | 1.41 | 1.39 | 1.31 (`rider_jump_3`) | 24% |
| land | 1.14 | 1.14 | 1.10 (`rider_jump_1`) | 20% |

The run meets the QA's 1.35 target within 0.01 and idle meets 1.40. Idle is just over the 23% size rule; the shipped idle is 22.5%. Rise aimed forward is 0.04 taller than the QA expected, for the gun's sake. The QA compared rise with `rider_jump_1`, which the game uses for landing; the fair comparison is `rider_jump_2`.
Do not scale Button.

### Checks (`scripts/check.py`, output in `work/check.log`)
- 2,544 seated combinations (every frame, aim and auto-aim angle in 7.5 degree steps, both sides, hold and shot, lag extremes): 0 over Button's eyes or mouth, 0 with less than half of the gun in sight (lowest 53%), 0 with the cut arm end showing on Button.
- 40 flutter combinations: Button's head or paws touch Bobbin in all of them.
These replace the older 1,880 and 4,304 counts, which were for the old layer order. The eyes check is only a real test for straight down; for every other aim the gun is behind Button.

### Look at these in the running app
- Watch `staging/proof/proof_1688x780.mp4` once in real time. I judged stills only: run order, flutter flap and rise to fall still need eyes on motion.
- Hits, dashes, wall locks, pounces and carry still cut to the baked pair.
- Facing left, back aims, and Reduce Shake.
- Forward aim: Button's head hides part of Bobbin's arms and paws, and at least half of the gun stays in sight. That is intended.

## 2. Old Sack, web, purr meter
Copy `staging_sack_ui/{sack,sack_drained,web,hud}`. Sizes, anchors and boxes are in `staging_sack_ui/manifest.json`; the rules are in its `rules` block.
- Drained picture plus web, **or** the drain shader on the clean picture. Never both.
- `sack_sneeze_2` once per sneeze, not in a loop. `sack_ripped_hurt` for one beat.
- Mitten joins checked on all 7 older frames at half size: clean.
- Web: loose floating strands removed from all 11 overlays. Run `sackui_scripts/webclean.py` again after any `build.py`.
- Purr meter: 8 frames ready. Face or tail is still Herman's choice, so do not delete the tail.

## 3. Tea pour (interim)
The QA said `pour_on`, `pour_drip` and `pour_off` were never drawn. They exist in `Level1/baked` as flat pale-aqua placeholders. Staging now has drop-in replacements in the same box (x -0.9 to 0.9, y -0.2 to 3.9): `staging_sack_ui/fx/pour_on_1..6.png`, `pour_drip.png`, `pour_off.png`.
- `TeapotPainter.swift` line 18 draws one `pour_on`. Cycle `pour_on_1..6` at about 12 a second, or ship only `pour_on_1` as `pour_on`. Use frame 1 only under Reduce Shake.
- The stream is 0.57 to 0.65 KL wide against a 0.7 KL hazard. The placeholder was about half that, so this shows the danger more honestly.
- Tea is amber here, not aqua. Herman should see it once. `pour_soft_*` is deleted.

## 4. Redraws still wanted (none blocks wiring)
Grok is out of limits. When it is back, paste the style block "Paste this first" from section 7 of `/tmp/claude-0/s/310881475680/scratchpad/grokqa/qa.md`, then a batch.

The five conditional seated poses in the QA are **not needed**: the re-rendered strips no longer look perched.

### Batch 12: Bobbin
Attach the model sheet v2, `Art/Grok/batch8/bobbin_aim_fwd.png`, `Art/Grok/batch8/bobbin_flutter_aim_fwd.png`, `rider_run_1.webp`.
Drawings 1 and 2 matter. 3 and 4 are optional now.

```
Batch 12, folder Art/Grok/batch12/. Drawings of BOBBIN ALONE, the tiny kitten, the same size,
same head, same fur colour and same ink as in the attached bobbin_aim_fwd.png. Canvas 512x512
each, same scale in all. Both eyes OPEN, keen and determined, NOT laughing and NOT eyes closed.
Both paws held together in two fists as if gripping a short handle; do not draw any object in the
paws. Arms fully visible, never hidden behind the head or the bandana.
1. bobbin_flutter_aim_up.png: exactly the flying pose of the attached
   bobbin_flutter_aim_fwd.png (body horizontal, big ears spread wide, legs trailing behind),
   but both fists pointing straight up above his head.
For drawings 2 and 3 he is a RIDER sitting astride his brother's shoulders, but do NOT draw the
brother. This overrides "nothing cropped": draw him from the hips up only, hips and tucked knees
at the bottom edge of the figure, lower legs not drawn.
2. bobbin_ride_aim_down.png: seated, he leans far out to the side and points both fists straight
   down past his own hip, head tipped to look down, mouth open in a shout.
3. bobbin_ride_aim_downfwd.png: seated, he leans forward and out to the viewer's right over his
   own shoulder, fists pointing forward and down at 45 degrees, eyes looking down along the arms,
   mouth open in a shout.
4. bobbin_flutter_aim_upfwd.png: the flying pose of drawing 1, fists pointing forward and up at
   55 degrees.
```

### Batch 13: tea pour
Attach `Art/Grok/batch10/pour_splash.png` (shape) and `ButtonBobbin/Resources/Level1/baked/pot_teapot.png` (ink weight and spout). The pieces get assembled into the 1.8 x 4.1 KL box by `sackui_scripts/pour4.py`.

```
Batch 13, folder Art/Grok/batch13/. Hot tea pouring from a teapot spout, cartoon cel style,
thick warm-black outline on everything, flat colour, NO grain, NO speckle, NO wood or cork
texture, NO gradient. Tea colour clear amber (#c9812e) with one darker edge band (#9a5a1c) and
a few short pale-aqua highlight streaks (#bfe3dc). No white anywhere.
1. pour_wide_1.png, 2. pour_wide_2.png, 3. pour_wide_3.png: canvas 256x800 each. The body of a
   vertical stream about 200 px wide running the full height of the canvas, with smooth wavy
   outlined edges and the same width at the top and bottom edge so that copies stack into a
   longer stream. The three frames are the same stream with the waves and the highlight
   streaks moved downward by one third each, so that 1-2-3 loops.
4. pour_top.png: canvas 256x256. The top end of that stream only: it starts about 150 px wide
   where it leaves a spout at the top centre and widens to 200 px at the bottom edge, to sit on
   top of the stream body.
5. pour_splash.png: canvas 640x320. A crown splash about 540 px wide seen from the side, with a
   flat puddle under it, a clear hollow in the middle for the stream to land in, three or four
   droplets, and two thin pale-aqua steam curls.
6. pour_drop.png: canvas 128x256. A single fat teardrop of tea with a short tail, falling.
```

## 5. Proofs
In `staging/proof/`: `strip_run.png`, `strip_air.png`, `strip_flutter.png`, `strip_idle_skid_jump.png`, `screen_run.png`, `proof_1688x780.mp4`, `proof_844x390.gif`. The background is two repeated tiles, not a capture: never use these for the store.
In `staging_sack_ui/previews/`: `2b_sack_drained_web.png` (new), `8_pour_dropin.png` (new), 1 to 7 from before.
