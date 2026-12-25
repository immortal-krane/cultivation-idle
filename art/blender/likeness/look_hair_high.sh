#!/bin/bash
# bash look_hair_high.sh <sex>: the drawing above, the model below: front, right side, back
S="C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/high"; P=../../../ModelReferences/PlayerConcepts/Stages; cd "$(dirname "$0")"; s=$1; x=$([ $s = male ] && echo 208 || echo 210)
bash run.sh look_hair_high.py $s > $S/lh_$s.log 2>&1; grep -E "TIME|Error|line [0-9]+, in|LOBE|STRANDS" $S/lh_$s.log | cut -c1-220
grep -q "script failed" $S/lh_$s.log && exit 1
node crop.mjs $P/$s-04-high.png $x,0,90,110 540 $S/hs1.jpg; node crop.mjs $P/$s-04-high.png 1200,0,90,110 540 $S/hs2.jpg; node crop.mjs $P/$s-04-high.png 210,512,90,110 540 $S/hs3.jpg
node join.mjs $S/hs_$s.jpg 660 $S/hs1.jpg $S/hr_${s}_f.png $S/hs2.jpg $S/hr_${s}_p.png $S/hs3.jpg $S/hr_${s}_b.png
