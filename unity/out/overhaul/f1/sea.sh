#!/usr/bin/env bash
# the water looked at and measured over the sea, and the pier's piles with the old water
cd /c/Users/keife/Project/cultivation-idle/unity; eval "$(sed -n '1,/^idle()/p' out/overhaul/d1/run.sh)"; X=out/overhaul/f1; export PACK=World-f1try FRONT=0
tour() { local n=$1; shift; run $n $Q tour overhaul/f1/$n -savecheck "$@"; }
tour f-sea lastlands -only water -shots
tour f-fish-old lastlands -only fish -shots -water 0
echo "== SEA DONE $(date +%T)"
