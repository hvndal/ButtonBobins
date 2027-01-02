"""Builds ../grok-order-2.md from one table, so names, counts and totals always agree. Run: python3 synth/order.py"""
import os,subprocess,collections,sys
REPO='/home/user/ButtonBobins'; R='Art/Reference/'; G7='Art/Grok/batch7/'; G8='Art/Grok/batch8/'
MS=R+'15-brothers-model-sheet-v2.png'; R19=R+'19-enemy-roster-sheet.png'; R20=R+'20-throwables-pickups-prop-sheet.png'
R21=R+'21-platform-kit-acts-i-ii.png'; R22=R+'22-platform-kit-acts-iii-v.png'; R27=R+'27-boss-pose-sheet.png'; R3=R+'03-count-cobweb.png'
# row: (name, frames, w, h, priority, text). frames>0 and name without digit -> name_1..n ; frames==1 -> name
# priority A: today's only picture is from Art/Pack. B: a repo picture exists but is too small or has too few poses. C: smoother or nicer.
B=[]
def batch(title,refs,intro,rows,why): B.append(dict(title=title,refs=refs,intro=intro,rows=rows,why=why))

batch('The brothers, only what no layer covers',[MS,G7+'button_run_1.png',G7+'button_rise.png',G8+'bobbin_aim_fwd.png',G8+'bobbin_flutter_aim_fwd.png'],
'''Separate layers, never the two kittens in one picture. Same size, faces and ink as the attached frames.
button_*: BUTTON ALONE, his back empty. bobbin_*: BOBBIN ALONE, no gun in the picture. Bobbin riding: his seat at x = 150,
y = 300 of a 384x384 canvas in every frame. Button: 512x512, paws on a ground line at y = 470 unless he hangs or climbs.
Where a pose goes up a wall or a rope, the wall or rope itself is NOT drawn.''',[
('bobbin_ride_fwd',4,384,384,'C','both fists level in front, as the attached aim picture; four beats of a gallop: seat low with ears down, rising, seat high with ears up, falling. Scarf and ears trail behind'),
('bobbin_ride_upfwd',4,384,384,'C','the same four beats, fists forward and up at 55 degrees'),
('bobbin_ride_up',4,384,384,'C','the same four beats, fists straight up, head tipped back'),
('button_cling',4,512,512,'B','climbing straight up a wall on the right, belly to the wall, claws out: four-frame scramble, paws alternate'),
('button_wallslide',1,512,512,'B','sliding down the same wall, claws dragging, looking down'),
('button_wallkick',1,512,512,'B','pushing off the wall to the left with both hind legs'),
('button_hang',2,512,512,'B','hanging by both front paws from something above, legs loose; two sways'),
('button_rope',4,512,512,'B','climbing up hand over hand on an invisible vertical rope in front of his chest, four-frame loop'),
('button_mantle',2,512,512,'C','hauling himself over a ledge: elbows on top; one hind leg up'),
('button_toss',3,512,512,'B','on his hind legs, crouched with front paws cupped; throwing straight up; looking up with arms raised'),
('button_solo_dash',3,512,512,'B','headbutt dash alone: wind-up, full stretch head first, skid'),
('button_solo_duck',1,512,512,'B','pressed flat, ears down, nobody on his back'),
('button_solo_hurt',1,512,512,'B','knocked back, eyes wide'),
('button_look_back',1,512,512,'C','standing, head turned to his own empty back. Quiet, no tears'),
('bobbin_tailspin',4,384,384,'B','spinning sideways like a top, body level, tail as the blade; four turns'),
('bobbin_cape',3,384,384,'C','standing in a small ragged purple cape, unimpressed; grabbing its collar; flinging it off'),
('bobbin_asleep',2,384,384,'C','curled up asleep round nothing, two breaths')],
'Batches 7 and 8 already supply Button running (4), Bobbin aiming in 5 directions and flying. Those are not ordered again. The run while aiming is Button\'s 4 run frames under these ride frames. On the ground the engine aims only level, up-forward and up, so 3 directions x 4 frames is the full set; the two downward aims exist only in the air and are delivered')

batch('Act II: Snip and Snap',[R27,R21,R20],
'''Second row of the attached boss sheet: two halves of one pair of shears, brothers who cannot stand each other. SNIP is the blue
handle and clenched teeth, SNAP the green handle and black moustache. Draw each twin ALONE as one blade, one handle and his
face on the blade. NO arms, NO hands, NO gloves, NO shoes: he stands on his handle ring. Steel is warm mid-grey with cream light.
1024x1024, handle ring on a ground line at y = 940. Facing right. Cold, sharp, really dangerous, not silly.''',
[(f'{t}_{n}',c,1024,1024,p,d) for t in('snip','snap') for n,c,p,d in[
 ('idle',3,'B','standing, glaring; three small breaths for a loop'),('hop',2,'B','squashed before a hop; stretched in the air'),
 ('tell',2,'B','leaning back, blade drawn up, eyes narrowed; held one notch further'),('jab',2,'B','blade tip thrust level to the right; the same with a bend from speed'),
 ('cut',2,'B','bent over, blade edge flat along the floor; moved half a body on'),('cross',2,'B','leaning in from the side for an X: blade high; blade closing low'),
 ('hurt',1,'B','flinch, one eye shut'),('freed',1,'C','upright, tired, almost polite')]]+[
('twins_wheel',2,1024,1024,'B','both twins locked at the screw into one wheel, blades and rings as spokes, faces furious; the second turned 22 degrees'),
('snap_shield',1,1024,1024,'B','Snap opened wide and low like an awning over an empty space, looking up, braced'),
('twins_argue',1,1024,1024,'C','blade to blade, shouting past each other'),('twins_shake',1,1024,1024,'C','handle rings hooked together like a handshake, both looking away'),
('twins_taunt',2,1024,1024,'C','leaning on each other, bored; one polishing the other\'s blade')],
'The sheet drawing is about 1.7x too small for the fight and has one attack pose for nine attacks')

batch('Act II: Madame Pincushion and the Dress Form',[R21,R27,R19,'Art/Grok/batch6/prop_dressmaker_form.png'],
'''MADAME PINCUSHION, a new character in the style of the attached sheets: a round deep-red velvet pincushion as head and body in one,
pearl and brass pins standing up like a crown, a monocle on a chain, heavy lids, a small tight mouth, thin plum arms and legs, button
boots, a short dusty-rose cape, a lace collar. Bare plum hands. No glamour pose. Grand, bored and mean.
768x768, boots on y = 720. THE DRESS FORM: the attached dressmaker's form, NO face ever, a small coral stitched heart on the chest.
768x1152, feet of the stand on y = 1100.''',[
('pin_idle',3,768,768,'A','standing, fan-slow breathing'),('pin_swell',2,768,768,'A','breathing in, cheeks and body swelling; at bursting point with pins bristling'),
('pin_fire',2,768,768,'A','pins just gone, body snapped flat; recovering'),('pin_yoyo',2,768,768,'A','a strawberry-shaped needle case on a thread swung back; let go at arm\'s length (thread drawn by the game)'),
('pin_hop_up',2,768,768,'A','gathered skirts before a hop; in the air'),('pin_tuck',2,768,768,'A','lace collar flying off, arms and legs pulling in; fully tucked'),
('pin_ball',2,512,512,'A','only the ball: pins, half a monocle, one open eye; the second turned 45 degrees'),('pin_dizzy',1,768,768,'A','sitting, pins askew'),
('pin_sneeze',2,768,768,'A','about to sneeze; sneezing'),('pin_hurt',1,768,768,'A','flinch, monocle loose'),('pin_freed_bow',2,768,768,'C','a short curtsy; a needle and thread mending her own lace'),
('form_turn',4,768,1152,'B','the form seen from the front, turned 45, from the side, from the back, for a spin'),('form_coil',2,768,1152,'B','shoulder twisted down and back; hip twisted back'),
('form_hurt',1,768,1152,'B','rocked back on one foot of the stand'),('form_freed',2,768,1152,'C','wooden knob head on backwards; a small bow of the whole stand')],
'Madame exists only in small web frames cut from the pack, so none is attached. The Form is one drawing')

batch('Act II: small things and painted rooms',[R19,R21,R+'06-act-ii-key-art-sewing-room.png',R20,R+'14-texture-painted-paper.png'],
'''Objects: inked like the attached sheets, strict side view. ROOMS (names starting act2_bg): PAINTED, no ink outline, 1930s gouache,
night, one warm lamp, deep indigo shadow, nothing readable as a face, darker and duller than anything inked; edges repeat left to right.
No storybook village, no puppets, no cuckoo clocks.''',[
('hedgehog_walk',2,384,320,'C','the attached pin hedgehog, quills down, two more steps'),('hedgehog_hurt',1,384,320,'C','rolled on his back'),
('flat_iron',1,1280,640,'B','a heavy flat iron seen from the side, resting on its heel, hot rim along the sole'),('needle_hammer',1,256,1024,'B','a thick sewing-machine needle in its clamp, pointing down'),
('cloth_stack',2,768,384,'A','a neat stack of folded cloth; the same with a sagging top'),('button_stack',3,256,512,'A','stacks of 4, 6 and 8 sewing buttons'),
('thread_gun',1,240,140,'B','a thread spool with a needle as its barrel, muzzle right, held object, no paws'),('thread_gun_fire',2,240,140,'B','the same, thread whipping off the spool, two beats'),('thread_gun_pickup',1,220,260,'B','the same standing on a small case, wrapped in web'),
('hush_tendril',3,1024,512,'A','THE HUSH, used in every level: low creeping grey fog with slow finger shapes, flat and dry like dust, no face; three steps of a loop. Here grey is right'),('web_sheet',2,768,768,'A','a pale dusty cream cobweb filling the canvas; the same torn in two halves'),('desk_lamp',1,512,768,'A','a mustard enamel work lamp with a bent neck, off'),
('act2_bg_far',1,2048,1152,'A','a sewing room at night seen from a table top, tall window'),('act2_bg_table',1,2048,1152,'A','the far edge of the sewing table: boxes, shears in shadow, lamp glow'),
('act2_bg_tin',1,2048,1152,'A','inside a big button tin, dented walls, a slit of light'),('act2_bg_rack',1,1152,2048,'A','a tall thread rack; this one repeats top to bottom, not left to right'),
('act2_bg_machine',1,1152,2048,'A','the back of a black sewing machine, wheels and belt, going up; repeats top to bottom')],
'Backdrops today are 960 px pack plates, stretched 2x or more')

batch('Act III: Captain Loofah and crew',[R22,R19,R27],
'''New characters in the style of the attached sheets. CAPTAIN LOOFAH: an old riveted copper water heater, tall and narrow, standing in
water; two round glass gauges as eyes (needles as pupils), a dripping tap as the nose, tinted coral; a flat worn captain's cap; six
short bent copper pipes as feet and two long flexible pipes as arms, ending in plain open pipe mouths: NO hands. One arm has a long dried loofah
tied to it as a club. Green copper stains. Patient, cold, seen worse. 1024x1024, pipe feet on y = 960.''',[
('captain_idle',3,1024,1024,'A','standing, steam breath, three frames'),('captain_swell',2,1024,1024,'A','sides bulging like cheeks; more'),('captain_spit',2,1024,1024,'A','tap open, recoil; settling'),
('captain_club_up',2,1024,1024,'A','loofah arm lifted; highest point, lean back'),('captain_club',3,1024,1024,'A','the sweep low along the floor: start, middle, end'),('captain_lean',2,1024,1024,'A','tilting to push a wave; tilted far'),
('captain_sink',2,1024,1024,'A','half under, only eyes and cap up; only the cap'),('captain_rise',2,1024,1024,'A','bursting up, water running off; full height, arms wide'),('captain_spin',4,1024,1024,'A','spinning on the spot with the club straight out, four turns'),
('captain_lather',1,1024,1024,'A','whole face in pale aqua lather'),('captain_hurt',1,1024,1024,'A','dented, one gauge needle swinging'),('captain_freed',3,1024,1024,'C','cap in a pipe, looking into it; putting it on; calm, shiny copper'),
('mate_idle',1,512,512,'A','FIRST MATE: a low rusty iron crab made of pipe fittings and bolts, a spanner held in one claw, no gloves, no boots'),('mate_run',2,512,512,'A','two steps'),('mate_swing',3,512,512,'A','spanner back; sweep; end'),('mate_hurt',1,512,512,'A','on his back'),
('quack_swim',2,768,640,'A','ADMIRAL QUACK: a worn bath duck in dull mustard rubber, strict side view, a FLAT level back for two kittens to stand on, half-shut painted eyes, no arms, no grin; two bobs'),('quack_look',1,768,640,'A','the same, head turned to the viewer'),('quack_splash',1,768,640,'A','tail end lifted by a wave'),
('hose_eel_swim',3,640,320,'A','HOSE EEL: a length of old ribbed washing-machine hose alive, a brass nozzle as its head with two mean slit eyes, inside of the nozzle coral; no arms; three waves, only the back above water'),('hose_eel_rear',1,640,640,'A','reared up, nozzle closed'),('hose_eel_bite',1,640,640,'A','nozzle split open like jaws'),
('silverfish_run',2,384,256,'C','two more leg steps for the attached silverfish, eyelids half down'),('croc_mid',1,512,384,'C','the attached clothespin crocodile, jaws half open'),('croc_chew',1,512,384,'C','jaws jammed on something not drawn')],
'The Captain, First Mate and Quack exist only in the pack, with boots and white gloves')

batch('Act III: the Silverfish Queen, as parts',[R19,R22],
'''She is assembled by the game from parts, so every part is complete with its own closed outline and a clean round overlap. A huge, old
silverfish: blue-black armour, long feelers, narrow pale eyes. Not cute, no smile, no crown. 768x768 each, centred. Coral only on the belly.''',[
('queen_head_shut',1,768,768,'B','side view, eyes almost shut'),('queen_head_open',1,768,768,'B','eyes open to slits, feelers forward'),('queen_head_bite',1,768,768,'B','jaws apart'),('queen_head_hurt',1,768,768,'B','turned away from light'),
('queen_plate',3,512,512,'B','back armour plate large, medium, small'),('queen_belly',2,512,512,'B','coral-tinted belly plate large and small'),('queen_leg',3,256,384,'B','one jointed leg: forward, middle, back'),('queen_tail',2,768,384,'B','three-pronged tail still; flicking'),
('queen_freed_head',1,768,768,'C','the same head in mother-of-pearl, calm, looking past us'),('queen_freed_plate',1,512,512,'C','the large plate in mother-of-pearl')],
'Today one small silverfish drawing is stretched; the neck seam shows and she has round friendly eyes')

batch('Act III: the Mangle',[R27,R22],
'''Third row of the attached boss sheet: a hand-cranked wringer on a blue riveted tub, eyes on the iron frame, mouth = the gap with two
wooden rollers, brass crank on the right. Same machine, two changes: NO gloves, his arms are black hoses ending in plain
blue rubber mitts; heavier, wetter, more threat. Crank handle tinted coral. 1280x1280, feet on y = 1200.''',[
('mangle_idle',3,1280,1280,'B','breathing, rollers turning a little'),('mangle_slap_tell',1,1280,1280,'B','one mitt raised high'),('mangle_slap',2,1280,1280,'B','mitt sweeping low; end of the sweep'),
('mangle_spit_tell',1,1280,1280,'B','cheeks of the frame full of suds'),('mangle_spit',2,1280,1280,'B','mouth open, recoil; drooling after'),('mangle_hose',3,1280,1280,'B','holding a hose nozzle: aiming left, aiming right, a nozzle in each mitt'),
('mangle_change',3,1280,1280,'B','lid flips: eyes shut; frame half turned; rollers now big and in front'),('mangle_crank',4,1280,1280,'B','his own mitt turning the crank, four positions'),('mangle_pull',2,1280,1280,'B','mouth wide, rollers spinning, leaning in'),
('mangle_shirt',2,1280,1280,'B','feeding a wet shirt in; flat shirt shooting out of the far side (shirt cut at the edge)'),('mangle_reverse',2,1280,1280,'B','crank jammed back, rivets glowing; cheeks blown outward'),('mangle_choke',1,1280,1280,'B','mouth stuffed with pale aqua suds, eyes watering'),
('mangle_hurt',2,1280,1280,'B','flinch left, flinch right'),('mangle_freed',3,1280,1280,'C','wringing a sheet; a coloured sheet over his eyes; the sheet stays, mitts folded')],
'The level uses two pack bodies that do not match each other. Our own sheet has the right character in three small poses')

batch('Act III: guns, water and painted rooms',[R22,R20,R+'07-act-iii-key-art-waterworks.png',R+'14-texture-painted-paper.png'],
'''Objects inked, side view. Water, suds and steam are pale aqua (#a9d8d0), never white. Held guns: no paws, muzzle to the right.
ROOMS (act3_bg): PAINTED, no ink outline, moonlight through a wet window, very dark, edges repeat left to right.''',[
('soap_gun',1,240,140,'B','a brass tap handle gripping a worn bar of soap'),('soap_gun_fire',2,240,140,'B','spring back after the throw; a new bar sliding in'),('soap_gun_pickup',1,220,260,'B','asleep in a webbed soap dish'),
('match_gun',1,240,140,'A','one long kitchen match held like a torch, unlit'),('match_gun_lit',2,240,140,'A','lit, two flames'),('match_gun_pickup',1,220,260,'A','in an iron match-safe, webbed'),('match_flame',3,768,320,'A','a solid flat tongue of flame streaming right, three-frame loop'),
('oil_lamp',3,256,384,'A','small brass wall lamp: out, lit, lit flicker'),('water_dome',2,512,320,'A','a taut dome of water from the side; squashed'),('water_splash',4,512,512,'A','crown splash: start, full, falling, ring'),('bubble',2,384,384,'A','one big soap bubble, pale aqua rim; bursting'),('steam_puff',4,384,512,'A','a rising puff, four steps'),
('tile_ledge',1,1024,256,'A','a glazed tile ledge, chipped edge, repeats left to right'),('brass_rail',1,1024,192,'A','a brass towel rail on two brackets'),('drain_grate',1,512,256,'A','a round drain grate seen from the side'),
('mother_asleep',2,1024,512,'A','a large, real-sized tabby mother cat asleep, nose to tail, two breaths; calm, natural, no clothes'),
('act3_bg_bath',2,2048,1152,'A','bathroom at night from inside the tub: far wall with window; nearer tub wall with taps in shadow'),('act3_bg_under',1,2048,1152,'A','under water, green dark, one shaft of moonlight'),
('act3_bg_pipes',2,1152,2048,'A','inside the plumbing going up, far; boiler grate glow, nearer; both repeat top to bottom'),('act3_bg_laundry',1,2048,1152,'A','a laundry with hanging sheets, a broom nobody holds')],
'Lamp, match, splash, steam, mother and every room here are pack pictures')

batch('Act IV: soldiers, Tempo and Jack',[R19,R22,R27],
'''TIN SOLDIER and BUGLER: exactly the attached ones. TEMPO: the attached wooden metronome as a giant, NO face, one coral web button on
the door; parts are separate so the game can swing them. JACK SPRANG: the attached jack-in-the-box, made eerie: rust, mustard and
bone instead of bright red, yellow and blue, no red ball nose, small pupils, a smile that never changes, NO gloves (bare wooden hands).
1024x1024, box on y = 960.''',[
('soldier_march',2,384,512,'C','one foot up with the base tilted left, then right'),('soldier_sit',1,384,512,'C','sitting down hard, key stopped'),('soldier_salute',1,384,512,'C','sitting and saluting'),('soldier_hurt',1,384,512,'C','spinning, hat off'),('bugler_slump',1,512,640,'B','leaning on his bugle, key toward us'),
('tempo_body',1,1024,1280,'B','the wooden case, door open on the dark works, no rod'),('tempo_rod',1,128,1280,'B','the steel rod alone, upright'),('tempo_weight',1,320,256,'B','the brass weight alone'),('tempo_web',1,1024,1280,'B','only the pale web that binds the case'),('tempo_freed',1,1024,1280,'C','the clean case, door shut, polished'),
('jack_box',3,1024,1024,'A','closed; lid a finger open; lid fully open and empty'),('jack_peek',2,1024,1024,'A','only eyes above the rim; eyes moved'),('jack_up',3,1024,1024,'A','springing out: squashed, stretched, upright'),('jack_idle',3,1024,1024,'A','swaying on the spring, smile fixed'),
('jack_punch',3,1024,1024,'A','folded back; arm and spring shot out level; spring hanging long'),('jack_leap',3,1024,1024,'A','crouched on his lid; in the air with the box closed under him; clinging to a wall'),('jack_toss',3,1024,1024,'A','weighing two toy blocks; arms back; thrown'),
('jack_limp',2,1024,1024,'A','hanging out of the box, brass winding key on its side showing; swaying'),('jack_hurt',1,1024,1024,'A','head knocked sideways, same smile'),('jack_jammed',1,1024,1024,'A','closed box bulging, a cork stuck in the lid'),('jack_freed',3,1024,1024,'C','a small stiff bow; folding himself away; holding the lid up with one hand')],
'Jack is a pack figure in party colours; Tempo is enlarged 3x')

batch('Act IV: Maestro Vox',[R27,R22],
'''Bottom row of the attached boss sheet: a gramophone with his face in the brass horn, tailcoat over the cabinet, baton, coral
button on the box. Same man, but his hands are bare and black like his arms, NO gloves. A vain, furious conductor; real menace.
The tone arm is NOT drawn (separate part). Facing LEFT, as on the sheet. 1280x1280, cabinet on y = 1220.''',[
('vox_idle',4,1280,1280,'B','beating slow time with the baton, four positions'),('vox_ring_tell',2,1280,1280,'B','horn swelling; lips pursed'),('vox_ring',2,1280,1280,'B','horn wide open, shouting; horn snapping back'),('vox_flick',2,1280,1280,'B','free hand low; flicked up'),
('vox_breath',2,1280,1280,'B','breath in, cheeks out; held, trembling'),('vox_long_note',1,1280,1280,'B','one steady note, eyes shut'),('vox_inhale',3,1280,1280,'B','horn narrowing and sucking in, coat tails pulled forward, three steps'),('vox_blast',2,1280,1280,'B','full roar leaning in; recoil'),
('vox_chew',3,1280,1280,'B','chewing something, suspicious; grin; about to spit'),('vox_spit',1,1280,1280,'B','spitting'),('vox_corked',2,1280,1280,'B','horn plugged, eyes bulging; pulling at it'),('vox_hurt',2,1280,1280,'B','flinch; horn dented'),
('vox_taunt',2,1280,1280,'C','checking a pocket watch; turning his back'),('vox_freed',3,1280,1280,'C','brow smooth, conducting softly; eyes closing; asleep, horn drooped'),('vox_tonearm',1,640,256,'B','the brass tone arm alone with a coral-stitched needle shoe')],
'Three small drawings for nine attacks; enlarged 2.2x')

batch('Act IV: props and painted rooms',[R22,R20,R+'08-act-iv-key-art-parlour.png',R+'14-texture-painted-paper.png',R3],
'''Objects inked, side view. ROOMS (act4_bg): PAINTED, no ink outline, a cold parlour after midnight, one lamp far off, long shadows,
burgundy and brown, no toys with faces; edges repeat left to right.''',[
('book_row',2,1024,384,'A','a row of old books lying flat as a ledge, no titles; a tighter row'),('tin_drum',1,384,320,'A','a small tin drum with rope lacing'),('rocking_horse',1,768,640,'A','a plain worn wooden rocking horse, no rider, no smile'),('side_curtain',1,512,1152,'A','one heavy burgundy drape'),
('count_portrait',1,384,512,'C','an oval frame with an amateur brown painting of the attached Count, clearly painted by himself, lonely'),
('act4_bg_parlour',2,2048,1152,'A','far wall with fireplace and lamp; nearer piano and chair backs in shadow'),('act4_bg_lid',1,2048,1152,'A','inside a grand piano: strings and hammers out of focus, a crack of amber light'),
('act4_bg_shelf',2,1152,2048,'A','a tall toy shelf at night, far; nearer shelf side; both repeat top to bottom'),('act4_bg_doll',1,2048,1152,'A','a doll\'s house room, rose and teal wallpaper worn through, one warm light'),('act4_bg_sideboard',1,2048,1152,'A','behind the gramophone: sideboard, pelmet, dark above')],
'All of these are pack pictures today')

batch('Act V: Count Cobweb',[R3,R27,R22],
'''The attached model sheet IS the character: same fur, cork top hat with burgundy ribbon and key, monocle, torn purple cape with burgundy
lining, spats and black shoes. One change: NO gloves, his hands are the same black as his legs. A polite villain who means it: dry, elegant,
dangerous, never goofy. One villain, two fights. The blade is a slim brass clock hand. 1024x1024, shoes on y = 960.''',[
('count_idle',3,1024,1024,'B','hands behind his back, weight shifting'),('count_walk',4,1024,1024,'B','measured walk, four steps'),('count_bow',3,1024,1024,'B','hat off; full bow; rising with one eye on us'),('count_lunge_tell',1,1024,1024,'B','blade drawn back to his ear'),('count_lunge',2,1024,1024,'B','full fencing lunge; holding it'),
('count_flourish',4,1024,1024,'B','blade high; cut; blade low; cut'),('count_cape_tell',1,1024,1024,'B','cape gathered in one fist'),('count_cape',3,1024,1024,'B','cape sweeping: opening, covering him completely, closing'),('count_spin',4,1024,1024,'B','waltz turn, four quarters, cape out'),
('count_spit_tell',1,1024,1024,'B','cheeks puffed'),('count_spit',1,1024,1024,'B','web spat, head forward'),('count_hang',2,1024,1024,'B','hanging from a thread by one leg, upright, two sways (thread not drawn)'),('count_drop',2,1024,1024,'B','dropping fangs first; stuck in the floor, annoyed'),('count_snip',2,1024,1024,'B','two front legs raised like shears; closed'),
('count_bow_down',1,1024,1024,'B','bowing upside down'),('count_breath',3,1024,1024,'B','long breath in, two steps; breathing out'),('count_key',3,1024,1024,'B','brass key drawn back behind his hat; swiped; held out flat'),('count_stamp',2,1024,1024,'B','front feet up; stamped'),('count_whip',3,1024,1024,'B','thread coiled over his head; first lash; second (thread not drawn)'),
('count_monocle',2,1024,1024,'B','monocle popping out; groping for it'),('count_burn',1,1024,1024,'C','cape hem smoking, beating it'),('count_hurt',2,1024,1024,'B','flinch; harder'),('count_take',2,1024,1024,'B','throwing a web bundle over his shoulder; climbing away'),
('count_taunt',3,1024,1024,'C','three short bows: mocking, hurried, sincere'),('count_freed',3,1024,1024,'C','hat lifted, looking up; sitting alone in a patch of light; hat down over his eyes, at rest')],
'The model sheet has three full poses for 23 attacks; the moving frames come from the pack at about 300 px')

batch('Act V: the Pendulum, beetles and old friends',[R22,R19,R27],
'''THE PENDULUM: the attached brass pendulum, enormous, bob wrapped in old web, two narrow eyes of light behind the strands, no mouth.
Only the bob and a stub of rod, centred, 1024x1024. BEETLE: the attached wind-up beetle. CRACKLE: the toaster from the attached boss sheet.''',[
('pendulum_idle',2,1024,1024,'B','eyes forward; eyes down'),('pendulum_tell',2,1024,1024,'B','eyes narrowed, web taut; rod bent back'),('pendulum_drop',1,1024,1024,'B','falling, web streaming up'),('pendulum_stuck',1,1024,1024,'B','dented into the floor, coral bolt on top showing'),('pendulum_hurt',1,1024,1024,'B','one eye out'),('pendulum_freed',2,1024,1024,'C','web gone, clean brass, no eyes; the same with a warm highlight'),
('beetle_scuttle',2,384,320,'C','two more leg steps'),('beetle_rear',1,384,320,'B','up on his back foot, belly showing'),('crackle_friend',2,1024,1024,'C','in full colour, no coral button, popping up with two slices raised; a nod. NO gloves')],
'Snip, Snap, the Mangle and Vox return in their freed drawings above, so only Crackle is missing')

batch('Act V: props, gun and painted rooms',[R22,R20,R+'09-act-v-key-art-attic.png',R+'14-texture-painted-paper.png'],
'''Objects inked, side view. Clock pieces carry tick marks only: NO numerals, the game adds them. ROOMS (act5_bg): PAINTED, no ink outline,
storm and dust, near black with one cold or one amber light. Plain machine shapes: no carved figures, no cuckoo clocks, no owls, no workshop.
Edges repeat left to right.''',[
('spring_gun',1,240,140,'A','a coiled brass hairspring as a slingshot, no paws'),('spring_gun_fire',2,240,140,'A','stretched back; snapped'),('spring_gun_pickup',1,220,260,'A','coiled asleep on a small gear, webbed'),
('gear_slab',3,1024,320,'A','a gear seen edge-on as a platform: large, medium, small'),('iron_beam',1,1024,256,'A','a riveted wood-and-iron beam, repeats left to right'),('coil_spring',2,320,384,'A','upright spring; squashed'),('bell_hammer',4,640,640,'A','a bell with a striking hammer: rest, lifted, struck, ringing'),('moon_dial',1,512,512,'A','a round brass dial with a plain coral moon, no face'),('clock_ring',1,1536,1536,'B','a giant brass clock ring with tick marks, centre empty'),
('wardrobe',2,1280,1024,'B','a heavy wardrobe lying on its back, doors shut; doors open'),('mousetrap',2,768,384,'B','set, with cheese; sprung'),('old_fan',2,512,512,'B','an electric desk fan: still; spinning blur'),('horse_vane',1,512,640,'B','an iron weathervane, a running horse'),('umbrella_bowl',1,1024,512,'C','an open umbrella upside down'),
('act5_bg_attic',2,2048,1152,'A','attic roof beams and a round window in a storm; nearer trunks and sheets in shadow'),('act5_bg_clock',2,1152,2048,'A','inside a huge clock going up, far; nearer wheels; both repeat top to bottom'),('act5_bg_sky',1,2048,1152,'A','night sky over one dark roof line after rain'),('act5_bg_dawn',1,2048,1152,'C','the same roof line at first light')],
'The clock kit, bell, springs and rooms are pack pictures, several close to a famous film\'s clock workshop')

START=14
def names(r):
    n,c,*_=r
    return [n] if c==1 else [f'{n}_{i}' for i in range(1,c+1)]
tot=0; pr=collections.Counter(); seen=set(); old=set()
for ref in('HEAD','origin/cursor/grok-order-2-art-2907'):
    for p in subprocess.run(['git','-C',REPO,'ls-tree','-r','--name-only',ref],capture_output=True,text=True).stdout.split(): 
        if p.endswith(('.png','.webp')) and not p.startswith('docs/'): old.add(os.path.splitext(os.path.basename(p))[0])
have=set(subprocess.run(['git','-C',REPO,'ls-tree','-r','--name-only','HEAD'],capture_output=True,text=True).stdout.split())|set(subprocess.run(['git','-C',REPO,'ls-tree','-r','--name-only','origin/cursor/grok-order-2-art-2907'],capture_output=True,text=True).stdout.split())
grok6=set(subprocess.run(['git','-C',REPO,'ls-tree','-r','--name-only','3e6c062'],capture_output=True,text=True).stdout.split())
for b in B:
    b['n']=0
    assert len(b['refs'])<=5
    for f in b['refs']: assert f in have or f in grok6,('no such ref',f)
    for r in b['rows']:
        for n in names(r):
            assert n not in seen,('twice',n); seen.add(n)
            if n in old: print('EXISTS',n); sys.exitcode=1
        b['n']+=r[1]; pr[r[4]]+=r[1]; b.setdefault('pr',collections.Counter())[r[4]]+=r[1]
    tot+=b['n']
acts=[('The brothers',B[:1]),('Act II',B[1:4]),('Act III',B[4:8]),('Act IV',B[8:11]),('Act V',B[11:])]
style=open('/tmp/claude-0/s/310881475680/scratchpad/acts/synth/style.txt').read().strip()
o=[]; w=o.append
w(f'# Grok order 2, Acts II to V ({tot} drawings, batches {START} to {START+len(B)-1})\n')
w('**On hold. Send it when Grok has room again** (owner, 2 January 2027: code first, drawings later, as needed). Nothing in `BUILD.md` waits for a single picture here: every level is built from existing art, and a new picture replaces an old one by name.\n')
w('## Which to send first\n')
w('| Priority | Drawings | What it is |\n|---|---|---|')
w(f"| A | {pr['A']} | Today's picture comes only from the art pack, whose own read-me names other studios' films and games as its target and whose rights are open. Needed before release unless the owner clears the pack |")
w(f"| B | {pr['B']} | We have our own picture, but it is too small for the screen or has too few poses for the attacks |")
w(f"| C | {pr['C']} | Smoother motion, endings and small gags |\n")
w('| Part | Batches | Drawings | A | B | C |\n|---|---|---|---|---|---|')
i=START
for a,bs in acts:
    c=sum((b['pr'] for b in bs),collections.Counter()); w(f"| {a} | {i} to {i+len(bs)-1} | {sum(b['n'] for b in bs)} | {c['A']} | {c['B']} | {c['C']} |" if len(bs)>1 else f"| {a} | {i} | {bs[0]['n']} | {c['A']} | {c['B']} | {c['C']} |"); i+=len(bs)
w(f"| **Total** | | **{tot}** | {pr['A']} | {pr['B']} | {pr['C']} |\n")
w('''Best first test: batch 15 (Snip and Snap) or 25 (the Count), three drawings only, checked against the sheet before the rest.

**Not ordered, because we have it:** Button running and jumping alone, Bobbin aiming in 5 directions and flying (batches 7, 8); guns of batch 6; cogs, lights, ribbons, bunnies, ushers; everything on the reference sheets that is big enough. Weapon levels 2 and 3 of the nine new guns: until someone draws them, brass and gold tints, a larger flash and a longer trail by code; about 2 more drawings a gun. Batches 12 and 13 (`docs/production/rig/INTEGRATE.md`) are separate and still open.

**How to send:** paste the style block once per Grok chat, then one batch. Attach only the files listed for that batch. **Never attach anything from `Art/Pack`.** The style block is the one from `grokbot-art-prompts.md` in the corrected form of order 2-fixes (the first version gave side-on heads, a pink bow and gloves), adapted for these acts: midnight mood, boss and room rules added, the kittens\' grin and some kitten-only lines taken out. Batch 6 pictures used as references are on branch `cursor/grok-art-order-0a5a` (commit 3e6c062), batches 7 and 8 on `cursor/grok-order-2-art-2907`. Canvas sizes are about 1.25x the size on a 1080-high screen, so they stay sharp on the largest iPhone; if Grok cannot make a size, same shape and at least the same height.

## Paste this first
''')
w('```\n'+style+'\n```\n')
i=START
for a,bs in acts:
    w(f'## {a}\n')
    for b in bs:
        w(f"### Batch {i}: {b['title']} ({b['n']} drawings)\n"); w('Attach: '+', '.join(f'`{f}`' for f in b['refs'])+'.  '); w('Why: '+b['why']+'.\n')
        w('```'); w(f"Batch {i}. Save into Art/Grok/batch{i}/. {b['n']} files."); w(b['intro'])
        for r in b['rows']:
            n,c,W,H,p,t=r
            w(f"- {n}.png ({W}x{H}) [{p}]: {t}." if c==1 else f"- {n}_1.png to {n}_{c}.png ({c} files, {W}x{H}) [{p}]: {t}.")
        w('The letter in brackets is our priority; ignore it.'); w('```\n'); i+=1
w('''## Does this free us from the art pack?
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
''')
open('/tmp/claude-0/s/310881475680/scratchpad/acts/grok-order-2.md','w').write('\n'.join(o))
print(tot,dict(pr),[(START+k,b['title'],b['n']) for k,b in enumerate(B)]); print([ (a,sum(b['n'] for b in bs)) for a,bs in acts])
