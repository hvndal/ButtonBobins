# Lighting recipe for SpriteKit

Goal: the look of `../before_after.png` and `../build_up.png` with no SKLightNode, no normal maps, no per-frame blur and no second full-screen effect. Most of the light is painted into the wall files before they ship. What has to move or change is a few additive and multiply sprites. One small sprite shader does the rim and the shade.

Status: the pictures are real composites of the staged art, made only with operations SpriteKit has. The Swift in `Light.swift` has not been compiled and no frame time has been measured on a phone.

## 1. What is baked and what runs

| Effect | How | Run-time cost |
| --- | --- | --- |
| Act grade (tint toward indigo, plum, teal) | Baked into wall tiles | 0 |
| Lamp and moon light on the wall | Baked: painting times light, so the wood and jars show in the pool instead of a flat orange haze | 0 |
| Depth fog at the foot of the wall | Baked. Indigo `#1d2358`, 0 to 0.30, never neutral, never moves, so it cannot be taken for the Hush. Possible because the wall does not scroll vertically | 0 |
| Dark counter and drawer fronts | Baked into `counter_strip` (top times `#a9a9b0`, front times `#8a98b0`, then all times 0.72; drawer floor 0.85) | 0 |
| Bright standing edge | The `floorI` node that exists today, recoloured from ink to key colour and kept above the floor light | 0 new nodes |
| Coloured corners | 1 opaque `.multiply` quad, 256 x 118, above the wall and below the actors | 1 screen of fill |
| Moon shafts | 1 `.add` quad per window on screen | about 0.8 screen |
| Lamp halo, shot glow, muzzle light, torch core | `.add`, one shared 256 px disc, tinted | 0.02 to 0.15 screen each |
| Night-light on the wall behind it (it can be off) | 1 opaque `.multiplyX2` quad, `wallLamp`, plus the halo. Drawn only while lit | about 1 screen while on screen |
| Torch cone | 1 `.add` quad, parented to the moth's torch | 0.17 screen |
| Moon panes and lamp pools on the floor | 1 opaque `.multiplyX2` quad each | under 0.05 screen each |
| Cast shadow | The sprite's own texture again, `color #050716`, `colorBlendFactor 1`, scaled, on the wall | 1 node per actor, no texture memory |
| Contact shadow | Existing `shadow_contact.png` | 1 node per actor |
| Rim and side shade | `Lit.shader` on the actor's own node | 0 new nodes, 2 extra texture reads on actor pixels |

Why the rim is a shader: a node tint multiplies, and ink times any colour stays black, so a tinted copy cannot make a light silhouette. The choices were a white mask texture per frame (doubles kitten and boss memory, one more node each) or this shader. The rim recolours the outer third of the ink on the lit side only. The silhouette does not grow and most of the ink line stays.

Three traps:
- `.multiplyX2` and `.multiply` quads must be opaque and must never be faded with `alpha`; Apple documents only "source times destination (then doubled)", so assume a faded quad goes dark. Flicker and fades go on the additive sprites, or change the quad's colour.
- `back` draws over the drawer tiles, so room shafts and lamps wait until the drawer is out of view (done in `drawRoomLight`).
- `v_tex_coord` is for a texture that stands alone, as `Assets` loads them today. If the actors move into an atlas, the shader needs the frame's rect as a fifth attribute, or the rim will read the neighbour frame. Leave 2 px of clear padding around frames.

## 2. Draw order

`ignoresSiblingOrder` is on, so every node needs its own z. `back` sits at -1, so its children's numbers below are local.

| z | Node | Parent |
| --- | --- | --- |
| -30 | wall tiles (baked) | back |
| -28 | drawer tiles (baked) | world |
| -26 | moon shafts, add | back |
| -25 | lamp halos, add | back |
| -24 | corner vignette, multiply | back |
| -23.5 | `roomDark`, multiply, hidden when lit | back |
| -27 | night-light wall quad, X2 | world |
| -24 | cast shadows | world |
| -22 | torch cone, night-light halo, add | world |
| 2.2 / 2.25 / 2.3 | floor strip / floor light X2 / bright edge | world |
| 5.6 | contact shadows | world |
| 6 to 22 | actors, with `Lit.shader` | world |
| 19.9 | muzzle light behind the pair, add | world |
| 23.9 | shot glow, add, under the shot at 24 | world |

World -24 is above back -23.5 (which is -24.5 in the scene), so the order holds. The film shader stays the scene shader and runs on top of all of it. Nothing here depends on it: Film Off is the version in the proofs. `../film_on_top.png` shows both the present film numbers and the ones proposed in `tone.md`; both work over the lit frames.

## 3. Steps

1. **Walls.** `../scripts/bake_walls.py` has already made the 16 lit Level 1 tiles and three boss-arena tiles in `../walls_act1/`. Same size and order as `artfix/staging/group0/wall`, so they swap in by name. Move the two functions `grade` and `relight` into the export step so nobody edits lit files by hand. Windows keep their own colour (tint 0.12, the rest of the wall 0.50).
2. **Drawer tiles and floor strip.** Same bake, settings in `../scripts/s1_drawer.py` and `floorbake` in `../scripts/lit.py`.
3. **Textures.** Put the files of `../textures/` in `Shared/art` and list them in `art.json`. The soft ones are small on purpose; they are blurs.
4. **Swift.** Add `Light.swift`. Add `var roomDark: CGFloat = 1` to `GameScene`. Then these call sites:
   - `render()`, after `painter.backdrop(...)`: `drawRoomLight()`.
   - `drawFloor`: recolour `floorI`, then `floorLight(...)` for each pane or pool that overlaps this floor. Clip its x-range to the floor so light never hangs over a pit.
   - `drawPlayer`, after the last `figure("pair", ...)` and the squash: `contact`, `cast("pair", ...)`, `lit("pair", key)`. Also `lit` for `partner` and `gun`.
   - Night-light painter: `wallLamp` and `glow` while lit.
   - Enemy and boss painters, after `baked(...)`: `contact`, `cast`, `lit`.
5. **Key light per actor.** Use the nearest lamp within 5 KL, else the room's moon direction. Ease the vector over 0.25 s so the rim slides round and does not jump. Bobbin: always the cool colour unless a lamp is within 2.5 KL.
6. **Numbers.** `tone_light.json` holds every value used in the proofs; it belongs in the `tone` block of `tuning.json`.

Boss entrance (tone.md 4b): animate `roomDark` 1 to 0.30, set `darkA` 0.85 on Old Sack, show his eyes as their own sprite, then release both and jump the cast shadow up. No extra art.

## 4. Cost

Added up by `../scripts/cost.py` from the sprite and quad sizes in the proof scenes. These are estimates of work, not timings.

| | Drawer | Window room | Bunny fight | Old Sack |
| --- | --- | --- | --- | --- |
| New nodes | 12 | 10 | 16 | 12 |
| Extra fill, screens (upper bound, off-screen parts counted) | 3.4 | 2.4 | 2.0 | 2.6 |

- On an iPhone 12 (2532 x 1170) the worst case, 3.4 screens, is about 10 million blended pixels a frame, nearly all with one texture read. The Film filter that already runs does 15 reads on every pixel. By read count the lighting adds roughly 13 to 23 percent to the Film pass. Blending has its own cost, so check this estimate first.
- Each change of blend mode breaks a batch. Expect roughly 8 to 12 more draw calls; read the real number from `showsDrawCount`.
- New textures: 1.6 MB for all nine. The staged set is 19 wall tiles at 660 x 718, 36 MB if all are resident; today's Level 1 has 55 wall files at 590 x 642, 83 MB if all are resident, and `Assets` keeps what it has loaded until the level changes.
- The shader compiles once. Touch `Lit.shader` at level load, or the first actor hitches.
- SKLightNode was left out because it lights every masked sprite per pixel for each light, breaks batching, and cannot keep the ink flat.

If a phone misses 60 fps, drop in this order: shaft quads to one per screen; lamp halos (the light is already in the wall); enemy cast shadows beyond the nearest three. Keep the edge line, contact shadows, rim and boss shadow: those carry readability and mood.

Measure on an iPhone 12 and one 120 Hz phone with `showsFPS`, `showsDrawCount`, `showsNodeCount` and a Metal System Trace, in the Old Sack arena, Film Off and Full, for 60 s.

## 5. Checks made on the proofs (Film Off)

| | Target | Drawer | Window | Bunnies | Sack |
| --- | --- | --- | --- | --- | --- |
| Frame mean | 0.18 to 0.24 | **0.15** | 0.18 | **0.16** | 0.19 |
| Wall mean | at most 0.16 | 0.14 | 0.15 | 0.12 | 0.11 |
| Near-neutral wall pixels | at most 10% | 0% | 3% | 0% | 0% |
| Pair against a ring round it | at least 2x | 3.6x | 3.5x | 5.7x | 3.8x |
| Weakest threat contrast | at least 0.30 | 0.34 | 0.31 | **0.21** | 0.32 |
| Weakest shot (bright trail) | at least 0.30 | none | none | 0.49 | 0.59 |
| Standing edge contrast | at least 0.35 | 0.36 | 0.59 | 0.53 | 0.61 |

Bold misses the target.
- Two frames are a little darker than the range. That follows from darkening the counter as well as the wall. It is a taste call: raise the floor bake from 0.72 to about 0.85 to get there.
- The 0.21 is a bunny standing directly in front of the lantern (another in the same frame is 0.28). The bake already cuts lamps by 42 percent in the lowest 1.1 KL of wall. His rim and ink still separate him, but do not place spawns on a lamp.
- Shots: the pepper body itself is dark (whole-sprite mean 0.47). The trail and the glow make it readable, so the glow is not optional. The hit burst reads +0.04 against its own glow; it is an effect and not a threat, so it is not scored.
- Edge contrast is the 10th percentile along the bright line, against the wall just above it.
- Wall means for the window and sack frames leave the glass out.

## 6. Where this differs from tone.md

| tone.md | Here | Why |
| --- | --- | --- |
| Lamp pools as additive sprites, alpha 0.32 | Baked relight plus a small halo at 0.15 to 0.22 | Additive alone fogs the dark wall and hides the painting |
| Flat ambient multiply at 0.28 | In the bake | Saves a screen of fill |
| Rim as a copy behind, outside the ink, 0.035 KL | In the shader, 0.022 KL (boss 0.030), alpha 0.95 | A tinted copy cannot be light; no extra nodes |
| Shadow `#0a0f28`, pair 0.30, boss 0.40 | `#050716`, 0.55 and 0.80 | At 0.30 the shadow is invisible on a wall this dark |
| Shadow on the wall everywhere | Fades out over window glass | A shadow on the sky looks wrong |
| Torch cone 3 KL, alpha 0.25 | `#ffc266`, 4.1 KL, 0.42 | Pale yellow over blue moonlight goes grey, and grey is the Hush |
| Bobbin takes the cool rim only | Cool, except within 2.5 KL of a lamp (not used in the proofs) | Optional; drop the exception if he goes yellow |
| Fur wash as today | Extra tint `#ffd6a8` on bunnies | The staged bunny still reads as grey lint |

## 7. Open points

- The drawer has no light in tone.md. The moon slot over its front edge and the night-light as its lamp are my choice.
- Scene layouts are mine, built from staged pieces; they are not screenshots of level positions. The boss arena uses wall tiles 9, 15, 8. Check which tiles really sit there.
- Acts II to V in `../acts_2_to_5.png` prove the grade and the light. The wooden floor there is a stand-in.
- The flour clouds still look like biscuits. tone.md 4c covers the recolour; I left the drawing alone.
- Reduce Flashing: no flicker, no moving rim ease on muzzle flashes, `roomDark` eases over 0.5 s.
