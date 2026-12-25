#!/bin/bash
# bash look_high.sh <what,what> <sex> [pieces|keep]   clothes only; the outline and side by side pictures when asked for
S="C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/high"; P=../../../ModelReferences/PlayerConcepts/Stages; cd "$(dirname "$0")"; s=$2
bash run.sh look_high.py $1 $s $3 > $S/lk_$s.log 2>&1; grep -E "TIME|Error|line [0-9]+, in|AGAIN" $S/lk_$s.log | cut -c1-160 | grep -v CUEW | sed "s/^/$s /"
grep -q "Error: script failed" $S/lk_$s.log && { echo "$s FAILED, no pictures"; exit 1; }
case ,$1, in *,sil,*) node iou.mjs $P/$s-04-high.png $S/sl_$s $S/ov_$s.jpg | sed "s/^/$s /";; esac
case ,$1, in *,six,*) node sheet.mjs $P/$s-04-high.png $S/dr_$s $S/dr_$s;; esac
n=""; for v in ${1//,/ }; do [ -f $S/dn_${s}_$v.png ] && [ $v != six ] && [ $v != sil ] && n="$n $S/dn_${s}_$v.png"; done; [ -n "$n" ] && node join.mjs $S/v_$s.jpg ${H:-620} $n
