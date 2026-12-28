#!/usr/bin/env bash
# F3, second round, the last small ones: the shop row with every kind of shop (F-ORDER: a FAIL for a row under three is the town, then -only shop), and the two doors of each-late no group met.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f3-play; Q="python out/overhaul/c1/quiet.py"; export PACK=F:/AscendantDao-packs/World-f3 FRONT=0
B=$(sed -n '12,/^  grep/p' out/overhaul/f3/play2c.sh | sed -n '/^run()/,/^  grep/p'); closed() { while tasklist | grep -qi fortnite; do sleep 20; done; }
eval "$B"; tour() { local n=$1; shift; run $n $Q tour overhaul/f3-play/$n -savecheck "$@"; }
until grep -q 'MAIN PC PART DONE' out/overhaul/f3/play2c.log; do sleep 10; done
tour shops-with rooms -past -only shop
tour shops-late rooms -past -only shop -lateview
tour each-late-cabin rooms -from -790,665 -each -only 'cabinC at -821 E' -lateview
tour each-late-corner rooms -from 2141,-973 -each -only 'redCornerTower at 2141 E' -lateview
echo "== F3 LAST SMALL ONES DONE $(date +%T)"
