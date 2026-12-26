#!/usr/bin/env bash
# E1 cost by turns in quiet against D1, the Soul Valley arrival alone, the Venom Jungle round the clock, what the shadows cost
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/e1; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1")
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
wait_quiet() { local n=0 s; while s=$(look 300); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting $(date +%T) $s"; [ $n -gt 180 ] && { echo "NOT QUIET for three hours: $s"; echo "== FRAMES STOPPED"; exit 1; }; sleep 60; done; }
one() { local n=$1 pack=$2 f=$3 s try; shift 3; for try in 1 2 3; do wait_quiet; [ -d $X/$n ] && mv $X/$n $X/$n-old$try; mkdir -p $X/$n; echo "== $n $(date +%T)"
 "$PWD/Builds/$pack/AscendantDao.exe" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account "$P/$X/$n/acc" -out "$P/$X/$n" -logFile "$P/$X/$n/log.txt" -savecheck views -views "$f" "$@" > /dev/null 2>&1; s=$(look 60); echo "after: $s"; [ "$s" = quiet ] && return; echo "not quiet during $n: again"; done; }
trap 'rm -f out/overhaul/c1/HOLD' EXIT # the round goes on whatever comes
until ! tasklist | grep -qi ascendantdao; do sleep 5; done
V="$P/$X/venom-views.txt"
one f-cold World "$F"
for i in 1 2 3; do one f-new$i World "$F"; one f-old$i World-d1 "$F"; done
for i in 1 2 3 4 5; do one sv-new$i World "$F" -only soulValley-arrive; one sv-old$i World-d1 "$F" -only soulValley-arrive; done
for i in 1 2; do one v-new$i World "$V"; one v-old$i World-d1 "$V"; done
one shade World "$F" -shadowcost
echo "== FRAMES DONE $(date +%T)"
