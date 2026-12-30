#!/usr/bin/env bash
# F2, last: the two small shops at every door, as F1 was played (33 of 46 failed), with the turn and the height, without the one, without the other
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f2; Q="python out/overhaul/c1/quiet.py"; export PACK=F:/AscendantDao-packs/World-f2 FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f2/$n -savecheck "$@"; }
until grep -q "== F2 PERCH DONE" out/overhaul/f1/f2-perch.log; do sleep 20; done
tour all-rooms rooms -only shopPoorB,countryStore
tour all-rooms-nohigh rooms -only shopPoorB,countryStore -nohigh
tour all-rooms-noturn rooms -only shopPoorB,countryStore -noturn
tour bush-again lastlands -only bush
echo "== F2 ROOMS DONE $(date +%T)"
