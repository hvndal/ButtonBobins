/// Level 3, Toast of the Town: the counter, then Ol' Crackle in three phases.
enum Level03 {
    static let def = LevelDef(id: 3, built: true, music: "act-i-kitchen-foxtrot",
                              families: [PathBunnyKinds.all, StovePropKinds.all, CrackleKinds.all],
                              titleCardKey: "card.crackle", bossKey: "char.crackle", freedArt: "crackle_freed_card",
                              hushOff: true,            // the fight and the pursuit are the pressure
                              endlessAmmo: true,        // the Pocket gun lasts the level
                              exitCard: .cut,           // the grey stripe on Mother
                              replayFromTitle: true)
}
