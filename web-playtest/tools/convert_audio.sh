#!/usr/bin/env bash
# Convert the audio the playtest uses to MP3 (Level 1 plus the Headbutt and Purr sounds) for the browser playtest.
# MP3 plays in every Chromium build and in Safari, and loads over file://.
# usage: bash web-playtest/tools/convert_audio.sh   (needs ffmpeg)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
OUT="$ROOT/web-playtest/assets"
mkdir -p "$OUT/sfx" "$OUT/music"

SFX=(kitten-jump throw pounce-land swap-brothers flutter-hover rider-hit tumble-fall
     cog-pickup night-light-checkpoint respawn-night-light dust-bunny-wheeze moth-whirr-loop
     colour-returns lost-ribbon-found old-tock-chime hush-wave-loop steps-wood-loop
     steps-fabric-loop ui-tap menu-open menu-back bobbin-happy-chirp button-triumph
     bobbin-bark button-bark boss-telegraph unlock-door
     headbutt-dash purr-dash purr-meter-full scissor-crunch)
for n in "${SFX[@]}"; do
  src="$ROOT/Audio/SFX/$n.caf"
  ffmpeg -y -loglevel error -i "$src" -codec:a libmp3lame -q:a 4 "$OUT/sfx/$n.mp3"
done

ffmpeg -y -loglevel error -i "$ROOT/Audio/Music/M2-act-i-kitchen-foxtrot.m4a" -codec:a libmp3lame -q:a 4 "$OUT/music/act-i-kitchen-foxtrot.mp3"
ffmpeg -y -loglevel error -i "$ROOT/Audio/Music/J1-level-clear-jingle.m4a" -codec:a libmp3lame -q:a 4 "$OUT/music/level-clear-jingle.mp3"
ffmpeg -y -loglevel error -i "$ROOT/Audio/Music/J2-retry-jingle.m4a" -codec:a libmp3lame -q:a 4 "$OUT/music/retry-jingle.mp3"
ffmpeg -y -loglevel error -i "$ROOT/Audio/Music/M7-the-hush-ambient-loop.m4a" -codec:a libmp3lame -q:a 4 "$OUT/music/the-hush-ambient-loop.mp3"
echo "converted ${#SFX[@]} sfx and 4 music tracks into $OUT"
du -sh "$OUT"
