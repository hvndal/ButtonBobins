# Engine behaviour spec (browser build, commit a224185; game.js sha256 2d7fb989...f442d78)

Line refs are `web-playtest/game.js` unless named. Tuning keys are `tuning/tuning.json` (identical to web-playtest/tuning.js except the `_about` text). Test vectors: `vectors.json` beside this file.
The repo already has a Swift port in ButtonBobbin/Core (being edited by another agent while this was written; it was NOT audited here). Use these vectors to verify it.

## 0. Units, constants, conversions (84-152)
- Fixed step 120 Hz (`physics.fixedHz`), dt = 1/120. "Reference frames" (`*Frames` keys) are 60 Hz: rf(n)=round(n*2) (line 26).
- World unit KL. x right, y UP, player (x,y) = bottom-centre (feet). Velocities KL/s. PT = body.heightKL / v3.size.pairHeightPt = 1.35/250 = 0.0054 KL/pt.
- View height 5.832 KL (= 1080 pt); width = aspect * height (16:9 = 10.368 KL).
- Body 0.8 w x 1.35 h (solids, pickups, camera). Hurt box 70% x 85% = 0.56 x 1.1475, feet anchored; duck halves height. Pickup/trigger box 0.8 x 1.35 (ducked 0.675) (151-160, 491-494).
- EPS = 1e-6. Integrator: trapezoidal, pos += (vOld+vNew)*0.5*dt.
- All durations: round(seconds*120) whole steps. No randomness and no wall clock in the sim.

## 1. Step order
`step()` 2247 = stepTick() then commitFreeze() if a freeze was asked.
stepTick (2251-2338):
1. pause/clear screens: merge input only; pause edge toggles.
2. If freeze>0 and no card: freeze--, latch new button presses into fzEdge, return (no frame++).
3. mergeInputs (2044); pressed = mask & ~prevMask; Pause edge toggles and returns; card up -> cardStep and return.
4. frame++, simT=frame*dt. Pending tossed gun (`wake`) counts down; on 0 giveGun, freeze('pickup'), level onGunWake.
5. Derive edges: jumpP/H, specP, throwP/Held, swapP/H, purrP, downNow, downP (edge of Down).
6. slick=1, slow=1, sink=0. readStick (1708).
7. throwP && carrying -> throwCarried(dir); else throwP -> EX if frame-lastThrowP <= 30 and tryEX, else lastThrowP=frame.
8. setDownTick; if throwHeld tryFire.
9. updateEntities (1972: kind.step, box flight/carry/fall, ringF, hurtF, shove) ; drop old crumb fx.
10. purrTick; stepPlayer; carried object re-placed; bodyAttackTick; shotsTick; updateHush; touchEntities; updateRider; updateCamera.
11. finished pounce cleared; pounce tell.
12. y < -6 -> restoreCheckpoint('fall'); else clear if x>=lengthKL && y>=clearMinY (exitCards first).
13. level onStep.
Note: kinds set slick/slow during updateEntities (before stepPlayer) and they apply the same step.

stepPlayer (1719-1969) internal order: ride platform (dx/dy of rideEnt) -> refuse timer -> Purr Dash triggers -> swap -> special -> hbTick -> target speed vt -> jump starts -> pounce start -> hbZone (smash/shove before moving) -> horizontal speed and move -> side push-out -> x clamp >= 0.4 -> lunge frame spent/bonk -> airF++ -> vertical -> y collision -> land/pounce impact -> support check (walk off) -> apex -> wall contact -> lastGroundF.

## 2. Input (2044-2098; ButtonBobbin/Core/Input.swift mirrors it)
Bits: L1 R2 U4 D8 Jump16 Special32 Throw64 Swap128 Pause256 Purr512 AimLock1024 (line 172).
- Axis = max magnitude over devices; digital = +/-1. +axisY is DOWN.
- L/R bits if |x|>0.15 (`input.deadzone`). Down bit only from axisY >= 0.8 (`pounce.minDownStick`); never from a button bit.
- Up (without Throw) also sets Jump. throwDir: 1 lob if Up bit or axisY<=-0.8, 2 if Down, else 0.
- Replay log entry per step: [mask, axisX*1000, axisY*1000, dir]. A 60 Hz log is held 2 steps per entry (5091).
- inputSrc 'controller' (default) or 'touch' (after a touch press) changes coyote, buffer, plant auto-aim, auto-pounce.

## 3. Movement (readStick 1708, moveToward 1677)
- Stick Schmitt triggers: moving enters >0.15, leaves <0.10. Run enters |x| >= 22/64=0.34375, leaves <19/64=0.296875. Between: "plant" (stands, aims).
- Facing = stick sign while moving; frozen during headbutt, wall-kick lock, purr dash, aimLock.
- Duck: grounded && axisY>0.5 && no headbutt/pounce && not running.
- Run 520 pt/s = 2.808 KL/s; Bobbin leading x0.9 (2.527); times slow factor.
- Per-step rate: ground accel = RUN/10 steps (0.08 s=9.6 -> 10); ground decel RUN/7 (0.06 s); ground turn 2RUN/1 (turnS 0 -> 1 step, instant); air accel = ground accel*0.65; air turn 2RUN/12 (0.1 s); air release RUN/36 (0.3 s). slick multiplies ground rate (teacups 0.6 porcelain, butter 0.2).
- turnTo memo keeps the turn rate through zero. easeF (after headbutt/purr): rate=(|v|-|vt|)/easeF while same direction and faster than target.
- Footstep sound only: grounded, |vx|>2.5, every 16 steps.
- Side collision: overlap uses y open interval and x overlap; push to near face, zero inward vx. oneWay solids ignored from side and below. Left world edge x>=0.4.

## 4. Jump, coyote, buffer, gravity (takeoff 1595, 1766-1880)
- V0 = 1836 pt/s = 9.9144 KL/s. G_rise 5085 pt/s2 = 27.459; G_fall = 1.5x. Max fall 1900 pt/s=10.26; 2500=13.5 while axisY>0.5 (pounce needs >=0.8).
- Apex float: airKind jump && Jump held && |vy|<300 pt/s -> G_rise*0.5 (option apexFloat).
- Cut: jump airKind, released, airF>6 (0.05 s), vy>0 -> vy *= 0.45 once.
- Coyote 12 steps controller / 14 touch: jumpP && !grounded && !jumpedSince && f-lastGroundF <= N.
- Buffer 14 / 18 steps: jumpP sets bufferUntil=f+N; grounded && f<=bufferUntil jumps (step after touchdown at the earliest).
- Measured (vectors): full jump apex 1.828 KL (338.5 pt); tap 0.73 KL (135 pt); no float 1.79.
- Head bump: rising into a non-oneWay solid snaps head to underside, vy=0.
- Landing: highest solid top crossed between prevFeet and newFeet (dy<=0). Walking off: no solid within 1e-4 under feet -> airKind 'fall', vy=0.
- landed(): restores flutter 1, air headbutt 1.

## 5. Wall (1780-1790, 1952-1962)
- Contact: solid with wall:true, height >= 1.5 KL, y overlap inset 0.05, face within 3/64=0.047 KL (+EPS) of body side.
- Kick: jumpP && airborne && wallSide!=0 && f-wallTouchF <= 10 (rf(5)): takeoff(V0), vx = +/-6.0 KL/s away, facing flips, lock 18 steps (0.15 s; vx held), flutter and air headbutt restored, headbutt cancelled.
- Priority: ground/buffer > coyote > wall.
- No wall slide, scramble or mantle.

## 6. Swap, Special, Headbutt Dash, Flutter
- Swap (1365): cooldown 24 steps. Swapping to Bobbin cancels a lunge.
- Special (1422): ignored during pounce. Button leading: headbutt if level allows, not already in one, frame>=hbNext, and (grounded or 1 air use left). Bobbin: airborne -> flutter; grounded -> refuse (48 steps, bark).
- Dash (startHeadbutt 1390, hbTick 1443): HB_ACTIVE = round(0.18*120)=22 steps at 300pt/(22/120 s) = 1636 pt/s = 8.836 KL/s, full speed on step 1; in air holds height (vy=0, no gravity). Then follow: vx=700 pt/s (3.78) easing to target over 18 steps (ph 3). Gap between starts = max(42 (0.35 s), 22+18). Dodge = first 12 steps (0.10 s). Ground dash from rest travels 1.904 KL.
- hbZone (1454): reach max(0.6, speed*dt) ahead; smashable -> hidden, reveal/flag/pop, freeze headbutt; shoveable -> shoveEnt once per dash (starts 9 KL/s, linear to 0 over 36 steps, moves 1.3875 KL, stops at solids, sets dx to carry riders).
- Bonk (1515): non-smashable non-shove solid ahead: vx=0, recover 12 steps.
- Body damage 12 (bodyAttackTick 1270): hurt box plus 40 pt forward, once per dash per enemy.
- Flutter (1353): Bobbin leading, airborne, 1 per airtime: vy = sqrt(2*G_rise*2.0KL)=10.48; rises under G_rise; at vy<=0 hover 42 steps at -2 KL/s.
  Quirk: Flutter does not call takeoff, so airKind stays 'jump'; releasing Jump while rising (if not already cut) multiplies the flutter vy by 0.45 (vectors flutter_cut vs flutter_held). Decide whether to keep it; the browser does this.

## 7. Pounce (1793-1801, 1855-1915, 1628)
- Start: Down edge (axisY>=0.8) airborne, pounce==0, not (Throw held with carried object). Cancels headbutt and flutter.
- Phase 1 hang rf(3)=6 steps (vy 0, x still steerable) -> 2 drop at -25 KL/s (vy set directly) -> on landing 3 impact hold 6 steps (HS pounce, pair only, world runs) -> bounce: takeoff sqrt(2*G_rise*h), h=2.5 KL, 3.5 if Jump held; gravity applies on that same step.
- Cone: atan(dx/drop) <= 30 deg from where Down was pressed, or drop < 0.3 KL. Only an in-cone landing on a kind whose onPounce != false "reacts": +1 purr pip and gun refill 10% at the bounce.
- Touch auto-pounce (1650-1669): touch source + option on (default): a jump arms; while falling over a coral solid (top >= 0.3 below feet) it presses Down itself.

## 8. Purr meter, EX, Purr Dash (1538-1593, 1223)
- 5 pips. +1 per 200 damage dealt (carried remainder), +1 per reacting pounce. No pips while dashing or at 5.
- EX costs 1: double tap Throw within 30 steps; blocked while carrying, dashing, or level without purr.
- Dash triggers (all 5): Purr button; Special pressed while Swap held (same step ok); Swap held 36 steps (the swap it did is undone). 120 steps at 1.6x run = 4.493 KL/s in facing; holding back gives run speed; then ease 48 steps. Safe 120 steps. Hush front x -= 10 KL and leash slack +10. 300 damage once per dash (hurt box).

## 9. Carry and throw (447-600)
- Boxes: matchbox scooped by touching; sugar cube (cube:true) only while ducking; reach width 1.5*0.8, 1 item; no re-scoop 60 steps after throw/setdown. Carried at y+1.35+0.1.
- Throw speed 15 KL/s; lob 45 deg (10.607 each); down (airborne) (0,-15); range 12 KL then falls with G_fall. Cube has gravity 3000 pt/s2 in flight, 50 damage, spent on hit. autoAim option snaps to nearest target ahead in range.
- Set down: fresh Down press after releasing Down since lift, grounded+ducking, 30 steps after lift; placed 0.9 ahead (on the pair if blocked).

## 10. Aim and guns (1063-1158, shotsTick 1295)
- aimDir: h if |x|>0.15; v if |y|>0.5; down ignored grounded or when y>=0.8; elevation<22.5 flat; >80 straight up/down; else diagonal up 55 deg / down -45. Muzzle (x + side*0.32, y+0.675).
- Auto-aim (option, or touch while planted): nearest live hp enemy within 9 KL and 35 deg cone.
- Flick: 4 dmg, every round(120/7)=17 steps, 1600 pt/s, life 168 steps, radius 16 pt, endless. EX: 5 buttons x 10 dmg, 1500 pt/s, fan +/-6 deg.
- Pepper: 5 pellets fan 40 deg, 2.4 dmg, every 40 steps, 1150 pt/s, range 600, falloff beyond 220 pt down to 39%, ammo 66 volleys. EX Sneeze Cloud 300x300 pt, 60 dmg, stall 120 steps, lasts 72.
- Crossbow: 12 dmg, pierce 3, every 46 steps, 1300 pt/s, range 1150, ammo 65. EX splinter 70, pierce all, radius x1.4.
- giveGun fills magazine; empty gun reverts to flick. No fire while carrying, in headbutt, pounce or purr dash. Level `unlimitedAmmo` (L3).
- Shots die on solids (not oneWay); crossbow calls onBolt (pegs); y<-2 or life 0.
- damage() (1200): multipliers gunMult[why] or pepperMult (x2 home); hurtF=6 steps; onDamage/onKill.

## 11. Hit-stop (1160-1197)
Steps = round(ms/1000*120): lightHit 0, kill 8, heavyHit 6, hurt 12, bossPhase 15, headbutt 6, pickup 12, pounce 6. Longest ask in a step wins; refused if <18 steps since last start or >18 steps total within the last 120; bossPhase exempt. Frozen ticks do not advance frame/simT/timers; presses are latched.

## 12. Damage, health, night-lights, restart
- hit() (1338): ignored if grace (144 steps, 1.2 s) or dodge active (ignoreDodge skips the dodge), or contact misses hurt box. bells 3 (4 with extraHit); last bell -> restoreCheckpoint.
- Night-light (`nl`, 425): touching with idx > cpIdx lights it: Hush x=min(x, light-30) unless paused, slack 0, optional pepper refill (level refillAt), snapshot (646): entities, cogs, ribbons, flags, hush, carry, leader, purr banked, gun id (restored FULL), pending wake.
- restoreCheckpoint (671): restore snapshot, drop entities spawned after, clear shots/clouds/freeze, reset player (grace preserved), full bells, restarts++, retry jingle then level music.
- Start is a virtual checkpoint idx -1. Fall below y=-6 restores too.

## 13. The Hush (updateHush 2007)
Skipped if level hush.off (all Climbs, L3). Starts at playerX-30. Creeps 2 KL/s (4.8 in chase) unless hush.creep===false; leash: x >= P.x-(30+slack). Chase begins when x >= lengthKL-175 (if hush.chase!==false): front jumps to at least P.x-12 (no built level enables it; all set chase:false). Hiss once when chase or gap<=8. Contact when hushX >= P.x - 0.28 = a hit. pauseHush freezes creep and leash.
Level flags: L1 creep:false; L4,6,7,9,10,12,13,15 set chase:false only, so they DO creep; L2,3,5,8,11,14 are hush off. L2 uses rising suds entity (level2.js:445): 70 pt/s, push launch 200 pt, at most every 0.5 s.

## 14. Camera (3051-3090, 2233)
- lead = player's fraction from left: 0.4 facing right, 0.6 left, 0.5 chase/climb. Facing must differ for 24 steps (0.2 s) before mirroring. lead += (target-lead)*(1-exp(-dt*ln20/T)), T=0.4 (first/chase) or 0.6 (turn). camX = P.x - lead*viewW.
- Room lock: flags camLockX[/camLockX1] blend with smoothstep over 0.6 s; X1 clamps inside room instead of pinning.
- Vertical: camBottom target = -0.15*viewH (-0.875); if head above base+0.95*viewH, follow head. Climb: keep feet between 30% and 55% of height, never below base. Ease T=0.25 s (ln20).
- Scale moment card: zoom 1 -> 0.45 -> 1 over 240 steps, ease 60, smoothstep; cut under reduceShake. Shake: render only, hurt 10 pt, kill 5 pt (x3 boss), 14 ref-frames.

## 15. Cards (2121-2231)
A card freezes the sim (frame does not advance); reads pressed input. title: L/R pick Pocket (flick, pepper after L1, crossbow after L2), Jump/Throw/Special after 60 steps. opening: beats [7,6,9,6,5,7] s, any input after 1 s skips, saved seen. freed 2.4 s, cut 4 s or press, sneeze 1 s then clear, scale 2 s, act waits for press. Not shown in test mode by default.

## 16. Assists and options (223, 2166, 4520)
gameSpeed 1/0.75/0.5: scales only the real-time accumulator (5270: acc += dtReal(max 0.1)*120*speed) and music rate; sim identical. extraHit: 4 bells (applied at start/restart). autoAim. pauseHush. outlines (hurt box). reduceFlashing (no blink, iris->fade, calm film). reduceShake (no squash/lean/turn/zoom ease/kick). captions (1.5 s). leftHanded. touchPounce (default on). film off/soft/full. music, sfx 0/1/2 (music gain 0/0.3/0.6, sfx 0/0.5/1). apexFloat is test-only.
Not present: Story/Expert, Sure Claws, Auto-Throw, hold/toggle throw, button resize/move, haptics.

## 17. Scoring, ribbons, saves (793-813, save.js, 4343-4366)
- Per level: cogs/cogTotal, 3 ribbons (ids; only those done at clear time), time = simT (s, 3 dp; excludes freezes and cards), hits, restarts.
- Gold reel: cogs >= cogTotal and restarts == 0 (shown only, not saved). New best line: newBestCogs or newBestTime.
- Save key bb.save.v1: {version:1, levels:{n:{cleared,bestCogs,ribbons[],bestTimeS,hits}}, options{}, seen{opening}}. Merge: cleared sticky, max cogs, union ribbons, min time, min hits. Unlock N when N-1 cleared; level 1 open; ?unlock=all session only. Corrupt/foreign version -> defaults.
- L1 spice-rack ribbon flag opens only if L2 cleared (buildRun).

## 18. Sound cues (playSfx 318, caption map 175-198, aliases 201-205)
jump/wall-kick kitten-jump; throw throw; headbutt start headbutt-dash; smash scissor-crunch (kind smashSfx); shove/bonk/pounce impact pounce-land; flutter flutter-hover; swap swap-brothers; refuse bobbin-bark; flick/button EX flick-shot; pepper pepper-shot; pepper EX sneeze-cloud; crossbow crossbow-shot; kill enemy-pop; hurt (bell left) rider-hit; restart respawn-night-light + retry-jingle music; night-light night-light-checkpoint; cog cog-pickup + colour-returns; ribbon lost-ribbon-found; meter full purr-meter-full; dash purr-dash; Hush hush-wave-loop; footstep steps-wood-loop (no event); target hit and option taps ui-tap; title band button-triumph; opening old-tock-chime, enemy-pop, bobbin-happy-chirp; clear level-clear-jingle (music, no loop). Music: act loop per levels-meta.js, chase the-hush-ambient-loop.
Rapid (pitch jitter +/-5%, 2 voices): jump, flick, pepper, pounce-land, cog, steps. Aliases (no recording): crossbow-shot->flick-shot, peg-lodge->pounce-land, jet-sweep->hush-wave-loop, splash-bounce->pounce-land, bubble-lift/egg-cup-spring/pour-drip->cup-ring, tile-crack/caramel-jam/crumb-tray->scissor-crunch, ladle-bell/toaster-ding->old-tock-chime, suds-fling/toast-mortar->throw, tap-open->boss-telegraph, cord-whip->headbutt-dash, burner-on->gun-wake, flour-drop->pounce-land, dune-rise->sneeze-cloud.
Level-file cues: dust-bunny-wheeze, moth-whirr-loop, boss-telegraph, gun-wake, cup-ring, unlock-door.

## 19. Sprite state -> frame (riderPose 2902, first match wins; constants 2890-2894)
One sprite for the pair on the 0.8x1.35 body box, mirrored by facing. fitRect (2584): a pack frame (has `ref`) keeps one scale for every pose, k=1.35/ref, anchor ax on box centre, foot offset ay from box bottom (may overflow the box); other sprites are fitted to box height, bottom-centre. Frame metadata (a.ref, ax, ay) is in art.js.
1. bell lost within 0.45 s: rider_hurt_1
2. airborne and wall-kick lock: rider_jump_2
3. flutter: bobbin_flutter / _2, 0.14 s each (solo pair: partner button_hang, Bobbin box raised 0.75 KL)
4. throw event <0.25 s: rider_throw_2 (first half) then _3
5. lunge: rider_dash_1..3, one per 6 steps, clamp 3
6. pounce: rider_dash_3
7. carrying: moving -> button_carry_3/4 alternating floor(phase/2); still -> button_carry_1 (partner bobbin_stand)
8. airborne: vy>0 rider_jump_2 else rider_jump_3
9. within 24 steps of landing: rider_jump_1
10. purr dash: rider_dash_3
11. skid (ground, slowing/turning from >=0.8 run): rider_skid
12. standing: last run frame for 12 steps, then idle [1,4,1,4,1,4,1,3] @0.35 s; fidget rider_fidget_1..4 (0.45 s each) after 4 s, every 9 s (none under reduceShake)
13. hush chase running: rider_panic_2,3,4 by floor(phase)
14. running: rider_run_1..4 by floor(phase)%4
phase += |vx|*dt*12/RUN (12 frames/s at full run). Bobbin leading: same frames plus warm halo behind head.
Procedural (2954-3019): land squash y .82 x 1.14 over 0.2 s, amplitude clamp(airSteps/36, .4, 1); takeoff stretch y 1.1 x .92 0.12 s; air stretch +6%*|vy|/sqrt(2*G*2); breath 1.5% 2.4 s; settle dip 5% 0.3 s; carry y*1.03; turn squash to 0.15 over 0.08 s; lean 2 deg walk, 4 deg run; blink 0.12 s every 3-5 s. Eye/knot anchors per frame: 3649-3662.

## 20. Level hooks the engine exposes (E, 909-1037)
slick(f), slow(f,sinkPt), launch(h), damage/dealt, giveGun/gunLater/refillGun, freeze, card/queueCard, onHeadbutt/onPurrDash, groundAt/solidAt, consumeCarried, stalled, setFlag. Level fields: lengthKL, clearMinY, camera.climb, hush{chase,creep,off}, moves, exitCards, unlimitedAmmo, refillAt, onStart, onStep, onGunWake, music, titleCard, opening. Lengths KL L1..15: 540,218,340,560,240,360,560,250,360,560,260,360,560,280,380 (levels-meta.js:57). Enemy/boss AI lives in level*.js kinds, not in the engine, and is not specified here.

## 21. Deviations from docs/design-v3.md (Spec v3 / "How it moves" / Feel)
Matching: run 520/468, accel/stop/turn, jump 340 @0.42 (338.5), tap ~140 (135), fall 1.5x and caps, coyote/buffer, dash 300/0.18/follow 700/dodge 0.10/cooldown 0.35, bells/grace, purr pips, flick, hit-stop table and budget, Crackle 2400, Sack/Ladle 750, Pincushion 800, Dress Form 850.
Different:
- Pounce bounce 2.5/3.5 KL (463/648 pt) vs design 260/380 pt. Trigger is Down alone; design says Jump over coral, or Down+A.
- Flutter: Special only, rise 2.0 KL (370 pt) + 0.35 s falling hover; design Up+Special, 0.45 s hover lifting 120.
- Missing: Headbutt Rise, Tail-Spin, Close Shave, Bobbin Breakaway, Swap Hitch, Brother Toss, Claw Scramble, wall grip/slide, mantle, ledge pop, corner slide, ropes, rear gunner, co-op.
- Wall jump: full 340 rise, 6 KL/s (1111 pt/s) away, 0.15 s lock; design 320 up, 300 away, 0.14 s. Reach 8.7 pt vs 30. Wall coyote 10 steps (0.083 s) from wallCoyoteFrames, jump.wallCoyoteS 0.08 unused.
- Purr Dash: button/chord/long-press; design double-tap Special.
- Camera: 40/60 lead (~192 pt offset at 16:9, design 260 pt), no vertical deadzone 120; climbs follow x at 50% with feet 30-55% (design x locked to shaft, pair 40% up); bosses use scrolling room lock, not one fixed screen.
- Hush: creeps and hits in most side levels (design: never chases in Stages); rising Hush only L2 (L8 has none).
- Health: no Story/Expert. Guns: 3 of 11. Boss HP: L6 2600 ok, L9 2200 (design 3100), L12 2200 (3400), L15 3000 (4500) (levels 9/12/15).
- Screen shake is amplitude in pt, not trauma^2 24 px; no camera punch, slow motion, impact frames, haptics.
- Reward layer beyond cogs, ribbons and the Gold Reel flag was not audited.
- Running jump measured 2.036 KL = 377 pt (design 395) (vector jump_running).
- Tuning keys no browser code reads: jump.wallCoyoteS, jump.topS, jump.tapHeightPt, swap.bufferS (no swap buffer), run.buttonAlonePtS, run.plantFromPt (the 0.15 dead zone, 9.6 pt, is used), headbutt.bossRepeatS (no boss repeat limit on dash damage), headbutt.recoilPt (no recoil), purr.dashCostPips (code requires all `pips`), throw.carryLimit, beat golden/good/assist windows (no rhythm scoring), camera.warningS.
- Boss checkpoint/retry at start of fight not enforced by engine (night-light based).

## 22. Running the vectors in Swift
See vectors.json `meta.protocol`. Each vector has `inputLog` (one [mask, axisX*1000, axisY*1000, throwDir] per executed step, the Swift StepInput shape), all `events` (incl. `sfx` ids for sound assertions) and `checks`; `level99` holds the entity list. Generator: engine_gen_vectors.js (run against a copy of web-playtest; paths are at its top). Level 99 geometry is web-playtest/level99.js (floor, springboards 0-55/142-168/352-372, crust 60, wall 80, dish 100, wall 120, crust 140, hazard 170-182, pit 386-389). Levels 1 and 2 vectors need those level files ported. State keys are BB.state() paths (stateObj 2412). Values rounded to 3 dp (tolerance 0.0015). Events carry t=simT.
