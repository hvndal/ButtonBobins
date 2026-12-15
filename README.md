# Button & Bobbin: The Midnight House

Browser game first, then Android and iOS. Open this folder in Claude Code and follow `PROMPTS.md`, one milestone per session.

The current design is `docs/design-v3.md` and `docs/studio-plan.md`. Those two win for gameplay, guns, layouts, camera, size and numbers. `docs/design.md`, `docs/design-v2.md` and `docs/variable-audit.md` still hold the story, characters, palette and sound.

Contents: `CLAUDE.md` (project rules), `docs/` (design, studio plan, art and audio), `research/`, `localization/` (7 languages), `appstore/` (one listing per language), `assets/MANIFEST.md`, `.claude/agents/` (advisor on Opus, builder on Sonnet, grunt on Haiku). Printed copies are in `docs/pdf/`.

## What's next

1. Run prompt R in `PROMPTS.md`, "Convert your current build to design v3". It writes `docs/CONVERSION.md` and stops so you can read the plan before any code changes.
2. Then M0 onward. After R, run M4 to M7 again: they replace movement, the brothers, the camera and Level 1.

Model setup, once: `/model opusplan` (Opus thinks in plan mode, Sonnet writes the code). The helpers are advisor on Opus, builder on Sonnet, and grunt on Haiku.

Prices: `docs/pdf/button-and-bobbin-prices-by-country.pdf` is newer than `research/prices-by-country.txt`. The PDF makes the unlock about 40% cheaper in Brazil, Mexico, India and similar stores (Brazil R$ 34,90). The text file still says 25 to 35%, with Brazil at R$ 14,90, so that file is stale.
