#!/usr/bin/env bash
# F2's cost by turns with F1, nobody at the PC and no Unity: the 29 places three times each, a cold one thrown away; then the rain's own timing twice. "speed" after it adds the street walk with and without the camera's turn.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1"); Q="python out/overhaul/c1/quiet.py"; F2=F:/AscendantDao-packs/World-f2; export FRONT=1 MEASURE=1
touch out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
wait_quiet() { local n=0 s; while s=$(look 300); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting $(date +%T) $s"; [ $n -gt 180 ] && { echo "NOT QUIET for three hours: $s"; echo "== COST STOPPED"; exit 1; }; sleep 60; done; }
one() { local n=$1 pack=$2 s try; shift 2; for try in 1 2 3; do wait_quiet; echo "== $n $(date +%T)"; PACK=$pack $Q tour overhaul/f1/cost/$n-$try -savecheck "$@" > $X/$n.txt.log 2>&1; echo "$n-$try" > "$X/cost/$n.used"; grep -E "plays|FAIL|exceptions|STOPPED|FORTNITE" $X/$n.txt.log | cut -c1-200; s=$(look 60); echo "after: $s"; [ "$s" = quiet ] && ! grep -q "FORTNITE\|STOPPED" $X/$n.txt.log && return; echo "not quiet during $n: again"; done; echo "NEVER QUIET: $n does not count"; }
mkdir -p $X/cost
one f-cold $F2 views -views "$F"
for i in 1 2 3; do one f-new$i $F2 views -views "$F"; one f-old$i World views -views "$F"; done
for i in 1 2; do one rain-$i $F2 lastlands -only rain; grep -h TIME $X/rain-$i.txt.log; done
[ "$1" = speed ] && for i in 1 2; do one speed-on$i $F2 rooms -only shopPoorB,countryStore -speed; one speed-off$i $F2 rooms -only shopPoorB,countryStore -speed -noturn; done
echo "== COST DONE $(date +%T)"
