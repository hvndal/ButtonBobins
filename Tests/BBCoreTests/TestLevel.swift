import Foundation
import XCTest
@testable import BBCore

/// Small greybox levels for tests: a schema 2 file as text, built with any kind families. Every package may use it.
enum TestLevel {
    static func json(_ text: String) -> JSONValue {
        do { return try JSONDecoder().decode(JSONValue.self, from: Data(text.utf8)) } catch { preconditionFailure("\(error)\n\(text)") }
    }

    /// `head`: header fields besides schema, lengthKL, pitY, bpm, start and exit, which have plain defaults. `entities`: a JSON list.
    static func file(_ head: String = "", length: Double = 40, moves: [String] = all, start: (Double, Double) = (2, 0), exit: String? = nil, _ entities: String) -> JSONValue {
        let way = exit ?? #"{"x0": \#(length - 2), "x1": \#(length), "y0": -1, "y1": 4, "gatedBy": ""}"#
        let names = moves.map { "\"\($0)\"" }.joined(separator: ", ")
        return json("""
        {"schema": 2, "type": "stage", "bpm": 120, "lengthKL": \(length), "pitY": -6, "moves": [\(names)],
         "start": {"x": \(start.0), "y": \(start.1), "facing": 1, "leader": "button"}, "exit": \(way), \(head.isEmpty ? "" : head + ",") "entities": [\(entities)]}
        """)
    }

    static let all = ["pounce", "mantle", "swap", "dash", "tailspin", "flutter", "rise", "kick", "sponge", "zip", "heavy", "scramble", "rope", "carrier", "toss", "wind", "breakaway"]
    static let floor = #"{"k": "floor", "id": "f", "x0": -5, "x1": 400, "y0": -20, "y1": 0}"#

    static func game(_ file: JSONValue, families: [[KindDef]] = [], start: RunStart = RunStart(), tune: (Tuning) -> Tuning = { $0 }) -> Game {
        let tuning = tune(Tuning(try! RouteTests.load("tuning/tuning.json")))
        return Game(level: LevelDef(id: 15, built: true, families: families), layout: file, tuning: tuning, start: start)
    }

    /// Holds one input for a number of steps (or until `stop`).
    @discardableResult
    static func run(_ g: Game, _ steps: Int, x: Double = 0, y: Double = 0, _ mask: Int = 0, until stop: (Game) -> Bool = { _ in false }) -> Int {
        var n = 0
        while n < steps && !stop(g) { g.tick { StepInput(mask: mask, axisX: x, axisY: y, throwDir: y < -0.5 ? 1 : 0) }; n += 1 }
        return n
    }
}
