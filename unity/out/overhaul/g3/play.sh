#!/usr/bin/env bash
# G3, first round: the fourteen patches' own checks (F-ORDER.md, last three sections), then the old ways, which must FAIL. A draft: written before the pack was made.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g3-play; H=out/handover; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); V="$P/$H/world-overhaul/prep/views/g-look.txt"; export PACK=F:/AscendantDao-packs/World-g3 FRONT=0
closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
run() { local n=$1 try; shift
  for try in 1 2 3; do closed; echo "== $n $(date +%T)"; "$@" > $X/$n.txt.log 2>&1; echo "exit $? at $(date +%T)"; grep -q "FORTNITE\|Fortnite is open\|STOPPED our own game" $X/$n.txt.log || break
    cp $X/$n.txt.log $X/$n-cut-$try.txt.log; cp $X/$n/savecheck-*sofar.txt $X/$n-cut-$try.txt 2>/dev/null; echo "cut off at try $try: $(grep "FORTNITE\|STOPPED our own game" $X/$n.txt.log | tail -1)"; done
  grep "^FAIL\|: FAIL\|; FAIL\|^LOOK\|^TIME\|exceptions\|STOPPED\|NO RESULT\|MISSING\|wrong of\|tried\|Traceback\|^\[quiet" $X/$n.txt.log | cut -c1-400; echo "pass $(grep -c 'PASS' $X/$n.txt.log)"; }
tour() { local n=$1; shift; run $n $Q tour overhaul/g3-play/$n -savecheck "$@"; }
for n in settings foeplate bow divers wood clouds plumes air skywell answer; do tour $n lastlands -only $n -shots; done
tour below lastlands -only below -shots
tour order lastlands -only atnothing,harbourbell,jars,motes,below,secondact # the sword put away, below last: bell and jars must pass after atnothing
run map $Q run $H/map/map-check.py -pad -shots
run den $Q run $H/hunts/hunts-check.py -den -shots # wants a still PC: FRONT=1, see g2/play2.sh
tour paint-edge views -views "$V" -paint test:edge -only isle-sand
tour paint-cracks views -views "$V" -paint test:cracks -only ember-
tour sway sway -shots
tour sway-frost sway -only frostpeak -shots
run doors $Q run $H/doors/doors-check.py -shots # wtLoftHouse, wtDustTallHouse, crossTower: does the turned view jolt?
tour under under -shots
run acts $Q run $H/acts/acts-check.py -shots
tour dusk-round lastlands -only dusk-round
tour dusk-far lastlands -only dusk-far
echo "== G3 OWN PARTS DONE $(date +%T)"
tour old-settings lastlands -only settings -onelist
tour old-foeplate lastlands -only foeplate -tightplate
tour old-wood lastlands -only wood -palewood
tour old-skywell lastlands -only skywell -flatwell
tour old-air lastlands -only air -nopetals
echo "== G3 FIRST ROUND DONE $(date +%T)"
