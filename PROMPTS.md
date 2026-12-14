# Prompt playbook for Claude Code

How to run it cheaply:
- Open this folder in Claude Code. Run `/model opusplan` once: Opus thinks in plan mode, Sonnet writes the code.
- Start every milestone in plan mode (Shift+Tab until it says plan mode), paste the prompt, approve the plan, then let it build.
- The three helper agents in `.claude/agents/` do the rest: `advisor` (Opus) plans and reviews, `builder` (Sonnet) codes, `grunt` (Haiku) does the mechanical jobs. The prompts say which to use.
- After each milestone: check it runs on your iPhone, then `/clear`. Use `/compact` if a session gets long.
- Never ask it to "build the whole game". One milestone at a time.

---

## M0. Orientation (plan mode, about 2 minutes)
```
Read CLAUDE.md and skim the headings of docs/design.md and docs/variable-audit.md. Do not write code. Ask the advisor agent for the module structure of a SpriteKit iOS game for this design (scenes, entity and component layout, input layer, level data format, save system, audio manager, localization), then write it to docs/ARCHITECTURE.md (under 600 words) and a numbered milestone list to docs/MILESTONES.md that matches the M1 to M16 headings in PROMPTS.md.
```

## M1. Xcode project skeleton
```
Using docs/ARCHITECTURE.md, have the builder agent create the Xcode project ButtonBobbin: Swift 6, SpriteKit, iOS 17, iPhone and iPad, landscape only, a SwiftUI app shell that hosts a SpriteKit scene. Add localization/Localizable.xcstrings to the target with all 7 languages. Add a StoreKit configuration file with the non-consumable unlock. Add a placeholder scene that shows the localized app.name string. Build for the simulator and fix all errors. Then initialise git and commit.
```

## M2. Pull the assets
```
Have the grunt agent follow assets/MANIFEST.md: use the ElevenLabs connector to download every completed asset from flow IZjCCzbMSckM72Mazm5i into Art/Reference and Audio, named as the manifest says, and convert the audio. Then write assets/INVENTORY.md listing every file with its size. Report anything that failed. Do not add them to the Xcode target yet.
```
(If the ElevenLabs connector is not set up in Claude Code, download from the flow page by hand into those folders and skip to the inventory step.)

## M3. Placeholder sprites
```
Have the grunt agent slice Art/Reference action poses, enemy roster, props and the two platform kits into separate transparent PNGs using ImageMagick (trim on the flat light-grey background), named by what they show, into Art/Placeholder/<sheet>/. Then the builder agent packs them into one texture atlas per act and adds them to the target. These are placeholders; final art comes later.
```

## M4. Run and jump (the feel)
```
Plan with the advisor agent, then build: the auto-run, variable jump, coyote time, jump buffer, landing squash, gravity and terminal velocity, exactly as specified in docs/variable-audit.md (movement and jump parts). Test level: a flat ground strip with gaps and ledges. Touch input: right half tap or hold to jump. Add a debug overlay (off in release) that shows speed and air time. Build and fix.
```

## M5. The brothers
```
Plan with the advisor agent, then build Swap, Flutter, Headbutt, Pounce, Throw (pick up and throw a box), Brother Toss and the Purr meter with Purr Dash, using docs/design.md "How it plays" and the matching numbers in docs/variable-audit.md. Add the touch buttons Swap and Throw, and swipe up to throw. Rider hit = Bobbin tumbles off and must be picked up; second hit restarts from the last night-light. Build and fix, then ask the advisor to review the diff.
```

## M6. Camera, the Hush, night-lights
```
Build the camera (look-ahead, vertical deadzone and the 1.2x zoom-out for set pieces, per docs/variable-audit.md camera part), the Hush (grey wall that follows at the speed the level script sets and drains colour with a shader), night-light checkpoints, fall and respawn with the retry jingle, and the colour-return effect. Keep 60 fps on iPhone 12: test with a performance overlay.
```

## M7. Level data format and Level 1
```
Have the advisor agent propose a level data format (JSON per level: tiles, objects, enemies, night-lights, ribbons, Hush speed, music cue) that a non-coder can edit. Then build Level 1 "Shelf Life" from its script in docs/design.md (grep "Level 1 ·"), including the three Lost Ribbons with their tells and the score map. Play it start to finish in the simulator and fix anything that blocks completion.
```

## M8. Controls on every device
```
Add full GameController support (one controller for solo, two for co-op with player 2 as the rider), Core Haptics (jump land, hits, the Purr meter as a rising purr), the left-handed layout and button-size setting, and the "controller connected" and co-op toasts from the String Catalog. Test on iPhone and iPad sizes.
```

## M9. Menus and UI
```
Build in SwiftUI with the 1930s cinema-programme look from docs/design.md (UI section): title screen, main menu, the house map level select (use the house cut-away art as a placeholder), pause menu ("Intermission"), results card, settings with every assist and accessibility option listed in CLAUDE.md, and the language list. Every word comes from Localizable.xcstrings. Then have the grunt agent run the app in each of the 7 languages and screenshot each menu into docs/loc-check/ so text overflow can be spotted; fix any overflow.
```

## M10. Audio
```
Build the audio manager: music per act with seamless loops, boss themes, jingles, all sound effects mapped to the events in docs/art-and-audio.md, room ambience loops, ducking under jingles, separate music and effects volumes, and sound captions for the cues marked in the String Catalog (caption.*). Respect the iPhone silent switch for effects as Apple expects.
```

## M11. First boss
```
Plan with the advisor agent, then build Ol' Crackle from the Level 3 script (grep "Boss: Ol' Crackle"): title card, taunt, 3 phases, the 2-beat attack tells, weak spot with the stitched X, hit-stop, and the freed-object payoff. Then build the rest of Level 2 and 3. Play Act I end to end.
```

## M12. Save, unlock, iCloud
```
Build the save system (levels cleared, ribbons, Gold Reels, settings) with iCloud key-value sync, and the StoreKit 2 unlock: paywall after Act I using the unlock.* strings, restore purchases, locked acts on the map. Test purchase, restore and a failed purchase with the StoreKit configuration file.
```

## M13. Levels 4 to 15 (repeat once per level)
```
Build Level <N> from its script in docs/design.md (grep "Level <N> ·") using the level data format and the existing systems. Add only what the script calls new. If it has a boss, follow the boss section. Play it start to finish, fix blockers, update docs/PROGRESS.md, then stop.
```
Run `/clear` between levels. Use the advisor review after each boss level.

## M14. Shorts, Gold Reels, extras
```
Build the Lost Ribbon counter, Shorts unlocking every 9 ribbons, Gold Reel times, the Extras menu (gallery, cartoons, epilogue) as described in docs/design.md.
```

## M15. Polish and accessibility pass
```
Ask the advisor agent to review the whole project against CLAUDE.md working rules and the accessibility list, and produce a fix list. Then the builder fixes it item by item. Then profile on a real iPhone for frame drops and memory, and fix the worst three.
```

## M16. App Store
```
Have the grunt agent prepare App Store Connect metadata from appstore/ (one file per language; Spanish file has separate keywords for Mexico and Spain), add the final icon from the manifest to the asset catalog, and write a checklist for screenshots: capture real gameplay in each language with the captions from each appstore file, at the required iPhone and iPad sizes. Then archive for TestFlight.
```
