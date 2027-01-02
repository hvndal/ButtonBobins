import SpriteKit

/// The dust bunny that keeps to its stretch of ground: drawn like Level 1's.
@MainActor
enum PathBunnyPainter {
    static let all: [Kind: KindPainter] = [.l2bun: DustBunnyPainter.all[.dbun]!]
}
