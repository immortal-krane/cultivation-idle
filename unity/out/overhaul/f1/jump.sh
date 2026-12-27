#!/usr/bin/env bash
# The far jump before F1's crash of 27 Dec, 12:08 (Soul Valley to the Coast's salt pans), forty jumps a run: twice on F2, twice on F1. Then the picture run.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; P=$(cygpath -m "$PWD"); export FRONT=0
for i in 1 2; do for w in new old; do [ $w = new ] && export PACK=F:/AscendantDao-packs/World-f2 || export PACK=World; echo "== jump-$w$i $(date +%T)"; python out/overhaul/c1/quiet.py tour overhaul/f1/jump/$w$i -savecheck views -views "$P/$X/jump.txt" > $X/jump-$w$i.txt.log 2>&1; grep -E "plays|^exit|exceptions|quiet|FORTNITE|STOPPED" $X/jump-$w$i.txt.log; echo "views $(grep -c median $X/jump-$w$i.txt.log), crashed $(grep -c 'Crash!!!' $X/jump/$w$i/log.txt)"; done; done
echo "== JUMP DONE $(date +%T)"
