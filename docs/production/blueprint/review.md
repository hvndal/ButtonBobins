# Adversarial review: PLAN.md (P) and design-system.md (DS). design-v3.md = V.  [A]=agents can do, [O]=owner.

VERDICT: yields a compliant port with clean menus, not yet a featurable game. Animation, art, world, first minute and payoffs (what an editor sees) are unowned or under-specified.

## Order
1 [A] P:78-82 ports L2/L3 from the browser, P:93-98 then changes movement, P:104 redoes L1-3 to V. Keep 2.1/2.2 for kinds and Ladle/Crackle logic under trace parity; defer painters, shots, geometry until after 3.1. 
2 [A] P:97-98 accept "L1-3 routes clear", but 3.1/3.2 own no level files and pounce changes (engine.md s21: 463/648 pt to 260/380). Give one owner the L1-3 geometry retune.
3 [A/O] Slice gate: V:516 needs 120/60 fps with real boss sheets, memory, touch gate, 20-player playtest, nothing else drawn until pass. G1 (P:108) drops playtest and touch gate; no Metal-renderer fallback decision. Put V's gates in G1 with numbers.
4 [A] Feel 4.4 (P:105) and perf 6.2 (P:120) come late. Start 4.4 with 3.1; add on-device perf/memory probe (film shader, ProMotion key) in W1.
5 [A] Accessibility 6.1 (P:119) is last. Put captions, Reduce Motion, system defaults, text scale into 2.7, 3.4-3.9, 4.4 accept.
6 [O] Ask O1, O2, O4, O9, O10 at W0 with dates. O6 before 3.6.
7 [A] P:64 pins iOS 26 SDK; iOS 27 required from April 2027 (release.md s0), which a 15-level ship passes. Give a package the bump, resize and iPhone Duo shots (now only risk 7).

## Missing or under-specified
8 [A] No animation package: 24 fps sets, Bobbin layer on anchors, 8-way aim, boil, smears, per-phase boss atlases (V:487-499). Add in W1: sheet manifest + player with placeholders. P:122 "same keys, new files" is false: frame counts, anchors, hitboxes change.
9 [O] Art: 45 pack-cut frames vs ~4,500 drawings (V:511). Gate: one human-made Level 1 room, hero run cycle and one boss set; no human art, no nomination.
10 [A] "The world is the level" (V:83-101): parallax + macro blur, reacting background, foreground fade, carryables with act effects, surface verbs, footsteps/room tone, scale pull-back. This is the uniqueness pitch; no package.
11 [A] First minute: cold open, opening, chalk glyphs, safe first use per verb, controller intertitle (DS:210 "not covered"). Opening card is in 3.9; the rest unassigned. Accept: input <60 s, playtester clears first screens unaided.
12 [A] Take loop (V:350-357): death card is in 3.9, but progress/ghost marker, <1 s restart, Rehearsal, Bobbin hint, boss phase checkpoints are not specified.
13 [A] Resume after app kill (V:359) is nowhere in P. Snapshot is private, non-Codable (Core/Game.swift:105). Make Codable and log input in 1.1; the log also feeds the blooper reel/share card (V:357), also absent.
14 [A/O] Payoffs: ending, mother-cat cuts, living house map (deferred DS:104), gallery. P:115 5.3 covers only Shorts, rush, timer, epilogue.
15 [A/O] Audio for L4-15, guns, bosses and a mix/listening pass are unowned. Music licence (release.md:111) must block public preview/TestFlight, not just W7.
16 [A/O] Launch kit: pre-order, In-App Events, custom pages, promo art, press kit, requestReview (V:378), Game Center achievements/access point, games category + Game Mode keys, MetricKit crash/hang reports, Mac keyboard (V:21). Date the 3-month nomination backwards from release.
17 [A] Swap Hitch is in no package (P:98). Co-op (P:136) needs a dated yes/no.

## design-system.md
18 [A] Text size self-defeats: DS:78 allows accessibility3, caps (DS:64-73) stop rows at 28/17=165%, headline 145%, captions 161%, HUD 1.4x (DS:79). Larger Text needs 200% (featuring.md C). Raise caps or drop the claim.
19 [A] HUD: the real default (bells+cat face in world, DS:107) is never mocked; mocks show the accessibility-only pill. Mock it on the brightest level with enemy shots. DELTA from V, Herman decides: pill on by default under 430 pt.
20 [A] m-hud-se-de.png: "Kopfstoß" overflows its disc, Swap sits over the boss, discs vanish into the floor. Icon-only discs or larger labels box; keep boss clear of the right arc. DELTA (V says 40%): opacity 0.6, Herman decides.
21 [A/O] Menus read as a navy web app (segmented controls, capsule toggles, dashed boxes), not a 1930s programme (DS:19). Make drawn frames, curtains (now CSS stripes), lever toggles, cutaway map a named package; DS:214 art list has none.
22 [A] Title: no logo lettering; mascot floats without floor or shadow. Add both.
23 [A] Mock defects: credits text crosses the card border (m-credits-i844-en.png); results lacks the "what cost the next grade" line and Gold Reel/new-best seal (DS:124); assist list hides rows below the fold with no scroll cue.
24 [A] Not designed though most seen: level title, death, Freed!, gun pickup, cold open, boss intro (DS:205-210). Mock these before menu polish.
25 [A/O] DS:121 puts Difficulty under the tab saying assists never lock rewards; V:576 Story locks ribbons/Gold Reels. Move Difficulty out or settle O6.
26 [O] Icon: both candidates are generated art (DS:181); commission a redraw.

## Acceptance
27 [A/O] Screenshot-only QA (P:99) cannot catch feel, stutter, haptics, thumb reach: device pass per wave, 30-min soak, G1 playtest metrics (first boss clear rate, deaths per room, quit point).
28 [A] "Route clears with no assists" (P:113) proves solvable, not fun. Lint V pacing (V:563-564; mid-boss 34-52 s, V:557).
29 [O] W5 needs a cut line now: if Acts II-V slip, ship Act I free with no unlock UI or IAP (release.md s3) and rewrite the listing.
