import Foundation

/// Gameplay numbers. Every constant mirrors a key in `tuning/tuning.json` (the shared
/// source of truth with the browser playtest); the comment names the key. KL is the
/// world unit, pt the design unit — PT converts (body.heightKL / v3.size.pairHeightPt).
enum T {
    static let fixedHz = 120.0                     // physics.fixedHz
    static let dt = 1.0 / fixedHz
    static let viewHeightKL = 5.832                // physics.viewHeightKL
    static let pairHeightKL = 1.35                // body.heightKL
    static let pairWidthKL = 0.8                   // body.widthKL
    static let ptPerKL = 250.0 / 1.35             // 1 / PT (v3.size.pairHeightPt = 250)
    static let ptToKL = 1.35 / 250.0              // PT

    static let runKLs = 520.0 * ptToKL            // run.speedPtS
    static let accelS = 0.08                      // run.fullSpeedS
    static let stopS = 0.06                       // run.stopS
    static let jumpLaunchKLs = 1836.0 * ptToKL    // jump.launchPtS
    static let gravityRise = 5085.0 * ptToKL       // jump.gravityRisePtS2
    static let gravityFall = gravityRise * 1.5    // jump.fallGravityMult
    static let fallCapKLs = 1900.0 * ptToKL        // jump.fallCapPtS
    static let coyoteS = 0.1                     // jump.coyoteS.controller
    static let bufferS = 0.12                     // jump.bufferS.controller
    static let cutFactor = 0.45                   // jump.cutFactor

    static let bells = 3                          // design v3 health (bells on the scarf)
    static let hitGraceS = 1.2                    // HIT_GRACE

    static let hushStartBehindKL = 30.0          // hush.startBehindKL
    static let hushCreepKLs = 2.0                 // hush.creepKLs
    static let hushMaxBehindKL = 30.0            // hush.maxBehindKL
    static let nlPushKL = 30.0                    // hush.nightLightPushKL

    static let camLeadFrac = 0.6                   // camera.leadAheadFrac
    static let groundFromBottomFrac = 0.15        // camera.groundFromBottomFrac
}

/// One gun in Bobbin's paws. Numbers mirror `combat.*` in tuning/tuning.json.
enum Gun: String, Codable, CaseIterable {
    case flick, pepper, crossbow, pin, soap, thread

    var damage: Double {
        switch self {
        case .flick: return 4            // combat.flick.damage
        case .pepper: return 2.4         // combat.pepper.damage (per pellet, 5 pellets)
        case .crossbow: return 12       // combat.crossbow.damage
        case .pin: return 10
        case .soap: return 8
        case .thread: return 9
        }
    }
    var pellets: Int { self == .pepper ? 5 : 1 }
    var fanDeg: Double { self == .pepper ? 40 : 0 }
    var perS: Double {
        switch self {
        case .flick: return 7           // combat.flick.perS
        case .pepper: return 3
        case .crossbow: return 2.6
        case .pin: return 3.5
        case .soap: return 4
        case .thread: return 3
        }
    }
    var speedKLs: Double { (self == .flick ? 1600.0 : self == .crossbow ? 1300.0 : 1150.0) * T.ptToKL }
    var lifeS: Double { self == .flick ? 1.4 : 1.0 }
    var magazine: Int { self == .flick ? .max : (self == .pepper ? 22 : self == .crossbow ? 25 : 20) }
    var nameKey: String {
        switch self {
        case .flick: return "gun.flick"
        case .pepper: return "gun.pepper"
        case .crossbow: return "gun.crossbow"
        case .pin: return "gun.pin"
        case .soap: return "gun.soap"
        case .thread: return "gun.thread"
        }
    }
}
