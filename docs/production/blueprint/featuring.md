# App Store featuring bar: Button & Bobbin

Audited 2027-01-02 against repo HEAD `2651e85` (another agent is editing `ButtonBobbin/`; re-check line numbers). Static reading only: no Xcode, no device, no run.

**Featuring is Apple's editorial choice.** Apple: "there's no checklist of requirements for getting featured" [F]. Passing every row below makes the game eligible and credible, nothing more.

Status: **Y** met, **P** partly, **N** missing, **?** cannot be judged from code. "Sw" is the Swift app, "Ds" the design (design-v3 / CLAUDE.md / studio-plan). **(O)** = only the owner can do it.

Paths: GV=`ButtonBobbin/App/GameView.swift`, MN=`App/Menus.swift`, GS=`Game/GameScene.swift`, CT=`Game/Controls.swift`, SM=`Save/SaveModel.swift`, PY=`project.yml`.

## Apple sources
- [F] https://developer.apple.com/app-store/getting-featured/ (read)
- [ADA] https://developer.apple.com/design/awards/ (2026 winners; categories and parts read)
- [HG] https://developer.apple.com/design/human-interface-guidelines/designing-for-games (read)
- [HC] https://developer.apple.com/design/human-interface-guidelines/game-controls (touch section read)
- [AL] https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels (read); per-label criteria at .../manage-app-accessibility/{voiceover,voice-control,larger-text,dark-interface,differentiate-without-color-alone,sufficient-contrast,reduced-motion,captions}-evaluation-criteria (key sections read)
- [RG] https://developer.apple.com/app-store/review/guidelines/ (only the clauses cited, not the whole page)
- [NOM] https://developer.apple.com/help/app-store-connect/manage-featuring-nominations/nominate-your-app-for-featuring/
- [REQ] https://developer.apple.com/news/upcoming-requirements/
- [PM] https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api and .../app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitype
- [TN] https://developer.apple.com/documentation/technotes/tn3192-migrating-your-app-from-the-deprecated-uirequiresfullscreen-key (excerpts)
- [PRO] https://developer.apple.com/documentation/quartzcore/optimizing-iphone-and-ipad-apps-to-support-promotion-displays (excerpts)
- [SS] https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications
- [AP] https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications
- [FS] https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/turn-on-family-sharing-for-in-app-purchases
- [DUO] https://developer.apple.com/iphone-duo/

## A. Submission gates (fail any and there is nothing to feature)

| ID | Pass test | Sw | Ds | Evidence / fix | Src |
|---|---|---|---|---|---|
| A1 | Archive contains an app icon set (1024 px) | N | P | No `.xcassets` in repo. Icon chosen (docs/art-and-audio.md:74), not in the project | [RG] 2.1a |
| A2 | No placeholder or "coming soon" content; no crashes on device | N | Y | Only level 1 built (`App/Levels.swift`); other rooms show "soon" and are disabled (MN:104,124). 2.1(a) says to scrub temporary content | [RG] 2.1a |
| A3 | `PrivacyInfo.xcprivacy` declares UserDefaults (CA92.1) | N | N | SM uses `UserDefaults.standard`; no manifest. UserDefaults is a required-reason API and undeclared use is not accepted | [PM] |
| A4 | Unlock can be bought and restored; ownership comes from StoreKit entitlements | N | Y | No product load, purchase or restore; `StoreManager` is never instantiated; `unlocked` is a UserDefaults flag nothing sets (SM:36-37). Locked rooms offer no way to buy (MN:105,124) | [RG] 3.1.1 |
| A5 | Price agrees everywhere | P | P | `Store/ButtonBobbin.storekit:6` says 6.99; design-v3:26 says 9.99; CLAUDE.md adds 5.99 launch week. (O) decides | |
| A6 | Built with Xcode 26+ / iOS 26+ SDK | ? | | CI runs `macos-15` (.github/workflows/ios-build.yml) with no Xcode version pinned. Print `xcodebuild -version` and pin | [REQ] |
| A7 | Screenshots: iPhone Dynamic Island (medium) and iPad 13-inch, from real play. From April 2027, iPhone Duo shots if built with iOS 27.1 SDK | N | Y | `tools/ci_screenshots.sh` shoots iPhone 16 and one iPad, then downscales to 1400 px: fine for review, not for the store | [SS] |
| A8 | App preview 15 to 30 s, screen capture only | N | Y | design-v3:345 plans it | [AP], [RG] 2.3.4 |
| A9 | Listing describes only what ships | N | P | `appstore/en-US.md` claims every frame hand-drawn, 15 levels and "15 boss fights" (design: 5 bosses + 10 mid-bosses), two-player co-op, Sunday extras. Swift has 1 level; all pads merge into one input (CT:128-150), not the design's split co-op (design-v3:183). Re-check all 7 files at release | [RG] 2.3 |
| A10 | Screenshots and icon are 4+ safe (no gun pointed at a character) | ? | N | Matters for a run-and-gun: "Screenshot 1 is a boss frame" (design-v3:345) | [RG] 2.3.8 |
| A11 | Rights held for all art, audio, names; nothing copycat | **P, high risk** | P | See section E | [RG] 4.1, 5.2, 2.3.9 |
| A12 | Age rating questionnaire, privacy answers, EU trader status, export compliance | N | | (O) | [REQ] |

## B. Apple's stated featuring factors [F], made testable

| ID | Factor and pass test | Sw | Ds | Evidence / fix |
|---|---|---|---|---|
| B1 | **UX**: first control within about 60 s of install; settings never needed first; quit mid-level and resume at last night-light | P | Y | Save written only on level clear (SM:57-64); leaving a level discards progress (GV `leave`). Pause "Restart" restarts the whole level (GV:33) |
| B2 | **UX**: settings changed in pause apply at once | N | P | MN:177 "apply when the level is restarted". Assists that need a restart punish the players who need them |
| B3 | **UI design**: menus work by touch and controller on every size, no truncation in 7 languages | P | Y | SwiftUI menus exist; no controller focus/navigation code, so a controller player must touch the screen for menus (test) |
| B4 | **Controls**: finish all 15 levels by touch; visible press state and haptic on every virtual button; symbol art, not only words | P | P | CT:36-52 discs carry text labels; no pressed state or press haptic. Floating stick and safe-area, left-handed layout are good (CT:29-66). Design has movable/resizable buttons (design-v3:579): absent. [HC] |
| B5 | **Controls**: MFi/Xbox/PS pads, correct SF Symbol glyphs, pause on disconnect, controller flag in Info.plist | P | Y | CT:128-150 maps buttons; no glyphs, no disconnect observer, no `GCSupportsControllerUserInteraction` in PY (design-v3:27 wants the flag). [HC] |
| B6 | **Art and animation**: final, consistent, no placeholder or drafts; no visibly generated frames | P | Y | 45 kitten frames cut from the art pack of section E; missing cycles listed in docs/PROGRESS.md 2027-01-02. Sharpness: baked art is 190 px per KL (`tools/export_swift_assets.js` PPK), while a 13-inch iPad needs about 350 (2064 / 5.832), so it upscales. [HG] |
| B7 | **Gameplay design**: each level ends in a (mid-)boss; bosses have distinct mechanics | N | Y | Swift: level 1. Browser: 15 levels, but 6-15 are template-generated and several mechanics/set pieces are listed as left (docs/PROGRESS.md 2026-12-23) |
| B8 | **Story and characters**: reads without text; intertitles timed | P | Y | Level 1 opening and Freed! card exist (GS cards) |
| B9 | **Sound and music**: per-act score, every event has a sound, survives interruptions, obeys silent switch | P | Y | `Audio/AudioManager.swift` uses `.ambient` (good); no interruption or route-change handling; level 1 audio only; AI-generated first-pass assets not auditioned (docs/art-and-audio.md:3) |
| B10 | **Replayability**: grades, Gold Reels, boss rush, timer, level replay | N | Y | Only best cogs/time/ribbons/hits (SM) |
| B11 | **Technical performance**: locked 60 on iPhone 12 (no hitches in boss fights), 120 on ProMotion, <400 MB textures, levels load <3 s | ? / N for 120 | Y | 120 Hz sim (`tuning.json` physics.fixedHz), SpriteView asks 120, but `CADisableMinimumFrameDurationOnPhone` is not in PY so iPhones stay at 60 [PRO]. Full-screen film shader with 6-sample bloom (`Game/Film.swift`) on by default is the first thing to profile; textures load lazily on first use, no atlas (`Game/Assets.swift:32-46`). Test with Instruments on device (O) |
| B12 | **Localization**: 7 languages complete, context-checked, JA/KO fonts and kinsoku, native read | P | Y | `Localizable.xcstrings`: 233 keys, 0 missing in all 7. No .ttf/.otf bundled; SpriteKit text is AvenirNext (GS:248), so planned Kaisei Decol / Zen Maru are absent. Native Japanese read (O) |
| B13 | **Accessibility** | P | P | Section C |
| B14 | **Innovation / Apple tech**: Game Center (achievements, leaderboards, access point), Core Haptics, cross-device save | N | Y | No GameKit, no CoreHaptics (only `UIImpactFeedbackGenerator`, GS:37,171,178), no iCloud (SM:4). [HG] recommends GameSave for saves; project chose iCloud key-value: worth one look, not re-litigated here. Game Center and iCloud need entitlements (O) |
| B15 | **Uniqueness**: trailer and screenshot 1 lead with carry-and-throw, climbs, giant house, not "Cuphead-like" | ? | Y | studio-plan section 5 already says so |
| B16 | **Overall value**: free Act I is complete; one clear price; no ads or tracking; shop hidden until Act I done | P | Y | No ads or third-party code. No unlock flow yet (A4) |
| B17 | **Product page**: localized screenshots, preview, description; good ratings; rating prompt only after real play, never after death | N | Y | design-v3:378 has the right rating rule; no `requestReview` in code. [HG] |

## C. Accessibility Nutrition Labels [AL]
A label may be claimed only if **all common tasks** (play, first launch, purchase, settings) work with the feature, per device. Claiming falsely breaks [RG] 2.3. (O) submits them.

| Label | Claim today | Realistic at 1.0? | What blocks it |
|---|---|---|---|
| VoiceOver | No | **No** | Play is SpriteKit with no accessibility elements; a run-and-gun cannot meet "all common tasks". Keep menus VoiceOver-readable anyway (MN labels, headers, modal at MN:202: partly met) |
| Voice Control | No | **No** | Same; virtual buttons are sprites |
| Larger Text | No | Hard but possible | Needs 200%. GV:41 caps at `.accessibility1` (body about 165%); in-game HUD, captions, hints are fixed 12-18 pt SpriteKit text. Raise cap to AX5 (menus already scroll) and scale in-game text |
| Sufficient Contrast | No (unmeasured) | Yes | About 4.5:1. Audit touch labels at 0.4-0.5 disc alpha over art, disabled level cards, captions; honour Increase Contrast |
| Differentiate Without Color | No (unverified) | Yes | Grayscale pass over every level; hazard outlines cover only some kinds (GS:362) and are off by default |
| Reduced Motion | No | Yes | System setting never read (no `UIAccessibility` use anywhere). `reduceShake` leaves camera zoom (GS ~277), half-speed parallax wall (GS ~303) and film grain running. design-v3:341 already says shake and zoom off |
| Captions | No | Yes (best first claim) | Sound captions exist (`Game/Captions.swift`) but off by default and ignore the system captions setting; story intertitles must be covered too |
| Dark Interface | No | No | Bright painted levels (scene background 0xd79c98, GS:50) |
| Audio Descriptions | No | No | Not planned |

Target set for 1.0: Captions, Reduced Motion, Differentiate Without Color, Sufficient Contrast. Add Larger Text only if tested at AX5.

Related project requirements (CLAUDE.md "required"):

| Option | Sw | Ds | Note |
|---|---|---|---|
| Speed 75 / 50% | N | P | String `settings.speed` exists, no code. design-v3:576-579 does not list it (conflicts with CLAUDE.md) |
| Extra hit, auto-aim, pause Hush, hazard outlines | P | Y | `Core/Game.swift:43-46`; outlines partial |
| Reduce flashing, reduce shake | P | Y | Should also default from system settings ([HG] "great default settings") |
| Captions, left-handed | Y / P | Y | Present; captions off by default |
| Story difficulty, hold/toggle Throw, movable buttons | N | Y | design-v3:576-579 |
| Assist never locks rewards | ? | Y | design-v3:576 gates ribbons and Gold Reels behind Regular (Story mode): reconcile with CLAUDE.md |

## D. Project's own bar (studio-plan section 5, not Apple requirements unless linked)

| ID | Item | Sw | Ds | Note |
|---|---|---|---|---|
| D1 | Movement matches spec at fixed step | P | Y | studio-plan item 1 says 60 Hz; CLAUDE.md and tuning say 120 Hz. Fix the doc |
| D2 | Every death readable (0.8 s tells, no off-screen hits) | ? | P | design-v3 Expert uses 0.4 s tells |
| D3 | Bosses: card, taunt, three phases, Freed! | N | Y | |
| D4 | Toy-theatre purchase reveal | N | Y | |
| D5 | 2 weeks TestFlight, no crashes; fully offline | N | Y | (O) |
| D6 | All sizes, landscape both ways, safe areas | P | Y | Safe areas read (GS:74); orientations set (PY:16-17). `UIRequiresFullScreen` (PY:15) is deprecated and ignored for resizing on iOS/iPadOS 27 [TN]: remove and test resize and iPhone Duo [DUO]. Generated launch screen present (PY:18), which 27 requires |
| D7 | Runs on Apple silicon Mac | ? | Y | Test (O). Keyboard play: none in CT; design-v3 lists Mac |
| D8 | Family Sharing for unlock and cosmetics | N | Y | Not set in `.storekit`; toggle in App Store Connect (O) [FS] |
| D9 | Promotional artwork, layered, no text | N | Y | Apple asks by email if considering you [F] |
| D10 | Games category and Game Mode keys | N | N | No `INFOPLIST_KEY_LSApplicationCategoryType` in PY. Set `public.app-category.action-games` and check Game Mode eligibility (from platform knowledge, not fetched) |
| D11 | Press kit, developer story | N | Y | (O) |
| D12 | Privacy label "Data Not Collected" | ? | Y | Confirm against Apple's privacy definitions once Game Center and iCloud are in (not checked here) (O) |

## E. Art provenance and IP (decide before any art or store work)
Facts:
- studio-plan item 5: "Final frames hand-drawn and inked; no generated frames in the shipped game", and it says AI-looking frames would sink the pitch.
- The art pack (commit `2be086a`, branch `cursor/cuphead-pinocchio-art-pack-019b`, `Art/Pack/README.md`) describes itself as a "Cuphead-style + 1940s Disney Pinocchio art pack", with Geppetto clock rooms and "Chip 'n' Dale" motion sheets.
- Kitten, enemy, boss and wall art in the browser build is sliced from it (`web-playtest/tools/slice_c.py:28`, docs/PROGRESS.md 2027-01-02), and the Swift art is exported from the browser build. The pack's generator is not recorded.
- Other art, music and SFX came from ElevenLabs and Firefly (docs/art-and-audio.md).
- Listing says "Every frame is drawn" and "hand-inked" (`appstore/en-US.md`).

Risk (a judgement, not legal advice): rejection or removal under 5.2.1 if anything reproduces protected characters; 2.3 if "hand-drawn" is untrue; and a much weaker editorial case. (O) must confirm rights and tool terms, then either commission or redraw final frames, or drop the hand-drawn claim. Remove Disney, Pinocchio, Cuphead and Chip 'n' Dale references from anything public.

## F. Only the owner can do
1. Developer Program, team ID, signing, bundle ID, Paid Apps agreement, banking and tax.
2. App Store Connect: app record, IAP and price, Family Sharing, Game Center records, pre-order (pre-order build must be complete, [RG] 2.3.11), age rating, privacy and nutrition-label answers, EU trader status.
3. Art, music and name rights; commissioning final art; trademark check on the name.
4. Device testing (iPhone 12 minimum, ProMotion, iPad, Mac), real controllers, TestFlight, VoiceOver and accessibility audit on device.
5. Native Japanese read (ideally others too).
6. Featuring nomination (role: Account Holder, Admin, App Manager or Marketing): minimum 2 weeks, ideally 3 months ahead [F][NOM]. Nomination types: App Launch (includes pre-order), New Content, App Enhancements.
7. In-App Events, custom product pages, Product Page Optimization, promotional artwork, press kit, developer story.

Awards: Apple Design Award categories in 2026 were Delight and Fun, Inclusivity, Innovation, Interaction, Social Impact, Visuals and Graphics [ADA]; this game's plausible ones are Visuals and Graphics, and Delight and Fun. App Store Awards are chosen by Apple's editors [F]. The "no ADA entry form" and award-timing statements in studio-plan were not verified here.

## Order of work
1. Decide E (art and claims).
2. Gates A1, A3, A4, A5, A6, then `UIRequiresFullScreen` and the ProMotion key (cheap).
3. Content: all 15 levels in Swift, with real boss mechanics.
4. Accessibility: read system settings, live-apply options, Dynamic Type cap, reduced motion, captions default, speed assist.
5. Controller glyphs and menu navigation, touch press states, Game Center, Core Haptics, iCloud.
6. Device performance pass, TestFlight, native read.
7. Screenshots and preview from the build; pre-order; nomination three months before launch.
