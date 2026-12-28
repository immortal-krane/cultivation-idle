#!/usr/bin/env bash
# F3: the badly aimed views once more, and the two dyke runs on F2 and again on F3, to tell whether trees cut open before the camera are new.
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f3-play; Q="python out/overhaul/c1/quiet.py"; P=$(cygpath -m "$PWD"); export FRONT=0
until grep -q 'LAST SMALL ONES DONE' out/overhaul/f3/play2d.log; do sleep 10; done
v() { echo "== $1 $(date +%T)"; PACK=F:/AscendantDao-packs/$2 $Q tour overhaul/f3-play/$1 -savecheck views -views "$P/out/overhaul/f3/$3" > $X/$1.txt.log 2>&1; grep 'exceptions\|STOPPED\|FORTNITE\|FAIL' $X/$1.txt.log; }
v again World-f3 again.txt; v dykes-f2 World-f2 dykes.txt; v dykes-f3 World-f3 dykes.txt
echo "== F3 VIEWS AGAIN DONE $(date +%T)"
