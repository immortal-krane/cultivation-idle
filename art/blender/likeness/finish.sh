#!/bin/bash
# bash finish.sh checks | looks | copy
#   checks: saved masters and web files reopened, every clip against the game's, outline, colours, sizes
#   looks:  expressions, twelve poses, the web file moving
#   copy:   fresh pictures into compare/ (refuses any picture older than its model), then the reports
 R=../out/likeness/players; cd "$(dirname "$0")" || exit 1; source stage.sh
case "$1" in
checks) for s in male female; do bash run.sh check.py $s > $S/ck_$s.log 2>&1; done; node clips.mjs > $S/clips.txt & node size.mjs > $S/size.txt & wait
 for s in male female; do node iou.mjs $P/$s-$N-$STAGE.png $S/sl_$s $S/iou_$s.jpg > $S/iou_$s.txt; done; if [ $STAGE = mortal ]; then node sample.mjs $P > $S/colours.txt; elif [ $STAGE = mid ] || [ $STAGE = high ]; then for s in male female; do node bright.mjs $P $S $s; done > $S/colours.txt; else for s in male female; do node col.mjs $P/$s-$N-$STAGE.png $S/dr_$s | sed "s/^/$s /"; done > $S/colours.txt; fi
 grep -h "CHECK" $S/ck_*.log | cut -c1-260; grep -h "Error\|line [0-9]*, in" $S/ck_*.log | grep -v "CUEW\|Not freed"; cut -c1-300 $S/clips.txt; cut -c1-200 $S/size.txt; grep -h mean $S/iou_*.txt; ls -la $R/*/$STAGE/*-$STAGE.glb ;;
looks) for s in male female; do ( bash run.sh shots.py $s face 480 24 > $S/fx_$s.log 2>&1; node join.mjs $S/fx_$s.jpg 480 $S/fx_${s}_{blink,joy,anger,sorrow,surprise,speak_A,speak_E,speak_O}.png
 node open.mjs $R/$s/$STAGE/$s-$STAGE.glb $S/plain_$s.glb; bash run.sh webpose.py $s > $S/wb_$s.log 2>&1; node join.mjs $S/wb_$s.jpg 480 $S/wb_${s}_{Idle,Slash2,Heavy,Dodge,Run}.png ); done
 grep -h "Error\|line [0-9]*, in\|^WEB" $S/fx_*.log $S/wb_*.log | grep -v "CUEW\|Not freed" ;;
copy) for s in male female; do D=$R/$s/$STAGE; node pair.mjs $P/$s-$N-$STAGE.png $s $S $S/pr_$s.jpg
 mkdir -p "$D/compare"; while read -r from to than; do if [ "$S/$from" -nt "$D/$than" ]; then cp "$S/$from" "$D/compare/$to.jpg"; else echo "OLD PICTURE, not copied: $from"; fi; done <<E
pr_$s.jpg clothing-close-ups $s-$STAGE.blend
fx_$s.jpg expressions $s-$STAGE.blend
hh_$s.jpg head-four-angles $s-$STAGE.blend
dr_${s}_over.jpg six-angles-overlay $s-$STAGE.blend
dr_${s}_sheet.jpg six-angles-render $s-$STAGE.blend
dr_${s}_side.jpg six-angles-side-by-side $s-$STAGE.blend
iou_$s.jpg outline-overlap $s-$STAGE.blend
cl_$s.jpg light-close-ups $s-$STAGE-game.blend
pa_$s.jpg light-poses-1 $s-$STAGE-game.blend
pb_$s.jpg light-poses-2 $s-$STAGE-game.blend
wb_$s.jpg web-file-moving $s-$STAGE.glb
E
 done; if [ $STAGE = mortal ]; then python -I -X utf8 report.py; else python -I -X utf8 report_$STAGE.py; fi ;;
esac
