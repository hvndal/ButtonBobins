# Conversion plan: current build to design v3

Status: PLAN ONLY. No code changed. Read it, then say go.

## Decision recorded
Herman, Dec 18: **keep Swift, SpriteKit and SwiftUI as the shipping stack.** The Tech section of `docs/studio-plan.md` (TypeScript, Vite, PixiJS v8, Capacitor, IndexedDB) and the matching "Tech" block in the merged `CLAUDE.md` are NOT adopted. `web-playtest/` stays the vanilla JS prototype that feels out the design; `ButtonBobbin/` is the product. `docs/design-v3.md` wins for gameplay, guns, layouts, camera, size and numbers.

## What v3 changes in the design (gameplay)
Run-and-gun action platformer, not a runner. Free movement and aiming. 5 acts x (Stage, Climb, Boss); every level ends in a mid-boss or boss (15 fights). Bobbin rides and fires household-object guns (10 at launch, one per Stage/Climb, plus a secret one). Four buttons (Jump, Throw, Special, Swap) plus floating stick. Health is three bells on Bobbin's scarf. "The world is the level": every platform is a giant real object, 1 cm = 78 pt, characters 18 to 23% of screen height.

## Code that assumes the old design (web-playtest/)
| Area | Today | v3 |
| --- | --- | --- |
| Scale | 1 KL = view width / 30; body 1.35 KL tall (tuning.json) | 1920x1080 frame, 1 cm = 78 pt; kittens 2.5 to 3.2 cm; 18 to 23% screen height |
| Physics rate | fixed 60 Hz (`physics.fixedHz`) | design-v3 says 120 Hz; studio-plan says 60 Hz. **Conflict: owner decides.** Rec: 120 Hz physics, 60 fps draw |
| Movement | my manual walk 2.5 / run 5.0 KL/s, Schmitt stick | run 520 pt/s, stop in 0.06 s, instant turn, plant/aim, duck, wall-jump, mantle, claw scramble |
| Headbutt, Purr | Headbutt and Purr Dash built | Special = Headbutt Dash / Tail-Spin, 0.10 s dodge window, Close Shave, Purr Dash costs 5 pips |
| Health | old tumble/rider health | 3 bells, 1.2 s safety, 4th bell in assist |
| Hush | slow advancing wall | never chases in Stages; rises only in Levels 2 and 8 at 70/s; in bosses it drains arena areas |
| Camera | lead in facing direction | floor line in bottom 12 to 18%, far layers 0.3x in Climbs, 2 s pull-back once per level |
| Controls | 3 buttons + stick (Controls task unfinished) | exactly 4 buttons: Jump 110 pt, Throw 90, Special 90, Swap 70; no swipes |
| Levels | L1, L2 run-and-jump courses, L3 stub | L1 "Shelf Life" 4 min with Pepper Mill, Old Sack mid-boss, teapot finale; L2 Climb; L3 boss |
| Combat | none (stomp/headbutt only) | flick (endless, 4 dmg), guns, ammo shown on Bobbin, EX, Breakaway, rear gunner |
| Price | 6.99 USD in tuning/design/CLAUDE refs | 9.99 USD (5.99 launch week); cosmetics separate. Herman decides (CLAUDE.md) |

## What carries over unchanged
Menus, level select, results card, how-to card, save (`save.js`), full screen and zoom lock, the auto-publish pipeline to gh-pages, the test harness and `window.BB` hook, strings pipeline, art stand-ins, `tuning.json` as single source.

## What must be rewritten (browser prototype)
Scale and units (KL to pt), physics constants, movement (plant, duck, wall, mantle, scramble), health and bells, the Hush rules, camera, touch layout (4 buttons), all enemy and gun code (new), Level 1 and Level 2 layouts, boss framework (Ol' Crackle), and tests 2, 10, 12, 14, 15, 43 to 57 plus both recorded routes.

## Swift side (`ButtonBobbin/`)
Still a skeleton (title scene, StoreKit config). Nothing to unpick. It should read `tuning/tuning.json` (add the file to the bundle) so browser and Swift share numbers. Swift needs: SpriteKit fixed-step loop matching the chosen Hz, GameController (2 pads), Core Haptics patterns from design-v3 "Haptics", iCloud KVS, StoreKit 2 unlock, Game Center, on-demand resources for Acts II to V. Port notes live in `docs/BROWSER-TO-SWIFT.md`.

## Strings
v3 ships `localization/strings-<lang>.json` (138 keys, 7 languages) and `TRANSLATION-RULES.md`. The Swift decision says `localization/Localizable.xcstrings` is the runtime catalog. Plan: keep the JSON files as the source and generate the `.xcstrings` and the browser `strings.js` from them (extend `web-playtest/tools/build_strings.py`). Follow TRANSLATION-RULES for every new key.

## Merged files to reconcile back to Swift (proposed, NOT applied)
- `CLAUDE.md`: replace the Tech block with Swift 6, SpriteKit, SwiftUI menus, iOS 17, StoreKit 2, GameController, Core Haptics, iCloud KVS, xcodebuild command; fix "Small diffs" to `xcodebuild`; keep the new genre line and Source of truth.
- `PROMPTS.md`: milestones M0 to M3 assume Vite/PixiJS; restore the Swift milestones, keep the v3 gameplay milestones.
- `docs/studio-plan.md` section 1 and "Wrapping": mark superseded by Swift. Sections 2 to 5 (phases, languages, launch, Apple checklist) stay valid. The "Android" step becomes a later question.
- `README.md` line "then Android and iOS": reword.

## Proposed order after approval
1. Reconcile docs above, tuning.json to v3 numbers (units decision first).
2. Movement and 4-button controls on the prototype (v3 "How it moves").
3. Level 1 "Shelf Life" as designed, with flick and Pepper Mill.
4. Old Sack mid-boss, then Level 2, Level 3 Ol' Crackle.
5. Swift skeleton reads tuning.json; port once Act I plays well.

## Questions for Herman
1. Physics rate: 120 Hz (design-v3) or 60 Hz (studio-plan)?
2. Unlock price: 9.99 USD (v3) or keep 6.99?
3. Android: drop it for now (Swift/iOS only)?
4. May I reconcile CLAUDE.md and PROMPTS.md back to Swift?
