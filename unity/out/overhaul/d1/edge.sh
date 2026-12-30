#!/usr/bin/env bash
# After the two hours: the forest edge by turns, and a full hunting ground with and without its small ones
cd /c/Users/keife/Project/cultivation-idle/unity; X=out/overhaul/d1; P=$(cygpath -m "$PWD"); F="$P/$X/edge.txt"
until grep -q "QUIET DONE" $X/quiet-all.log; do sleep 30; done
I=$(cygpath -w "$PWD/out/overhaul/c2/idle.ps1"); eval "$(sed -n "/^look()/,/^V=/p" $X/ft.sh | grep -v "^V=")"
echo "== edge starts $(date +%T)"
one e-cold World "$F"
for i in 1 2 3; do one e-new$i World "$F"; one e-old$i World-c2b "$F"; one e-ground$i World "$F" -ground 0; one e-woods$i World "$F" -wildseach; done
export PACK=World; wait_quiet
for n in a b; do for s in "" "-plainherd"; do echo "== herdlife $s $n $(date +%T)"; python out/overhaul/c1/quiet.py tour overhaul/d1/herd-q$n$s -savecheck herdlife $s > $X/herd-q$n$s.txt.log 2>&1; grep -h TIME $X/herd-q$n$s.txt.log; done; done
echo "== EDGE DONE $(date +%T)"
