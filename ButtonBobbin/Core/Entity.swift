import Foundation

/// The kinds of web-playtest/level1.js. Raw values are the browser's kind names.
enum Kind: String, Sendable {
    case floor, ledge, wall, roomWall, cog, ribbon, nl, box, dbun, dbunBig, moth, fx, hintSpot, bowl, tin, shaker
    case seesaw, teacup, swingCup, teabed, raft, pour, rollLid, flour, dune, sack, sackFar, sleeper, lockRoom

    var isSolid: Bool {
        switch self {
        case .floor, .ledge, .wall, .roomWall, .bowl, .tin, .shaker, .seesaw, .teacup, .swingCup, .teabed, .raft: return true
        default: return false
        }
    }
}

enum Phase: Equatable, Sendable {
    case none, nap, wait, hop, idle, swoop, knocked, stunned, recover, gone                    // enemies
    case loose, carried, flying, falling, hidden                                              // boxes
    case ring, tip, whole, dissolve, pourOff, drip, pourOn, slump, fight, active, done        // set pieces
}

/// One thing in the level: the browser's entity object with its fields. A class so a night-light snapshot is a copy.
final class Entity {
    var k: Kind = .floor
    var id = ""
    var x0 = 0.0, x1 = 0.0, y0 = 0.0, y1 = 0.0, x = 0.0, y = 0.0, w = 0.0, h = 0.0
    var hidden = false, solid = false, oneWay = false, wall = false, dead = false
    var hp = 0.0, maxHp = 0.0
    var state = Phase.none
    var popId = "", mate = "", art = "", fill = "", ribbon = "", hintId = "", hintKey = "", room = "", gate = ""
    var reveals: [String] = []
    var waves: [[String]] = []
    var wave = false, burp = false, cube = false, scale = false
    var slot = 0.0, side = 1.0, trig = 0.0, band = 0.0, idx = 0, minGapS = 0.0
    var vx = 0.0, vy = 0.0, travel = 0.0, t = 0.0, kt = 0.0, y0r = 0.0, sx = 0.0, dx = 0.0, dy = 0.0
    var pepperMult = 0.0, flickMult = 0.0
    var startleF: Int? = nil
    var stallUntil = 0, hurtF = 0, nudgeF = -1_000_000, bodyHit = ""
    var nudgeDx = 0.0
    var done = false, lit = false, cracked = false, open = false, awake = false, on = false, pg = false
    var turned = false, staggered = false
    var ringF = 0, n = 0, dentF = 0, tip = 0.0, tipFrom = 0.0, ratF = -1, backF = -1_000_000_000, f0 = 0, fGone = 0, waveIdx = -1, waveF = 0
    var tipF: Int? = nil, sfxF: Int? = nil
    var top0 = 0.0, u = 0.0, offsetS = 0.0, cycleS = 0.0, phase = 0.0, cx = 0.0, e = 0.0
    var spanX0 = 0.0, baseY = 0.0, lift = 0.0, spanKL = 0.0, speedKLs = 0.0, phaseKL = 0.0, dir = 1.0, ang = 0.0
    var age = 0.0, restY = 0.0, rise = 0.0, sink = 0.0, cloudT = 0.0, burpT = 0.0

    init() {}

    init(spec: JSONValue) {
        func s(_ key: String) -> String { spec[key].str ?? "" }
        func d(_ key: String) -> Double { spec[key].num ?? 0 }
        guard let kind = Kind(rawValue: s("k")) else { preconditionFailure("unknown entity kind \(s("k"))") }
        k = kind
        id = s("id"); popId = s("popId"); mate = s("mate"); art = s("art"); fill = s("fill"); ribbon = s("ribbon")
        hintId = s("hintId"); hintKey = s("hintKey"); room = s("room"); gate = s("gate")
        x0 = d("x0"); x1 = d("x1"); y0 = d("y0"); y1 = d("y1"); x = d("x"); y = d("y")
        hidden = spec["hidden"].flag; wall = spec["wall"].flag; wave = spec["wave"].flag; burp = spec["burp"].flag
        cube = spec["cube"].flag; scale = spec["scale"].flag
        slot = d("slot"); side = spec["side"].num ?? 1; trig = d("trig"); band = d("band"); idx = Int(d("idx"))
        minGapS = d("minGapS"); offsetS = d("offsetS"); cycleS = d("cycleS"); phase = d("phase"); cx = d("cx")
        spanX0 = d("spanX0"); baseY = d("baseY"); restY = d("restY")
        reveals = spec["reveals"].list.compactMap { $0.str }
        waves = spec["waves"].list.map { $0.list.compactMap { $0.str } }
        solid = kind.isSolid
    }

    func copy() -> Entity {
        let c = Entity()
        c.k = k; c.id = id; c.x0 = x0; c.x1 = x1; c.y0 = y0; c.y1 = y1; c.x = x; c.y = y; c.w = w; c.h = h
        c.hidden = hidden; c.solid = solid; c.oneWay = oneWay; c.wall = wall; c.dead = dead; c.hp = hp; c.maxHp = maxHp
        c.state = state; c.popId = popId; c.mate = mate; c.art = art; c.fill = fill; c.ribbon = ribbon; c.hintId = hintId
        c.hintKey = hintKey; c.room = room; c.gate = gate; c.reveals = reveals; c.waves = waves; c.wave = wave; c.burp = burp
        c.cube = cube; c.scale = scale; c.slot = slot; c.side = side; c.trig = trig; c.band = band; c.idx = idx; c.minGapS = minGapS
        c.vx = vx; c.vy = vy; c.travel = travel; c.t = t; c.kt = kt; c.y0r = y0r; c.sx = sx; c.dx = dx; c.dy = dy
        c.pepperMult = pepperMult; c.flickMult = flickMult; c.startleF = startleF; c.stallUntil = stallUntil; c.hurtF = hurtF
        c.nudgeF = nudgeF; c.nudgeDx = nudgeDx; c.bodyHit = bodyHit; c.done = done; c.lit = lit; c.cracked = cracked
        c.open = open; c.awake = awake; c.on = on; c.pg = pg; c.turned = turned; c.staggered = staggered; c.ringF = ringF
        c.n = n; c.dentF = dentF; c.tip = tip; c.tipFrom = tipFrom; c.ratF = ratF; c.backF = backF; c.f0 = f0; c.fGone = fGone
        c.waveIdx = waveIdx; c.waveF = waveF; c.tipF = tipF; c.sfxF = sfxF; c.top0 = top0; c.u = u; c.offsetS = offsetS
        c.cycleS = cycleS; c.phase = phase; c.cx = cx; c.e = e; c.spanX0 = spanX0; c.baseY = baseY; c.lift = lift
        c.spanKL = spanKL; c.speedKLs = speedKLs; c.phaseKL = phaseKL; c.dir = dir; c.ang = ang; c.age = age
        c.restY = restY; c.rise = rise; c.sink = sink; c.cloudT = cloudT; c.burpT = burpT
        return c
    }
}
