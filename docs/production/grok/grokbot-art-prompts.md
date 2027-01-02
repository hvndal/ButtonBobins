# Grokbot art order: Button & Bobbin

**48 drawings now** (batches 1 to 5) and **about 34 later** (batch 6). Send one batch at a time.
Attach the listed reference images (Grok takes up to 5 per edit). All are in the repo.

## Paste this first (style rules for every batch)

```
You are drawing game art for "Button & Bobbin: The Midnight House", a 2D side-view platformer.
Match the attached reference images exactly. They are the only style and character guide.
Style: original 1930s rubber-hose cartoon. Warm near-black ink outline (#2a1c16), slightly uneven,
the same weight as on the kittens. Flat local colour, one soft shade, light paper grain.
Characters: Button is a ginger kitten who carries. Bobbin is a warm-white kitten with a thick
outline, coral scarf and thimble helmet who rides on Button's back. Keep their faces, proportions
and colours identical to the model sheet.
Objects are household things at kitten scale (the kittens are thimble-sized).
Rules:
- Only original designs. No characters, faces or logos from any existing game, film or brand.
- No text or letters in any image.
- One subject per image, strict side view, centred, nothing cropped.
- Transparent background. If you cannot export transparency, use a flat solid #00ff00 background
  with no shadow on it.
- No pure white and no grey (grey is reserved for the game's fog).
- Frames of one animation: same canvas size, same scale, same ground line.
- Save PNG files with the exact names I give, into Art/Grok/<batch>/ on a new git branch, and
  list every file with its pixel size when done.
```

References for all batches: `Art/Reference/15-brothers-model-sheet-v2.png`, `Art/Reference/21-platform-kit-acts-i-ii.png`,
`Art/Reference/20-throwables-pickups-prop-sheet.png`, `Art/Reference/12-ui-and-pickups-sheet.png`.

## Batch 1: aiming and the Pepper Mill (12 drawings)
Extra reference: `Art/Reference/18-brothers-action-pose-sheet.png`.

```
1) rider_aim_up, rider_aim_upfwd, rider_aim_fwd, rider_aim_downfwd, rider_aim_down (each 512x512):
   Button crouched-running facing right with Bobbin on his back; Bobbin holds both paws out in that
   aim direction. The paws are EMPTY (the game adds the gun). Bobbin's face stays fully visible.
2) mill_a, mill_b (240x140): a wooden pepper mill held as a little blaster, muzzle to the right,
   turned wood #b5813f with a brass crank. a and b differ only in the crank position.
3) mill_full, mill_half, mill_empty (240x140): the same mill with a small glass window showing
   peppercorns full, half, and empty.
4) mill_tossed (240x140): the empty mill tumbling through the air.
5) mill_pickup (220x260): the mill asleep with closed eyes on a small stand, waiting to be woken.
```

## Batch 2: weapon levels (8 drawings)
```
Levels 2 and 3 of the two Level 1 weapons. Each level must be readable at phone size.
mill_lv2, mill_lv3 (240x140): the same pepper mill, level 2 with brass bands, level 3 with brass
bands, a wider grinder mouth and a red ribbon.
button_shot_lv2, button_shot_lv3 (128x128): a thrown sewing button, level 2 brass, level 3 gold
with a short streak behind it.
pepper_shot_lv2, pepper_shot_lv3 (128x128): a flying peppercorn with a trail, level 3 glowing amber.
flash_lv2, flash_lv3 (256x256): a muzzle burst facing right, bigger at each level.
```

## Batch 3: Old Sack boss (7 drawings)
```
A big flour sack with a rope neck, one blue patch, rubber-hose arms with cream gloves and an
expressive face. Grumpy, not scary. 1120x1240 each, same ground line:
sack_idle_1, sack_idle_2, sack_windup, sack_slam, sack_hurt, sack_slump (tired out),
sack_freed (smiling, relaxed).
```

## Batch 4: health of the screen (8 drawings)
```
A small purring cat face used as a power meter, 128x128, with a ring of 5 marks around it:
purr_0, purr_1, purr_2, purr_3, purr_4, purr_5 (that many marks lit, cat happier as it fills),
purr_full_a, purr_full_b (two frames of a contented purr).
```

## Batch 5: set pieces and menus (13 drawings)
Extra reference: `web-playtest/assets/art/bg_window.png`.
```
drawer_interior (2048x780): inside a wooden kitchen drawer, PAINTED with NO ink outline, dim and
warm, dovetailed corners, repeats seamlessly left to right. No cutlery.
drawer_lip (300x780): the end of that drawer, same style.
teapot_lid_on, teapot_lid_off, teapot_pouring (1400x1040): a china teapot with a blue band, large
enough for a kitten to stand on the lid.
pour_1, pour_2, pour_3 (180x800): a falling stream of amber tea, 3-frame loop, aqua highlights.
menu_button, menu_button_pressed (1040x220): a blank brass-framed plate.
rope_segment (64x512, repeats seamlessly top to bottom), rope_knot (128x128).
name_burst (720x280): a blank cartoon burst plate for a weapon name.
```

## Batch 6: later levels (about 34 drawings, order after Level 1 looks right)
```
Held guns, each: body, two action frames, and a sleeping pickup on a stand:
clothes-peg toothpick crossbow (plus a jar of cocktail sticks, asleep and awake), pin tin with a
crank, magnifying glass (plus a 2-frame light beam), cork pop-gun, firefly jar, hat-pin rod, and a
small metal ricochet bead.
Props: butter pat, mortar, whisk, kitchen timer, tray, and a dressmaker's form.
```
