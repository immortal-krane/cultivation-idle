#!/usr/bin/env bash
# after C2b's round: the plain movement again, the two checks with their own mends (World-c2btry: the packed game, only DoorTour and FolkTour differ), then the frame times
cd /c/Users/keife/Project/cultivation-idle/unity; until grep -q "C2B ROUND DONE" out/overhaul/c2b/run.log; do sleep 15; done
eval "$(sed -n 1,10p out/overhaul/c2/run-b2.sh)"; export FRONT=0
tour moves-plain2 moves -plainmoves
export PACK=World-c2btry
run doors3 $Q run $H/doors/doors-check.py -shots; keep doors3-pics doorscheck
run folk3 $Q run $H/folk/folk-check.py -shots; keep folk3-pics folkcheck
export PACK=World
echo "== EXTRAS DONE $(date +%T)"
bash out/overhaul/c2/frames-b.sh
echo "== NIGHT DONE $(date +%T)"
