# ShaderPack: how to put it in

Target: `e3b9188` (`scratchpad/wt/integrate`). Files: `ShaderPack.swift`, `integrate.patch`, `tuning.shaders.json`, `sheet.jpg`, `preview.mp4`.

**Not proven.** The Swift has not been compiled against the iOS SDK. It was type-checked (Swift 6, complete concurrency) with the game's real `Core` and `Film.swift` over hand-written SpriteKit stand-ins. The patched app files were only parsed, and `git apply --check` passes. The GLSL was compiled and viewed in WebGL, not in SpriteKit's Metal translation. Frame cost on a phone has not been measured; read counts are not milliseconds.

## Steps

1. Copy `ShaderPack.swift` to `ButtonBobbin/Game/Scene/`, then `git apply integrate.patch`. If other work has moved the lines, place the calls by hand from the table.
2. The patch adds the `shaders` block to `tuning/tuning.json`. Run `web-playtest/tools/build_tuning.py` afterwards so `tuning.js` matches. Without the block the pack is off.
3. Build. Look at Level 1 with the Hush in frame, Level 2's glass, and Level 3's fight and its end, with Film soft and Film off.
4. Measure on an iPhone 12 before keeping everything (drop order below).

## What goes where

| Effect | Where | Node | Texture reads per pixel |
|---|---|---|---|
| Hush drain, colour flood, heat, water bend | `Film.shader()`: `ShaderPack.filmed(source)` + `roomUniforms()`; `GameScene.render()`: `stepRoom()` before `stepFilm()` | the scene's own pass | **0 more** in Film (it reads 10 already). Film off: 2, and only while one is showing |
| Hush smoke | `HushLayer.drawHush()`, replaces the `hushveil` gradient; the old veil stays as the fallback | `hushsmoke`, `front`, z 39, under the drawn curls | 3, as wide as the Hush |
| Hit ink and wobble | `inked(key, e)` after the sprite in DustBunny, Moth, SinkFoe, Ladle and OldSack painters; `stoveFlash()` for Crackle, tray, knots | the foe's own sprite | 1 (same as no shader); inside Lit 0 more |
| Glints | `SinkZonePainter` `.glass` | `{key}.light`, `world`, z -4.9, additive | 2 |
| Shaft sway | by hand, after the lighting job lands (below) | `shaft{i}`, `back`, z -26 | 1 (same as no shader) |
| Ink iris | `render()` after `drawCard()`: `drawIris(irisNow())` | `iris`, overlay `hud`, z 400 | 1, for 0.4 s |

`stepShaders()` goes first in `render()`. `layoutShaders()` is the first line of `layoutFilm()`. `drawFreed()` waits 0.92 s for the flood (1.3 s with Reduce flashing); the card still ends at `freedS` 2.4 s, so it is on screen about 1.5 s (1.1 s). Raise `combat.crackle.cards.freedS` if that is short, but that number is the simulation's, so ask first.

A sprite's shader cannot see what is behind it. That is why the effects that change the picture behind them are in the scene's one pass, and why there is no new effect node. `filmed()` finds two lines of `Film.source`. If someone changes them it returns nil, an assert fires in debug, and Film runs as before.

### When the lighting job lands

A node has room for one shader, so the hit goes inside `Lit`:

```swift
// Light.swift, Lit.shader
let plain = source
let s = SKShader(source: ShaderPack.lit(plain) ?? plain)
s.attributes = [ /* as now */ , SKAttribute(name: "a_hit", type: .vectorFloat3)]
// in lit(_:), only when it puts the shader on a node (an attribute starts unset):
if n.shader == nil { n.shader = Lit.shader; n.setValue(SKAttributeValue(vectorFloat3: vector_float3(0, 0, 0)), forAttribute: "a_hit") }
// drawRoomLight(), case "shaft", after n.colorBlendFactor = 1
swayShaft(n, seed: i)
```

Call `lit(...)` **before** `inked(...)` for the same sprite, and change `if n.shader == nil` if the sprite may be holding `fx.hit`. Then set `ShaderPack.litCarriesHit = true` (it is a constant in the pack). Until that is done a lit foe keeps today's mild fade. The splice reads `texture * v_color_mix` in place of `SKDefaultShading()`; check a tinted sprite on a device.

`Lit` reads the whole texture as 0 to 1. If sprites move to atlases, `Lit` needs a rect of its own; the pack's other sprite shaders take `a_rect` from `textureRect()`. SpriteKit's handling of `v_tex_coord` in an atlas should be checked on a device then. Today every texture stands alone.

## Check first on a device or simulator

- **Which way is up in the scene's pass.** Nothing in Film so far shows it. If the heat sits under Crackle and the flood starts at the wrong height, the pass has y down: in both `roomPush` and `roomDrain` use `vec2(pt.x, u_size.y - pt.y)` for `pt`, and turn the sign of `r_push.y`.
- Film with the room idle was compared with Film alone pixel by pixel in WebGL: two of three film frames were identical, the third differed by at most 7 of 255 in 0.4% of pixels (cause not found).

## What changes besides the look

- The whole room is grey for about 0.2 s when a boss falls, then colour runs out from the boss.
- The Freed! card shows for about 1.5 s, not 2.4 s.
- With Film off, the scene gets a pass while an effect shows; today it has none.

## Settings

| Setting | Effect |
|---|---|
| Reduce flashing | no ink flash (wobble stays); flood greys over 0.5 s and has no bright front; smoke, glints, shafts hold still |
| Reduce shake, or iOS Reduce Motion | no wobble, heat or water bend; smoke, glints, shafts hold still; the iris is a plain fade |
| Hazard Outlines | a cream and ink line at the Hush's true edge, over the curls (not in the preview) |
| `ShaderPack.enabled`, `shaders.off` | everything, or a named effect, off. Smoke falls back to the veil, hits to the old fade, the card to no wait |

Ink flashes share one clock: at most one every 0.4 s for all foes together. Hits between them show the old mild fade. Hit-stop holds the flash, because time is `game.frame`. All motion runs from `game.simT`, so pause and hit-stop hold it. No box, timer or route is read or written.

Grey: only the Hush, and the room for the moment the Hush leaves it. The drain keeps each pixel's light, so shapes stay readable. Anything inside the Hush goes grey, the pair included. Wisps stray 0.9 KL past the edge and are faint; the dense part keeps to `hushX`.

## Things to know

- The iris opens over the first 0.4 s of play and closes over the end of Level 1's sneeze. The player can already move. Level 2's exit and Level 3's cut have no closing iris: that needs a wait before `onClear`, which is a design choice. A CI shot of a level's first frame (`play-00001`) will be black; take it after frame 60.
- CI shots of Freed! taken in the card's first 0.92 s will show the flood, not the card.
- The flood starts on the Freed! card's clock for Old Sack and Crackle, and on `flags["bossDown"]` for the Ladle, where play goes on under it.
- `heat` takes two columns: Crackle, and all lit burners together. Act II water: give `stepRoom()` another `case` with its box, and call `drawGlints` from its painter.
- Glints were drawn over the pair in the preview because the backdrop is a flat screenshot. In the game they are behind everything that can be touched.

## If a phone is slow, drop in this order

`glints`, `smoke` (large area, 3 reads, under many curls), `heat` and `water`, `sway`. `drain`, `flood` and `hit` cost least for what they show.

## Left out

- **Line boil**: Film already boils every line at 12 drawings a second. A second one reads as noise and would take the sprite's only shader slot.
- **Dust in the moon shafts**: made and looked at; the noise tile is too coarse and gave square flakes.
- **Full negative on a hit**: replaced by ink on paper. In a true negative a light foe would turn dark on a dark wall.
- **Suds**: the grey suds are the Hush and a hazard, so nothing bends their edge.

## Redo the preview

`work/check.sh` (type check, then dumps the GLSL from the Swift), then `node work/preview.js sheet` or `video`.
