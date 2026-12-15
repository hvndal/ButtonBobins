# R2 · Weapons: ten guns, one per level

Weapons designer · Dec 15, 2026

## 1. Clashes and how I resolve them

- **10 weapons (bosses) or my 6.** I move to **10, one per Stage and Climb**. Herman wants a weapon strong against a whole level, and that needs a weapon per level. Market's 15 come later: four more in free updates.
- **Gifts (story).** Each gun is the thank-you from a **webbed object in its own level**: pounce the web, and Bobbin gets the gun at 0:45 (1:00 in Level 1). It's back at every night-light. Freed main bosses give **rig trophies** instead (Crackle's slice, Snip and Snap's screw, the Mangle's peg, Vox's tuning fork), and these are the finale's Friends summons.
- **Strong against a whole level (Herman).** **Home bonus:** 2x damage against every common enemy in its home level, plus a death gag for its two signature enemies.
- **Boss weakness: 1.5x or my 15% cap.** I meet in the middle. Against a weak boss, gun damage is **1.35x** (Breakaway and Purr Dash stay the same), so a clean fight is **at most 20% faster**. Resist is 0.5x, with a deflect gag.
- **Throwables or soap.** Soap is the Level 7 grenade launcher, and its EX is Herman's "5 at once". Act III's Big Throw becomes the **bath sponge**. **Y** throws the act's object in Stages and Climbs, so puzzles keep working. In boss fights Y fires the gun's EX for 1 pip, and it counts as a heavy throw, so no boss script changes.
- **Movement.** Weapons never change speed or jumps. I drop my laser slow-walk and the effects designer's pushback on the pair: recoil is drawn, plus a 6 px camera kick. Guns fire through the Dash and the Slide. A **Close Shave** gives +50% gun damage for 1.5 s. In **rear-gunner** mode all ten fire in 8 directions, and the Climb guns are tuned to shoot upward.
- **Weapon looks (cosmetics).** One set reskins all ten: ammo, muzzle, impact and sound. **The held object never changes**. Shapes stay within ±5%, never grey, hazard red or coral. A set is about 90 effect drawings, so its cost should go up. Every rig draws the same 3 hooks for guns and trophies.

## 2. What I adopt

- **Bosses:** weapon types, the weak and resist tables, and the Pincushion resist lesson.
- **Story:** guns hang visibly on the rig. In Level 13 the Count strips them, and in Level 14 they sit on hoard pedestals.
- **Movement:** Dash, Slide, Close Shave and rear gunner.
- **Effects:** hit-stop on heavy guns only, and a 1 ff star muzzle flash.
- **Psychology:** counter-enemies arrive within 30 s of a pickup.
- **Market:** a weapon in each update.

## 3. Final list

**Rules.** You carry one gun plus the flick, and a new pickup replaces it. You can skip a pickup to keep the gun you brought. Ammo shows on Bobbin. A coral pounce refills 10%, and an empty gun falls back to the flick. A cleared level puts its gun in **Bobbin's Pocket**, and you pick a Pocket gun on any title card. Bosses: unlimited ammo.

| Lvl | Weapon | Type | Hit · rate | DPS | Ammo | Boss EX | Weak / resists |
|---|---|---|---|---|---|---|---|
| 1 | Pepper Mill | spread | 5×2.4 · 3/s | 36 close, 14 far | 22 s | Sneeze Cloud 60 | Weak: Crackle, Old Sack |
| 2 | Toothpick Crossbow | piercing | 12 · 2.6/s | 31 | 25 s | Splinter Bolt 70 | Weak: Ladle. Resisted: Crackle |
| 4 | Pin Gun | machine gun | 2.2 · 14/s | 31 | 20 s | Pin Burst 12×8 | Resisted: Pincushion, Snip and Snap |
| 5 | Thread Seeker | homing | 2 · 12/s | 24 | 20 s | Darning Loop 60 | Weak: Snip and Snap. Resisted: Count |
| 7 | Soap Bar | grenade | 14 splash · 2.2/s | 31 | 40 bars | Five-Bar Salvo 5×20 | Weak: Mangle, Loofah |
| 8 | Lucifer Match | flamethrower | cone 380 | 40 | 20 s (unlimited in L8) | Flare-Up 80 | Weak: Count. Resisted: Mangle |
| 10 | Magnifying Glass | laser | piercing beam | 28 | 14 s | Sunspot 90 | Weak: Tempo. Resisted: Vox |
| 11 | Cork Popper | shotgun | 6×3.5 · 1.8/s | 38 close | 30 pops | Champagne Pop 100 | Weak: Vox, Jack |
| 13 | Hat-pin Rod | chain lightning | 10 + 3×6 · 2.5/s | 25, 55 group | 18 s | Storm Rod 90 | Weak: Count duel |
| 14 | Spring Ricochet | bouncer | 8 · 4/s, 3 bounces | 32 | 30 s | Mainspring 80 | Weak: Pendulum |

**Balance.** Effective boss damage a second stays at 18.5 to 24 for every gun, against 20 for the flick. Two tricks stay:
- Pins stick 2 s as footholds, on coral cork only.
- Soap leaves a 2 s slick.

**Art.** About 350 drawings in all, roughly 9% of the budget:
- three grip families (crank, shoulder, aloft), 22 Bobbin drawings each
- per gun: 8 object overlays and 12 effect drawings
- about 80 drawings of death gags

Sources: as in r1-weapons.md, plus the nine round-1 files.
