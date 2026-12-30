#!/usr/bin/env bash
# G1, first round (NEXT-PACK.md, parts 3 and 4): each draft's own check with its pictures, those that may cost a draft its place first; the paint; then the old ways, which must FAIL. No frame times. Every run under twenty minutes; one cut off keeps its log and what it found.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g1-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/h-paint.txt"; export PACK=F:/AscendantDao-packs/World-g1 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g1-play/$n -savecheck "$@"; }
part() { tour $1 lastlands -only $1 -shots; }
for n in divers bow darkback isle loosestone clever; do part $n; done
tour lawns views -views "$V" -paint test:lawns -only lawns-
echo "== G1 JUDGE FIRST DONE $(date +%T)"
for n in pens walkers apart atnothing bystanders belongings mapplate starfloor clue loneflower fallenstar; do part $n; done
run buttons $Q run out/overhaul/f1/buttons.py $X/buttons -shots
tour life life -shots
for n in ruts stone banks mud moss foam coral drifts; do tour paint-$n views -views "$V" -paint test:$n -only $n-; done
tour paint-all views -views "$V"
tour paint-none views -views "$V" -nopaint all
echo "== G1 OWN CHECKS DONE $(date +%T)"
old() { tour old-$1 lastlands -only $1 $2; }
old pens -emptypens; old walkers -nowalkers; old divers -nodivers; old apart -throughherd; old bow -nobow; old atnothing -artsatnothing; old bystanders -nobystanders; old belongings -nothings; old darkback -noback; old clever -noclever; old starfloor -nostars; old clue -noclues; old fallenstar -nostarfall
tour old-life life -notrades
echo "== G1 FIRST ROUND DONE $(date +%T)"
