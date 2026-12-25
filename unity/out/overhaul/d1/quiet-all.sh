#!/usr/bin/env bash
# D1's measurements in the quiet: frame times by turns, the drafts that print their own TIME, then the two hours
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/d1; export PACK=World; Q="python out/overhaul/c1/quiet.py"
bash $X/ft.sh > $X/ft.log 2>&1; tail -2 $X/ft.log
for t in wonders lastlands heat; do echo "== $t-q $(date +%T)"; $Q tour overhaul/d1/$t-q -savecheck $t > $X/$t-q.txt.log 2>&1; grep -h TIME $X/$t-q.txt.log | cut -c1-200; done
echo "== TIMES DONE $(date +%T)"
$Q run out/handover/journey/long-check.py > $X/long.txt.log 2>&1; echo "exit $? $(date +%T)"; grep -E "FAIL|LOOK|exceptions|^\[quiet" $X/long.txt.log | cut -c1-300
echo "== QUIET DONE $(date +%T)"
