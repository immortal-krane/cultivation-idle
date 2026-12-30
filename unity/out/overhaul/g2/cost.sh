#!/usr/bin/env bash
# G2's five single costs, started by itself once nothing else has worked for three minutes: the four paints and the jars of a market street. About fifteen minutes. Waits for Unity to close, at the most 14 hours; from then on it has 30 minutes, and starts no run it could not end in them: the next session waits for the PC.
cd /c/Users/keife/Project/cultivation-idle/unity; mkdir -p out/overhaul/g2-play/cost; X=out/overhaul/g2-play/cost; P=$(cygpath -m "$PWD"); V="$P/out/handover/world-overhaul/prep/views/h-paint.txt"; M="$P/out/overhaul/g1/cost.txt"; I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1"); Q="python out/overhaul/c1/quiet.py"; G2=F:/AscendantDao-packs/World-g2; end=$(( $(date +%s) + 50400 )); trap 'rm -f out/overhaul/c1/HOLD' EXIT
busy() { powershell -NoProfile -c "if (Get-Process Unity,FortniteClient*,AscendantDao -EA SilentlyContinue) {'app'}; if (Get-Process blender -EA SilentlyContinue | ? { \$_.WorkingSet64 -gt 1GB }) {'blender'}; if (Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ? { \$_.CommandLine -match 'replay' }) {'replay'}"; }
look() { powershell -NoProfile -ExecutionPolicy Bypass -File "$I" $1 | tr -d '\r'; }
late() { [ $(date +%s) -ge $end ] && { echo "TIME IS UP $(date +%T)"; exit 1; }; }
shut() { local n=0; until [ $n -ge 3 ]; do late; if tasklist | grep -qi "^unity.exe"; then n=0; else n=$((n+1)); fi; sleep 10; done; echo "Unity is closed $(date +%T)"; end=$(( $(date +%s) + 1680 )); }
calm() { local n=0; until [ $n -ge 6 ]; do late; if [ -z "$(busy)" ] && [ "$(look 60)" = quiet ]; then n=$((n+1)); else n=0; fi; sleep 30; done; }
one() { local n=$1 try s; shift; for try in 1 2 3; do late; until [ "$(look 60)" = quiet ]; do late; sleep 30; done; echo "== $n $(date +%T)"; MEASURE=1 FRONT=0 PACK=$G2 $Q tour overhaul/g2-play/cost/$n-$try -savecheck "$@" > $X/$n.txt.log 2>&1; grep -i "median\|cost\|exceptions\|STOPPED\|FORTNITE" $X/$n.txt.log | cut -c1-260; s=$(look 40); [ "$s" = quiet ] && ! grep -qi "FORTNITE\|STOPPED" $X/$n.txt.log && return; echo "not quiet during $n ($s): again"; done; echo "NEVER QUIET: $n does not count"; }
until grep -q 'RING DONE' out/overhaul/g2/ring.log 2>/dev/null; do late; sleep 20; done; shut; calm; echo "lands-13-16: G2's single costs $(date +%T)" > out/overhaul/c1/HOLD
one coral views -views "$V" -only coral-above -paintcost coral
one ruts views -views "$V" -only ruts-willow -paintcost ruts
one lawns views -views "$V" -only lawns-air -paintcost lawns
one drifts views -views "$V" -only drifts-stele -paintcost drifts
for i in 1 2 3; do one jars$i views -views "$M" -only market-west; one nojars$i views -views "$M" -only market-west -nojars; done
echo "== G2 COSTS DONE $(date +%T)"
