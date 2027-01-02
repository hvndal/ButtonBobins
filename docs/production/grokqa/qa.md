# PR 10 (Art/Grok, commit 3e6c062): design director QA

## 0. Status and limits

- Judged by eye on the 83 source drawings (extracted with `git archive` to `/tmp/claude-0/s/310881475680/scratchpad/grokqa/dq/src/`) and on prep's previews in `/tmp/claude-0/s/310881475680/scratchpad/grokqa/staging/` and `/tmp/claude-0/s/310881475680/scratchpad/grokqa/staging2/`. My contact sheets are in `/tmp/claude-0/s/310881475680/scratchpad/grokqa/dq/out/`.
- Nothing was seen in the Swift app or in motion. Every "accept" still needs a simulator capture.
- Not opened: `staging2/preview_guns_light.png`, `preview_fx_pickup_prop_dark.png` (same art as the dark and light twins I did open) and my own light-background shot sheet. Gun grip and muzzle points are prep's estimates, not re-checked. The "yellow goes olive on light backgrounds" note is prep's, not seen by me.
- One grade was tested (the sack, `dq/out/sack_grade.png`). Every other "fix in code" recolour or grade is a proposal, untested.
- Lookalike notes are from memory of the named styles, with no external image search. They are a list of traits for Herman to review, not a clearance.
- Nothing in the repo was touched. No AI generation.

Headline: 43 accept, 24 fix in code, 16 redraw. The part that matters most for the "running legs while aiming" problem, the five aim riders, is a redraw. The Old Sack is the strongest thing in the PR.

Several failures come from our own order (`/tmp/claude-0/s/310881475680/scratchpad/grok/grokbot-art-prompts.md`), not from Grok: it asked for "strict side view" (hence the profile heads), "cream gloves" on the sack, a "red ribbon" on the level 3 mill, weapon levels that design-v3 does not have, "a small purring cat face" with no character named, and "no grey". The new order in section 7 changes that wording.

## 1. The kittens against the model sheet and the shipped frames

Compared: `Art/Reference/15-brothers-model-sheet-v2.png`, shipped `rider_run_1..4`, `kit/rider_idle_1`, `rider_jump_2/3`, `rider_throw_2/3`, `rider_skid`, `rider_hurt_1`, `bobbin_flutter` (sheets `dq/out/riders_raw.png`, `ink_zoom.png`, `kit_vs.png`).

| Trait | Model sheet and shipped frames | Grok aim riders |
|---|---|---|
| View | Heads in 3/4, both eyes visible, in every shipped frame | Pure profile, one eye |
| Button's face | Big pie-cut eyes, open grin, cream muzzle patch, head tuft | Small single eye, closed mouth, neutral; frowning in `downfwd`. Long muzzle plus black socks reads as a fox cub in profile |
| Bobbin's head | Very large head and ears, blue eyes, head plus thimble about half his height | Head about a quarter smaller, smaller ears, body longer |
| Bobbin's colour | Near-white | Cream, the same value as Button's muzzle |
| Scarf | Coral-orange, diamond pattern, knotted bandana | Plain salmon-pink bow |
| Ink | Uneven warm black with grain inside the fills | Clean even line, smooth fills, no grain |
| Legs | 4-frame run, idle, jump, land | One frozen mid-gallop for all five aims |

Ruling: all five aim riders are REDRAW and are not to be wired, not even as interim.
- The Pepper Mill fires 3 volleys a second, so the firing pose would be on screen almost all the time while the gun is held. The pair would turn into a different drawing (profile, neutral, frozen legs) and slide along the counter. The current interim (run cycle with the mill behind the pair) is better than that.
- A colour shift cannot hide a change of view. Prep's colour LUT also turns Button's black socks navy-purple (visible in `staging/composite/*`): do not use it.
- `rider_aim_down` and `rider_aim_downfwd` are drawn galloping on the ground, but tuning `aim.downOnlyAirborne` is true: the two down aims exist only in the air. They are the wrong state as well as off-model.
- `rider_aim_upfwd` points at roughly 35 to 40 degrees by eye. Tuning `aim.anglesDeg.fwdUp` is 55.
- Keep the five files as pose reference only. The two-paw grip on the mill and the arm lines for fwd, upfwd and up are good and should be copied in the redraw.

## 2. Per-file verdicts (83 drawings)

Verdict is one of accept, fix in code, redraw. "Hold" in the notes means no consumer in the Levels 1 and 3 slice (design-v3 line 516: nothing outside the slice is drawn or wired until the slice passes).

### Batch 1
| File | Verdict | Notes |
|---|---|---|
| mill_a.png | accept | The held Pepper Mill. Supersedes review 2's glass shaker `baked/mill.png` (design-v3: "a wooden pepper mill ... cranked like a hurdy-gurdy"); the webbed shaker set piece stays, it is the one who tosses the mill. Rendered wood grain is glossier than the cel cast; at 0.59 KL it is fine. |
| mill_b.png | fix in code | Only its crank is usable (prep's splice onto the `mill_a` barrel, `gun/mill_crank_b`). Its own barrel is a different length. |
| mill_full.png | fix in code | Three different barrels across full, half, empty. Do not use as drawn. Prep's single synthesized window is acceptable but the window is about 0.1 KL and will not read on a phone: leave it off unless Herman wants it. |
| mill_half.png | fix in code | Same. |
| mill_empty.png | fix in code | Same. |
| mill_pickup.png | accept | Sleeping face is plain closed-eye arcs. 0.9 KL. No plug in Level 1 (the shaker tosses the mill to you): hold. |
| mill_tossed.png | accept | Speed lines are baked: do not rotate the sprite in the toss arc. |
| rider_aim_fwd.png | redraw | Section 1. Pose reference only. |
| rider_aim_upfwd.png | redraw | Section 1. Angle is short of 55 degrees. |
| rider_aim_up.png | redraw | Section 1. |
| rider_aim_downfwd.png | redraw | Section 1. Ground pose for an air-only aim; mill covers Button's face; Button frowns. |
| rider_aim_down.png | redraw | Section 1. Ground pose for an air-only aim; Bobbin is not gripping, the mill stands in front of him. |

### Batch 2
| File | Verdict | Notes |
|---|---|---|
| button_shot_lv2.png | accept | Good drawing, but hold: review 2's teal flick button (`artfix/staging/group1/fx/shot_flick_1..4`) stays, because brass on the cream sack and the cream counter is low contrast and teal is not. Design-v3 has no weapon levels. |
| button_shot_lv3.png | fix in code | Only use is as an alternative EX flick (review 2 already has a gold `shot_flickex`), rotated to the velocity. Hold. |
| pepper_shot_lv2.png | accept | A black peppercorn, as the design says ("five black peppercorns"). 0.17 KL. Supersedes review 2's brown `shot_pepper`. |
| pepper_shot_lv3.png | redraw | An orange fireball: not pepper, reads as fire, and is Button's colour. No design home, so it is not in the order below. Drop it. |
| flash_lv2.png | fix in code | Red-orange with a black outline breaks "only things that hurt use hazard red with a thick black outline". Shift the hue toward amber and cream (#fff4dc core), 0.65 KL, two to three frames, off under Reduce flashing. Pepper hits still use the brown puff. |
| flash_lv3.png | fix in code | Same recolour. 0.85 KL has no spec. Hold. |
| mill_lv2.png | accept | Hold: no tier in design-v3. |
| mill_lv3.png | redraw | Coral bow breaks the coral rule, and the crank moves to the top so the gun pops on a swap. No design home: not ordered. |

### Batch 3 (Old Sack)
| File | Verdict | Notes |
|---|---|---|
| sack_idle_1.png | fix in code | Grade for the cursed state, section 3.1. Maps to `sack_fight`. |
| sack_idle_2.png | fix in code | Same. Brow and patch size differ a little from idle_1: check the two-frame flip for a pop. |
| sack_windup.png | fix in code | Same grade. Fists are not in the design (attacks are flour clouds and burped bunnies). Use it as the tell before a cloud drop. |
| sack_slam.png | fix in code | Same grade. No attack uses it. Hold. |
| sack_hurt.png | fix in code | Same grade. Maps to `e.hurtF` and stands in for `dazed`. |
| sack_slump.png | accept | Also the right source for the far sack (section 3.1). |
| sack_freed.png | accept | Pie-cut eyes and white gloves: Herman likeness review, section 4. |

### Batch 4 (Purr meter)
| File | Verdict | Notes |
|---|---|---|
| purr_0.png to purr_5.png (6 files) | accept | Meets the order and design-v3 line 221 ("a small purring cat face beside the bells"). It is a generic tan cat, not Button (tan not ginger, no pie-cut eyes, no cream muzzle, no bandana), and the pip drawing and expression drift between frames (purr_5 is smug after purr_4's grin), so expect a pop on each pip. Herman decision: I recommend Button's face; an optional item is in the order. |
| purr_full_a.png | accept | Same. |
| purr_full_b.png | fix in code | Green-yellow glow rings. Do not use the frame: pulse `purr_full_a` by scale instead. |

Review 2's `group2/hud_purr_0..5.png` is a different idea (a curled tail that fills) and is in the cast's own ink style. Do not ship both: Herman picks the face or the tail.

### Batch 5
| File | Verdict | Notes |
|---|---|---|
| drawer_interior.png | fix in code | Grade it (direction.md 2.5, warm variant) and blur 1 px: at source brightness ginger Button sits on orange-brown wood with little separation. It has drawn dovetail lines and a partition in a layer meant to be line-free, two identical bays, and mirror-symmetric grain inside each bay. Acceptable as background once graded. Soft on iPad (2.01x). Compare with review 2's `drawer_0..6` in the simulator and keep one. |
| drawer_lip.png | fix in code | Right end only. Prep's `drawer_end_left/right` are approved. |
| menu_button.png | accept | 9-slices cleanly. Bevelled brass is glossier than review 2's `button_9_*` paper set: use one family per screen, Herman picks. |
| menu_button_pressed.png | accept | Same. |
| name_burst.png | accept | Boss name card. Keep text inside prep's safe box. |
| pour_1.png | redraw | 0.12 KL wide against a 0.7 KL hit box; prep's 2.5x stretch breaks the ink cap. The bead pattern reads as a chain or honey, and the three frames are nearly the same. |
| pour_2.png | redraw | Same. |
| pour_3.png | redraw | Same. |
| rope_segment.png | redraw | 0.085 KL wide against a 0.25 KL spec: a 3x upscale. Deferred unless a slice level uses rope. |
| rope_knot.png | redraw | Same. |
| teapot_lid_on.png | accept | Scenery only. The Level 1 pot is a 30 x 1.4 KL walkable platform; this drawing cannot be that. |
| teapot_lid_off.png | accept | Scenery. Prep's split into `teapot_body_open`, `teapot_lid`, `teapot_lid_rolling` is approved. |
| teapot_pouring.png | accept | Scenery, with the spout point from the manifest. |

### Batch 6 (all hold: no Swift consumer, guns are outside the slice)
| File | Verdict | Notes |
|---|---|---|
| crossbow_body.png, crossbow_action_a.png, crossbow_action_b.png | accept | Toothpick Crossbow (Level 2). |
| crossbow_pickup.png | accept | |
| firefly_body.png, firefly_action_a.png, firefly_action_b.png | redraw | A bottle ray-pistol with a human pistol grip. Design-v3 says Firefly Jar, the pickup is a jar, and the kittens hold guns with two paws. Deferred. |
| firefly_pickup.png | accept | |
| hatpin_body.png, hatpin_action_a.png, hatpin_action_b.png | fix in code | Coral bead: recolour to pearl or jet. Coral is for pounce targets and weak spots only. |
| hatpin_pickup.png | fix in code | Same recolour. |
| mag_body.png, mag_action_a.png | accept | |
| mag_action_b.png | fix in code | Drawn about 14 percent larger than the body; use prep's rescale (overlay in `staging2/preview_registration.png` lines up). Flash is baked: do not add `fx/muzzle_mag`. |
| mag_beam_1.png, mag_beam_2.png | fix in code | Tapered, does not tile: stretch along the beam. |
| mag_pickup.png | accept | |
| pintin_body.png, pintin_action_a.png | accept | Key it as the Pin Gun. |
| pintin_action_b.png | accept | Puff is baked: use `fx/muzzle_pintin` only with the body frame. |
| pintin_pickup.png | accept | |
| popgun_body.png, popgun_action_a.png | accept | Key it as the Cork Popper. |
| popgun_action_b.png | fix in code | About 12 percent smaller than the body; use prep's rescale. |
| popgun_pickup.png | fix in code | Sleep bubbles are baked over the gun: do not add `fx/zzz_bubbles` on this one. |
| prop_butter_pat.png | accept | Scenery. Not the floor slick. |
| prop_dressmaker_form.png | accept | Scenery for Act II. Not the Dress Form mid-boss. |
| prop_kitchen_timer.png | accept | Scenery. Cannot be the 5 KL rolling platform. |
| prop_mortar.png | accept | Scenery. Not the game's mortar (which lobs toast). |
| prop_whisk.png | accept | Scenery. Not the toaster's cord whip. |
| prop_tray.png | redraw | Rotated and stretched to the 5.6 KL shield it goes soft and narrow, with no crumbs. Draw it upright at size. |
| ricochet_bead.png | accept | No Spring Ricochet gun yet. |
| toothpick_jar_asleep.png | accept | |
| toothpick_jar_awake.png | accept | Pie-cut eyes on a label face: Herman likeness review, section 4. |

Count: accept 43, fix in code 24, redraw 16 (83).

One rule for the six props: each is a fair drawing of the object named in the order and is accepted as scenery. Where the game needed a different thing under that name (rolling timer platform, floor slick, toast mortar, cord whip, walkable pot), that role art is still missing and is listed after the order.

## 3. Rulings

### 3.1 Old Sack
- The fight frames are clean cream, the same colour as the freed frame. In this game a cursed boss is drained and cobwebbed (`Art/Reference/04-boss-lineup.png`), and Freed brings the colour back. design-v2 line 214 calls him "a webbed flour sack" who "shakes off the web" when freed; no document gives his colour. In code: grade idle, windup, slam and hurt toward dull burlap (saturation 0.55, 25 percent mix toward Hush grey #8b8f96, brightness 0.85) and leave `sack_slump` half-graded and `sack_freed` untouched. Tested once on `sack_idle_1` (`dq/out/sack_grade.png`): it reads as a drained sack, the patch and ink hold, and it makes Freed read. Grey on a character is allowed here only because it is the Hush's drain.
- Readability: white Bobbin on the cream sack is held only by his outline (`dq/out/pair_on_sack.png`). In the graded test both kittens separate clearly.
- Continuity: the far sack in review 2 (`artfix/staging/group0/sack_far.png`) is a dark limbless burlap bag. Replace it with `sack_slump` scaled down with the wall grade, so the boss seen at 1:40 is the boss fought later.
- Hit box: the art is about 1.8 KL wide in a 4.5 KL box. Narrow the box to about 2.2 KL in tuning (Herman), or shots will hit air.
- The 1.00 to 1.10 per-frame rescale is approved.
- Missing for the fight as designed (design-v3 line 622): a `turned` set (he rips, flour spills), burp frames for the bunnies, a sneeze for the freed ending, cobwebs. These are in the order below.

### 3.2 Prep's derived pieces
| Piece | Ruling |
|---|---|
| Mill barrel with `mill_b` crank spliced on | Approved. Fix the ink nick at the join. |
| Synthesized ammo window | Approved as art, off by default (too small to read). |
| Rider colour LUT and paw cut-outs | Rejected with the riders. The LUT turns the socks purple. |
| Sack rescale, Purr rescale | Sack approved. Purr moot (redraw). |
| Drawer end pieces, teapot split, rolling lid, re-cut pour | Ends, split and lid approved. Pour rejected (redraw). |
| Tray stretched to a shield | Rejected (redraw). |

All of these still fall under Herman's standing rule on derived pieces.

### 3.3 Style
The guns, pickups and props are textured and glossy; the kittens are flat cel with grain. At held-gun size this does not show. At pickup and prop size it does, and the new order below asks for flatter fills.

## 4. Lookalikes: traits for Herman to review

| Drawing | Traits | Concern |
|---|---|---|
| Old Sack, all frames | Potato-shaped tan body, thin separate noodle arms and legs, big round brown shoes, white gloves with three back lines (visible in `sack_slam`), pie-cut eyes in `sack_freed` | The glove with three darts is the signature of the most famous 1930s cartoon mouse and is the standard Cuphead-boss kit. Our order asked for the gloves. A tan potato body with stuck-on limbs and big shoes is also the general shape of a well-known potato toy; the rope neck, patch and burlap hatching pull it away. I cannot name a character it copies. Safer: bare burlap mitten hands with a stitched seam, no darts. Cheap to ask for in the new frames. |
| toothpick_jar_awake | Pie-cut eyes, open grin, button nose on a label | Generic rubber-hose face in the Cuphead manner. Low. |
| Aim-rider Bobbin | White kitten in profile with a pink bow at the neck | Moves toward a well-known white animated kitten with a pink bow. The model sheet's coral-orange patterned bandana and the thimble keep Bobbin distinct: the redraw must hold to them. |
| Aim-rider Button | Orange, black socks, long muzzle in profile | Reads as a generic fox cub. Fixed by the 3/4 head. |
| Purr meter face | Plain tan cat head | Generic emoji cat; not a likeness risk, just off-model. |
| flash_lv2/lv3, name_burst | Comic starbursts | Generic. |
| Teapot, props, guns | No faces | None seen. |
| Game's own cast | Sack against REF 04 bosses | No clash; it lacks their cobwebs and drain (3.1). |

File names: none of the 83 carries another game's weapon name. Keep it that way ("Cork Popper", "Pin Gun").

## 5. Integration order (accepted and fix-in-code files only)

Route as in review 2: one block in `tools/export_swift_assets.js`, not hand copies.

| Step | Assets | Where | Code |
|---|---|---|---|
| 1 | Sack: idle_1, idle_2, hurt, slump, freed (graded per 3.1) | `GameScene.swift` `baked(key, "sack_" + mood`, `drawSlump`, the freed card `assets.art("sack_freed")` | fight = idle_1/idle_2 on twos; hurt on `e.hurtF`; dazed = hurt; turned = idle frames until the ripped set arrives (say so in the progress note); far sack = slump. Sack density 310.9 px/KL, feet anchor from the manifest. Narrow the hit box. |
| 2 | Shot: `pepper_shot_lv2` as the pepper pellet (supersedes review 2's `shot_pepper`) | `drawShots` | Rotate to the velocity. The flick stays review 2's teal button. |
| 3 | Held mill: `gun/mill_crank_a`, `mill_crank_b`, `mill_tossed` (supersede review 2's `baked/mill.png`) | `drawPlayer` mill block, `baked("gun", "heldgun"` | Swap the art only. Keep review 2's interim placement: behind the pair, fwd, fwdUp and airborne fwdDown; hidden for straight down, flutter, hurt, carry. Alternate crank a and b on each volley. No aim-rider frames. |
| 4 | `flash_lv2` recoloured | muzzle block (`assets.art("muzzle_2")`) | Heavy guns only, respects Reduce flashing. Optional. |
| 5 | `menu_button`, `menu_button_pressed`, `name_burst` | `Menus.swift`, boss name card | 9-slice insets from `staging2/manifest.json`. |
| 6 | Drawer: `set/drawer_interior`, `drawer_end_left`, `drawer_end_right`, graded | `drawer_N` tiles | Only if it beats review 2's drawer in a simulator capture. |
| 7 | Teapot scenery, `teapot_lid_rolling` | Level 1 teapot section, `.rollLid` | Scenery behind the existing platform; lid in the `.rollLid` box. |
| Hold | All of batch 6, `mill_lv2`, `mill_pickup`, `button_shot_lv2/lv3`, the Purr face until Herman picks face or tail, `flash_lv3`, `sack_windup` (as cloud tell once there is a state), `sack_slam` | | After the slice. |
| Never | Five aim riders, `purr_full_b`, three pours, rope, `pepper_shot_lv3`, `mill_lv3`, firefly gun, tray shield | | Redraw list. |

## 6. What is still missing for animation

From the code, not by eye:
- `Core/Combat.swift` `tryFire` allows a shot in every state except carry, headbutt, pounce and the Purr dash. So the pair can fire while standing, planted, running (4 frames), skidding, rising, falling, landing, fluttering and hurt.
- Aims (tuning `aim`): fwd 0, fwdUp 55, up 90 on the ground and in the air; fwdDown -45 and down -90 in the air only. Back aims mirror the front ones under aim-lock (facing kept, shot flies backward). Auto-aim and the touch plant band give the true bearing within a 35 degree cone, so the gun angle is continuous, not five fixed angles.
- `GameScene.swift` `pose()` has no aim input at all, and every shipped frame has Bobbin baked into the drawing.

Two routes:
| | Pair baked per aim | Layers (design-v3 visual rule 2: "Bobbin is his own layer pinned to an anchor on every Button drawing") |
|---|---|---|
| Drawings | About 41 (3 ground aims x run 4, idle, skid, land; 5 air aims x rise, fall, 2 flutter), doubled for a recoil frame, doubled again for the back aims | About 25: Button alone 10, Bobbin rider 12, flutter 3 |
| Back aims | New drawings | Mirror the Bobbin layer |
| Continuous angle | No | Gun is its own sprite, rotated about the grip |
| More guns later | Multiplies | No new kitten drawings |

Ruling: the layer route. It is the only one that gives running legs while aiming without multiplying drawings. What it needs:
1. Button alone on four legs, no rider, a clear saddle on his back: run 4, idle 2, rise, fall, land, skid (10). The shipped solo Button frames (`kit/button_walk_*`, `button_carry_*`, `button_dare_*`, `button_hang`, `button_fall`, `button_glide`, `button_throw`) are all upright on two legs or special moves, so none of the 10 exists. They and `kit/bobbin_stand` are the right style references to attach. Must match the shipped run frames so the swap from the baked pair frames does not show; better, use the layered frames whenever the pair rides.
2. Bobbin rider layer, seated, legs astride, drawn to sit on that saddle: five aims (fwd, fwdUp at 55, up, fwdDown, down), each as hold and recoil (10), plus seated neutral with no gun (2). Arms end in two gripping paws; the front paw is also exported as its own cut-out to draw over the gun.
3. Bobbin flutter with the gun: fwd, fwdDown, down (3).
4. Code: a saddle anchor per Button frame in `art.json`, a grip point per Bobbin frame, the aim stored on the player at the shot, gun drawn between Bobbin's body and his front paw, rotated to the true angle within about 17 degrees either side of the sector pose.
5. Also missing today: the flick with no gun has only a forward throw (`rider_throw_2/3`). With the layer route the Bobbin hold and recoil frames double as flick poses without the gun sprite.
6. Other gaps: sack turned set, burp, sneeze, cobwebs; a pour at hit-box width; and (open question, not ordered) what the 30 x 1.4 KL Level 1 "pot" platform should look like.

## 7. Grok redraw order (failures and gaps only)

Same format as the first order: paste the style block first, then one batch at a time, each drawing a named PNG at an exact size. The first order's registration (same canvas, same ground line) was honoured only loosely: prep had to rescale the sack 1.00 to 1.10 and the Purr frames. So expect to re-register these too, and say so in the batch text.

Attach (Grok takes up to 5 per edit):
- Batches 7 and 8: `Art/Reference/15-brothers-model-sheet-v2.png`, `web-playtest/assets/art/rider_run_1.png`, `web-playtest/assets/art/rider_run_3.png`, `web-playtest/assets/art/kit/rider_idle_1.webp`, `web-playtest/assets/art/kit/bobbin_stand.webp`. For batch 8 swap `rider_run_3` for `Art/Grok/batch1/rider_aim_fwd.png` (as the arm and grip pose only).
- Batch 9: `Art/Grok/batch3/sack_idle_1.png`, `Art/Grok/batch3/sack_freed.png`, `Art/Grok/batch3/sack_hurt.png`.
- Batch 10: `Art/Grok/batch5/teapot_pouring.png`.
- Batch 11 (only if Herman picks the face): the model sheet and `Art/Grok/batch4/purr_3.png`.

### Paste this first (replaces the old style block)

```
You are drawing game art for "Button & Bobbin: The Midnight House", a 2D side-view platformer.
Match the attached reference images exactly. They are the only style and character guide. Do not
redesign anything that appears in them.
Style: original 1930s rubber-hose cartoon cel. Warm near-black ink outline (#1b1410), slightly
uneven brush line, thicker on outer contours, the same weight as on the attached kittens. Flat
local colour with one soft shade and visible paper grain inside the fills. No gloss, no airbrush
gradients, no realistic wood or metal texture.
BUTTON: ginger kitten (#e2571c), cream muzzle and chest, scruffy head tuft, big oval pie-cut black
eyes, open happy grin, black socks on all four paws, cream tail tip, teal neck bandana with a small
brass bell.
BOBBIN: tiny near-white kitten, very large head (head plus thimble is about half his height), huge
ears pink inside, blue eyes, pink nose, open smile, steel thimble worn as a helmet, coral-orange
(#e8694f) bandana with a diamond pattern tied in a knot at the neck (NOT a pink bow), thick outline.
HEADS: the bodies are seen from the side, but both kittens' HEADS are always turned three-quarters
toward the viewer with BOTH eyes visible, exactly as in the attached frames. Never a pure profile.
Rules:
- Only original designs. Nothing resembling any existing film, game or toy character. No white
  gloves on anything.
- No text or letters.
- One subject per image, centred, nothing cropped, facing right.
- Transparent background. If you cannot export transparency, use flat solid #ff00ff and nothing
  else behind the subject.
- No ground shadow, no motion lines, no dust, no sparkles, no glow.
- No pure white. The only grey allowed is the steel thimble.
- Frames of one set: same canvas size, same scale, same ground line, and the character the same
  size as in the attached frames.
- Save PNG files with the exact names I give, into Art/Grok/<batch>/ on a new git branch, and list
  every file with its pixel size when done.
```

### Batch 7: Button alone (10 drawings)

```
Button ALONE on all four legs, with nobody on his back. His back is a clear, empty saddle line.
Same size and same drawing as Button in the attached run frames. Each 512x512, paws on a ground
line at y = 470, head three-quarters toward the viewer, grinning.
button4_run_1, button4_run_2, button4_run_3, button4_run_4: a four-frame gallop; copy the leg
  positions of the attached run frames in order.
button4_idle_1: standing still on four legs. button4_idle_2: the same with the chest a little higher (a breath).
button4_rise: jumping upward, hind legs pushed back, front paws reaching up.
button4_fall: falling, all four legs reaching down, ears up.
button4_land: landing squash, body low, legs bent.
button4_skid: skid stop, leaning back, front paws braced forward.
```

### Batch 8: Bobbin the rider, aiming (15 drawings)

```
Bobbin ALONE, no Button and NO gun in the picture. He sits as if astride Button's back: legs apart
and hanging down, tail curled behind. Same size as Bobbin in the attached frames. Both paws are
held close together and closed, as if gripping a thick wooden handle (the game adds the gun).
Copy the two-paw grip from the attached aiming picture, but NOT its side-on head or its pink bow.
Each 384x384, his seat at the same spot in every image (x = 150, y = 300).
bobbin_aim_fwd: arms straight forward, level.
bobbin_aim_upfwd: arms up and forward at 55 degrees above level.
bobbin_aim_up: arms straight up, head tipped back, grinning.
bobbin_aim_downfwd: leaning over Button's side, arms 45 degrees below level, looking down.
bobbin_aim_down: leaning far over the side, both arms straight down past his seat, looking down.
bobbin_fire_fwd, bobbin_fire_upfwd, bobbin_fire_up, bobbin_fire_downfwd, bobbin_fire_down: the same
  five poses one beat later: body rocked back a little, ears blown back, eyes squeezed shut, arms
  slightly bent.
bobbin_seat_1: seated, relaxed, paws resting on an invisible saddle in front of him.
bobbin_seat_2: the same, ears up, leaning forward a little.
bobbin_flutter_aim_fwd, bobbin_flutter_aim_downfwd, bobbin_flutter_aim_down: Bobbin in the air, body
  stretched out, big ears spread like wings, hind legs trailing, the same two gripping paws aimed
  forward, 45 degrees down, and straight down.
```

### Batch 9: Old Sack, missing frames (8 drawings)

```
The same flour-sack character as in the attached pictures: same size, same rope neck, same stitched
blue patch, same thin arms and legs, same brown shoes, same ground line. 1120x1240 each.
One change: his hands are plain burlap mittens with one stitched seam. No gloves, no lines on the
back of the hand.
sack_burp_1: leaning forward, mouth stretched wide open in a big burp, eyes bulging. Nothing comes
  out of the mouth.
sack_burp_2: just after, cheeks deflated, eyes crossed.
sack_ripped_1: a torn split down his side above the patch, pale cream flour pouring out of it, furious.
sack_ripped_2: the same, body sagging lower on the torn side.
sack_ripped_hurt: flinching, eyes shut, one mitten clamped over the tear.
sack_sneeze_1: happy and relaxed, head tipped back, eyes shut, nose wrinkled, about to sneeze.
sack_sneeze_2: the sneeze: bent forward, mouth wide, eyes shut.
sack_web: NOT the sack. Only pale dusty cream cobweb drapes on a 1120x1240 canvas, shaped to hang
  over the top knot and one shoulder of the sack in the attached picture. No spider.
```

### Batch 10: tea pour (4 drawings)

```
pour_wide_1, pour_wide_2, pour_wide_3 (256x800): a falling stream of tea about 200 px wide that
fills the canvas from the top edge to the bottom edge, so the three frames can be stacked and
looped. Ink outline down both sides with gently wavering edges, flat amber-brown tea (#b5813f),
two or three long pale aqua (#a9d8d0) highlight ribbons. The three frames are the same stream with
the ribbons and the edge waves moved down by a third each time. Not beads, not a chain, not honey.
pour_splash (384x256): where the stream lands: a low crown of tea drops with a few pale aqua steam wisps.
```

### Batch 11: Purr meter with Button's face (8 drawings, only if Herman chooses the face over the tail)

```
The same meter as the attached example: a thin brass ring with five small paw-print marks spaced
evenly on it, first mark at the top, filling clockwise. Replace the cat inside the ring with
BUTTON's head exactly as on the model sheet. 256x256 each, ring centred, same ring size in all
eight, every paw mark drawn the same way in every frame.
purr_0: no marks lit, sleepy half-closed eyes. purr_1: one lit, eyes opening. purr_2: two lit,
small smile. purr_3: three lit, smile. purr_4: four lit, open grin. purr_5: five lit, big grin.
purr_full_a: five lit, eyes happily shut, purring. purr_full_b: the same with the five marks a
little larger. Unlit marks dark plum, lit marks warm gold (#c99a3a). No glow rings, no green.
```

### Not ordered yet (outside the Levels 1 and 3 slice, or shape not decided)

- Firefly Jar gun as the jam jar itself held in two paws (body, two firing frames); rope segment and knot about 190 px wide; tea tray upright as a shield at about 1900 px tall with crumbs.
- Role art the first order's props did not cover: rolling dome-timer platform (5 KL), butter floor slick, and for the Level 3 boss the toast mortar shot and the cord whip (confirm shapes against the level first).
- The Level 1 walkable "pot" platform (30 x 1.4 KL): decide what it depicts before ordering.
- Guns with no art: Spring Ricochet, Thread Seeker, Soap Bar, Lucifer Match.
- Weapon levels (`*_lv2`, `*_lv3`): design-v3 has none. Herman decides whether they exist before anything more is drawn.

After delivery, run the check that failed this time before staging anything: lay each new kitten drawing over `rider_run_1` at the same scale and confirm head size, both eyes visible, scarf, and ink.
