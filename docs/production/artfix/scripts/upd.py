p='/tmp/claude-0/s/310881475680/scratchpad/artfix/catalogue.md'
s=open(p).read()
R='/home/user/ButtonBobins/Art/Reference/'
def row(start,new):
    global s
    L=s.split('\n'); i=[n for n,l in enumerate(L) if l.startswith('| '+start)]; assert len(i)==1,start
    L[i[0]]=new; s='\n'.join(L)
row('Floor / counter','| Floor / counter | counter_strip (480x40) + code rects | REPO/Art/Reference/21-platform-kit-acts-i-ii.png long counter with drawers, about 1975x160 native | BEST: inked, flat, same design as shipped strip. Use instead of the 105 px pack 04 copy. Tile it; no colour rect under it. Key grey |')
row('Shelves / ledges','| Shelves / ledges | code + shelf_short | Ref 21 top row (long bracket shelf about 915x165, two short); same art at lower res in pack 04 | Excellent, high res |')
row('Platforms: cups','| Platforms: cups, saucers, rolling pin, grill, spools, pins | code | Ref 21 rows 2 and 4-5 (spoon, fork, cup, saucer, shaker, grill, rolling pin, spools, pins, pincushion, tape bridge, thread tightrope, pattern-paper floor); pack 04 act1 copper pot on chains = swing cup | Excellent. Hanging cups need a chain cut from the pot, or Ref 22 chain |')
row('Teapot raft, spout','| Teapot raft, spout, tea pool | code | Ref 22 metal basin with water (pool), tug boat (raft), steam geyser, long copper pipe (spout platform); Brewster for the teapot character | Good composite (recolour copper to china if wanted) |')
row('Seesaw spoon','| Seesaw spoon | code | Ref 21 spoon on tile block; or wpn_12 f1 | Excellent |')
row('Flour / sugar dune','| Flour / sugar dune | code | Ref 21 flour spill; wpn_09 f4 heap | Good |')
row('Rope wall','| Rope wall | code | Ref 22 chain, or rotate the Ref 21 thread line and tile | Fair; no thick rope |')
row('Tea pool, pour','| Pour stream | code | Ref 22 steam geyser; 14 mfx_04; 05 fx_06 | Partial: no liquid pour stream |')
row('Hazards: pour','| Hazards: flame, spikes, lid | code / none | Ref 21 burner flame, spike (thumbtack), hot iron; Ref 20 tin with lid; 14 prp_05 spring pad | Good. Keep the hazard outline option |')
row('Pickups','| Pickups | cog, ribbon, night-light art | Ref 20 heart bell, key, dispensers; Ref 12 checkpoint teacup, musical note; 05 fx_07, 14 mfx_05 for collect pops | Excellent (crop Ref 12 icons, labels are baked English) |')
row('Gun pickup','| Gun pickup | code mill tossed | 10 wpn_24 (thimble, pin, spool, key); Ref 20 dispensers (match tin, thimble cushion, soap dish, block wagon, cork tin) | Good, no pepper mill |')
row('HUD frame','| HUD frame / meters | rects | Ref 12 PURR METER (curled tail gauge, glowing segments), cog, ribbon; Ref 20 heart bell; Ref 14 paper panel; gilt frame (pack 08 p_act4_06) has a painted lantern scene inside that must be cut out | Purr meter exists: reveal its fill by masking. Plain bars/pips panel art: none |')
row('Boss Old Sack','| Boss Old Sack | code | Ref 22 patched cloth sack (top right, about 270x200, no face); add eyes/brows/mouth cut from Ref 27 bosses and gloves/shoes from enemy art | PARTIAL: a composite is possible, but it needs 2-3x upscale at boss size and new mood poses. Alternative: a boss with real art (Crackle) - design decision |')
row('Toothpick crossbow','| Toothpick crossbow | disc/none | bolt: Ref 21 pin or wpn_08 needle; gun: none (wpn_21 is a slingshot pose) | Bolt good, gun GAP |')
s=s.replace('## 4. No fitting art (say plainly)\n1. Old Sack boss (all moods).  2. Wooden Pepper Mill.  3. Clothes-peg crossbow.  4. Magnifying glass, firefly jar, hat-pin rod.  5. HUD meter bars/pips, pause icon, card button plates, results card.  6. Liquid pool surface (tea), pour stream.  7. Long teapot-spout platform.  8. Clean vertical rope/wall.  9. True dresser-drawer interior.',
'## 4. No fitting art (say plainly; checked against Ref 12, 19, 20, 21, 22, 27 and the pack)\n1. Wooden Pepper Mill (held gun).  2. Clothes-peg crossbow (gun).  3. Magnifying glass, firefly jar, hat-pin rod.  4. Ready-made Old Sack boss with face and moods (only a plain sack, Ref 22).  5. Pause icon, card button plates, results card, plain meter bars/pips.  6. Liquid pour stream.  7. Thick vertical rope.  8. Open-dresser-drawer interior.')
s=s.replace('## 6. Do not use / check','''## 6. Do not use / check
- The pack README itself describes its targets as "Cuphead-style", "Chip 'n' Dale" and "1940s Disney Pinocchio". Owner should review likeness before shipping pack art. (wpn_14 is solo Button and reads acceptably, slightly Chip-like.)
- White plumes (wpn_06, wpn_09 f4) break the "never pure white" rule: tint cream/aqua. Grey characters (fork, salt shaker, thimble knight, boiler; toasters/shears in Ref 27) clash with "grey is only the Hush": tint.''')
s+='''
## 7. Notes on sources and checks
- Ref 19 (enemy roster) and Ref 27 (Crackle, Snip & Snap, Mangle, Vox poses) are high-res, flat inked and closer to the kitten style than pack 11/12/15. Both unused in App; prefer them for new enemies/bosses.
- Fit check at game scale: SHEETS/fit_on_game_colours.png. Kittens are about 200 px tall at 190 px/KL. wpn_13 gun reads well in hand (needs about 110 px); npc_05 matches as inked but is furrier and more shaded than the kittens, fine as Mother (about 330 px, 1.1x of native); fx_05 button and wpn_09 cube read well.
- Provenance: web kit/act1 frames are size-consistent with crops of pack 01 (rider run 274x276 vs 272x273); other attributions are by eye, not pixel-verified.
- Bundled but drawn only inside baked composites or not at all: shelf_*, matchbox_broken, tin_cookie.
- Excluded from sheets: web-playtest/tests/screenshots, docs PDFs. ButtonBobbin/Game/GameScene.swift had an uncommitted edit by the other agent while I read it.
- Sheets: repo_reference, repo_gen_button, repo_web_{root,act1,acts,kit}, app_level1_art_1-2, app_level1_baked_1-3, pack_01..15, pack_04_filtered_and_fg, cut_*_transparent, mag_*_cut, ref_*_full, shot_*, fit_on_game_colours, fullsize_platforms, fullsize_checks (all .png in SHEETS).
'''
open(p,'w').write(s)
