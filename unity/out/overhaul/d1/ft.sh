#!/usr/bin/env bash
# D1's cost by turns in quiet: D1, C2b, and D1 with one costly thing switched off; first run thrown away
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/d1; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1")
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
wait_quiet() { local n=0 s; while s=$(look 300); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting $(date +%T) $s"; [ $n -gt 180 ] && { echo "NOT QUIET for three hours: $s"; echo "== FRAMES STOPPED"; exit 1; }; sleep 60; done; }
one() { local n=$1 pack=$2 f=$3 s try; shift 3; for try in 1 2 3; do wait_quiet; [ -d $X/$n ] && mv $X/$n $X/$n-old$try; mkdir -p $X/$n; echo "== $n $(date +%T)"
 "$PWD/Builds/$pack/AscendantDao.exe" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account "$P/$X/$n/acc" -out "$P/$X/$n" -logFile "$P/$X/$n/log.txt" -savecheck views -views "$f" "$@" > /dev/null 2>&1; s=$(look 60); echo "after: $s"; [ "$s" = quiet ] && return; echo "not quiet during $n: again"; done; }
V="$P/out/handover/world-overhaul/prep/views/d1-lands-6-8.txt"
one f-cold World "$F"
for i in 1 2 3; do one f-new$i World "$F"; one f-old$i World-c2b "$F"; one f-ground$i World "$F" -ground 0; one f-woods$i World "$F" -wildseach; done
for i in 1 2; do one s-on$i World "$V"; one s-off$i World "$V" -nodrift; done
echo "== FRAMES DONE $(date +%T)"
