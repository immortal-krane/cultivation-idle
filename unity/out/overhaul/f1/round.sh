#!/usr/bin/env bash
# round F: the front ones when the PC is quiet, old looks beside new, the usual round, then F-LOOK part A
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); F="$P/out/overhaul/n16/frames.txt"; export PACK=World FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f1/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
V="$P/out/handover/world-overhaul/prep/views/e1-mends.txt"
L="$P/out/handover/world-overhaul/prep/views/f-look.txt"; E=out/overhaul/e1
# quiet ones play while somebody is at the PC; as soon as it has been still for five minutes the next front one goes first
FF=(
'tour f-red lastlands -only red -shots'
'{ run hunts $Q run $H/hunts/hunts-check.py -shots; keep hunts-pics huntscheck; }'
'{ run hunts-old $Q run $H/hunts/hunts-check.py -shots -oldring; keep hunts-old-pics huntscheck; }'
'{ run den $Q run $H/hunts/hunts-check.py -den -shots; keep den-pics huntscheck-den; }'
'{ run acts $Q run $H/acts/acts-check.py -shots; keep acts actscheck; }'
'{ run acts-old $Q run $H/acts/acts-check.py -shots -twored; keep acts-old actscheck; }'
'run lair-cloud $Q run $H/hunts/lairs-check.py --lairs cloudpiercer --only den'
'run lair-noroad $Q run $H/hunts/lairs-check.py --lairs blackwindMarsh --only den -noroad'
'{ run keep $Q run $H/keep/keep-check.py --lairs all; cp out/keepcheck/report.txt $X/keep.report.txt; }'
'run lairs $Q run $H/hunts/lairs-check.py'
)
QQ=(
'run f-map-old $Q run $H/map/map-check.py -shots -oldmap; keep f-map-old-pics mapcheck'
'tour f-rain-old lastlands -only rain -shots -oldrain'
'tour look-rooms rooms -only diversHouse,campTentPlain -shots'
'tour look-herd herdlife -land southernWilds -shots'
'tour look-views views -views "$L"'
'run home $Q run $E/home.py home-f1'
'tour stir stir -shots'
'tour stir-coast stir -only leviathanCoast -shots'
'tour stir-isles stir -only thousandIsles -shots'
'tour boats wonders -only boats -shots'
'tour far wonders -only far -shots'
'tour prints prints -shots'
'tour life life -shots'
'tour summit lastlands -only summit,pool,swords,flocks,beasts -shots'
'run wood $Q run $X/wood.py'
'tour under under -shots'
'tour views views -views "$V" -ground test'
'tour moves moves -shots'
'run folk $Q run $H/folk/folk-check.py -shots; keep folk-pics folkcheck'
'run versions $Q run out/overhaul/n16/versions.py'
'run story-azureFoothills $Q run $H/stories/story-check.py f1-azureFoothills azureFoothills -- -shots'
'run story-blackwindMarsh $Q run $H/stories/story-check.py f1-blackwindMarsh blackwindMarsh -- -shots'
'run story-leviathanCoast $Q run $H/stories/story-check.py f1-leviathanCoast leviathanCoast -- -shots'
'run story-southernWilds $Q run $H/stories/story-check.py f1-southernWilds southernWilds -- -shots'
'run qi-azureFoothills $Q run $H/stories/story-check.py f1qi-azureFoothills qi azureFoothills'
'run qi-willowmere $Q run $H/stories/story-check.py f1qi-willowmere qi willowmere'
'run qi-blackwindMarsh $Q run $H/stories/story-check.py f1qi-blackwindMarsh qi blackwindMarsh'
'run qi-leviathanCoast $Q run $H/stories/story-check.py f1qi-leviathanCoast qi leviathanCoast'
'run qi-kunlun $Q run $H/stories/story-check.py f1qi-kunlun qi kunlun'
'run qi-redDust $Q run $H/stories/story-check.py f1qi-redDust qi redDust'
'run qi-venomJungle $Q run $H/stories/story-check.py f1qi-venomJungle qi venomJungle'
'run qi-emberWastes $Q run $H/stories/story-check.py f1qi-emberWastes qi emberWastes'
'run qi-thousandIsles $Q run $H/stories/story-check.py f1qi-thousandIsles qi thousandIsles'
'run qi-mirageSands $Q run $H/stories/story-check.py f1qi-mirageSands qi mirageSands'
'run qi-frostpeak $Q run $H/stories/story-check.py f1qi-frostpeak qi frostpeak'
'run qi-soulValley $Q run $H/stories/story-check.py f1qi-soulValley qi soulValley'
'run qi-ghostlightFens $Q run $H/stories/story-check.py f1qi-ghostlightFens qi ghostlightFens'
'run qi-fallenBattlefield $Q run $H/stories/story-check.py f1qi-fallenBattlefield qi fallenBattlefield'
'run qi-cloudpiercer $Q run $H/stories/story-check.py f1qi-cloudpiercer qi cloudpiercer'
'run qi-southernWilds $Q run $H/stories/story-check.py f1qi-southernWilds qi southernWilds'
'run doors-folk $Q run $H/doors/doors-check.py folk'
'tour shelter shelter -shots'
'tour gaits gaits -shots'
'tour rooms-each rooms -each -shots'
'tour lighter views -views "$F" -lighter'
'tour calm views -views "$P/out/overhaul/b1/incloud.txt" -calm'
'run weather $Q tour overhaul/f1/weather -savecheck weather -shots'
'tour herdlife herdlife -shots'
'tour smalllife smalllife -shots'
'tour wonders wonders -shots'
'tour lastlands lastlands -shots'
'tour sway sway -shots'
'tour heat heat -shots'
'run doors $Q run $H/doors/doors-check.py -shots; keep doors-pics doorscheck'
'run journey $Q run $H/journey/journey-check.py'
'tour sites sites -shots'
)
still() { powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1")" 300 | grep -q "input\|fortnite\|our game" && return 1; return 0; }
i=0; j=0; while [ $i -lt ${#FF[@]} ] || [ $j -lt ${#QQ[@]} ]; do
  if [ $i -lt ${#FF[@]} ] && still; then export FRONT=1; eval "${FF[i]}"; i=$((i+1)); [ $i = ${#FF[@]} ] && echo "== F1 FRONT DONE $(date +%T)"
  elif [ $j -lt ${#QQ[@]} ]; then export FRONT=0; eval "${QQ[j]}"; j=$((j+1))
  else export FRONT=1; idle "front $i" && eval "${FF[i]}"; i=$((i+1)); fi
done
echo "== F1 ROUND DONE $(date +%T)"
