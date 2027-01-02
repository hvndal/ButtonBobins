# Architecture: Button & Bobbin

Native iOS, Swift 6, SpriteKit for the game, SwiftUI for menus. iOS 17+, iPhone and iPad, landscape only. No third-party engine. `project.yml` (XcodeGen) generates the project; it is not committed.

## Where things are
```
ButtonBobbin/
  Core/            the simulation, Foundation only, tested on Linux (`swift test`)
    Game.swift     one run of a level: state, step order, cards, camera, Hush, health, hit-stop
    LevelRun.swift conditions and gates, boss phases, falls, beat clock, story cards, awards, exit   LevelCamera.swift
    Moves.swift    the moves of Levels 4 to 15   Holds.swift ropes, zip lines, the hold hook   Brothers.swift Toss, Breakaway
    SaveData.swift the save file: version number, lenient reading
    Player.swift   movement      Combat.swift   carry, guns, damage      Entity.swift, Tuning.swift, Input.swift, Events.swift
    Kinds/         Kind.swift (names, KindDef hooks), KindEngine.swift (runs them, shared tools), CommonKinds.swift (every level),
                   then one file a family: DustBunny, MothUsher, CounterProps, TeaSet, Teapot, LockRoom, OldSack
    Levels/        LevelHeader.swift (what a level file says of the whole level), LevelDef.swift (LevelDef, Levels.all), Level01.swift to Level15.swift (one definition each)
  Game/
    Scene/         GameScene.swift (frame loop, touches, events, culling), NodePool (sprite, place, fill, baked, figure, label),
                   WorldSurfaces (wall, counter, repeated strips), ShadowLayer (contact shadows), HeroLayer (the pair, held gun), EffectsLayer (shots, puffs, rings, dust),
                   HushLayer (Hush, pickup flash), HudLayer, CardLayer, Lettering (words, nine-part frames, HudState), MovesLayer (the brothers in the moves of Levels 4 to 15), Film, OverlayScene
    Painters/      LevelPainter.swift (KindPainter, LevelPainter, the level list), CommonPainter, one file a kind family
    LevelPainters/ Level01Painter.swift to Level15Painter.swift (families and backdrop of each level)
    Assets.swift (art and sound lookup, Ink colours), Controls.swift (touch, controllers), Captions.swift, DebugLaunch.swift
  App/             ButtonBobbinApp, GameView (screen state machine), Strings.swift (L), BBFont.swift (typefaces), Screens/ (MenuKit, one file a screen)
  Audio/ Save/ Store/
  Resources/       Shared/fonts/ (built by tools/ui_art/fonts.py, with licences), Shared/ and Level1/ to Level15/, each: art.json, art/, baked/, audio/, packs/<name>/; LevelN/levelN.json
tools/export_swift_assets.js, tools/export/ (lib, page_kit, shared, level_NN plug-ins)
Tests/BBCoreTests/ RouteTests, GoldenTests, LevelTests, Fixtures/
```

## Levels 4 to 15: the engine
A level file with `"schema": 2` (docs/production/acts/SCHEMA.md) switches the newer engine on: `game.head.own`. Levels 1 to 3 have none and run exactly as before; never let new code touch them without that check. Kinds of the newer levels use:

| For | Call |
|---|---|
| Something has happened | `announce("room:roomA")`, `"switch:<id>"`, `"event:<name>"`; `forGood: true` survives a restart (a boss's `kill:` does by itself). `happened(_)` asks. `kill:<id>` and `pounce:<id>` are announced by the engine |
| A gate | nothing: `opensBy`, `appearsBy`, `inPhase` of the file work for every kind. Hooks: `onOpen` (left out: it vanishes), `onShow`, `onStrike` (a shot, dash, Rise, Toss or thrown thing hit it) |
| A deed of your own | `strike(e, by: "carry:cork")`: opens it if its `opensBy` says so, else asks `onStrike` |
| The boss | `setBossPhase(id)`, `checkpointHere(x:y:)` as the fight begins (Story: each phase), `warn(until: frame)` during a tell, `rule("bossHp")` and the other shared rules (tuning `difficulty`), `levelRule("wind")` for the file's own |
| Time | `beat` (in beats) and `clock` (seconds): both go back with a restart, so move by them and never by `frame`. `setTempo(_:over:)` |
| A landing arena | `holdView(floorY: e.y0)` while it runs, `nil` after. Check `happened("room:" + e.id)` first: with `keepCleared` it stays won if you announced it `forGood` |
| Carrying the pair | set `e.dx`, `e.dy` every step (also a belt that does not move itself), and `steady: false` in the KindDef. Jumping off keeps the speed |
| Wind, pull, lift, water | in `step`: `air.pushX += ...` (KL a second, capped at 210 pt), `air.lift`, `air.fallCap`, `air.throwMult` |
| Throwing it up | `launchPair(pt:)` |
| Holding it | `grab(e, move: "rope")` from `touch`; KindDef `hold` then sets `p.x`, `p.y` each step; `letGo(height:vx:)`. Rope and zip are ready: `ropeMake`, `ropeStep`, `ropeTouch`, `ropeHold`, `zipMake`, `zipTouch`, `zipHold` |
| Gravity | sections of the file, or `setGravity(1.3)`, `setGravity(nil)` |
| A picture that stops play | `openStory(id)` from the file's `cards`; the picture is `story_<level>_<id>` or `story_<id>` |
| Levels with two Pocket guns | `givesPocket: ["cork", "firefly"]`; a boss who is not freed: `noFreedCard: true` |

Moves: `can("rise")` asks what the level has taught. `solo` is Button alone until `reunite()`. Numbers: tuning `moves`. `MovesTests` holds the jump tables of the checker equal to the real simulation: if it fails, movement has changed, and all twelve layouts must be checked again.

Trying things: `-bbLight n`, `-bbAt x,y`, `-bbPhase id`, `-bbStory id`, `-bbHold mask,x,y[,after[,stop]]` with `-bbLevel`; the greybox level `-bbGym stage|climb|boss` (tools/levels/gym, pictures in tools/shots/gym.txt). Tests build small rooms with `TestLevel`.

## The pair and the gun
`pose()` picks the frame for the legs; `aimed()` swaps it for `aim_<pose>_<aim>`, the same legs with Bobbin's paws out, while he holds a gun or has just shot. The gun is its own sprite between that frame and `aim_paws_<aim>`, on the frame's `gx`, `gy`. Shots are drawn from the drawn muzzle and slide onto their real path; the simulation does not know. A new gun needs pictures `<gun>_lvN_a`, `_b` with the grip at their origin and the muzzle at `gx`. The pictures are made by `tools/art/build_hero_pack.py`. Gun levels come from `cogs` (`Game.gunLevel`, `combat.pepper.levels`); mark every boss kind `boss: true` or it takes the full bonus.

## Two scenes
The film look, and the step that harmonises sprites at export (run `node tools/export_swift_assets.js harmonise` after adding art): docs/film-look.md.

`GameScene` holds what is filmed: the world, the Hush, the pickup flash, the painted opening. The film filter is its shader. `GameScene.overlay` is a clear scene laid on top by `GameView`: HUD, captions, hints, cards, touch controls. It is never filtered and takes no touches (they go to `GameScene`). Draw HUD things into `hud`, world things into `world` (KL, y up), full-screen filmed things into `front` (points). The filter is not an `SKEffectNode`: that renders the bounds of its children, which overhang the screen, and the shader needs a screen-sized picture.

## Interface
- Words in the HUD and cards: `lettering(key, text, ...)` in the scene, `BBFont.font(...)` in SwiftUI. Never name a system font.
- Plates and buttons: `strip`, `starburst`, `ninePatch`, `icon` in the scene; `Plate`, `Brass`, `MenuScreen`, `ArtIcon` in SwiftUI. Pictures are in `Shared/packs/ui`, names start with `ui_`.
- A gun offered on the title card shows `ui_pocket_<gun>` if there is such a picture. A boss's name pops up when his level sets the flag `bossOn`.
- After changing strings: `python3 tools/ui_art/fonts.py check` (needs fontTools). `tools/ui_art/` also has the scripts of the title, the opening stills and the package.

## Rules for working side by side
1. File names are unique in the whole app target. Put `ButtonBobbin/**` code only where the map above says; no list needs editing to add a file.
2. **Art.** Finished art comes as a package: a folder with `art.json` and the pictures it names.
   - Entry: `"name": {"file": "art/x.png", "w": px, "h": px, "ref": 0, "ax": 0, "ay": 0, "box": 0}` for a sprite (`ref` is the kitten's body height in pixels, `ax`, `ay` its anchor; `gx`, `gy` a point on it in KL from the anchor, such as a grip), or `{"file", "x0", "x1", "y0", "y1"}` in KL for a picture that covers a world box.
   - Add it with `node tools/export_swift_assets.js pack <level|shared> <name> <folder>`. It lands in `packs/<name>/`; re-running the plain export never touches it.
   - A package replaces a picture by using the same name. Order: Shared, its packages, the level, its packages; the last one wins, packages in name order.
   - Used by more than one level or a menu: `shared`. Otherwise the level. Draw it with `assets.art("name")`, `baked`, `figure` or `place`. Never edit `art.json` of Shared or LevelN by hand: the export rewrites it.
   - A level's own sounds need names no other level uses.
   - Level 1's world art (wall, drawer, counter, set pieces) is the package `world`, its shared part (counter, gate, shadows, sugar cube) the shared package `world`. `tools/art/world_pack.py` built both from the accepted drawings; the sources are not in this branch.
   - Floors: `drawFloor` repeats `counter_strip`, `counter_under` and the two caps; a level with another floor puts its own pictures under those names, or calls `tiled`. Things that stand get a soft shadow with `KindPainter(shadow: ContactShadow(width: ...))`.
3. **Kinds.** A new family is two new files: `Core/Kinds/<Family>.swift` (its `Kind` and `Phase` names in extensions, `enum <Family>Kinds { static let all: [KindDef] }`, its methods in `extension Game`) and `Game/Painters/<Family>Painter.swift` (`static let all: [Kind: KindPainter]`).
   - A level lists the families it uses in `LevelNN.swift` and `LevelNNPainter.swift`. A kind missing from the first traps when the level loads; one missing from the second is not drawn.
   - State only one kind needs goes in `e.num["name"]`; settings from the level JSON are in `e.spec["name"]`. Do not add fields to `Entity`, `Game` or `Player`: ask the engine owner.
   - Methods of `extension Game` and `extension GameScene` share one namespace, so start their names with the family.
   - Numbers go in `tuning/tuning.json`. No randomness and no clock in Core: use `frame` and `simT`.
4. **Levels.** Level N owns: `Core/Levels/LevelNN.swift`, `Game/LevelPainters/LevelNNPainter.swift`, `Resources/LevelN/`, `tools/export/level_NN.js`, its own tests and `tools/shots/levelN.txt`. All are in place as stubs; `project.yml` already lists the folders.
   - The layouts of Levels 4 to 15 are in `Resources/LevelN/levelN.json`. Edit them there, then `python3 tools/levels/test_levels.py`. Fill in the definition and set `built: true`. An empty `titleCardKey` shows the level's own title.
   - New words: your own `localization/fragments/<name>.json`, never the strings files (tools/levels/strings.py).
   - Wall pictures are `wall_0`, `wall_1`, ... and scroll at half speed; anything else goes in the level's `backdrop`.
   - Level numbers, card titles, boss names and music come from `LevelDef`. Nothing outside a level's files may name a level.
   - Screenshots: lines of `name seconds arguments` in `tools/shots/levelN.txt`, for example `l02-start 2 -bbLevel 2`. Add a new list to the `part` matrix in `.github/workflows/ios-build.yml`. Replays use `web-playtest/tests/routeN.json`.
5. **Owned by one integrator at a time:** `Core/Game.swift`, `LevelRun.swift`, `LevelCamera.swift`, `Moves.swift`, `Holds.swift`, `Brothers.swift`, `LevelHeader.swift`, `SaveData.swift`, `Player.swift`, `Combat.swift`, `Entity.swift`, `Kinds/Kind.swift`, `KindEngine.swift`, `GameScene.swift`, `NodePool.swift`, `project.yml`, `tuning.json`, the string files.
6. **Goldens.** `GoldenTests` hashes the whole state along the Level 1 route. If it fails after a change that should not alter behaviour, the change is wrong. After an intended change: `BB_WRITE_GOLDENS=1 swift test --filter GoldenTests`, and say why in the commit.

## Concurrency and the step
- Swift 6 strict concurrency. Scenes, painters, audio, save and the store are `@MainActor`; kind hooks are `@Sendable` and hold no state.
- The simulation runs at a fixed 120 Hz from `update(_:)`; the picture reads it and never writes to it (except `viewW`).

## CI
GitHub Actions (`.github/workflows/ios-build.yml`, macOS) builds, runs `swift test` and photographs the app in the simulator, one parallel job for each list in `tools/shots/` (artifacts `screenshots-<part>`). Look at the pictures: a green run does not prove the screen is right. A push cancels the run before it on the same branch.
