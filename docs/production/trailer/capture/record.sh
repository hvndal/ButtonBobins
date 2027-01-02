#!/bin/bash
# Records the clips of clips.json from the Debug app with the recorder in it, on a simulator.
# usage: record.sh new|old <path to ButtonBobbin.app> <game checkout> <out dir>
set -u
KIND="$1"; APP="$2"; GAME="$3"; OUT="$4"; ID=com.hermanify.buttonbobbin
HERE=$(cd "$(dirname "$0")" && pwd)
PY="${PY:-python3}"
mkdir -p "$OUT/check"
trap 'cp ~/Library/Logs/DiagnosticReports/ButtonBobbin*.ips "$OUT/check/" 2>/dev/null' EXIT
cp "$GAME"/web-playtest/tests/route*.json "$APP/"      # only in this test copy of the app

# The widest sharp iPhone there is, on iOS 18 if it can be.
read -r DEVICE NAME <<< "$(xcrun simctl list devices available -j | python3 -c "
import json,sys
m=json.load(sys.stdin)['devices']
for name in ('iPhone 16 Pro Max','iPhone 17 Pro Max','iPhone 16'):
    for want in ('iOS-18','iOS'):
        for r in sorted((r for r in m if want in r), reverse=True):
            for d in m[r]:
                if d['name']==name: print(d['udid'],name,r.split('.')[-1]); sys.exit()
")"
echo "DEVICE $NAME" | tee "$OUT/check/log.txt"
log() { echo "$(date +%T) $*" | tee -a "$OUT/check/log.txt"; }

xcrun simctl boot "$DEVICE"; xcrun simctl bootstatus "$DEVICE" -b >/dev/null
xcrun simctl install "$DEVICE" "$APP" || exit 1
xcrun simctl launch "$DEVICE" $ID >/dev/null; sleep 20        # the first launch after install is slow
REC=$(xcrun simctl get_app_container "$DEVICE" $ID data)/Documents/rec

record() { # level from to how limit-in-seconds
  xcrun simctl terminate "$DEVICE" $ID >/dev/null 2>&1
  rm -rf "$REC"
  xcrun simctl launch "$DEVICE" $ID -bbLevel "$1" -bbReplay "$2" -bbRecTo "$3" -bbRecHow "$4" >/dev/null || { log "launch failed"; return 1; }
  local start=$SECONDS want="" seen=$SECONDS
  until [ -f "$REC/done" ]; do
    [ $((SECONDS - start)) -gt "$5" ] && { log "TIMEOUT at $(ls "$REC" | wc -l) files"; return 1; }
    if [ "$4" = shot ]; then
      local w; w=$(cat "$REC/want" 2>/dev/null)
      if [ -n "$w" ] && [ "$w" != "$want" ]; then
        xcrun simctl io "$DEVICE" screenshot --mask=ignored "$REC/$(printf 'f%05d.png' "$w")" >/dev/null 2>&1
        want="$w"; echo "$w" > "$REC/got"
      fi
      sleep 0.02
    else
      sleep 1
    fi
    if [ $((SECONDS - seen)) -gt 20 ]; then
      seen=$SECONDS
      xcrun simctl spawn "$DEVICE" launchctl list | grep -q $ID || { log "the app is gone"; return 1; }
    fi
  done
  # the scene holds its last picture, so the simulator's own screenshot must show the same
  xcrun simctl io "$DEVICE" screenshot --mask=ignored "$REC/truth.png" >/dev/null 2>&1
  log "recorded in $((SECONDS - start)) s"
}

far() { "$PY" "$HERE/compare.py" "$(ls "$REC"/f* | tail -1)" "$REC/truth.png"; }

if [ "$KIND" = new ]; then TRY="3 10386 10398"; else TRY="1 20100 20112"; fi
HOW=shot
for how in hier hierf; do
  # shellcheck disable=SC2086
  record $TRY $how 400 || continue
  d=$(far); log "probe $how: $d from the screenshot"
  cp "$(ls "$REC"/f* | tail -1)" "$OUT/check/probe-$how.jpg"; cp "$REC/truth.png" "$OUT/check/probe-$how-truth.png"
  if "$PY" -c "import sys; sys.exit(0 if $d < 5 else 1)"; then HOW=$how; break; fi
done
log "recording with $HOW"

"$PY" -c "
import json
for c in json.load(open('$HERE/clips.json'))['$KIND']:
    if c.get('do', True): print(c['id'], c['level'], c['from'], c['to'])" > clips.txt
while read -r id level from to <&3; do
  log "$id"
  record "$level" "$from" "$to" "$HOW" 2400 || { ls "$REC" | tail -3; continue; }
  log "$id last picture: $(far) from the screenshot"
  first=$(ls "$REC"/f* | head -1); ext="${first##*.}"
  turn=""
  [ "$(sips -g pixelHeight "$first" | awk 'END{print $2}')" -gt "$(sips -g pixelWidth "$first" | awk 'END{print $2}')" ] && turn="transpose=2,"
  if [ "$ext" = jpg ]; then SCALE="scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709"; else SCALE="scale=out_range=tv:out_color_matrix=bt709"; fi
  ffmpeg -nostdin -v error -y -framerate 60 -start_number 0 -i "$REC/f%05d.$ext" \
    -vf "${turn}crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0,$SCALE,format=yuv420p" \
    -c:v libx264 -preset medium -crf 12 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -movflags +faststart "$OUT/$id.mp4" && log "$id $(ls "$REC"/f* | wc -l) pictures, $(du -h "$OUT/$id.mp4" | cut -f1)"
  cp "$REC/events.json" "$OUT/$id.events.json"
  cp "$REC/truth.png" "$OUT/check/$id-truth.png"
done 3< clips.txt
xcrun simctl shutdown "$DEVICE"
ls -la "$OUT"
