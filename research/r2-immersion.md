# R2 · World and immersion: the house answers back

## 1. Clashes and how to settle them

**Guns versus act objects.** Making Big Throw the gun's EX takes the act object out of play whenever you are armed, and the world stops being the level. Settle it with hands versus rig:
- Guns hang on Bobbin's rig, so his paws stay free. Throw fires; Y is the EX for 1 pip.
- Act objects lie in the set as carryables. Pick one up and Throw hurls it instead of firing: 50 damage plus its effect, no pip.
- Each boss arena holds 2 to 3 act objects. An EX and a carried throw both count as heavy for triggers, so no boss script changes.
- Soap is the Act III gun. Act III's prop becomes the sponge, which lands as a 1.4x springboard.

**Soap in Level 1 (market file).** No. Every weapon comes from its own room. Act I's hook is the pepper grinder, in hand by 1:30.

**Headbutt becomes a Dash.** Accept, if Button's dash keeps every object verb: breaking crusts and webs, turning pages, knocking lids off. Slide, Mantle and Claw Scramble are scale wins.

**What may change speed.** The movement file says nothing held changes speed or jumps. The laser's 0.75x and my 0.8x props break that.
- Guns never change speed. Drop the laser slowdown; its cost becomes no flick while beaming.
- Heavy props run at 0.8x, jump unchanged. No full-run gap is asked while one is carried.
- Surfaces (sugar, sponge, cloth) may change movement, because they are visible and placed by hand. Each gets its own gap table.

**How many weapons.** Five is thin for Contra, and fifteen blurs the rooms. Back the bosses file's ten: one per Stage and Climb (Levels 1, 2, 4, 5, 7, 8, 10, 11, 13, 14). The weapons designer sets numbers. Fall back to five plus the Firefly Jar only if the art budget fails (about 220 drawings for ten). Each is first seen as a giant object in its level, then taken from it on the spot; supply objects only refill.

**Rides out of scale.** On my ruler the kittens are 2.5 to 3.2 cm tall, so a matchbox (5 cm) or pocket watch (4.5 cm) dwarfs them. Every ride must be under 1.5 cm in real size: a doll's teacup at 1:12, an acorn-cup saddle, a hazelnut carriage, a wristwatch rig.

## 2. What I adopt

- **Story:** the cream-jug shrink as the one uncropped scale shot; the dollhouse as the Count's home.
- **Effects:** ink splats drawn per surface. Porcelain rings, cloth puckers, water ripples.
- **Psychology:** the next boss seen through a keyhole in a shaft of light.

## 3. Revised proposal

1. **Keep my ten rules**: one ruler, crop, macro detail, the weight ladder, two-scale sound, the macro lens, on/inside/under, surfaces as verbs, one carry slot, no 8 s without an object beat.
2. **Every weapon has one world verb** on top of its enemy bonus. It is taught on its home level's main path and is optional elsewhere (a shortcut or a ribbon):
   - Grinder: webbed objects sneeze free.
   - Toothpick: lodges as a peg in soft surfaces.
   - Pins: footholds for 2 s.
   - Thread Seeker: its trail ties off as a rope for 2 s.
   - Soap: slick on porcelain, a raft on water.
   - Match: burns web, lights the dark; a drip puts it out.
   - Lens: full power only through a shaft of light; melts wax into steps.
   - Cork: plugs a tap or a drip.
   - Hat-pin: lightning runs along wet or metal.
   - Spring: bounces off porcelain, dies on cloth.
3. **Shots obey materials:** they ricochet off china, stick in cork and sink in sugar.
4. **Weapon sound is two-scale:** the gun's crack is close and dry; its impact on a giant object is pitched down, with reverb.
5. **Boss arenas are usable objects:** each holds 2 to 3 carryables and gives one on, inside or under beat per phase.

Sources: the nine round-1 files; scale from my ruler (1 cm = 78 pt).
