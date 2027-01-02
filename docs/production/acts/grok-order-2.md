# Grok order 2, Acts II to V (452 drawings, batches 14 to 27)

**On hold. Send it when Grok has room again** (owner, 2 January 2027: code first, drawings later, as needed). Nothing in `BUILD.md` waits for a single picture here: every level is built from existing art, and a new picture replaces an old one by name.

## Which to send first

| Priority | Drawings | What it is |
|---|---|---|
| A | 164 | Today's picture comes only from the art pack, whose own read-me names other studios' films and games as its target and whose rights are open. Needed before release unless the owner clears the pack |
| B | 213 | We have our own picture, but it is too small for the screen or has too few poses for the attacks |
| C | 75 | Smoother motion, endings and small gags |

| Part | Batches | Drawings | A | B | C |
|---|---|---|---|---|---|
| The brothers | 14 | 44 | 0 | 24 | 20 |
| Act II | 15 to 17 | 92 | 35 | 44 | 13 |
| Act III | 18 to 21 | 131 | 73 | 46 | 12 |
| Act IV | 22 to 24 | 83 | 36 | 32 | 15 |
| Act V | 25 to 27 | 102 | 20 | 67 | 15 |
| **Total** | | **452** | 164 | 213 | 75 |

Best first test: batch 15 (Snip and Snap) or 25 (the Count), three drawings only, checked against the sheet before the rest.

**Not ordered, because we have it:** Button running and jumping alone, Bobbin aiming in 5 directions and flying (batches 7, 8); guns of batch 6; cogs, lights, ribbons, bunnies, ushers; everything on the reference sheets that is big enough. Weapon levels 2 and 3 of the nine new guns: until someone draws them, brass and gold tints, a larger flash and a longer trail by code; about 2 more drawings a gun. Batches 12 and 13 (`docs/production/rig/INTEGRATE.md`) are separate and still open.

**How to send:** paste the style block once per Grok chat, then one batch. Attach only the files listed for that batch. **Never attach anything from `Art/Pack`.** The style block is the one from `grokbot-art-prompts.md` in the corrected form of order 2-fixes (the first version gave side-on heads, a pink bow and gloves), adapted for these acts: midnight mood, boss and room rules added, the kittens' grin and some kitten-only lines taken out. Batch 6 pictures used as references are on branch `cursor/grok-art-order-0a5a` (commit 3e6c062), batches 7 and 8 on `cursor/grok-order-2-art-2907`. Canvas sizes are about 1.25x the size on a 1080-high screen, so they stay sharp on the largest iPhone; if Grok cannot make a size, same shape and at least the same height.

## Paste this first

```
You are drawing game art for "Button & Bobbin: The Midnight House", a 2D side-view platformer.
Match the attached reference images exactly. They are the only style and character guide. Do not
redesign anything that appears in them, except where I say so.
Mood: a 1930s cartoon at midnight. Wry, eerie, tense, stylish. NOT a children's game: no cheerful
party colours, no cute baby faces on enemies, no blood or gore either.
Style: original 1930s rubber-hose cartoon cel. Warm near-black ink outline (#1b1410), slightly
uneven brush line, thicker on outer contours. Flat local colour with one soft shade and visible
paper grain inside the fills. No gloss, no airbrush gradients, no realistic wood or metal texture.
Objects are household things at kitten scale (the kittens are thimble-sized).
BUTTON: ginger kitten (#e2571c), cream muzzle and chest, scruffy head tuft, big oval pie-cut black
eyes, black socks on all four paws, cream tail tip, teal neck bandana with a small brass bell.
BOBBIN: tiny near-white kitten, very large head, huge ears pink inside, blue eyes, pink nose, steel
thimble worn as a helmet, coral-orange (#e8694f) bandana with a diamond pattern tied in a knot at
the neck (NOT a pink bow), thick outline.
HEADS: bodies are seen from the side, but both kittens' heads are turned three-quarters toward the
viewer with BOTH eyes visible, exactly as in the attached frames. Never a pure profile.
BOSSES: big, heavy, readable as a black silhouette. Draw them in full colour; the game adds the
grey curse, webs and shadows. Every frame of one boss: same size, same ground line, same details.
Rules:
- Only original designs. Nothing resembling any existing film, game or toy character. No white
  gloves on anything.
- No text, letters, numbers or logos.
- One subject per image, centred, nothing cropped, facing right unless I say otherwise.
- Transparent background. If you cannot export transparency, use flat solid #ff00ff and nothing
  else behind the subject. (Painted rooms fill the whole canvas.)
- No ground shadow, no motion lines, no stars, no dust, no glow, unless it is the subject.
- No pure white. Steel may be warm mid-grey; no other grey (grey is the game's fog).
- Coral-orange only where I ask for it: it marks the weak spot.
- Frames of one animation: same canvas, same scale, same ground line.
- Save PNG files with the exact names I give, into the folder I give, on a new git branch, and list
  every file with its pixel size when done.
```

## The brothers

### Batch 14: The brothers, only what no layer covers (44 drawings)

Attach: `Art/Reference/15-brothers-model-sheet-v2.png`, `Art/Grok/batch7/button_run_1.png`, `Art/Grok/batch7/button_rise.png`, `Art/Grok/batch8/bobbin_aim_fwd.png`, `Art/Grok/batch8/bobbin_flutter_aim_fwd.png`.  
Why: Batches 7 and 8 already supply Button running (4), Bobbin aiming in 5 directions and flying. Those are not ordered again. The run while aiming is Button's 4 run frames under these ride frames. On the ground the engine aims only level, up-forward and up, so 3 directions x 4 frames is the full set; the two downward aims exist only in the air and are delivered.

```
Batch 14. Save into Art/Grok/batch14/. 44 files.
Separate layers, never the two kittens in one picture. Same size, faces and ink as the attached frames.
button_*: BUTTON ALONE, his back empty. bobbin_*: BOBBIN ALONE, no gun in the picture. Bobbin riding: his seat at x = 150,
y = 300 of a 384x384 canvas in every frame. Button: 512x512, paws on a ground line at y = 470 unless he hangs or climbs.
Where a pose goes up a wall or a rope, the wall or rope itself is NOT drawn.
- bobbin_ride_fwd_1.png to bobbin_ride_fwd_4.png (4 files, 384x384) [C]: both fists level in front, as the attached aim picture; four beats of a gallop: seat low with ears down, rising, seat high with ears up, falling. Scarf and ears trail behind.
- bobbin_ride_upfwd_1.png to bobbin_ride_upfwd_4.png (4 files, 384x384) [C]: the same four beats, fists forward and up at 55 degrees.
- bobbin_ride_up_1.png to bobbin_ride_up_4.png (4 files, 384x384) [C]: the same four beats, fists straight up, head tipped back.
- button_cling_1.png to button_cling_4.png (4 files, 512x512) [B]: climbing straight up a wall on the right, belly to the wall, claws out: four-frame scramble, paws alternate.
- button_wallslide.png (512x512) [B]: sliding down the same wall, claws dragging, looking down.
- button_wallkick.png (512x512) [B]: pushing off the wall to the left with both hind legs.
- button_hang_1.png to button_hang_2.png (2 files, 512x512) [B]: hanging by both front paws from something above, legs loose; two sways.
- button_rope_1.png to button_rope_4.png (4 files, 512x512) [B]: climbing up hand over hand on an invisible vertical rope in front of his chest, four-frame loop.
- button_mantle_1.png to button_mantle_2.png (2 files, 512x512) [C]: hauling himself over a ledge: elbows on top; one hind leg up.
- button_toss_1.png to button_toss_3.png (3 files, 512x512) [B]: on his hind legs, crouched with front paws cupped; throwing straight up; looking up with arms raised.
- button_solo_dash_1.png to button_solo_dash_3.png (3 files, 512x512) [B]: headbutt dash alone: wind-up, full stretch head first, skid.
- button_solo_duck.png (512x512) [B]: pressed flat, ears down, nobody on his back.
- button_solo_hurt.png (512x512) [B]: knocked back, eyes wide.
- button_look_back.png (512x512) [C]: standing, head turned to his own empty back. Quiet, no tears.
- bobbin_tailspin_1.png to bobbin_tailspin_4.png (4 files, 384x384) [B]: spinning sideways like a top, body level, tail as the blade; four turns.
- bobbin_cape_1.png to bobbin_cape_3.png (3 files, 384x384) [C]: standing in a small ragged purple cape, unimpressed; grabbing its collar; flinging it off.
- bobbin_asleep_1.png to bobbin_asleep_2.png (2 files, 384x384) [C]: curled up asleep round nothing, two breaths.
The letter in brackets is our priority; ignore it.
```

## Act II

### Batch 15: Act II: Snip and Snap (37 drawings)

Attach: `Art/Reference/27-boss-pose-sheet.png`, `Art/Reference/21-platform-kit-acts-i-ii.png`, `Art/Reference/20-throwables-pickups-prop-sheet.png`.  
Why: The sheet drawing is about 1.7x too small for the fight and has one attack pose for nine attacks.

```
Batch 15. Save into Art/Grok/batch15/. 37 files.
Second row of the attached boss sheet: two halves of one pair of shears, brothers who cannot stand each other. SNIP is the blue
handle and clenched teeth, SNAP the green handle and black moustache. Draw each twin ALONE as one blade, one handle and his
face on the blade. NO arms, NO hands, NO gloves, NO shoes: he stands on his handle ring. Steel is warm mid-grey with cream light.
1024x1024, handle ring on a ground line at y = 940. Facing right. Cold, sharp, really dangerous, not silly.
- snip_idle_1.png to snip_idle_3.png (3 files, 1024x1024) [B]: standing, glaring; three small breaths for a loop.
- snip_hop_1.png to snip_hop_2.png (2 files, 1024x1024) [B]: squashed before a hop; stretched in the air.
- snip_tell_1.png to snip_tell_2.png (2 files, 1024x1024) [B]: leaning back, blade drawn up, eyes narrowed; held one notch further.
- snip_jab_1.png to snip_jab_2.png (2 files, 1024x1024) [B]: blade tip thrust level to the right; the same with a bend from speed.
- snip_cut_1.png to snip_cut_2.png (2 files, 1024x1024) [B]: bent over, blade edge flat along the floor; moved half a body on.
- snip_cross_1.png to snip_cross_2.png (2 files, 1024x1024) [B]: leaning in from the side for an X: blade high; blade closing low.
- snip_hurt.png (1024x1024) [B]: flinch, one eye shut.
- snip_freed.png (1024x1024) [C]: upright, tired, almost polite.
- snap_idle_1.png to snap_idle_3.png (3 files, 1024x1024) [B]: standing, glaring; three small breaths for a loop.
- snap_hop_1.png to snap_hop_2.png (2 files, 1024x1024) [B]: squashed before a hop; stretched in the air.
- snap_tell_1.png to snap_tell_2.png (2 files, 1024x1024) [B]: leaning back, blade drawn up, eyes narrowed; held one notch further.
- snap_jab_1.png to snap_jab_2.png (2 files, 1024x1024) [B]: blade tip thrust level to the right; the same with a bend from speed.
- snap_cut_1.png to snap_cut_2.png (2 files, 1024x1024) [B]: bent over, blade edge flat along the floor; moved half a body on.
- snap_cross_1.png to snap_cross_2.png (2 files, 1024x1024) [B]: leaning in from the side for an X: blade high; blade closing low.
- snap_hurt.png (1024x1024) [B]: flinch, one eye shut.
- snap_freed.png (1024x1024) [C]: upright, tired, almost polite.
- twins_wheel_1.png to twins_wheel_2.png (2 files, 1024x1024) [B]: both twins locked at the screw into one wheel, blades and rings as spokes, faces furious; the second turned 22 degrees.
- snap_shield.png (1024x1024) [B]: Snap opened wide and low like an awning over an empty space, looking up, braced.
- twins_argue.png (1024x1024) [C]: blade to blade, shouting past each other.
- twins_shake.png (1024x1024) [C]: handle rings hooked together like a handshake, both looking away.
- twins_taunt_1.png to twins_taunt_2.png (2 files, 1024x1024) [C]: leaning on each other, bored; one polishing the other's blade.
The letter in brackets is our priority; ignore it.
```

### Batch 16: Act II: Madame Pincushion and the Dress Form (30 drawings)

Attach: `Art/Reference/21-platform-kit-acts-i-ii.png`, `Art/Reference/27-boss-pose-sheet.png`, `Art/Reference/19-enemy-roster-sheet.png`, `Art/Grok/batch6/prop_dressmaker_form.png`.  
Why: Madame exists only in small web frames cut from the pack, so none is attached. The Form is one drawing.

```
Batch 16. Save into Art/Grok/batch16/. 30 files.
MADAME PINCUSHION, a new character in the style of the attached sheets: a round deep-red velvet pincushion as head and body in one,
pearl and brass pins standing up like a crown, a monocle on a chain, heavy lids, a small tight mouth, thin plum arms and legs, button
boots, a short dusty-rose cape, a lace collar. Bare plum hands. No glamour pose. Grand, bored and mean.
768x768, boots on y = 720. THE DRESS FORM: the attached dressmaker's form, NO face ever, a small coral stitched heart on the chest.
768x1152, feet of the stand on y = 1100.
- pin_idle_1.png to pin_idle_3.png (3 files, 768x768) [A]: standing, fan-slow breathing.
- pin_swell_1.png to pin_swell_2.png (2 files, 768x768) [A]: breathing in, cheeks and body swelling; at bursting point with pins bristling.
- pin_fire_1.png to pin_fire_2.png (2 files, 768x768) [A]: pins just gone, body snapped flat; recovering.
- pin_yoyo_1.png to pin_yoyo_2.png (2 files, 768x768) [A]: a strawberry-shaped needle case on a thread swung back; let go at arm's length (thread drawn by the game).
- pin_hop_up_1.png to pin_hop_up_2.png (2 files, 768x768) [A]: gathered skirts before a hop; in the air.
- pin_tuck_1.png to pin_tuck_2.png (2 files, 768x768) [A]: lace collar flying off, arms and legs pulling in; fully tucked.
- pin_ball_1.png to pin_ball_2.png (2 files, 512x512) [A]: only the ball: pins, half a monocle, one open eye; the second turned 45 degrees.
- pin_dizzy.png (768x768) [A]: sitting, pins askew.
- pin_sneeze_1.png to pin_sneeze_2.png (2 files, 768x768) [A]: about to sneeze; sneezing.
- pin_hurt.png (768x768) [A]: flinch, monocle loose.
- pin_freed_bow_1.png to pin_freed_bow_2.png (2 files, 768x768) [C]: a short curtsy; a needle and thread mending her own lace.
- form_turn_1.png to form_turn_4.png (4 files, 768x1152) [B]: the form seen from the front, turned 45, from the side, from the back, for a spin.
- form_coil_1.png to form_coil_2.png (2 files, 768x1152) [B]: shoulder twisted down and back; hip twisted back.
- form_hurt.png (768x1152) [B]: rocked back on one foot of the stand.
- form_freed_1.png to form_freed_2.png (2 files, 768x1152) [C]: wooden knob head on backwards; a small bow of the whole stand.
The letter in brackets is our priority; ignore it.
```

### Batch 17: Act II: small things and painted rooms (25 drawings)

Attach: `Art/Reference/19-enemy-roster-sheet.png`, `Art/Reference/21-platform-kit-acts-i-ii.png`, `Art/Reference/06-act-ii-key-art-sewing-room.png`, `Art/Reference/20-throwables-pickups-prop-sheet.png`, `Art/Reference/14-texture-painted-paper.png`.  
Why: Backdrops today are 960 px pack plates, stretched 2x or more.

```
Batch 17. Save into Art/Grok/batch17/. 25 files.
Objects: inked like the attached sheets, strict side view. ROOMS (names starting act2_bg): PAINTED, no ink outline, 1930s gouache,
night, one warm lamp, deep indigo shadow, nothing readable as a face, darker and duller than anything inked; edges repeat left to right.
No storybook village, no puppets, no cuckoo clocks.
- hedgehog_walk_1.png to hedgehog_walk_2.png (2 files, 384x320) [C]: the attached pin hedgehog, quills down, two more steps.
- hedgehog_hurt.png (384x320) [C]: rolled on his back.
- flat_iron.png (1280x640) [B]: a heavy flat iron seen from the side, resting on its heel, hot rim along the sole.
- needle_hammer.png (256x1024) [B]: a thick sewing-machine needle in its clamp, pointing down.
- cloth_stack_1.png to cloth_stack_2.png (2 files, 768x384) [A]: a neat stack of folded cloth; the same with a sagging top.
- button_stack_1.png to button_stack_3.png (3 files, 256x512) [A]: stacks of 4, 6 and 8 sewing buttons.
- thread_gun.png (240x140) [B]: a thread spool with a needle as its barrel, muzzle right, held object, no paws.
- thread_gun_fire_1.png to thread_gun_fire_2.png (2 files, 240x140) [B]: the same, thread whipping off the spool, two beats.
- thread_gun_pickup.png (220x260) [B]: the same standing on a small case, wrapped in web.
- hush_tendril_1.png to hush_tendril_3.png (3 files, 1024x512) [A]: THE HUSH, used in every level: low creeping grey fog with slow finger shapes, flat and dry like dust, no face; three steps of a loop. Here grey is right.
- web_sheet_1.png to web_sheet_2.png (2 files, 768x768) [A]: a pale dusty cream cobweb filling the canvas; the same torn in two halves.
- desk_lamp.png (512x768) [A]: a mustard enamel work lamp with a bent neck, off.
- act2_bg_far.png (2048x1152) [A]: a sewing room at night seen from a table top, tall window.
- act2_bg_table.png (2048x1152) [A]: the far edge of the sewing table: boxes, shears in shadow, lamp glow.
- act2_bg_tin.png (2048x1152) [A]: inside a big button tin, dented walls, a slit of light.
- act2_bg_rack.png (1152x2048) [A]: a tall thread rack; this one repeats top to bottom, not left to right.
- act2_bg_machine.png (1152x2048) [A]: the back of a black sewing machine, wheels and belt, going up; repeats top to bottom.
The letter in brackets is our priority; ignore it.
```

## Act III

### Batch 18: Act III: Captain Loofah and crew (47 drawings)

Attach: `Art/Reference/22-platform-kit-acts-iii-v.png`, `Art/Reference/19-enemy-roster-sheet.png`, `Art/Reference/27-boss-pose-sheet.png`.  
Why: The Captain, First Mate and Quack exist only in the pack, with boots and white gloves.

```
Batch 18. Save into Art/Grok/batch18/. 47 files.
New characters in the style of the attached sheets. CAPTAIN LOOFAH: an old riveted copper water heater, tall and narrow, standing in
water; two round glass gauges as eyes (needles as pupils), a dripping tap as the nose, tinted coral; a flat worn captain's cap; six
short bent copper pipes as feet and two long flexible pipes as arms, ending in plain open pipe mouths: NO hands. One arm has a long dried loofah
tied to it as a club. Green copper stains. Patient, cold, seen worse. 1024x1024, pipe feet on y = 960.
- captain_idle_1.png to captain_idle_3.png (3 files, 1024x1024) [A]: standing, steam breath, three frames.
- captain_swell_1.png to captain_swell_2.png (2 files, 1024x1024) [A]: sides bulging like cheeks; more.
- captain_spit_1.png to captain_spit_2.png (2 files, 1024x1024) [A]: tap open, recoil; settling.
- captain_club_up_1.png to captain_club_up_2.png (2 files, 1024x1024) [A]: loofah arm lifted; highest point, lean back.
- captain_club_1.png to captain_club_3.png (3 files, 1024x1024) [A]: the sweep low along the floor: start, middle, end.
- captain_lean_1.png to captain_lean_2.png (2 files, 1024x1024) [A]: tilting to push a wave; tilted far.
- captain_sink_1.png to captain_sink_2.png (2 files, 1024x1024) [A]: half under, only eyes and cap up; only the cap.
- captain_rise_1.png to captain_rise_2.png (2 files, 1024x1024) [A]: bursting up, water running off; full height, arms wide.
- captain_spin_1.png to captain_spin_4.png (4 files, 1024x1024) [A]: spinning on the spot with the club straight out, four turns.
- captain_lather.png (1024x1024) [A]: whole face in pale aqua lather.
- captain_hurt.png (1024x1024) [A]: dented, one gauge needle swinging.
- captain_freed_1.png to captain_freed_3.png (3 files, 1024x1024) [C]: cap in a pipe, looking into it; putting it on; calm, shiny copper.
- mate_idle.png (512x512) [A]: FIRST MATE: a low rusty iron crab made of pipe fittings and bolts, a spanner held in one claw, no gloves, no boots.
- mate_run_1.png to mate_run_2.png (2 files, 512x512) [A]: two steps.
- mate_swing_1.png to mate_swing_3.png (3 files, 512x512) [A]: spanner back; sweep; end.
- mate_hurt.png (512x512) [A]: on his back.
- quack_swim_1.png to quack_swim_2.png (2 files, 768x640) [A]: ADMIRAL QUACK: a worn bath duck in dull mustard rubber, strict side view, a FLAT level back for two kittens to stand on, half-shut painted eyes, no arms, no grin; two bobs.
- quack_look.png (768x640) [A]: the same, head turned to the viewer.
- quack_splash.png (768x640) [A]: tail end lifted by a wave.
- hose_eel_swim_1.png to hose_eel_swim_3.png (3 files, 640x320) [A]: HOSE EEL: a length of old ribbed washing-machine hose alive, a brass nozzle as its head with two mean slit eyes, inside of the nozzle coral; no arms; three waves, only the back above water.
- hose_eel_rear.png (640x640) [A]: reared up, nozzle closed.
- hose_eel_bite.png (640x640) [A]: nozzle split open like jaws.
- silverfish_run_1.png to silverfish_run_2.png (2 files, 384x256) [C]: two more leg steps for the attached silverfish, eyelids half down.
- croc_mid.png (512x384) [C]: the attached clothespin crocodile, jaws half open.
- croc_chew.png (512x384) [C]: jaws jammed on something not drawn.
The letter in brackets is our priority; ignore it.
```

### Batch 19: Act III: the Silverfish Queen, as parts (16 drawings)

Attach: `Art/Reference/19-enemy-roster-sheet.png`, `Art/Reference/22-platform-kit-acts-iii-v.png`.  
Why: Today one small silverfish drawing is stretched; the neck seam shows and she has round friendly eyes.

```
Batch 19. Save into Art/Grok/batch19/. 16 files.
She is assembled by the game from parts, so every part is complete with its own closed outline and a clean round overlap. A huge, old
silverfish: blue-black armour, long feelers, narrow pale eyes. Not cute, no smile, no crown. 768x768 each, centred. Coral only on the belly.
- queen_head_shut.png (768x768) [B]: side view, eyes almost shut.
- queen_head_open.png (768x768) [B]: eyes open to slits, feelers forward.
- queen_head_bite.png (768x768) [B]: jaws apart.
- queen_head_hurt.png (768x768) [B]: turned away from light.
- queen_plate_1.png to queen_plate_3.png (3 files, 512x512) [B]: back armour plate large, medium, small.
- queen_belly_1.png to queen_belly_2.png (2 files, 512x512) [B]: coral-tinted belly plate large and small.
- queen_leg_1.png to queen_leg_3.png (3 files, 256x384) [B]: one jointed leg: forward, middle, back.
- queen_tail_1.png to queen_tail_2.png (2 files, 768x384) [B]: three-pronged tail still; flicking.
- queen_freed_head.png (768x768) [C]: the same head in mother-of-pearl, calm, looking past us.
- queen_freed_plate.png (512x512) [C]: the large plate in mother-of-pearl.
The letter in brackets is our priority; ignore it.
```

### Batch 20: Act III: the Mangle (31 drawings)

Attach: `Art/Reference/27-boss-pose-sheet.png`, `Art/Reference/22-platform-kit-acts-iii-v.png`.  
Why: The level uses two pack bodies that do not match each other. Our own sheet has the right character in three small poses.

```
Batch 20. Save into Art/Grok/batch20/. 31 files.
Third row of the attached boss sheet: a hand-cranked wringer on a blue riveted tub, eyes on the iron frame, mouth = the gap with two
wooden rollers, brass crank on the right. Same machine, two changes: NO gloves, his arms are black hoses ending in plain
blue rubber mitts; heavier, wetter, more threat. Crank handle tinted coral. 1280x1280, feet on y = 1200.
- mangle_idle_1.png to mangle_idle_3.png (3 files, 1280x1280) [B]: breathing, rollers turning a little.
- mangle_slap_tell.png (1280x1280) [B]: one mitt raised high.
- mangle_slap_1.png to mangle_slap_2.png (2 files, 1280x1280) [B]: mitt sweeping low; end of the sweep.
- mangle_spit_tell.png (1280x1280) [B]: cheeks of the frame full of suds.
- mangle_spit_1.png to mangle_spit_2.png (2 files, 1280x1280) [B]: mouth open, recoil; drooling after.
- mangle_hose_1.png to mangle_hose_3.png (3 files, 1280x1280) [B]: holding a hose nozzle: aiming left, aiming right, a nozzle in each mitt.
- mangle_change_1.png to mangle_change_3.png (3 files, 1280x1280) [B]: lid flips: eyes shut; frame half turned; rollers now big and in front.
- mangle_crank_1.png to mangle_crank_4.png (4 files, 1280x1280) [B]: his own mitt turning the crank, four positions.
- mangle_pull_1.png to mangle_pull_2.png (2 files, 1280x1280) [B]: mouth wide, rollers spinning, leaning in.
- mangle_shirt_1.png to mangle_shirt_2.png (2 files, 1280x1280) [B]: feeding a wet shirt in; flat shirt shooting out of the far side (shirt cut at the edge).
- mangle_reverse_1.png to mangle_reverse_2.png (2 files, 1280x1280) [B]: crank jammed back, rivets glowing; cheeks blown outward.
- mangle_choke.png (1280x1280) [B]: mouth stuffed with pale aqua suds, eyes watering.
- mangle_hurt_1.png to mangle_hurt_2.png (2 files, 1280x1280) [B]: flinch left, flinch right.
- mangle_freed_1.png to mangle_freed_3.png (3 files, 1280x1280) [C]: wringing a sheet; a coloured sheet over his eyes; the sheet stays, mitts folded.
The letter in brackets is our priority; ignore it.
```

### Batch 21: Act III: guns, water and painted rooms (37 drawings)

Attach: `Art/Reference/22-platform-kit-acts-iii-v.png`, `Art/Reference/20-throwables-pickups-prop-sheet.png`, `Art/Reference/07-act-iii-key-art-waterworks.png`, `Art/Reference/14-texture-painted-paper.png`.  
Why: Lamp, match, splash, steam, mother and every room here are pack pictures.

```
Batch 21. Save into Art/Grok/batch21/. 37 files.
Objects inked, side view. Water, suds and steam are pale aqua (#a9d8d0), never white. Held guns: no paws, muzzle to the right.
ROOMS (act3_bg): PAINTED, no ink outline, moonlight through a wet window, very dark, edges repeat left to right.
- soap_gun.png (240x140) [B]: a brass tap handle gripping a worn bar of soap.
- soap_gun_fire_1.png to soap_gun_fire_2.png (2 files, 240x140) [B]: spring back after the throw; a new bar sliding in.
- soap_gun_pickup.png (220x260) [B]: asleep in a webbed soap dish.
- match_gun.png (240x140) [A]: one long kitchen match held like a torch, unlit.
- match_gun_lit_1.png to match_gun_lit_2.png (2 files, 240x140) [A]: lit, two flames.
- match_gun_pickup.png (220x260) [A]: in an iron match-safe, webbed.
- match_flame_1.png to match_flame_3.png (3 files, 768x320) [A]: a solid flat tongue of flame streaming right, three-frame loop.
- oil_lamp_1.png to oil_lamp_3.png (3 files, 256x384) [A]: small brass wall lamp: out, lit, lit flicker.
- water_dome_1.png to water_dome_2.png (2 files, 512x320) [A]: a taut dome of water from the side; squashed.
- water_splash_1.png to water_splash_4.png (4 files, 512x512) [A]: crown splash: start, full, falling, ring.
- bubble_1.png to bubble_2.png (2 files, 384x384) [A]: one big soap bubble, pale aqua rim; bursting.
- steam_puff_1.png to steam_puff_4.png (4 files, 384x512) [A]: a rising puff, four steps.
- tile_ledge.png (1024x256) [A]: a glazed tile ledge, chipped edge, repeats left to right.
- brass_rail.png (1024x192) [A]: a brass towel rail on two brackets.
- drain_grate.png (512x256) [A]: a round drain grate seen from the side.
- mother_asleep_1.png to mother_asleep_2.png (2 files, 1024x512) [A]: a large, real-sized tabby mother cat asleep, nose to tail, two breaths; calm, natural, no clothes.
- act3_bg_bath_1.png to act3_bg_bath_2.png (2 files, 2048x1152) [A]: bathroom at night from inside the tub: far wall with window; nearer tub wall with taps in shadow.
- act3_bg_under.png (2048x1152) [A]: under water, green dark, one shaft of moonlight.
- act3_bg_pipes_1.png to act3_bg_pipes_2.png (2 files, 1152x2048) [A]: inside the plumbing going up, far; boiler grate glow, nearer; both repeat top to bottom.
- act3_bg_laundry.png (2048x1152) [A]: a laundry with hanging sheets, a broom nobody holds.
The letter in brackets is our priority; ignore it.
```

## Act IV

### Batch 22: Act IV: soldiers, Tempo and Jack (38 drawings)

Attach: `Art/Reference/19-enemy-roster-sheet.png`, `Art/Reference/22-platform-kit-acts-iii-v.png`, `Art/Reference/27-boss-pose-sheet.png`.  
Why: Jack is a pack figure in party colours; Tempo is enlarged 3x.

```
Batch 22. Save into Art/Grok/batch22/. 38 files.
TIN SOLDIER and BUGLER: exactly the attached ones. TEMPO: the attached wooden metronome as a giant, NO face, one coral web button on
the door; parts are separate so the game can swing them. JACK SPRANG: the attached jack-in-the-box, made eerie: rust, mustard and
bone instead of bright red, yellow and blue, no red ball nose, small pupils, a smile that never changes, NO gloves (bare wooden hands).
1024x1024, box on y = 960.
- soldier_march_1.png to soldier_march_2.png (2 files, 384x512) [C]: one foot up with the base tilted left, then right.
- soldier_sit.png (384x512) [C]: sitting down hard, key stopped.
- soldier_salute.png (384x512) [C]: sitting and saluting.
- soldier_hurt.png (384x512) [C]: spinning, hat off.
- bugler_slump.png (512x640) [B]: leaning on his bugle, key toward us.
- tempo_body.png (1024x1280) [B]: the wooden case, door open on the dark works, no rod.
- tempo_rod.png (128x1280) [B]: the steel rod alone, upright.
- tempo_weight.png (320x256) [B]: the brass weight alone.
- tempo_web.png (1024x1280) [B]: only the pale web that binds the case.
- tempo_freed.png (1024x1280) [C]: the clean case, door shut, polished.
- jack_box_1.png to jack_box_3.png (3 files, 1024x1024) [A]: closed; lid a finger open; lid fully open and empty.
- jack_peek_1.png to jack_peek_2.png (2 files, 1024x1024) [A]: only eyes above the rim; eyes moved.
- jack_up_1.png to jack_up_3.png (3 files, 1024x1024) [A]: springing out: squashed, stretched, upright.
- jack_idle_1.png to jack_idle_3.png (3 files, 1024x1024) [A]: swaying on the spring, smile fixed.
- jack_punch_1.png to jack_punch_3.png (3 files, 1024x1024) [A]: folded back; arm and spring shot out level; spring hanging long.
- jack_leap_1.png to jack_leap_3.png (3 files, 1024x1024) [A]: crouched on his lid; in the air with the box closed under him; clinging to a wall.
- jack_toss_1.png to jack_toss_3.png (3 files, 1024x1024) [A]: weighing two toy blocks; arms back; thrown.
- jack_limp_1.png to jack_limp_2.png (2 files, 1024x1024) [A]: hanging out of the box, brass winding key on its side showing; swaying.
- jack_hurt.png (1024x1024) [A]: head knocked sideways, same smile.
- jack_jammed.png (1024x1024) [A]: closed box bulging, a cork stuck in the lid.
- jack_freed_1.png to jack_freed_3.png (3 files, 1024x1024) [C]: a small stiff bow; folding himself away; holding the lid up with one hand.
The letter in brackets is our priority; ignore it.
```

### Batch 23: Act IV: Maestro Vox (32 drawings)

Attach: `Art/Reference/27-boss-pose-sheet.png`, `Art/Reference/22-platform-kit-acts-iii-v.png`.  
Why: Three small drawings for nine attacks; enlarged 2.2x.

```
Batch 23. Save into Art/Grok/batch23/. 32 files.
Bottom row of the attached boss sheet: a gramophone with his face in the brass horn, tailcoat over the cabinet, baton, coral
button on the box. Same man, but his hands are bare and black like his arms, NO gloves. A vain, furious conductor; real menace.
The tone arm is NOT drawn (separate part). Facing LEFT, as on the sheet. 1280x1280, cabinet on y = 1220.
- vox_idle_1.png to vox_idle_4.png (4 files, 1280x1280) [B]: beating slow time with the baton, four positions.
- vox_ring_tell_1.png to vox_ring_tell_2.png (2 files, 1280x1280) [B]: horn swelling; lips pursed.
- vox_ring_1.png to vox_ring_2.png (2 files, 1280x1280) [B]: horn wide open, shouting; horn snapping back.
- vox_flick_1.png to vox_flick_2.png (2 files, 1280x1280) [B]: free hand low; flicked up.
- vox_breath_1.png to vox_breath_2.png (2 files, 1280x1280) [B]: breath in, cheeks out; held, trembling.
- vox_long_note.png (1280x1280) [B]: one steady note, eyes shut.
- vox_inhale_1.png to vox_inhale_3.png (3 files, 1280x1280) [B]: horn narrowing and sucking in, coat tails pulled forward, three steps.
- vox_blast_1.png to vox_blast_2.png (2 files, 1280x1280) [B]: full roar leaning in; recoil.
- vox_chew_1.png to vox_chew_3.png (3 files, 1280x1280) [B]: chewing something, suspicious; grin; about to spit.
- vox_spit.png (1280x1280) [B]: spitting.
- vox_corked_1.png to vox_corked_2.png (2 files, 1280x1280) [B]: horn plugged, eyes bulging; pulling at it.
- vox_hurt_1.png to vox_hurt_2.png (2 files, 1280x1280) [B]: flinch; horn dented.
- vox_taunt_1.png to vox_taunt_2.png (2 files, 1280x1280) [C]: checking a pocket watch; turning his back.
- vox_freed_1.png to vox_freed_3.png (3 files, 1280x1280) [C]: brow smooth, conducting softly; eyes closing; asleep, horn drooped.
- vox_tonearm.png (640x256) [B]: the brass tone arm alone with a coral-stitched needle shoe.
The letter in brackets is our priority; ignore it.
```

### Batch 24: Act IV: props and painted rooms (13 drawings)

Attach: `Art/Reference/22-platform-kit-acts-iii-v.png`, `Art/Reference/20-throwables-pickups-prop-sheet.png`, `Art/Reference/08-act-iv-key-art-parlour.png`, `Art/Reference/14-texture-painted-paper.png`, `Art/Reference/03-count-cobweb.png`.  
Why: All of these are pack pictures today.

```
Batch 24. Save into Art/Grok/batch24/. 13 files.
Objects inked, side view. ROOMS (act4_bg): PAINTED, no ink outline, a cold parlour after midnight, one lamp far off, long shadows,
burgundy and brown, no toys with faces; edges repeat left to right.
- book_row_1.png to book_row_2.png (2 files, 1024x384) [A]: a row of old books lying flat as a ledge, no titles; a tighter row.
- tin_drum.png (384x320) [A]: a small tin drum with rope lacing.
- rocking_horse.png (768x640) [A]: a plain worn wooden rocking horse, no rider, no smile.
- side_curtain.png (512x1152) [A]: one heavy burgundy drape.
- count_portrait.png (384x512) [C]: an oval frame with an amateur brown painting of the attached Count, clearly painted by himself, lonely.
- act4_bg_parlour_1.png to act4_bg_parlour_2.png (2 files, 2048x1152) [A]: far wall with fireplace and lamp; nearer piano and chair backs in shadow.
- act4_bg_lid.png (2048x1152) [A]: inside a grand piano: strings and hammers out of focus, a crack of amber light.
- act4_bg_shelf_1.png to act4_bg_shelf_2.png (2 files, 1152x2048) [A]: a tall toy shelf at night, far; nearer shelf side; both repeat top to bottom.
- act4_bg_doll.png (2048x1152) [A]: a doll's house room, rose and teal wallpaper worn through, one warm light.
- act4_bg_sideboard.png (2048x1152) [A]: behind the gramophone: sideboard, pelmet, dark above.
The letter in brackets is our priority; ignore it.
```

## Act V

### Batch 25: Act V: Count Cobweb (58 drawings)

Attach: `Art/Reference/03-count-cobweb.png`, `Art/Reference/27-boss-pose-sheet.png`, `Art/Reference/22-platform-kit-acts-iii-v.png`.  
Why: The model sheet has three full poses for 23 attacks; the moving frames come from the pack at about 300 px.

```
Batch 25. Save into Art/Grok/batch25/. 58 files.
The attached model sheet IS the character: same fur, cork top hat with burgundy ribbon and key, monocle, torn purple cape with burgundy
lining, spats and black shoes. One change: NO gloves, his hands are the same black as his legs. A polite villain who means it: dry, elegant,
dangerous, never goofy. One villain, two fights. The blade is a slim brass clock hand. 1024x1024, shoes on y = 960.
- count_idle_1.png to count_idle_3.png (3 files, 1024x1024) [B]: hands behind his back, weight shifting.
- count_walk_1.png to count_walk_4.png (4 files, 1024x1024) [B]: measured walk, four steps.
- count_bow_1.png to count_bow_3.png (3 files, 1024x1024) [B]: hat off; full bow; rising with one eye on us.
- count_lunge_tell.png (1024x1024) [B]: blade drawn back to his ear.
- count_lunge_1.png to count_lunge_2.png (2 files, 1024x1024) [B]: full fencing lunge; holding it.
- count_flourish_1.png to count_flourish_4.png (4 files, 1024x1024) [B]: blade high; cut; blade low; cut.
- count_cape_tell.png (1024x1024) [B]: cape gathered in one fist.
- count_cape_1.png to count_cape_3.png (3 files, 1024x1024) [B]: cape sweeping: opening, covering him completely, closing.
- count_spin_1.png to count_spin_4.png (4 files, 1024x1024) [B]: waltz turn, four quarters, cape out.
- count_spit_tell.png (1024x1024) [B]: cheeks puffed.
- count_spit.png (1024x1024) [B]: web spat, head forward.
- count_hang_1.png to count_hang_2.png (2 files, 1024x1024) [B]: hanging from a thread by one leg, upright, two sways (thread not drawn).
- count_drop_1.png to count_drop_2.png (2 files, 1024x1024) [B]: dropping fangs first; stuck in the floor, annoyed.
- count_snip_1.png to count_snip_2.png (2 files, 1024x1024) [B]: two front legs raised like shears; closed.
- count_bow_down.png (1024x1024) [B]: bowing upside down.
- count_breath_1.png to count_breath_3.png (3 files, 1024x1024) [B]: long breath in, two steps; breathing out.
- count_key_1.png to count_key_3.png (3 files, 1024x1024) [B]: brass key drawn back behind his hat; swiped; held out flat.
- count_stamp_1.png to count_stamp_2.png (2 files, 1024x1024) [B]: front feet up; stamped.
- count_whip_1.png to count_whip_3.png (3 files, 1024x1024) [B]: thread coiled over his head; first lash; second (thread not drawn).
- count_monocle_1.png to count_monocle_2.png (2 files, 1024x1024) [B]: monocle popping out; groping for it.
- count_burn.png (1024x1024) [C]: cape hem smoking, beating it.
- count_hurt_1.png to count_hurt_2.png (2 files, 1024x1024) [B]: flinch; harder.
- count_take_1.png to count_take_2.png (2 files, 1024x1024) [B]: throwing a web bundle over his shoulder; climbing away.
- count_taunt_1.png to count_taunt_3.png (3 files, 1024x1024) [C]: three short bows: mocking, hurried, sincere.
- count_freed_1.png to count_freed_3.png (3 files, 1024x1024) [C]: hat lifted, looking up; sitting alone in a patch of light; hat down over his eyes, at rest.
The letter in brackets is our priority; ignore it.
```

### Batch 26: Act V: the Pendulum, beetles and old friends (14 drawings)

Attach: `Art/Reference/22-platform-kit-acts-iii-v.png`, `Art/Reference/19-enemy-roster-sheet.png`, `Art/Reference/27-boss-pose-sheet.png`.  
Why: Snip, Snap, the Mangle and Vox return in their freed drawings above, so only Crackle is missing.

```
Batch 26. Save into Art/Grok/batch26/. 14 files.
THE PENDULUM: the attached brass pendulum, enormous, bob wrapped in old web, two narrow eyes of light behind the strands, no mouth.
Only the bob and a stub of rod, centred, 1024x1024. BEETLE: the attached wind-up beetle. CRACKLE: the toaster from the attached boss sheet.
- pendulum_idle_1.png to pendulum_idle_2.png (2 files, 1024x1024) [B]: eyes forward; eyes down.
- pendulum_tell_1.png to pendulum_tell_2.png (2 files, 1024x1024) [B]: eyes narrowed, web taut; rod bent back.
- pendulum_drop.png (1024x1024) [B]: falling, web streaming up.
- pendulum_stuck.png (1024x1024) [B]: dented into the floor, coral bolt on top showing.
- pendulum_hurt.png (1024x1024) [B]: one eye out.
- pendulum_freed_1.png to pendulum_freed_2.png (2 files, 1024x1024) [C]: web gone, clean brass, no eyes; the same with a warm highlight.
- beetle_scuttle_1.png to beetle_scuttle_2.png (2 files, 384x320) [C]: two more leg steps.
- beetle_rear.png (384x320) [B]: up on his back foot, belly showing.
- crackle_friend_1.png to crackle_friend_2.png (2 files, 1024x1024) [C]: in full colour, no coral button, popping up with two slices raised; a nod. NO gloves.
The letter in brackets is our priority; ignore it.
```

### Batch 27: Act V: props, gun and painted rooms (30 drawings)

Attach: `Art/Reference/22-platform-kit-acts-iii-v.png`, `Art/Reference/20-throwables-pickups-prop-sheet.png`, `Art/Reference/09-act-v-key-art-attic.png`, `Art/Reference/14-texture-painted-paper.png`.  
Why: The clock kit, bell, springs and rooms are pack pictures, several close to a famous film's clock workshop.

```
Batch 27. Save into Art/Grok/batch27/. 30 files.
Objects inked, side view. Clock pieces carry tick marks only: NO numerals, the game adds them. ROOMS (act5_bg): PAINTED, no ink outline,
storm and dust, near black with one cold or one amber light. Plain machine shapes: no carved figures, no cuckoo clocks, no owls, no workshop.
Edges repeat left to right.
- spring_gun.png (240x140) [A]: a coiled brass hairspring as a slingshot, no paws.
- spring_gun_fire_1.png to spring_gun_fire_2.png (2 files, 240x140) [A]: stretched back; snapped.
- spring_gun_pickup.png (220x260) [A]: coiled asleep on a small gear, webbed.
- gear_slab_1.png to gear_slab_3.png (3 files, 1024x320) [A]: a gear seen edge-on as a platform: large, medium, small.
- iron_beam.png (1024x256) [A]: a riveted wood-and-iron beam, repeats left to right.
- coil_spring_1.png to coil_spring_2.png (2 files, 320x384) [A]: upright spring; squashed.
- bell_hammer_1.png to bell_hammer_4.png (4 files, 640x640) [A]: a bell with a striking hammer: rest, lifted, struck, ringing.
- moon_dial.png (512x512) [A]: a round brass dial with a plain coral moon, no face.
- clock_ring.png (1536x1536) [B]: a giant brass clock ring with tick marks, centre empty.
- wardrobe_1.png to wardrobe_2.png (2 files, 1280x1024) [B]: a heavy wardrobe lying on its back, doors shut; doors open.
- mousetrap_1.png to mousetrap_2.png (2 files, 768x384) [B]: set, with cheese; sprung.
- old_fan_1.png to old_fan_2.png (2 files, 512x512) [B]: an electric desk fan: still; spinning blur.
- horse_vane.png (512x640) [B]: an iron weathervane, a running horse.
- umbrella_bowl.png (1024x512) [C]: an open umbrella upside down.
- act5_bg_attic_1.png to act5_bg_attic_2.png (2 files, 2048x1152) [A]: attic roof beams and a round window in a storm; nearer trunks and sheets in shadow.
- act5_bg_clock_1.png to act5_bg_clock_2.png (2 files, 1152x2048) [A]: inside a huge clock going up, far; nearer wheels; both repeat top to bottom.
- act5_bg_sky.png (2048x1152) [A]: night sky over one dark roof line after rain.
- act5_bg_dawn.png (2048x1152) [C]: the same roof line at first light.
The letter in brackets is our priority; ignore it.
```

## Does this free us from the art pack?
For Levels 4 to 15, every pack picture named in `act2.md` to `act5.md` is replaced by a drawing above, or by this:

| Pack picture | Instead |
|---|---|
| Thread shots, wind streaks, drips, rain, flood, grey versions of rooms | drawn or graded by code |
| Chain, sponge, wash tub, tug, valve, pipes, joists, trunks, metronome | `Art/Reference/22-platform-kit-acts-iii-v.png` |
| Raft and floating pegs, carved shelf | wooden shelf of `Art/Reference/21-platform-kit-acts-i-ii.png` |
| Toast slices in Level 15 | the slice of Level 3 |
| Friends in Level 15 | the freed drawings of batches 15, 20, 23 and `crackle_friend` |
| Browser frames in `web-playtest/assets/art/acts/` (cut from the pack) | the boss batches |

**Not covered:** pictures already in Levels 1 to 3. `docs/production/artfix/catalogue.md` and `blueprint/release.md` say that kitten, bunny and moth frames and some rooms also come from the pack. If the owner does not clear the pack, those need their own order.

## Check before anything goes into the game
1. Count, names and sizes match the batch. 2. Lay frame 1 over frame 2: same scale, same ground line. 3. Look at it at 20% size on a dark wall: is the tell readable? 4. No gloves, no letters, no grey patches, no cut edges. 5. Ask of every boss: does it look like a known character? If yes, redraw. 6. Brothers: lay over `rider_run_1`: head size, both eyes, scarf.

## Choices made here
- Wanted: run while aiming, 4 frames per direction. Ordered as Bobbin-only layers for the 3 directions that exist on the ground (12 drawings), because `NOTE-hero-art.md` says not to order baked pairs again.
- "Gripping poses" ordered are wall, rope and hang only. Gun grips exist (batch 8).
- The Mangle and the Count follow our own sheets, not the pack figures the levels use as stand-ins. The story is the same.
- Hands: gloves on our older sheets become bare hands or mitts everywhere, as in the corrected style block.
- The grey, webbed look of a cursed boss is done by the game, so every boss is drawn in full colour.
