# Button & Bobbin: production design system (Swift app)

Checked against repo commit 2651e85 on 2027-01-02. The app files were being edited while this was written, so line numbers are hints and symbol names are the anchor. Order of authority: design-v3.md, then the older docs.
Mock: `mocks.html` beside this file (`?screen=title|confirm|map|hud|pause|options|assist|results|unlock|credits|icon&lang=en|ja|ko|de|fr|es|pt-BR&device=se|i844|max|mini|ipad|ipad13&text=1.3`; no parameters gives a gallery). It is a layout mock: the HUD bells, purr face, curtains and frames are CSS stand-ins to be drawn in ink.

## 0. Where the app is now (gaps this system closes)
| Gap | Evidence |
| --- | --- |
| System serif and rounded fonts, AvenirNext in play; no brand type | `Menus.swift` `Heading`, `Brass`; `GameScene.swift:248`; `Controls.swift:46` |
| Title has no kittens, no logo, no Continue / New Game / Credits | `Menus.swift` `TitleView` (:68) |
| Map is 15 flat buttons; no art, no ribbon total, no unlock route (locked room is just `.disabled`) | `LevelSelectView` (:83) |
| HUD is a text box with bars; v3 wants bells, cat-face purr, transient cog count | `GameScene.swift` `drawHud` (:596) |
| Settings is one long list; no speed 75/50, text size, language, button size/move, Sure Claws, Auto-Throw, auto Breakaway, hold/toggle Throw, film shown without group | `SettingsList` (:128); design-v3 "Spec v3 > Difficulty" |
| Dynamic Type capped at accessibility1; SpriteKit text is fixed size | `GameView.swift:41`; `GameScene.swift` `label()` |
| Browser playtest baseline is plain buttons in Arial, and its pause draws over the title card | work/shots/phone.jpg |
| **String sources have drifted**: `strings-en.json` 192 keys, `Localizable.xcstrings` 233. 49 keys exist only in the catalog (`results.hits`, `menu.play`, `levels.*`, `help.*`, `settings.speed_*`, many `caption.sfx.*`), 8 only in JSON (`settings.auto_breakaway`, `map.replay`, ...). CLAUDE.md says JSON is the source: recompiling would delete strings the app uses. Reconcile first. | diff of the two files |

## 1. Principles
1. A cinema programme, 1930s: screens are printed cards and painted sets, framed, with one clear "feature" button.
2. Two layers (design.md "Visual direction"): anything tappable is inked (3 pt ink line, flat fill, hard drop shadow); scenery is painted and never carries text without a plate.
3. Grey belongs to the Hush. Locked and disabled states are night-blue with a dashed brass edge plus a lock glyph, never grey or opacity alone.
4. No state by colour alone: toggles carry the word On/Off and knob position; selected tab is filled and underlined; ribbons are filled vs hollow.
5. Coral means "pounce / weak spot" in play. In menus it is only lettering (the &, the subtitle). Hazard red `#c8321e` never appears in UI.

## 2. Colour tokens (asset catalog colour set, prefix `bb/`)
| Token | Hex | Use |
| --- | --- | --- |
| ink | #1C1A2B | outlines, text on light |
| night | #141F4A | plates, menu ground, scrim |
| dusk | #2C3E6B | off tracks, empty wells |
| cream | #FFF0D6 | text on dark, paper cards |
| butter | #F3D27A | buttons, selected, highlights |
| brass | #D9A441 | rules, frames, touch discs |
| velvet | #A8322B | primary button, grade letter, filled ribbon |
| coral | #FF7A6B | lettering accent on dark only |
| teal | #2E6F6A | secondary accent |
| aqua | #BFE6E0 | water/steam (play only) |
| hush | #808896 | the Hush only |

Replace `Palette` (`Menus.swift:9`) and `Ink` with these names.

Contrast (WCAG 2.x, computed by work/contrast.py): cream/night 14.11, cream/ink 15.17, cream/dusk 9.30, butter/night 10.80, butter/dusk 7.13, brass/night 7.05, brass/dusk 4.65, coral/night 6.23, coral/ink 6.69, ink/butter 11.62, ink/cream 15.17, ink/brass 7.58, cream/velvet 5.92, velvet/cream 5.92, cream/teal 5.19, teal/cream 5.19.
Large-or-never: coral/dusk 4.11, butter/teal 3.98 (24 pt+ only). Forbidden: cream/brass 2.00, coral/cream 2.27.
Over paint: the brightest pixel of `bg_window.png` is (222,209,204). Bare cream text there is 1.33:1; behind a night scrim of 0.40 it is 3.00, 0.55 gives 4.36, **0.72 gives 6.88**. Rule: text sits on a solid plate, or on a scrim of at least 0.72. The title uses 0.35 because every string is on a plate or has a 5-7 pt ink keyline (the logo). `MenuCard(dim: 0.4)` on the title today fails this for the subtitle.
Increase Contrast: brass rules become butter, scrim 0.9, disc opacity 0.4 to 0.7.

## 3. Type
All SIL OFL 1.1: bundling and selling inside an app is allowed; the font cannot be sold alone; ship each OFL.txt and the copyright lines (Credits screen). Licences read 2027-01-02 from `https://github.com/google/fonts/tree/main/ofl/<dir>/OFL.txt`; copies in `fonts/OFL-*.txt`.

| Role | en de fr es pt-BR | ja | ko |
| --- | --- | --- | --- |
| Display (titles, cards, act names) | Fraunces (`fraunces`), wght 900, SOFT 100, WONK 0, opsz 72. No Reserved Font Name | Kaisei Decol Bold (`kaiseidecol`). No RFN | Hahmlet 800 (`hahmlet`). No RFN |
| Body, menus, HUD, captions | Jost 600/700 (`jost`), a Futura-era geometric. No RFN | Zen Maru Gothic 500/700 (`zenmarugothic`). No RFN | Gowun Dodum 400 (`gowundodum`); one weight, never fake bold. No RFN |
| Marquee eyebrow ("Freed!" on iPad results, "Now showing" reveals, act number), 24 pt+ only | Limelight (`limelight`). **RFN "Limelight"** | use display | use display |

- Do not use Josefin Sans, Corben or Chango: they carry Reserved Font Names and add nothing here.
- Subsetting or instancing is a modification. Allowed without renaming only for the no-RFN faces. **Ship Limelight byte-for-byte** (132 KB).
- Subset ja and ko to the strings plus ASCII, digits, punctuation and kana (full files 3.6-7.2 MB each; regenerate in the build whenever strings change, or a new word renders in the system font). Instance Fraunces to one static cut (`BBDisplay-Black`) so Swift needs no variable-axis code.
- Coverage tested with fontTools over every character in the 7 string files (work/coverage.txt): all pass except **Hahmlet lacks 「 」**, used by ko `card.*` (strings-ko.json:90-94). Change those to 《 》 or ‘ ’ after checking coverage, or let CoreText cascade and accept the mix.
- Currency: none of the Latin faces has all symbols (Jost lacks ₩ ₹ ₫ ₺ ₱ ฿ and others). The StoreKit price and the buy button use `.system(design: .rounded)`; never format a price by hand.
- Register with `UIAppFonts`; one `BBFont.display(style)` / `body(style)` helper picks the family from `Locale.current.language` and sets the CoreText cascade to the system font.

### Scale (pt at default Dynamic Type "Large")
| Style | Latin | ja / ko | relativeTo | Cap |
| --- | --- | --- | --- | --- |
| logo | art, or Fraunces 44-72 | same (brand stays Latin) | fixed, scales with screen height | 72 |
| title | 28 (pad 34) | 26 (32) | .title | 40 |
| headline | 22 | 20 | .title2 | 32 |
| button primary | 21 | 19 | .headline | 30 |
| button / row | 17 | 16 | .body | 28 |
| caption (subtitles) | 18 | 17 | .body | 29 |
| small | 14 | 13 | .footnote | 22 |
| HUD number | 18 monospaced digits | 18 | .body | 25 |
Minimum 12 pt anywhere (13 for ja/ko). Line height: Latin 1.25, ja/ko 1.45.
Japanese: kinsoku via the system line breaker (set `lineBreakStrategy = .standard`, language tag ja); full-width punctuation; no letter spacing; subtitles 16 characters a line, 2 lines (studio-plan section 3). Korean: `.hangulWordPriority`.

## 4. Text size and Dynamic Type
- Menus follow system Dynamic Type up to **accessibility3** (replace `.dynamicTypeSize(...accessibility1)`), with `Font.custom(_, size:, relativeTo:)`.
- In-game setting `settings.text_size`: Standard 1.0, Large 1.15, Extra Large 1.3, multiplied on top. It must reach SpriteKit: one `textScale = min(1.6, UIFontMetrics.default.scaledValue(for: 1) * setting)` used by captions and cards; HUD uses `min(textScale, 1.4)`. `SKLabelNode` ignores Dynamic Type otherwise.
- Reflow, not shrink (no `minimumScaleFactor` below 0.85): from accessibility1, two-column screens become one scrolling column; side tabs become a top segmented scroll; map rows become one room per line; the title hides the mascot before it hides a button.
- Fixed actions (Back, Resume, Next, Buy, Restore) stay outside the scroll view, except at accessibility sizes on phones under 400 pt high, where Buy and Restore scroll with their card and the teapot art is dropped.
- Mock checks (work/check.txt, screenshots in work/shots): no clipped buttons or horizontal overflow at the six sizes (de), and en/ja/ko at 844x390, 1180x820 and 667x375. Results fits without scrolling at 844x390 and 667x375, including 1.3x (de) on 667x375. Map, assist and credits scroll by design. At 1.3x on 667x375 the unlock teapot is dropped. The mock does not simulate iOS accessibility sizes; test those on device.

## 5. Layout
Landscape only, both directions. Horizontal margin = `max(safe.left, safe.right) + 12` on **both** sides so a flip never shifts the design. Bottom = safe.bottom + 10; top = safe.top + 10. Backgrounds bleed to every edge; nothing tappable or readable does. Minimum target 44x44, 10 pt apart. Reference sizes: 667x375 (SE, smallest on iOS 17), 844x390 (iPhone 12 floor device), 956x440, 1133x744, 1180x820, 1366x1024. Phone = height under 500. Menu content max width 900; dialogs 460; lists 720 (hug height on iPad, do not stretch).

Common chrome: top bar 44 high: Back (left, min 104 wide), centred title, right slot. Programme card = night or cream fill, 2 pt brass rule, 3 pt ink outline, inner rule at 4 pt, radius 10. Button = butter, 3 pt ink, radius 12, 3 pt hard shadow, min 44; primary = velvet with cream text and a butter halo, 54, one per screen; quiet = night with brass edge.

### Title
- Layers: `bg_window` (scrim .35), curtains 9% width each side, gold double frame, logo block top centre, pair sprite (`rider_idle` cycle) left-centre, menu column right (300 wide, max 38%).
- First launch: a single primary `title.press_to_start` (whole screen tappable). With a save: primary `menu.continue`, then `menu.level_select`, a row `menu.settings` + `menu.credits`, then quiet `menu.new_game`. `menu.extras` appears only once there is something in it.
- Phone: logo 44-54, sprite about 55% of height. iPad: logo 72, sprite 420 max, side padding 60.
- Keep 2.5 s after the sonic logo (J4) before the idle fidget. A painted title picture (Art/Reference/10) is direction only: it has baked English "Tap to play" and is generated art, which studio-plan checklist item 5 bars from the shipped game.

### Save select: not designed, and should stay that way
No doc designs slots; strings give Continue, New Game and `menu.confirm_new_game` only. Keep **one save**, synced by iCloud KVS (`save.icloud_on` shown small under Continue's group in Settings). New Game over a save opens the confirm card: message, Cancel (default, first focus) and a velvet "Replace" (new key). An iCloud conflict resolves silently to the furthest progress (union of clears and ribbons, best times), so no dialog is needed.

### Map, "The House"
- Bar: Back, `menu.level_select`, `map.ribbons_total`.
- Five floors, attic on top, kitchen at bottom, opened scrolled to the current act. Each floor: its act wall (`acts/wall_*.webp`) dimmed 55%, an ink name plate (min 128 wide, hyphenate: "Bad und Waschküche" overflows otherwise), three doors.
- Doors carry a lock glyph only; `map.locked_act` appears once under the bar (a sentence per door overflows in every language).
- Door states: open = butter; cleared = butter + ribbon pips (filled velvet / hollow) + best grade + Gold Reel seal; locked by purchase = night, dashed brass, lock glyph, tapping opens Unlock (never `.disabled`); locked by progress = same look, shows "clear level N" (new key).
- The unlock offer is reachable here, but only after Act I is cleared (studio-plan item 26; v3 "Money in the loop"). Before that, Acts II-V read as closed doors with no price.
- Tap = play (boss retry in 2 taps, v3). iPhone: floor 80-96 high, vertical scroll. iPad: floors 130 high, all five visible. Later (art pass): a true drawn cutaway with freed bosses idling; Art/Reference/23 is the composition guide.

### HUD (replaces `drawHud`)
- **Health stays on the rider**: v3 "Health" puts the three silver bells on Bobbin's scarf (already drawn, `GameScene.swift:538-540`), and the purr meter is "a small purring cat face beside the bells". So by default draw the cat face and 5 pips beside the scarf bells in the world, not in a corner. At full: pips pulse once and the cat closes its eyes.
- **Delta from v3, Herman to accept:** the top-left pill in the mock (bells + purr) is an accessibility mirror only, on with VoiceOver, accessibility text sizes or Hazard Outlines (optionally a "Large HUD" toggle, new key). Lost bell = dashed hollow.
- Top-centre: cog counter, shown 2 s after a pickup, then fades; permanently on with VoiceOver or an accessibility text size. No cog progress bar, no ribbon boxes in play (they are on Pause and Results).
- Top-right: pause, 44x44, inset 12 (tuning `touch.pause`).
- Bottom-centre: caption plate, max 44% width, above safe bottom + 14, between stick and discs. Max 2 lines.
- No boss health bar (v3 puts progress on the death card).
- Bobbin Breakaway charge is shown on the scarf itself, not in the HUD.
- Touch: exactly 4 discs from tuning.json `touch.buttons` (jump 110 at 72/72, throw 90 at 190/72, special 90 at 168/187, swap 70 at 59/221; centre from right/bottom), opacity 0.4 (label contrast over moving scenery is not computable: give each label a 2 pt cream keyline and test on the brightest level), x0.6 and never under 44 below 430 pt height, labels 12. Stick ring radius 64, left 40% zone. Left-handed mirrors discs, stick zone, and swaps nothing else. Use icons (`btn_paw`, `btn_swap`, drawn throw and headbutt) with the word under; Art/Reference/12's teal/coral buttons predate the v3 "inked brass discs", so tint to brass.
- Hidden when a controller is connected; prompts then use `GCControllerElement.sfSymbolsName`.

### Pause, "Intermission"
Scrim .86 over the frozen frame. Card: level name, `pause.title`, primary `pause.resume`, then `pause.restart_checkpoint`, `pause.restart`, `pause.settings`, `pause.map`. Phone: 2x2 grid, card max 600. iPad: single column, 480. Settings opens in place and returns here. Confirm before Restart Level and Return to the House. Music crosses to M13 lullaby. Auto-pause on background and controller disconnect.

### Options and Assist
One screen, tabs on the left (27%, max 210): Sound (music, effects as Off/Low/Full, haptics, captions, text size, iCloud note), Controls (left-handed, touch pounce, button size, move buttons, hold/toggle Throw, auto Breakaway), Film (Off/Soft/Full, reduce flashing, reduce shake), Assist (note first; game speed 100/75/50, extra hit, auto-aim, pause the Hush, hazard outlines, Sure Claws, Auto-Throw, difficulty), Language (button "Open iOS Settings": per-app language is the platform way; no in-app switcher). Reduce flashing and reduce shake appear under both Film and Assist. Rows 48 min; whole row is the target; each segment of a segmented control is at least 44 high in the app (mock draws 40). Assist never shows a warning or a "shame" badge. Changes apply live (today `PauseView` comment says on restart: fix for text size, captions, layout, shake, flashing, outlines).

### Results
Clapperboard strip, cream card: `results.title`, level + "Take N", grade D-S large (v3 "Reward" table), rows time / cogs / ribbons (pips + n/3) / hits, `results.new_best` or `results.gold_reel` as a stamped seal, and one line "what cost the next grade". Victory sprite left. Actions below the card, outside any scroll: primary `results.next`, `results.retry`, `menu.level_select`. Default focus Next. Never a purchase prompt here (v3 "Money in the loop"). Code today hard-codes `level.1`.

### Unlock
Only from Act I's Freed! card and a locked door on the map. Curtains, one card: Mrs. Brewster, `unlock.title`, `unlock.body`, primary `unlock.buy` with `Product.displayPrice`, Family Sharing line, `unlock.restore`, "Not Now" (equal size to Restore, no delayed close). States: loading (price placeholder spinner, button disabled with text), purchasing, pending Ask to Buy (new key), success (`unlock.thanks` + J5 + doors light), failed / restored / nothing-to-restore as inline text under the button, offline. No countdown, no strike-through price unless a real launch-week price is live. Whether the price is 9.99 is Herman's call; the screen only prints StoreKit's.

### Credits
Back, then a cream programme card: name, subtitle, people, music and sound credits, "Typefaces (SIL Open Font License 1.1)" with the seven copyright lines, and a "View licence" row showing the OFL text. Manual scroll only (no auto-roll) so VoiceOver can read it. The same font list can also live in Settings.bundle.

## 6. Motion
Characters at 24 fps drawings; UI uses the same hand: short, springy, never floaty.
| Event | Motion | Reduce Motion |
| --- | --- | --- |
| Button press | down 3 pt, shadow collapses, 60 ms | same |
| Screen change | iris close 220 ms, open 260 ms from the tapped door | 150 ms cross-fade |
| Card in | drop 16 pt + scale .96 to 1, spring 0.35 s / 0.75 | fade |
| Title card before level | 1.6 s, tap to skip | static, same time |
| Results rows | stamp in every 90 ms, then grade thunks; any tap completes | all at once |
| Title mascot and logo | 3-frame line boil at 8 fps, idle bob on 120 bpm | still |
| Door unlock | web tears, colour washes up the floor, 900 ms | colour fade |
Honour `accessibilityReduceMotion` as well as the in-game shake option. Nothing flashes more than 3 times a second; Reduce Flashing removes the HUD pickup flash and iris highlights.

## 7. Haptics (Core Haptics; off with `settings.haptics`)
Gameplay: exactly design-v3 "Haptics" (line 238), intensity/sharpness: light landing .15/.5; heavy .5/.3; dash .4/.9; heavy hit .7/.8; hurt 1.0/.6; Close Shave heavy double; purr full .3/.1 for 400 ms; Breakaway ramp .2 to .9; scramble soft tick each second; flick and rapid guns none.
UI additions (proposals): toggle/tab .25/.6; primary press .35/.5; locked door two taps .2/.3; ribbon stamp .4/.7; grade thunk .7/.3; unlock needle drop and string snap (v3 "The reveal"). No haptic on scrolling.

## 8. Sound (existing files, Audio/)
| UI event | File |
| --- | --- |
| press, toggle | SFX/ui-tap |
| open card, pause, settings | SFX/menu-open |
| back, close | SFX/menu-back |
| locked door | SFX/bobbin-bark |
| ribbon stamp / grade | SFX/lost-ribbon-found, SFX/button-triumph |
| unlock success | Music/J5-unlock-fanfare + SFX/unlock-door |
| boot / map / pause / title / clear / retry / boss card | J4 / M14 / M13 / M1 / J1 / J2 / J3 |
Duck music 6 dB under captions-worthy stings; `.ambient` session stays (`AudioManager`). The app loads `audio/*.mp3` while masters are m4a/caf, and most of these files are not in `Resources/Level1`: add a shared UI bundle. Menu sounds never autoplay from VoiceOver focus.

## 9. VoiceOver
Every control is a real `Button`/`Toggle`/`Picker`. Art is `accessibilityHidden` except the logo (label = app name + subtitle).
| Element | Label / value / hint |
| --- | --- |
| Screen titles | header trait; focus lands on it |
| Door | "Level 1, Shelf Life" / value "Cleared, 2 of 3 ribbons, grade A" or "Locked" / hint "Opens unlock" |
| Floor | container named by act |
| Bells | "Health" / "2 of 3 bells" |
| Purr | "Purr" / "3 of 5" |
| Cogs | "Cogs" / "49 of 76" |
| Pause | "Pause" |
| Results | each row combined: "Time, 4 minutes 35 seconds"; grade "Grade A" |
| Buy | "Unlock for {price}" / hint "One-time purchase" |
| Dialogs | `.isModal`, escape gesture = Cancel/Resume |
Gameplay: the SpriteKit view gets `.allowsDirectInteraction` with label "Game"; Pause stays a separate element and the two-finger double tap (magic tap) pauses. Post announcements for new move, checkpoint, hurt ("1 bell left") and level clear. Support Switch/Voice Control names equal to the visible words, and full controller focus in every menu (GameController focus: A select, B back).
Claim App Store Accessibility labels only for what is tested.

## 10. App icon
**Chosen already** (docs/art-and-audio.md:74, Dec 14): icon 2, stacked brothers with the name ribbon, `Art/Reference/29-final-app-icon-1024.png`. Downscaled (`mocks.html?screen=icon`): at 58 px the ribbon text is a smear and at 40 px noise, and it shrinks the faces.
**Recommendation, Herman's call:** a lettering-free full-bleed take already exists, `Art/Reference/13-app-icon.png` (2048 px, same pose, night-blue and clock-face halo). It reads better small and matches the title and "midnight" palette. Either ship it, or keep 29 and run 13 as the Product Page Optimization test that the same doc line suggests (alternate icons must be in the binary). Before shipping 13: Bobbin's coral scarf is barely visible and Button's scarf is teal, not the green in 29; check both against the model sheet. Deliver 1024 opaque sRGB plus iOS 18 dark and tinted variants.
**Provenance:** `Art/Reference` is generated concept art (assets/MANIFEST.md:44 "concept and reference art ... not production sprites"; art-and-audio.md:148). studio-plan checklist item 5 bars generated *frames* from the shipped game; whether the icon counts is Herman's decision.

## 11. New string keys (draft English; add to all 7 with `_context`)
| Key | English | Context | Max |
| --- | --- | --- | --- |
| menu.replace | Replace | confirm button, overwrites save | 14 |
| results.grade | Grade | school-style mark, noun | 10 |
| results.take | Take %d | film take = attempt number | 12 |
| results.next_grade_hint | For %@: %@ | grade letter, what to improve | 40 |
| map.locked_progress | Clear level %d first | locked door | 30 |
| unlock.family | Includes Family Sharing | under buy button | 36 |
| unlock.not_now | Not Now | closes the offer | 14 |
| unlock.pending | Waiting for approval. | Ask to Buy | 40 |
| settings.text_size (+_standard/_large/_xlarge) | Text Size / Standard / Large / Extra Large | UI text scale | 16 |
| settings.sure_claws | Sure Claws | assist: no scramble drain | 18 |
| settings.auto_throw | Auto-Throw | assist | 18 |
| settings.difficulty (+story/regular/expert) | Difficulty / Story / Regular / Expert | never "easy" | 14 |
| settings.throw_mode (+hold/toggle) | Throw / Hold / Toggle | input behaviour | 10 |
| settings.move_buttons | Move Buttons | opens layout editor | 20 |
| settings.open_ios | Open iOS Settings | language tab | 24 |
| credits.fonts, credits.view_license | Typefaces / View License | credits | 24 |
| a11y.health, a11y.bells, a11y.game, a11y.purr_value, a11y.bells_left | Health / %d of %d bells / Game / %d of %d / %d bells left | VoiceOver only; needs plurals | 30 |
The mock's de and ja versions of these are unreviewed drafts; ko, fr, es and pt-BR fall back to English there. Note: `results.ribbons_count` is "%d of 3" (fixed total is fine).

## 12. Screens specified only in outline (planner: do not assume they are designed or mocked)
All reuse the programme card, buttons and type above.
- **Level title card:** full-screen night card, marquee act number, level name in display, `card.*` line for bosses, weak/resisted gun icons after the first take, Bobbin's Pocket as a row of tappable gun tiles (replaces `drawCard` `.title` text "<  Flick  >", `GameScene.swift:639-650`). Tap or any button starts.
- **Death card** (v3 "Motivation", the most seen screen): film strip with exact progress and phase marks, ghost marker for best take, unreached phases as silhouettes, one icon for the attack that hit, boss taunt drawing. Primary `results.retry` preselected, one press, playable in under 1 s; secondary Rehearsal and `pause.map`; Bobbin's hint only if opted in. No purchase prompt, ever.
- **Freed! card:** `card.freed` in display, freed boss art, name plate. On Act I only, after the transformation, it offers Unlock (one button plus Not Now).
- **Also not covered:** cold open and "Best played with a controller" intertitle, opening skip, extras gallery, co-op join, tutorial chalk glyphs, purchase reveal theatre and wardrobe (post-launch), button-move editor.

## 13. Build order
1. Reconcile string sources. 2. `DesignSystem.swift` (tokens, fonts, text scale, button/card styles). 3. Fonts + OFL files + subset step. 4. Title, confirm, credits. 5. HUD + pause + touch disc art. 6. Options/assist tabs (each new toggle needs its sim behaviour, not just UI). 7. Map. 8. Results (grade and take counting are sim work). 9. Unlock with StoreKit 2 (M12). 10. Screenshot every screen x 7 languages x 667x375 and 1366x1024, plus 1.3x.
Art still needed from a person: bells, purr cat face (6 states), throw and headbutt disc icons, frame and curtain art, clapper, door states, icon redraw, logo lettering.
