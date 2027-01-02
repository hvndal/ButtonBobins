// The trailer recorder. It is not part of the app: .github/workflows/trailer.yml copies it into a checkout on the CI
// machine, next to new.patch or old.patch, which call it. Everything it shows is the game itself playing its recorded
// route; it only replaces the clock, so that a slow simulator still gives one picture for every 2 steps (60 a second).
//   -bbLevel n -bbReplay <from> -bbRecTo <to> [-bbRecHow hier|hierf|shot] [-bbRecHold frames]
// Writes Documents/rec: f00000.jpg ..., events.json, and "done" at the end.
#if DEBUG
import SpriteKit
import UIKit

@MainActor
final class Recorder {
    static let shared: Recorder? = Recorder()

    private enum Phase { case draw, hold, busy, shot, done }

    private let from: Int, to: Int, how: String, hold: Int
    private let folder: URL
    private var phase = Phase.draw
    private var held = 0
    private var again: Data?            // the picture of a frame that is taken twice, to prove that it had settled
    private var unsettled: [Int] = [], refused = 0
    private var events: [[String: Any]] = [], track: [[String: Any]] = []
    private var moving: [(node: SKNode, start: Double, length: Double, pose: @MainActor (Double) -> Void)] = []

    /// The picture being made, and the steps played so far, counted from the start of the route.
    private(set) var frame = 0
    private(set) var tick: Int
    /// The recorded time. All that moves only in the picture follows it.
    var clock: Double { Double(tick) / 120 }

    private init?() {
        let a = ProcessInfo.processInfo.arguments
        func value(_ key: String) -> String? {
            guard let i = a.firstIndex(of: key), i + 1 < a.count else { return nil }
            return a[i + 1]
        }
        guard let to = value("-bbRecTo").flatMap({ Int($0) }), let from = value("-bbReplay").flatMap({ Int($0) }),
              let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else { return nil }
        self.from = from; self.to = to
        how = value("-bbRecHow") ?? "hier"
        hold = value("-bbRecHold").flatMap { Int($0) } ?? 5
        tick = from
        folder = documents.appendingPathComponent("rec")
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    }

    // MARK: - the scene's side

    /// True when the scene should play on and draw the next picture. Between two pictures it must leave everything as it is.
    func wantsPicture(_ window: UIWindow?) -> Bool {
        switch phase {
        case .draw: return true
        case .busy, .done: return false
        case .shot:
            let got = try? String(contentsOf: folder.appendingPathComponent("got"), encoding: .utf8)
            if got?.trimmingCharacters(in: .whitespacesAndNewlines) == "\(frame)" { next() }
            return false
        case .hold:
            held += 1
            guard held >= (frame == 0 ? 60 : hold), let window else { return false }
            if how == "shot" {
                phase = .shot
                try? "\(frame)".write(to: folder.appendingPathComponent("want"), atomically: true, encoding: .utf8)
                return false
            }
            phase = .busy
            Task { @MainActor in self.save(window) }        // outside SpriteKit's own frame
            return false
        }
    }

    /// One step was played, with these events.
    func stepped(_ new: [GameEvent]) {
        tick += 1
        for e in new {
            var row: [String: Any] = ["step": tick, "frame": frame, "t": Double(frame) / 60]
            switch e {
            case .sfx(let name): row["sfx"] = name
            case .music(let name, let loop): row["music"] = name; row["loop"] = loop
            case .hit: row["hit"] = true
            case .cleared: row["cleared"] = true
            default: continue
            }
            events.append(row)
        }
    }

    func drawn(x: Double, y: Double, camX: Double, viewW: Double) {
        track.append(["frame": frame, "step": tick, "x": x, "y": y, "camX": camX, "sx": (x - camX) / viewW])
        held = 0
        phase = .hold
    }

    /// In place of an SKAction, which would run on the wall clock.
    func play(_ node: SKNode, _ length: Double, _ pose: @escaping @MainActor (Double) -> Void) {
        moving.append((node: node, start: clock, length: length, pose: pose))
        pose(0)
    }

    func move() {
        for m in moving {
            let age = clock - m.start
            if age >= m.length - 1e-6 { m.node.removeFromParent() } else { m.pose(age) }
        }
        moving.removeAll { clock - $0.start >= $0.length - 1e-6 }
    }

    // MARK: - files

    private func save(_ window: UIWindow) {
        let format = UIGraphicsImageRendererFormat()
        format.scale = window.screen.scale
        format.opaque = true
        format.preferredRange = .standard
        var ok = false
        let image = UIGraphicsImageRenderer(bounds: window.bounds, format: format).image { _ in
            ok = window.drawHierarchy(in: window.bounds, afterScreenUpdates: how == "hier")
        }
        if !ok { refused += 1 }
        guard let data = image.jpegData(compressionQuality: 0.95) else { phase = .hold; return }
        if let first = again {
            if first != data { unsettled.append(frame) }
            again = nil
        } else if frame % 40 == 5 {
            again = data
            held = -10
            phase = .hold
            return
        }
        try? data.write(to: folder.appendingPathComponent(String(format: "f%05d.jpg", frame)))
        next()
    }

    private func next() {
        frame += 1
        if from + frame * 2 < to { phase = .draw; return }
        phase = .done
        let all: [String: Any] = ["from": from, "to": to, "fps": 60, "frames": frame, "how": how, "hold": hold,
                                  "unsettled": unsettled, "refused": refused, "events": events, "track": track]
        if let data = try? JSONSerialization.data(withJSONObject: all, options: [.sortedKeys]) {
            try? data.write(to: folder.appendingPathComponent("events.json"))
        }
        _ = FileManager.default.createFile(atPath: folder.appendingPathComponent("done").path, contents: Data())
    }
}
#endif
