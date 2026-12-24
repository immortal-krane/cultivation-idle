#!/usr/bin/env bash
# part B2's checks on the packed game, one game at a time
cd /c/Users/keife/Project/cultivation-idle/unity; R=b3b; X=out/overhaul/$R; H=out/handover; P=$(cygpath -m $PWD); V="$P/$H/world-overhaul/prep"; F="$P/out/overhaul/n16/frames.txt"
free() { powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)" | tr -d '\r'; }
bakes() { tasklist | grep -i '^blender.exe' | grep -vc ' 24276 '; }
room() { for i in $(seq 240); do f=$(free); [ "$f" -ge 5 ] && return; sleep 15; done; echo "waited an hour for memory, $f GB free"; }
quiet() { for i in $(seq 360); do [ "$(bakes)" = 0 ] && return; sleep 20; done; echo "a bake still runs: these times are not to be trusted"; }
run() { n=$1; shift; room; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $?"; grep "^FAIL\|^LOOK\|exceptions\|STUCK\|NO RESULT\|MISSING\|wrong of\|STOPPED\|Traceback" $X/$n.txt.log | cut -c1-300; echo "pass $(grep -c '^PASS' $X/$n.txt.log)"; }
tour() { n=$1; shift; run $n bash $H/game.sh overhaul/$R/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
old() { n=$1; shift; mkdir -p $X/$n; "$PWD/Builds/World-b2/AscendantDao.exe" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account "$P/$X/$n/acc" -out "$P/$X/$n" -logFile "$P/$X/$n/log.txt" -savecheck "$@"; cat $X/$n/savecheck-*.txt; }
# the last pack: B3b and B3c
tour under under -shots
tour gaits gaits -shots
run folk python $H/folk/folk-check.py -shots; keep folk-pics folkcheck
run hunts python $H/hunts/hunts-check.py -shots; keep hunts-pics huntscheck
tour last views -views "$P/$X/last.txt"
for l in soulValley ghostlightFens fallenBattlefield cloudpiercer leviathanCoast southernWilds frostpeak; do tour views-$l views -views "$P/$H/batch/views/$l.txt"; done
run versions python out/overhaul/n16/versions.py
run acts python $H/acts/acts-check.py -shots; keep acts actscheck
for l in soulValley ghostlightFens fallenBattlefield cloudpiercer leviathanCoast southernWilds frostpeak; do
run story-$l python $H/stories/story-check.py b3b-$l $l -- -shots
echo "== after $l $(date +%T)"; python $H/batch/chain.py after $l --now > $X/$l.txt.log 2>&1; tail -3 $X/$l.txt.log
done
echo "== ALL DONE $(date +%T)"
