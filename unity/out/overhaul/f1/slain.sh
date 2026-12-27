#!/usr/bin/env bash
# after the lairs: the lines that wait for a slain terror (the story round cannot fight), Kunlun's yard with it slain, and one pond with the old water
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; export PACK=World FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f1/$n -savecheck "$@"; }
until grep -q "== F1 AFTER DONE" $X/after.log; do sleep 20; done
for w in 0 1; do o=; [ $w = 0 ] && o="-water 0"; tour pond-$w views -views "C:/Users/keife/Project/cultivation-idle/unity/$X/pond.txt" $o; done
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do
  s=gone_$l; [ $l = fallenBattlefield ] && s=generalStands; [ $l = cloudpiercer ] && s=stairBreaker
  run gone-$l $Q run $H/stories/story-check.py f1-gone-$l slain $l -- -only $s -shots
done
run yard-slain $Q run $H/hunts/lairs-check.py --lairs kunlun --only yard -slain
echo "== F1 SLAIN DONE $(date +%T)"
