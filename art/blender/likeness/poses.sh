#!/bin/bash
# bash poses.sh [res] [samples]: both light figures in twelve poses from the game's clips
 cd "$(dirname "$0")" || exit 1; source stage.sh
for s in ${SEX:-male female}; do ( bash run.sh poses.py $s ${1:-420} ${2:-20} > $S/ps_$s.log 2>&1 || true; if grep -q "Error: script failed" $S/ps_$s.log; then grep -E "Error|line [0-9]+, in" $S/ps_$s.log; exit; fi
 node join.mjs $S/pa_$s.jpg 420 $S/ps_${s}_{REST_25,Idle_0,Idle_180,Walk_40,Walk_90,Run_40}.png; node join.mjs $S/pb_$s.jpg 420 $S/ps_${s}_{Kneel_40,SwordGuard_25,Attack_25,SwordThrust_60,Cast_25,Swim_60}.png ); done
