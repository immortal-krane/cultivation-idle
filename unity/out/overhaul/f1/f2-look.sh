#!/usr/bin/env bash
# F2, after its own round: the pictures the ledger still asks for (prep/F-LOOK.md, part F). About two and a half hours, unattended. Pictures land in out/overhaul/f2/<name>/.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f2; H=out/handover; Q="python out/overhaul/c1/quiet.py"; export PACK=F:/AscendantDao-packs/World-f2 FRONT=0
P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views"
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f2/$n -savecheck "$@"; }
until grep -q "== F2 ROOMS DONE" out/overhaul/f1/f2-rooms.log; do sleep 20; done
tour look2 views -views "$V/f-look-2.txt"
tour cloud-door rooms -from 8480,2895 -only hmCloudHouseF -shots
tour fens-door rooms -from -2112,-5074 -only hmFensHouseD -shots
tour herd-willow herdlife -land willowmere -shots
tour herd-wilds herdlife -land southernWilds -shots
run acts-pics $Q run $H/acts/acts-check.py -shots; mkdir -p $X/acts-pics; cp out/actscheck/*.png $X/acts-pics/
for s in noon dusk midnight; do tour lands-$s views -views "$V/f-look-lands.txt" -only -$s-; done
tour lands-flicker views -views "$V/f-look-lands.txt" -only -flicker
tour lands-border views -views "$V/f-look-lands.txt" -only -border
echo "== F2 LOOK DONE $(date +%T)"
