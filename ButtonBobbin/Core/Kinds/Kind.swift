import Foundation

/// The name of an entity kind, as the level JSON spells it ("k"). Each family file adds its own names in an extension.
struct Kind: RawRepresentable, Hashable, Sendable { let rawValue: String }

/// How one kind behaves. Everything a kind does is here or in its family file: the engine never names a kind, apart
/// from counting cogs and ribbons. Hooks left out do nothing.
final class KindDef: Sendable {
    typealias Hook = @Sendable (Game, Entity) -> Void

    let kind: Kind
    /// Holds the pair up and blocks it.
    let solid: Bool
    /// Gets the dark halo of Hazard Outlines.
    let hazard: Bool
    /// How much harder the screen shakes when it pops.
    let killShake: Double
    /// A boss or mid-boss: the gun's level adds less against it (combat.pepper.levels.bossDamage).
    let boss: Bool
    /// Safe to stand on for good: a fall puts the pair back on the last such stand. No for what moves, tips or falls.
    let steady: Bool
    /// The Headbutt Dash breaks it, and what happens then (it is already hidden).
    let smashable: Bool
    let onSmash: Hook?
    /// Once, when the level is built. Must not rely on entities later in the list.
    let make: Hook?
    /// Every step it is not hidden, before the pair moves.
    let step: Hook?
    /// The pair's box overlaps it (Int: its place in `ents`). Call `hit()` to hurt.
    let touch: (@Sendable (Game, Entity, Int) -> Void)?
    /// It can be pounced on right now, and what a pounce does.
    let isCoral: (@Sendable (Entity) -> Bool)?
    let onPounce: Hook?
    /// Hurt and popped. String: by what ("pepper", "flick", "cube", "headbutt", "purr-dash", "ex").
    let onDamage: (@Sendable (Game, Entity, String) -> Void)?
    let onKill: (@Sendable (Game, Entity, String) -> Void)?
    /// A sneeze cloud reached it: true if that was all it did.
    let onSneeze: (@Sendable (Game, Entity) -> Bool)?
    /// A crossbow bolt stuck in this solid.
    let onBolt: (@Sendable (Game, Entity, Shot) -> Void)?
    /// A deed done to it that did not open it: "dash", "rise", "toss", "gun:<id>", "carry:<what>". True if it answered (a shot ends there).
    let onStrike: (@Sendable (Game, Entity, String) -> Bool)?
    /// Its `opensBy` came true. Left out: it is gone. Also called after a restart if it was open already.
    let onOpen: Hook?
    /// Moves the pair each step while it hangs on this (Holds.swift: `grab`, `letGo`, ropes, zip lines).
    let hold: (@Sendable (Game, Entity, HoldInput) -> Void)?
    /// Its `appearsBy` or `inPhase` came true.
    let onShow: Hook?

    init(_ kind: Kind, solid: Bool = false, hazard: Bool = false, killShake: Double = 1, boss: Bool = false, steady: Bool = true, smashable: Bool = false, onSmash: Hook? = nil,
         make: Hook? = nil, step: Hook? = nil,
         touch: (@Sendable (Game, Entity, Int) -> Void)? = nil, isCoral: (@Sendable (Entity) -> Bool)? = nil, onPounce: Hook? = nil,
         onDamage: (@Sendable (Game, Entity, String) -> Void)? = nil, onKill: (@Sendable (Game, Entity, String) -> Void)? = nil,
         onSneeze: (@Sendable (Game, Entity) -> Bool)? = nil, onBolt: (@Sendable (Game, Entity, Shot) -> Void)? = nil,
         onStrike: (@Sendable (Game, Entity, String) -> Bool)? = nil, onOpen: Hook? = nil, onShow: Hook? = nil,
         hold: (@Sendable (Game, Entity, HoldInput) -> Void)? = nil) {
        self.kind = kind; self.solid = solid; self.hazard = hazard; self.killShake = killShake; self.boss = boss
        self.smashable = smashable; self.onSmash = onSmash; self.onBolt = onBolt; self.steady = steady
        self.onStrike = onStrike; self.onOpen = onOpen; self.onShow = onShow; self.hold = hold
        self.make = make; self.step = step; self.touch = touch; self.isCoral = isCoral; self.onPounce = onPounce
        self.onDamage = onDamage; self.onKill = onKill; self.onSneeze = onSneeze
    }
}
