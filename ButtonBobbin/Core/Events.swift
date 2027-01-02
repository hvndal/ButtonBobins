import Foundation

/// What the simulation tells the picture and the speakers. Drained once a frame.
enum GameEvent: Equatable, Sendable {
    case sfx(String)
    case music(String, loop: Bool)
    case burst(x: Double, y: Double, h: Double, pepper: Bool, big: Bool)
    case cog(x: Double, y: Double)
    case hit(bells: Int)
    /// A shot ended on something: an enemy (`on`), popped by it (`kill`), or a wall.
    case impact(Shot.Kind, x: Double, y: Double, on: Bool, kill: Bool)
    /// The held gun rose to this level.
    case gunLevel(Int)
    case hint(id: String, key: String)
    /// Bobbin leaps off the scarf to fight alone.
    case breakaway(x: Double, y: Double)
    case checkpoint
    case cleared
}
