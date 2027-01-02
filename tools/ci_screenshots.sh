#!/bin/bash
# Installs the Debug build on a simulator and photographs the game through the DEBUG launch arguments
# (ButtonBobbin/Game/DebugLaunch.swift). usage: tools/ci_screenshots.sh <path to ButtonBobbin.app> <out dir>
set -u
APP="$1"; OUT="$2"; ID=com.hermanify.buttonbobbin
mkdir -p "$OUT"
cp web-playtest/tests/route1.json "$APP/route1.json"   # only in this test copy of the app

pick() { xcrun simctl list devices available -j | python3 -c "
import json,sys
ds=[d for r,l in json.load(sys.stdin)['devices'].items() if 'iOS' in r for d in l if d['name'].startswith('$1')]
print(ds[-1]['udid'] if ds else '')"; }

shoot() { # udid name seconds args...
  local udid="$1" name="$2" wait="$3"; shift 3
  xcrun simctl terminate "$udid" $ID >/dev/null 2>&1
  xcrun simctl launch "$udid" $ID "$@" >/dev/null || { echo "launch failed: $name"; return; }
  sleep "$wait"
  xcrun simctl io "$udid" screenshot "$OUT/$name.png" >/dev/null 2>&1
  # the app must still be alive
  xcrun simctl spawn "$udid" launchctl list | grep -q $ID || echo "NOT RUNNING after $name" | tee -a "$OUT/crashes.txt"
}

device() { # udid
  xcrun simctl boot "$1"; xcrun simctl bootstatus "$1" -b >/dev/null
  xcrun simctl install "$1" "$APP"
  # the first launch after install is slow
  xcrun simctl launch "$1" $ID >/dev/null; sleep 20
}

PHONE=$(pick "iPhone 16")
device "$PHONE"
shoot "$PHONE" 01-title 5
shoot "$PHONE" 02-levels 5 -bbScreen levels
shoot "$PHONE" 03-options 5 -bbScreen options
shoot "$PHONE" 04-opening 7 -bbLevel 1 -bbOpening
for step in 1 540 1500 3900 7080 9240 11580 17100 17520 18660 20400 24540 28560 30200; do
  shoot "$PHONE" "play-$(printf %05d $step)" 5 -bbLevel 1 -bbReplay $step -bbStay
done
shoot "$PHONE" 20-film-off 5 -bbLevel 1 -bbReplay 7080 -bbStay -bbFilm off
shoot "$PHONE" 21-film-full 5 -bbLevel 1 -bbReplay 7080 -bbStay -bbFilm full
shoot "$PHONE" 22-live 8 -bbLevel 1 -bbReplay 1500
shoot "$PHONE" 23-japanese 5 -bbScreen options -AppleLanguages "(ja)"
shoot "$PHONE" 30-results 14 -bbLevel 1 -bbReplay 32600
xcrun simctl shutdown "$PHONE"

PAD=$(pick "iPad")
if [ -n "$PAD" ]; then
  device "$PAD"
  shoot "$PAD" 40-ipad-title 6
  shoot "$PAD" 41-ipad-play 6 -bbLevel 1 -bbReplay 17520 -bbStay
  xcrun simctl shutdown "$PAD"
fi

cp ~/Library/Logs/DiagnosticReports/ButtonBobbin*.ips "$OUT/" 2>/dev/null
for f in "$OUT"/*.png; do sips -Z 1400 "$f" >/dev/null; done
ls -la "$OUT"
