# Weapons audit (HEAD 29636cb, plus an uncommitted edit to GameScene.swift by another agent)

## 1. Bottom line

- The guns look "not upgraded" because they never left placeholder drawing. The Pepper Mill is a baked flat vector (`baked/mill.png`), every Swift shot is an `assets.disc()` circle, the Sneeze Cloud is five circles, ammo is not shown, and hits have no impact drawing. The only painted weapon art in Swift play is the muzzle pop (`muzzle_1/2`) and the pepper shaker prop. The browser draws its guns with canvas paths.
- design-v3 specifies NO per-gun upgrade tiers, levels or power growth. Rule 9 (damage cap) and cosmetics rule 2 ("nothing changes difficulty") forbid bought power. A mechanical upgrade system would be a new design decision for Herman.
- What the design does specify as "bigger" guns: (a) the feel package in section 3; (b) the gun's EX; (c) the 2x home bonus and weak/resist matchups; (d) Bobbin's Pocket (cleared guns are kept).
- Tier-like visuals in the design are cosmetic only: paid weapon looks (Sugar Bowl, Player Piano, Bath Toys), Wonder Case gold looks, Jewel Box gem colours that open with act clears, Ink Blot look (all 15 Gold Reels). None is built.
- Built: flick and Pepper Mill in both builds; Toothpick Crossbow in browser only; nine launch guns in neither.
- History: no earlier weapon art pass was found in git log. Commit dc33e33 added browser gun feel (muzzle, recoil, knockback, shake, dust); Swift lacks the knockback drawing. `blueprint/PLAN.md` planned `Core/Guns` and one package per remaining gun; `ButtonBobbin/Core` has no Guns folder yet.

## 2. Current state, element by element

| Element | Swift (`GameScene.swift`) | Browser (`game.js`) | Design says |
|---|---|---|---|
| Pickup | Shaker prop (painted; code web and coral dashes when asleep), mill spins to paws, full-screen cream flash, `gun-wake` sound, pickup freeze | Same, plus a glow on the gun. Crossbow: pounce a code-drawn jar, granted instantly | 100 ms freeze, drawn star ring, 3-note brass sting, gun name lettered 1930s style ("PEPPER!"), shouted by Button. No ring or lettering in either |
| Held | `drawPlayer`: flat mill floating horizontally across Bobbin's mouth and Button's head; no grip; no aim tilt; recoil offset only | `drawHeldGun`: code paths (mill, crossbow); tilts with aim; ammo pips under gun for 1.5 s | Gun hangs on the rig between the brothers; crank / shoulder / aloft grip families, 22 Bobbin drawings each; 8 object overlays per gun; recoil drawing |
| Projectile | `drawShots`: discs. Flick = cream dots; pepper = 5 brown dots that read as a vertical bead string; EX buttons = gold dots | Dots; crossbow = code stick | Drawn on ones, per gun. Flick EX is "sewing buttons" |
| Muzzle | Painted `muzzle_1/2`, same size for all guns, flips only (never rotates to aim). Origin is `gunMuzzle` = x + 0.4 body width, y + 0.5 body height: it bursts on Button's face, below the drawn gun | Same art, rotates with aim | 1-frame star, 60 px light guns, 120 px heavy |
| Impact | None for the shot. Enemy alpha dims; `nudgeF` set but never drawn; kill = lavender discs | Enemy nudge, hit flash, code puffs | Cream flash (#FFF4DC), knockback, pepper hits puff brown clouds, lasting marks (husks, pinned moths, scorches, lather) |
| EX | 5 drifting tan circles (`cloud`); flick EX = gold discs | Same (viewed live); crossbow EX = longer gold stick | Big drawn sneeze cloud with "ah-CHOO"; splinter fan; button volley |
| HUD | Cogs, ribbons, Purr squares. No gun, no ammo | Same with round pips | Ammo on Bobbin, not a counter: mill empties, pin tin rattles light. Empty: Bobbin tosses it. Purr meter = small purring cat face by the bells |
| Pocket card | Text only `<  Pepper Mill  >` | Text pocket (flick, pepper, crossbow) | Pick on the title card; weak/resist icons after first take |
| Audio | flick-shot, pepper-shot, sneeze-cloud, gun-wake | crossbow has no own file (reuses flick-shot, pounce-land) | Ratchet clatter, twang and thock, "ah-CHOO" |

Evidence viewed: CI frames (film-off shaker and mill toss, play-00001 muzzle on Button's face, play-09240 mill and pepper beads, 22-live flick dots); live browser captures of flick, Pepper Mill, crossbow and all three EX (shots: `wpn_audit/out/browser.png`, whose `*_ex` panels did NOT fire an EX; EX: only `wpn_audit/out/ex.png`; the warm halo in browser.png is the Purr aura, not a gun effect).
NOT viewed: Swift EX / Sneeze Cloud (no CI frame shows it). CI frames play-11580, play-17520 onward, 30-results and the iPad play shot are blank white: a separate capture or render problem worth checking.

## 3. "Upgrade" work the design actually specifies (applies to every gun)
Pickup moment (ring, lettering, sting) · 60/120 px star muzzle at the real barrel · projectiles drawn on ones · recoil drawing + 6 px camera kick · knockback, cream flash, lasting marks · ammo visible in the object, toss when empty · grip pose · EX with its own drawing and sound · home-enemy death gags · hit-stop 50 ms on heavy shots/EX (flick and rapid fire none) · shake 0.3 on EX, non-EX capped 0.25 · gun audio: 2 voices max, ducked 6 dB under boss tells.

Behaviour gaps also found:
- Both builds block firing during headbutt, pounce and Purr Dash (`tryFire`); design says guns fire through Dash and Swap.
- Splinter Bolt: arsenal table says one piercing bolt (as built), prose says "splits into a fan of splinters". Design conflict.
- Crossbow world verb (pegs) and matchups exist in browser only.
- Tuning for flick, pepper and crossbow matches the arsenal table (flick EX 5 x 10 = 50; crossbow EX 70 pierce all).

## 4. Art available (`Art/Pack`, transparent cutouts in `transparent_sprites/10_...`, 1280x720, 4 drawings per sheet)
Do not slice by equal quarters: several drawings cross the quarter lines. Segment by alpha gaps.

| Sheet | Content | Usable for |
|---|---|---|
| wpn_01 button boomerang | spinning red sewing button | Spin reference only; red clashes with coral pounce targets |
| fx_05 button projectiles (folder 05) | coral, teal, gold, cream buttons | Flick shot and EX: use the gold or teal ones, not coral |
| 09 bb_bobbin_04 rapid throw | Bobbin solo flicking buttons, 4f | Flick pose reference/art (standing, not riding) |
| 01 rider_throw_attack_4f | pair throwing a matchbox | Carried throw, not guns |
| wpn_02 safety pin lance | brass safety pin, fire and impact | None of the launch guns (near: pin impact spark) |
| wpn_03 spool yo-yo | red thread spool | Thread Seeker held object (near); Yo-yo Flail no |
| wpn_04 thimble cannonball | thimble impacts | Carried heavy prop only |
| wpn_05 matchstick | match, lit, flame jet, burst | Lucifer Match (exact: held, flame, Flare-Up burst) |
| wpn_06 cork popper | thimble, steam, corks, splat | Cork Popper corks and puff (near: launcher is a thimble, not a pop-gun) |
| wpn_07 acorn | lob and burst | None |
| wpn_08 needle darts | 3 needles with coral ribbons, fan, sparks | Pin Gun projectiles (near; needles, and ribbons are coral); impact sparks |
| wpn_09 sugar cube | cube crumbling | Sugar cube throwable (exact) |
| wpn_10 pepper shaker blast | shaker, tipped with flecks, two sneezing faces with smoke | Pepper: EX sneeze (near, strong), peppercorn flecks, held shaker. Smoke is dark grey: recolour to brown (grey means the Hush; design says brown puffs) |
| wpn_11 clock spring | brass coil, uncoil | Spring Ricochet object/EX (near) |
| wpn_12 teaspoon catapult | spoon flicking sugar | None |
| wpn_13 button stream | brass thimble-barrel gun with key grip, teal shot, muzzle and impact | The one real "gun" drawing. Best generic held body / flick muzzle and impact; not a mill |
| wpn_14 pin fan | golden bolts WITH a kitten baked in | Bolts only, after cropping the cat out |
| wpn_15 thread wisps | needle with coral/aqua thread trail | Thread Seeker shot (exact) |
| wpn_16 ink glob | blue glob and splash | Ink Blot look; none of the launch guns |
| wpn_17 bell blast | gold bell burst | Breakaway/Purr, not guns |
| wpn_18 steam beam | aqua steam | Teapot Steam Cannon (near) |
| wpn_19 soap bubble | iridescent bubble | Update 2 Bubble Pipe; NOT a soap bar |
| wpn_20 clock key | gold key super | Purr Dash or reward fx |
| wpn_21-23 | full kitten poses (slingshot, spoon, bell) | Baked characters, not overlays |
| wpn_24 pickup icons | gold thimble, safety pin, spool, key | HUD/pocket icons (near; no pepper icon) |
| fx_02 / mfx_01 / fx_04 / fx_08 | impact stars, flash rings, muzzle pops, reactions | Hit impacts, pickup ring, muzzles |

The `wpn_13` to `wpn_17` filenames carry Cuphead weapon names (peashooter, spread, chaser, lobber, charge): rename on import and keep those names out of code and strings.

Other sources viewed:
- `web-playtest/assets/art/shaker.png`: painted shaker, already shipped.
- `web-playtest/assets/art/tin_match.png`: open match tin, a good Lucifer Match match-safe. `tin_cookie.png`: a tin of corks, not a pin tin.
- `Art/Reference/12` (labelled sheet, cream background): SOAP bar, matchbox, thimble, block, cork. `Art/Reference/20` (grey background): soap bar and dish, match tin, pincushion, cork tin. Both are opaque sheets that need keying.
- `Art/Pack/03_living_props` (contact_02): thread spool, pincushion, music box, soap bubble cluster, kettle. Usable as woken pickup sleepers for Thread Seeker (spool) or, loosely, Pin Gun (pincushion, not a pin tin). No shaker, mill, crossbow or jar there.

Searched by name across the pack, Art/ and web art (mill, peg, toothpick, crossbow, magnif, firefly, jar, hat-pin, pop-gun) and viewed folder 10, the living props contact sheet, some FX and Reference 12/18/20: no pepper mill, crossbow, cocktail stick, magnifying glass, firefly jar, hat-pin rod or pop-gun found. Folders 07, 08, 11-13, 15 and most of 04, 14 were not viewed, so "none" below means "none found in what was searched".

Untested: no recoloured or cut sprite has been composited into a game frame, so fit at game scale and against the painted brothers is not yet verified.
Style note: pack art is inked but shaded, more painterly than the flat gameplay rule; it still matches the painted brothers far better than the code shapes.

## 5. Per gun

World verbs (rule 10: every gun has one, taught on its home level, reused for a shortcut or ribbon; shots ricochet off china, stick in cork, sink in sugar):

| Gun | World verb | Built? |
|---|---|---|
| Pepper Mill | Cloud makes webbed objects sneeze themselves free | No, neither build (`tryEX` in JS looks for `onSneeze`, no level kind defines it; Swift has no such branch). Only the moth knock exists |
| Toothpick Crossbow | Bolts lodge in sponge, cork, soft wood as 4 s footholds | Browser only |
| Pin Gun | Pins in coral cork: 2 s footholds, refill Claw Scramble | No |
| Thread Seeker | Trail ties off between two hits as a 2 s climbable rope | No |
| Soap Bar | 2 s slick on porcelain; 3 s raft on water | No |
| Lucifer Match | Burns webs, lights wicks, restores drained patches; drips douse it | No |
| Magnifying Glass | Melts wax into steps; lights wicks in light shafts | No |
| Cork Popper | Cork plugs a tap, drip curtain or horn | No |
| Firefly Jar | Lights dark spots, draws Moth Ushers away | No |
| Hat-pin Rod | Shocks puddles clear; powers the fan for a wind lane | No |
| Spring Ricochet | Triple bounce off porcelain, brass, wood to shoot round corners (dies on cloth) | No |

Material rules (ricochet, stick, sink): not built in Swift (shots just die on solids).

| Gun (level) | Exists now | Code-drawn | Design: do / look | To be "upgraded" (art swap possible now, then missing art) |
|---|---|---|---|---|
| Flick (start) | Both builds | Shots; EX | 4 dmg, 7/s, full screen; EX 50-dmg sewing-button volley; flash, splat and sound only | Swap: fx_05 gold/teal buttons for shot and EX, fx_02 small splat. Missing: riding flick drawing (rider_throw frames carry no button) |
| Pepper Mill (1) | Both | Mill, pellets, cloud, web, dash ring | 5 x 2.4, 3/s, 40 deg; 22 s; EX 60 dmg cloud, 1 s stall; weak: Crackle, Old Sack, Pincushion; resisted: Dress Form. Wooden mill cranked like a hurdy-gurdy | Swap: peppercorn flecks and sneeze cloud from wpn_10 (recolour brown); fx_02 hits; kill burst mfx_02 recoloured. Missing: wooden mill (no art; composing one from pack parts would be weak, holding the shaker contradicts the design), emptying state, "ah-CHOO"/"PEPPER!" lettering (needs strings in 7 languages) |
| Toothpick Crossbow (2) | Browser | Jar, held gun, bolts, pegs | 12 dmg, 2.6/s, pierce 3; 25 s; EX 70; weak: Ladle; resisted: Loofah; bolts are 4 s pegs | Swap: fx_02 thock impact only. Missing: clothes-peg crossbow, cocktail stick, jar art: NONE. Plus the whole Swift implementation |
| Pin Gun (4) | Not built | - | 2.2 x 14/s; 20 s; Pin Burst 12 x 8; cork footholds | Near: wpn_08 needles, wpn_14 bolts. Missing: cranked pin tin (`tin_match.png`/tins are not it) |
| Thread Seeker (5) | Not built | - | Homing 2 x 12/s; Darning Loop ties 2 s; thread rope | Exact shot: wpn_15. Spool: wpn_03 |
| Soap Bar (7) | Not built | - | Lobbed, skid, 14 splash r90; 40 bars; Five-Bar Salvo; slick/raft | Bar: Reference 12 or 20 (needs keying). Missing: suds ring, lather (fx_06 puffs near; aqua, not white) |
| Lucifer Match (8) | Not built | - | Flame cone 380; 20 s; Flare-Up; burns web | Exact: wpn_05; match-safe: tin_match. Missing: burn-down stages (can be cropped shorter) |
| Magnifying Glass (10) | Not built | - | Beam 28/s, 0.3 s warm-up; Sunspot 90 | None |
| Cork Popper (11) | Not built | - | 6 x 3.5, 1.8/s; Champagne Pop 100 | Corks and foam: wpn_06. Pop-gun: none |
| Firefly Jar (11 secret) | Not built | - | Orbit/seek; Lantern shield | None |
| Hat-pin Rod (13) | Not built | - | Chain lightning; Storm Rod 90 | None |
| Spring Ricochet (14) | Not built | - | Beads bounce x3; Mainspring 80 | Near: wpn_11 coil. Bead: none |

The three paid Wonder Weapons (Teapot, Gramophone, Yo-yo) are not built; near art: wpn_18 steam, Pack prp_01 gramophone horn, wpn_03 spool.

## 6. Suggested order within the no-generation rule (Level 1 is what Swift ships)
1. Replace all shot discs with cut sprites (buttons for flick, flecks for pepper), rotated to velocity.
2. Sneeze Cloud from wpn_10 clouds, recoloured brown, scaled on twos.
3. Impacts: fx_02 on every hit, draw the existing `nudgeF` knockback, kill burst.
4. Muzzle and held gun: render-only offset so the flash and the first part of each shot start at Bobbin's paws, not on Button's face, blending back to the sim path; rotate flash and gun with aim; stop the gun crossing Bobbin's mouth and Button's head. Do not move the sim origin (recorded routes depend on it).
5. Pickup moment: mfx_01 ring and lettered name from localised strings.
6. Ammo on the object (or, as a stopgap, the browser's pips).
Open for Herman: the mill itself. Either keep a hand-made mill (repainted from existing wood textures) or allow new art; no pepper mill was found in the art searched.
