# Milestones

Each milestone is one PR-sized commit on `claude/festive-noether-kynuml`. A milestone is done when the GitHub Actions build is green and `docs/PROGRESS.md` has a 5-line entry.

| ID | Name | Blocked by | Exit check |
|----|------|-----------|-----------|
| M0 | Orientation: this file, ARCHITECTURE.md | none | files committed |
| M1 | Xcode project skeleton (XcodeGen, SwiftUI shell, SpriteView, xcstrings, StoreKit config, CI) | none | CI build green; `app.name` shown |
| M2 | Pull the assets | ElevenLabs connector | INVENTORY.md written (blocked until connector available) |
| M3 | Placeholder sprites and atlases | M2 | atlas per act in target |
| M4 | Run and jump (feel) | M1 | flat test level playable; debug overlay |
| M5 | The brothers (Swap, Flutter, Headbutt, Pounce, Throw, Brother Toss, Purr) | M4 | moves work, rider hit rules |
| M6 | Camera, the Hush, night-lights, respawn | M5 | 60 fps overlay on test scene |
| M7 | Level data format and Level 1 "Shelf Life" | M6 | Level 1 completable |
| M8 | Controls: GameController, Core Haptics, left-handed layout | M5 | controller and haptics paths compile |
| M9 | Menus and UI (SwiftUI, cinema-programme style) | M1 | all 7 languages render without overflow |
| M10 | Audio manager and music cues | M2, M7 | cues play per level script |
| M11 | First boss | M5, M7 | boss beaten in test |
| M12 | Save, unlock (StoreKit 2), iCloud key-value | M9 | save round-trip test |
| M13 | Levels 2 to 15 (one at a time) | M11 | each level completable |
| M14 | Shorts, Gold Reels, extras | M12, M13 | unlocks persist |
| M15 | Polish and accessibility pass | M13 | assist options verified |
| M16 | App Store and TestFlight | M15, owner's Apple account | upload from CI |

Numbering follows `PROMPTS.md`. Each milestone's details live there.
