#!/usr/bin/env bash
# The Foothills' terror twice more: in the round one ring of 26 had the wrong length, with Unity at work beside it. Its real key presses want a still PC.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/g2-play; Q="python out/overhaul/c1/quiet.py"; H=out/handover; export PACK=F:/AscendantDao-packs/World-g2 FRONT=1
eval "$(sed -n '/^closed()/,/^idle()/p' out/overhaul/g2/play2.sh | grep -v '^tour')"
until grep -q 'LOST DONE' out/overhaul/g2/lost.log; do sleep 10; done
for i in 1 2; do idle ring$i && { run ring$i $Q run $H/hunts/lairs-check.py --lairs azureFoothills; grep -h 'told by a ring' $X/ring$i.txt.log | cut -c1-250; }; done; echo "== RING DONE $(date +%T)"
