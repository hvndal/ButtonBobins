import Foundation
import XCTest
@testable import BBCore

/// The film look's clock and tiles. BB_FILM_DUMP=<dir> also writes what the shader needs for tools/film/preview.js.
final class FilmTests: XCTestCase {
    private func look(_ level: String = "soft", calm: Bool = false, still: Bool = false) throws -> FilmLook {
        let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../tuning/tuning.json").standardized
        return FilmLook(tuning: try JSONValue.load(url), level: level, height: 390, calm: calm, still: still)
    }
    private func at(_ look: FilmLook, _ time: Double) -> FilmLook.Frame { look.frame(at: time, width: 844, height: 390) }

    func testTheLineChangesOnTwosAndLoops() throws {
        let soft = try look()
        func drawing(_ i: Int) -> [Double] { let f = at(soft, (Double(i) + 0.5) / 12); return [f.boilX, f.boilY] }
        XCTAssertEqual(at(soft, 0.01).boilX, at(soft, 0.08).boilX)
        XCTAssertEqual(Set((0..<12).map(drawing)).count, 3)
        XCTAssertEqual(drawing(1), drawing(4))
        XCTAssertNotEqual(at(soft, 0.01).grainX, at(soft, 0.09).grainX)
    }

    func testReduceFlashingHoldsEverything() throws {
        let calm = try look("full", calm: true), first = at(calm, 0)
        for i in 0..<600 { XCTAssertEqual(at(calm, Double(i) / 30), first) }
        XCTAssertEqual(first.specks[0][0], FilmLook.Frame.away)
        XCTAssertEqual(first.scratch, FilmLook.Frame.away)
    }

    func testReduceShakeKeepsThePictureStill() throws {
        let still = try look("full", still: true)
        XCTAssertEqual(still.boil, 0)
        for i in 0..<600 { XCTAssertEqual([at(still, Double(i) / 30).weaveX, at(still, Double(i) / 30).weaveY], [0, 0]) }
    }

    func testDustIsRareAndTheWeaveSmall() throws {
        for (level, mostDust) in [("soft", 0.08), ("full", 0.25)] {
            let film = try look(level)
            let frames = (0..<7200).map { at(film, (Double($0) + 0.5) / 12) }
            let dirty = frames.filter { $0.specks.contains { $0[2] > 0 } || $0.scratch > 0 }.count
            XCTAssertGreaterThan(dirty, 0)
            XCTAssertLessThan(Double(dirty) / 7200, mostDust, level)
            XCTAssertLessThan(frames.map { max(abs($0.weaveX), abs($0.weaveY)) }.max()!, 1)
            XCTAssertLessThan(film.boil, 1)
        }
    }

    func testASlowDeviceLosesTheGlowAndNothingElse() throws {
        var film = try look()
        for i in 0..<900 { XCTAssertTrue(film.keepsUp(frameMs: i % 5 == 0 ? 40 : 16)) }
        for _ in 0..<180 { _ = film.keepsUp(frameMs: 33) }
        XCTAssertFalse(film.glowing)
    }

    func testTilesRepeatAndAreEven() {
        for (bytes, side, smooth) in [(FilmLook.fieldTile(), FilmLook.fieldSide, true), (FilmLook.grainTile(), FilmLook.grainSide, false)] {
            XCTAssertEqual(bytes.count, side * side * 4)
            for channel in 0..<3 {
                func v(_ x: Int, _ y: Int) -> Double { Double(bytes[(y * side + x) * 4 + channel]) }
                let mean = (0..<side * side).reduce(0.0) { $0 + Double(bytes[$1 * 4 + channel]) } / Double(side * side)
                XCTAssertEqual(mean, 127.5, accuracy: 12)
                guard smooth else { continue }
                func step(_ a: Int, _ b: Int) -> Double { (0..<side).map { abs(v(a, $0) - v(b, $0)) + abs(v($0, a) - v($0, b)) }.max()! }
                XCTAssertLessThanOrEqual(step(side - 1, 0), (1..<side).map { step($0 - 1, $0) }.max()! * 1.3, "seam, channel \(channel)")
            }
        }
    }

    func testDumpForThePreview() throws {
        guard let path = ProcessInfo.processInfo.environment["BB_FILM_DUMP"] else { throw XCTSkip("no BB_FILM_DUMP") }
        let dir = URL(fileURLWithPath: path)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        try Data(FilmLook.fieldTile()).write(to: dir.appendingPathComponent("field.rgba"))
        try Data(FilmLook.grainTile()).write(to: dir.appendingPathComponent("grain.rgba"))
        var levels: [String: Any] = [:]
        for level in ["soft", "full"] {
            let l = try look(level)
            let frames = (0..<24).map { i -> [String: Any] in
                let f = at(l, (Double(i) + 0.5) / 12)
                return ["u_boil": [f.boilX, f.boilY, l.boil], "u_seed": [f.grainX, f.grainY], "u_weave": [f.weaveX, f.weaveY],
                        "u_speck1": f.specks[0], "u_speck2": f.specks[1], "u_scratch": f.scratch]
            }
            levels[level] = ["u_grade": l.grade, "u_neutral": l.neutralTint, "u_paint": l.paint, "u_halo": l.halo, "u_grit_amount": l.grain,
                             "u_vignette": l.vignette, "taps": l.taps, "frames": frames] as [String: Any]
        }
        try JSONSerialization.data(withJSONObject: levels).write(to: dir.appendingPathComponent("film.json"))
    }
}
