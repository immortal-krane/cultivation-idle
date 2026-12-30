#!/usr/bin/env bash
# Which part of the last lands leaves the bell and the jars unasked for those after it (in the long run all three failed, alone all pass)
cd /c/Users/keife/Project/cultivation-idle/unity; export PACK=F:/AscendantDao-packs/World-g2 FRONT=0; i=0
for p in bare,buttons darkback,dial coat,clue,bark fallenstar bystanders,clever,atnothing belongings,bush,apart swords,air,beasts,flocks lamps,pool,wood,summit; do i=$((i+1)); n=lost-$i
  python out/overhaul/c1/quiet.py tour overhaul/g2-play/$n -savecheck lastlands -only $p,harbourbell,jars > out/overhaul/g2-play/$n.txt.log 2>&1; echo "== $p $(date +%T)"; grep 'harbourbell:\|jars:\|quiet.*ran\|STOPPED\|FORTNITE\|Fortnite' out/overhaul/g2-play/$n.txt.log | cut -c1-250; done; echo "== LOST DONE"
