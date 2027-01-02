/// The Toothpick Crossbow (Level 2 on): one bolt at a time, straight through several enemies.
extension Game {

    private func bow(_ p: String) -> Double { k.raw.d("combat.crossbow." + p) }

    var crossbowMagazine: Double { (bow("magazineS") * bow("perS")).rounded() }

    func fireCrossbow(_ ammo: Double, _ aim: Aim) {
        fireAt = frame + Int((k.fps / bow("perS")).rounded())
        spawnShot(.crossbow, aim, bow("speedPtS"), bow("damage"), bow("rangePt") / bow("speedPtS"), bow("radiusPt"), pierce: Int(bow("pierce")))
        let left = level.endlessAmmo ? ammo : ammo - 1
        gunAmmo = left > 0 ? left : nil
        sfx("crossbow-shot")
        p.recoilF = frame
    }

    /// The EX: one thick bolt through everything in its line.
    func splinterBolt(_ aim: Aim) {
        spawnShot(.splinter, aim, bow("ex.speedPtS"), bow("ex.damage"), bow("rangePt") / bow("ex.speedPtS"), bow("radiusPt") * 1.4, pierce: 999)
        sfx("crossbow-shot")
    }
}
