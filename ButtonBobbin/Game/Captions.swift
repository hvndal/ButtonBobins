/// Sound captions: the catalog key for each effect (game.js SFX_CAPTION).
enum Captions {
    static func key(_ sfx: String) -> String? { table[sfx] }
    /// The sounds that announce an attack.
    static func warns(_ sfx: String) -> Bool { warnings.contains(sfx) }

    private static let warnings: Set<String> = ["boss-telegraph", "tap-open", "toast-mortar", "cord-whip", "burner-on", "crumb-tray"]

    private static let table: [String: String] = [
        "kitten-jump": "caption.sfx.jump", "throw": "caption.sfx.throw", "pounce-land": "caption.sfx.land",
        "swap-brothers": "caption.sfx.swap", "flutter-hover": "caption.sfx.flutter", "rider-hit": "caption.sfx.rider_hit",
        "cog-pickup": "caption.sfx.cog", "night-light-checkpoint": "caption.sfx.night_light",
        "respawn-night-light": "caption.sfx.respawn", "dust-bunny-wheeze": "caption.sfx.bunny_wheeze",
        "moth-whirr-loop": "caption.sfx.moth", "lost-ribbon-found": "caption.sfx.ribbon", "hush-wave-loop": "caption.hush",
        "bobbin-happy-chirp": "caption.sfx.chirp", "button-triumph": "caption.sfx.triumph", "unlock-door": "caption.sfx.door",
        "headbutt-dash": "caption.sfx.headbutt", "purr-meter-full": "caption.sfx.purr_full", "purr-dash": "caption.sfx.purr_dash",
        "bobbin-bark": "caption.sfx.refuse", "flick-shot": "caption.sfx.flick", "pepper-shot": "caption.sfx.pepper",
        "sneeze-cloud": "caption.sfx.sneeze", "enemy-pop": "caption.sfx.pop", "gun-wake": "caption.sfx.wake",
        "cup-ring": "caption.sfx.ring", "boss-telegraph": "caption.boss_warning", "scissor-crunch": "caption.sfx.smash",
        "crossbow-shot": "caption.sfx.crossbow", "peg-lodge": "caption.sfx.peg", "jet-sweep": "caption.sfx.jet",
        "splash-bounce": "caption.sfx.splash", "bubble-lift": "caption.sfx.bubble", "tile-crack": "caption.sfx.tile",
        "ladle-bell": "caption.sfx.ladle", "suds-fling": "caption.sfx.fling", "tap-open": "caption.sfx.tap",
        "toast-mortar": "caption.sfx.mortar", "caramel-jam": "caption.sfx.jam", "cord-whip": "caption.sfx.whip",
        "burner-on": "caption.sfx.burner", "egg-cup-spring": "caption.sfx.eggcup", "crumb-tray": "caption.sfx.tray",
        "toaster-ding": "caption.sfx.ding",
    ]
}
