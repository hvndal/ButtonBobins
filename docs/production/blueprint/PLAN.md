# PLAN v2: from Level 1 in Swift to a production release

Written 2027-01-02, revised after two reviews (`PLAN-review.md` = architecture "A", `review.md` = product/design "D"; ledger in section 7). Previous text: `PLAN-v1.md` (the reviews' P: line numbers refer to it).
Baseline: HEAD 9df709b. Anchor on symbol names; line numbers drift.
Inputs (same folder): `engine.md` + `vectors.json`, `levels.md` + `levels/`, `design-system.md` (DS) + `mocks.html`, `featuring.md`, `release.md`. design-v3.md (V) wins over all of them.

Plain statement: agents can deliver a compliant, fast, accessible game with greybox content. Being featurable also needs human-made art, device playtests and rights decisions that only Herman can supply (section 5).

## 0. Facts the plan rests on
- Linux: `swift test` on a copy of the tree, Swift 6.0.3, 4 tests green. Only `Core` (later `Meta`) is testable there; App/Game/Audio need macOS CI.
- CI run 53283482970 at 9df709b is **green** (build, tests, screenshots; 16 min), but **10 of its 25 screenshots are blank** (play-07080, 11580, 17520, 18660, 20400, 24540, 28560, 30200, 30-results, 41-ipad-play; white or grey, no crashes.txt). The results screen and most of Level 1 are therefore unverified on iOS. Probable cause (not proven): `GameScene.init` runs the replay synchronously (`warp`), so a Debug fast-forward outlasts the fixed sleep; every step from 18660 up is blank, while the three lower blanks are isolated (step 7080 rendered in the film-off and film-full shots). Copy and contact sheet: `/tmp/claude-0/s/310881475680/scratchpad/blueprint/ci-53283482970/`.
- `40-ipad-title.png`: on the iPad simulator the app is upright but letterboxed on a portrait screen. Cause unverified; item for 2.6. The two earlier runs failed or were cancelled.
- Level 1 is hard-coded: `Game/Assets.swift`, `GameView.start`, `RouteTests`, `export_swift_assets.js`, one folder ref in `project.yml`. `Core/Kinds.swift` is one enum plus one switch per hook. `GameScene.drawCard` switches over `Card.Kind` with no default.
- Replay is `#if DEBUG` (`Game/DebugLaunch.swift`), so a Release/TestFlight build has no repeatable run.
- `vectors.json`: 74 vectors; 69 use Level 99, 4 Level 1, 1 Level 2. Needs setup hooks, creeping Hush, viewW and a state dump.
- Browser is a reference for L1-3 only; L4-15 are templates whose defects must not be ported (levels.md section 0). route1/2/3/99.json exist.
- Level 1 PNGs decode to about 132 MB; `pot_teapot.png` is 5549 px wide; nothing is evicted.

## 1. Policies
1. **Parity, then design-v3.** Keep RouteTests and vectors green through refactor and L2/L3 logic ports; tag `parity-browser`. After it the browser is frozen, level JSON is Swift-owned (the exporter must not overwrite it), and each V change retires named vectors and adds Swift goldens. Movement is final before any hand-authored geometry or polish.
2. **Integrator-only files:** `project.yml`, the Info.plist, `Package.swift`, `tuning/tuning.json`, `localization/strings-*.json` + `Localizable.xcstrings`, `.github/`, `tools/ci_screenshots.sh`, `App/Router.swift` (after 1.2), `docs/PROGRESS.md`, `CLAUDE.md`. Packages deliver fragments (`localization/fragments/<wp>/`, `tools/shots/<wp>.txt`, `Resources/Levels/L##/params.json`, a project.yml fragment applied before that package's CI run). Exception: W1 rows own what they list.
3. **Branches and CI:** one worktree and branch `wp/<id>` per package. A package touching app code or a Core public type pushes its branch and reads its own macOS run (PNGs looked at) before merge. The workflow cancels in progress per ref, so do not push the integration branch again until its run is read. Merges are serial.
4. **Names:** basenames are unique across the module (`Kinds_L01.swift`, `Painter_L01.swift`, `L01Tests.swift`, `Gun_<name>.swift`). Asset cache keys are level-prefixed.
5. No generated images or audio; no new art cut from the art pack; no player-facing literals; no On-Demand Resources (O2). Never loosen a test or tolerance; a retired golden names the V line that replaced it.
6. Every UI package accepts on: captions where sound carries meaning, Reduce Motion / Reduce Flashing, system accessibility defaults, text scale. Accessibility is not a final-wave task.

## 2. Module boundaries and seam contracts (created in W1)
```
ButtonBobbin/
  Core/Engine/  Core/Kinds/ (Registry, Common, Kinds_L##)  Core/Guns/
  Meta/         Foundation only, Linux-tested: save, grades, achievements, store gate, cue map, haptic patterns, input mapping, layout rects, HUD model
  Game/Scene/ Painters/ HUD/ Controls/ Effects/ Cards/ World/ Anim/
  App/Router.swift, App/DesignSystem/, App/Screens/*.swift
  Services/     Store, CloudSave, GameCenter, Haptics, Audio
  Resources/Levels/L##/, Resources/Shared/, Fonts/, Assets.xcassets, PrivacyInfo.xcprivacy
Tests/BBCoreTests/ (Engine, Vectors, Meta, Levels, Fixtures/L##)   + app-hosted test target (W0)
```
- `struct Kind: Hashable, RawRepresentable, Sendable` with `static let floor = Kind(rawValue:"floor")`. `case .floor` and `Set.contains` keep compiling (tried with 6.0.3; every `switch e.k` already has `default`).
- All mutable entity state lives in one value type `EntityData` (today's flat fields, plus `n: [String: Double]` for new per-kind numbers, so level packages do not edit a shared struct). `Entity` forwards the old names; `copy()` is one assignment.
- `EntityKind` hooks (make, step, touch, isCoral, onPounce, onDamage, onKill, onSneeze) registered in `static let` dictionaries listing all L01-L15 stubs. No `static var`, no runtime `register()`.
- `LevelDef` (data) + `LevelScript` (onStart, onStep, refill, exit cards). `Game` holds players and inputs as a list of length 1 (co-op seam).
- `Snapshot` is Codable and includes level id, RNG/take counters; **one `InputLog` format** serves goldens, Swift route fixtures, the perf build, resume after app kill (V:359) and the blooper reel (V:357).
- Services: `@MainActor protocol Haptics/Purchases/GameCenter/AudioPlaying: AnyObject`; `SaveStore` is `Sendable` over value data. Every callback that may run off-main (haptic engine, audio session, iCloud KVS, GameKit, GameController) is `@Sendable` and hops to the main actor.
- Determinism: sim state is compared with tolerance 1e-6 (camera excluded), not exact hashes (libm differs by platform; untested). A divergence beyond it is a bug to fix (own math function in Core if needed), never a wider tolerance.

## 3. Gates
- **L:** `tools/setup_swift.sh` (pinned 6.0.3 + checksum, committed in W0) then `swift build && swift test`; `tools/check_basenames.sh`; `tools/check_budget.py` (decoded bytes per level, max side 4096; report-only until 1.3); `tools/check_concurrency.sh` (no new `@unchecked Sendable`, `nonisolated(unsafe)`, `@preconcurrency` without a listed reason); `check_strings.py`.
- **B:** `node web-playtest/tests/run.js`.
- **CI:** xcodegen, build, `swift test`, `xcodebuild test`, screenshots; build.log uploaded as artifact.
- **Device (owner):** from the end of W1, run the PERF replay on an iPhone 12 and return its log; then one pass per wave from W2: feel, stutter, haptics, thumb reach; 30-minute soak. Screenshots and simulator frame times are not evidence for these.

## 4. Waves
Parallel lane **P** (path-disjoint, starts in W0, never blocks the train): owner asks, 1.5 strings, 2.10 mocks, 6.5/6.7 drafts.

### W0 Baseline and rails (serial)
| ID | Work | Accept |
|---|---|---|
| 0.1 | Confirm HEAD; **first job: fix the blank screenshots** (find the cause; app writes a ready marker after the frame is drawn instead of fixed sleeps; script fails the run on a blank or single-colour PNG; rotate to landscape) | L, B, CI recorded; all shots show the game; a planted blank fails CI |
| 0.2 | Commit inputs: specs to `docs/blueprint/`, vectors to `Tests/BBCoreTests/Vectors/`, `tools/setup_swift.sh` (the script, not the toolchain) | fresh clone passes L |
| 0.3 | CI: Xcode 26+ / iOS 26 SDK pinned; simulators created with `simctl create` by exact type and runtime; app-hosted test target (needed by 2.4); XcodeGen-managed Info.plist (ProMotion `CADisableMinimumFrameDurationOnPhone`, fonts, controller keys, encryption flag, orientations) | version in log; test step runs; built plist checked |
| 0.4 | Gate scripts of section 3; ARCHITECTURE.md rewritten to section 2; PROGRESS; map to MILESTONES/PROMPTS (W1-3 = rest of M7-M12, W4 = M11 Act I, W5 = M13-14, W6 = M15-16/19, W7 = M18 archive) | green |

### W1 Seams (land serially 1.1, 1.3, 1.4, 1.5, 1.2, 1.6; green macOS build after every merge)
Work may be developed in parallel where paths are disjoint (1.4, 1.5); merges may not.
| ID | Owns | Work | Accept |
|---|---|---|---|
| 1.1 Core | `Core/**`, `Tests/**`, `Package.swift`, compile fixes in `GameScene` | First commit on unrefactored code: state dump + goldens over route1, and one calling `forceRestart()` after each night-light. Then section 2 contracts, stubs, one file in `Meta/` (manifest needs it) | goldens unchanged; app builds |
| 1.3 Export | `tools/export/**`, `Resources/**`, `Game/Assets.swift`, every Level1 call site (GameView, RouteTests, AudioManager, Menus, project.yml fragment) | Exporter per level number with `tools/export/level_NN.js` plug-ins; level.json for L1-3 and L99; provenance per art key; per-level preload and purge; split textures over 4096; one compiled ASTC texture atlas per level and per boss phase (V:516, 531), so budgets are measured on what ships | two exports identical; atlases in the built app; budget gate green |
| 1.4 Vectors | `Core/Engine`, `Kinds_L99`, vector tests, `tools/trace/**` | Runner, hooks, creeping Hush mode, viewW, route2/3/99 traces, Linux ticks-per-second benchmark with floor | L99 and L1 vectors + save-merge pass within 0.0015; the L2 vector is added by 2.1 |
| 1.5 Strings | `localization/**`, merge/check tools | Reconcile 49 catalog-only and 8 JSON-only keys; fragment merge; DS section 11 keys | no key lost, 7 languages, regen no-op |
| 1.2 App seams | `App/**`, `Game/**`, `Services/**`, shots script | Screens/cards split; Router with route cases and settings fields frozen; painter registry; facades `AudioPlaying`/`Haptics`/`InputSource` wired at every call site; move `Audio/`, `Save/`, `Store/`, `Captions.swift` behind them; cache tuning values at init, guard label setters; level id through start/results/save | film-off frozen shots match a baseline captured after the 0.3 pin; menus compared by eye |
| 1.6 Perf and motion rails | `Game/Anim/**`, `Game/Scene/Film*`, perf config | Replace the full-screen film shader (overlay grain/vignette, bloom off unless device allows); prewarm audio; `PERF` build configuration = Release + replay + frame-time and memory log; sheet manifest + player (24 fps, Bobbin layer on anchors, 8-way aim, boil, per-phase atlases, V:487-499) with full-size placeholder atlases so memory and fps are measured under final load | PERF build replays route1; manifest test |

### W2 Parity logic, platform, design (2.0 first, rest parallel)
| ID | Owns / work | Accept |
|---|---|---|
| 2.0 | `Core/Engine`, `Core/Guns`, `Game/Cards` call sites: climb camera, `clearMinY`, one-way pads, Hush off, suds hook, `onBolt`, `unlimitedAmmo`, cut/act cards, Pocket, Crossbow | goldens unchanged; macOS build |
| 2.1 / 2.2 | L2 Sink+Ladle / L3 Crackle: kinds, logic, exported level.json, export plug-in; placeholder drawing only (painters and shot polish are 4.2/4.3) | route2 / route3 trace parity; L2 vector (2.1) |
| 2.3 | `Meta` save: versioned + `bb.save.v2` migration, merge (never merges unlock), grades, Gold Reels, take counter, achievement rules | table tests incl. corrupt/foreign saves |
| 2.4 | Store, CloudSave, GameCenter, `.storekit`, entitlements. Store object created at app launch; StoreKit entitlements are the truth, not saved `unlocked` | `SKTestSession` buy/restore/refund/Ask to Buy in the app-hosted target. iCloud and Game Center are compile-only without signing; say so |
| 2.5 | Audio masters, loops, interruptions, ducking, captions, Core Haptics per V | every sfx id from Core has a file and caption rule |
| 2.6 | AppIcon, launch screen, privacy manifest (CA92.1), drop UIRequiresFullScreen and handle any size (fix iPad letterbox) | script checks built .app; iPad at two sizes |
| 2.7 | Design system, fonts + OFL, subset tool; text styles scale to 200% (AX5) for rows, headlines, captions and HUD, else Larger Text is not claimed | glyph coverage, contrast script, style sheet at AX5 |
| 2.8 | Touch and controller: stick, press states, safe areas, left-handed, movable and resizable buttons, glyphs, disconnect pause, focus | LayoutRects 667x375 to 1366x1024, 44 pt, no overlap |
| 2.9 | Signing and TestFlight workflow (needs O4) | unsigned archive; with secrets, a build |
| 2.10 (lane P) | Mocks before screen work: real default HUD (bells and cat face in world) on the brightest level with enemy shots; level title, death, Freed!, gun pickup, cold open, boss intro, controller intertitle; logo lettering and floor/shadow on Title; results with "what cost the next grade" and new-best/Gold Reel seal; scroll cue in Assist; fix credits overflow and German button labels; keep boss clear of the right arc; drawn programme frames, curtains, lever toggles, cutaway map as code-drawn kit (final art O10) | screenshots at 667x375 and 1366x1024, de and ja |

End of W2: tag `parity-browser`.

### W3 Design-v3 movement, screens, loop
**Movement train** (one integration branch; merges only whole):
| ID | Work | Accept |
|---|---|---|
| 3.3 | Route DSL and recorder that emits `Fixtures/L##/route.json`; `DebugLaunch` takes a level; shots addressed by named marker; geometry linter (gaps vs max jump, reachability, mid-boss gates exit) | clears parity L1-3; planted bad level fails |
| 3.1 | V movement (engine.md s21): pounce 260/380, Flutter, wall jump/slide, mantle, camera, Hush never chases in Stages, purr dash input | one test per Spec v3 number; retired vectors listed |
| 3.2 | Headbutt Rise, Tail-Spin, Close Shave, Breakaway, Swap Hitch, Brother Toss, Claw Scramble, Story/Expert; sim side of every assist (fourth bell, pause the Hush, auto-aim, Sure Claws, Auto-Throw), hold/toggle; game speed 75/50 (also owns the `GameScene` accumulator line and audio rate) | move tests; identical step traces at any speed |
| 3.2g | Geometry retune of L1-3 for the new numbers; re-record routes and screenshot markers | routes clear with no assists; linter clean |

Screens and loop, parallel to the train: 3.4 Title/credits+privacy link; 3.5 Map; 3.6 Pause/Options/Assist (owns settings and every assist toggle, VoiceOver labels and announcements for all screens and game events; Difficulty sits in its own row, not under the assist heading); 3.7 Results; 3.8 Unlock; 3.9 HUD + cards (also hazard outlines, Differentiate Without Colour, still line boil toggle); **3.10 Take loop** (V:350-359: exact progress and best-take ghost, restart under 1 s, Bobbin's hint, Rehearsal, boss phase marks, resume after app kill, blooper reel and lobby-card share); **4.4 Game feel starts with 3.1** (hit-stop, trauma shake, punch, impact frames, death gags, Hush drain, transitions; reduce paths).
Accept for screens: CI on PRs en+de at smallest size and 1.3x; the full matrix (about 224 launches) runs on demand, sharded by language; look at the PNGs.

### W4 Act I to release quality
| ID | Work | Accept |
|---|---|---|
| 4.1-4.3 | L1-3 to V "Level scripts", painters, shot polish | every beat present; pacing lint (V:563-564, mid-boss 34-52 s, V:557); route, linter, round-trip |
| 4.6 World (`Game/World`) | V:83-101: parallax + macro blur, reacting background, foreground fade, carryables with act effects, surface verbs, footsteps/room tone, scale pull-back | checklist against V items 1-15 |
| 4.7 First minute | 6 s cold open, intertitle, opening, chalk glyph after 2 fails, safe first use of each verb | first input under 60 s (UI test); unaided playtest clears first screens (owner) |
| 4.5 | UI smoke (title to results, unlock, pause), `performAccessibilityAudit`, on-device playtest log (boss clear rate, deaths per room, quit point; exported by the tester, no third-party tracking) | green |

**G1a (gates W5):** PERF build on a real iPhone 12 and a ProMotion device with placeholder full-size atlases: steady 60 / 120, memory within budget (O13), film cost; owner approves feel. Without O4, run from Xcode with a personal team.
**G1b (V:516 slice gate, needs O10 art):** L1 and L3 with final heroes and boss sheets; same fps/memory targets; touch gate (70% of touch-only testers clear L1 in 3 tries or fewer, up+Special misfires under 5%); 20-player playtest. If SpriteKit + ASTC misses memory, decide the Metal 2D renderer before Act II. Gates further drawing and any public preview. The G1a/G1b split is a delta from V (O14).
With no device play at all, W5 stops after 5.0 and 5.1.

### W5 Acts II-V (greybox code-drawn shapes; largest, least certain)
Level and gun packages never edit `Core/Engine`: they put engine requests in their report, and one engine owner per batch applies them (same rule in W4).
5.0 serial: water, wind, light/dark, gravity, ropes, rear gunner. 5.1 parallel: one package per remaining gun. 5.2 one package per level L04-L15 owning `Kinds_L##`, `Painter_L##`, `Levels/L##`, `L##Tests`, fragments; three at a time, one act at a time, playtest after each. Accept: every "new" item in the script, mid-boss/boss gates the exit, no-assist route, linter, pacing lint, shots per set piece. Source V; HP/phases from V.
5.3 Payoffs: ending, mother-cat cuts, living house map, gallery, Shorts, boss rush, timer, epilogue. 5.4 Cosmetics: proposed out of 1.0 (O9).
Audio for L4-15, guns and bosses is supplied by Herman (no generation here); the level package owns cue wiring; a mix and listening pass closes each act.
**Cut line (set now, O9):** if Acts II-V are not on track at the date Herman sets, ship Act I free with no unlock UI or IAP (release.md s3) and rewrite the listing.

### W6 Release polish
6.1 Accessibility audit and device pass (claim only tested labels). 6.2 Device-measured performance fixes, load under 3 s. 6.3 Localisation, native review. 6.4 Final art and audio: new frame counts, anchors and hitboxes go through the 1.6 manifest, so tests and routes are rerun; provenance shows no pack key. 6.5 Listing matches what ships (5 bosses + 10 mid-bosses; no co-op claim if cut), keyword byte limits, screenshots and preview from the build. 6.6 **iOS 27 SDK** bump, resizable windows, iPhone Duo screenshots (required for April 2027 submissions, release.md s0; do earlier if shipping then). 6.7 **Launch kit:** drafts for pre-order, In-App Events, custom product pages, promo art brief, press kit; `requestReview` (V:378), Game Center achievements and access point, games category + Game Mode keys, MetricKit crash/hang reports.

### W7 Submission
Release archive, TestFlight, IAP attached to first build, review notes, featuring nomination dated backwards from release (T-90 days preferred, T-14 minimum; T = Herman's date), release. Done = featuring.md section A rows pass, L/B/CI green on the tag, device tested.

## 5. Owner only (default keeps agents moving; ask all at W0)
| # | Decision / action | Default meanwhile | Needed by |
|---|---|---|---|
| O1 | Art rights of pack-derived sprites | placeholder, scrub names | external testers |
| O2 | Drop On-Demand Resources (CLAUDE.md asks first) | bundle everything | W1 (1.3) |
| O3 | Price 9.99 vs .storekit 6.99, launch price, Family Sharing | 9.99 test config, UI prints `displayPrice` | W7 |
| O4 | Bundle/product ids, developer account, agreements, signing secrets | placeholders, personal team | 2.9, G1a |
| O5 | Co-op in 1.0: yes or no | defer; seam kept; listing drops it only with a yes to deferring | end of W2 |
| O6 | Confirm: Story is a difficulty (locks ribbons/Gold Reels, V:576), assists never lock | as stated | before 3.6 |
| O7 | Music licence; public repo holding SFX. Private repo makes macOS CI minutes a cost | no external TestFlight or public preview until cleared | before first external build |
| O8 | Commission icon redraw; name/trademark | ref 29 as placeholder | W7 |
| O9 | 15 levels vs Act I first, cut-line date, cosmetics in 1.0 | build to 15 | date at W0, decide at G1a |
| O10 | Human art: first an L1 room, hero run cycle, one boss set (our gate for nominating); then about 4,500 drawings; audio; native Japanese read | greybox | order at W0, needed G1b |
| O11 | Device, controller, playtesters, App Store Connect forms, age rating, privacy, trader status, URLs, nomination | drafts only | each wave, W7 |
| O12 | Mac with keyboard (V:21) vs CLAUDE.md "iPhone and iPad" | iPhone and iPad only | end of W3 |
| O13 | Texture budget: CLAUDE.md 400 MB vs V:531 700 MB | gate at 400 | G1a |
| O14 | Deltas from V: G1 split; HUD pill on by default under 430 pt height; button opacity 0.6 | V (40% opacity, no pill); split proposed | G1a |

## 6. Risks
1. Content is the schedule: L4-15, most mid-bosses, 4 act bosses and 9 of 11 guns exist in neither codebase.
2. Art (O1, O10) can block nomination, screenshots and submission regardless of code.
3. iPhone 12 performance and memory are unmeasured until a device run.
4. App-side code is written blind; macOS CI is slow and currently the only compiler.
5. Movement change invalidates geometry and routes; the train and order above are the guard.
6. The 1.1 refactor touches all of Core with only an L1 trace.
7. SDK deadlines and new screen shapes (April 2027).
8. Featuring is Apple's editorial choice.

## 7. Review ledger
"Acc" accepted, "Part" partly, "Rej" rejected. Architecture items are numbered as in the coordinator's list (1-24), then extras from PLAN-review.md.
| A | Verdict | Where / why |
|---|---|---|
| 1 | Acc | policy 4, gate L |
| 2 | Acc | Kind struct, 1.1 compile fixes, serial W1 with macOS build. Alternative to per-kind state type: `EntityData`, less GameScene churn |
| 3 | Acc | 2.0 owns Game/Cards call sites |
| 4 | Part | 0.2 commits specs and vectors; commits a toolchain setup script, not the toolchain (large binary) |
| 5 | Acc | 1.4 / 2.1 split |
| 6 | Acc | 3.3, DebugLaunch, markers; routes are re-recorded in the same train, so 3.1 does not merge without them (they cannot be recorded before the new movement exists) |
| 7 | Acc | 1.2 facades and moves |
| 8 | Acc | 1.3 plug-ins, 1.2 Router/settings freeze, 3.2 speed, fragments |
| 9 | Acc | 0.3 |
| 10 | Acc | policy 4 |
| 11 | Acc | policy 3 |
| 12 | Part | film-off was already in v1 so grain is moot for the diff; exact simulator, baseline after pin adopted |
| 13 | Acc | W3 accept |
| 14 | Acc | 2.4 |
| 15 | Acc | 1.6 PERF |
| 16 | Acc | section 2 |
| 17 | Acc | 1.6 |
| 18 | Acc | 1.3, 1.6 |
| 19 | Acc | 1.3, budget gate |
| 20 | Acc | 1.2 |
| 21 | Acc | 0.3 managed plist (INFOPLIST_KEY coverage unverified) |
| 22 | Acc | section 2 |
| 23 | Acc | section 2, precaution (inferred, not observed) |
| 24 | Acc | 2.4 |
| extras B9, C8, D6, E5 | Acc | 1.1, EntityData, 1.4 benchmark, gate L |

| D | Verdict | Where / why |
|---|---|---|
| 1 | Part | painters and shots move after 3.1. Deferring geometry is rejected: route2/3 trace parity needs level.json, which the exporter produces by machine; only hand retune waits |
| 2 | Acc | 3.2g |
| 3 | Part | G1b carries V's gates; split into G1a/G1b because V's full gate needs human art that would otherwise stall all work (O14) |
| 4 | Acc | 1.6, 4.4 with 3.1 |
| 5 | Acc | policy 6 |
| 6 | Acc | section 5; "needed by" is wave-relative, no calendar invented |
| 7 | Acc | 6.6 |
| 8 | Acc | 1.6, 6.4 |
| 9 | Acc | O10 |
| 10 | Acc | 4.6 |
| 11 | Acc | 4.7, 2.10 |
| 12, 13 | Acc | 3.10, section 2 |
| 14 | Acc | 5.3 |
| 15 | Part | agents wire and mix; cannot produce or audition audio here. Licence now blocks external builds (O7) |
| 16 | Part | 6.7; Mac is an owner scope question (O12) |
| 17 | Acc | 3.2; O5 |
| 18 | Acc | 2.7 |
| 19, 20 | Acc | 2.10; deltas from V are O14 |
| 21-24 | Acc | 2.10 |
| 25 | Part | move Difficulty out of the assist heading (3.6). No real conflict to settle first: V:576 gates a difficulty, CLAUDE.md protects assists (O6 is a confirm) |
| 26 | Acc | O8 |
| 27 | Acc | gate Device, 4.5 |
| 28 | Acc | pacing lint, playtests |
| 29 | Acc | W5 cut line, O9 |
