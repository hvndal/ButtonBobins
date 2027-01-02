# Release readiness audit: Button & Bobbin

Snapshot: HEAD 2651e85 (code line numbers read at a224185; the only later change is 4 lines in Menus.swift). Another agent is editing the app, so re-check before acting. Date 2027-01-02. Nothing in the repo was modified.

Verdict: not submittable. The Swift app is Level 1 only (ButtonBobbin/App/Levels.swift: `isBuilt(id) { id == 1 }`), has no purchase flow, icon, privacy manifest, signing, iCloud or Game Center.

## 0. Things that change the plan (read first)
1. **Do not use On-Demand Resources** (CLAUDE.md "Tech", docs/design-v3.md:28). Apple: ODR deprecated in iOS 27, and "starting in early 2027, App Store Connect will no longer accept uploads containing On-Demand Resources from new apps". https://developer.apple.com/help/app-store-connect/reference/app-uploads/on-demand-resources-size-limits
2. **SDK deadlines.** Uploads need the iOS 26 SDK now, iOS 27 SDK from April 2027. CI uses `macos-15` with the default Xcode (.github/workflows/ios-build.yml:18), which is probably Xcode 16 (not verified). https://developer.apple.com/app-store/submitting
3. **UIRequiresFullScreen** (project.yml:15) is deprecated; with the iOS 27 SDK the scene can be resized. GameScene and touch layout must handle any size (TN3192). Apple also says April 2027 submissions need "iPhone Duo" screenshots. https://developer.apple.com/help/app-store-connect/release-notes
4. **Music licence may not cover this game** (section 9).
5. **The GitHub repo is public** (confirmed via API) and holds isolated SFX/music files plus art-pack branch names invoking Disney (section 9).

## 1. Bundle size, atlases, memory

Measured today:
| Set | Disk | Notes |
|---|---|---|
| ButtonBobbin/Resources/Level1 | 15 MB | art 3.1 (80 files), baked 9.1 (53), audio 2.7 |
| web-playtest/assets art / music / sfx | 6.9 / 11 / 1.1 MB | 139 images, 10 music, 37 sfx |
| Audio/Music (m4a) + Audio/SFX (caf) | 22 + 19 MB | masters, not in the target |
| Art/Reference | 123 MB | concept only, never ship |
| art-pack branch Art/ | ~470 MB | source only |

Decoded RGBA8 (w x h x 4): Level1 art 19.8 MB, **baked 112 MB** for one level; web walls/bosses (acts) 24 MB, act1 9 MB, kit 11 MB.

- `Assets.cache` (ButtonBobbin/Game/Assets.swift:18,44) never evicts. 15 levels at Level 1's density could pass 1 GB over a session. Make the cache per level and drop it on leave.
- Budgets conflict: CLAUDE.md says 400 MB, design-v3.md:531 says 700 MB. Pick 400 until measured on an iPhone 12.
- `pot_teapot.png` is 5549x494: wider than a normal atlas page. Split into 2 or 3 tiles. Also baked sack_* (1216x913, 4.4 MB each, 5 states) and drawer_* (3.7 MB each): load per arena.
- Loose files loaded with `UIImage(contentsOfFile:)` get no atlas batching, no app thinning, no ASTC.

Atlas plan (folder `*.spriteatlas`/`.atlas`, PNG sources, pages 2048):
| Atlas | Contents | Load |
|---|---|---|
| common | heroes (kit/, 43 frames), pickups, UI discs, shared FX | launch |
| actN_world (5) | enemies, platforms, props for that act | level load, purge on leave |
| boss_<name> (5) + mid-boss groups | one set per phase once real art exists (design-v3.md:528) | preload next phase |
| outside atlases | walls/backgrounds as tiles <= 2048 wide, far layers half-res | per level |

Delivery for 1.0: **put everything in the app bundle.** Today's runtime assets are well under 100 MB; the app limit is 4 GB uncompressed. Final art is unknown; rough assumption: 4,500 drawings (design-v3.md:510) at ~0.36 MP and ASTC 6x6 is about 0.7 GB before trimming. Above 200 MB, cellular downloads prompt the user. If size forces a split later, the replacement is Apple-hosted Background Assets, which is managed only on **iOS 26+**, conflicting with the iOS 17 minimum (owner decision).

Formats: ship AAC (.m4a) for music (already converted), CAF PCM or IMA4 for short SFX. The Swift app currently plays the browser's MP3s (ButtonBobbin/Audio/AudioManager.swift `audio/\(name).mp3`); switch to the Audio/ masters. MP3 loops can click at the seam.

## 2. Missing art, animation, audio

design-v3.md:501-511 asks for about 4,500 drawings. The browser manifest (web-playtest/art.js) has 121 entries. Current hero frames are cut from AI sheets (web-playtest/tools/slice_c.py:30-56), 1 to 4 frames per action, not the planned 24 fps, 3-frame boil animation (design-v3.md:495).

| Act | Have (browser) | Missing |
|---|---|---|
| All | hero run/idle/jump/dash/throw/hurt/victory stills; cogs, nightlights, ribbons | flutter/climb/scramble/mantle/Breakaway sets, Button solo moveset, 11 guns and death gags, Freed!/title cards, story cuts, ending, logo, 6 of 8 enemy families (only bunny, moth have frames) |
| I | Crackle 5 frames, bunny, moth, Brewster, fork, 1 wall | Old Sack (code-drawn), Ladle, final Crackle phases |
| II | Pincushion 3, Shears 4, wall | Dress Form (none), act enemies, attacks, set pieces |
| III | Mangle 5, 2+ walls | Captain Loofah, Silverfish Queen, act enemies |
| IV | Vox 2, walls | Tempo, Jack Sprang, act enemies |
| V | Cobweb 5, walls | Count's duel, Pendulum, Old Tock finale, ending |

Levels 6 to 15 are a shared template, not authored (web-playtest/SPEC.md:441-452). That is a content gap, larger than art.

Audio: Audio/Music has M1-M14 and J1-J6. The browser exports only 10 (no boss-ol-crackle, boss-maestro-vox, dawn, pause, map, J3-J6), although levels-meta.js names boss-ol-crackle and boss-maestro-vox. No mid-boss or gun-specific cues beyond the browser set; `steam-blast.caf` is wrong (assets/INVENTORY.md). J6 note in docs/art-and-audio.md says "still generating" but the file exists: listen to it. No one has listened to or viewed the audio (docs/art-and-audio.md:3 says so).

## 3. StoreKit 2
- `StoreManager` (ButtonBobbin/Store/StoreManager.swift) only finishes updates and **is never instantiated** (no `StoreManager(` anywhere). No product load, purchase, restore, entitlement check or paywall.
- `SaveModel.unlocked` is a UserDefaults bool that nothing sets (Save/SaveModel.swift). Derive it from `Transaction.currentEntitlements`, handle `revocationDate` (refunds, Family Sharing removal), cache only for offline.
- Needed UI: paywall after Act I with the price from `Product.displayPrice`, Restore Purchase button (`AppStore.sync()`; required by guideline 3.1.1), pending/Ask to Buy state, failure text. Strings exist: localization/strings-en.json:488-525.
- ButtonBobbin.storekit:6 says 6.99; decided price is 9.99 (design-v3.md:861). No `familyShareable` in the file although design-v3.md:385 wants Family Sharing. The file is excluded from sources and not set on the scheme in project.yml.
- IAP must be submitted with the first build and be reachable by the reviewer (2.1(b)). Level 4+ is also blocked by `isBuilt`, so a reviewer could buy content that does not exist: do not submit the IAP until Acts II-V play.
- Cosmetics: not for 1.0.

## 4. Privacy, compliance, Info.plist
- No `PrivacyInfo.xcprivacy`. Required: NSPrivacyTracking false, no collected data, `NSPrivacyAccessedAPICategoryUserDefaults` reason `CA92.1`. Grep found no boot-time, disk-space or file-timestamp APIs (re-check after haptics/timing work). iCloud key-value store needs no reason entry.
- Privacy policy URL is required in App Store Connect **and inside the app** (5.1.1(i)). Neither exists. Add a link in Settings plus Credits (`menu.credits` string exists, no screen).
- Support URL required, with real contact details. None in appstore/.
- Add `ITSAppUsesNonExemptEncryption = NO`.
- Add `GCSupportsControllerUserInteraction`, and a games category.
- Signing: project.yml:20 `CODE_SIGNING_ALLOWED: NO` globally. Move it to CI flags; set team, entitlements (iCloud KVS, Game Center), build number automation, MARKETING_VERSION 1.0.0 (now 0.1.0).
- Bundle id `com.hermanify.buttonbobbin` is a placeholder and cannot change after the first upload.

Age rating: expect **13+** if answered honestly as "frequent cartoon or fantasy violence" and guns (household-object guns, constant combat); 9+ if judged "infrequent". No UGC, chat, ads, web access, loot boxes or gambling. Mild fear themes (the Hush). Do not use "for kids" wording (2.3.8). https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions

## 5. Icon and launch screen
- **No asset catalog at all**, so no AppIcon: upload will be rejected. Source Art/Reference/29-final-app-icon-1024.png is 1024x1024 RGB, no alpha (usable as is). Add `Assets.xcassets/AppIcon` and `ASSETCATALOG_COMPILER_APPICON_NAME`. Consider dark/tinted variants (Icon Composer).
- Icon review: the wordmark ribbon will be unreadable at small sizes (and docs/art-and-audio.md says variants have no text); Bobbin reads mouse-like (cat under mouse invites a Tom and Jerry comparison). Worth a redraw by the final artist.
- Launch screen is auto-generated blank (project.yml:18): white or black flash before a night-blue title. Set `UILaunchScreen` with a night colour (optionally logo image). No text (not localized).

## 6. Saves, iCloud, Game Center, controller, accessibility
- Saves: UserDefaults only, key `bb.save.v2`. No NSUbiquitousKeyValueStore, entitlement or conflict merge. Merge rule: per level max cogs, union ribbons, min time/hits; never merge `unlocked` (StoreKit owns it). The string `save.icloud_on` must not be shown until true. No save versioning/migration; a decode failure silently resets progress.
- Game Center: nothing. Design wants achievements for ribbons and Gold Reels, friends-only leaderboards (design-v3.md:27); studio-plan.md:95 ~30. Gold Reels do not exist in Swift.
- Controller: gameplay input read by polling `GCController.controllers()` (Game/Controls.swift:128), **all pads merged into one player**: no 2-player co-op. No connect/disconnect notifications (pause on disconnect), no button glyphs, SwiftUI menu focus with a pad untested; results/level select must be fully navigable.
- Haptics: UIImpactFeedbackGenerator only (GameScene.swift:37), no Core Haptics, nothing on iPad (expected).
- Audio session errors ignored; no interruption/route-change handling seen in AudioManager.
- Accessibility gaps: no Game Speed 75/50 control though strings exist and it is required by CLAUDE.md; dynamic type capped at accessibility1 (App/GameView.swift:41); no VoiceOver plan for the game scene. Only claim App Store Accessibility Nutrition Labels that are tested.

## 7. Localization
- Source JSON: 192 keys; all 6 translations complete, none missing or empty.
- Localizable.xcstrings: 233 keys, every language filled, but **per non-en language 45 are `needs_review` and 31 `new`** (mostly caption.* 51, opening.* 7, tutorial.* 5). No native review (TRANSLATION-RULES.md:10 requires a native Japanese read).
- Drift: 49 catalog keys are absent from strings-en.json (26 caption, 7 help, 5 act, 11 other) although CLAUDE.md calls the JSON the source; 8 JSON keys are not in the catalog (intro.controller, intro.controller_sub, map.replay, move.breakaway/climb/plant, settings.auto_breakaway, tutorial.touch_move). ja `settings.pause_hush` differs between the two. A recompile from JSON would delete the 49: fix the source first.
- Over max_chars: de cut.stripe, opening.skip_hint; fr cut.stripe; es gun.pepper, caption.sfx.jam; pt-BR caption.sfx.jam.
- `ResultsView` hard-codes `L("level.1")` (App/Menus.swift:213).
- Fonts: system fonts used, so no licence or CJK problem. If CC Matinee Idol / Sauna Pro are added, get app-embedding licences first (assets/MANIFEST.md).

## 8. App Store text (appstore/)
- en-US keywords 102 characters, limit 100 (en-US.md:11). ja is 99 characters but 245 bytes, ko 89 / 225, fr 97 / 101: Apple's pages conflict (reference says 100 bytes, product page guide says characters). Paste into App Store Connect to confirm. Single-character keywords (e.g. 猫) are below Apple's "greater than two characters" guidance.
- Names and subtitles are within 30.
- **Claims not true of any build** (2.3 accurate metadata): "15 boss fights" as authored bosses (5 bosses + 10 mid-bosses, most unbuilt), "Every frame is drawn in the style...", rubber duck / piano keys / grandfather clock set pieces, 45 Lost Ribbons, Gold Reels, remixed Shorts, two-player co-op, assist "slower speed". Rewrite to match the build at submission.
- Stale against design v3: no guns mentioned; "Toss your brother across a gap" (v3 Brother Toss is Level 11, straight up, design-v3.md:209); "Best played with a controller" appears beside a touch bullet that repeats it.
- Says "Act I is free. Unlock..." (good for 2.3.2). Screenshot captions: only en; screenshots/preview must be captured from the build. No URLs, copyright, category, review notes or IAP display text per locale (.storekit has en_US only).

## 9. Provenance and IP risk
| Risk | Evidence | Action |
|---|---|---|
| **High: music licence** | All music is ElevenLabs Music. Terms (9 Oct 2026): self-serve plans permit commercial use "except film, TV, radio, and Studio Games". Indie Game = game revenue < $500,000 since release AND developer < $1M last year; otherwise Studio Game, 60 days to upgrade. Free plan needs attribution; self-serve tiers have individual/company-size limits. The plan projects ~$36k a month (design-v3.md:66) and ~$175k at launch (:72), so the threshold could be passed within about a year. https://elevenlabs.io/eleven-music-model-specific-terms | Record plan tier at generation time; get written/Enterprise cover or commission music. |
| **High: public repo and Pages** | Repo visibility public. ElevenLabs SFX terms forbid making output "available as isolated audio files"; Audio/SFX and web-playtest/assets/sfx are exactly that. https://elevenlabs.io/creative-terms | Make repo private (Pages then needs a paid plan or another host). |
| **High: prompt lineage** | Art pack README: "Cuphead-style + 1940s Disney Pinocchio art pack"; folder 09 "Chip 'n' Dale + Cuphead motion sheets"; folders 07/08 "Pinocchio", "Geppetto clock" rooms. Shipping web art is cut from it: 86 frame sources from transparent_sprites, 5+5 Pinocchio backdrops (web-playtest/tools/art_manifest_c.json, slice_c.py:28-56, slice_acts.py:36). | I did not find a named Disney/MDHR character in the sheets I viewed (contact sheet 07 and the icon only; not all 272). Do not ship these; commission final art with a written clean brief. Scrub the names from filenames, branch, code. |
| Medium: trademark words | "Disney", "Pinocchio", "Cuphead", "Chip 'n Dale" in docs/research and branch name. | Keep out of the bundle, metadata, keywords, press kit (2.3.7, 5.2.1). Pinocchio the 1881 book is old, but Disney's 1940 film designs are still protected. |
| Medium: name | "Button & Bobbin" is a live sewing/embroidery brand (buttonandbobbin.com). Different goods, but search and merch collide. | Trademark search in classes 9, 28, 41 before spending on marketing. |
| Medium: copyrightability | Art, music from generators (ElevenLabs flow, Adobe, Cursor agent); AI-only output is generally not copyrightable in the US. | Human-drawn final art; keep source files and contracts with work-for-hire/assignment. |
| Medium: featuring | docs/studio-plan.md:67: AI-looking frames would sink a feature. design-v3.md: "AI tools make roughs... never final frames". | Hold that line. |
| Low: store AI disclosure | I found no App Store rule requiring disclosure of pre-generated AI art (guidelines excerpt only; 5.1.2 covers sharing user data with third-party AI, N/A offline). Not exhaustive. | Re-check at submission. |

## 10. Engineering order (no owner input needed)
1. Asset catalog + AppIcon, launch colour, PrivacyInfo.xcprivacy, Info.plist keys, Xcode 26/27 in CI, release-config archive job.
2. Per-level asset loading with eviction, PNG atlases, split wide textures.
3. StoreKit flow, restore, paywall, entitlement-derived unlock, StoreKit tests.
4. Fix localization source drift, then finish review states.
5. iCloud KVS with merge, Game Center, controller connect/menu focus, two-player, Game Speed assist, Settings links.
6. Levels 2-15 in Swift (the bulk of the work).
7. Resizable-window support before April 2027.

## OWNER-ONLY actions
1. Enrol/confirm Apple Developer Program; team ID; sign Paid Applications agreement, tax and banking.
2. Confirm bundle id and product id (permanent), price 9.99 and launch discount, Family Sharing.
3. Check ElevenLabs plan and dates of generation; decide: Enterprise licence, or replace music. Confirm Adobe/Cursor asset terms.
4. Make the GitHub repo private (or remove assets and history).
5. Trademark search/filing for the name; decide on legal review of art lineage.
6. Hire animators/painters (design-v3.md:511: about $90k-180k), composer if replacing music, native reviewers (ja at minimum).
7. Publish privacy policy and support pages with real contact details.
8. App Store Connect: app record, age rating answers, privacy label "Data Not Collected", DSA trader status (EU), availability (China mainland needs a game licence: exclude), IAP localizations and review screenshot, Game Center config.
9. Decide: iOS 17 minimum vs Background Assets (iOS 26); ship 1.0 as full 15 levels or shrink scope and rewrite listing.
10. Device testing on iPhone 12, ProMotion iPad, two controllers; TestFlight; featuring nomination (Apple asks for lead time, ideally 3 months).
