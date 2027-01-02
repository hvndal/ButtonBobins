import AVFoundation

/// Music and sound effects, from the browser build's MP3s. A missing file or a device with no audio is silent.
@MainActor
final class AudioManager {
    static let shared = AudioManager()

    var musicOn = true { didSet { music?.volume = musicOn ? 0.6 : 0 } }
    var sfxOn = true

    private var music: AVAudioPlayer?
    private var track = ""
    private var loopTrack = ""
    private var voices: [String: [AVAudioPlayer]] = [:]

    private init() {
        // Ambient: obeys the ring/silent switch and mixes with the player's own music.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        try? AVAudioSession.sharedInstance().setActive(true)
    }

    private func player(_ name: String) -> AVAudioPlayer? {
        guard let url = Assets.url("audio/\(name).mp3") else { return nil }
        return try? AVAudioPlayer(contentsOf: url)
    }

    func playMusic(_ name: String, loop: Bool) {
        if name == track, music?.isPlaying == true { return }
        music?.stop()
        track = name
        if loop { loopTrack = name }
        music = player(name)
        music?.numberOfLoops = loop ? -1 : 0
        music?.volume = musicOn ? 0.6 : 0
        music?.play()
    }

    /// A one-off cue (the retry jingle after a fall) hands back to the level's loop when it ends.
    /// The clear jingle is not followed by anything.
    func resumeAfterJingle() {
        if track == "retry-jingle", music?.isPlaying == false, !loopTrack.isEmpty { playMusic(loopTrack, loop: true) }
    }

    func pauseMusic(_ paused: Bool) {
        if paused { music?.pause() } else { music?.play() }
    }

    func stopMusic() {
        music?.stop()
        music = nil
        track = ""
    }

    /// Up to two voices a sound, like the browser build, so rapid shots do not pile up.
    func playSfx(_ name: String) {
        guard sfxOn else { return }
        var list = voices[name] ?? []
        if let free = list.first(where: { !$0.isPlaying }) { free.currentTime = 0; free.play(); return }
        if list.count < 2, let p = player(name) {
            p.play()
            list.append(p)
            voices[name] = list
        } else if let first = list.first {
            first.currentTime = 0
            first.play()
        }
    }
}
