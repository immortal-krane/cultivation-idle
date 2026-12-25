#!/bin/bash
# bash look_early.sh <what> <sex> [pieces]   clothes only, then the outline and the side by side pictures
S="C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/early"; P=../../../ModelReferences/PlayerConcepts/Stages; cd "$(dirname "$0")"; s=$2
bash run.sh look_early.py $1 $s $3 > $S/lk_$s.log 2>&1; grep -E "TIME|Error|line [0-9]+, in|AGAIN|MADE" $S/lk_$s.log | cut -c1-160 | grep -v CUEW | sed "s/^/$s /"
grep -q "Error: script failed" $S/lk_$s.log && { echo "$s FAILED, no pictures"; exit 1; }
case $1 in both|quick|sil) node iou.mjs $P/$s-02-early.png $S/sl_$s $S/ov_$s.jpg | sed "s/^/$s /";; esac
case $1 in both|six) node sheet.mjs $P/$s-02-early.png $S/dr_$s $S/dr_$s;; esac
case $1 in both|quick|near) node pair.mjs $P/$s-02-early.png $s $S $S/pr_$s.jpg; node join.mjs $S/cz_$s.jpg 560 $S/dn_${s}_cuff.png $S/dn_${s}_hip.png $S/dn_${s}_side.png;; esac
