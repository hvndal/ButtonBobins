# Where the work stands and what to do next (2 Jan 2027)

This folder keeps the specs and prepared art that were only in a temporary workspace. File paths inside the notes that start with a temporary scratch folder now mean this folder (`docs/production/`). Large previews were left out.

Owner decisions: Swift only. Paid upfront (docs/pricing.md). All 15 levels in the first release, bundled in the app. Not a children's game: eerie 1930s midnight cartoon. Weapon levels approved (25 and 50 cogs). No new drawings until Grok is available again; never generate art. Owner approved the tone direction and the kitten motion direction on 2 Jan.

Built to grow (owner, 2 Jan): ship 15 levels first, then add levels, sprites and upgrades in updates. So: levels, enemies, guns and upgrade values stay data files; new art drops in by name without code changes; saves carry a version number and must survive new levels and upgrades. Permanent upgrades are a later update, not launch scope.

Done: Levels 1 to 3, new interface, film look and harmoniser merged on the working branch. Art from pull requests 9, 10 and 11 is copied file by file; those are not merged.

Priority (owner, 2 Jan): code and gameplay first; new sprites and design upgrades come later, as needed.

Shader pack (docs/production/shaders/, not in the app yet): apply after the `look` package of the Levels 4 to 15 job, following its INTEGRATE.md.
Before merging: cut the water glints to about a third (they read as a net over the room), compile on CI, compare before and after
screenshots, check the vertical direction, and measure frame time on a phone. Art from the Adobe/Figma pass (docs/production/art-pass/, read the
choice at the top of its INTEGRATE.md) goes in the same round, with the red Crackle clean-up and the moon repaint.

Next, in order:
1. Finish the running check of the merged build (simulator screenshots, review, fixes).
2. Wire in what is already prepared and needs no new art: kitten rig (`rig/INTEGRATE.md`), lighting, faces, title and words (`tone/INTEGRATE.md`). No further art polish rounds here.
3. Levels 4 to 15 in code with existing art: shared mechanics, then one package per level (`acts/`). In parallel: saves with a version number, controller, accessibility, performance, audio.
4. Full playthrough test, bug fixing, App Store material (`blueprint/PLAN.md`).
5. Later, as needed: new sprites (possibly hundreds), smoother animation, lasting upgrades.
6. Owner only: TestFlight signing, play on a real iPhone, price entry, native Japanese read.

Proof before claiming anything: `swift test`, green iOS CI, and simulator screenshots that were looked at.

Running jobs to resume if cut off: `wf_e9aa3fe9-7bb` (Levels 1 to 3 check and fixes) and `wf_c0ce5658-51b` (Levels 4 to 15, script `build-levels-4-15-wf_c0ce5658-51b.js`; it also covers steps 2 to 4 above). Resume each with its run id; do not start a second copy.

## Waiting to be merged (added Jan 2)
- `docs/production/moon/`: new moon and softer window beams, see its INTEGRATE.md. Same round as the shaders, art pass and red Crackle.
- Prop wobble (cups, bowls and lids react when stood on): being built as a patch, run wf ID in the session; the cup's `ratF` in Core is set but never drawn.
- `docs/production/crackle-red/`: the three red toaster pictures, copy over, no code.
- Prop wobble is run wf_aceda084-ed1, environment overhaul is run wf_96806dc7-ec7 (both staged as patches).
- `docs/production/textures/`: wall bays for Acts II to V (Stage and Boss levels), velvet menu panels and cards (these two cards replace the ones in `art-pass/`). Stock originals never go in the repo. Climb levels still need their own walls.

## PRIORITY (Herman, Jan 2): real gameplay trailer with the new art
1. Run wf_05145876-bc1 cuts a trailer from the gameplay recorded at 21f81e2. Send it when done.
2. The merge-ready-art run puts the staged art in the app. Surfaces and details (wf_09507252-347), environment (wf_96806dc7-ec7) and wobble (wf_aceda084-ed1) follow: their Act I parts go in first.
3. Then set the "new" commit in `.github/workflows/trailer.yml` to that build (refresh `capture/new.patch` if it no longer applies), record again, and re-run the editor's `build.py` with the new clips. The old build in the before-and-after stays 4b46ba4.
