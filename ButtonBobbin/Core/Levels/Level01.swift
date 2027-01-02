/// Level 1, The Shelf.
enum Level01 {
    static let def = LevelDef(id: 1, built: true, music: "act-i-kitchen-foxtrot",
                              families: [DustBunnyKinds.all, MothKinds.all, CounterPropKinds.all, TeaSetKinds.all, TeapotKinds.all,
                                         LockRoomKinds.all, OldSackKinds.all],
                              paintedOpening: true,
                              // The refill sleeper at the Old Sack's light.
                              refillLights: [4],
                              // Level 2 cleared: the third ribbon is reachable.
                              flagsIfCleared: [2: "spiceRack"],
                              givesPocket: ["pepper"],
                              titleCardKey: "card.shelf", bossKey: "char.sack", freedArt: "sack_freed")
}
