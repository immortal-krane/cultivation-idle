#!/usr/bin/env bash
# F2, last: the block test once more in the three lands where it failed on F1
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f2; Q="python out/overhaul/c1/quiet.py"; export PACK=F:/AscendantDao-packs/World-f2 FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
until grep -q "== F2 FAR DONE" out/overhaul/f1/f2-far.log; do sleep 20; done
for i in 1 2; do run perch-$i $Q run out/handover/hunts/lairs-check.py --lairs venomJungle,fallenBattlefield,leviathanCoast --only perch; done
echo "== F2 PERCH DONE $(date +%T)"
