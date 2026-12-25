#!/bin/bash
# bash lm.sh <what> [pieces] : both players' Mid clothes at once, then one contact sheet each
S=C:/Users/keife/AppData/Local/Temp/claude/s/884362576769/scratchpad/mid; for s in ${X:-male female}; do bash look_mid.sh $1 $s $2 & done > $S/lm.log 2>&1; wait; grep -E "TIME all|Error|mid.py\", line|FAILED|mean|AGAIN" $S/lm.log | cut -c1-170
for s in ${X:-male female}; do node join.mjs $S/v_$s.jpg ${H:-620} $(for v in ${1//,/ }; do echo $S/dn_${s}_$v.png; done); done
