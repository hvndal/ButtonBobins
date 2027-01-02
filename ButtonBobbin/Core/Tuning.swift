import Foundation

/// Every gameplay number, resolved once from tuning/tuning.json into KL and fixed 120 Hz steps,
/// with the same conversions as web-playtest/game.js so the two builds move identically.
struct Tuning: Sendable {
    let raw: JSONValue
    let fps: Double, dt: Double, viewH: Double, pt: Double

    // body
    let bodyH, bodyW, duckH, hurtW, hurtH, hurtDuckH: Double
    // run
    let run, aRate, dRate, tRate, tAir, rRate, airCtrl, bobbinMult, stickFrom, stickRel, deadzone, deadzoneRel, skidFrac: Double
    // jump
    let gRise, gFall, maxFall, maxFallDown, v0, floatVy, floatMult, cut: Double
    let cutMin, coyoteC, coyoteT, bufferC, bufferT, wkLock, wkCoyote, flHover, flPerAir: Int
    let wkAway, wkGrace, wkMinH, wkContact, flRise, flFall: Double
    // pounce, throw
    let pounceMin, pounceAngle, pounceMinDrop, pounceDrop, bounce, bounceHeld: Double
    let pounceHang, pounceStop, rescoop, setDownMin, swapCool: Int
    let throwV, throwRange, cubeG, pickMult, lobRad, carryGap, setDownAhead: Double
    // headbutt, purr
    let hbActive, hbRec, hbDodge, hbBonkRec, hbPerAir, hbGap: Int
    let hbSpeed, hbFollow, hbReach, hbDamage: Double
    let pips, puHold, puDashF, puEase, puSafe: Int
    let puDmg, puSpeed, puPush, puDashDamage: Double
    let exCost: Int
    // hit-stop
    let hitstop: [String: Int]
    let hsGap, hsCap: Int
    let heavyWhy: [String]
    // health, camera, hush
    let bells, bellsAssist, hitGrace: Int
    let leadAhead, leadEaseS, turnPanS, vertSnapS, vertFree, groundFrac, easeLog: Double
    let turnHold: Int
    let hushStart, hushCreep, hushMax, nlPush, hushHiss: Double
    let pitY, itemHalf: Double
    let cogRing, hintFrames: Int
    // combat
    let flickDmg, flickSpeed, flickLife, flickRadius, exButtonDmg, exButtonSpeed, exButtonSpread: Double
    let flickGap, exButtons, ppGap, ppMag, ppPellets, exTap: Int
    let ppDmg, ppFan, ppSpeed, ppRange, ppClose, ppFar, ppRadius, ppRefill, ppBossMult, ppHome: Double
    let gunCogs: [Int]                       // cogs to reach gun level 2, 3
    private(set) var gunBonus, gunBossBonus: [Double]     // what levels 2, 3 add to its damage
    let cloudDmg, cloudW, cloudH, cloudStall, cloudLife, cubeDmg: Double
    // assists
    let aimSnap, aimCone, aimMinStick, autoCone, autoRange: Double
    let cardMin, sneezeF, scaleF, scaleEase: Int
    let scaleZoom, camLockBlend: Double
    let shakeHurt, shakeKill: Double
    let shakeFrames: Int

    /// For the recorded routes: the gun rises but hits no harder, as in the browser build they were recorded in, so they
    /// stay in step.
    func withoutGunBonus() -> Tuning {
        var copy = self
        copy.gunBonus = gunBonus.map { _ in 0 }; copy.gunBossBonus = copy.gunBonus
        return copy
    }

    init(_ t: JSONValue) {
        raw = t
        let fps = t.d("physics.fixedHz"), dt = 1.0 / fps
        self.fps = fps; self.dt = dt
        viewH = t.d("physics.viewHeightKL")
        let pt = t.d("body.heightKL") / t.d("v3.size.pairHeightPt")
        self.pt = pt
        let fr = fps / t.d("physics.frameRefHz")
        func rf(_ n: Double) -> Int { Int((n * fr).rounded()) }
        func fr1(_ s: Double) -> Int { max(1, Int((s * fps).rounded())) }
        func f(_ s: Double) -> Int { Int((s * fps).rounded()) }

        bodyH = t.d("body.heightKL"); bodyW = t.d("body.widthKL")
        duckH = bodyH * t.d("body.duckHeightFrac")
        hurtW = bodyW * t.d("body.hitWidthFrac"); hurtH = bodyH * t.d("body.hitHeightFrac")
        hurtDuckH = bodyH * t.d("body.hitHeightFrac") * t.d("body.duckHeightFrac")

        run = t.d("run.speedPtS") * pt
        let accelF = Double(fr1(t.d("run.fullSpeedS"))), decelF = Double(fr1(t.d("run.stopS")))
        aRate = run / accelF; dRate = run / decelF
        tRate = 2 * run / Double(fr1(t.d("run.turnS"))); tAir = 2 * run / Double(fr1(t.d("run.airTurnS")))
        rRate = run / Double(fr1(t.d("run.airReleaseDecelS")))
        airCtrl = t.d("run.airAccelRatio"); bobbinMult = t.d("run.bobbinLeadMult")
        stickFrom = t.d("run.runFromPt") / t.d("run.stickRadiusPt")
        stickRel = t.d("run.runReleaseFromPt") / t.d("run.stickRadiusPt")
        deadzone = t.d("input.deadzone"); deadzoneRel = t.d("input.deadzoneRelease")
        skidFrac = t.d("run.skidSpeedFrac")

        gRise = t.d("jump.gravityRisePtS2") * pt
        gFall = gRise * t.d("jump.fallGravityMult")
        maxFall = t.d("jump.fallCapPtS") * pt; maxFallDown = t.d("jump.fallCapHoldingDownPtS") * pt
        v0 = t.d("jump.launchPtS") * pt
        floatVy = t.d("jump.halfGravityUnderPtS") * pt; floatMult = t.d("jump.halfGravityMult")
        cut = t.d("jump.cutFactor"); cutMin = f(t.d("jump.cutMinHoldS"))
        coyoteC = f(t.d("jump.coyoteS.controller")); coyoteT = f(t.d("jump.coyoteS.touch"))
        bufferC = f(t.d("jump.bufferS.controller")); bufferT = f(t.d("jump.bufferS.touch"))
        wkAway = t.d("jump.wallKick.awayKLs"); wkLock = f(t.d("jump.wallKick.lockS"))
        wkGrace = t.d("jump.wallKick.graceFramesPx") / t.d("physics.refPxPerKL")
        wkCoyote = rf(t.d("jump.wallKick.wallCoyoteFrames"))
        wkMinH = t.d("jump.wallKick.minWallKL"); wkContact = t.d("jump.wallKick.contactInsetKL")
        flRise = t.d("flutter.riseKL"); flHover = f(t.d("flutter.hoverS")); flFall = t.d("flutter.hoverFallKLs")
        flPerAir = Int(t.d("flutter.perAirtime"))

        pounceMin = t.d("pounce.minDownStick")
        pounceAngle = tan(t.d("pounce.maxAngleDeg") * Double.pi / 180)
        pounceMinDrop = t.d("pounce.coneMinDropKL"); pounceHang = rf(t.d("pounce.hangFrames"))
        pounceDrop = t.d("pounce.dropKLs"); bounce = t.d("pounce.bounceKL"); bounceHeld = t.d("pounce.bounceHeldKL")
        throwV = t.d("throw.forwardKLs"); throwRange = t.d("throw.rangeKL")
        cubeG = t.d("combat.cube.flightGravityPtS2") * pt
        pickMult = t.d("throw.pickupBoxMult"); lobRad = t.d("throw.lobAngleDeg") * Double.pi / 180
        carryGap = t.d("throw.carryGapKL"); setDownAhead = t.d("throw.setDownAheadKL")
        rescoop = f(t.d("throw.rescoopLockS")); setDownMin = f(t.d("throw.setDownMinCarryS"))
        swapCool = f(t.d("swap.cooldownS"))

        hbActive = fr1(t.d("headbutt.dashS"))
        hbSpeed = t.d("headbutt.dashPt") * pt / (Double(hbActive) * dt)
        hbRec = fr1(t.d("headbutt.followEaseS")); hbFollow = t.d("headbutt.followPtS") * pt
        hbDodge = f(t.d("headbutt.dodgeWindowS")); hbBonkRec = fr1(t.d("headbutt.bonkRecoverS"))
        hbReach = t.d("headbutt.reachKL"); hbPerAir = Int(t.d("headbutt.perAirtime"))
        hbDamage = t.d("headbutt.damage")
        hbGap = max(f(t.d("headbutt.cooldownS")), hbActive + hbRec)
        pips = Int(t.d("purr.pips")); puDmg = t.d("purr.damagePerPip")
        puHold = f(t.d("purr.longPressS")); puDashF = f(t.d("purr.dashDurationS"))
        puSpeed = run * t.d("purr.dashSpeedMult"); puEase = f(t.d("purr.dashEaseOutS"))
        puSafe = f(t.d("purr.dashSafeS")); puPush = t.d("purr.hushPushKL"); puDashDamage = t.d("purr.dashDamage")
        exCost = Int(t.d("purr.exCostPips"))

        var hs: [String: Int] = [:]
        if case .object(let ms) = t["hitstop.ms"] { for (k, v) in ms { hs[k] = Int(((v.num ?? 0) / 1000 * fps).rounded()) } }
        hitstop = hs; pounceStop = hs["pounce"] ?? 0
        hsGap = Int((t.d("hitstop.budget.minGapMs") / 1000 * fps).rounded())
        hsCap = Int((t.d("hitstop.budget.perSecondMs") / 1000 * fps).rounded())
        heavyWhy = t["hitstop.heavyWhy"].list.compactMap { $0.str }

        bells = Int(t.d("rider.bells")); bellsAssist = Int(t.d("rider.assistBells")); hitGrace = f(t.d("rider.hitGraceS"))
        leadAhead = t.d("camera.leadAheadFrac"); leadEaseS = t.d("camera.leadEaseS"); turnPanS = t.d("camera.turnPanS")
        turnHold = f(t.d("camera.turnHoldS")); vertSnapS = t.d("camera.vertSnapS"); vertFree = t.d("camera.vertFreeFrac")
        groundFrac = t.d("camera.groundFromBottomFrac"); easeLog = log(20.0)
        hushStart = t.d("hush.startBehindKL"); hushCreep = t.d("hush.creepKLs"); hushMax = t.d("hush.maxBehindKL")
        nlPush = t.d("hush.nightLightPushKL"); hushHiss = t.d("hush.hissWithinKL")
        pitY = t.d("physics.pitRestartKL"); itemHalf = t.d("collect.itemHalfKL")
        cogRing = f(t.d("collect.cogRingS")); hintFrames = f(t.d("ui.hintS"))

        flickDmg = t.d("combat.flick.damage"); flickSpeed = t.d("combat.flick.speedPtS"); flickLife = t.d("combat.flick.lifeS")
        flickRadius = t.d("combat.flick.radiusPt"); flickGap = Int((fps / t.d("combat.flick.perS")).rounded())
        exButtons = Int(t.d("combat.flick.ex.buttons")); exButtonDmg = t.d("combat.flick.ex.damage")
        exButtonSpeed = t.d("combat.flick.ex.speedPtS"); exButtonSpread = t.d("combat.flick.ex.spreadDeg")
        exTap = f(t.d("combat.exTapS"))
        ppGap = Int((fps / t.d("combat.pepper.perS")).rounded())
        ppMag = Int((t.d("combat.pepper.magazineS") * t.d("combat.pepper.perS")).rounded())
        ppPellets = Int(t.d("combat.pepper.pellets")); ppDmg = t.d("combat.pepper.damage")
        ppFan = t.d("combat.pepper.fanDeg"); ppSpeed = t.d("combat.pepper.speedPtS"); ppRange = t.d("combat.pepper.rangePt")
        ppClose = t.d("combat.pepper.closePt"); ppFar = t.d("combat.pepper.farFrac"); ppRadius = t.d("combat.pepper.radiusPt")
        ppRefill = t.d("combat.pepper.refillFrac"); ppBossMult = t.d("combat.pepper.bossMult"); ppHome = t.d("combat.pepper.homeMult")
        func steps(_ key: String) -> [Double] { t["combat.pepper.levels." + key].list.compactMap(\.num) }
        gunCogs = steps("cogs").map { Int($0) }; gunBonus = steps("damage"); gunBossBonus = steps("bossDamage")
        precondition(!gunCogs.isEmpty && gunCogs.count == gunBonus.count && gunCogs.count == gunBossBonus.count, "combat.pepper.levels")
        cloudDmg = t.d("combat.pepper.cloud.damage"); cloudW = t.d("combat.pepper.cloud.widthPt")
        cloudH = t.d("combat.pepper.cloud.heightPt"); cloudStall = t.d("combat.pepper.cloud.stallS")
        cloudLife = t.d("combat.pepper.cloud.lifeS"); cubeDmg = t.d("combat.cube.damage")

        aimSnap = t.d("aim.snapDeg"); aimCone = t.d("aim.upConeDeg"); aimMinStick = t.d("aim.minStick")
        autoCone = t.d("aim.auto.coneDeg"); autoRange = t.d("aim.auto.rangeKL")
        cardMin = f(t.d("combat.crackle.cards.minPressS")); sneezeF = f(t.d("combat.sack.sneeze.s"))
        scaleF = f(t.d("scaleMoment.holdS")); scaleEase = f(t.d("scaleMoment.easeS")); scaleZoom = t.d("scaleMoment.zoom")
        camLockBlend = dt / t.d("combat.crackle.camLockEaseS")
        shakeHurt = t.d("fx.shake.hurtPt"); shakeKill = t.d("fx.shake.killPt"); shakeFrames = Int(t.d("fx.shake.frames"))
    }
}
