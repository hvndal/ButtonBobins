# Asset manifest

Everything made so far lives in two places. Claude Code pulls it into the project in Milestone 2 (see PROMPTS.md).

## ElevenLabs flow "Button & Bobbin: art and sound"
Flow id: `IZjCCzbMSckM72Mazm5i` (https://elevenlabs.io/app/flows/IZjCCzbMSckM72Mazm5i)
Each node holds one asset and its prompt. Pull the newest completed generation of every node (ElevenLabs MCP: `creative_get_flow`, then `creative_get_generations` or `creative_get_flow_run_status`, then download each `full_res_url`; the signed links expire, so re-fetch them if a download returns 403). Skip the four teaser nodes labelled "Not used" and any node with no completed generation (the Act I cliffhanger cue J6 may be empty).

Save as:
- Images: `Art/Reference/<two-digit number>-<kebab-case label>.png`
- Music: `Audio/Music/<cue id>-<kebab-case label>.m4a` (convert from mp3 with `afconvert -f m4af -d aac`)
- Sound effects: `Audio/SFX/<kebab-case label>.caf` (convert with `afconvert -f caff -d LEI16`); loops keep `-loop` in the name

Key nodes:
| Asset | Node id |
|---|---|
| Model sheet v2 (white Bobbin, use as the character reference) | XdfsrVGgAMgWjieKO67N |
| Action pose sheet | Z77Hm68aciqUGDIIyYVd |
| Enemy roster | 6e8V5ONU0QJUZZGyvArZ |
| Props and pickups | PFweHXaRI2DA6cXtf2IC |
| Platform kit Acts I and II | Vpq1m1bsE3MLDZbSlpLD |
| Platform kit Acts III to V | zOu9B9YivWgkGpLJchlq |
| House cut-away map | mVbHaHzo2llTHgTXflIN |
| Logo lockup sheet | 5wydTSSOw2Y0lrYVAyIH |
| Boss pose sheet | OV6IPRkc72sqLMHsVFRV |
| Icon layout sheet (4 takes) | YQeBpdtZma6nlT6y5QZD |
| FINAL app icon 1024 px (ribbon under chin) | EQCKq57cGvFuh2Jy6PpG |
| Title screen | 79P3ekMfvhV3QK9lUaKk |
| Act I key art | BzZsUbyn0WwO5zfs38En |
| Main theme M1 | zUHbBAb8FyQzJWPH7geg |
| Boss themes M9 to M12 | YhonIhY8Y7K7DeJHsshn, MbKraOESK4EUOY7NHGtw, EqxhMlXy8Re1LkopDMA6, rHskNoxXIOTZGsoZsiMx |
| Jingles J1 to J3 | rK2cGQgYSr9bGHvxUVIQ, eDT4UvaH312gzAyalLvS, wNaM72ikuVMvwcom1u5Z |

The full list of 14 first-round images, 14 music cues, 51 sound effects and what each is for is in `docs/art-and-audio.md`.

## Adobe Firefly board
https://firefly.adobe.com/boards/id/urn:aaid:sc:AP:73d3eb33-d207-4f27-89bf-adaeac22baa8
Same images, for arranging and annotating. Not needed for the build.

## Fonts (Adobe Fonts)
Titles: CC Matinee Idol (back-up Bestia). UI: Sauna Pro (back-up Aglet Sans). Check the foundry licence for embedding in an iOS app before shipping; if it is not covered, pick an embeddable alternative and note it here. Every font must cover Japanese and Korean or fall back cleanly to the system font for those languages (Hiragino, Apple SD Gothic Neo), and must include the French non-breaking space and German „“ quotes.

## Important
The generated sheets are concept and reference art at 2K. They are not production sprites. Slice them for placeholders and prototyping; final in-game sprites need clean redraws at 2x and 3x with transparent backgrounds.
