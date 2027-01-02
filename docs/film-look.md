# The film look

Two steps make pictures from many hands sit together. Neither touches the HUD, captions, cards or touch controls.

## 1. Before the app: one hand (`tools/harmonise/`)
`node tools/export_swift_assets.js harmonise` treats every sprite in `ButtonBobbin/Resources` that is not done yet; an export and `pack` end with it by themselves. It aims for the kittens' values in `recipe.json`: warm ink, black point, cream lights, saturation, paper grain, edge softness, and takes off the pale fringe of a cut-out. The silhouette (alpha at half) does not move. Walls and other pictures without transparency, HUD and menu art are left alone; the kittens only lose their fringe.
- Originals go to `Art/Originals` (commit them), known by hash: a second run does nothing, a new picture under an old name becomes the new original, a changed recipe starts again from the originals. `--check`, `--restore`, `--sheet before-after.png`.
- Needs python3 with numpy, scipy, Pillow. Same versions, same bytes; another Pillow may pack the same pixels differently.
- It cannot repair a cut-out: old paper left inside a handle (teapot, cream jug) or a crescent (night-light) turns cream and stays. Grain makes flat code-drawn pictures pack worse: Level 1 `baked/` grows from 7.8 to 12 MB.

## 2. In the app: one film (`Game/Scene/Film.swift`, `Core/FilmLook.swift`)
One SKShader on `GameScene`. Options: Off, Soft (default), Full. Numbers: tuning.json `film` and `film.native`.

| Part | What | Reduce flashing | Reduce shake or Reduce Motion |
|---|---|---|---|
| Line boil | three drawings in turn, 12 a second, lines stray up to 0.45 pt (Soft) or 0.8 pt (Full); fixed to the world | holds one drawing | off |
| Paint | light varies by 5 or 9 percent either way, fixed to the world | same | same |
| Print | lifted blacks, warm lights, cool shadows; grey and pale aqua stay neutral; cream instead of white | same | same |
| Glow | warm, within 13 pt of bright things | same | same |
| Grain | 12 a second | still | same |
| Weave | under 1 pt | off | off |
| Dust, scratches | Soft about one in 20 film frames, Full about one in 5 | none | same |
| Vignette | corners | same | same |

There is no colour fringe. `film.soft.chroma` is for the browser only.

### Cost: an ESTIMATE, not measured on any device
iPhone 12: 2532 x 1170 = 2.96 million pixels. Each reads 10 texels (picture 1, glow 6, noise tiles 3; the old shader read 15, with a `pow` at each of 12) and does roughly 150 float operations. At 60 fps: 1.8 billion texel reads, 27 billion operations and about 1.4 GB/s for the off-screen picture. Against published ballpark figures for that GPU that is a few percent of its peak; allowing for real-world losses I expect 1.5 to 3 ms of the 16.7 ms frame. A 120 Hz iPad Pro (5.6 million pixels, 8.3 ms) is the tighter case. The tiles take 0.33 MB.
- To measure: Xcode, Metal frame capture, Level 1, `-bbFilm off` against `soft`.
- If it is too dear: `film.native.haloTaps` 6 to 4, then `halo` 0 (that skips the loop). The app does the second by itself for the rest of a level when more than half of `slowWindow` frames take over `slowFrameMs` (not in the simulator).

### Seeing it without a Mac
`BB_FILM_DUMP=/tmp/film swift test --filter FilmTests/testDump`, then `node tools/film/preview.js /tmp/film out picture.png`. That compiles the real shader text in WebGL. SpriteKit turns it into Metal by itself, so CI and a phone have the last word.
