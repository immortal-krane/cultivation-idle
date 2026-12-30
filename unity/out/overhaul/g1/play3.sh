#!/usr/bin/env bash
# G1, third round: what the second PC failed on F3 (tales of a slain terror, divers huts, last lands, keep) and the two places in the Isles
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g1-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/h-paint.txt"; export PACK=F:/AscendantDao-packs/World-g1 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g1-play/$n -savecheck "$@"; }
tour site-lair sites -only terror_thousandIsles -shots
tour site-spot sites -only spot_thousandIsles_12 -shots
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do
  s=gone_$l; [ $l = fallenBattlefield ] && s=generalStands; [ $l = cloudpiercer ] && s=stairBreaker
  run gone-$l $Q run $H/stories/story-check.py g1-gone-$l slain $l -- -only $s
done
tour rooms-divers rooms -from 8690,-2500,2.2 -only diversHouse -shots
tour lastlands lastlands -shots
run keep $Q run $H/keep/keep-check.py --lairs all
echo "== G1 THIRD ROUND DONE $(date +%T)"
