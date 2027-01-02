import Foundation

/// What the simulation tells the picture and the speakers. Drained once a frame.
enum GameEvent: Equatable, Sendable {
    case sfx(String)
    case music(String, loop: Bool)
    case burst(x: Double, y: Double, h: Double, pepper: Bool, big: Bool)
    case cog(x: Double, y: Double)
    case hit(bells: Int)
    case hint(id: String, key: String)
    case checkpoint
    case cleared
}
