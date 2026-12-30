#!/usr/bin/env bash
# Checks of the pack World-e3 (steam-lore) on the second PC. Usage: bash play.sh [first|tasks|patches|more|lands|houses|mouse|long|list]
# Finished runs are skipped when it is started again; a run that was cut off is played again whole.
# To stop: make a file STOP beside this script (it ends after the run), or end python and AscendantDao.exe that this script started.
HERE=$(cd "$(dirname "$0")" && pwd); export PACK=$(cygpath -m "$HERE/World-e3") FRONT=0
cd /c/Users/keife/Project/cultivation-idle/unity || exit 1
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done # on some PCs "python" only opens the Store
[ -n "$PY" ] || { echo "MISSING: a working Python"; exit 1; }
N=second-pc/e3; X=out/$N; H=out/handover; Q="$PY out/overhaul/c1/quiet.py"; V="$(cygpath -m "$PWD")/$H/world-overhaul/prep/views"; PART=${1:-first}
[ "$PART" = list ] || mkdir -p $X
run() { local n=$1; shift
  [ "$PART" = list ] && { echo "$n: $*"; return; }
  [ -e "$X/$n.done" ] && return; [ -e "$HERE/STOP" ] && { echo "STOP is there: ended before $n"; exit; }
  echo "== $n $(date '+%a %T')"; "$@" > $X/$n.log 2>&1; echo "exit $?"
  if grep -qi fortnite $X/$n.log || grep -q STOPPED $X/$n.log; then echo "CUT OFF: $n does not count, start the script again later"; exit 1; fi
  [ -f $X/$n/places-tour.txt ] && cat $X/$n/places-tour.txt >> $X/$n.log # the places tour writes its answer only there
  grep "^FAIL\|^SAVE\|^LOOK\|exceptions\|NO RESULT\|MISSING\|wrong of\|Traceback" $X/$n.log | cut -c1-300 | head -${SHOW:-40}; echo "pass $(grep -c '^PASS' $X/$n.log) fail $(grep -c '^FAIL' $X/$n.log)"; bad=$(grep '^exit' $X/$n.log | grep -v '^exit [01]$' | head -1)
  # Many checks close with exit 1 because they have a FAIL: that is a whole answer. quiet.py prints an answer only when the check wrote it to its end;
  # the places tour writes as it goes, so there its last line counts. Anything else is played again at the next start.
  whole=1; grep -q '^PASS\|^FAIL\|median ' $X/$n.log || whole=0; [ -f $X/$n/places-tour.txt ] && { tail -1 $X/$n/places-tour.txt | grep -q '^ALL PASS\|FAILED,' || whole=0; }
  if [ -n "$bad" ] || grep -q "Traceback\|NO RESULT" $X/$n.log || [ $whole = 0 ]; then echo "NOT FINISHED: $n ${bad:-gave no whole answer}, see $X/$n.log"; mv $X/$n.log $X/$n.broken-$(date +%H%M).log; [ -d $X/$n ] && mv $X/$n $X/$n.broken-$(date +%H%M); else touch $X/$n.done; fi; }
tour() { local n=$1; shift; run $n $Q tour $N/$n -savecheck "$@"; }
last() { local n=$1; shift; tour last-$n lastlands -only $n -shots "$@"; }
is() { [ "$PART" = "$1" ] || [ "$PART" = list ]; }
sitting() { run tasks-$1-$2 $Q run out/second-pc-e3/tasks.py e3 $1 $2; } # every task of a land, over and over until nothing new opens
LANDS="mirageSands ghostlightFens blackwindMarsh southernWilds thousandIsles cloudpiercer frostpeak willowmere" # the main PC comes from the other end, after its own eight
# A land that the main PC has written down as played in the notes ("main played e3: <land>") is left out, but for Mirage Sands, which both play. Only looks at the notes, changes nothing there.
theirs() { [ "$PART" = list ] || [ $1 = mirageSands ] && return 1; local d=/c/Users/keife/Project/ascendant-dao-notes; git -C $d fetch -q 2>/dev/null || echo "the notes could not be fetched: goes by what is here"
  git -C $d show '@{u}:vault/Reference/Second-PC-checks.md' | grep -aqi "main played e3: *$1\b"; }
again() { [ "$PART" = list ] || [ -e $X/accounts/$1-$2/slot0.json ]; } # was the sitting before played here?
if is first; then # Mirage Sands was rehearsed outside the game: about 44 of its 84 tasks in the first sitting
  sitting mirageSands 1
  tour shelters-1 sites -land willowmere -only shelter_willowmere -shots
  tour shelters-2 sites -land willowmere -only shelter_willowmere -shots
fi
if is tasks; then # all lands once, then all again on the same accounts: a day of the game lasts 24 minutes
  for l in $LANDS; do if again $l 1; then sitting $l 1; elif theirs $l; then echo "== $l: the main PC has played it, left out"; else sitting $l 1; fi; done
  for l in $LANDS; do again $l 1 && sitting $l 2; done
fi
if is patches; then # the overhaul's patches and the people's, never run before: finish/patches/over-README.md and people-and-beasts.md on steam-lore
  for n in settings foeplate bow wood clouds plumes air skywell answer stormshape trailtint footing brush underroof glassmark waters elderroom wetrock fenflies; do last $n; done
  for n in bytheway strange junglevoices grazing leadbird wolfprints idoleyes pondlife; do last $n; done
  last below
  tour order lastlands -only atnothing,harbourbell,jars,motes,below,secondact # bell, jars and motes must pass after atnothing now
  run map $Q run $H/map/map-check.py -pad -shots
  tour paint-edge views -views "$V/g-look.txt" -paint test:edge -only isle-sand
  tour paint-cracks views -views "$V/g-look.txt" -paint test:cracks -only ember-
  tour sway sway -shots
  tour sway-frost sway -only frostpeak -shots
  run doors $Q run $H/doors/doors-check.py -shots
  run acts $Q run $H/acts/acts-check.py -shots
  tour dusk-round lastlands -only dusk-round
  tour dusk-far lastlands -only dusk-far
  # the old ways: each of these MUST have a FAIL, or its check proves nothing
  tour old-settings lastlands -only settings -onelist
  tour old-foeplate lastlands -only foeplate -tightplate
  tour old-wood lastlands -only wood -palewood
  tour old-skywell lastlands -only skywell -flatwell
  tour old-air lastlands -only air -nopetals
fi
if is more; then # the same cultivators go on, readied by the expansion's tool: goods, rank and crafts are given, days go by; last the festivals
  for l in $LANDS; do again $l 2 && sitting $l 3; done
  for l in $LANDS; do again $l 3 && sitting $l 4; done
  for l in $LANDS; do again $l 4 && sitting $l festivals; done
fi
if is lands; then # what the sixteen newly built lands may have broken
  tour sites sites -shots
  run folk $Q run $H/folk/folk-check.py -shots
  run doors-folk $Q run $H/doors/doors-check.py folk
  L="azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds"
  for l in $L; do run qi-$l $Q run $H/stories/story-check.py e3qi-$l qi $l; done
  for l in $L; do s=gone_$l; [ $l = fallenBattlefield ] && s=generalStands; [ $l = cloudpiercer ] && s=stairBreaker; run gone-$l $Q run $H/stories/story-check.py e3gone-$l slain $l -- -only $s; done # the same land with its terror already dead
  run keep $Q run $H/keep/keep-check.py
  run faults $Q run $H/hunts/faults-check.py -shots
  run stir $Q run $H/hunts/stir-check.py -shots
  tour herd-wilds herdlife -land southernWilds -shots
  tour herd-dust herdlife -land redDust -shots
  tour birds birds -shots
  for n in weather wonders moves gaits life shelter; do tour $n $n -shots; done
fi
if is houses; then # one house of each kind and arrangement, group by group
  while IFS='|' read -r -u 3 name from only; do [ -n "$name" ] && tour rooms-$name rooms -from "$from" -only "$only" -each -shots; done 3< out/overhaul/f3/each-groups.txt
  tour rooms-camps rooms -from 2350,-3790 -only campPavilion,campTent -shots
  tour rooms-divers rooms -from 8690,-2500,2.2 -only diversHouse -shots
fi
if is mouse; then # these move the real mouse: only while nobody uses the PC
  export FRONT=1; run hunts $Q run $H/hunts/hunts-check.py -shots; run den $Q run $H/hunts/hunts-check.py -den -shots
  for l in frostpeak mirageSands redDust willowmere azureFoothills soulValley emberWastes venomJungle blackwindMarsh leviathanCoast kunlun thousandIsles ghostlightFens fallenBattlefield cloudpiercer southernWilds; do run kings-$l $Q run $H/hunts/lairs-check.py --lairs $l --kings; run lair-$l $Q run $H/hunts/lairs-check.py --lairs $l -shots; done
  export FRONT=0
fi
is long && run long $Q run $H/journey/long-check.py -minutes 120
echo "== PART $PART DONE $(date '+%a %T')"
