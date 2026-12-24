# Button & Bobbin: The Midnight House

Swift iOS game, with a browser playtest first to feel out the design (Android dropped for now). Open this folder in Claude Code and follow `PROMPTS.md`, one milestone per session.

The current design is `docs/design-v3.md` and `docs/studio-plan.md`. Those two win for gameplay, guns, layouts, camera, size and numbers. `docs/design.md`, `docs/design-v2.md` and `docs/variable-audit.md` still hold the story, characters, palette and sound.

Contents: `CLAUDE.md` (project rules), `docs/` (design, studio plan, art and audio), `research/`, `localization/` (7 languages), `appstore/` (one listing per language), `assets/MANIFEST.md`, `.claude/agents/` (advisor on Opus, builder on Sonnet, grunt on Haiku). Printed copies are in `docs/pdf/`.

## Play it

Browser playtest: https://hvndal.github.io/ButtonBobins/ (updates on every push). Browser first, then the Swift port.

## Level 1 "Shelf Life": finish line, start to end

State on 2026-12-23, commit `d75ccd0`: playable start to finish, 187 of 187 tests pass, **not finished**. A tick means it works and reads as finished. An open box says what is left (from a code check and a screenshot pass at 844x390).

### Along the level

- [ ] Opening story: plays. Check that Mrs. Brewster and the steam key read clearly in every panel; hide the touch buttons on cards.
- [ ] Cutlery drawer: rebuilt, still reads flat (needs sides, depth, cutlery you can believe).
- [x] Spoon seesaw: one bright bending spoon.
- [ ] Sleeping Dust Bunny (teaches the flick): wakes before a player sees him asleep.
- [ ] Sugar cube (carry and throw): works; nothing in view to throw at, no hint on touch.
- [ ] Kitchen wall and props, the long middle: repainted, still repetitive with empty stretches.
- [ ] Sugar bowls, coral crusts, cookie tin (teach the pounce): work; bowls read as stand-ins.
- [ ] Pepper shaker and Pepper Mill: work; web looks like a debug box, held mill unreadable.
- [ ] Dust Bunnies, Moth Ushers, two lock-rooms: work; rooms are bare wall, shots are tiny dots.
- [ ] Teacup: rings and dips; too small, does not visibly tip.
- [ ] Cold tea and sugar-cube raft: work; reads as water and glass.
- [ ] Swinging cups: work; they crowd each other and the top ribbon hides under the HUD.
- [ ] Teapot finale: spout bridge, pour and lid work as objects you touch; there is no teapot to see and it does not tip.
- [ ] Scale moment (the whole dresser): not visible.
- [ ] Old Sack in the background: works; repeats so often he reads as wallpaper.
- [ ] Old Sack fight (750 HP, flour dune turn): works; needs painted poses, tells, a tear, a named health bar; dune is too white.
- [ ] Sneeze to the sink and level clear: card works; no sink, no sense of being blown down.
- [x] Lost Ribbons: cup top, cookie tin, spice rack (opens after Level 2).

### Around the level

- [x] Loading screen with retry
- [x] Title, level list, results, seven languages
- [x] Music, sound effects, Off / Low / Full
- [x] Auto-pause, safe areas, controller menus
- [x] Gun feel: muzzle flash, recoil, knockback nudge, screen shake (hit sound is the existing enemy-pop)
- [x] Payoffs: landing and pounce dust, footsteps (death poof and cube effects were already in)
- [ ] Pickup moment, readable health and ammo, teaching EX / Purr Dash / aim-up
- [ ] Transitions, retry beat, results card, title scene
- [ ] Assist options checked in Level 1 (pause the Hush, rewards never locked)

### Order of work

1. [ ] Art: teapot, crockery, discs and shaker, Old Sack, plus fixes from the screenshot pass
2. [ ] Gun feel, payoffs, Old Sack fight
3. [ ] HUD, pickup, transitions, title
4. [ ] Level shape (changes play, needs a new test route): break up flat stretches, add a tall climb, wider tea pit, sleeper wake distance
5. [ ] Final gate: fresh full-level screenshots, one full run on a real phone and a controller, all tests

### Needs Herman

- [ ] Yes or no to spending art credits: kitten idle, blink and walk; Old Sack frames; big teapot
- [ ] Touch button opacity: keep 0.4 or go to 0.65
- [ ] Play it on a real iPhone and with a controller (sound, silent switch, auto-pause)
- [ ] Native-speaker check of the translations (ja, ko first)

## Whole game checkpoints

Each level passes the same five gates: **play** (beats in `docs/design-v3.md` work), **art** (no stand-ins), **feel** (sound, effects, boss tells), **checked** (tests, phone, languages, assists), **Swift** (ported).

| Act | Level | Play | Art | Feel | Checked | Swift |
|---|---|---|---|---|---|---|
| I Kitchen | 1 Shelf Life | mostly | in progress | open | tests only | open |
| I | 2 Sink or Swim | first pass, shorter than design | open | open | tests only | open |
| II Sewing Room | 4 Pins and Needles, 5 Spool Run | first pass (tests 202-203) | open | open | tests only | open |
| I | 3 Toast of the Town (boss) | first pass | open | open | tests only | open |
| II Sewing Room | 4 Pins and Needles, 5 Spool Run, 6 Cut It Out (boss) | first pass (tests 202-204) | open | open | tests only | open |
| III Waterworks | 7 Rubber Duck Regatta, 8 Down the Drain, 9 Spin Cycle (boss) | first pass (test 204) | open | open | tests only | open |
| IV Parlour and Nursery | 10 Keys to the Kingdom, 11 Toy Box Brigade, 12 The Maestro (boss) | first pass (test 204) | open | open | tests only | open |
| V Attic and Clock | 13 Attic Storm, 14 Clockworks, 15 Midnight Forever (boss) | first pass (test 204) | open | open | tests only | open |

### Milestones for the whole game

- [ ] **A. Level 1 finished** (the list above)
- [ ] **B. Act I finished** (Levels 2 and 3 to the same bar, story cards between levels). Then people outside the project play it.
- [ ] **C. Swift app plays Act I** (`docs/MILESTONES.md` M3 to M12: sprites, movement, controls, menus, audio, boss, save and unlock)
- [ ] **D. Act II**, **E. Act III**, **F. Act IV**, **G. Act V** (one level at a time)
- [ ] **H. Extras**: co-op, Shorts, Gold Reels, cosmetics, Game Center, iCloud saves
- [ ] **I. Polish and accessibility**, 60 fps on iPhone 12
- [ ] **J. TestFlight, then the App Store** (needs Herman's Apple account)

Model setup, once: `/model opusplan` (Opus thinks in plan mode, Sonnet writes the code). The helpers are advisor on Opus, builder on Sonnet, and grunt on Haiku.

Prices: `docs/pdf/button-and-bobbin-prices-by-country.pdf` is newer than `research/prices-by-country.txt`. The PDF makes the unlock about 40% cheaper in Brazil, Mexico, India and similar stores (Brazil R$ 34,90). The text file still says 25 to 35%, with Brazil at R$ 14,90, so that file is stale.
