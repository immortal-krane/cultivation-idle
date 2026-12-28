#!/usr/bin/env bash
# F3's cost in the quiet window (coordinator, 28 December), about half an hour: first the swaying trees at a forest's edge with and without -stilltrees (over 0.1 ms goes to the coordinator), then the 29 places by turns with F2, three times each. Both packs from F:. After f1/f2-cost.sh.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f3-play/cost; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; T="$P/out/overhaul/f3/cost-trees.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1"); Q="python out/overhaul/c1/quiet.py"; F2=F:/AscendantDao-packs/World-f2; F3=F:/AscendantDao-packs/World-f3; export FRONT=1 MEASURE=1
mkdir -p $X; echo "lands-13-16: frame times $(date +%T)" > out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
wait_quiet() { local n=0 s; while s=$(look 60); [ "$s" != quiet ]; do [ $((n++)) = 0 ] && echo "waiting $(date +%T) $s"; [ $n -gt 60 ] && { echo "NOT QUIET for an hour: $s"; echo "== COST STOPPED"; exit 1; }; sleep 30; done; }
one() { local n=$1 pack=$2 s try; shift 2; for try in 1 2 3; do wait_quiet; echo "== $n $(date +%T)"; PACK=$pack $Q tour overhaul/f3-play/cost/$n-$try -savecheck "$@" > $X/$n.txt.log 2>&1; echo "$n-$try" > "$X/$n.used"; grep -E "plays|FAIL|exceptions|STOPPED|FORTNITE" $X/$n.txt.log | cut -c1-200; s=$(look 40); echo "after: $s"; [ "$s" = quiet ] && ! grep -q "FORTNITE\|STOPPED" $X/$n.txt.log && return; echo "not quiet during $n: again"; done; echo "NEVER QUIET: $n does not count"; }
one t-cold $F3 views -views "$T"
for i in 1 2 3; do one t-new$i $F3 views -views "$T"; one t-old$i $F3 views -views "$T" -stilltrees; done
echo "== TREES DONE $(date +%T)"
for i in 1 2 3; do one f-new$i $F3 views -views "$F"; one f-old$i $F2 views -views "$F"; done
# structures had a program looping on one core from 04:25:17 to 04:27:27: t-new2, t-old2, t-new3 and t-old3 do not count, three new pairs instead, still under HOLD
echo "== PLACES DONE $(date +%T)"
for i in 4 5 6; do one t-new$i $F3 views -views "$T"; one t-old$i $F3 views -views "$T" -stilltrees; done
echo "== COST DONE $(date +%T)"
