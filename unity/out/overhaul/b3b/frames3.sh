#!/usr/bin/env bash
# part B2's checks on the packed game, one game at a time
cd /c/Users/keife/Project/cultivation-idle/unity; R=b3b; X=out/overhaul/$R; H=out/handover; P=$(cygpath -m $PWD); V="$P/$H/world-overhaul/prep"; F="$P/out/overhaul/n16/frames.txt"
free() { powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)" | tr -d '\r'; }
bakes() { tasklist | grep -i '^blender.exe' | grep -vc ' 24276 '; }
room() { for i in $(seq 240); do f=$(free); [ "$f" -ge 7 ] && return; sleep 15; done; echo "waited an hour for memory, $f GB free"; }
quiet() { for i in $(seq 360); do [ "$(bakes)" = 0 ] && return; sleep 20; done; echo "a bake still runs: these times are not to be trusted"; }
run() { n=$1; shift; room; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $?"; grep "^FAIL\|^LOOK\|exceptions\|STUCK\|NO RESULT\|MISSING\|wrong of\|STOPPED\|Traceback" $X/$n.txt.log | cut -c1-300; echo "pass $(grep -c '^PASS' $X/$n.txt.log)"; }
tour() { n=$1; shift; run $n bash $H/game.sh overhaul/$R/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
old() { n=$1; shift; mkdir -p $X/$n; "$PWD/Builds/World-b3a/AscendantDao.exe" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account "$P/$X/$n/acc" -out "$P/$X/$n" -logFile "$P/$X/$n/log.txt" -savecheck "$@"; cat $X/$n/savecheck-*.txt; }
# frame times by turns, nothing else running; the first run is thrown away (it starts cold); old = B3a's pack
one() { n=$1; pack=$2; shift 2; mkdir -p $X/$n; run $n bash -c "\"$PWD/Builds/$pack/AscendantDao.exe\" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -testcultivator -account $P/$X/$n/acc -out $P/$X/$n -logFile $P/$X/$n/log.txt -savecheck $*; cat $X/$n/savecheck-*.txt"; echo "bakes now: $(bakes), free $(free) GB"; }
quiet
one f-cold World views -views $F
for i in 1 2 3; do one f-new$i World views -views $F; one f-old$i World-b3a views -views $F; done
one f-b1b World-b1b views -views $F
one f-turf0 World views -views $F -turf 0
echo "== ALL DONE $(date +%T)"
