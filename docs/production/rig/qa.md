# PR 11 (commit 7c55d2f, Art/Grok/batch7-11): design director QA of the kitten rig and the sack/UI staging

## 0. Status and limits

- Judged by eye on: the five proof strips and `screen_run.png` in `/tmp/claude-0/s/310881475680/scratchpad/rig/staging/proof/`, the first 12 frames of `proof_844x390.gif` as stills at 2.2x, all 10 Button sprites, 18 of the 28 Bobbin sprites, two blink overlays, previews 1 to 5 in `/tmp/claude-0/s/310881475680/scratchpad/rig/staging_sack_ui/previews/`, the shipped `rider_*` frames, `bobbin_flutter*`, `button_hang`, and `Art/Reference/15-brothers-model-sheet-v2.png`.
- My sheets are in `/tmp/claude-0/s/310881475680/scratchpad/rig/qa_work/`, scripts in `/tmp/claude-0/s/310881475680/scratchpad/rig/qa_scripts/`. The ones that carry the main finding: `qa_work/mock.png` (row 1 shipped, row 2 the rig as staged, row 3 an over-lowered test, all at the same px per KL), `qa_work/grid0.png` and `grid2.png` (shipped against staged Button on a 0.1 KL grid), and `qa_work/mock3c.png` (my proposed seat).
- Measured: pair heights from the bounding boxes of my composites; Button head size read off the grid; fur medians; pair height in `screen_run.png`.
- Not seen: anything playing in real time, the MP4, the two sack/pour GIFs, the web overlays and mitten joins at full size, most `_arms` cut edges, `HeroRig.swift` beyond its header and tuning keys. Nothing was run in the Swift app.
- My composites are built from `rig.json` with my own script and one gun frame, not with the builder's renderer. The staged row gives 1.45 KL where shipped gives 1.24 KL; I did not cross-check that against the builder's proof tiles pixel for pixel.
- Repo not touched. No AI generation.

## 1. Verdict in one paragraph

The rig is right and the art is clean: separate legs, five aims, layers, per-frame saddles, good recolour, good socks, good blink lids. Button is the correct size: on the 0.1 KL grid his head is about 0.46 KL wide in both the shipped `rider_run_1` and the staged `button4_run_1`, and the same holds for idle. The one thing that stops me agreeing it is ready to wire as staged is **Bobbin's seat: he sits about 0.1 KL too high and reads as standing on Button**, a totem, most plainly on idle. The staged pair is 1.45 KL tall on run_1, 1.38 on run_2, 1.50 on idle, 1.60 on skid and 1.77 on the rise, against 1.24 (run), 1.31 (idle) and 1.10 (jump) for the shipped frames. Hurt, dash, wall lock, pounce and carry stay baked, so each hit or dash would swap between a compact pair and a tall one. Lowering the seat 0.10 KL (section 2) brings the run to 1.35 and idle to 1.40 and makes it read like `/tmp/claude-0/s/310881475680/scratchpad/pr11sheets/fixed.png`. With that change and the small fixes in section 3 it is good enough to wire behind a flag. No kitten redraw is needed to wire; one small batch would finish the look later (section 6).

## 2. The fix before wiring (rig only)

1. **Lower every saddle by 0.10 KL** on run, idle, skid and land. Bobbin's hips and folded shins go behind Button's shoulders; chest, arms and head show. Draw order stays as it is. In `mock3c.png` the forward arm then passes just over Button's head tuft, which is the limit: lower than that and the arm crosses his forehead (`mock.png` row 3 shows that failure, with the arm's cut end exposed).
2. **Rise: lower by 0.10 and move back about 0.10 to 0.15 KL**, and tilt Bobbin 10 to 15 degrees with Button. At 1.67 KL after the plain drop he is still sitting on Button's head.
3. **Targets:** forward-aim pair height on the run at most 1.35 KL, idle at most 1.40. The gun and arms may cross the tuft and ear tips; they may not cross eyes or mouth. Re-run the 1,880 and 4,304 checks and re-render the strips.
4. **Size on screen:** the proof pair measures about 160 px of 780 (20.5%), inside the 18 to 23% rule. After the drop, about 19%.
5. Do not scale Button. Do not try to match the shipped 1.24 KL: the gun needs the room over Button's head.

## 3. Kitten rig, state by state

| State | What I see | Verdict |
|---|---|---|
| Fur colour | Median (236, 215, 187) on four sampled sprites against (234, 215, 187) for shipped `rider_run_1`. Ears, nose, scarf, thimble untouched. No fringe on dark teal. | Ship |
| Fur against flutter | Shipped `bobbin_flutter` is lighter, (241, 228, 206). The rigged flutter is the run colour, so the old mismatch goes away. | Ship |
| `button_run_3` socks | Front socks match `run_2` at 1x; grain does not stand out. | Ship. The generated grain is allowed. |
| Blink lids | Read as closed lids with a lash line on both kittens. | Ship. Code-drawn lids are allowed. |
| Shin warp | Not visible once the seat is lowered. At the staged height the folded stub shows above Button's back. | Allowed; hidden by the seat drop |
| Run, forward, up-forward, up | Legs cycle under a steady upper body; head does not jitter in the 12 consecutive GIF frames. The 3-1-4-2 order reads as gather, push, flight, land in stills. | Ship after section 2 |
| Run order, runs 2 and 4 | Still close to each other; the lift and 3 degree turn help. | Ship; check in motion |
| Fire face | `rigFireS` 0.125 at 3 volleys a second means the closed-eye laughing face flashes about 3 times a second for as long as fire is held. It is the most "children's game" thing in the proof. | Fix in rig: keep the open-eyed aim body while firing fwd, upfwd and up; show recoil with the arm kick and flash only. Keep the shouting `fire_down` and `fire_downfwd` bodies. |
| Back aims | Bobbin mirrors on Button's back and fires behind. Reads clearly. | Ship after section 2 |
| Idle, no gun | Bobbin stands on Button's head with his scarf behind Button's ears: a totem. Shipped idle has him sitting behind the head. | Fix in rig (the seat drop fixes it) |
| Skid | Button leans back, Bobbin upright above his ear. Three frames, passable. | Ship after section 2 |
| Rise | Tallest and weakest ground-to-air frame: Bobbin vertical on a Button who is diagonal. | Fix in rig (section 2, item 2) |
| Fall, land | Fall reads; land is the best frame in the set. | Ship |
| Down and down-forward on the ground | Tuning allows down aims only in the air. | Do not wire. Not judged. |
| Down-forward in the air | Bobbin lifts up to stand on Button's head with feet showing (nudge y 0.24). | Fix in rig now (halve the lift); redraw later (section 6) |
| Down in the air | Gun hangs in front of Button's body; Bobbin jumps about 0.4 KL sideways when rise turns to fall. This state is real in the game. | Fix in rig now: pick one side and keep it for the whole jump, ease any move over 0.1 s. Redraw later. |
| Flutter forward, down-forward | Reads as Bobbin flying with Button hanging below. Button's raised paws do not quite touch him on the down-forward frames. | Fix in rig: close the gap so a paw overlaps Bobbin's belly |
| Flutter down | Clear gap between Button's paws and Bobbin in most frames. | Fix in rig, same |
| Flutter up, up-forward | Up swaps the wide-eared flyer for the upright standing `aim_up`: ears and body change drawing mid-air. Up-forward is the forward pose turned 24 degrees and is fine. | Up: usable as interim, redraw (section 6) |
| Flap (tilt and squash) | Not judged; needs motion. | Open |
| Gun (`mill4_a/b` at 0.8) | Size suits the pair; two-paw grip reads. | Ship |
| Muzzle flash | Rotated to the aim in the proof; has a dark purple cloud behind the star that looks like a bruise on teal. | Wiring item: rotate it in game code. Art fix in the pack: remove the dark halo. |
| Drawn muzzle against sim spawn | Proof shots start at the barrel; the sim spawns at (0.32, 0.675) KL. | Wiring item, not art. Easing the drawn shot from the barrel is the right call. |
| Proof background | Two repeated tiles, not a capture. | Do not use for store or review shots |

Wiring notes I agree with: dropping `private` on the four aim readers in `Combat.swift` is fine. Carry over the idle fidget and the last-run-frame hold before the flag goes on by default, or idle will look deader than today.

## 4. Sack (batch 9) and mittens

- Mittens on the 7 older frames: joins look drawn at sheet size; the dart glove is gone. Ship, pending one look at full size.
- Windup with open raised mittens and slam with padded mittens: both still read as a telegraph, because the raised arms and the lunge carry it, not the fists. No redraw.
- `ripped_hurt` (tear through the patch, no flour): fine as a one-beat flinch. Redraw only when another sack batch is ordered anyway.
- `sneeze_2` mirrored, patch further left and lower than `sneeze_1`: visible as a patch hop if the two alternate. Use `sneeze_2` once, not in a loop. Ship.
- `burp_2` droopy instead of crossed eyes: reads as "ugh". Ship.
- Drained grade plus web: the grey-beige sack on teal reads as the Hush; web stays off eyes and mouths at sheet size. Ship, with the rule "shader or baked, never both". Web strand ends not checked at full size.

## 5. Purr meter (batch 11) and pour (batch 10)

- Purr: all 8 frames read at 64 pt on both backgrounds; the fill order is clear. Ship. Face or tail is still Herman's choice.
- Pour: the delivered stream is unusable (cork). The rebuilt `pour_wide_1..6` reads as thick amber liquid on teal and on the drawer, closer to caramel than tea, and the splash is soft from the 1.4x enlargement. Usable as interim only. `pour_soft_*` is out: it breaks the inked rule. Redraw ordered in section 6.

## 6. Redraws

Grok is out of limits for now, so nothing here blocks wiring. Order when it is back. Paste the "Paste this first" style block from `/tmp/claude-0/s/310881475680/scratchpad/grokqa/qa.md` (section 7) before either batch.

### Batch 12: four Bobbin poses the rig cannot make (needed)

Why: there is no flutter-up drawing (the rig swaps in the standing `aim_up`), and the two airborne down aims use upright standing poses, so Bobbin has to be lifted or slid sideways to point past Button. Attach: the model sheet v2, `Art/Grok/batch8/bobbin_aim_fwd.png`, `Art/Grok/batch8/bobbin_flutter_aim_fwd.png`, shipped `rider_run_1.webp`.

```
Batch 12, folder Art/Grok/batch12/. Four drawings of BOBBIN ALONE, the tiny kitten, the same
size, same head, same fur colour and same ink as in the attached bobbin_aim_fwd.png. Canvas
512x512 each, same scale in all four. Both eyes open, keen and determined, NOT laughing and NOT
eyes closed. Both paws held together in two fists as if gripping a short handle; do not draw any
object in the paws. Arms fully visible, never hidden behind the head or the bandana.
1. bobbin_flutter_aim_up.png: exactly the flying pose of the attached
   bobbin_flutter_aim_fwd.png (body horizontal, big ears spread wide, legs trailing behind),
   but both fists pointing straight up above his head.
2. bobbin_flutter_aim_upfwd.png: the same flying pose, fists pointing forward and up at 55
   degrees.
For drawings 3 and 4 he is a RIDER sitting astride his brother's shoulders, but do NOT draw the
brother. This overrides "nothing cropped": draw him from the hips up only, hips and tucked knees
at the bottom edge of the figure, lower legs not drawn.
3. bobbin_ride_aim_downfwd.png: seated, he leans forward and out to the viewer's right over his
   own shoulder, fists pointing forward and down at 45 degrees, eyes looking down along the
   arms, mouth open in a shout.
4. bobbin_ride_aim_down.png: seated, he leans far out to the side and points both fists
   straight down past his own hip, head tipped to look down, mouth open in a shout.
```

Only if the re-rendered strips still look perched after the seat drop, add five more in the same wording as drawing 3 (seated from the hips up, leaning forward about 20 degrees like a jockey): `bobbin_ride_aim_fwd`, `bobbin_ride_aim_upfwd` (55 degrees), `bobbin_ride_aim_up`, `bobbin_ride_seat_1` (paws resting forward as if on his brother's head), `bobbin_ride_seat_2` (same, head raised). Do not order these before looking.

### Batch 13: the tea pour (redo of batch 10, plus the three frames the code already asks for)

`TeapotPainter.swift` names `pour_on`, `pour_drip` and `pour_off`; none has been drawn. Attach: `Art/Grok/batch10/pour_splash.png` as a shape reference and `ButtonBobbin/Resources/Level1/baked/pot_teapot.png` for ink weight and spout size.

```
Batch 13, folder Art/Grok/batch13/. Hot tea pouring from a teapot spout, cartoon cel style,
thick warm-black outline on everything, flat colour, NO grain, NO speckle, NO wood or cork
texture, NO gradient. Tea colour clear amber (#c9812e) with one darker edge band (#9a5a1c) and
a few short pale-aqua highlight streaks (#bfe3dc). No white anywhere.
1. pour_wide_1.png, 2. pour_wide_2.png, 3. pour_wide_3.png: canvas 256x800 each. The body of a
   vertical stream about 180 px wide running the full height of the canvas, with smooth wavy
   outlined edges and the same width at the top and bottom edge so that copies stack into a
   longer stream. The three frames are the same stream with the waves and the highlight
   streaks moved downward by one third each, so that 1-2-3 loops.
4. pour_on.png: canvas 256x256. The top end of that stream only: it starts about 90 px wide
   where it leaves a spout at the top centre and widens to 180 px at the bottom edge, to sit on
   top of the stream body.
5. pour_splash.png: canvas 640x320. A crown splash about 540 px wide seen from the side, with a
   flat puddle under it, a clear hollow in the middle for the stream to land in, three or four
   droplets, and two thin pale-aqua steam curls.
6. pour_drip.png: canvas 128x256. A single fat teardrop of tea with a short tail, falling.
7. pour_off.png: canvas 128x128. One small bead of tea hanging from a spout lip, nothing else.
```

## 7. Order of work

1. Rig: seat drop 0.10 KL, rise retune, fire face, one-side down aim, flutter paw contact (sections 2 and 3). Re-run the eye and mouth checks and re-render the strips.
2. Watch the re-rendered MP4 once in real time before wiring: run order, flap, rise to fall.
3. Wire behind a flag; rotate the flash; ease shots from the barrel; carry over fidget and run hold.
4. Stage the sack, web and purr sets as they are. Pour goes in as interim `pour_wide_*`.
5. Order batches 12 and 13 when Grok is available again. Batch 12 drops into the same rig with new anchors.
