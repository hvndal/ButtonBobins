#!/bin/bash
# Installs the Debug build on a simulator and photographs the game through the DEBUG launch arguments
# (ButtonBobbin/Game/DebugLaunch.swift). usage: tools/ci_screenshots.sh <path to ButtonBobbin.app> <out dir>
set -u
APP="$1"; OUT="$2"; ID=com.hermanify.buttonbobbin
mkdir -p "$OUT"
cp web-playtest/tests/route*.json "$APP/"   # only in this test copy of the app

pick() { xcrun simctl list devices available -j | python3 -c "
import json,sys
ds=[d for r,l in json.load(sys.stdin)['devices'].items() if 'iOS' in r for d in l if d['name'].startswith('$1')]
print(ds[-1]['udid'] if ds else '')"; }

shoot() { # udid name seconds args...
  local udid="$1" name="$2" wait="$3"; shift 3
  xcrun simctl terminate "$udid" $ID >/dev/null 2>&1
  local data; data=$(xcrun simctl get_app_container "$udid" $ID data)
  rm -f "$data/Documents/bb-ready"
  xcrun simctl launch "$udid" $ID "$@" >/dev/null || { echo "launch failed: $name"; return; }
  # wait for the app to say the screen is up (a replay can take a while to reach its step), then let it settle
  local n=0
  until [ -f "$data/Documents/bb-ready" ] || [ $n -ge 120 ]; do sleep 1; n=$((n+1)); done
  [ $n -ge 120 ] && echo "NOT READY: $name" | tee -a "$OUT/crashes.txt"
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
shoot "$PHONE" 01-title 2
shoot "$PHONE" 02-levels 2 -bbScreen levels
shoot "$PHONE" 03-options 2 -bbScreen options
shoot "$PHONE" 04-opening 6 -bbLevel 1 -bbOpening
# 11239 a moth swoop, 15540 the second bowl, 21184 the scale card, 30320 the Old Sack rips, 32740 freed, 33028 the sneeze
for step in 1 540 1500 3900 7080 9240 11239 11580 15540 17100 17520 18660 20400 21184 24540 28560 30320 32740 33028; do
  shoot "$PHONE" "play-$(printf %05d $step)" 2 -bbLevel 1 -bbReplay $step -bbStay
done
shoot "$PHONE" 20-film-off 2 -bbLevel 1 -bbReplay 7080 -bbStay -bbFilm off
shoot "$PHONE" 21-film-full 2 -bbLevel 1 -bbReplay 7080 -bbStay -bbFilm full
shoot "$PHONE" 22-live 5 -bbLevel 1 -bbReplay 1500
# shots of a level or package live in their own files: one a line, "name seconds arguments..."
for list in tools/shots/*.txt; do
  [ -f "$list" ] || continue
  while read -r name wait rest <&3; do
    case "$name" in ''|'#'*) continue;; esac
    # shellcheck disable=SC2086
    shoot "$PHONE" "$name" "$wait" $rest
  done 3< "$list"
done
shoot "$PHONE" 23-japanese 2 -bbScreen options -AppleLanguages "(ja)"
shoot "$PHONE" 30-results 14 -bbLevel 1 -bbReplay 32600
xcrun simctl shutdown "$PHONE"

# an iOS 18 iPad if there is one: newer systems letterbox a landscape-only app on an upright iPad
xcrun simctl list runtimes
PAD=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
m=json.load(sys.stdin)['devices']
for want in ('iOS-18','iOS'):
    ds=[d for r,l in sorted(m.items()) if want in r for d in l if d['name'].startswith('iPad')]
    if ds: print(ds[-1]['udid']); break
")
if [ -n "$PAD" ]; then
  device "$PAD"
  shoot "$PAD" 40-ipad-title 4 -bbLandscape
  shoot "$PAD" 41-ipad-play 4 -bbLandscape -bbLevel 1 -bbReplay 17520 -bbStay
  xcrun simctl shutdown "$PAD"
fi

cp ~/Library/Logs/DiagnosticReports/ButtonBobbin*.ips "$OUT/" 2>/dev/null
# the iPad simulator stays upright, so its landscape picture is stored on its side
for f in "$OUT"/4*-ipad-*.png; do [ "$(sips -g pixelHeight "$f" | awk 'END{print $2}')" -gt "$(sips -g pixelWidth "$f" | awk 'END{print $2}')" ] && sips -r 270 "$f" >/dev/null; done
for f in "$OUT"/*.png; do sips -Z 1400 "$f" >/dev/null; done
ls -la "$OUT"
