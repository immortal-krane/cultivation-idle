#!/usr/bin/env bash
# G1: dusk by itself, and the two lairs the second PC failed on F3; no new run after 13:20
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g1-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/h-paint.txt"; export PACK=F:/AscendantDao-packs/World-g1 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g1-play/$n -savecheck "$@"; }
early() { [ "$(date +%H%M)" -lt 1320 ]; }
early && tour dusk lastlands -only dusk -shots
early && run lairs-venom $Q run $H/hunts/lairs-check.py --lairs venomJungle --only perch
early && run lairs-wilds $Q run $H/hunts/lairs-check.py --lairs southernWilds --only perch -shots
echo "== G1 FIFTH ROUND DONE $(date +%T)"
