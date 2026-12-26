#!/usr/bin/env bash
# the new pack (E1b, 26 Dec): only what the night's mends touch, then the tales of a slain terror
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/e1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; export PACK=World FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/e1/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
until grep -q "== E1 ROUND DONE" $X/run2b.log; do sleep 20; done
tour b-prints prints -shots
tour b-far wonders -only far -shots
tour b-under under -shots
run b-home $Q run $X/home.py home-e1b
tour b-shops rooms -only shopRichA,shopCommonA,shopCommonB,shopPoorA -each -shots
for i in 1 2 3; do tour b-gate$i rooms -only cityGateGrand; tour b-farm$i rooms -only farmHouseA; done
run b-qi-willowmere $Q run $H/stories/story-check.py e1b-qi-willowmere willowmere qi -- -shots
run b-doors $Q run $H/doors/doors-check.py -shots; keep b-doors-pics doorscheck
export FRONT=1
idle b-yard && run b-yard $Q run $H/hunts/lairs-check.py --lairs kunlun --only yard
idle b-yard-slain && run b-yard-slain $Q run $H/hunts/lairs-check.py --lairs kunlun --only yard -slain
idle b-kunlun-den && run b-kunlun-den $Q run $H/hunts/lairs-check.py --lairs kunlun --only den
idle b-den && { run b-den $Q run $H/hunts/hunts-check.py -den -shots; keep b-den-pics huntscheck-den; }
idle b-keep && { run b-keep $Q run $H/keep/keep-check.py --lairs kunlun,frostpeak; cp out/keepcheck/report.txt $X/b-keep.report.txt; }
export FRONT=0
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do
  s=gone_$l; [ $l = fallenBattlefield ] && s=generalStands; [ $l = cloudpiercer ] && s=stairBreaker
  run gone-$l $Q run $H/stories/story-check.py e1-gone-$l slain $l -- -only $s -shots
done
echo "== E1B DONE $(date +%T)"
