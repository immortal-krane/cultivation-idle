#!/usr/bin/env bash
# G1: the last lands after the mine, in pieces, since the whole run stays down there; before the quiet window
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g1-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/h-paint.txt"; export PACK=F:/AscendantDao-packs/World-g1 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g1-play/$n -savecheck "$@"; }
export MEASURE=1 # keep waits behind HOLD
tour last-a lastlands -only bush,dial,fish,heels -shots
tour last-b lastlands -only lair,motes,out,pond,rain -shots
tour last-c lastlands -only red,scraps,smoke,struck,swimmers,thunder,water -shots
echo "== LAST LANDS DONE $(date +%T)"
