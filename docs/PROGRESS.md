# Progress
(One line per finished milestone: date, milestone, what works, what is left.)

## 2026-12-14 · M0 done, M1 pushed, CI not yet verified
- M0: docs/ARCHITECTURE.md and docs/MILESTONES.md committed (01cc6e1).
- M1: XcodeGen project.yml, SwiftUI shell, SpriteKit title scene showing app.name, StoreKit config, and macos-15 build workflow pushed (79d6fae).
- Not verified: the session cannot read GitHub Actions results for this repo, so the build status is unknown.
- Next: confirm the M1 build is green, then start M4.

## 2026-12-14 · M2 done (assets pulled, not in Xcode target)
- M2: 98 files from ElevenLabs flow IZjCCzbMSckM72Mazm5i in Art/Reference (27 PNG), Audio/Music (20 m4a), Audio/SFX (51 caf). Inventory in assets/INVENTORY.md (eb347fa).
- Left: fix boss and jingle IDs in assets/MANIFEST.md (they are session IDs); SFX S42 name vs its kettle-whistle prompt; afconvert was replaced by ffmpeg (same output formats).
- Next: M1 CI still unverified. M4 after that.
