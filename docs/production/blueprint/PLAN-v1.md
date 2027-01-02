# PLAN: from Level 1 in Swift to a production release

Written 2027-01-02. Baseline: HEAD 9df709b (committed by another agent while this was written; the facts below were read at 2651e85 plus that diff, uncommitted then). Anchor on symbol names; line numbers drift.
Inputs (same folder): `engine.md` + `vectors.json`, `levels.md` + `levels/`, `design-system.md` + `mocks.html`, `featuring.md`, `release.md`. design-v3.md wins over all of them.

## 0. Facts the plan rests on
- Core is green on Linux: `swift test` on a scratch copy of the tree, Swift 6.0.3, 4 tests, 0 failures, about 30 s (copy in `work-plan/copy`). App/Game/Audio code cannot be compiled here; only macOS CI can.
- A `Core` + `Meta` single-module SwiftPM target builds (tried on the copy): `.target(name: "BBCore", path: "ButtonBobbin", exclude: ["Resources","Game",...], sources: ["Core","Meta"])`. The app compiles the same files without `import`, so new Foundation-only logic goes in `Meta/` and is testable here.
- Seams missing today:
  - `Core/Kinds.swift`: one `Kind` enum and one switch each in `make`, `stepKind`, `touch`, `onKill`, `onPounce`, `isCoral`. Every level would edit it.
  - `Core/Entity.swift`: flat field list with hand-written `copy()` (a forgotten field silently breaks checkpoints); unknown kind hits `preconditionFailure`.
  - `Core/Game.swift`: Level 1 baked in (`beat.bpmByLevel.1`, `act-i-kitchen-foxtrot`, `e.idx == 4` Mill refill, `Shot.Kind` without crossbow, `Card.Kind` without cut/act, Hush never creeps).
  - App: `GameView.start` (`start(1)`, `level1.json`, `record(1,…)`), `Assets.url("Level1/…")`, one folder reference in `project.yml`, `export_swift_assets.js` writes only Level1.
  - `GameScene.drawEntity` and `App/Menus.swift` (all screens) are monoliths.
- `vectors.json` does not run as is: 69 of 74 use Level 99 (kinds `springboard crackboard crust dish` are not in Swift), setup hooks (`placePlayer givePips giveGun options setInputSource restartAtCheckpoint`), a creeping Hush, camera keys at viewW 10.368, and `player.*` state paths needing a state dump.
- The browser is a reference only for L1-3. L4-15 are templates with defects that must not be ported (levels.md section 0).

## 1. Policies
1. **Parity, then design-v3.** Keep RouteTests and vectors green through the refactor and the L2/L3 ports. Tag `parity-browser`. From then the browser is a frozen reference: each design-v3 change (engine.md section 21) retires named vectors and adds Swift-owned goldens. Movement must be final before any level geometry is authored.
2. **Shared files have one integrator per wave:** `project.yml`, `Package.swift`, `tuning/tuning.json` (also no edits by level packages), `localization/strings-*.json` + `Localizable.xcstrings`, `.github/`, `tools/ci_screenshots.sh`, `docs/PROGRESS.md`, `CLAUDE.md`. Packages deliver fragments: `localization/fragments/<wp>/<lang>.json`, `tools/shots/<wp>.txt`, `Resources/Levels/L##/params.json`.
3. One git worktree and branch `wp/<id>` per package; integrator merges in the listed order, runs the gate, pushes. Agents do not commit outside their owned paths.
4. No generated images or audio; no new art cut from the art pack; no player-facing literals; no On-Demand Resources (see O2).
5. Never loosen a test or tolerance to pass it; a retired golden names the design-v3 line that replaced it.

## 2. Module boundaries (created in wave 1)
```
ButtonBobbin/
  Core/Engine/    Game, Player, Combat, Camera, Hush, Cards, Snapshot, Entity, Input, Events, Tuning, StateDump
  Core/Kinds/     KindRegistry, Common (floor ledge wall hazard cog ribbon nl box), L01.swift ... L15.swift, L99.swift
  Core/Guns/      GunRegistry, one file per gun
  Meta/           Foundation only, tested on Linux: Save/ (data, merge, grades, achievements, settings),
                  Store/ (unlock gate), Audio/ (CueMap, haptic patterns), Input/ (mapping, LayoutRects, HUD model)
  Game/Scene/     GameScene (loop, camera, node pool)
  Game/Painters/  PainterRegistry, L01.swift ... L15.swift
  Game/HUD/  Game/Controls/  Game/Effects/
  Game/Cards/       opening, level title, death, Freed (moved out of GameScene.drawCard)
  App/Router.swift, App/DesignSystem/, App/Screens/{Title,Map,Pause,Options,Results,Unlock,Credits}.swift
  Services/       Store, CloudSave, GameCenter, Haptics, Audio
  Resources/Levels/L##/{level.json, art.json, params.json, art/, baked/, audio/}, Resources/Shared/, Resources/Fonts/,
  Resources/Assets.xcassets, Resources/PrivacyInfo.xcprivacy
Tests/BBCoreTests/  Engine/, Vectors/, Meta/, Levels/L##Tests.swift, Fixtures/L##/
```
Seam contracts:
- `protocol EntityKind` (static: names, solid, make, step, touch, isCoral, onPounce, onDamage, onKill, onSneeze; default no-ops). `Entity.k` becomes a string id; per-kind state is a value type in the entity so `copy()` cannot miss it. A round-trip test per kind: snapshot, step, restore, compare state dump.
- `LevelDef` (data: built flag, length, climb, Hush mode, music, bpm, pockets, cards) + `LevelScript` (onStart, onStep, refill, exit cards).
- W1 creates all L01-L15 stub files (Core, Painters, Tests) and registry entries, so later packages edit only their own files.
- `protocol SaveStore`, `Purchases`, `Haptics`, `GameCenter` in Meta; implementations in Services; screens take them by injection, with fakes for screenshots.
- Second-player seam: `Game` holds players and per-player input as a list of length 1, so co-op stays possible (O5).
- Level packages that need an engine change put the request in their report; the wave's single `Core/Engine` owner applies it.
- `Router` owns navigation; each screen is a view with inputs and closures.

## 3. Gate commands
- **L (Linux):** `export PATH=/tmp/claude-0/s/310881475680/scratchpad/swift-tc/swift-6.0.3-RELEASE-ubuntu24.04/usr/bin:$PATH && cd <worktree> && swift build && swift test` (the toolchain lives in the scratchpad; re-download 6.0.3 if gone).
- **B (browser untouched or still green):** `node web-playtest/tests/run.js`.
- **CI (macOS):** integrator pushes the branch; `ios-build.yml` runs `xcodegen`, `xcodebuild … build`, `swift test`, `tools/ci_screenshots.sh`. Reading results (`gh run list/view/download`) is unproven (PROGRESS 2026-12-14); W0 proves it or arranges for Herman to paste logs. A package needing CI is not done until the run is read and the PNGs are looked at.
- Linux Swift 6.0.3 is not Xcode's compiler: Linux green does not prove the app builds.

## 4. Waves

### W0 Baseline (serial, 1 agent)
| ID | Owns | Work | Accept |
|---|---|---|---|
| 0.1 | repo | Confirm 9df709b and any later in-flight commits; record the baseline | L, B green; CI green; screenshots read |
| 0.2 | `.github/`, `tools/ci_screenshots.sh` | Runner with Xcode 26+ and iOS 26 SDK, pinned; print `xcodebuild -version` and `simctl list devices` (the script picks "iPhone 16", which the new image may lack); prove log/artifact retrieval | CI log shows version; no empty device; PNGs downloaded |
| 0.3 | docs | Rewrite `docs/ARCHITECTURE.md` to section 2 (it says 60 Hz, another layout, last-write-wins saves); PROGRESS entry; map this plan to MILESTONES (W1-3 = M7-M12 remainder, W4 = M11 Act I, W5 = M13-14, W6 = M15-16/19, W7 = M18 archive) | committed |

### W1 Seams (order: 1.1; then 1.3, 1.4, 1.5 in parallel; then 1.2)
During W1, `project.yml` is the integrator's (1.3 supplies the folder-ref change) and `tools/ci_screenshots.sh` is 1.2's.
| ID | Owns | Work | Accept |
|---|---|---|---|
| 1.1 Core seams (serial) | `Core/**`, `Tests/**`, `Package.swift` | **First commit, on unrefactored code:** `StateDump` plus a Swift golden (per-tick state hash over route1, and a second run calling `forceRestart()` after each night-light; route1 never restarts, so restore is untested today). Then layout of section 2, registries, LevelDef/Script, all L## stubs | L: RouteTests and both goldens unchanged; round-trip per kind |
| 1.3 Export | `tools/export*`, `Resources/**`, `Game/Assets.swift` | Exporter takes a level number; painters per level (today the list is specific to `level1.js`); writes `level.json` for L1-3 and L99; records provenance (source file, pack or not) per art key; L01 moved to `Levels/L01`; per-level texture cache with purge; split textures over 4096 px (`pot_teapot` is 5549 wide) | two L01 exports identical; every art key in level.json exists |
| 1.4 Vectors and traces (holds `Core/Engine` after 1.1) | `Core/Engine/**`, `Core/Kinds/L99.swift`, `Tests/BBCoreTests/Vectors/**`, `tools/trace/**`, `Fixtures/**` | Vector runner, test hooks, creeping Hush as a level mode, viewW; generate route2, route3, route99 traces from the browser (Node and Playwright work here) | L: 74 vectors + 3 save-merge pass within 0.0015, or each failure listed with cause and fixed |
| 1.5 Strings | `localization/**`, `tools/merge_strings.py`, `check_strings.py` | Reconcile the 49 catalog-only and 8 JSON-only keys into JSON; generator; fragment merge; Hahmlet brackets; design-system section 11 keys | `python3 tools/check_strings.py`: no key lost, 7 languages complete, placeholders match, regen is a no-op |
| 1.2 App seams (last) | `App/**`, `Game/**` except `Assets.swift`, `tools/ci_screenshots.sh` | Split screens and cards, Router, painter registry, level id through start/results/save; screenshot script reads `tools/shots/*.txt` | CI: film-off frozen replay shots pixel-diff clean against W0; menus compared by eye |

### W2 Parity ports and platform (2.0 serial first, the rest parallel)
| ID | Owns | Work | Accept |
|---|---|---|---|
| 2.0 Shared L2/L3 needs (serial) | `Core/Engine/**`, `Core/Guns/**` | Climb camera, `clearMinY`, one-way pads, Hush off, rising suds hook, `onBolt`, `unlimitedAmmo`, cut/act cards, Pocket options, Crossbow | L: goldens and vectors unchanged |
| 2.1 L2 port | `Core/Kinds/L02`, `Painters/L02`, `Levels/L02`, its tests | Sink climb, Ladle | L: route2 trace parity; CI shots |
| 2.2 L3 port | `Core/Kinds/L03`, `Painters/L03`, `Levels/L03`, its tests | Crackle 3 phases | L: route3 trace parity; CI shots |
| 2.3 Save and rules | `Meta/Save/**` + tests | Versioned save + migration from `bb.save.v2`, merge (never merges unlock), grades D-S, Gold Reels, take counter, achievement rules | L: table tests incl. corrupt and foreign-version saves |
| 2.4 Store + cloud + Game Center | `Meta/Store`, `Services/{Store,CloudSave,GameCenter}`, `.storekit`, entitlements | Product, buy, restore, `currentEntitlements`, revocation, pending; KVS; GameKit | L: gate logic with fake. CI: try StoreKitTest (`SKTestSession` on the `.storekit` file) for buy/restore/refund/Ask to Buy (unverified that it works on this runner); screenshots of each unlock state. Sandbox purchase is owner |
| 2.5 Audio + haptics | `Meta/Audio`, `Services/{Audio,Haptics}`, `Resources/Shared/audio` | Audio/ masters instead of browser mp3, seamless loops, interruption/route handling, ducking, captions; Core Haptics per design-v3 "Haptics" | L: every sfx id emitted by Core has a file and caption rule; CI build |
| 2.6 Compliance | `Resources/{Assets.xcassets,PrivacyInfo.xcprivacy}`, plist fragment, `tools/check_bundle.sh` | AppIcon, night launch screen, CA92.1, encryption flag, controller keys, ProMotion key, drop UIRequiresFullScreen and handle resize | CI: script on the built .app checks icon, manifest, plist keys; iPad shots at two sizes |
| 2.7 Design system | `App/DesignSystem/**`, `Resources/Fonts/**`, subset tool | Tokens, fonts + OFL texts, text scale, button/card styles (design-system sections 2-6) | L: glyph coverage of all strings, contrast script; CI shot of a style sheet |
| 2.8 Controller + touch | `Meta/Input`, `Game/Controls/**` | Floating stick, press states, safe areas, left-handed, glyphs, disconnect pause, menu focus | L: input mapping and LayoutRects at 667x375 to 1366x1024 (44 pt targets, no overlap); CI shots |
| 2.9 Signing and TestFlight pipeline | `.github/workflows/release.yml`, export options, signing settings | Move `CODE_SIGNING_ALLOWED: NO` to CI flags; archive and upload job reading secrets (needs O4) | CI: unsigned archive succeeds; with secrets, a TestFlight build appears |

Merge order: 2.0 first; 2.3 before 2.4; 2.7 first among UI. End of W2: tag `parity-browser`.

### W3 Design-v3 engine and screens (engine: 3.3, then 3.1, then 3.2, serial; screens in parallel)
| ID | Owns | Work | Accept |
|---|---|---|---|
| 3.3 Route kit (first) | `Tests/BBCoreTests/Levels/Support`, `tools/route/` | Scripted-input DSL (vector segment shape), recorder, geometry linter (gap and height against max jump, items reachable, exit gated by mid-boss) | L: on the parity engine, re-scripts clear L1-3; linter flags a planted bad level |
| 3.1 Movement | `Core/Engine/**`, `tuning.json` | engine.md section 21: pounce, Flutter, wall jump/slide, mantle, camera, Hush never chases in Stages, purr dash input | L: one test per Spec v3 number; retired vectors listed; re-scripted L1-3 routes clear |
| 3.2 Moves and health (after 3.1) | same | Headbutt Rise, Tail-Spin, Close Shave, Breakaway, Brother Toss, Claw Scramble, Story/Expert, Sure Claws, Auto-Throw, hold/toggle, game speed 75/50 | L: move tests; game speed gives identical step traces; L1-3 routes clear |
| 3.4-3.9 Screens (parallel) | 3.4 Title/confirm/credits+privacy link; 3.5 Map; 3.6 Pause/Options/Assist (live apply, system accessibility settings); 3.7 Results; 3.8 Unlock (each its `App/Screens` file); 3.9 `Game/HUD`+`Game/Cards` (HUD, level title, death, Freed) | per design-system.md | CI: each screen x 7 languages x 667x375 and 1366x1024, plus 1.3x text; no clipping (look at the PNGs) |

### W4 Act I to release quality (parallel per level, then one polish)
| ID | Owns | Accept |
|---|---|---|
| 4.1/4.2/4.3 | `*/L01`, `*/L02`, `*/L03` | Matches design-v3 "Level scripts" Act I; L: route clears, linter clean, round-trip; CI shots of every beat |
| 4.4 Game feel | `Game/Effects/**`, `Game/Scene/**` | Hit-stop, shake/punch, death gags, Hush drain, transitions; reduce-flash/shake paths | CI shots with each assist |
| 4.5 UI test + perf hooks | new UI test target (integrator adds to project.yml) | XCUITest smoke: title to results, unlock, pause; `performAccessibilityAudit` on menus; frame-time log | CI green |

**Gate G1 (owner):** Act I on a real iPhone 12 and iPad via TestFlight (needs O4). Without O4, Herman runs it from Xcode on his own device with a personal team (no iCloud or Game Center). Measure 60 fps and texture memory (budget 400 MB), decide scope (O9), approve movement feel. With no device play at all, W5 stops after 5.0 and 5.1: level authoring does not start.

### W5 Acts II-V (new authoring, greybox art = code-drawn inked shapes via `Assets.painted`/`disc`; the largest and least certain part)
5.0 serial first: shared mechanics in `Core/Engine` (water, wind, darkness/light, gravity change, ropes, rear gunner if needed). 5.1 parallel: one package per remaining gun (`Core/Guns/<gun>.swift` + its tests; design-v3 "Each gun").
5.2 one package per level L04-L15, owning only `Core/Kinds/L##.swift`, `Game/Painters/L##.swift`, `Resources/Levels/L##/`, `Tests/.../L##Tests.swift`, its string fragment and shots file. Run one act at a time, three packages in parallel; play each act on device before the next.
Source: design-v3 "Level scripts" and levels/level##.json for layout hints only. Boss HP and phases from design-v3 (engine.md section 21). Accept per level: every "new" item in the script exists (checklist in the report), mid-boss/boss gates the exit, route clears with no assists, linter clean, CI shots per set piece.
5.3 Extras: Lost Ribbon shorts, boss rush, timer, epilogue. 5.4 Cosmetics (CLAUDE.md product): this plan proposes leaving them out of 1.0; needs Herman's yes (O9), else it is a package here.

### W6 Release polish (parallel)
| ID | Work | Accept |
|---|---|---|
| 6.1 Accessibility | Finish assists, captions, Reduce Motion, Differentiate Without Colour, contrast; announcements | CI audit; owner device pass; claim only tested labels |
| 6.2 Performance | Atlases, preload, film-shader cost, level load under 3 s | perf log in CI; device numbers from owner |
| 6.3 Localisation | Screens x 7 languages; remove `new`/`needs_review`; glossary check | check_strings; shots; native review (owner) |
| 6.4 Final art and audio drop-in | Same keys, new files | missing-key test; provenance record (1.3) shows no pack-derived key; memory budget |
| 6.5 Store | Listing matches what ships (no co-op claim if cut; 5 bosses + 10 mid-bosses, not 15 boss fights), keyword byte limits, screenshot and preview capture from the build, privacy/support page drafts | length checker over `appstore/`; PNG sizes per Apple spec |

### W7 Submission (owner plus integrator)
Version 1.0.0, release archive through the 2.9 pipeline, TestFlight, IAP attached to the first build, App Review notes, featuring nomination (at least 2 weeks, ideally 3 months ahead), then release.
Definition of done: every row in featuring.md section A passes; L, B, CI green on the release tag; device tested.

## 5. Owner only (default lets agents continue; "gates" is what stops without an answer)
| # | Decision / action | Default meanwhile | Gates |
|---|---|---|---|
| O1 | Art rights: current sprites come from a pack describing itself as Cuphead/Pinocchio style with "Chip 'n' Dale" sheets; listing claims hand-drawn | treat as placeholder; scrub names from new files | G1 external testers, W7 |
| O2 | Drop On-Demand Resources (release.md: new uploads with ODR refused from early 2027); CLAUDE.md requires asking | bundle everything | W5 sizes |
| O3 | Price (design 9.99 vs .storekit 6.99), launch price, Family Sharing | StoreKit config 9.99; UI prints only `displayPrice` | W7 |
| O4 | Permanent bundle and product ids; developer account, agreements, signing secrets | placeholders | 2.9 upload, G1 TestFlight, Game Center, iCloud, W7 |
| O5 | Co-op in 1.0. CLAUDE.md and design require it; engine has one player. Proposal: defer and drop from listing, needs Herman's yes | seam kept open (1.1); no co-op package scheduled | W7 listing; if kept, add a package after 3.2 |
| O6 | Story difficulty gating ribbons vs "assist never locks rewards" | assists lock nothing | 3.2 |
| O7 | Music licence terms (release.md 9) and public repo holding SFX | no change | W7 |
| O8 | Icon: chosen ref 29 vs lettering-free ref 13; name collision / trademark | ref 29 | W7 |
| O9 | Scope: 15 authored levels, or ship Act I free without IAP first; cosmetics in or out of 1.0 (proposal: out, needs a yes) | build to 15; G1 is the fallback point | W5 |
| O10 | Commission final art (design-v3: about 4,500 drawings), audition audio, native Japanese read | greybox/placeholder | 6.3, 6.4, W7 |
| O11 | Device, controller, TestFlight testing; App Store Connect forms, age rating, privacy answers, trader status, support/privacy URLs, nomination | drafts only | G1, W7 |

## 6. Risks
1. Content is the schedule risk: L4-15 are authored from scratch, with 8 of 10 mid-bosses, 4 of 5 act bosses and 9 of 11 guns unbuilt in either codebase. Agents can produce mechanics and greybox; they cannot judge feel or produce final art.
2. Art and rights (O1) can invalidate screenshots, listing and submission late. Resolve first.
3. The macOS feedback loop: if CI results cannot be read, app-side packages are unverifiable (W0.2).
4. Screens verified only by screenshots can still feel wrong; no touch or 120 Hz check exists without a device.
5. Engine changes after level authoring break geometry and routes: hold the W3 before W5 order.
6. The refactor (1.1) touches all of Core; only L1 has a trace. Keep it behaviour-neutral and merge it before anything branches.
7. SDK deadlines (iOS 26 now, 27 from April 2027) and resizable windows / new screen shapes (release.md section 0).
8. Memory: baked art for L1 decodes to 112 MB and the cache never evicts (`Assets.cache`).
9. Featuring is Apple's editorial choice; passing every check does not secure it.
