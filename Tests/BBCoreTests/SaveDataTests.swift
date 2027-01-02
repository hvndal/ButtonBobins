import Foundation
import XCTest
@testable import BBCore

/// The save file: older files, newer files and broken files all load, and nothing is lost on the way.
final class SaveDataTests: XCTestCase {
    private func read(_ text: String) -> SaveData { SaveData.read(Data(text.utf8)) }

    /// What the app wrote before the file had a version (key "bb.save.v2").
    func testFileWithoutAVersion() {
        let s = read("""
        {"cleared":{"1":{"cogs":49,"ribbons":["r1","r2"],"time":274.5,"hits":1},"2":{"cogs":12,"ribbons":[],"time":300,"hits":4}},
         "settings":{"reduceShake":true,"reduceFlashing":false,"extraHit":true,"autoAim":false,"pauseHush":false,"outlines":true,"captions":true,
                     "touchPounce":false,"leftHanded":true,"haptics":false,"sfx":true,"music":false,"film":"full"},"seenOpening":true}
        """)
        XCTAssertEqual(s.was, 2); XCTAssertEqual(s.cleared[1]?.cogs, 49); XCTAssertEqual(s.cleared[1]?.ribbons, ["r1", "r2"]); XCTAssertEqual(s.cleared[2]?.hits, 4)
        XCTAssertTrue(s.settings.reduceShake && s.settings.extraHit && s.settings.outlines && s.settings.captions && s.settings.leftHanded && s.seenOpening)
        XCTAssertFalse(s.settings.touchPounce || s.settings.haptics || s.settings.music)
        XCTAssertEqual(s.settings.film, .full); XCTAssertEqual(s.settings.difficulty, .regular)
    }

    func testMissingPartsGetTheirDefaults() {
        let s = read(#"{"version":3,"cleared":{"1":{"cogs":5}},"settings":{"captions":true}}"#)
        XCTAssertEqual(s.cleared[1], SaveData.LevelResult(cogs: 5)); XCTAssertTrue(s.settings.captions && s.settings.sfx && s.settings.touchPounce)
        XCTAssertEqual(s.settings.film, .soft); XCTAssertFalse(s.seenOpening)
    }

    func testOneBadPartDoesNotTakeTheRest() {
        let s = read(#"{"version":3,"cleared":{"1":{"cogs":5},"2":7,"x":{"cogs":1}},"settings":{"film":"sepia","music":"loud","captions":true},"seenOpening":3}"#)
        XCTAssertEqual(Set(s.cleared.keys), [1]); XCTAssertEqual(s.settings.film, .soft); XCTAssertTrue(s.settings.music && s.settings.captions)
    }

    /// An older app opens a newer file, plays, and writes it back: levels 16 and up and parts it has never heard of are still there.
    func testFileFromTheFuture() throws {
        var s = read(#"{"version":9,"cleared":{"15":{"cogs":1},"21":{"cogs":3,"medal":"gold"}},"settings":{"captions":true},"upgrades":{"mill":2,"list":[1,true,null,"a"]}}"#)
        XCTAssertEqual(s.was, 9); XCTAssertEqual(s.cleared[21]?.cogs, 3)
        s.cleared[1] = SaveData.LevelResult(cogs: 8)
        let back = try JSONDecoder().decode(JSONValue.self, from: try XCTUnwrap(s.written()))
        XCTAssertEqual(back["version"].num, 9); XCTAssertEqual(back["upgrades.mill"].num, 2); XCTAssertEqual(back["upgrades.list"].list.count, 4)
        XCTAssertEqual(back["cleared.21.cogs"].num, 3); XCTAssertEqual(back["cleared.1.cogs"].num, 8)
    }

    func testBrokenFileIsANewGame() {
        XCTAssertEqual(SaveData.read(nil), SaveData()); XCTAssertEqual(read("not json"), SaveData()); XCTAssertEqual(read("[1,2]"), SaveData())
    }

    func testRoundTrip() throws {
        var s = SaveData()
        s.cleared = [3: SaveData.LevelResult(cogs: 2, ribbons: ["r3"], time: 61.25, hits: 0)]
        s.settings.difficulty = .story; s.settings.film = .off; s.seenOpening = true
        XCTAssertEqual(SaveData.read(try XCTUnwrap(s.written())), s)
        XCTAssertEqual(try JSONDecoder().decode(JSONValue.self, from: s.written()!)["version"].num, 3)
    }
}
