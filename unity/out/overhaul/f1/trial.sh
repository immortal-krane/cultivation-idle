#!/usr/bin/env bash
# before the round: behind a banyan with F1's bark and the old way, and the two rooms again; both on the trial copy
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/f1; Q="python out/overhaul/c1/quiet.py"; export FRONT=0
B=$(sed -n '/^closed()/,/^  grep/p;/^idle()/p' out/overhaul/d1/run.sh); eval "$B"
tour() { local n=$1; shift; run $n $Q tour overhaul/f1/$n -savecheck "$@"; }
cp --remove-destination $X/try/AscendantDao.Game.dll Builds/World-f1try/AscendantDao_Data/Managed/AscendantDao.Game.dll; export PACK=World-f1try
tour f-downpour lastlands -only rain -shots

echo "== TRIAL DONE $(date +%T)"
