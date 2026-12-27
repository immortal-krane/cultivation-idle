#!/usr/bin/env bash
# F3, first round: what its patches and its lands touch. out/overhaul/f3-play is a link to F:. No frame times here, those want a quiet PC
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f3-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); export PACK=F:/AscendantDao-packs/World-f3 FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f3-play/$n -savecheck "$@"; }
tour bush lastlands -only bush -shots
tour turn-look views -views "$P/out/overhaul/f3/turn-look.txt"
tour swimmers lastlands -only swimmers -shots
tour pond lastlands -only pond -shots
tour rain lastlands -only rain -shots
tour film views -views "$P/$H/world-overhaul/prep/views/g-look.txt" -only film-
tour sand views -views "$P/$H/world-overhaul/prep/views/g-look.txt" -only sand-
tour nothing lastlands -only bush,noSuchPart
tour dial lastlands -only dial -shots
run below $Q run out/overhaul/f3/twice.py overhaul/f3-play/below below below-again
run dusk $Q run out/overhaul/f3/twice.py overhaul/f3-play/dusk dusk dusk-again
run buttons $Q run out/overhaul/f1/buttons.py $X/buttons -shots
run travel $Q run $H/journey/journey-check.py -cases
run perch $Q run $H/hunts/lairs-check.py --lairs venomJungle,fallenBattlefield,leviathanCoast --only perch
run den $Q run $H/hunts/lairs-check.py --lairs leviathanCoast --only den
echo "== F3 FIRST ROUND DONE $(date +%T)"
