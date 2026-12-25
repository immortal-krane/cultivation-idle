#!/bin/bash
# bash look_hair_mid.sh: both Mid heads, drawing above, model below
S="C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/mid"; cd "$(dirname "$0")"
for s in ${SEX:-male female}; do ( bash run.sh look_hair_mid.py $s > $S/lh_$s.log 2>&1; grep -E "STRANDS|TIME|Error|line [0-9]+, in" $S/lh_$s.log | grep -v CUEW; node join.mjs $S/hr_$s.jpg 560 $S/hr_${s}_f.png $S/hr_${s}_p.png $S/hr_${s}_b.png ) & done; wait
