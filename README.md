# Button & Bobbin: The Midnight House

Swift iOS game, with a browser playtest first to feel out the design (Android dropped for now). Open this folder in Claude Code and follow `PROMPTS.md`, one milestone per session.

The current design is `docs/design-v3.md` and `docs/studio-plan.md`. Those two win for gameplay, guns, layouts, camera, size and numbers. `docs/design.md`, `docs/design-v2.md` and `docs/variable-audit.md` still hold the story, characters, palette and sound.

Contents: `CLAUDE.md` (project rules), `docs/` (design, studio plan, art and audio), `research/`, `localization/` (7 languages), `appstore/` (one listing per language), `assets/MANIFEST.md`, `.claude/agents/` (advisor on Opus, builder on Sonnet, grunt on Haiku). Printed copies are in `docs/pdf/`.

## What's next

1. Prompt R is done: read `docs/CONVERSION.md` (what v3 changes in the current build).
2. Then rebuild the browser playtest to v3 (movement, 4 buttons, Level 1 "Shelf Life"), and port to Swift once Act I plays well.

Model setup, once: `/model opusplan` (Opus thinks in plan mode, Sonnet writes the code). The helpers are advisor on Opus, builder on Sonnet, and grunt on Haiku.

Prices: `docs/pdf/button-and-bobbin-prices-by-country.pdf` is newer than `research/prices-by-country.txt`. The PDF makes the unlock about 40% cheaper in Brazil, Mexico, India and similar stores (Brazil R$ 34,90). The text file still says 25 to 35%, with Brazil at R$ 14,90, so that file is stale.
