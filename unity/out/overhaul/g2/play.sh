#!/usr/bin/env bash
# G2, first round: the nineteen patches' own checks (F-ORDER.md, last section), their pictures, and the old ways, which must FAIL
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g2-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/h-paint.txt"; export PACK=F:/AscendantDao-packs/World-g2 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g2-play/$n -savecheck "$@"; }
part() { tour $1 lastlands -only $1 -shots; }
tour below-bush lastlands -only below,bush -shots
run below-twice $Q run out/overhaul/f3/twice.py overhaul/g2-play/below-twice below below-again
for n in secondact pageopen keyline bare harbourbell seatground jars divers bow loosestone walkers starfloor; do part $n; done
echo "== G2 OWN PARTS DONE $(date +%T)"
for n in coral foam ruts drifts lawns; do tour paint-$n views -views "$V" -paint test:$n -only $n-; done
tour paint-all views -views "$V"
tour paint-none views -views "$V" -nopaint all
tour old-secondact lastlands -only secondact -onepress
tour old-jars lastlands -only jars -nojars
echo "== G2 FIRST ROUND DONE $(date +%T)"
