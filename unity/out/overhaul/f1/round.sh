#!/usr/bin/env bash
# round F: the front ones when the PC is quiet, old looks beside new, the usual round, then F-LOOK part A
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; export PACK=World FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f1/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
V="$P/out/handover/world-overhaul/prep/views/e1-mends.txt"
L="$P/out/handover/world-overhaul/prep/views/f-look.txt"; E=out/overhaul/e1
cp --remove-destination $X/try/AscendantDao.Game.dll Builds/World-f1try/AscendantDao_Data/Managed/AscendantDao.Game.dll; export PACK=World-f1try; tour f-banyan lastlands -only banyan -shots; tour g-lair lastlands -only lair -shots; tour g-mist lastlands -only mist -shots; tour g-rooms rooms -only shopPoorB,countryStore -shots; export PACK=World
run f-map-old $Q run $H/map/map-check.py -shots -oldmap; keep f-map-old-pics mapcheck
tour f-rain-old lastlands -only rain -shots -oldrain
# F-LOOK's untried commands first, the short ones whole
tour look-rooms rooms -only diversHouse,campTentPlain -shots
tour look-herd herdlife -land southernWilds -shots
tour look-views views -views "$L"
export FRONT=1
idle red && tour f-red lastlands -only red -shots
idle hunts && { run hunts $Q run $H/hunts/hunts-check.py -shots; keep hunts-pics huntscheck; }
idle hunts-old && { run hunts-old $Q run $H/hunts/hunts-check.py -shots -oldring; keep hunts-old-pics huntscheck; }
idle den && { run den $Q run $H/hunts/hunts-check.py -den -shots; keep den-pics huntscheck-den; }
idle acts && { run acts $Q run $H/acts/acts-check.py -shots; keep acts actscheck; }
idle acts-old && { run acts-old $Q run $H/acts/acts-check.py -shots -twored; keep acts-old actscheck; }
idle cloud && run lair-cloud $Q run $H/hunts/lairs-check.py --lairs cloudpiercer --only den
idle cloud-noroad && run lair-noroad $Q run $H/hunts/lairs-check.py --lairs blackwindMarsh --only den -noroad
idle keep && { run keep $Q run $H/keep/keep-check.py --lairs all; cp out/keepcheck/report.txt $X/keep.report.txt; }
idle lairs && run lairs $Q run $H/hunts/lairs-check.py
export FRONT=0
echo "== F1 FRONT DONE $(date +%T)"
run home $Q run $E/home.py home-f1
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
run folk $Q run $H/folk/folk-check.py -shots; keep folk-pics folkcheck
run versions $Q run out/overhaul/n16/versions.py
for l in azureFoothills blackwindMarsh leviathanCoast southernWilds; do run story-$l $Q run $H/stories/story-check.py f1-$l $l -- -shots; done
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do run qi-$l $Q run $H/stories/story-check.py f1qi-$l qi $l; done
run doors-folk $Q run $H/doors/doors-check.py folk
tour shelter shelter -shots
tour gaits gaits -shots
tour rooms-each rooms -each -shots
tour lighter views -views "$F" -lighter
tour calm views -views "$P/out/overhaul/b1/incloud.txt" -calm
run weather $Q tour overhaul/f1/weather -savecheck weather -shots
tour herdlife herdlife -shots
tour smalllife smalllife -shots
tour wonders wonders -shots
tour lastlands lastlands -shots
tour sway sway -shots
tour heat heat -shots
run doors $Q run $H/doors/doors-check.py -shots; keep doors-pics doorscheck
run journey $Q run $H/journey/journey-check.py
tour sites sites -shots
echo "== F1 ROUND DONE $(date +%T)"
