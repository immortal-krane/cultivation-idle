#!/usr/bin/env bash
# B3b and B3c's new insides walked in the game, one game at a time
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/b3b; H=out/handover
r() { n=$1; from=$2; only=$3; shift 3; echo "== $n $(date +%T)"; bash $H/game.sh overhaul/b3b/rooms-$n -savecheck rooms -from "$from" -only "$only" -shots "$@" > $X/rooms-$n.txt.log 2>&1; grep "^FAIL\|doors in\|exceptions\|^exit [1-9]" $X/rooms-$n.txt.log | cut -c1-400; echo "pass $(grep -c '^PASS' $X/rooms-$n.txt.log)"; }
r mother 4440,-5592 motherTree
r lampHall -2254,-5116,2.2 lampHall,stiltHouse,reedHut -each
r lampwick -2319,-5110,2.2 stiltHouse,reedHut
r seaward -905,-6280 seawardGate
r camps 2350,-3790 campPavilion,campTent -each
r camps2 3570,-3640 campPavilion,campTent -each
r camps3 1352,-6140 campPavilion,campTent -each
r hermitage 7633,2575 cliffHermitage
r peakCloud 7590,2120 peakPagoda
r peakCloud2 9349,2970 peakPagoda
r peakCloud3 8287,3248 peakPagoda
r peakCloud4 9630,2530 peakPagoda
r peakCoast 10404,880 peakPagoda
r tide 10170,70 tideTower
r soul -1584,2303 hmSoul,countryStore -each
r fens -1290,-4694 hmFens,countryStore -each
r field 3878,-3978 hmField,countryStore -each
r cloud 7759,2810 hmCloud,countryStore -each
r coast 10529,1135 hmCoast,countryStore -each
r wilds 10530,-4856 hmWilds,countryStore,stiltHouse -each
r divers2 8690,-2500,2.2 diversHouse
echo "== ROOMS DONE $(date +%T)"
