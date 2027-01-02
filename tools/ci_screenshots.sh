#!/bin/bash
# Installs the Debug build on a simulator and photographs the game through the DEBUG launch arguments
# (ButtonBobbin/Game/DebugLaunch.swift). usage: tools/ci_screenshots.sh <path to ButtonBobbin.app> <out dir> <part>
# The shots of a part are in tools/shots/<part>.txt, one a line: "name seconds arguments...". The part "ipad" is taken on
# an iPad, every other one on an iPhone. CI runs the parts side by side (.github/workflows/ios-build.yml).
set -u
APP="$1"; OUT="$2"; PART="$3"; ID=com.hermanify.buttonbobbin
mkdir -p "$OUT"
trap 'cp ~/Library/Logs/DiagnosticReports/ButtonBobbin*.ips "$OUT/" 2>/dev/null' EXIT
cp web-playtest/tests/route*.json tools/levels/gym/gym_*.json "$APP/"   # only in this test copy of the app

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

ARGS=""
if [ "$PART" = ipad ]; then
  # an iOS 18 iPad if there is one: newer systems letterbox a landscape-only app on an upright iPad
  DEVICE=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
m=json.load(sys.stdin)['devices']
for want in ('iOS-18','iOS'):
    ds=[d for r,l in sorted(m.items()) if want in r for d in l if d['name'].startswith('iPad')]
    if ds: print(ds[-1]['udid']); break
")
  ARGS="-bbLandscape"
else
  DEVICE=$(pick "iPhone 16")
fi
device "$DEVICE"
while read -r name wait rest <&3; do
  case "$name" in ''|'#'*) continue;; esac
  # shellcheck disable=SC2086
  shoot "$DEVICE" "$name" "$wait" $ARGS $rest
done 3< "tools/shots/$PART.txt"
xcrun simctl shutdown "$DEVICE"

# a simulator stays upright, so its landscape picture is stored on its side
for f in "$OUT"/*.png; do [ "$(sips -g pixelHeight "$f" | awk 'END{print $2}')" -gt "$(sips -g pixelWidth "$f" | awk 'END{print $2}')" ] && sips -r 270 "$f" >/dev/null; done
for f in "$OUT"/*.png; do sips -Z 1400 "$f" >/dev/null; done
ls -la "$OUT"
