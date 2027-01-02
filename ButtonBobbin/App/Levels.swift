/// The fifteen rooms, five acts of three (web-playtest/levels-meta.js). Titles are the catalog keys level.N.
enum Levels {
    static let acts = [1, 2, 3, 4, 5]
    static func ids(act: Int) -> [Int] { [1, 2, 3].map { (act - 1) * 3 + $0 } }
    /// Only Level 1 is in the Swift build so far.
    static func isBuilt(_ id: Int) -> Bool { id == 1 }
}
