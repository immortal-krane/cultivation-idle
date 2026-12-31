#!/usr/bin/env bash
# Checks of the pack World-e5 (steam-lore) on the second PC. Usage: bash play.sh [friday|places|stops|checks|patches|tasks|uses|more|lands|houses|walks|spare|mouse|long|list]
# Finished runs are skipped when it is started again; a run that was cut off is played again whole.
# To stop: make a file STOP beside this script (it ends after the run), or end python and AscendantDao.exe that this script started.
HERE=$(cd "$(dirname "$0")" && pwd); export PACK=$(cygpath -m "$HERE/World-e5") FRONT=0
cd /c/Users/keife/Project/cultivation-idle/unity || exit 1
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done # on some PCs "python" only opens the Store
[ -n "$PY" ] || { echo "MISSING: a working Python"; exit 1; }
N=second-pc/e5; X=out/$N; H=out/handover; Q="$PY out/second-pc-e5/quiet.py"; V="$(cygpath -m "$PWD")/$H/world-overhaul/prep/views"; PART=${1:-friday}
[ "$PART" = list ] || mkdir -p $X
tell() { $PY out/second-pc-e5/report.py e5 $1 | grep -v ^written; } # into the notes after every run; sent at most every 30 minutes, and at the end of every part
trap '[ "$PART" = list ] || tell send' EXIT # also when it is stopped or a game broke off
run() { local n=$1; shift
  [ "$PART" = list ] && { echo "$n: $*"; return; }
  [ -e "$X/$n.done" ] && return
  if [ "$PART" = spare ]; then case " $ONLY " in *" $n "*) ;; *) return;; esac; fi # ONLY="last-gale storm-stands" bash play.sh spare
  # What an older pack played to its end on this PC without a FAIL is not played again, but for what a later pack changed.
  case $PART in patches|checks) for o in e4 e3; do [ -e "out/second-pc/$o/$n.done" ] && ! grep -q '^FAIL' "out/second-pc/$o/$n.log" 2>/dev/null || continue
    case $o/$n in */last-bow|*/last-order|*/order|*/last-bouts|e3/last-bytheway|e3/last-strange|e3/last-waters|e3/last-pondlife|e3/last-fenflies|e3/sway*) ;; *) echo "== $n: good in World-$o, left out"; return;; esac; done;; esac
  [ -e "$HERE/STOP" ] && { echo "STOP is there: ended before $n"; exit; }
  echo "== $n $(date '+%a %T')"; "$@" > $X/$n.log 2>&1; echo "exit $?"
  if grep -qi fortnite $X/$n.log || grep -q STOPPED $X/$n.log; then echo "CUT OFF: $n does not count, start the script again later"; exit 1; fi
  [ -f $X/$n/places-tour.txt ] && cat $X/$n/places-tour.txt >> $X/$n.log # the places tour writes its answer only there
  grep "^FAIL\|^SAVE\|^LOOK\|exceptions\|NO RESULT\|MISSING\|wrong of\|Traceback" $X/$n.log | cut -c1-300 | head -${SHOW:-40}; echo "pass $(grep -c '^PASS' $X/$n.log) fail $(grep -c '^FAIL' $X/$n.log)"; bad=$(grep '^exit' $X/$n.log | grep -v '^exit [01]$' | head -1)
  # Many checks close with exit 1 because they have a FAIL: that is a whole answer. quiet.py prints an answer only when the check wrote it to its end;
  # the places tour writes as it goes, so there its last line counts. Anything else is played again at the next start.
  whole=1; grep -q '^PASS\|^FAIL\|^LOOK\|median ' $X/$n.log || whole=0; [ -f $X/$n/places-tour.txt ] && { tail -1 $X/$n/places-tour.txt | grep -q '^ALL PASS\|FAILED,' || whole=0; }
  if [ -n "$bad" ] || grep -q "Traceback\|NO RESULT" $X/$n.log || [ $whole = 0 ]; then echo "NOT FINISHED: $n ${bad:-gave no whole answer}, see $X/$n.log"; mv $X/$n.log $X/$n.broken-$(date +%H%M).log; [ -d $X/$n ] && mv $X/$n $X/$n.broken-$(date +%H%M); else touch $X/$n.done; fi; tell send-if-old; }
tour() { local n=$1; shift; run $n $Q tour $N/$n -savecheck "$@"; }
last() { local n=$1; shift; tour last-$n lastlands -only $n -shots "$@"; }
is() { [ "$PART" = "$1" ] || [ "$PART" = list ]; }
sitting() { run tasks-$1-$2 $Q run out/second-pc-e5/tasks.py e5 $1 $2; } # every task of a land, over and over until nothing new opens
one() { local n=$1 a=$2; shift 2; run $n $Q run out/second-pc-e5/one.py $N/$n $a -savecheck "$@"; } # on a copy of a made account
made() { [ "$PART" = list ] || [ -e $X/made/$1/slot0.json ] || { mkdir -p $X/made; local d=$1; shift; echo "== makes the account $d"; rm -rf "$X/made/$d"; node "$@" || echo "MISSING: the account $d was not made"; }; }
have() { [ "$PART" != list ] || return 1; local k; for k in 2 3 4; do [ $k -ge $2 ] && [ -e $X/accounts/$1-$k/slot0.json ] && return; done; return 1; } # that sitting or a later one is there
LANDS="mirageSands ghostlightFens blackwindMarsh southernWilds thousandIsles cloudpiercer frostpeak willowmere" # agreed with the expansion; the main PC plays the other eight
if is friday; then # until Friday 1 January, 2:00: what closes the most rows for a minute (docs/world-plan/finish/TO-FRIDAY.md on steam-lore, 30 Dec). After it: places
  while read -r -u 3 l s; do [ "$PART" = list ] || ls $X/accounts/$l-*/slot0.json >/dev/null 2>&1 && sitting $l $s; done 3<<'ORDER'
frostpeak asks
cloudpiercer asks
mirageSands asks
thousandIsles asks
willowmere 5
frostpeak 5
willowmere uses
thousandIsles 5
willowmere festivals
frostpeak uses
thousandIsles uses
mirageSands 5
cloudpiercer uses
ghostlightFens uses
cloudpiercer 5
ghostlightFens 5
mirageSands uses
ghostlightFens festivals
ORDER
  tour second-again views -views "$V/e3-second-again.txt" # other angles on 20 rows whose picture missed the thing, about 7 minutes
  for l in $LANDS; do # where makers had their hands full in uses ("You have 4 things being made already") nobody took an order: once more, with free hands
    [ "$PART" = list ] || { [ -e $X/tasks-$l-uses.done ] && grep -q '4 things being made' $X/tasks-$l-uses/places-uses.txt && ! grep -q 'unfinished taken off' $X/tasks-$l-uses.log; } 2>/dev/null && sitting $l orders; done
fi
if is stops; then # the owner's walk with their points, ledger/STOPS-9-16.md: lands-13-16 judges the pictures
  for f in $H/world-overhaul/prep/views/e4-stops-*.txt; do [ -e "$f" ] && tour stops-$(basename $f .txt) views -views "$(cygpath -m "$PWD")/$f"; done
  for f in $H/world-overhaul/prep/routes/stops-*.txt; do [ -e "$f" ] && for r in $(grep -o '^stop-[a-zA-Z0-9]*' $f); do tour road-$r road -route "$(cygpath -m "$PWD")/$f" -only $r -every 25; done; done
  last isle
  tour walk-views views -views "$V/walk-e4.txt" # the walk's stops before those, ledger/STOPS-A-8.md: prep-6-8 judges the pictures
  for r in falls hermit den mill well hundred bell halls oasis; do tour walk-$r road -route "$(cygpath -m "$PWD")/$H/world-overhaul/prep/routes/walk-e4.txt" -only walk-$r -every 25; done
fi
if is checks; then # what nobody has played: World-e3's and World-e5's new checks
  E="$(cygpath -m "$PWD")/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js"; T="$(cygpath -m "$PWD")/out/second-pc-e5/lore/unity/tools"; M=$X/made
  for n in ferryride followed mountways swordways bodyways beastsheet bytheway strange; do last $n; done # the most open rows for a minute first
  last bouts
  tour old-bouts lastlands -only bouts -noboutfarther # MUST say "no place for it" at Cinderforge
  made sect $T/own-sect-save.cjs $M/sect; made young $T/young-save.cjs "$E" $M/young
  for n in submitted tabcloses pagefalls; do one last-$n $M/sect lastlands -only $n -shots; done
  one last-mapyoung $M/young lastlands -only mapyoung -shots
  one noshared - noshared -shared "$(cygpath -m "$HERE")/there-is-no-such-folder"
  for n in stallseller promptlook lanes; do last $n; done
  tour one-second views -views "$V/e3-one-picture-second.txt"
  for n in stairways viewways duskfar; do last $n; done
fi
if is patches; then # the overhaul's patches and the people's, never run before: out/second-pc/e5-notes/over-README.md and people-and-beasts.md
  for n in settings foeplate bow wood clouds plumes air skywell answer stormshape trailtint footing brush underroof glassmark waters elderroom wetrock fenflies; do last $n; done
  for n in grazing leadbird wolfprints idoleyes pondlife; do last $n; done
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
if is tasks; then # the main PC's cultivators go on: their first sitting was played there in World-e3 and came with the folder. What this PC played in World-e4 was brought over by setup.sh and is not played again
  for l in $LANDS; do have $l 2 || sitting $l 2; done # plain play still
  for l in $LANDS; do [ "$PART" = list ] || { ! have $l 3 && have $l 2; } && sitting $l 3; done # readied: goods, rank and crafts are given, days go by
fi
if is more; then # the same cultivators once more, then one sitting for each festival
  for l in $LANDS; do [ "$PART" = list ] || { ! have $l 4 && have $l 3; } && sitting $l 4; done
  for l in $LANDS; do [ "$PART" = list ] || have $l 4 && sitting $l festivals; done
fi
# Every place of a land: played, walked to, saved in, opened again, seen by day and by night (docs/world-plan/finish/PLAY-PLACES.md, in e5-notes). It goes on where it stopped.
places() { local l=$1 n=places-$1 a t="$(cygpath -m "$PWD")/out/second-pc-e5/lore/docs/world-plan/finish/play-places.mjs" o="$(cygpath -m "$PWD")/$X/places-$1"
  [ "$PART" = list ] && { echo "$n: node play-places.mjs run $l --sit 5 --ready, on the newest account of the land"; return; }
  [ -e "$X/$n.done" ] && { inside $l "$o"; return; }; [ -e "$HERE/STOP" ] && { echo "STOP is there: ended before $n"; exit; }
  a=$(ls -td $X/accounts/$l-*/ 2>/dev/null | head -1); [ -n "$a" ] || { echo "MISSING: no account of $l"; return; }
  echo "== $n $(date '+%a %T'), from $a"; node "$t" run $l --pack "$PACK" --account "$a" --out "$o" --sit 5 --ready --quiet "$(cygpath -m "$PWD")/out/second-pc-e5/quiet.py" >> $X/$n.log 2>&1; local c=$?; tail -3 $X/$n.log
  [ $c = 0 ] || { echo "NOT FINISHED: $n, see $X/$n.log; start the part again and it goes on"; grep -qi 'fortnite' <(tail -3 $X/$n.log) && exit 1; return; }
  tail -1 $X/$n.log | grep -q '^played' || { echo "NOT FINISHED: $n was stopped"; exit; }
  node "$t" judge "$o" > $X/$n-judged.txt 2>&1 || { echo "NOT JUDGED: $n, see $X/$n-judged.txt"; return; }
  echo "LOOK $(grep -c '^LOOK' $X/$n-judged.txt), OPEN $(grep -c '^OPEN' $X/$n-judged.txt)"; touch $X/$n.done; tell send-if-old; inside $l "$o"; }
# Four more pictures of each place, from among its things: the two of the run stand at its edge and show only trees in a wood.
inside() { local l=$1 o=$2 f="$2/views-inside.txt"; [ -e "$X/inside-$l.done" ] && return
  node "$(cygpath -m "$PWD")/out/second-pc-e5/lore/docs/world-plan/finish/views-inside.mjs" "$o" "$f" && [ -s "$f" ] || { echo "NO PICTURES FROM INSIDE: $l"; return; }
  one inside-$l "$o/account" views -views "$f"; }
if is places && [ "$PART" != list ] && ! grep -q "^PLACES: yes" ../Reference/Second-PC-checks.md; then echo "places is not open yet: the main PC tries it first and then writes the line \"PLACES: yes\" into Reference/Second-PC-checks.md"; exit; fi
if is places; then
  for l in mirageSands ghostlightFens thousandIsles cloudpiercer frostpeak willowmere; do places $l # the Marsh and the Wilds are built again for World-e6: not in World-e5
    [ "$PART" = list ] || [ -e $X/places-first-seen ] || [ ! -e $X/inside-$l.done ] || { echo "LOOK FIRST: the first land ends here. Look at its pictures and answers (START-HERE.md, places), write them into the notes, then: touch unity/$X/places-first-seen, and start the part again"; exit; }
  done
fi
if is uses; then # -use is good, says the main PC (29 Dec): two visits to each land, at least 21 days apart, both accounts kept
  for l in $LANDS; do [ "$PART" = list ] || have $l 3 && sitting $l uses; done
fi
if is lands; then # what the sixteen newly built lands may have broken
  tour sites sites -shots
  run folk $Q run $H/folk/folk-check.py -shots
  run doors-folk $Q run $H/doors/doors-check.py folk
  L="azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds"
  for l in $L; do run qi-$l $Q run $H/stories/story-check.py e5qi-$l qi $l; done
  for l in $L; do s=gone_$l; [ $l = fallenBattlefield ] && s=generalStands; [ $l = cloudpiercer ] && s=stairBreaker; run gone-$l $Q run $H/stories/story-check.py e5gone-$l slain $l -- -only $s; done # the same land with its terror already dead
  run keep $Q run $H/keep/keep-check.py
  run faults $Q run $H/hunts/faults-check.py -shots
  run stir $Q run $H/hunts/stir-check.py -shots
  tour birds birds -shots
  for n in weather wonders moves gaits life shelter; do tour $n $n -shots; done
fi
if is houses; then # one house of each kind and arrangement, group by group
  while IFS='|' read -r -u 3 name from only; do [ -n "$name" ] && tour rooms-$name rooms -from "$from" -only "$only" -each -shots; done 3< out/overhaul/f3/each-groups.txt
  tour rooms-camps rooms -from 2350,-3790 -only campPavilion,campTent -shots
  tour rooms-divers rooms -from 8690,-2500,2.2 -only diversHouse -shots
fi
if is spare; then # the main PC's own, for the mends of World-e5: only what the notes hand over, one by one
  E="$(cygpath -m "$PWD")/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js"; T="$(cygpath -m "$PWD")/out/second-pc-e5/lore/unity/tools"; M=$X/made
  for n in newwords mines watchdrum clever junglevoices openforge gale lowmist qishapes roomlamps sageseat daywalked; do last $n; done
  tour old-openforge lastlands -only openforge -noopenforge # these two MUST have a FAIL
  tour old-qishapes lastlands -only qishapes -samemotes
  tour herd-wilds herdlife -land southernWilds -shots
  tour herd-dust herdlife -land redDust -shots
  tour again views -views "$V/e4-again.txt"
  run set-down-ways $Q tour $N/set-down-ways -places -only venomJungle:envoysTomb,redDust:fordkeepersRest,thousandIsles:keelrest,thousandIsles:lateBoat,thousandIsles:tenThousandWings,willowmere:shrineOfTheWhisker,kunlun:ropeBasketLibrary,soulValley:lanternVixenWood -shots
  if [ "$PART" != list ] && [ ! -e $M/lives/hunter/slot0.json ]; then echo "== makes the accounts for the lives, about five minutes"; rm -rf $M/lives; node $T/test-lives.cjs "$E" $M/lives ../shared/fixtures/late-game-two-lives.json || echo "MISSING: the lives were not made"; fi
  for n in huntplayed huntplaces huntnight mountstands; do one last-$n $M/lives/hunter lastlands -only $n -shots; done
  one storm-stands $M/lives/storm-stands lastlands -only storm -shots
  one storm-breaks $M/lives/storm-breaks lastlands -only storm -shots
  one last-lifeend $M/lives/oldage lastlands -only lifeend -shots # this and the next fail, and rightly: words for the owner
  one last-nextlife $M/lives/next lastlands -only nextlife -shots
fi
if is walks; then # walked along the real roads: where does one get stuck, how long does it take
  O="$(cygpath -m "$PWD")/$H/world-overhaul/prep/routes/routes.txt"
  # the sect road, the marsh, the causeway and the lairs of its own eight lands are the main PC's
  tour road-longStair road -route "$O" -only longStair -every 40 -shots
  for l in $LANDS; do r=lair-$l; tour road-$r road -route "$O" -only $r; done
  for r in $(grep -o '^road-[a-zA-Z]*-[a-zA-Z]*' "$O"); do tour $r road -route "$O" -only $r -oneway; done # four hours in all
fi
if is mouse; then # these move the real mouse: only while nobody uses the PC
  export FRONT=1; run hunts $Q run $H/hunts/hunts-check.py -shots; run den $Q run $H/hunts/hunts-check.py -den -shots
  for l in frostpeak mirageSands redDust willowmere azureFoothills soulValley emberWastes venomJungle blackwindMarsh leviathanCoast kunlun thousandIsles ghostlightFens fallenBattlefield cloudpiercer southernWilds; do run kings-$l $Q run $H/hunts/lairs-check.py --lairs $l --kings; run lair-$l $Q run $H/hunts/lairs-check.py --lairs $l -shots; done
  export FRONT=0
fi
is long && { tour last-uses lastlands -only uses -journey -shots; } # up to two hours
is long && run long $Q run $H/journey/long-check.py -minutes 120
echo "== PART $PART DONE $(date '+%a %T')"
