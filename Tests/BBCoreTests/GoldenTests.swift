import Foundation
import XCTest
@testable import BBCore

/// State hashes of the Level 1 route: everything the simulation keeps, every 120 ticks, and every event in order.
/// A refactor must leave them unchanged. Numbers are rounded first, so a last-bit difference between platforms is not
/// seen. The dump names its fields, so adding a field to the simulation does not move the hash.
/// To write new goldens after an intended change of behaviour: BB_WRITE_GOLDENS=1 swift test --filter GoldenTests
final class GoldenTests: XCTestCase {
    static let every = 120

    func testRouteStateHashes() throws { try check("route1_golden", try Self.record(restartAtLights: false)) }
    func testRestartStateHashes() throws { try check("route1_restarts_golden", try Self.record(restartAtLights: true)) }

    private func check(_ name: String, _ got: [String]) throws {
        let path = "Tests/BBCoreTests/Fixtures/\(name).json"
        if ProcessInfo.processInfo.environment["BB_WRITE_GOLDENS"] != nil {
            try JSONEncoder().encode(got).write(to: RouteTests.root.appendingPathComponent(path))
            return
        }
        let want = try RouteTests.load(path).list.map { $0.str ?? "" }
        XCTAssertEqual(got.count, want.count)
        for (i, pair) in zip(got, want).enumerated() where pair.0 != pair.1 {
            XCTFail("\(name): the state first differs at tick \((i + 1) * Self.every)")
            return
        }
    }

    /// The route, and with `restartAtLights` a death 60 ticks after each night-light (the route then runs on out of
    /// step with the level, which is fine: it only has to be the same every time).
    static func record(restartAtLights: Bool) throws -> [String] {
        let game = try RouteTests.newGame(onRoute: true)
        let inputs = try RouteTests.route()
        var fed = 0, ticks = 0, rows: [String] = [], events = FNV(), light = game.currentCheckpoint, dieAt = -1
        while game.screen == .play && ticks < 40000 {
            game.tick { defer { fed += 1 }; return fed < inputs.count ? inputs[fed] : StepInput() }
            ticks += 1
            if restartAtLights {
                if game.currentCheckpoint != light { light = game.currentCheckpoint; dieAt = ticks + 60 }
                if ticks == dieAt { game.forceRestart() }
            }
            for e in game.events { events.add(text(e)) }
            game.events.removeAll()
            if ticks % every == 0 { rows.append(hash(game, events)) }
        }
        rows.append(hash(game, events))
        return rows
    }

    private static func text(_ e: GameEvent) -> String {
        switch e {
        case .sfx(let n): return "sfx \(n)"
        case .music(let n, let loop): return "music \(n) \(loop)"
        case .burst(let x, let y, let h, let pepper, let big): return "burst \(q(x)) \(q(y)) \(q(h)) \(pepper) \(big)"
        case .cog(let x, let y): return "cog \(q(x)) \(q(y))"
        case .hit(let bells): return "hit \(bells)"
        case .hint(let id, let key): return "hint \(id) \(key)"
        case .impact(let k, let x, let y, let on, let kill): return "impact \(k.rawValue) \(q(x)) \(q(y)) \(on) \(kill)"
        case .gunLevel(let n): return "gunLevel \(n)"
        case .checkpoint: return "checkpoint"
        case .breakaway(let x, let y): return "breakaway \(q(x)) \(q(y))"
        case .cleared: return "cleared"
        }
    }

    /// Ten-thousandths, off centre so that a round number is never on the edge between two steps.
    private static func q(_ v: Double) -> Int { abs(v) < 1e12 ? Int((v * 10000 + 0.137).rounded(.down)) : (v < 0 ? -1 : 1) }

    private static func hash(_ g: Game, _ events: FNV) -> String {
        var h = events
        func d(_ name: StaticString, _ v: Double) { h.add(name); h.add(q(v)) }
        func i(_ name: StaticString, _ v: Int) { h.add(name); h.add(v) }
        func b(_ name: StaticString, _ v: Bool) { h.add(name); h.add(v ? 1 : 0) }
        func s(_ name: StaticString, _ v: String) { h.add(name); h.add(v) }
        func o(_ name: StaticString, _ v: Int?) { h.add(name); h.add(v ?? Int.min) }

        s("screen", "\(g.screen)"); i("frame", g.frame); d("simT", g.simT)
        for (k, v) in g.flags.sorted(by: { $0.key < $1.key }) { s("flag", k); d("=", v) }
        i("cogs", g.cogs); i("ribbons", g.ribbons); i("cogTotal", g.cogTotal); i("ribbonTotal", g.ribbonTotal)
        i("hits", g.hits); i("restarts", g.restarts); s("ribbonIds", g.ribbonIds.joined(separator: ","))
        d("hushX", g.hushX); d("hushSlack", g.hushSlack)
        s("card", g.card?.kind.rawValue ?? "-"); i("card.f", g.card?.f ?? 0); i("card.sel", g.card?.sel ?? 0)
        s("queue", g.cardQueue.map(\.rawValue).joined(separator: ","))
        b("scaleDone", g.scaleDone); b("millEver", g.millEver); b("cleared", g.cleared); b("hissed", g.hissed)
        s("refilled", g.refilled.sorted().map(String.init).joined(separator: ","))
        o("wake.left", g.wake?.left); o("wake.total", g.wake?.total)
        i("purr.banked", g.purr.banked); d("purr.dmg", g.purr.dmg); i("purr.dashLeft", g.purr.dashLeft); i("purr.serial", g.purr.serial)
        d("gunAmmo", g.gunAmmo ?? -1); i("fireAt", g.fireAt); i("lastThrowP", g.lastThrowP); i("bells", g.bells); i("hbSerial", g.hbSerial)
        d("slick", g.slick); d("slow", g.slow); d("sink", g.sink)
        i("freeze", g.freeze); o("freezeAsk", g.freezeAsk); i("fzLast", g.fzLast); i("fzLog", g.fzLog.count); i("fzEdge", g.fzEdge)
        s("hints", g.hintsSeen.sorted().joined(separator: ","))
        i("shakeF", g.shakeF); d("shakeAmp", g.shakeAmp); i("pickF", g.pickF); s("pocket", g.pocket)
        i("checkpoint", g.currentCheckpoint); d("zoom", g.zoom); d("camX", g.camX); d("camBottom", g.camBottom)
        for shot in g.shots {
            s("shot", shot.kind.rawValue); d("x", shot.x); d("y", shot.y); d("x0", shot.x0); d("vx", shot.vx); d("vy", shot.vy)
            d("dmg", shot.dmg); d("r", shot.r); i("life", shot.life)
        }
        for c in g.clouds { d("cloud", c.x0); d("x1", c.x1); d("y0", c.y0); d("y1", c.y1); i("until", c.until) }

        let p = g.p
        d("p.x", p.x); d("p.y", p.y); d("p.vx", p.vx); d("p.vy", p.vy); d("p.facing", p.facing); d("p.stickX", p.stickX)
        b("moving", p.moving); b("gaitRun", p.gaitRun); b("planted", p.planted); b("duck", p.duck); b("grounded", p.grounded)
        b("skid", p.skid); b("skidOn", p.skidOn); d("skidPeak", p.skidPeak); d("phase", p.phase); i("easeF", p.easeF)
        d("turnTo", p.turnTo); i("rescoop", p.rescoopUntil); i("lastGroundF", p.lastGroundF); b("jumpedSince", p.jumpedSince)
        s("airKind", "\(p.airKind)"); i("airF", p.airF); i("buffer", p.bufferUntil); d("wallSide", p.wallSide)
        i("wallTouchF", p.wallTouchF); i("lock", p.lockUntil); i("swapCool", p.swapCool); b("cutDone", p.cutDone)
        s("leader", p.leader.rawValue); i("flutters", p.fluttersLeft); i("hbAir", p.hbAirLeft); i("flut", p.flut); i("hover", p.hoverLeft)
        i("pounce", p.pounce); i("pounceF", p.pounceF); i("rideEnt", p.rideEnt); i("grace", p.graceUntil); i("dodge", p.dodgeUntil)
        i("carry", p.carry); i("carryAt", p.carryAt); b("carryRel", p.carryDownRel)
        i("hb.ph", p.hb.ph); i("hb.left", p.hb.left); i("hb.rec", p.hb.rec); i("hb.age", p.hb.age); i("hb.serial", p.hb.serial)
        b("hb.hold", p.hb.hold); d("hb.speed", p.hb.speed); d("hb.dir", p.hb.dir)
        i("swapAt", p.swapAt); s("swapFrom", p.swapFrom.rawValue); i("swapHold", p.swapHold); i("hbNext", p.hbNext)
        b("pounceReact", p.pounceReact); d("pounceX0", p.pounceX0); d("pounceY0", p.pounceY0); b("touchArm", p.touchArm)
        i("muzzleF", p.muzzleF); i("recoilF", p.recoilF); i("dustF", p.dustF); i("stepF", p.stepF)

        for e in g.ents {
            s("ent", e.k.rawValue); s("id", e.id); d("x0", e.x0); d("x1", e.x1); d("y0", e.y0); d("y1", e.y1); d("x", e.x); d("y", e.y)
            d("w", e.w); d("h", e.h); b("hidden", e.hidden); b("solid", e.solid); b("oneWay", e.oneWay); b("wall", e.wall); b("dead", e.dead)
            d("hp", e.hp); d("maxHp", e.maxHp); s("state", "\(e.state)"); s("popId", e.popId); s("mate", e.mate); s("art", e.art)
            s("fill", e.fill); s("ribbon", e.ribbon); s("hintId", e.hintId); s("hintKey", e.hintKey); s("room", e.room); s("gate", e.gate)
            s("reveals", e.reveals.joined(separator: ",")); s("waves", e.waves.map { $0.joined(separator: ",") }.joined(separator: ";"))
            b("wave", e.wave); b("burp", e.burp); b("cube", e.cube); b("scale", e.scale); d("slot", e.slot); d("side", e.side)
            d("trig", e.trig); d("band", e.band); i("idx", e.idx); d("minGapS", e.minGapS); d("vx", e.vx); d("vy", e.vy)
            d("travel", e.travel); d("t", e.t); d("kt", e.kt); d("y0r", e.y0r); d("sx", e.sx); d("dx", e.dx); d("dy", e.dy)
            d("pepperMult", e.pepperMult); d("flickMult", e.flickMult); o("startleF", e.startleF); i("stall", e.stallUntil)
            i("hurtF", e.hurtF); i("nudgeF", e.nudgeF); s("bodyHit", e.bodyHit); d("nudgeDx", e.nudgeDx); b("done", e.done); b("lit", e.lit)
            b("cracked", e.cracked); b("open", e.open); b("awake", e.awake); b("on", e.on); b("pg", e.pg); b("turned", e.turned)
            b("staggered", e.staggered); i("ringF", e.ringF); i("n", e.n); i("dentF", e.dentF); d("tip", e.tip); d("tipFrom", e.tipFrom)
            i("ratF", e.ratF); i("backF", e.backF); i("f0", e.f0); i("fGone", e.fGone); i("waveIdx", e.waveIdx); i("waveF", e.waveF)
            o("tipF", e.tipF); o("sfxF", e.sfxF); d("top0", e.top0); d("u", e.u); d("offsetS", e.offsetS); d("cycleS", e.cycleS)
            d("phase", e.phase); d("cx", e.cx); d("e", e.e); d("spanX0", e.spanX0); d("baseY", e.baseY); d("lift", e.lift)
            d("spanKL", e.spanKL); d("speedKLs", e.speedKLs); d("phaseKL", e.phaseKL); d("dir", e.dir); d("ang", e.ang); d("age", e.age)
            d("restY", e.restY); d("rise", e.rise); d("sink", e.sink); d("cloudT", e.cloudT); d("burpT", e.burpT)
        }
        return String(h.value, radix: 16)
    }
}

/// 64-bit FNV-1a: the same on every platform and run, unlike Hasher.
struct FNV {
    var value: UInt64 = 0xcbf29ce484222325
    mutating func add(_ byte: UInt8) { value = (value ^ UInt64(byte)) &* 0x100000001b3 }
    mutating func add(_ v: Int) { var u = UInt64(bitPattern: Int64(v)); for _ in 0..<8 { add(UInt8(truncatingIfNeeded: u)); u >>= 8 } }
    mutating func add(_ s: String) { for c in s.utf8 { add(c) }; add(UInt8(0)) }
    mutating func add(_ s: StaticString) { s.withUTF8Buffer { for c in $0 { add(c) } }; add(UInt8(0)) }
}
