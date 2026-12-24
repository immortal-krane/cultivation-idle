#!/usr/bin/env bash
# B3a's new insides walked in the game, one game at a time
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/b3a; H=out/handover
r() { n=$1; from=$2; only=$3; shift 3; echo "== $n $(date +%T)"; bash $H/game.sh overhaul/b3a/rooms-$n -savecheck rooms -from "$from" -only "$only" -shots "$@" > $X/rooms-$n.txt.log 2>&1; grep "^FAIL\|doors in\|exceptions\|^exit [1-9]" $X/rooms-$n.txt.log | cut -c1-400; echo "pass $(grep -c '^PASS' $X/rooms-$n.txt.log)"; }
r mother 4440,-5592 motherTree
r perch 4834,-5399 perchA,perchB,stiltHouse -each
r sun 6517,-3511 sunPagoda
r peakMirage 7885,-3360 peakPagoda,caravanserai -each
r mirage 6455,-3790 hmMirage,countryStore -each
r pearl 9200,-1864 pearlPalace
r divers 8700,-2512 diversHouse -each
r hulk 8448,-2688 pirateHulk
r peakIsles 9638,-1824 peakPagoda
r lakeIsle 9534,-3186 lakePagoda
r isles 9150,-2035 hmIsles,stiltHouse,junk -each
r islesDeep 9304,-2030 hmIslesDeepHouse
r islesHall 9225,-2068 hmIslesHall
r furnace 6075,-635 furnacePalace,redGate,redCornerTower,caravanserai,cinderGate -each
r gate6 7169,-2030 cinderGate
r inn 6088,-625 inn
r dust 2320,-1190 wtDustTallHouse,redGate,redCornerTower -each
r wardbell 53,-160 wardBellTower
echo "== ROOMS DONE $(date +%T)"
