# Studio plan: one developer, Claude as the team, no ad budget (Dec 15, 2026)

This file overrides the Tech section of older files where they disagree: the game is now built for the browser first, then wrapped for Android and iOS. Gameplay, art and numbers still come from docs/design-v3.md.

## 1. Platform order and engine

> **SUPERSEDED (Dec 18, 2026):** Herman kept Swift, SpriteKit and SwiftUI as the shipping stack and dropped Android for now. Physics runs at 120 Hz, price is 9.99 USD. The TypeScript/PixiJS/Capacitor stack below is not used; see CLAUDE.md Tech. The browser build is a vanilla JS playtest only.

**Order:** browser first (fast to test, free demo), then Android (released as is, no revenue expected), then iOS as the flagship release that gets the native extras and the Apple featuring push.

**Stack (one codebase for all three):**
- TypeScript, Vite, PixiJS v8 for drawing (WebGL, WebGPU where available). Own fixed-step 60 Hz game loop and physics, so jumps feel identical on every device and match docs/variable-audit.md.
- Menus, settings and the shop as an HTML layer over the canvas, so screen readers (VoiceOver, TalkBack) can read them and text can grow with a text-size setting.
- Input: keyboard, touch buttons, Gamepad API (works in Chrome, Safari and the iOS and Android web views).
- Strings: `localization/strings-<lang>.json` (already made, 138 keys, 7 languages). The .xcstrings file is kept as the source for Apple's own metadata only.
- Saves: IndexedDB locally; on iOS a small native plugin syncs to iCloud key-value storage.
- Wrapping: Capacitor for Android and iOS. Plugins: haptics (Core Haptics on iPhone), Game Center, in-app purchases through the App Store and Google Play (cordova-plugin-purchase, free), status bar and safe areas.
- Art: one texture atlas per level, KTX2 compressed, loaded and unloaded per level. Budget: 400 MB of textures at once, checked on an iPhone 12 at milestone M11.
- Browser builds: a free Act I demo on itch.io, Newgrounds and CrazyGames (no ads switched on), ending on a "full game on iPhone, iPad and Android" card with a wishlist or mailing-list link.

## 2. How the game gets built (by level)

- `/model opusplan`: Opus plans and reviews (the advisor agent), Sonnet writes the code (builder), Haiku does mechanical jobs (grunt).
- Phase A, the vertical slice: engine, the brothers, camera, Levels 1 to 3 and Ol' Crackle, in the browser. This becomes the free demo and the trailer.
- Phase B, one level per session: Levels 4 to 15, each built from its script, played start to finish, then `/clear`. An advisor review after every boss.
- Phase C, the wraps: Android build, then the iOS build with Game Center, haptics, iCloud and purchases.
- Phase D, polish, accessibility and the store pages in 7 languages.
- PROMPTS.md lists every step in this order.

## 3. Languages: subtitles, not dubbing

- Gameplay has no spoken dialogue. Story is told by drawn title cards, mime and music. Any voiced line (a boss taunt, the narrator in a Short) stays in English with subtitles in all 7 languages.
- Title cards are drawn art with a separate text layer, so every language gets lettered properly instead of English baked into the picture.
- Subtitles look like 1930s intertitles: bottom of screen, 2 lines at most, about 42 Latin characters or 16 Japanese characters a line, on screen at least 1.5 s, longer for Japanese.
- Translation rules are in `localization/TRANSLATION-RULES.md`: every string carries context (where it shows, who says it, what it refers to, part of speech, maximum length), scenes are translated whole rather than key by key, and words with two meanings are pinned down. Example: "free every friend" means rescue, so Japanese uses 助け出す, never 無料 (no cost). The current Japanese already follows this; the one fix made today: "Pause the Hush" is now シジマを一時停止 (pause), not 止める (stop).
- A native Japanese speaker should read the whole Japanese build once before launch. It is cheap and catches what a model misses.

### Japanese and Korean typography

- Japanese titles and cards: Kaisei Decol (free, OFL), a decorative serif in the spirit of early Shōwa posters, which is the same era as the game's 1930s look.
- Japanese body, menus and subtitles: Zen Maru Gothic (OFL), round and soft like the rubber-hose drawing, and easy to read small.
- Korean titles: Hahmlet (OFL, display weights). Korean body: Gowun Dodum (OFL).
- Fonts are subset to the characters the strings actually use, so each file stays small.
- Japanese line-break rules (kinsoku): no line starts with 。、」ー or small kana; full-width punctuation 「」、。; no spaces between words.
- Game name in Japan: ボタンとボビン　真夜中のおやしき. The "Freed!" card reads 解放！ (released), "Now showing" reads ただいま上映中.
- In the Sunday Funnies Edition, the lettered sound effects are redrawn as Japanese comic sound effects (ドカン！ バシッ！) rather than English POWs with a subtitle.

## 4. Launch with no ad budget

What a tiny Cuphead-style studio does with no ad money: show the craft early and often, give a free taste, and use every free promotion Apple and the press already offer.

- **Build in public from the first sketch.** Weekly 15 to 30 second clips: pencil test, then ink, then colour, then the same moment in play. X, TikTok, Instagram Reels and YouTube Shorts, posted through Herman's reels pipeline. The hand-drawn 1930s look is the hook; Cuphead's own reveal was a single trailer of drawn animation.
- **Free browser demo** (Act I) on itch.io, Newgrounds and CrazyGames, ending on the wishlist and mailing-list card.
- **Speedrunners and hard-platformer fans:** a built-in timer, Gold Reel times, a boss rush, a speedrun.com page at launch.
- **Small creators:** a press kit page (GIFs, key art, a fact sheet in 7 languages) and early keys to about 100 YouTubers and streamers who play hard platformers and Cuphead challenge runs.
- **Free showcases and festivals:** online indie showcases and, for Japan, BitSummit in Kyoto and the Japanese indie scene on X (#インディーゲーム), with the Japanese trailer.
- **Apple's free tools:** App Store pre-order, a featuring nomination in App Store Connect three months before launch, an In-App Event for every free update, and custom product pages in each language.
- **Google Play:** the same store listing in 7 languages and Play's own featuring nomination form.
- **Timing:** avoid weeks with a big platformer or Nintendo release.

## 5. Apple featuring: what Apple looks for and the checklist

**What Apple says** (developer.apple.com/app-store/getting-featured): there is no checklist of requirements. Editors weigh user experience, UI design, innovation, uniqueness, accessibility, localization and the product page, and for games: gameplay design, art and animation, controls, story and characters, replayability, sound and music, technical performance and overall value. Apple features every business model. Nominations go through App Store Connect, at least two weeks ahead and ideally three months. The Apple Design Awards and App Store Awards are chosen by Apple's editors; there is no entry form.

**Timing, if the target is the end of 2027:** the game needs to be on the App Store by early autumn 2027 to be in the running for the App Store Awards, which Apple announces in early December. The Apple Design Awards are announced before WWDC in June, so a 2027 launch would be in the running for 2028.

**Honest verdict:** this design can impress Apple's editors, on three conditions. The final art and animation must be genuinely hand-drawn at the planned level; AI-looking frames would sink the very thing that makes it stand out, next to Cuphead. The iPhone build must hold 60 fps with no hitches, because a web-based game gets judged on performance like any other. And it must feel like its own game, not a Cuphead copy: the brothers' carry-and-throw, the climbs and the house of giants are what make it unique, so they lead every trailer and screenshot. The one-person studio is a story Apple's editors like to tell.

### The checklist

**Gameplay and controls**
1. Movement matches docs/variable-audit.md exactly at a fixed 60 Hz on every device.
2. Touch controls are good enough to finish the game, not only to start it.
3. Full controller support, with the right button symbols for Xbox, PlayStation and Switch pads.
4. Every death is readable: warning poses of 0.8 s or more, no off-screen hits.

**Art and animation**
5. Final frames hand-drawn and inked; no generated frames in the shipped game.
6. Every boss has a full title card, taunt, three phases and the Freed! card.
7. The purchase reveal (toy theatre) is drawn as carefully as gameplay.
8. Promotional artwork made to Apple's specs: layered key art with no text, ready when Apple asks.

**Story, sound and replay**
9. The story reads without words: title cards, mime and music.
10. Original score per act and per boss; every sound effect mapped.
11. Replay: Gold Reels, any level replayable, grades, boss rush, timer.

**Technical performance**
12. 60 fps on iPhone 12 and every newer iPhone and iPad, with no frame drops in boss fights.
13. Texture memory under 400 MB; levels load in under 3 seconds.
14. Starts and plays offline; no crashes in TestFlight over at least two weeks.
15. Safe areas, all iPhone and iPad sizes, landscape both ways.

**Apple technologies (native extras on iOS)**
16. Game Center: about 30 achievements, leaderboards for Gold Reel times and the boss rush, the Game Center access point in the menu.
17. Core Haptics tuned per event (landing, hits, the purr meter, Breakaway).
18. iCloud save sync across iPhone and iPad.
19. Runs as an iPad app on Apple silicon Macs, tested, so Apple can feature it on the Mac App Store too.

**Accessibility**
20. Every option from CLAUDE.md: assist speeds, extra hit, auto-aim, pause the Hush, hazard outlines, reduce flashing, reduce shake, captions, left-handed layout.
21. Menus readable by VoiceOver; a text-size setting.
22. App Store Accessibility Nutrition Labels filled in truthfully.

**Localization**
23. All 7 languages with context-checked translations, the Japanese fonts and line-break rules, and a native Japanese read-through.
24. Store pages, screenshots and the app preview video localized for each language.

**Business model and value**
25. Free Act I, one clear unlock price, nothing random, no ads, no tracking (privacy label: Data Not Collected).
26. The shop does not appear until Act I is finished, so the first session is all game.
27. Family Sharing on for the unlock and the cosmetics.

**Product page and launch**
28. Screenshots from real gameplay, an app preview video under 30 seconds, the icon from the manifest.
29. Pre-order open, featuring nomination sent three months ahead, an In-App Event for each free update.
30. A press kit and a developer story ready for Apple's editors.

### Design changes made for this

Only additions, nothing good removed: Game Center (achievements, leaderboards, boss rush), menus readable by VoiceOver and a text-size setting, the shop hidden until Act I is cleared, Family Sharing, the Mac test, promotional artwork, pre-order and In-App Events.
