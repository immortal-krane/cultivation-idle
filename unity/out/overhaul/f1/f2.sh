#!/usr/bin/env bash
# pack F2, played from F: after F1's last runs. First what its patches touch (NEXT-PACK.md), then the usual runs over the same code. out/overhaul/f2 is a link to F:/AscendantDao-packs/f2-work
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f2; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); export PACK=F:/AscendantDao-packs/World-f2 FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f2/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
until grep -q "== F1 SLAIN DONE" out/overhaul/f1/slain.log; do sleep 20; done
tour bush lastlands -only bush -shots
tour bush-old lastlands -only bush -shots -cutbush
run buttons $Q run out/overhaul/f1/buttons.py $X/buttons -shots
tour rain lastlands -only rain -shots
tour bark lastlands -only bark -shots
tour g-rooms rooms -only shopPoorB,countryStore -each -shots
tour g-rooms-nohigh rooms -only shopPoorB,countryStore -each -nohigh
tour g-rooms-noturn rooms -only shopPoorB,countryStore -each -noturn
run map $Q run $H/map/map-check.py -shots; keep map-pics mapcheck
tour look-views views -views "$P/out/handover/world-overhaul/prep/views/f-look.txt"
tour lastlands lastlands -shots
tour weather weather -shots
tour moves moves -shots
tour gaits gaits -shots
tour shelter shelter -shots
run doors $Q run $H/doors/doors-check.py -shots; keep doors-pics doorscheck
tour rooms-each rooms -each -shots
echo "== F2 DONE $(date +%T)"
