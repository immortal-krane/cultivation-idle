#!/usr/bin/env bash
# after the round: the lairs the first run did not reach (its save maker gave up on Red Dust by chance), and the mine once more
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; export PACK=World FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
until grep -q "ROUND DONE" $X/round2.log; do sleep 30; done
run lairs-rest $Q run $H/hunts/lairs-check.py --lairs redDust,emberWastes,frostpeak,kunlun,mirageSands,leviathanCoast,soulValley,venomJungle,thousandIsles,ghostlightFens,fallenBattlefield,cloudpiercer,southernWilds
run acts-again $Q run $H/acts/acts-check.py -shots
echo "== F1 AFTER DONE $(date +%T)"
