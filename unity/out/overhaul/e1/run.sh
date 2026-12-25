#!/usr/bin/env bash
# E1: each mend's own check first, then a terror's fight in every land on D1 and on E1 with the same saves, then the usual round
cd /c/Users/keife/Project/cultivation-idle/unity; mkdir -p out/overhaul/c2; X=out/overhaul/e1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; export PACK=World FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/e1/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
V="$P/out/handover/world-overhaul/prep/views/e1-mends.txt"
if [ "$1" != round ]; then
run home $Q run $X/home.py home-e1
run map $Q run $H/map/map-check.py -shots; keep map-pics mapcheck
tour stir stir -shots
tour stir-coast stir -only leviathanCoast -shots
tour stir-isles stir -only thousandIsles -shots
tour boats wonders -only boats -shots
tour far wonders -only far -shots
tour prints prints -shots
tour life life -shots
tour summit lastlands -only summit,pool,swords,flocks,beasts -shots
run wood $Q run $X/wood.py
tour under under -shots
tour views views -views "$V" -ground test
tour moves moves -shots
tour sites sites
run folk $Q run $H/folk/folk-check.py -shots; keep folk-pics folkcheck
export FRONT=1
idle hunts && { run hunts $Q run $H/hunts/hunts-check.py -shots; keep hunts-pics huntscheck; }
idle den && { run den $Q run $H/hunts/hunts-check.py -den -shots; keep den-pics huntscheck-den; }
idle cloud && run lair-cloud $Q run $H/hunts/lairs-check.py --lairs cloudpiercer --only den
idle cloud-noroad && run lair-noroad $Q run $H/hunts/lairs-check.py --lairs blackwindMarsh --only den -noroad
for p in World-d1 World; do rm -f $X/hp-$p.txt.stop; python $X/hpwatch.py $X/hp-$p.txt out/keepcheck & idle keep-$p && PACK=$p run keep-$p $Q run $H/keep/keep-check.py --lairs all; touch $X/hp-$p.txt.stop; wait; cp out/keepcheck/report.txt $X/keep-$p.report.txt; done
export FRONT=0
echo "== E1 MENDS DONE $(date +%T)"
fi
# ---- the usual round
run versions $Q run out/overhaul/n16/versions.py
for l in azureFoothills blackwindMarsh leviathanCoast southernWilds; do run story-$l $Q run $H/stories/story-check.py e1-$l $l -- -shots; done
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do run qi-$l $Q run $H/stories/story-check.py e1qi-$l qi $l; done
run doors-folk $Q run $H/doors/doors-check.py folk
tour shelter shelter -shots
tour gaits gaits -shots
tour sites sites
tour rooms-each rooms -each -shots
tour lighter views -views "$F" -lighter
tour calm views -views "$P/out/overhaul/b1/incloud.txt" -calm
run weather $Q tour overhaul/e1/weather -savecheck weather -shots
tour herdlife herdlife -shots
tour smalllife smalllife -shots
tour wonders wonders -shots
tour lastlands lastlands -shots
tour sway sway -shots
tour heat heat -shots
run acts $Q run $H/acts/acts-check.py -shots; keep acts actscheck
run doors $Q run $H/doors/doors-check.py -shots; keep doors-pics doorscheck
run journey $Q run $H/journey/journey-check.py
export FRONT=1
idle lairs && run lairs $Q run $H/hunts/lairs-check.py
export FRONT=0
echo "== E1 ROUND DONE $(date +%T)"
