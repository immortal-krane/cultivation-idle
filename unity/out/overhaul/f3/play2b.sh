#!/usr/bin/env bash
# F3, second round, the rest after the pause of 27 December (play2.sh up to cam-with2 was finished). The dusk pair is played fresh. No frame times here.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f3-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); export PACK=F:/AscendantDao-packs/World-f3 FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f3-play/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
tour each-with-whole rooms -each -shots
tour each-late rooms -each -lateview
tour past-with rooms -past -only shopPoorB
tour past-late rooms -past -only shopPoorB -lateview
echo "== F3 CAMERA DONE $(date +%T)"
grep -v '^film-\|^sand-\|^isle-sand' $H/world-overhaul/prep/views/g-look.txt > $X/g-look-rest.txt
tour g-rest views -views "$P/$X/g-look-rest.txt"
run map $Q run $H/map/map-check.py -shots; keep map-pics mapcheck
run dusk-fresh $Q run out/overhaul/f3/twice.py overhaul/f3-play/dusk-fresh dusk dusk-again
tour noHouse rooms -only shopPoorB,noSuchHouse
tour rooms-divers rooms -from 8690,-2500,2.2 -only diversHouse -shots
tour rooms-camps rooms -from 2350,-3790 -only campPavilion,campTent -shots
tour lastlands lastlands -shots
tour weather weather -shots
tour moves moves -shots
tour gaits gaits -shots
tour shelter shelter -shots
tour sites sites -shots
tour life life -shots
tour under under -shots
tour stir stir -shots
tour herdlife herdlife -shots
tour wonders wonders -shots
run doors $Q run $H/doors/doors-check.py -shots; keep doors-pics doorscheck
echo "== F3 SECOND ROUND DONE $(date +%T)"
