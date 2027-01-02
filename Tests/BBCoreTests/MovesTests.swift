import Foundation
import XCTest
@testable import BBCore

/// Measures the jump tables and flight paths of the real simulation, which the level checker slides through every layout
/// (tools/levels/check/moves.json). If this fails, movement has changed: BB_WRITE_MOVES=1 swift test --filter MovesTests
/// writes the new tables, then tools/levels/test_levels.py says whether the twelve levels still work with them.
final class MovesTests: XCTestCase {
    typealias Path = [(Double, Double)]                     // pt from the take-off point, one entry a step
    static let tuning = Tuning(try! RouteTests.load("tuning/tuning.json"))
    static let PT = tuning.pt

    struct Act { var stick = 1.0, jump = false, spec = false, up = false }
    static func input(_ a: Act) -> StepInput {
        StepInput(mask: (a.jump ? Buttons.jump : 0) | (a.spec ? Buttons.special : 0), axisX: a.stick, axisY: a.up ? -1 : 0, throwDir: a.up ? 1 : 0)
    }

    static func ent(_ kind: String, _ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double, _ more: String = "") -> String {
        #"{"k": "\#(kind)", "x0": \#(x0), "x1": \#(x1), "y0": \#(y0), "y1": \#(y1)\#(more.isEmpty ? "" : ", " + more)}"#
    }

    /// `own`: the moves of Levels 4 to 15; otherwise those of Levels 1 to 3.
    static func game(_ e: [String], own: Bool, gravity: Double = 1) -> Game {
        let g: Game
        if own {
            let sections = gravity == 1 ? "" : #""sections": [{"id": "g", "gravity": \#(gravity)}]"#
            g = TestLevel.game(TestLevel.file(sections, length: 1e6, moves: TestLevel.all.filter { $0 != "breakaway" }, e.joined(separator: ",")).lowPit)
        } else {
            g = Game(level: LevelDef(id: 1), layout: TestLevel.json(#"{"lengthKL": 1000000, "entities": [\#(e.joined(separator: ","))]}"#), tuning: tuning)
            g.options.pauseHush = true; g.hushX = -1e9
        }
        return g
    }

    struct Run { var leader = Leader.button, solo = false, heavy = false, vx: Double? = nil, launch: Double? = nil, stand = false, carrier = 0.0, gravity = 1.0 }

    static func fly(_ r: Run, own: Bool, ground: Int = 3, _ act: (Int) -> Act) -> Path {
        let edge = 60.0
        let g = game([ent("floor", -5, edge, -20, 0), ent("box", -500, -499, 0, 1, #""heavy": true"#)], own: own, gravity: r.gravity)
        g.p.leader = r.leader; g.solo = r.solo
        if r.heavy { g.ents[1].state = .carried; g.p.carry = 1 }
        g.p.x = edge - 12
        if !r.stand { while true { g.tick { input(Act()) }; if g.p.x + g.p.vx * g.k.dt > edge { break } } } else { g.p.x = edge }
        let x0 = g.p.x
        if let v = r.vx { g.p.vx = v * PT }
        if let h = r.launch { g.takeoff((2 * g.gRise * h * PT).squareRoot(), .bounce) }
        g.ents[0].dx = r.carrier * PT * g.k.dt
        var out: Path = [(0, 0)]
        var i = 0
        while i < 400 && g.p.y > -1040 * PT && (i < ground || !g.p.grounded) {
            g.tick { input(act(i)) }
            g.events.removeAll()
            out.append(((g.p.x - x0) / PT, g.p.y / PT))
            i += 1
            if g.restarts > 0 { break }
        }
        return out
    }

    static func travel(_ p: Path, _ dy: Double) -> Double? {
        for i in stride(from: p.count - 1, to: 0, by: -1) where p[i - 1].1 >= dy && p[i].1 < dy {
            let u = (p[i - 1].1 - dy) / max(1e-9, p[i - 1].1 - p[i].1)
            return p[i - 1].0 + (p[i].0 - p[i - 1].0) * u
        }
        return nil
    }

    static let hold: @Sendable (Int) -> Act = { _ in Act(jump: true) }
    static func timed(_ n: Int, up: Bool) -> (Int) -> Act { { i in Act(jump: true, spec: i == n, up: up && i == n) } }

    static func families(own: Bool) -> [(id: String, needs: [String], paths: [Path])] {
        let times = Array(stride(from: 1, to: 110, by: 3))
        func f(_ id: String, _ needs: [String] = [], _ r: Run = Run(), _ act: (Int) -> Act = { _ in Act() }) -> (String, [String], [Path]) { (id, needs, [fly(r, own: own, act)]) }
        func many(_ id: String, _ needs: [String], _ r: Run, up: Bool) -> (String, [String], [Path]) { (id, needs, times.map { fly(r, own: own, timed($0, up: up)) }) }
        var all = [
            f("jump", [], Run(), hold), f("jump.tap", [], Run()) { Act(jump: $0 < 1) }, f("jump.bobbin", ["swap"], Run(leader: .bobbin), hold),
            many("jump+dash", ["dash"], Run(), up: false), many("jump+flutter", ["swap", "flutter"], Run(leader: .bobbin), up: own),
            f("pounce.held", ["pounce"], Run(launch: own ? 380 : tuning.bounceHeld / PT)), f("pounce.free", ["pounce"], Run(launch: own ? 260 : tuning.bounce / PT)),
            f("exploit.dashjump", ["dash"], Run()) { Act(jump: $0 >= 2, spec: $0 == 0) },
            ("exploit.dashjumpdash", ["dash"], times.map { n in fly(Run(), own: own) { Act(jump: $0 >= 2, spec: $0 == 0 || $0 == 2 + n) } }),
        ]
        if own {
            all += [
                f("jump.heavy", ["heavy"], Run(heavy: true), hold), f("jump.solo", ["solo"], Run(solo: true), hold),
                many("jump+rise", ["rise"], Run(), up: true), many("jump.solo+rise", ["solo", "rise"], Run(solo: true), up: true),
                f("jump.sponge", ["sponge"], Run(launch: 476)), f("jump.carrier832", ["carrier"], Run(carrier: 312), hold),
                f("jump.g07", ["g0.7"], Run(gravity: 0.7), hold), f("jump.g13", ["g1.3"], Run(gravity: 1.3), hold), f("jump.lowceil", [], Run()) { Act(jump: $0 < 14) },
            ]
        }
        return all
    }

    /// Every second step of the paths the checker flies.
    static func arcs() -> [(id: String, needs: [String], p: [Int])] {
        var out: [(String, [String], [Int])] = []
        func add(_ id: String, _ needs: [String], _ p: Path) {
            out.append((id, needs, stride(from: 0, to: p.count, by: 2).flatMap { [Int(p[$0].0.rounded()), Int(p[$0].1.rounded())] }))
        }
        let sticks = [0, 12, 24, 36, 54, 75, 999]
        func variants(_ id: String, _ needs: [String], _ r: Run, specials: [(Int, Bool)?], holds: [Int]) {
            for s in specials { for h in holds { for st in sticks {
                let q = s.map { ".s\($0.0)" } ?? ""
                add("\(id)\(q).h\(h).x\(st)", needs, fly(r, own: true) { i in Act(stick: i < st ? 1 : 0, jump: i < h, spec: s != nil && i == s!.0, up: s != nil && s!.1 && i == s!.0) })
            } } }
        }
        let late: [(Int, Bool)?] = [(25, false), (50, false), (80, false)], lateUp: [(Int, Bool)?] = [(25, true), (48, true), (80, true)]
        variants("jump", [], Run(), specials: [nil], holds: [1, 14, 999])
        variants("jump.stand", [], Run(stand: true), specials: [nil], holds: [1, 999])
        add("jump.standLate", [], fly(Run(stand: true), own: true) { Act(stick: $0 > 40 ? 1 : 0, jump: true) })
        add("walkoff", [], fly(Run(vx: 520), own: true, ground: 60) { _ in Act() })
        add("walkoff.slow", [], fly(Run(vx: 520), own: true, ground: 60) { Act(stick: $0 < 22 ? 1 : 0) })
        variants("solo", ["solo"], Run(solo: true), specials: [nil], holds: [1, 999])
        variants("heavy", ["heavy"], Run(heavy: true), specials: [nil], holds: [1, 999])
        variants("dash", ["dash"], Run(), specials: late, holds: [999])
        variants("flutter", ["flutter"], Run(leader: .bobbin), specials: lateUp, holds: [999])
        variants("rise", ["rise"], Run(), specials: lateUp, holds: [999])
        for st in sticks {
            add("pounce.held.x\(st)", ["pounce"], fly(Run(launch: 380), own: true) { Act(stick: $0 < st ? 1 : 0) })
            add("sponge.x\(st)", ["sponge"], fly(Run(launch: 476), own: true) { Act(stick: $0 < st ? 1 : 0) })
        }
        for h in [250.0, 260, 300, 380, 476, 600, 800, 1080, 2160] { for st in sticks { add("launch\(Int(h)).x\(st)", ["launch"], fly(Run(launch: h), own: true) { Act(stick: $0 < st ? 1 : 0) }) } }
        for s in [-1.0, 0, 1] { for h in [1, 999] {
            let g = game([ent("floor", -5, 200, -20, 0), ent("wall", 40, 60, 0.3, 400, #""wall": true"#)], own: true)
            g.p.x = 60 + g.k.bodyW / 2
            for i in 0..<70 { g.tick { input(Act(stick: -1, jump: i > 2 && i < 50)) } }
            let x0 = g.p.x, y0 = g.p.y
            var p: Path = [(0, 0)]
            for i in 0..<330 {
                if i == 2 { g.ents[1].y1 = g.ents[1].y0 + 0.01 }
                g.tick { input(Act(stick: s, jump: i < h)) }
                p.append(((g.p.x - x0) / PT, (g.p.y - y0) / PT))
                if g.p.grounded { break }
            }
            while p.count < 200 { let a = p[p.count - 1]; p.append((a.0, a.1 - 15.8)) }
            add("kick.\(s < 0 ? "back" : s > 0 ? "on" : "off").h\(h)", ["kick"], p)
        } }
        for n in [-1, 20, 44, 70] { for st in [24, 54, 999] { add("skip.s\(n).x\(st)", ["dash"], fly(Run(), own: true) { Act(stick: $0 < st ? 1 : 0, jump: $0 >= 2, spec: $0 == 0 || (n > 0 && $0 == 2 + n)) }) } }
        variants("g0.7", ["g0.7"], Run(gravity: 0.7), specials: [nil], holds: [1, 999])
        variants("g1.3", ["g1.3"], Run(gravity: 1.3), specials: [nil], holds: [1, 999])
        return out
    }

    private static func r1(_ v: Double) -> Double { (v * 10).rounded() / 10 }
    private static let path = "tools/levels/check/moves.json"
    private static let dys = [-1000.0, -600, -400, -200, -100, 0, 50, 100, 150, 200, 250, 262, 300, 320, 330, 338, 360, 380, 400, 440, 455, 476, 500, 540, 555]

    func testTheCheckersTablesAreThoseOfTheGame() throws {
        let write = ProcessInfo.processInfo.environment["BB_WRITE_MOVES"] != nil
        var file = try JSONSerialization.jsonObject(with: Data(contentsOf: RouteTests.root.appendingPathComponent(Self.path))) as! [String: Any]
        for own in [false, true] {
            let key = own ? "v3" : "current", want = file[key] as? [String: [String: Any]] ?? [:]
            var got = want
            for f in Self.families(own: own) {
                let top = f.paths.map { p in p.map(\.1).max()! }.max()!
                var reach: [[Double]] = []
                for dy in Self.dys { if let m = f.paths.compactMap({ Self.travel($0, dy) }).max() { reach.append([dy, Self.r1(m)]) } }
                got[f.id, default: [:]]["apexPt"] = Self.r1(top); got[f.id]!["reach"] = reach; got[f.id]!["needs"] = f.needs
                if write { continue }
                XCTAssertEqual(want[f.id]?["apexPt"] as? Double ?? (want[f.id]?["apexPt"] as? Int).map(Double.init) ?? -1, Self.r1(top), accuracy: 0.11, "\(key) \(f.id) height")
                let old = (want[f.id]?["reach"] as? [[Any]] ?? []).map { $0.map { ($0 as? NSNumber)?.doubleValue ?? -1 } }
                XCTAssertEqual(old.count, reach.count, "\(key) \(f.id)")
                for (a, b) in zip(old, reach) { XCTAssertEqual(a[1], b[1], accuracy: 0.11, "\(key) \(f.id) at \(a[0])") }
            }
            file[key] = got
        }
        let arcs = Self.arcs()
        if write {
            file["arcs"] = arcs.map { ["id": $0.id, "needs": $0.needs, "p": $0.p] as [String: Any] }
            try JSONSerialization.data(withJSONObject: file, options: [.sortedKeys]).write(to: RouteTests.root.appendingPathComponent(Self.path))
            return
        }
        let old = file["arcs"] as! [[String: Any]]
        XCTAssertEqual(old.count, arcs.count)
        for (a, b) in zip(old, arcs) {
            XCTAssertEqual(a["id"] as? String, b.id)
            let p = (a["p"] as? [Any] ?? []).map { ($0 as? NSNumber)?.intValue ?? 0 }
            XCTAssertEqual(p.count, b.p.count, "\(b.id): another length")
            XCTAssertLessThanOrEqual(zip(p, b.p).map { abs($0 - $1) }.max() ?? 0, 1, "\(b.id): another path")
        }
    }
}

private extension JSONValue {
    /// The same file with no floor to the world.
    var lowPit: JSONValue { guard case .object(var o) = self else { return self }; o["pitY"] = .number(-1e9); return .object(o) }
}
