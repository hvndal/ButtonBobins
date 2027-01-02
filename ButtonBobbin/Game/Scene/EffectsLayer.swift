import SpriteKit
import UIKit

/// Shots, sneeze clouds, the muzzle flash, dust, puffs and rings.
extension GameScene {

    func drawShots() {
        for (i, s) in game.shots.enumerated() {
            if s.kind == .crossbow || s.kind == .splinter { drawBolt(i, s); continue }
            let color: UIColor = s.kind == .pepper ? Ink.rgb(0x5a3a2a) : (s.kind == .button ? Ink.gold : Ink.rgb(0xffe9c4))
            let r = max(s.r, 0.07) * (s.kind == .flick ? 1.1 : 1)
            place("shot\(i)", assets.disc("shot." + s.kind.rawValue, fill: color), world, x: s.x, y: s.y, w: r * 2.2, h: r * 2.2, z: 24)
        }
        for (i, c) in game.clouds.enumerated() {
            let life = max(1, t.d("combat.pepper.cloud.lifeS") * game.k.fps)
            let k = max(0, Double(c.until - game.frame) / life)
            let cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2, r = (c.x1 - c.x0) * 0.25
            for n in 0..<5 {
                let a = Double(n) * 1.26 + (settings.reduceShake ? 0 : Double(game.frame) * 0.05)
                place("cloud\(i).\(n)", assets.disc("cloud", fill: Ink.rgb(0xd9b98a), ink: 0.06), world,
                      x: cx + cos(a) * r, y: cy + sin(a) * r * 0.9, w: r * 1.6, h: r * 1.6, z: 23, alpha: CGFloat(0.35 + 0.5 * k))
            }
        }
        let mf = game.frame - game.p.muzzleF, frames = Int(t.d("fx.muzzle.frames"))
        if mf >= 0 && mf < frames {
            let mu = 1 - Double(mf) / Double(frames), r = t.d("fx.muzzle.radiusKL") * (0.55 + 0.45 * mu)
            let a = assets.art(mf < frames / 2 ? "muzzle_2" : "muzzle_1")
            place("muzzle", a.texture, world, x: game.p.muzzleX, y: game.p.muzzleY, w: r * 2, h: r * 2, z: 24, flip: game.p.facing < 0)
        }
        let dust = game.frame - game.p.dustF, df = Int(t.d("fx.dust.frames"))
        if !settings.reduceShake && dust >= 0 && dust < df {
            let du = 1 - Double(dust) / Double(df)
            for j in 0..<5 {
                let an = Double(j) / 5 * 2 * .pi + Double(dust) * 0.35, rr = (0.12 + 0.55 * (1 - du)) * 0.8 + 0.06
                let s = 2 * (0.05 + 0.06 * (1 - du))
                place("dust\(j)", assets.disc("dust", fill: Ink.rgb(0xd9c9a8), ink: 0.1), world,
                      x: game.p.x + cos(an) * rr, y: game.p.y + 0.05 + abs(sin(an)) * rr * 0.45, w: s, h: s, z: 19, alpha: CGFloat(du * 0.85))
            }
        }
    }

    func burst(_ x: Double, _ y: Double, pepper: Bool, big: Bool) {
        let n = pepper ? 9 : 4, reach = (pepper ? 1.7 : 0.7) * (big ? 1.7 : 1)
        let texture = assets.disc(pepper ? "puffP" : "puff", fill: Ink.rgb(pepper ? 0xd8c9ee : 0xc9b6e4), ink: 0.1)
        for k in 0..<n {
            let a = .pi * (Double(k) + 0.5) / Double(n)
            let puff = SKSpriteNode(texture: texture, size: CGSize(width: 0.3, height: 0.3))
            puff.position = CGPoint(x: x, y: y)
            puff.zPosition = 26
            world.addChild(puff)
            let move = SKAction.moveBy(x: cos(a) * reach, y: sin(a) * reach * 0.8, duration: pepper ? 0.5 : 0.3)
            move.timingMode = .easeOut
            puff.run(.sequence([.group([move, .fadeOut(withDuration: pepper ? 0.5 : 0.3)]), .removeFromParent()]))
        }
    }

    func ring(_ x: Double, _ y: Double) {
        let r = SKSpriteNode(texture: assets.disc("cogring", fill: Ink.rgb(0xffd27a, 0.35), ink: 0), size: CGSize(width: 1, height: 1))
        r.position = CGPoint(x: x, y: y)
        r.zPosition = 16
        world.addChild(r)
        let grow = settings.reduceFlashing ? SKAction.wait(forDuration: 0.4) : SKAction.scale(to: 2.4, duration: 0.4)
        r.run(.sequence([.group([grow, .fadeOut(withDuration: 0.4)]), .removeFromParent()]))
    }
}
