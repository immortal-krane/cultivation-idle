#!/usr/bin/env bash
# Ends the checks of World-e5 (and older ones) on this PC in good order and sends what they found. Usage: bash from-old-pack.sh. Nothing is deleted, no program is stopped by force.
HERE=$(cd "$(dirname "$0")" && pwd)
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done
[ -n "$PY" ] || { echo "MISSING: a working Python"; exit 1; }
seen=; for d in "$HERE/../AscendantDao-second-pc-e5" /c/AscendantDao-second-pc-e5 "$HERE/../AscendantDao-second-pc-e4" "$HERE/../AscendantDao-second-pc" /c/AscendantDao-second-pc-e4 /c/AscendantDao-second-pc; do [ -f "$d/play.sh" ] && { touch "$d/STOP"; seen=1; echo "asked to stop: $d (the run in hand is played to its end)"; }; done
[ -n "$seen" ] || echo "LOOK no older folder found beside this one or on C:. If it lies elsewhere, make a file STOP beside its play.sh by hand."
busy() { powershell -NoProfile -Command "@(Get-CimInstance Win32_Process | Where-Object { \$_.Name -eq 'AscendantDao.exe' -or (\$_.Name -like 'py*' -and \$_.CommandLine -match 'quiet\.py') }).Count" | tr -d '\r '; }
free=0; for i in $(seq 1 ${TRIES:-720}); do b=$(busy); [ "$b" = 0 ] && free=$((free+1)) || free=0; [ $free -ge 2 ] && break; [ $((i % 40)) = 1 ] && echo "$(date +%H:%M) waits for the run in hand"; sleep ${NAP:-15}; done
[ $free -ge 2 ] || { echo "WAIT: after three hours our game or a check still runs. Nothing was forced. Tell the owner, then start this again."; exit 1; }
echo "$(date +%H:%M) nothing of ours runs any more"
for p in e4 e5; do $PY "$HERE/files/unity/out/second-pc-e6/report.py" $p send; done
echo "DONE: the older checks have ended. If a line above says NOT SENT, settle that first; then bash setup.sh"
