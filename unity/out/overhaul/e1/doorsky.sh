#!/usr/bin/env bash
# the home hall's door by day, at dusk and by night: the bare sheet as it was, then the sky
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/e1; Q="python out/overhaul/c1/quiet.py"; export FRONT=0 MEASURE=1 PACK=World-e1try
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
while [ -e out/overhaul/c1/HOLD ]; do sleep 5; done
touch out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT
while tasklist | grep -qi ascendantdao; do sleep 5; done
cp $X/dll/AscendantDao.Game.dll Builds/World-e1try/AscendantDao_Data/Managed/ || exit 1
run door-old $Q run $X/home.py door-old -plaindoor
run door-new $Q run $X/home.py door-new
