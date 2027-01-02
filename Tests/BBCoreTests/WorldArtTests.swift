import Foundation
import XCTest
@testable import BBCore

/// A missing picture stops a debug build of the app, and this is the only place that finds it without a Mac.
final class WorldArtTests: XCTestCase {

    /// The names a level can look up, as Assets.swift finds them: Shared, its packages, the level, its packages.
    static func art(level: Int) throws -> [String: JSONValue] {
        let files = FileManager.default, res = RouteTests.root.appendingPathComponent("ButtonBobbin/Resources")
        var found: [String: JSONValue] = [:]
        for name in ["Shared", "Level\(level)"] {
            let base = res.appendingPathComponent(name), packs = base.appendingPathComponent("packs")
            let inside = ((try? files.contentsOfDirectory(atPath: packs.path)) ?? []).sorted().map { packs.appendingPathComponent($0) }
            for folder in [base] + inside {
                let list = folder.appendingPathComponent("art.json")
                guard files.fileExists(atPath: list.path), case .object(let entries) = try JSONValue.load(list) else { continue }
                for (key, entry) in entries {
                    let file = folder.appendingPathComponent(entry["file"].str ?? "?")
                    XCTAssertTrue(files.fileExists(atPath: file.path), "\(key): no \(file.path)")
                    found[key] = entry
                }
            }
        }
        return found
    }

    func testLevelOneHasEveryPictureItsPaintersAskFor() throws {
        let art = try Self.art(level: 1)
        var wanted = ["wall_0", "counter_strip", "counter_under", "counter_cap_left", "counter_cap_right", "gate_door", "cube",
                      "shadow_contact", "shadow_contact_warm", "drawer_floor_strip", "tea_counter", "tea_counter_left", "tea_counter_right",
                      "tea_pot_far", "tea_back", "teabed", "tea_steam", "tea_rope", "tea_drop", "tea_splash_1", "tea_splash_2", "teacup", "hung_rig",
                      "pour_on", "pour_drip", "pour_off", "lid", "wall", "sack_far", "sleeper", "dune", "flour",
                      "set_bowl", "set_bowl_cracked", "set_tin", "set_tin_open", "set_shaker", "set_shaker_asleep",
                      "seesaw_flat", "seesaw_left", "seesaw_right"]
        wanted += (1...3).map { "tea_stream_\($0)" } + (0..<7).map { "drawer_\($0)" }
        wanted += ["slump", "idle_1", "idle_2", "windup", "slam", "hurt", "freed"].map { "sack_" + $0 }
        for e in try RouteTests.load("ButtonBobbin/Resources/Level1/level1.json")["entities"].list {
            let id = e["id"].str ?? "", kind = e["k"].str ?? ""
            if kind == "swingCup" { wanted.append("hung_" + id) }
            if kind == "ledge" && !["teapot", "spout2"].contains(id) { wanted.append((e["art"].str == nil ? "ledge_" : "pot_") + id) }
        }
        for name in wanted { XCTAssertNotNil(art[name], "no picture \(name)") }
        // Strips are measured in pixels, everything else has its box in KL.
        for name in ["counter_strip", "counter_under", "drawer_floor_strip", "tea_counter"] { XCTAssertGreaterThan(art[name]?["h"].num ?? 0, 0, name) }
        for name in ["pour_on", "teabed", "gate_door", "cube", "wall_0"] { XCTAssertGreaterThan((art[name]?["x1"].num ?? 0) - (art[name]?["x0"].num ?? 0), 0, name) }
    }
}
