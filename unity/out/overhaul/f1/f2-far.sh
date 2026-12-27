#!/usr/bin/env bash
# F2, after f2.sh: the two kinds of room far from Azure, which the rooms check only finds when it starts beside them (-from)
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f2; Q="python out/overhaul/c1/quiet.py"; export PACK=F:/AscendantDao-packs/World-f2 FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f2/$n -savecheck "$@"; }
until grep -q "== F2 DONE" out/overhaul/f1/f2.log; do sleep 20; done
tour rooms-divers rooms -from 8690,-2500,2.2 -only diversHouse -shots
tour rooms-camps rooms -from 2350,-3790 -only campPavilion,campTent -shots
tour rooms-camps2 rooms -from 3570,-3640 -only campPavilion,campTent -shots
tour rooms-camps3 rooms -from 1352,-6140 -only campPavilion,campTent -shots
echo "== F2 FAR DONE $(date +%T)"
