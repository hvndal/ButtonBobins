# Grokbot order 2: fixes for the first batch (45 drawings)

Order: batch 7, then 8, then 9 to 11. Check batch 7 and 8 against the game frames before going on.

Attach these pictures from the repo:
- Batch 7: `Art/Reference/15-brothers-model-sheet-v2.png` plus the frame being edited, from `web-playtest/assets/art/` (`rider_run_1.png` to `rider_run_4.png`, `rider_land.png`) or its `kit/` folder (`rider_idle_1.webp`).
- Batch 8: the model sheet, `web-playtest/assets/art/rider_run_1.png`, `web-playtest/assets/art/kit/rider_idle_1.webp`, `web-playtest/assets/art/kit/bobbin_stand.webp`, `Art/Grok/batch1/rider_aim_fwd.png` (arm pose only).
- Batch 9: `Art/Grok/batch3/sack_idle_1.png`, `sack_freed.png`, `sack_hurt.png`.
- Batch 10: `Art/Grok/batch5/teapot_pouring.png`.
- Batch 11: the model sheet and `Art/Grok/batch4/purr_3.png`.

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
Do these as EDITS, one picture at a time, with the named game frame attached.

```
Edit the attached picture. Remove the small white kitten (Bobbin) and his thimble and red scarf
completely, and draw the part of the ginger kitten that was hidden behind him: his back, shoulder
and the back of his head. Change nothing else: same pose, legs, face, size, colours and ink line.
Canvas 512x512, transparent, feet on a ground line at y = 470.
button_run_1 to button_run_4: from rider_run_1 to rider_run_4.
button_idle_1, button_idle_2: from rider_idle_1; in the second his chest is slightly higher (a breath).
button_rise, button_fall, button_land, button_skid: the same kitten jumping up, falling, landing
in a low squash, and skidding to a stop leaning back. Use the attached jump or landing frame when
there is one, otherwise keep the model-sheet look.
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

### Batch 11: Purr meter with Button's face (8 drawings)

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
