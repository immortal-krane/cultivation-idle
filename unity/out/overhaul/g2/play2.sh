#!/usr/bin/env bash
# G2, this PC's half of the usual round (the second PC has the rest): the last lands in one piece, then what needs the mouse, each only after five still minutes. No costs here: those want Unity closed.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g2-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/h-paint.txt"; export PACK=F:/AscendantDao-packs/World-g2 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g2-play/$n -savecheck "$@"; }
idle() { local n=0 s; while s=$(powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1")" 300 | tr -d '\r'); echo "$s" | grep -q "input\|fortnite\|our game"; do [ $((n++)) = 0 ] && echo "waiting for a quiet PC $(date +%T): $s"; [ $n -gt 240 ] && { echo "NOT PLAYED, the PC was never quiet: $1"; return 1; }; sleep 45; done; }
tour lastlands lastlands -shots
echo "== G2 LAST LANDS DONE $(date +%T)"
export FRONT=1 # the real mouse
idle hunts && run hunts $Q run $H/hunts/hunts-check.py -shots
idle den && run den $Q run $H/hunts/hunts-check.py -den -shots
for l in azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds; do idle lairs-$l && run lairs-$l $Q run $H/hunts/lairs-check.py --lairs $l -shots; done
echo "== G2 HERE DONE $(date +%T)"
