import SpriteKit
import UIKit

/// Shots, sneeze clouds, the muzzle flash, impacts, dust, puffs and pickup stars. All drawings are in packs/hero.
extension GameScene {

    /// A picture with its own origin (x0, x1, y0, y1 of its art entry) put on a point, turned and scaled about it.
    /// Use a key only with this, never with `place`: it moves the node's anchor.
    @discardableResult
    func placed(_ key: String, _ name: String, x: Double, y: Double, z: CGFloat, rotation: Double = 0, flip: Bool = false,
                scale: Double = 1, stretch: Double = 1, alpha: CGFloat = 1) -> SKSpriteNode {
        let a = assets.art(name), w = max(0.001, a.x1 - a.x0), h = max(0.001, a.y1 - a.y0)
        let n = place(key, a.texture, world, x: x, y: y, w: w * scale, h: h * scale, z: z, alpha: alpha, flip: flip, rotation: rotation)
        n.anchorPoint = CGPoint(x: -a.x0 / w, y: -a.y0 / h)
        n.yScale = CGFloat(stretch)
        n.xScale *= CGFloat(2 - stretch)
        return n
    }

    /// Plays drawings of one size once, then goes.
    private func flipbook(_ names: [String], x: Double, y: Double, z: CGFloat, each: Double = 1 / 24, scale: Double = 1, rotation: Double = 0) {
        guard let first = names.first else { return }
        let a = assets.art(first), textures = names.map { assets.art($0).texture }
        let n = SKSpriteNode(texture: a.texture, size: CGSize(width: (a.x1 - a.x0) * scale, height: (a.y1 - a.y0) * scale))
        n.position = CGPoint(x: x, y: y)
        n.zPosition = z
        n.zRotation = CGFloat(rotation)
        world.addChild(n)
        n.run(.sequence([.animate(with: textures, timePerFrame: each, resize: false, restore: false), .fadeOut(withDuration: each), .removeFromParent()]))
    }

    func drawShots() {
        let p = game.p, since = game.frame - p.muzzleF
        // A shot backward on the run leaves from where the simulation says: the drawn gun points the other way.
        let muzzle: CGPoint? = p.aimSide == p.facing || abs(p.vx) < 1e-6 ? spots["muzzle"] : nil
        // How far the drawn muzzle is from where the last shot really began. The simulation does not know the drawing.
        if since >= 0 && marks["shot"] != p.muzzleF {
            marks["shot"] = p.muzzleF
            let x = p.muzzleX - cos(p.aimRel) * p.aimSide * 0.3, y = p.muzzleY - sin(p.aimRel) * 0.3
            spots["shift"] = muzzle.map { CGPoint(x: Double($0.x) - x, y: Double($0.y) - y) }
        }
        let shift = spots["shift"] ?? .zero, ease = t.d("render.hero.shotEaseFrames")
        for (i, s) in game.shots.enumerated() {
            let u = max(0, 1 - Double(game.frame - s.born) / ease)
            if s.kind == .crossbow || s.kind == .splinter { drawBolt(i, s, dx: Double(shift.x) * u, dy: Double(shift.y) * u); continue }
            // At gun level 1 the pellet has the trail of the next one, smaller: a bare dot is lost on the painted wall.
            let first = s.kind == .pepper && s.level == 1
            let name = s.kind == .pepper ? "shot_pepper_\(first ? 2 : s.level)" : "shot_\(s.kind.rawValue)_\(1 + (game.frame - s.born) / 4 % 4)"
            placed("shot\(i)", name, x: s.x + Double(shift.x) * u, y: s.y + Double(shift.y) * u, z: 24, rotation: atan2(s.vy, s.vx), scale: first ? 0.75 : 1)
        }

        for (i, c) in game.clouds.enumerated() {
            let life = max(1, t.d("combat.pepper.cloud.lifeS") * game.k.fps)
            let k = max(0, Double(c.until - game.frame) / life)
            let two = settings.reduceShake ? 0 : Int(game.simT * t.d("render.hero.twosHz")) % 2
            let a = assets.art("fx_cloud_1")
            placed("cloud\(i)", "fx_cloud_\(1 + two)", x: (c.x0 + c.x1) / 2, y: (c.y0 + c.y1) / 2, z: 23,
                   scale: (c.x1 - c.x0) / max(0.01, a.x1 - a.x0) * (1.1 - 0.15 * k), alpha: CGFloat(min(1, 2 * k)))
        }

        let frames = Int(t.d("fx.muzzle.frames"))
        let last = game.shots.last { $0.born == p.muzzleF }
        if since >= 0 && since < frames && !settings.reduceFlashing {
            let level = last?.level ?? 1, bolt = last?.kind == .crossbow || last?.kind == .splinter
            let gun = !bolt && (game.gunAmmo != nil || last?.kind == .pepper)
            let name = gun ? "muzzle_pepper_\(level)" : (since < frames / 2 ? "muzzle_flick_2" : "muzzle_flick_1")
            let at = muzzle ?? CGPoint(x: p.muzzleX, y: p.muzzleY)
            placed("muzzle", name, x: Double(at.x), y: Double(at.y), z: 24.5, rotation: atan2(sin(p.aimRel), cos(p.aimRel) * p.aimSide),
                   scale: 1 - 0.35 * Double(since) / Double(frames))
        }

        if p.dustF > 0 && marks["dust"] != p.dustF { marks["dust"] = p.dustF; spots["dust"] = CGPoint(x: p.x, y: p.y) }
        let du = Double(game.frame - p.dustF) / game.k.fps / t.d("render.hero.dustS")
        if !settings.reduceShake && du >= 0 && du < 1, let at = spots["dust"] {
            placed("dust", "fx_dust_\(1 + Int(du * 4))", x: Double(at.x), y: Double(at.y), z: 19, scale: 0.6)
        }
    }

    /// Where a shot ended: a star on an enemy, a broken button or a pinch of pepper on a wall.
    func impact(_ kind: Shot.Kind, _ x: Double, _ y: Double, on: Bool, kill: Bool) {
        // Five pellets of one volley make one star, the rest a puff.
        let crowded = kind == .pepper && game.frame - (marks["impact"] ?? -99) < 4 && !kill
        if on && !crowded {
            marks["impact"] = game.frame
            let star = kill ? 3 : (kind == .pepper ? 2 : 1)
            let names = settings.reduceFlashing ? ["fx_hit_4"] : ["fx_hit_\(star)", "fx_hit_4"]
            flipbook(names, x: x, y: y, z: 25, each: 1 / 15, scale: kill ? 0.9 : (kind == .pepper ? 0.6 : 0.75))
        } else if kind == .crossbow || kind == .splinter {
            flipbook(["fx_puff"], x: x, y: y, z: 25, each: 1 / 12, scale: 0.9)
        } else if kind == .pepper {
            flipbook(["fx_puff_pepper"], x: x, y: y, z: 25, each: 1 / 12, scale: 0.7)
        } else if !on {
            flipbook(["fx_break_\(kind.rawValue)_1", "fx_break_\(kind.rawValue)_2"], x: x, y: y, z: 25, each: 1 / 15)
        }
    }

    func burst(_ x: Double, _ y: Double, pepper: Bool, big: Bool) {
        let n = pepper ? 9 : 4, reach = (pepper ? 1.7 : 0.7) * (big ? 1.7 : 1), time = pepper ? 0.5 : 0.3
        let a = assets.art(pepper ? "fx_puff_pepper" : "fx_puff")
        for k in 0..<n {
            let way = .pi * (Double(k) + 0.5) / Double(n), size = 0.8 + 0.25 * Double(k % 3)
            let puff = SKSpriteNode(texture: a.texture, size: CGSize(width: (a.x1 - a.x0) * size, height: (a.y1 - a.y0) * size))
            puff.position = CGPoint(x: x, y: y)
            puff.zPosition = 26
            puff.zRotation = CGFloat(k) * 0.9
            world.addChild(puff)
            let move = SKAction.moveBy(x: cos(way) * reach, y: sin(way) * reach * 0.8, duration: time)
            move.timingMode = .easeOut
            puff.run(.sequence([.group([move, .sequence([.wait(forDuration: time * 0.5), .fadeOut(withDuration: time * 0.5)])]), .removeFromParent()]))
        }
    }

    /// A cog taken: a gold star that opens into a ring of sparks.
    func ring(_ x: Double, _ y: Double) {
        flipbook(settings.reduceFlashing ? ["fx_collect_4"] : ["fx_collect_1", "fx_collect_2", "fx_collect_3", "fx_collect_4"],
                 x: x, y: y, z: 16, each: 1 / 15, scale: 1.2)
    }
}
