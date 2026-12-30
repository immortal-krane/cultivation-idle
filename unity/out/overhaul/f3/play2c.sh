#!/usr/bin/env bash
# F3, second round, from 28 December: each-with-whole was cut off twice near its end when Unity took the memory (what it found: each-with-try2-sofar.txt), so only its last kinds of room are played here, then the rest of play2b.sh. A run cut off keeps what it found (<name>-cut-<try>.txt).
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f3-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); export PACK=F:/AscendantDao-packs/World-f3 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3 4; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -qi "fortnite\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "Fortnite opened or memory ran out: cut off at try $try"; done
  grep "^FAIL\|^LOOK\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-300; echo "pass $(grep -c '^PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/f3-play/$n -savecheck "$@"; }
keep() { mkdir -p $X/$1; cp out/$2/*.png $X/$1/ 2>/dev/null; }
tour each-with-end1 rooms -from 3514,-1000 -only customsHouse,wtDustShopLow,wtDustLongHouse,wtDustDeepHouse,wtDustTallHouse,wtDustHall -each -shots
run() { local n=$1 try; shift  # as above, and a run cut off keeps its log too, with the line that says why
  for try in 1 2 3 4; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -qi "fortnite\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep -i "fortnite\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|^LOOK\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|doors tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-300; echo "pass $(grep -c '^PASS' $X/$n.txt.log)"; }
tour each-with-end2 rooms -from 2822,2550 -only hmFrostShopTall -each -shots
# each-late in groups of about ten minutes (each-groups.py): the same doors as each-with, in its order
while IFS='|' read -r -u 3 name from only; do tour each-late-$name rooms -from "$from" -only "$only" -each -lateview; done 3< out/overhaul/f3/each-groups.txt
tour each-late-end1 rooms -from 3514,-1000 -only customsHouse,wtDustShopLow,wtDustLongHouse,wtDustDeepHouse,wtDustTallHouse,wtDustHall -each -lateview
tour each-late-end2 rooms -from 2822,2550 -only hmFrostShopTall -each -lateview
tour past-with rooms -past -only shopPoorB
tour past-late rooms -past -only shopPoorB -lateview
echo "== F3 CAMERA DONE $(date +%T)"
grep -v '^film-\|^sand-\|^isle-sand' $H/world-overhaul/prep/views/g-look.txt > $X/g-look-rest.txt
tour g-rest views -views "$P/$X/g-look-rest.txt"
run map $Q run $H/map/map-check.py -shots; keep map-pics mapcheck
run dusk-fresh $Q run out/overhaul/f3/twice.py overhaul/f3-play/dusk-fresh dusk dusk-again
run travel-again $Q run $H/journey/journey-check.py -cases
echo "== F3 MAIN PC PART DONE $(date +%T)"
