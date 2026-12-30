#!/usr/bin/env bash
# UNTIL=0950 starts no run after that minute.
# G1's cost in a quiet window: 18 places, four ways by turns, three times each, a cold run thrown away. NEXT-PACK.md, part 5. After f3/cost.sh. "scenes" after it: the drafts' own scenes and the two likeliest dear paints (step 2).
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g1-play/cost; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/g1/cost.txt"; V="$P/out/handover/world-overhaul/prep/views/h-paint.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1"); Q="python out/overhaul/c1/quiet.py"; F3=F:/AscendantDao-packs/World-f3; G1=F:/AscendantDao-packs/World-g1; export FRONT=1 MEASURE=1
mkdir -p $X; echo "lands-13-16: frame times $(date +%T)" > out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
wait_quiet() { local n=0 s; while s=$(look 60); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting $(date +%T) $s"; [ $n -gt 60 ] && { echo "NOT QUIET for an hour: $s"; echo "== COST STOPPED"; exit 1; }; sleep 30; done; }
one() { local n=$1 pack=$2 s try; shift 2; [ -n "$UNTIL" ] && [ "$(date +%H%M)" -ge "$UNTIL" ] && { echo "left out, the window is over: $n"; return; }; for try in 1 2 3; do wait_quiet; echo "== $n $(date +%T)"; PACK=$pack $Q tour overhaul/g1-play/cost/$n-$try -savecheck "$@" > $X/$n.txt.log 2>&1; echo "$n-$try" > "$X/$n.used"; grep -E "plays|FAIL|exceptions|STOPPED|FORTNITE" $X/$n.txt.log | cut -c1-200; s=$(look 40); echo "after: $s"; [ "$s" = quiet ] && ! grep -q "FORTNITE\|STOPPED" $X/$n.txt.log && return; echo "not quiet during $n: again"; done; echo "NEVER QUIET: $n does not count"; }
LIFE="-emptypens -nowalkers -nodivers -nobow -nobystanders -nothings -noback -noclever -nostars -noclues -nostarfall"
one cold $G1 views -views "$F"
for i in 1 2 3; do one all$i $G1 views -views "$F"; one paint$i $G1 views -views "$F" -nopaint all; one life$i $G1 views -views "$F" $LIFE; one f3-$i $F3 views -views "$F"; done
echo "== GROUPS DONE $(date +%T)"
[ "$1" = scenes ] && { one scenes $G1 lastlands -only pens,walkers,divers,bow,bystanders,belongings,clever; one lawns $G1 views -views "$F" -only edge-woods -paintcost lawns; one drifts $G1 views -views "$V" -only drifts-stele -paintcost drifts; one coral $G1 views -views "$V" -only coral-above -paintcost coral; one ruts $G1 views -views "$V" -only ruts-willow -paintcost ruts; grep -h TIME $X/scenes.txt.log; grep -h -i cost $X/lawns.txt.log $X/drifts.txt.log $X/coral.txt.log $X/ruts.txt.log; }
echo "== COST DONE $(date +%T)"
