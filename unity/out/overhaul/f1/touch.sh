#!/usr/bin/env bash
# round F: what the patches touch, on the packed game alone
cd /c/Users/keife/Project/cultivation-idle/unity; eval "$(sed -n '1,/^idle()/p' out/overhaul/d1/run.sh)"; X=out/overhaul/f1; mkdir -p $X; export PACK=World FRONT=0
tour() { local n=$1; shift; run $n $Q tour overhaul/f1/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
[ $# -gt 0 ] || set -- coat rain red struck out motes smoke bark thunder water air lair scraps mist fish heels
for c in "$@"; do tour f-$c lastlands -only $c -shots; done
run f-map $Q run $H/map/map-check.py -shots; keep f-map-pics mapcheck
tour f-rooms rooms -only shopPoorB,wtLoftHouse,wtDustTallHouse,crossTower,countryStore,lakePagoda -each -shots
tour f-shoal lastlands -only pool,wood -shots
echo "== F1 TOUCH DONE $(date +%T)"
