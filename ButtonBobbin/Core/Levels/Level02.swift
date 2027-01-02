/// Level 2, Sink or Swim: a Climb up the plate rack and the tiled wall, to the Ladle at the tap.
enum Level02 {
    static let def = LevelDef(id: 2, built: true, music: "act-i-kitchen-foxtrot",
                              families: [SinkRackKinds.all, PathBunnyKinds.all, SinkFoeKinds.all, SinkZoneKinds.all, LadleKinds.all],
                              givesPocket: ["crossbow"],
                              titleCardKey: "card.sink", bossKey: "char.ladle", freedArt: "ladle_freed",
                              hushOff: true,            // the rising suds are this level's Hush
                              climb: true, clearMinY: 30)
}
