#!/bin/bash
# bash game.sh : from both masters to both light models (bake, rig, export, pack). About 7 minutes. RIG=1 skips the bake
 cd "$(dirname "$0")" || exit 1; source stage.sh
for s in ${SEX:-male female}; do ( D=../out/likeness/players/$s/$STAGE; [ -n "$RIG" ] || bash run.sh game.py $s > $S/gm_$s.log 2>&1; bash run.sh gamerig.py $s > $S/gr_$s.log 2>&1; bash run.sh export.py $s > $S/ex_$s.log 2>&1; node pack.mjs $D/$s-raw.glb $D/$s-$STAGE.glb > $S/pk_$s.log 2>&1
 bash run.sh closeup.py $s > $S/cl_$s.log 2>&1; node join.mjs $S/cl_$s.jpg 640 $S/cl_${s}_{a,b,c,d}.png ); done
grep -hE "GAME .*(baked|saved|filled|soles|tucked|flat)|Error|line [0-9]+, in|READBACK|^GLB" $S/gm_*.log $S/gr_*.log $S/ex_*.log $S/pk_*.log $S/cl_*.log | grep -v CUEW
