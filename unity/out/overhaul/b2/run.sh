#!/usr/bin/env bash
# part B2's checks on the packed game, one game at a time
cd /c/Users/keife/Project/cultivation-idle/unity; R=b2; X=out/overhaul/$R; H=out/handover; P=$(cygpath -m $PWD); V="$P/$H/world-overhaul/prep"; F="$P/out/overhaul/n16/frames.txt"
free() { powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)" | tr -d '\r'; }
bakes() { tasklist | grep -i '^blender.exe' | grep -vc ' 24276 '; }
room() { for i in $(seq 240); do f=$(free); [ "$f" -ge 7 ] && return; sleep 15; done; echo "waited an hour for memory, $f GB free"; }
quiet() { for i in $(seq 360); do [ "$(bakes)" = 0 ] && return; sleep 20; done; echo "a bake still runs: these times are not to be trusted"; }
run() { n=$1; shift; room; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $?"; grep "^FAIL\|^LOOK\|exceptions\|STUCK\|NO RESULT\|MISSING\|wrong of\|STOPPED\|Traceback" $X/$n.txt.log | cut -c1-300; echo "pass $(grep -c '^PASS' $X/$n.txt.log)"; }
tour() { n=$1; shift; run $n bash $H/game.sh overhaul/$R/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
old() { n=$1; shift; mkdir -p $X/$n; "$PWD/Builds/World-b1b/AscendantDao.exe" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account "$P/$X/$n/acc" -out "$P/$X/$n" -logFile "$P/$X/$n/log.txt" -savecheck "$@"; cat $X/$n/savecheck-*.txt; }
# B2's pack. Rooms (rooms.txt) are run by hand first: what they say may stop the round.
for at in -2232,-3300 -2460,-3318 -2500,-3300 -2538,-3318; do tour rooms-blood$at rooms -from "$at" -only bloodHall,bloodTower -shots; grep -q "PASS bloodHall" $X/rooms-blood$at.txt.log && break; done
tour clouds views -views "$P/out/overhaul/b1/clouds.txt"
tour asked views -views "$P/$X/asked.txt"              # for second-look-1-5
tour gaits gaits -shots                                # for the models session: gaits-female-way-back-0, gaits-*-flight-3
tour under-skywater under -skywater                    # every cavern with water must FAIL here
tour under under -shots                                # for the models session: under-cloudpiercer-mine-1-ore, under-mirageSands-mine-1-ore
tour beyond views -views "$V/sky-and-beyond/views.txt"
tour turf-0 views -views "$V/views/turf.txt" -turf 0
tour turf-5 views -views "$V/views/turf.txt" -turf 0.5
tour ink views -views "$V/views/ink.txt"
tour weather weather -shots
run hunts python $H/hunts/hunts-check.py -shots; keep hunts-pics huntscheck
run hunts-nowindow python $H/hunts/hunts-check.py -shots -nowindow; keep hunts-nowindow huntscheck
run folk python $H/folk/folk-check.py -shots; keep folk-pics folkcheck
tour acts acts -shots
run versions python out/overhaul/n16/versions.py
for l in azureFoothills willowmere blackwindMarsh frostpeak kunlun; do
run story-$l python $H/stories/story-check.py b2 $l -- -shots
echo "== after $l $(date +%T)"; python $H/batch/chain.py after $l --now > $X/$l.txt.log 2>&1; tail -3 $X/$l.txt.log
done
tour lighter views -views "$F" -lighter
tour calm views -views "$P/out/overhaul/b1/incloud.txt" -calm
echo "== ALL DONE $(date +%T)"
