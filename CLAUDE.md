# Button & Bobbin: The Midnight House

iOS game (iPhone and iPad, landscape). 2D platformer with manual run, grab-and-throw and boss fights, drawn like a 1930s rubber-hose cartoon. Two thimble-sized kitten brothers: Button (ginger, runs, headbutts, throws) carries Bobbin (warm creamy white with a thick ink outline, coral scarf, thimble helmet; flutters, slips through gaps). They race the Hush, a grey fog that drains colour, up a house that wakes at midnight. 5 acts, 15 levels, 5 bosses. Free with Act I, one non-consumable 6.99 USD unlock for the rest. No ads, no subscriptions, offline.

## Tech (decided, do not re-litigate without asking)
- Swift 6, SpriteKit, SwiftUI for menus only. iOS 17 minimum. Xcode project, no third-party engine.
- StoreKit 2 non-consumable `com.hermanify.buttonbobbin.unlock` (placeholder bundle prefix, ask before changing).
- GameController framework (up to 2 controllers, co-op), Core Haptics, iCloud key-value store for saves.
- Localization: `localization/Localizable.xcstrings` (String Catalog, 7 languages: en, ja, ko, de, fr, es, pt-BR). Never hard-code player-facing text; every string comes from the catalog by key.
- 60 fps target on iPhone 12 and newer. Texture atlases per act.

## Where things are (read only what the task needs)
- `docs/design.md`: the full design: story, characters, moves, look, sound, all 15 level scripts. Search it, don't read it whole.
- `docs/variable-audit.md`: 170 checked numbers (jump arcs, coyote time, camera, difficulty). Use these values; they are the spec.
- `docs/art-and-audio.md`: every image, music track and sound made so far, with where it plays.
- `assets/MANIFEST.md`: how to pull the art and audio from ElevenLabs and Adobe into the project.
- `appstore/`: App Store listings for each language.
- `PROMPTS.md`: the milestone prompts Herman runs, in order.

## Working rules (keep tokens low)
- One milestone per session. When a milestone is done: update `docs/PROGRESS.md` in 5 lines or less, commit, then Herman runs `/clear`.
- Plan with the `advisor` agent (Opus), build with `builder` (Sonnet), and hand mechanical jobs (renaming files, wiring strings, running builds, summarising errors) to `grunt` (Haiku).
- Never paste whole docs into context. Grep for the section you need.
- Small diffs. Build after each change with `xcodebuild -scheme ButtonBobbin -destination 'platform=iOS Simulator,name=iPhone 16' build` and fix before moving on.
- Readability rules from the design: everything you can touch is inked and flat-coloured; backgrounds are painted and line-free; grey is only ever the Hush; water, suds and steam are pale aqua, never pure white, so white Bobbin stays visible; hazards never rely on red versus teal alone.
- Accessibility is required, not optional: assist options (speed 75 and 50 percent, extra hit, auto-aim, pause the Hush, hazard outlines), reduce flashing, reduce shake, sound captions, left-handed layout. Assist never locks rewards.
- App Store screenshots and the preview video must show real gameplay captured from the build.
