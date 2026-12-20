# Prompt playbook for Claude Code (design v3; Swift is the shipping stack, browser playtest first)

Read docs/studio-plan.md once (its section 1 stack is superseded: the shipping game is Swift, SpriteKit and SwiftUI; the vanilla JS build in web-playtest/ is a playtest prototype; Android is dropped for now). Phases: A = M0 to M12 (the Act I vertical slice, played first in web-playtest/), B = M13 (one level per session), C = M18 (the Swift iOS build), D = M14 to M16 and M19 (extras, polish, stores, Apple checklist). Where a milestone below says TypeScript, PixiJS, Vite or Capacitor, read it as the web-playtest prototype plus the Swift port; ask before using that stack.

How to run it cheaply:
- Open this folder in Claude Code. Run `/model opusplan` once: Opus thinks in plan mode, Sonnet writes the code.
- Start every milestone in plan mode (Shift+Tab until it says plan mode), paste the prompt, approve the plan, then let it build.
- The three helper agents in `.claude/agents/` do the rest: `advisor` (Opus) plans and reviews, `builder` (Sonnet) codes, `grunt` (Haiku) does the mechanical jobs. The prompts say which to use.
- After each milestone: check it runs in the browser (and on your phone's browser), then `/clear`. From M18 on, check the iOS build too. Use `/compact` if a session gets long.
- Never ask it to "build the whole game". One milestone at a time.

---

## R. Convert your current build to design v3 (DONE: see docs/CONVERSION.md)
```
The design changed: docs/design-v3.md now overrides docs/design.md and docs/variable-audit.md for gameplay, layouts, camera, size and numbers. Read CLAUDE.md, then design-v3.md's "What changed and why", "How it plays" and "Spec v3". With the advisor agent, list every part of the current code that assumes an auto-runner (forced forward speed, sprint and trot, the old rider-tumble health, camera look-ahead and 1.2x zoom-out, the Hush as a chasing wall, character scale at 8% of screen height). The stack also changed to TypeScript and PixiJS for the browser (docs/studio-plan.md): list what can be ported (level data, tuning numbers, strings, assets) and what must be rewritten. Write the plan to docs/CONVERSION.md, then stop and show me the plan before changing code.
```
Then run M4 to M7 again in order: they replace the old movement, brothers, camera and Level 1.

## M0. Orientation (plan mode, about 2 minutes)
```
Read CLAUDE.md, docs/studio-plan.md and docs/design-v3.md (it overrides docs/design.md and docs/variable-audit.md). Do not write code. Ask the advisor agent for the module structure of a TypeScript + PixiJS v8 game for this design (fixed-step loop, scenes, entity and component layout, input layer for keyboard, touch and Gamepad API, level data format, save system on IndexedDB, audio manager, localization from localization/strings-<lang>.json, the HTML menu layer), then write it to docs/ARCHITECTURE.md (under 600 words) and a numbered milestone list to docs/MILESTONES.md that matches the headings in PROMPTS.md.
```

## M1. Project skeleton (browser)
```
Using docs/ARCHITECTURE.md, have the builder agent create the project: Vite, TypeScript (strict), PixiJS v8, a fixed-step 60 Hz loop, a landscape canvas that letterboxes to any screen, an HTML layer for menus, a loader for localization/strings-<lang>.json with the browser language as default, and npm scripts typecheck, build, test (Vitest). Show the localized app.name on a placeholder scene. Run typecheck, build and test, fix all errors, then initialise git and commit.
```

## M2. Pull the assets
```
Have the grunt agent follow assets/MANIFEST.md: use the ElevenLabs connector to download every completed asset from flow IZjCCzbMSckM72Mazm5i into Art/Reference and Audio, named as the manifest says, and convert the audio. Then write assets/INVENTORY.md listing every file with its size. Report anything that failed. Do not wire them into the game yet.
```
(If the ElevenLabs connector is not set up in Claude Code, download from the flow page by hand into those folders and skip to the inventory step.)

## M3. Placeholder sprites
```
Have the grunt agent slice Art/Reference action poses, enemy roster, props and the two platform kits into separate transparent PNGs using ImageMagick (trim on the flat light-grey background), named by what they show, into Art/Placeholder/<sheet>/. Then the builder agent packs them into one texture atlas per level (KTX2 compressed, with a PNG fallback) and wires them into the loader. These are placeholders; final art comes later.
```

## M4. Move and jump (the feel)
```
Plan with the advisor agent, then build free movement exactly as "Spec v3" in docs/design-v3.md says: snappy run, stop and turn, duck, variable jump, coyote time, jump buffer, wall-slide and wall-jump on grip surfaces, climbing ropes and threads, one-way platforms. Characters are drawn big: Button 195 points tall in a 1080-tall frame. Test room: a floor, a two-screen-tall wall with grip strips, a rope and three one-way ledges. Touch: floating stick on the left half, Jump button on the right. Add a debug overlay (off in release) for speed and air time. Build and fix.
```

## M5. The brothers
```
Plan with the advisor agent, then build the brothers from docs/design-v3.md ("How it plays", "Bobbin Breakaway", "Spec v3"): Bobbin riding as a separate layer pinned to an anchor on Button's sprite, the endless Flick in 8 directions with auto-fire toggle, aiming without moving under 25% stick, Swap, Headbutt, Flutter, Pounce on coral things, Big Throw, the Purr meter with 5 pips and Purr Dash, the 3 health bells with 1.2 s safety, and Bobbin Breakaway (automatic, with the setting to make it manual). Touch: 4 buttons in a right-hand arc, no swipes. Build and fix, then ask the advisor to review the diff against the numbers in Spec v3.
```

## M5b. Bobbin's arsenal
```
Plan with the advisor agent, then build the gun system from docs/design-v3.md "Bobbin's arsenal": one gun plus the endless flick, pickups that replace the held gun, ammo shown on Bobbin (no counter), Bobbin's Pocket (pick one cleared gun on the title card), EX on Y or double-tap Throw for 1 purr pip, home bonus, weak and resisted rules, the pickup moment (freeze, star ring, lettered name). Build the Pepper Mill and the Soap Bar first as the two reference guns, each with its world interaction, then stop and ask the advisor to check the damage numbers against Spec v3.
```

## M6. Camera, Climbs, the Hush, night-lights
```
Build the three camera modes from Spec v3 (Stage follow with look-ahead, Climb shaft lock with the pair 40% up from the bottom, fixed boss screens), the 2-second scale-moment pull-back, foreground objects fading to 35% when they cover the pair, night-light checkpoints, the death card with "Try again" preselected and a restart under 1 s, pause on backgrounding, and the Hush as a rising grey floor for Climbs plus the colour-drain shader. Keep the frame rate on iPhone 12: test with a performance overlay.
```

## M7. Level data format and Level 1
```
Have the advisor agent propose a level data format (JSON per level: layers, objects with their background-to-play behaviour, enemies, night-lights, ribbons, set pieces, scale moment, camera mode, music cue) that a non-coder can edit. Then build Level 1 "Shelf Life" from docs/design-v3.md (grep "Level 1 ·"), including the teapot set piece, the scale moment, the mid-boss Old Sack and the three ribbons. Play it start to finish in the simulator and fix anything that blocks completion.
```

## M8. Controls on every device
```
Add full Gamepad API support from design-v3.md's controls table (LT plant, RT Purr Dash, RB swap; one pad for solo, two for co-op with player 2 as Bobbin), button prompts that match the pad type (Xbox, PlayStation, Switch), pause when a pad disconnects, keyboard controls, the opening "Best played with a controller" intertitle card (intro.controller strings), a haptics interface (Vibration API in the browser for now; Core Haptics arrives at M18) for landing, hits, the purr meter and Breakaway, the resizable and movable touch buttons that hide when a pad connects, and the left-handed layout. Test in Chrome and Safari on desktop and on a phone.
```

## M8b. New on-screen words
```
Have the advisor agent list every new on-screen word in docs/design-v3.md that is not yet in localization/Localizable.xcstrings (gun names, the gun pickup shouts, wardrobe and shop, Photo Mode, Rehearsal mode, grades). Add them to localization/strings-en.json with a context note and a max length, then translate them into ja, ko, de, fr, es and pt-BR following localization/TRANSLATION-RULES.md (translate by scene, pin down words with two meanings, use the glossary, back-translate). Have the grunt agent check that every key exists in all 7 languages.
```

## M9. Menus and UI
```
Build the menus as the HTML layer over the canvas, with the 1930s cinema-programme look from docs/design.md (UI section): title screen, main menu, the house map level select as a cutaway dollhouse (rooms light up when cleared, "Play Again" and the best grade on every cleared level), pause menu ("Intermission"), results card, settings with every assist and accessibility option in CLAUDE.md plus a text-size setting, and the language list. Use real buttons and labels so screen readers can read every menu. Fonts per docs/studio-plan.md (Japanese: Kaisei Decol titles, Zen Maru Gothic body; Korean: Hahmlet, Gowun Dodum), subset to the characters in the string files, with Japanese line-break rules. Every word comes from the string files. Then have the grunt agent screenshot each menu in each of the 7 languages into docs/loc-check/ and fix any overflow.
```

## M10. Audio
```
Build the audio manager: music per act with seamless loops, boss themes, jingles, all sound effects mapped to the events in docs/art-and-audio.md, room ambience loops, ducking under jingles, separate music and effects volumes, and sound captions for the cues marked in the String Catalog (caption.*). Start audio only after the first tap or key press (browsers require it); on iOS (M18) respect the silent switch for effects as Apple expects.
```

## M11. First boss
```
Plan with the advisor agent, then build Ol' Crackle from Level 3 in docs/design-v3.md (grep "Boss: Ol' Crackle"): title card, taunt, 3 phases split 35/35/30% of 2,400 health, warning poses of at least 0.8 s, the scrolling egg-timer phase, hit-stop, the "Freed!" card and the unlock offer after it. Then build Level 2 (the sink Climb and the Ladle). Play Act I end to end, then run the engine check from design-v3.md "Production plan": measure texture memory with the largest boss sheet loaded in Safari on an iPhone 12 and report whether it fits the 400 MB budget and holds 60 fps. Then have the grunt agent build the free Act I demo for itch.io (ending on the full-game card) and stop.
```

## M12. Save, unlock, cosmetics
```
Build the save system on IndexedDB (levels cleared, ribbons, Gold Reels, guns in the Pocket, earned cosmetics, settings) behind an interface that M18 can back with iCloud, and a purchase interface with a fake store for the browser: paywall after Act I using the unlock.* strings, restore purchases, locked acts on the map. Then add the cosmetics from docs/design-v3.md (Cosmetics, the Premium tier, Wonder Weapons and the Wardrobe) as one-time products sold only to unlock owners (fixed prices, no currency, no randomness), the wardrobe screen, the toy-theatre purchase reveal, earned items unlocked through play, and the free Photo Mode. The shop stays hidden until Act I is cleared. Test purchase, restore and a failed purchase with the fake store.
```

## M13. Levels 4 to 15 (repeat once per level)
```
Build Level <N> from its script in docs/design-v3.md (grep "Level <N> ·") using the level data format and the existing systems. Add only what the script calls new, including its set piece and its mid-boss or boss. Play it start to finish, fix blockers, update docs/PROGRESS.md, then stop.
```
Run `/clear` between levels. Use the advisor review after each boss level.

## M14. Shorts, Gold Reels, extras
```
Build the Lost Ribbon counter, Shorts unlocking every 9 ribbons, Gold Reel times, the Extras menu (gallery, cartoons, epilogue) as described in docs/design.md.
```

## M15. Polish and accessibility pass
```
Ask the advisor agent to review the whole project against CLAUDE.md working rules and the accessibility list, and produce a fix list. Then the builder fixes it item by item. Then profile in Safari on a real iPhone 12 and on a mid-range Android phone for frame drops and memory, and fix the worst three.
```

## M16. Store pages
```
First have the advisor agent bring every other appstore/ file in line with appstore/en-US.md (design v3: "action" instead of "runner" in keywords, 15 boss fights, climbing, best played with a controller), translating only the changed lines and following localization/TRANSLATION-RULES.md. Then have the grunt agent prepare App Store Connect and Google Play metadata from appstore/ (one file per language; Spanish has separate keywords for Mexico and Spain), the final icon from the manifest, and a checklist for screenshots and an app preview under 30 seconds: real gameplay in each language with the captions from each appstore file, at the required iPhone, iPad and Play sizes.
```

## M17. Android build (dropped for now, skip)
```
Have the builder agent add Capacitor with the Android platform: landscape, immersive full screen, the Gamepad API working, haptics through the Capacitor plugin, Google Play purchases through cordova-plugin-purchase behind the M12 purchase interface (same product ids), back button opens Intermission. Build a release bundle, test on one real Android phone, and fix the worst three performance problems.
```

## M18. iOS build (the flagship)
```
Have the builder agent build the SpriteKit and SwiftUI iOS game from tuning/tuning.json and the web-playtest level data, with the native extras: Core Haptics tuned per event, Game Center (sign-in, about 30 achievements from docs/design-v3.md, leaderboards for Gold Reel times and the boss rush, the access point in the main menu), StoreKit 2 purchases behind the M12 purchase interface with Family Sharing on, iCloud key-value save sync, safe areas, the silent switch for effects. Test on an iPhone 12, an iPad and as an iPad app on a Mac. Archive for TestFlight.
```

## M19. Apple featuring check
```
Have the advisor agent go through the 30-item checklist in docs/studio-plan.md ("Apple featuring") against the real build, mark each item pass or fail with what it saw, and write docs/APPLE-CHECK.md. Then the builder fixes every fail, smallest first.
```

