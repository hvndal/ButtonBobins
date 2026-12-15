# Architecture: Button & Bobbin

Native iOS, Swift 6, SpriteKit for the game, SwiftUI for menus. iOS 17+, iPhone and iPad, landscape only. No third-party engine.

## Targets and layout
- `project.yml` (XcodeGen) generates `ButtonBobbin.xcodeproj`. The generated project is not committed.
- `ButtonBobbin/App/`: SwiftUI `App` shell, hosts `GameView` (a `SpriteView`), menu routing.
- `ButtonBobbin/Game/Scenes/`: `SKScene` subclasses: title, level, pause, results.
- `ButtonBobbin/Game/Entities/`: Button, Bobbin, enemies, props, the Hush. Each entity is a node plus small components (movement, input, hazard, collectible).
- `ButtonBobbin/Game/Physics/`: tuning constants from `docs/variable-audit.md`, one `enum` per section (movement, jump, camera, Hush, difficulty). No magic numbers in scenes.
- `ButtonBobbin/Game/Levels/`: level loader that reads JSON from the bundle (format decided in M7). One file per level.
- `ButtonBobbin/Input/`: one `InputSource` protocol. Touch (a floating stick plus three buttons: Jump, Special, Swap), GameController and keyboard implement it and emit the same intents: a move vector (the stick walks below 0.5 and runs from 0.5; keyboard and d-pad are digital and always run), jump (press and hold), special (Headbutt, Flutter or throw, chosen by the leader and by whether an object is held), swap (hold for the Purr Dash when the meter is full), purr dash and pause. A pounce is the move vector crossing into the down zone in the air. The game is manual, not an auto-runner; see `docs/BROWSER-TO-SWIFT.md` section 12. Game code never reads touches directly.
- `ButtonBobbin/Audio/`: `AudioManager` owning `AVAudioEngine` buses for music, sound and voice. Caption text comes from the String Catalog.
- `ButtonBobbin/Haptics/`: Core Haptics wrapper, no-op when unsupported.
- `ButtonBobbin/Save/`: `SaveStore` protocol. Local JSON file, mirrored to `NSUbiquitousKeyValueStore` (iCloud key-value). Last write wins.
- `ButtonBobbin/Store/`: StoreKit 2 wrapper. One non-consumable `com.hermanify.buttonbobbin.unlock`. Holds `Transaction.updates` in a stored `Task`.
- `ButtonBobbin/Localization/`: `localization/Localizable.xcstrings` (7 languages). All player-facing text by key, never literals.
- `ButtonBobbin/Resources/`: texture atlases per act, audio, level JSON.

## Concurrency
- Swift 6 strict concurrency. Scenes, the audio manager, the store and any UI state are `@MainActor`.
- Simulation runs in `update(_:)` on the main thread at a fixed 60 Hz step (accumulator). Rendering interpolates nothing; keep it simple.
- No `DispatchQueue` game loops. Async work (StoreKit, iCloud, asset loading) hops back to the main actor before touching nodes.

## Frame budget
- 60 fps on iPhone 12. No per-frame allocations in `update`. Pool particles and hazard sprites.
- One texture atlas per act, loaded when the act starts and released when it ends.
- Shaders only for the Hush (colour drain) and colour-return. Test each with the performance overlay (M6).

## Tests
- Pure logic (physics constants, level parsing, save merge, input mapping) gets XCTest unit tests in `ButtonBobbinTests`.
- CI runs the build; tests run on the same job once they exist.

## Shipping
- GitHub Actions on `macos-15` builds on every push (`.github/workflows/ios-build.yml`).
- Release builds and TestFlight upload come later (M16) and need Apple developer signing secrets from the owner.
- Expo Go does not apply: it runs only JavaScript bundles, not SpriteKit.
