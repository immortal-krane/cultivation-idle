#!/bin/bash
# both heads beside their references, in parallel
S="C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad"; cd "C:/Users/keife/Project/cultivation-idle/art/blender/likeness"
for s in male female; do (timeout 115 bash run.sh look_head.py $s > $S/h_$s.log 2>&1; echo "$s $?"; grep -E "^FIT|^STRANDS|^TIME|Error|line [0-9]+, in" $S/h_$s.log | cut -c1-160 | tail -5; q=${s:0:1}; node join.mjs $S/cmp_$q.jpg 560 $S/r${q}_f.png $S/h_${s}_f.png $S/r${q}_p.png $S/h_${s}_p.png) & done; wait
