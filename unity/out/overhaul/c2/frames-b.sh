#!/usr/bin/env bash
# Frame times by turns in quiet: C2b (World) against World-b3b; the first run is thrown away. Waits up to three hours for quiet.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/c2b; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1")
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
wait_quiet() { local n=0 s; while s=$(look 300); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting $(date +%T) $s"; [ $n -gt 180 ] && { echo "NOT QUIET for three hours: $s"; echo "== FRAMES STOPPED"; exit 1; }; sleep 60; done; }
one() { local n=$1 pack=$2 s try; for try in 1 2 3; do wait_quiet; [ -d $X/$n ] && mv $X/$n $X/$n-old$try; mkdir -p $X/$n; echo "== $n $(date +%T)"
 "$PWD/Builds/$pack/AscendantDao.exe" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account "$P/$X/$n/acc" -out "$P/$X/$n" -logFile "$P/$X/$n/log.txt" -savecheck views -views "$F"; s=$(look 60); echo "after: $s"; [ "$s" = quiet ] && return; echo "not quiet during $n: again"; done; }
one f-cold World; for i in 1 2 3; do one f-new$i World; one f-old$i World-b3b; done
echo "== FRAMES DONE $(date +%T)"
