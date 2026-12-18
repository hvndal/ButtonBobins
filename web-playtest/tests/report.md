# Playtest acceptance report

Run started: 2026-12-18T19:18:01.745Z
Engine: file:///home/user/ButtonBobins/web-playtest/index.html
Result: 4/4 passed

| No | Test | Result | Detail |
|---|---|---|---|
| 1 | Loads from file:// with no console errors; title is BB_t text | PASS | no console or page errors; title text contains app.name "Button & Bobbin"; btn-start "Tap to start" = title.press_to_start "Tap to start"; catalog has title.* keys (title.press_to_start) |
| 2 | Speed: run 5.0 and walk 2.5 after 0.5 s; no input stands still | PASS | no input for 0.5 s: vx 0, moved 0.0000 KL, gait idle (stands still); run 2.808 KL/s at t=0.52 s (2.8080000000000003 ±0.05, 0.5 s after Right), gait run; 0.5 s after letting go: vx 0; plant: the stick at 0.3 (between the 10 pt dead zone and the 22 pt run threshold of a 64 pt ring) stands still, vx 0, gait plant, stick 0.3, facing right; Left: -2.808 KL/s, facing left (-2.8080000000000003 ±0.05); 0 hit/restart during the speed windows |
| 18 | Text: every BB.textLog entry is a catalog value | PASS | all 36 entries are catalog values or digits (0 distinct digit-only exempt); 1 distinct caption.* strings reached the text log with captions on |
| 23 | Level select: 15 cards in 5 acts; meta matches the registry | PASS | 15 level buttons (btn-level-1 to btn-level-15); house order: Act V (levels 13 to 15) at the top, then IV, III, II, Act I at the bottom; within an act the levels run 1, 2, 3 left to right; five act headings, each with its act.N.label and act.N text; every card shows its level.N title from the catalog; levels 1 to 15 map to acts 1 to 5, three each, with level.N title keys; bpm per level comes from tuning beat.bpmByLevel (level 1 112, level 15 120); each row names a music track (level 1 "act-i-kitchen-foxtrot", level 15 "act-v-count-cobwebs-tango"); shipped build: level 1 open, level 2 built and locked until level 1 is cleared, levels 3 to 15 coming soon (disabled, data-state soon, "coming soon" text); built flags match the level registry (1, 2 built; the level3.js stub registers nothing); lengthKL in the metadata equals the level's own length: 1: 560 / 560; 2: 218 / 218; a started level plays the music track its metadata row names; lengthKL is null until a level is built |

Screenshots: `tests/screenshots/` (title, options, gameplay-start, hush-chase, finale, pause, touch-overlay, portrait-prompt, menu, help, results, levels, headbutt-lunge, headbutt-smash, bobbin-refuse, purr-full, purr-dash).
