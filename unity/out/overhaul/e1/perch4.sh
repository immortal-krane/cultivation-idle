#!/usr/bin/env bash
# Frostpeak's dragon alone, until both blocks were tried, three times at the most
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/e1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; export FRONT=1 MEASURE=1 PACK=World-e1try
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
touch out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT
while tasklist | grep -qi ascendantdao; do sleep 5; done
for i in 1 2 3; do idle perch4-$i && run perch4-$i $Q run $H/hunts/lairs-check.py --lairs frostpeak --only perch -shots; grep -hE "block|round a wall" $X/perch4-$i.txt.log; [ $(grep -c "strikes them there\|gives up after\|neither" $X/perch4-$i.txt.log) -ge 2 ] && break; done
