#!/usr/bin/env bash
# Clean-up of lands 1 to 4, run x1. Start in the background straight after the Unity call. Waits for the pack, then every check of the packaged game, one
# game at a time. If it stops, the last line says where. Nothing here commits.
cd /c/Users/keife/Project/cultivation-idle/unity; N=x1; B=out/overhaul/$N; mkdir -p $B
L=redDust,blackwindMarsh,azureFoothills,willowmere; P=$(cygpath -m "$PWD")/out/handover/world-overhaul/prep/cleanup
tasklist | grep -qi fortnite && { echo "Fortnite is open"; exit 1; }
echo "== kept places and walks $(date +%T)"; (cd out/handover && python batch/chain.py after "$L" --only sites,walks) > $B/chain-after.txt 2>&1 || { tail -3 $B/chain-after.txt; exit 1; }
grep "FAIL\|STUCK\|MISSING\|NO RESULT\|DONE batch\|AGAIN" $B/chain-after.txt | cut -c1-240
echo "== pictures $(date +%T)"; bash out/handover/game.sh overhaul/$N/land -savecheck views -views "$P/views.txt" > $B/land-views.txt 2>&1; tail -2 $B/land-views.txt
echo "== folk, hunts, den, caves, Azure views $(date +%T)"; bash out/overhaul/base8/run.sh $N
echo "== stories $(date +%T)"; python out/handover/stories/story-check.py $N azureFoothills willowmere blackwindMarsh redDust emberWastes > $B/stories.txt 2>&1; grep "^==\|exceptions\|FAIL" $B/stories.txt | cut -c1-240
echo "== all done $(date +%T)"
