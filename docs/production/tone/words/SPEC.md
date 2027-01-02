# Title, type, menus and words: build spec

Follows `tone/tone.md` Rank 3, 5 and 6. Fonts come from `blueprint/design-system.md` (this replaces tone.md 6c, which used iOS system faces). Mock: `mocks/index.html?screen=title|opening|card|boss|hud|results|pause|house&lang=en|de|fr|es|pt-BR|ja|ko` (also `state=first`, `logo=type`, `text=1.3`, `n=1..6`). All sizes are points at 844 by 390; multiply by height / 390 on phones and height / 620 (max 1.5) on iPad.
Every word in the mock is read from the string files plus the changes here. No new drawing: everything is cut, tinted, layered or lit from files already in the repo or staging.

## 1. The five changes that remove the nursery look
1. **Display type: same font, sharp cut.** `tools/ui_art/fonts.py:45` in the interface branch makes `BBDisplay-Black` from Fraunces with SOFT 100, opsz 72: round, toy-like. Use SOFT 0, WONK 0, opsz 144, weight 800. It is the same file and licence and gives thin-and-thick 1930s title lettering. Compare the two halves of `_work/cmp.png`, top row.
2. **No buttons in menus.** Words on the dark, a gold thread under the focused one. Delete the `Brass` plates from title, pause, results and house.
3. **New title picture.** The teacup-and-waving picture (`ui_title`, `ui_title_en`) goes. A moonlit window, two small dark kittens with lit eyes, and their shadow three times their size on the wall.
4. **Ring controls.** Hollow bone rings with icons replace the filled teal, orange and gold discs.
5. **Full stops, not exclamation marks.** Only "Freed!" and the pun titles of levels keep one.

## 2. Type
| Role | Latin | ja | ko |
| --- | --- | --- | --- |
| Titles 28 pt and up | `BBDisplaySharp-ExtraBold` (Fraunces wght 800, SOFT 0, WONK 0, opsz 144) | Kaisei Decol Bold | Hahmlet 800 |
| Title lines under 28 pt (card line, intertitles, seal) | `BBTitleLine-SemiBold` (Fraunces wght 600, SOFT 0, WONK 0, opsz 30) | Kaisei Decol Bold | Hahmlet 600 |
| Menus, rows, captions | `BBMenu-Medium` (Jost 500) | Zen Maru Gothic Medium | Gowun Dodum |
| Act number, 24 pt and up | Limelight | Kaisei Decol | Hahmlet 800 |

- The three cuts are made and sit in `fonts/` (73, 73 and 61 KB, full character set; subset in the build as today).
- Menu words: capitals, tracking 0.14 em, Latin only. Japanese and Korean: no capitals, no tracking, no fake bold.
- Titles: title case as in the strings, tracking -0.005 em, line height 1.04 (ja and ko 1.25), at most 70 percent of the width, balanced lines.
- Numbers: Jost tabular, right-aligned. Price: system font, as before.
- Zen Maru Gothic has rounded ends, which the tone pass wants to avoid, but TRANSLATION-RULES 8 requires it. At Medium instead of Bold it reads as quiet, not toy-like. Use Medium in the build (today: Bold).

**Licences, read from the font files and OFL texts:** Fraunces, Jost, Kaisei Decol, Zen Maru Gothic, Hahmlet and Gowun Dodum are SIL OFL 1.1 with no Reserved Font Name, embedding allowed (fsType 0): instancing, renaming and subsetting are fine. Limelight is OFL 1.1 with the Reserved Font Name "Limelight": ship the file unchanged, or do not ship it and set the act number in the display face. Keep every OFL.txt and copyright line on the Credits screen.

## 3. Colour
| Token | Hex | Use |
| --- | --- | --- |
| black | #070a18 | cards, bands, silhouettes |
| night | #0b1030 | vignette, ring fill |
| bone | #efe3c8 | all reading text |
| gold | #d8b25a | focus, rules, act number, subtitle |
| hair | #8a6f35 | second rules, unselected frames (never text) |
| dim | #b3a996 | closed rooms, always with the padlock |
| coral | #e8604c | the ampersand of the logo only |

Measured on the rendered screens against the brightest 1 percent of pixels behind each text, at three sizes: see `_work/contrast.txt`. Lowest reading text is the gold subtitle on the title, 6.6 to 1; menu words are 9.7 or more; closed rooms 5.6 or more. (The low figures listed there for the Gold Reel seal and the underlined level are the gold line itself inside the measured box, not the background.) Increase Contrast: gold becomes bone, dim becomes bone with the padlock, band and card opacity 1.

## 4. Title
Layers, back to front (files in `mocks/img`, made by `_work/assets.py`):
1. Wall `group0/wall/wall_08` repeated, then `wall_09` (window) flush right, both with the Act I tint from tone.md 1b. Each tile keeps 660:718 and is the height of the screen.
2. Black from the left, 0.80 to 0.10, so the menu side is darkest.
3. Four panes of moonlight on the wall, left of the window: `#a9c4ff` alpha 0.20 to 0.11, skewed 12 degrees.
4. Shadow of the pair on those panes: outline of `rider_idle_1`, `#05071a`, alpha 0.80, 74 percent of screen height.
5. Moon disc and glow; the Count (`cobweb_1`, filled black, key left gold) on a 1.5 pt thread across the moon, 15 percent of height.
6. Counter tinted to night, top edge lit, then the pair: `rider_idle_1` darkened, cool rim toward the moon, eyes left at full brightness. 30 percent of height (iPad 27).
7. Vignette, film grain, then logo and menu, left edge at safe area + 30 (iPad 64).

**Logo.** Default: the thread lockup from `Art/Reference/24-logo-lockup-variants.png`, recoloured bone on black with a navy shadow, ampersand coral (`img/logo_cut.png`, 810 px). The thread is the story's own object. Two limits: it is 126 pt tall on phones and sharp at 3x, but soft on iPad, and it comes from a generated reference sheet, so the owner decides if it may ship. Fallback that needs neither: the name set in the sharp display face (`?logo=type`), two lines, 58 pt.
I did not use the clock lockup tone.md prefers: its hands and hub cross the letters and its subtitle is baked in, so it cannot be cut cleanly.
**Subtitle:** `app.subtitle` under the logo, gold, 14 pt, tracking 0.2 em. Always from the strings, in all languages.

**Menu**
| State | Items, in order |
| --- | --- |
| No save | `title.press_to_start` alone; the whole screen is the button |
| Save | `menu.continue` (20 pt, focused), then `menu.new_game`, `menu.level_select`, `menu.settings`, `menu.credits` (16 pt) |

Phone: Continue on its own line, the other four in two columns. iPad: one column. Each item is a real button, at least 44 pt high and 64 wide. Keep the confirm dialog of New Game.

**Motion** (Reduce Motion or Reduce Flashing: a still picture)
- Start: black; iris opens from the moon, 0.9 s; logo 0.5 s later; menu 0.4 s after that.
- The kittens blink (3 frames, every 3 to 6 s, not together). Their shadow does the same thing 0.2 s late.
- The Count drops in 12 s after the menu, over 0.5 s, sways 2 degrees, bows once, goes up after 4 s; again every 40 s. He is absent on first launch until the opening has been seen.
- "Tap to start" fades between 1 and 0.55 at 0.5 Hz. Moonlight panes dim by a third for 1.5 s when a cloud passes, every 20 s.
- VoiceOver: one header "Button & Bobbin, The Midnight House"; the picture is hidden.

## 5. Menus in general
- Focused: 20 pt, gold lozenge before it, gold thread under it drawn from left to right in 120 ms, `ui-tap` sound. Not focused: 16 pt bone. Pressed: the thread turns bone. Focus is shown by size, lozenge and line, never by colour alone.
- Screen change: iris from the chosen word, 220 ms close, 260 ms open (as in the design system).
- **Pause:** the frozen frame at 55 percent brightness, black from the left 0.96 to 0.45. Level name in gold, `pause.title` 44 pt, double rule, then `pause.resume`, `pause.restart_checkpoint`, `pause.restart`, `pause.settings`, `pause.map` in one column. HUD hidden.
- **The House:** five strips of wall painting at about 15 percent brightness, attic on top. Act number and room left, three level titles right. Open: bone. Next to play: gold line. Cleared: one drawn ribbon per ribbon found. Closed: dim plus padlock. `levels.soon` is written once at the foot. Rooms locked by purchase use the same look and open the offer. Strips scroll if the text size needs it.
- **Options:** same type; toggles gold `#d8b25a` on, `#2a2f4a` off, with the words On and Off kept.
- Not mocked: options, credits, unlock, death card. They take the same parts.

## 6. Cards
- **Level card:** the level's wall at about 30 percent, stepped double gold frame (outer 1.6 pt, inner 0.8 pt, 24 pt steps), the cut ornament at the top. Act number 26, level name 50 (iPad 66), double rule, `card.*` line 20, then the Pocket as two framed gun tiles (chosen: 2 pt gold and underlined). Tap starts.
- **Boss card:** black, one light. Left: act number and `card.*` at 40. Right: the boss nearly black, his own light on the edges, eyes at full brightness. Ol' Crackle: slots lit, orange rim. This is the 1.0 s card at t = 2.1 in tone.md 4b.
- **Opening:** black band, 20 percent of height, caption centred in the title-line face, 20 pt (ja and ko 18), 1.2 s fade-in. All 42 captions fit on one line at 667 by 375. The mock reuses the title picture behind every caption: it tests words and type only. The six pictures are tone.md Rank 3.

## 7. HUD
- Top left: purr face (`purr_0` to `purr_full_a`), 50 pt, then the cog 20 and the count 18 in bone with a 3 pt black outline. No panel; a soft black glow behind. No word on screen; `hud.purr_meter` and `hud.cogs` stay as VoiceOver labels. The count shows for 2 s after a pickup (design system); the mock shows that moment.
- Discs: positions and sizes from tuning.json, unchanged. Ring 2.5 pt bone at 0.62 with a thin black line on both sides so it survives a light counter; fill night at 0.30; icon bone at 0.92. Icons are cut from the drawn discs: paw (jump), arrows (swap), burst (headbutt). Throw shows the current gun's shot in its own colour. Pressed: ring full bone, fill 0.55.
- Pause: same ring, 44 pt, top right. Stick: same ring at 0.75.
- The mock uses the staged run frame `rider_aim_fwd`, whose set jaw is the face tone.md 2a wants. The bunny is still lavender-grey: its wash belongs to the lighting pass.

## 8. Results
Lit wall and the one grinning picture of the pair: this is where the warmth is allowed. Left: `rider_victory_1`, warm rim, tall shadow. Right: a black programme card with a gold double edge: act and level 14, `results.title` 34, double rule, rows 17 (time, cogs, ribbons, hits), double rule, `results.gold_reel` as a tilted outlined seal. `results.new_best` sits beside the time. Actions on a black band along the bottom: `results.next`, `results.retry`, `menu.level_select`. Rows appear every 90 ms, the seal last. Grade and take number from the design system need new keys, so they are not in the mock.

## 9. Words
Voice: dry, short, a beat late. The narrator never squeals and never talks down. Understate. Name things by their names. Tutorials and settings stay plain.

| File | What |
| --- | --- |
| `strings-en.changed.json` | 15 changed keys with new context notes; same shape as `strings-en.json` |
| `strings-<lang>.changed.json` | flat map, same shape as the source; includes the translation-only fixes |
| `catalog-only.changed.json` | `levels.soon` and two sound captions: in the catalog, missing from `strings-en.json` |
| `owner-alternates.json` | three stronger lines that change the meaning, in seven languages |
| `strings-review.md` | old, new and back-translation for every line |

To merge: overwrite by key. Then rebuild `Localizable.xcstrings` and `web-playtest/strings.js`. **Add the catalog-only keys to the source first**, or the rebuild deletes them.

Where I left tone.md's word table, and why:
| Key | tone.md | Here | Reason |
| --- | --- | --- | --- |
| `results.title` | Curtain | Level Clear | the task keeps meanings; "Curtain" no longer says the level is done. In the alternates |
| `opening.tiptoe` | Midnight. ... | Not a sound. ... | the clock only strikes at beat 3; "not a sound" keeps the tiptoe |
| `opening.dare` | Bobbin has doubts. | Bobbin follows, with doubts. | he must still go along |
| `opening.steam` | ... steam key. Up. | ... The way is up. | reads as an instruction |
| `tutorial.new_move` | New trick | New move | every other string says "move" |
| `results.short_unlocked` | A new Short is showing. | Now showing: a new Short. | uses the glossary phrase |
| `cut.stripe` | two sentences | unchanged | the line is already ominous; the context asks for one sentence |
| `unlock.thanks` | not listed | Thank you. ... | it had an exclamation mark |

Translation-only changes: Korean captions move to the plain narrator form, so `opening.hush` changes with them; five Korean boss cards swap 「 」 for single quotes, because Hahmlet has no such glyphs; Japanese loses one exclamation mark, one nursery word and one casual error line; French loses one exclamation mark.

Checked by `_work/strings_build.py`: keys exist, length limits, no exclamation marks, character names match the glossary, caption brackets, placeholders, and every character is in that language's fonts.
Not checked: a native reader. All translations and back-translations are by the same model, so treat them as drafts. German `opening.key` says "linst" (peeps) for "opens one eye", because the full phrase passes 56 characters.

## 10. Checks run
`_work/check.txt`: every screen in seven languages at 844 by 390 and 667 by 375, three languages at 1180 by 820, and 1.3 text on the card, results and HUD. Tested: text off screen, text under 12 pt, text overlapping, targets under 44 pt, fonts that failed to load. The only lines it reports are act number and title line boxes that touch; the drawn letters do not. Not tested: iOS Dynamic Type accessibility sizes, real devices, VoiceOver.

## 11. Decisions for the owner
1. Logo: cut thread lockup (default) or the set name.
2. `results.title`: "Level Clear" (default) or "Curtain".
3. May art cut from the reference sheets (logo, ornament) ship? The studio plan bars generated frames.
4. Limelight for the act number, or the display face to save one file.
