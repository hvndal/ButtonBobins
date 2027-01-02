import SpriteKit
import AVFoundation

/// Music and sfx. Track ids mirror `web-playtest/levels-meta.js` and docs/art-and-audio.md;
/// files live in Audio/Music and Audio/SFX (converted by tools/convert_audio.sh). Missing
/// files are skipped silently so the game runs before the audio pass lands.
@MainActor
final class AudioManager {
    static let shared = AudioManager()
    private var musicNode: SKAudioNode?
    private var currentTrack = ""

    func playMusic(_ track: String, in scene: SKScene) {
        guard track != currentTrack else { return }
        currentTrack = track
        musicNode?.removeFromParent()
        guard let url = Bundle.main.url(forResource: track, withExtension: "mp3") else { return }
        let node = SKAudioNode(url: url)
        node.isPositional = false
        node.autoplayLoop = true
        scene.addChild(node)
        musicNode = node
    }

    func stopMusic() {
        musicNode?.removeFromParent()
        musicNode = nil
        currentTrack = ""
    }

    func playSfx(_ name: String, in scene: SKScene) {
        guard Bundle.main.url(forResource: name, withExtension: "mp3") != nil else { return }
        scene.run(SKAction.playSoundFileNamed(name + ".mp3", waitForCompletion: false))
    }
}
