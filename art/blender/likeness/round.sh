#!/bin/bash
# bash round.sh <set> [res] [samples]   rebuild both masters, then render one set of views of each
 cd "$(dirname "$0")"; source stage.sh
for s in ${SEX:-male female}; do ( [ -n "$KEEP" ] || bash run.sh make.py $s > $S/mk_$s.log 2>&1; for w in ${1//,/ }; do bash run.sh shots.py $s $w $2 $3 > $S/sx_${s}_$w.log 2>&1; done
 case "$1" in *six*) node sheet.mjs $P/$s-$N-$STAGE.png $S/dr_$s $S/dr_$s;; esac
 case "$1" in *head*) node join.mjs $S/hh_$s.jpg 640 $S/hh_${s}_f.png $S/hh_${s}_q.png $S/hh_${s}_p.png $S/hh_${s}_b.png;; esac
 case "$1" in *near*) node join.mjs $S/dn1_$s.jpg 640 $S/dn_${s}_chest.png $S/dn_${s}_belt.png $S/dn_${s}_feet.png; node join.mjs $S/dn2_$s.jpg 640 $S/dn_${s}_side.png $S/dn_${s}_hem.png $S/dn_${s}_foot.png;; esac ); done
grep -hE "STRANDS|TIME saved|Error:|line [0-9]+, in" $S/mk_*.log $S/sx_*.log | grep -v CUEW
