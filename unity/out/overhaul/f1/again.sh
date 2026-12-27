#!/usr/bin/env bash
# again.sh <name> <script and arguments>   one run of F1 played again between two runs of the round
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; H=out/handover; Q="python out/overhaul/c1/quiet.py"; export PACK=World FRONT=1 MEASURE=1
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
touch out/overhaul/c1/HOLD; trap 'rm -f out/overhaul/c1/HOLD' EXIT; n=$1; shift
for t in 1 2; do run $n-$t $Q run $H/"$@"; mkdir -p $X/$n-$t; cp out/huntscheck/*.png $X/$n-$t/; done
