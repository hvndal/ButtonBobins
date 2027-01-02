# Button & Bobbin: The Midnight House

iOS game (iPhone and iPad, landscape) built in Swift. A browser playtest in `web-playtest/` is used first to feel out the design, and shares numbers and strings with the Swift app. 2D run-and-gun action platformer (Bobbin picks up household-object guns) at Cuphead's level of polish, drawn like a 1930s rubber-hose cartoon. NOT a runner: free movement, big on-screen characters (18 to 23% of screen height), vertical Climb levels, a boss or mid-boss ending every level. Two thimble-sized kitten brothers: Button (ginger, carries, headbutts) carries Bobbin (warm creamy white with a thick ink outline, coral scarf, thimble helmet; rides on his back and throws, flutters, slips through gaps). They climb past the Hush, a grey fog that drains colour, up a house that wakes at midnight. 5 acts, 15 levels (Stage, Climb, Boss in every act), 5 bosses and 10 mid-bosses. Paid upfront, all 15 levels included, no locks and no in-app purchases (prices: `docs/pricing.md`). No ads, no subscriptions, offline.

## Tech (Swift decided; Herman confirmed Dec 18, 2026, do not re-litigate without asking)
- Swift 6, SpriteKit, SwiftUI for menus only. iOS 17 minimum. Xcode project, no third-party engine. Android is dropped for now.
- Physics at a fixed 120 Hz, drawing at 60 fps (ProMotion 120). Numbers come from `tuning/tuning.json` (shared with the browser playtest) and docs/design-v3.md "Spec v3".
- Paid upfront app: no StoreKit purchases, no purchase UI. 4.99 USD in tier 1, lower elsewhere (`docs/pricing.md`). Bundle prefix `com.hermanify` is a placeholder, ask before changing.
- GameController framework (up to 2 controllers, co-op), Core Haptics, Game Center, iCloud key-value store for saves.
- Strings: source is `localization/strings-<lang>.json` (7 languages: en, ja, ko, de, fr, es, pt-BR), compiled into `localization/Localizable.xcstrings` and the browser `strings.js`. Never hard-code player-facing text. Follow `localization/TRANSLATION-RULES.md` for every new string.
- Menus must be readable by VoiceOver; text-size setting.
- One texture atlas per level; all acts ship inside the app. 60 fps minimum on iPhone 12 and newer, 400 MB texture budget.
- Browser playtest (`web-playtest/`, vanilla JS) is a prototype and tuning tool, auto-published to GitHub Pages. It is not the shipping product.

## Where things are (read only what the task needs)
- `docs/ARCHITECTURE.md`: the Swift file map and the rules for adding art, kinds and levels. Read it before Swift work.
- `docs/design.md`: the full design: story, characters, moves, look, sound, all 15 level scripts. Search it, don't read it whole.
- `docs/variable-audit.md`: 170 checked numbers (jump arcs, coyote time, camera, difficulty). Use these values; they are the spec.
- `docs/art-and-audio.md`: every image, music track and sound made so far, with where it plays.
- `assets/MANIFEST.md`: how to pull the art and audio from ElevenLabs and Adobe into the project.
- `appstore/`: App Store listings for each language.
- `PROMPTS.md`: the milestone prompts Herman runs, in order.
- `docs/studio-plan.md`: build phases, languages and Japanese typography, launch plan, the Apple featuring checklist (its section 1 stack is superseded by Swift).
- `docs/CONVERSION.md`: what design v3 changes in the current build.

## Working rules (keep tokens low)
- Permanent rule (Herman, Jan 2, 2027): when a usage limit cuts the work off, continue as soon as it resets, without asking. Run IDs and next steps are in `docs/production/RESUME.md`.
- One milestone per session. When a milestone is done: update `docs/PROGRESS.md` in 5 lines or less, commit, then Herman runs `/clear`.
- Plan with the `advisor` agent (Opus), build with `builder` (Sonnet), and hand mechanical jobs (renaming files, wiring strings, running builds, summarising errors) to `grunt` (Haiku).
- Never paste whole docs into context. Grep for the section you need.
- Small diffs. Build after each change with `xcodebuild -scheme ButtonBobbin -destination 'platform=iOS Simulator,name=iPhone 16' build`; for browser playtest work run `node web-playtest/tests/run.js`. Fix before moving on.
- Readability rules from the design: everything you can touch is inked and flat-coloured; backgrounds are painted and line-free; grey is only ever the Hush; water, suds and steam are pale aqua, never pure white, so white Bobbin stays visible; hazards never rely on red versus teal alone.
- Accessibility is required, not optional: assist options (speed 75 and 50 percent, extra hit, auto-aim, pause the Hush, hazard outlines), reduce flashing, reduce shake, sound captions, left-handed layout. Assist never locks rewards.
- App Store screenshots and the preview video must show real gameplay captured from the build.

## Source of truth
- docs/design-v3.md wins over every other design file (design-v2.md, design.md, variable-audit.md) for gameplay, guns, cosmetics, layouts, camera, size and all numbers (its "Spec v3" section). The older files are for story, characters, palette and sound only.
