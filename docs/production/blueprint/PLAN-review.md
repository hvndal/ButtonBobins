# Adversarial review of PLAN.md (Swift/SpriteKit architecture)

Code at 9df709b. Tags: [V] verified by command or reading code, [I] inferred. [L] Linux can catch, [CI] needs macOS, [D] needs device or owner. Rows refer to PLAN.md package IDs. Paths are relative to /home/user/ButtonBobins.
CI note: run 53283482970 (9df709b) shows "Build for simulator" success and "Simulation tests" success; screenshots were still running when checked. The two runs before it failed or were cancelled. `gh run view` works here, so 0.2's "retrieval unproven" is partly answered; `--log-failed` on run 53281827961 returned nothing, so upload build.log as an artifact.

## A. Blockers (fix before W1 starts)

A1. Duplicate basenames break the app target. Section 2 puts `Core/Kinds/L01.swift` and `Game/Painters/L01.swift` in one module. swiftc 6.0.3: `error: filename "L01.swift" used twice` [V]. Linux gate cannot see it (Painters are not in BBCore).
Replace: `Kinds_L01.swift`, `Painter_L01.swift`, `L01Tests.swift`; same rule for Core/Meta/Services names (Input, Audio, Haptics, Store). Add to gate L: `find ButtonBobbin -name '*.swift' -printf '%f\n' | sort | uniq -d` must be empty.

A2. The app stops compiling from 1.1 until 1.2, and nobody can tell. [V for the dependencies, I for the outcome]
- GameScene switches on `e.k` (Game/GameScene.swift:366) and reads flat Entity fields; 1.1 turns `k` into a string id and moves state into per-kind values. 1.1 does not own Game/**.
- 1.3 moves Level1, which is hard-coded in Game/Assets.swift:24, App/GameView.swift:79, Tests/BBCoreTests/RouteTests.swift:14, tools/export_swift_assets.js:14, Audio (Assets.url at Audio/AudioManager.swift:22), App/Menus.swift:46. 1.3 owns only some.
- W1 accepts for 1.1/1.3/1.4 are Linux only.
Replace: (1) `struct Kind: Hashable, RawRepresentable, Sendable` with `static let floor = Kind("floor")` so `case .floor` and `.contains` keep compiling; keep old field names as computed forwards until 1.2. (2) 1.1 owns GameScene compile fixes. (3) Every W1 row's accept includes "macOS build green"; integrator lands W1 serially: 1.1, 1.3 (with all path call sites, incl. RouteTests), 1.4, 1.5, 1.2.

A3. Core changes in W2 break exhaustive switches outside the owner. `switch card.kind` (Game/GameScene.swift:662, last case :689) has no default; 2.0 adds cut/act cards and does not own Game/** [V]. Same class: `GameEvent` with `drainEvents` (:159), `Phase`, `Shot.Kind`.
Replace: 2.0 owns `Game/Cards/**` call sites, or 1.2 gives card/event painters a `default:`/registry. Any package touching Core public types needs a CI build before merge.

A4. Inputs live only in /tmp. vectors.json, levels/*.json, engine.md, design-system.md and the Swift toolchain are in the scratchpad. Worktree agents in a fresh container and CI cannot read them; a reboot loses them [V paths, I effect].
Add to 0.1: commit specs to `docs/blueprint/`, vectors to `Tests/BBCoreTests/Vectors/`, and add `tools/setup_swift.sh` (pinned 6.0.3 with checksum).

A5. 1.4 accept is circular: 4 vectors use Level 1 and 1 uses Level 2 (69 use 99) [V count], but L2 is ported in 2.1.
Replace: "W1: L99 and L1 vectors pass; the L2 vector is added by 2.1". route2.json and route3.json already exist in web-playtest/tests [V]; 1.4 only needs traces, not new routes. route99 is 99-level only.

A6. W3 destroys the screenshot rig. tools/ci_screenshots.sh:7 copies the browser's route1.json and :38 replays fixed steps to 32600. After 3.1 changes movement, that input log no longer plays L1, so play shots and `30-results` are wrong or never reached [I]. Nothing in 3.x updates DebugLaunch or the script.
Add to 3.3: emit `Fixtures/L##/route.json` from the Swift DSL; `DebugLaunch.route()` takes a level; script copies those and addresses shots by named marker or x position, not step number. 3.1 is not done until these are re-recorded.

## B. Ownership gaps and merge conflicts

B1. No owner for existing `Audio/`, `Save/`, `Store/` folders and `Game/Captions.swift` (2.3-2.5 own new Meta/Services paths). Two `SaveModel`/`StoreManager` types or dead files will result. 1.2 should move them to Services/Meta behind protocols, before W2.
B2. 2.5 and 2.8 change APIs called from GameScene, GameView, Menus (AudioManager.shared, UIImpactFeedbackGenerator, Controls). They own none of those. Have 1.2 define the facade (`AudioPlaying`, `Haptics`, `InputSource`) and wire it; W2 only implements.
B3. L2/L3 art export has no owner: 1.3 exports level.json for L1-3 but only moves L01 art; exporter is one script with level1 painters. 2.1/2.2 would both edit it. Give 1.3 a `tools/export/level_NN.js` plug-in layout and list those files under 2.1/2.2.
B4. `App/Router.swift`, `App/DesignSystem/**`, `Meta/Save` settings fields: 3.4-3.9 all need edits and none owns them (Story/Expert, grades, game speed). Name one W3 owner (3.6 for settings, integrator for Router) and freeze route cases and settings fields in 1.2/2.3.
B5. Game speed 75/50 is an accumulator change in GameScene.advance plus audio rate, not Core. 3.2 owns only Core/Engine. Give the Game/Scene line to 3.2 or 4.4.
B6. Asset cache keys are global strings (`disc:key`, `paint:key`, art name in Game/Assets.swift). Parallel painters will collide silently. Require level-prefixed keys.
B7. project.yml additions nobody supplies: `Resources/**` is excluded in project.yml, so Assets.xcassets, PrivacyInfo.xcprivacy, Fonts, Levels (folder ref) each need explicit entries [V exclude]. 2.6/2.7 must deliver a fragment and the integrator must apply it before that package's CI.
B8. Unit/UI test target appears only in 4.5, but 2.4 needs StoreKitTest (`SKTestSession`), which `swift test` cannot host. Create the app-hosted test target in 0.2 or 1.2 and add an `xcodebuild test` step.
B9. Package.swift `sources: ["Core","Meta"]` with `path: "ButtonBobbin"`: 1.1 must commit a file in Meta, or the manifest fails [I]. RouteTests moves with the export (A2).

## C. What cannot be verified without a Mac or device

C1. Linux covers Core and Meta only. Agents on Game/App/Services write blind, then the integrator merges many into one run. Replace section 3 CI: each app package gets its own branch run before merge (needs push permission); workflow has `cancel-in-progress: true`, so never push the integration branch again until the run is read.
C2. Screenshot pixel-diff (1.2) is not deterministic as written: `pick()` takes a name prefix and `ds[-1]` (ci_screenshots.sh:12); film grain is driven by wall time; shots use fixed sleeps [V code, I flake]. Create the simulator by exact device type and runtime with `simctl create`, run with `-bbFilm off`, and capture the baseline only after 0.2's Xcode pin.
C3. The 3.4-3.9 matrix does not fit: about 8 screens x 7 languages x 2 sizes x 2 text sizes = 224 launches at 9 s or more, against a 20 min step and 45 min job timeout [V limits, I count]. A 667x375 simulator must be created (do not assume one exists). Render menus with `ImageRenderer` in the test target, or shard with a job matrix and run only on demand.
C4. StoreKit: `simctl launch` is not known to apply a .storekit file [verify]; use SKTestSession for state. With `CODE_SIGNING_ALLOWED: NO`, entitlements are not embedded, so iCloud KVS and Game Center are compile-only in CI [I]. Say so in 2.4 accept.
C5. Never provable in CI: touch feel, 120 Hz, fps, memory, haptics, audio loop seams, interruptions, controller, safe areas on real hardware. Simulator frame-time logs (4.5, 6.2) are not evidence; delete them as accept criteria.
C6. Replay is `#if DEBUG` (Game/DebugLaunch.swift) and TestFlight is Release, so G1 has no repeatable run on device. Add a `PERF` build flag with replay and an on-screen/log frame-time histogram (MetricKit or CADisplayLink), owned by 4.5.
C7. Linux goldens vs Apple: sim state uses libm (Combat.swift:36,110-142; Kinds.swift:78,194,212; Game.swift:393,401) [V]. An exact per-tick hash made on Linux x86_64 may differ on arm64 macOS [I, untested]. Replace "state hash" with sampled state compared at 1e-6, or hash values rounded to 1e-6 with camera fields excluded.
C8. "Round-trip per kind" only checks fields the dump prints, so a field missing from both `copy()` and dump passes. Put all mutable state in `struct EntityData` so copy is one assignment.

## D. Performance on iPhone 12 (all unmeasured; ordering matters)

D1. Film filter: `SKScene.shader` with `shouldEnableEffects` (GameScene.relayout, :72-85) renders the whole scene offscreen, then 15 texture reads per pixel (Film.swift: 3 fringe + 12 bloom, plus cos/sin in the loop) on about 3 MP, default `soft` [V code, I cost]. Move to before G1: grain and vignette as overlay sprites or a no-bloom shader; bloom off unless device numbers allow. Also `relayout` rebuilds the SKShader on each size change (:79).
D2. Hitches: `Assets.art` decodes with `UIImage(contentsOfFile:)` on first use inside `render` (Assets.swift:36); AudioManager builds AVAudioPlayer on first sfx. Add per-level `SKTexture.preload` and prewarmed audio in 1.3/2.5, not 6.2.
D3. Memory: L1 PNGs decode to 132 MB (art plus baked; measured from headers), `pot_teapot.png` is 5549x494, cache and node `pool` never evict. 1.3 covers purge and split; add Linux gate `tools/check_budget.py` (decoded bytes per level, max side 4096).
D4. Per frame: `label()` reassigns fontSize, fontColor, numberOfLines, width unguarded; string keys are interpolated per node; GameScene has 36 lines with `t.d`/`t[...]`, and `JSONValue` path lookup splits the string each call (Core/JSONValue.swift) [V]. Cache numbers in a struct at init; guard label setters. Owner: 1.2, since 6.2 is after level authoring.
D5. `SpriteView(preferredFramesPerSecond: 120)` without `CADisableMinimumFrameDurationOnPhone` stays at 60 on ProMotion iPhones. With the key, D1 cost must fit 8.3 ms. Whether that key, `UIAppFonts` and controller keys can be set through `INFOPLIST_KEY_*` is unverified; safest is one XcodeGen-managed Info.plist owned by the integrator, created in 0.2.
D6. Linux benchmark to add in 1.4: ticks per second of `Game.tick` on the longest level, with a floor.

## E. Swift 6 concurrency

E1. Registries: `static var` in any registry fails: "static property 'painters' is not concurrency-safe" [V, 6.0.3]. Contract: `static let` dictionaries built from a literal listing all stubs; no runtime `register()`.
E2. Meta protocols: a nonisolated `protocol SaveStore` with a `@MainActor` conformer fails: "main actor-isolated instance method cannot be used to satisfy nonisolated protocol requirement" [V]. Decide in 1.1: `@MainActor protocol Haptics/Purchases/GameCenter: AnyObject`; SaveStore either `@MainActor` or `Sendable` with value data.
E3. Runtime trap risk, compile may pass: closures formed inside `@MainActor` services and called off-main (CHHapticEngine reset/stopped handlers, AVAudioSession and iCloud KVS notifications, GameKit authenticate handler, GCController notifications). Require `@Sendable` closures that hop with `Task { @MainActor in }` [I, D to confirm].
E4. `StoreManager` is never instantiated (no `StoreManager(` call) [V], so nothing finishes transactions. 2.4 must create it at app launch and make StoreKit entitlements, not the saved `unlocked` flag (Save/SaveModel.swift), the source of truth.
E5. Gate: fail on new `@unchecked Sendable`, `nonisolated(unsafe)`, `@preconcurrency` unless listed with a reason. Xcode's compiler and iOS 26 SDK differ from Linux 6.0.3; the Xcode pin should land before W1 so new diagnostics appear once.

## F. Suggested order change
W0: commit inputs (A4), pin Xcode, Info.plist, test target, basename/budget gates, build.log artifact.
W1: 1.1 (with shim) -> 1.3 -> 1.4 -> 1.5 -> 1.2 (facades, preload, tuning cache), macOS build green after each.
Before G1: D1, D2, C6 perf build. W3: 3.3 also re-records replay routes before 3.1 merges.
