# R1 · Weapons: Bobbin's Pocket

Weapons designer · Dec 15, 2026 · balanced against design-v2.md "Spec v2"

## What the classics teach

- **Contra:** lettered capsules you shoot down. A new gun replaces the old one, and dying drops you back to the rifle. The 5-bullet Spread is the favourite because you can see it is better at once.
- **Metal Slug:** guns have ammo and fall back to the endless pistol. An announcer shouts each gun's name.
- **Cuphead:** a loadout with guns close in damage (Peashooter about 30 a second, Spread 41 up close, Chaser 16 but self-aiming), each with an EX costing one meter card. Balance comes from risk.
- **Gunstar Heroes:** "Fixed shot" (you stand still to fire) as a trade-off.
- **Feel (Vlambeer):** muzzle flash, impact effects, knockback, hit pause, recoil, marks that stay.

## The rules

1. **The flick stays:** endless, 4 damage, 7 a second (28 a second), full screen. Every gun falls back to it.
2. **Pickups in Stages and Climbs.** One weapon per act, made from that room. It comes out of a coral-stitched **supply object**: pounce it and the gun pops out. 3 or 4 per level, one at every night-light, so a retry never costs the gun.
3. **Ammo you can see on Bobbin,** with no HUD counter: the grinder empties, the match burns short. When it runs out, Bobbin tosses it away. Each coral pounce refills 10%.
4. **Kept for bosses.** Clearing a weapon's home level puts it in **Bobbin's Pocket**. On a boss title card you pick one Pocket weapon or the flick, and it has no ammo limit in the fight.
5. **No new buttons.** The weapon fires on Throw. **Big Throw (Y) becomes the weapon's EX** for the same 1 purr pip. Unarmed, Y still throws the act object. Every EX counts as a heavy throw for boss triggers (Crackle's slots, the shears' screw, the Friends phase), so no boss script changes.
6. **Home bonus.** Each weapon is far stronger against one common enemy family, never against mid-bosses or bosses. Against its own act's boss it gives a **stagger** that cancels one attack, which can be that boss's arena-trick ribbon.

## The arsenal

| Weapon (act) | Type | Hit · rate | Damage a second | Shape | Ammo in levels | EX (1 pip) |
| --- | --- | --- | --- | --- | --- | --- |
| Peppercorn Grinder (I) | machine gun | 2.2 · 14/s | 31 | full screen, ±4° jitter | 21 s | Pepper Cloud: 60, 300 wide, stalls enemies 1 s |
| Pin Volley (II) | spread | 2.4 × 5 · 3/s | 36 close, 7–14 far | 40° fan, 700 range | 20 s | Pincushion Burst: 12 piercing pins, 8 each |
| Soap Bar (III) | grenade launcher | 14 splash · 2.2/s | 31 | arc, one skid, 90 burst | 40 bars | Five-Bar Salvo: 5 bars, 20 each |
| Magnifying Glass (IV) | laser | beam | 28 per target | full screen, pierces | 12 s | Sunspot: 90 on one spot |
| Lucifer Match (V) | flamethrower | cone | 40 | 380 long, 25° | 20 s | Flare-Up: fire ring, 80, burns web shots |
| Firefly Jar (secret) | homing | 2 · 10/s | 20 | seeks targets | 15 s | Lantern: 8 orbiting fireflies, 4 s shield and light |

**Peppercorn Grinder.** Level 1: pounce the pepper shaker and it sneezes out the grinder. A wooden ratchet sounds under the shots. Home bonus: Dust Bunnies take triple damage and blow apart in a sneeze. Stagger: a burst into Ol' Crackle's vent makes him sneeze away his next volley.

**Pin Volley.** Level 4, from the tipped pin tin. Coral-headed pins chime as a 5-note chord. Pins fired into cork or cloth stay in for 2 s as footholds, so it's a climbing tool in Spool Run too. Home bonus: one pin kills a Moth Usher and pins it to the wallpaper like a specimen.

**Soap Bar.** Level 7, from Admiral Quack's soap dish. Bars skid on water, then burst ("thwop," pop) and leave a 2 s slick. Silverfish spin out on the slick and die, and a bar in a Clothespin Croc's mouth jams it open as a step. *Knock-on change: Act III's unarmed object becomes the bath sponge.*

**Magnifying Glass.** Level 10, on the music stand. A lamp beam after a 0.3 s warm-up. You move at 0.75x speed while beaming (Gunstar's Fixed shot as a cost). It pierces whole lines of Tin Soldiers, who melt and sit down (double damage).

**Lucifer Match.** Level 13, from the hat box. The match burns down as you fire, and wind lanes stretch the flame to 760. It burns any web, restores the Hush's drained patches and gives light. In the finale it clears the Count's floor webs instead of adding damage.

**Firefly Jar.** Wind the music box in the Level 11 dollhouse and a drawer opens. The fireflies aim themselves and light the dark, and Moth Ushers chase them instead of you. It trades damage for comfort.

## How weapons sit with the other systems

- **Breakaway:** the gun stays with Bobbin and its ammo pauses. The finisher takes the weapon's look (a pepper sneeze, a fan of pins), at the same 160 damage.
- **Purr:** any gun's damage fills pips the same way (1 per 200). The EX replaces the Big Throw, and Purr Dash doesn't change.
- **Swap, Brother Toss, Level 14:** unaffected; Button alone has no gun.

## Balance against the bosses

Spec v2: flick uptime 0.5 gives 14 a second, plus 6 from pips and Breakaway, so 20. Same formula: Grinder 21.5. Pins 18.5, or 24 if you stay close. Soap 21.5. Laser 23 (uptime 0.6, since it hits instantly). Match 20 (uptime 0.35). Fireflies 22 (uptime 0.8).

So Ol' Crackle (2,100) takes 1:28 to 1:53, against 1:45 with the flick, and Count Cobweb (3,900) takes 2:43 to 3:30, against 3:15. **Cap: no weapon clears any boss more than 15% faster than the flick in playtests.** EX moves average 60 to 90 against the Big Throw's 50, but each needs positioning.

## Making a pickup feel big

- **The moment (0.4 s, no menu):** 4 frames of hit pause, a star-ring flash, a 3-note brass sting, the name in 1930s lettering ("PEPPER!"), shouted by Button.
- **Every gun gets** a muzzle flash, a recoil drawing, light shake on heavy hits only, knockback, and lasting marks (husks, pinned moths, scorches).
- **Art cost:** about 22 Bobbin drawings per gun, about 130 in all, under 4% of the budget, because Bobbin is his own layer.

## Sources

- Contra: https://en.wikipedia.org/wiki/Contra_(video_game) · Contra III: https://en.wikipedia.org/wiki/Contra_III:_The_Alien_Wars · https://contra.fandom.com/wiki/Crush_Gun
- Metal Slug weapons: https://metalslug.fandom.com/wiki/Weapons
- Cuphead damage (community-measured): https://www.gamepur.com/guides/best-weapons-damage-cuphead
- Gunstar Heroes: https://en.wikipedia.org/wiki/Gunstar_Heroes · https://pixeltwelve.com/guides/gunstar-heroes-1993-weapon-guide
- Vlambeer, "The Art of Screenshake": https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects
