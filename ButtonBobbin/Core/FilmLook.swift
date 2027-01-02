import Foundation

/// What the film filter shows at a moment: a pure function of the time, tuning "film" and the two comfort options, so a
/// still picture is always the same picture. Render only, the simulation never reads it. Game/Scene/Film.swift draws it.
struct FilmLook: Sendable {
    struct Frame: Equatable, Sendable {
        /// Where this drawing and this piece of grain are cut from their tiles, 0 to 1.
        var boilX = 0.0, boilY = 0.0, grainX = 0.0, grainY = 0.0
        /// Gate weave, points.
        var weaveX = 0.0, weaveY = 0.0
        /// Two dust specks (x, y from the bottom left, radius) and a scratch (x), points. Off the screen when there is none.
        var specks = [[Self.away, Self.away, 0.0], [Self.away, Self.away, 0.0]]
        var scratch = Self.away
        static let away = -999.0
    }

    let grade, halo, grain, vignette, paint, boil, neutralTint: Double
    let taps: Int
    private let fps, weave, dust, scratch, slowMs: Double
    private let slowWindow: Int
    private let calm, still: Bool
    private var frames = 0, slow = 0
    /// The glow is the dear part: a device that cannot keep up loses it for the rest of the level.
    private(set) var glowing = true

    /// `calm` (Reduce flashing) stops the clock: grain and drawings hold, no dust. `still` (Reduce shake) keeps the
    /// picture from moving: no weave, no line boil.
    init(tuning t: JSONValue, level: String, height: Double, calm: Bool, still: Bool) {
        func own(_ key: String) -> Double { t.d("film.\(level).\(key)") }
        func native(_ key: String) -> Double { t.d("film.native.\(level).\(key)") }
        let scale = height / t.d("film.native.refHeightPt")
        grade = own("grade"); grain = own("grain"); vignette = own("vignette")
        halo = native("halo"); paint = native("paint")
        boil = still ? 0 : native("boilPt") * scale
        weave = still ? 0 : native("weavePt") * scale
        dust = calm ? 0 : native("dust"); scratch = calm ? 0 : native("scratch")
        neutralTint = t.d("film.neutralTint")
        taps = Int(t.d("film.native.haloTaps"))
        fps = t.d("film.grainFps")
        slowMs = t.d("film.slowFrameMs"); slowWindow = Int(t.d("film.slowWindow"))
        self.calm = calm; self.still = still
    }

    func frame(at time: Double, width: Double, height: Double) -> Frame {
        var f = Frame()
        let n = calm ? 0 : Int((time * fps).rounded(.down)) % 9973
        // Three drawings in turn, as a cartoon holds a pose: a loop reads as line, random jumps read as noise.
        let drawing = Double(n % 3)
        f.boilX = (drawing * 0.37).truncatingRemainder(dividingBy: 1)
        f.boilY = (drawing * 0.61).truncatingRemainder(dividingBy: 1)
        f.grainX = Self.chance(n, 1); f.grainY = Self.chance(n, 2)
        if !calm && weave > 0 {
            let t = Double(Int((time * fps * 2).rounded(.down)) % 99991) / (fps * 2)   // moves with each film frame, 24 a second
            f.weaveX = weave * (0.7 * sin(t * 7.3) + 0.3 * (2 * Self.chance(n, 3) - 1))
            f.weaveY = weave * (0.7 * sin(t * 9.1 + 1) + 0.3 * (2 * Self.chance(n, 4) - 1))
        }
        for i in 0..<2 where Self.chance(n, 10 + i) < dust {
            f.specks[i] = [Self.chance(n, 20 + i) * width, Self.chance(n, 30 + i) * height, (0.7 + 1.6 * Self.chance(n, 40 + i)) * height / 390]
        }
        // A scratch stays for a few film frames.
        let run = n / 4
        if Self.chance(run, 5) < scratch { f.scratch = (0.05 + 0.9 * Self.chance(run, 6)) * width }
        return f
    }

    /// Counts long frames; false once the glow should go.
    mutating func keepsUp(frameMs: Double) -> Bool {
        guard glowing, frameMs > 0 else { return glowing }
        frames += 1
        if frameMs > slowMs { slow += 1 }
        if frames == slowWindow {
            if slow * 2 > frames { glowing = false }
            frames = 0; slow = 0
        }
        return glowing
    }

    // MARK: - tiles

    static let fieldSide = 128, grainSide = 256

    /// Smooth noise that repeats: red and green push the lines about, blue is how thick the paint lies. RGBA bytes.
    static func fieldTile() -> [UInt8] {
        var out = [UInt8](repeating: 255, count: fieldSide * fieldSide * 4)
        for y in 0..<fieldSide {
            for x in 0..<fieldSide {
                let u = (Double(x) + 0.5) / Double(fieldSide), v = (Double(y) + 0.5) / Double(fieldSide), i = (y * fieldSide + x) * 4
                out[i] = byte(noise(u, v, 12, 1))
                out[i + 1] = byte(noise(u, v, 12, 2))
                out[i + 2] = byte(0.55 * noise(u, v, 4, 3) + 0.3 * noise(u, v, 11, 4) + 0.15 * noise(u, v, 32, 5))
            }
        }
        return out
    }

    /// Film grain in red; green and blue are two more throws of the dice for the shader. RGBA bytes.
    static func grainTile() -> [UInt8] {
        var out = [UInt8](repeating: 255, count: grainSide * grainSide * 4)
        for y in 0..<grainSide {
            for x in 0..<grainSide {
                let i = (y * grainSide + x) * 4
                out[i] = byte((dice(x, y, 6) + dice(x, y, 7)) / 2)
                out[i + 1] = byte(dice(x, y, 8))
                out[i + 2] = byte(dice(x, y, 9))
            }
        }
        return out
    }

    private static func byte(_ v: Double) -> UInt8 { UInt8(max(0, min(255, (v * 255).rounded()))) }

    private static func noise(_ u: Double, _ v: Double, _ cells: Int, _ salt: Int) -> Double {
        let x = u * Double(cells), y = v * Double(cells)
        let xi = Int(x.rounded(.down)), yi = Int(y.rounded(.down))
        func ease(_ t: Double) -> Double { t * t * (3 - 2 * t) }
        let fx = ease(x - Double(xi)), fy = ease(y - Double(yi))
        func at(_ dx: Int, _ dy: Int) -> Double { dice((xi + dx) % cells, (yi + dy) % cells, salt) }
        let low = at(0, 0) * (1 - fx) + at(1, 0) * fx, high = at(0, 1) * (1 - fx) + at(1, 1) * fx
        return low * (1 - fy) + high * fy
    }

    static func chance(_ a: Int, _ b: Int) -> Double { dice(a, b, 0) }

    /// A fixed number from 0 to 1 for three whole numbers.
    private static func dice(_ a: Int, _ b: Int, _ c: Int) -> Double {
        var h = UInt32(truncatingIfNeeded: a) &* 374_761_393 &+ UInt32(truncatingIfNeeded: b) &* 668_265_263 &+ UInt32(truncatingIfNeeded: c) &* 2_246_822_519
        h = (h ^ (h >> 13)) &* 1_274_126_177
        h = (h ^ (h >> 15)) &* 2_654_435_761
        return Double(h ^ (h >> 16)) / 4_294_967_295
    }
}
