#!/usr/bin/env bash
# Checks of the pack World-e6 (steam-lore) on the second PC. Usage: bash play.sh [friday|pictures|places|houses|stories|stops|checks|patches|tasks|uses|more|lands|walks|spare|mouse|long|list]
# Finished runs are skipped when it is started again; a run that was cut off is played again whole.
# To stop: make a file STOP beside this script (it ends after the run), or end python and AscendantDao.exe that this script started.
HERE=$(cd "$(dirname "$0")" && pwd); export PACK=$(cygpath -m "$HERE/World-e6") FRONT=0
cd /c/Users/keife/Project/cultivation-idle/unity || exit 1
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done # on some PCs "python" only opens the Store
[ -n "$PY" ] || { echo "MISSING: a working Python"; exit 1; }
export PATH="$(cygpath -u "$($PY -c 'import os, sys; print(os.path.dirname(sys.executable))' | tr -d '\r')"):$PATH" # play-places.mjs starts "python" by that name
N=second-pc/e6; X=out/$N; H=out/handover; Q="$PY out/second-pc-e6/quiet.py"; V="$(cygpath -m "$PWD")/$H/world-overhaul/prep/views"; PART=${1:-friday}
[ "$PART" = list ] || mkdir -p $X
tell() { $PY out/second-pc-e6/report.py e6 $1 | grep -v ^written; } # into the notes after every run; sent at most every 30 minutes, and at the end of every part
trap '[ "$PART" = list ] || tell send' EXIT # also when it is stopped or a game broke off
run() { local n=$1; shift
  [ "$PART" = list ] && { echo "$n: $*"; return; }
  [ -e "$X/$n.done" ] && return
  if [ "$PART" = spare ]; then case " $ONLY " in *" $n "*) ;; *) return;; esac; fi # ONLY="last-gale storm-stands" bash play.sh spare
  # What an older pack played to its end on this PC without a FAIL is not played again, but for what a later pack changed.
  local o; case $PART in patches|checks|stops|lands|walks|long) for o in e5 e4 e3; do [ -e "out/second-pc/$o/$n.done" ] && ! grep -q '^FAIL' "out/second-pc/$o/$n.log" 2>/dev/null || continue
    case $o/$n in e[34]/last-bow|e[34]/last-order|e[34]/order|e[34]/last-bouts|e3/last-bytheway|e3/last-strange|e3/last-waters|e3/last-pondlife|e3/last-fenflies|e3/sway*) ;; # mended in World-e4 and e5
      */last-below|*/last-below-again|*/sites|*/folk|*/doors-folk|*/qi-*|*/gone-*|*/keep) ;; # World-e6: caves, six lands built again, the 84 small stories
      *) echo "== $n: good in World-$o, left out"; return;; esac; done;; esac
  case $n in tasks-blackwindMarsh-*|tasks-southernWilds-*) ;; tasks-*) [ -e "out/second-pc/e5/$n.done" ] && { echo "== $n: played in World-e5, left out"; return; };; esac # six lands are the same as in World-e5
  [ -e "$HERE/STOP" ] && { echo "STOP is there: ended before $n"; exit; }
  echo "== $n $(date '+%a %T')"; "$@" > $X/$n.log 2>&1; echo "exit $?"
  if grep -qi fortnite $X/$n.log || grep -q STOPPED $X/$n.log; then echo "CUT OFF: $n does not count, start the script again later"; exit 1; fi
  [ -f $X/$n/places-tour.txt ] && cat $X/$n/places-tour.txt >> $X/$n.log # the places tour writes its answer only there
  grep "^FAIL\|^SAVE\|^ORDER\|^orders taken\|^LOOK\|exceptions\|NO RESULT\|MISSING\|wrong of\|Traceback" $X/$n.log | cut -c1-300 | head -${SHOW:-40}; echo "pass $(grep -c '^PASS' $X/$n.log) fail $(grep -c '^FAIL' $X/$n.log)"; bad=$(grep '^exit' $X/$n.log | grep -v '^exit [01]$' | head -1)
  # Many checks close with exit 1 because they have a FAIL: that is a whole answer. quiet.py prints an answer only when the check wrote it to its end;
  # the places tour writes as it goes, so there its last line counts. Anything else is played again at the next start.
  whole=1; grep -q '^PASS\|^FAIL\|^LOOK\|median ' $X/$n.log || whole=0; [ -f $X/$n/places-tour.txt ] && { tail -1 $X/$n/places-tour.txt | grep -q '^ALL PASS\|FAILED,' || whole=0; }
  if [ -n "$bad" ] || grep -q "Traceback\|NO RESULT" $X/$n.log || [ $whole = 0 ]; then echo "NOT FINISHED: $n ${bad:-gave no whole answer}, see $X/$n.log"; mv $X/$n.log $X/$n.broken-$(date +%H%M).log; [ -d $X/$n ] && mv $X/$n $X/$n.broken-$(date +%H%M); else touch $X/$n.done; fi; tell send-if-old; }
tour() { local n=$1; shift; run $n $Q tour $N/$n -savecheck "$@"; }
last() { local n=$1; shift; tour last-$n lastlands -only $n -shots "$@"; }
is() { [ "$PART" = "$1" ] || [ "$PART" = list ]; }
sitting() { run tasks-$1-$2 $Q run out/second-pc-e6/tasks.py e6 $1 $2; } # every task of a land, over and over until nothing new opens
one() { local n=$1 a=$2; shift 2; run $n $Q run out/second-pc-e6/one.py $N/$n $a -savecheck "$@"; } # on a copy of a made account
made() { [ "$PART" = list ] || [ -e $X/made/$1/slot0.json ] || { mkdir -p $X/made; local d=$1; shift; echo "== makes the account $d"; rm -rf "$X/made/$d"; node "$@" || echo "MISSING: the account $d was not made"; }; }
have() { [ "$PART" != list ] || return 1; local k; for k in 2 3 4; do [ $k -ge $2 ] && [ -e $X/accounts/$1-$k/slot0.json ] && return; done; return 1; } # that sitting or a later one is there
newest() { ls -td $X/accounts/$1-*/ 2>/dev/null | head -1; } # the newest cultivator of a land
LANDS="blackwindMarsh southernWilds mirageSands ghostlightFens thousandIsles cloudpiercer frostpeak willowmere" # agreed with the expansion; the main PC plays the other eight
if is friday; then # until Friday 1 January, 2:00: what closes the most rows for a minute (docs/world-plan/finish/TO-FRIDAY.md on steam-lore, 30 Dec). After it: places
  while read -r -u 3 l s; do [ "$PART" = list ] || ls $X/accounts/$l-*/slot0.json >/dev/null 2>&1 && sitting $l $s; done 3<<'ORDER'
blackwindMarsh asks
blackwindMarsh 5
southernWilds asks
southernWilds 5
blackwindMarsh uses
southernWilds uses
blackwindMarsh festivals
southernWilds festivals
ORDER
  while read -r -u 3 l s; do [ "$PART" = list ] || ls $X/accounts/$l-*/slot0.json >/dev/null 2>&1 && sitting $l $s; done 3<<'ORDER'
willowmere 5
willowmere uses
frostpeak asks
frostpeak 5
frostpeak uses
cloudpiercer asks
cloudpiercer 5
cloudpiercer uses
mirageSands asks
mirageSands 5
mirageSands uses
thousandIsles asks
thousandIsles 5
thousandIsles uses
ghostlightFens 5
ghostlightFens uses
willowmere festivals
ghostlightFens festivals
ORDER
  for l in $LANDS; do # where makers had their hands full in uses ("You have 4 things being made already") nobody took an order: once more, with free hands
    [ "$PART" = list ] && continue; for o in $X out/second-pc/e5; do [ -e $o/tasks-$l-uses.done ] || continue
      grep -q '4 things being made' $o/tasks-$l-uses/places-uses.txt && ! grep -q 'unfinished taken off' $o/tasks-$l-uses.log && [ -e $X/accounts/$l-uses-again/slot0.json ] && sitting $l orders; break; done; done
  one under-new-places "$(newest mirageSands)" under -only mirageSands:yongsha,mirageSands:waterUnderTheSand -shots # down into them, on foot, and out again
  run map $Q run $H/map/map-check.py -shots
  # With a pretended gamepad the game never ended on this PC, four times in World-e4 and e5: played by itself, and what its log says is shown.
  run map-pad $Q run $H/map/map-check.py -pad -shots; [ "$PART" = list ] || [ -e $X/map-pad.done ] || { echo "map-pad: the end of the game's own log, copy it into the notes"; grep -n -A6 "Exception" out/mapcheck/map.log | head -30; tail -5 out/mapcheck/map.log; }
fi
if is stops; then # the owner's walk with their points, ledger/STOPS-9-16.md: lands-13-16 judges the pictures
  for f in $H/world-overhaul/prep/views/e4-stops-*.txt; do [ -e "$f" ] && tour stops-$(basename $f .txt) views -views "$(cygpath -m "$PWD")/$f"; done
  for f in $H/world-overhaul/prep/routes/stops-*.txt; do [ -e "$f" ] && for r in $(grep -o '^stop-[a-zA-Z0-9]*' $f); do tour road-$r road -route "$(cygpath -m "$PWD")/$f" -only $r -every 25; done; done
  last isle
  tour walk-views views -views "$V/walk-e4.txt" # the walk's stops before those, ledger/STOPS-A-8.md: prep-6-8 judges the pictures
  for r in falls hermit den mill well hundred bell halls oasis; do tour walk-$r road -route "$(cygpath -m "$PWD")/$H/world-overhaul/prep/routes/walk-e4.txt" -only walk-$r -every 25; done
fi
if is checks; then # what nobody has played: World-e3's and World-e6's new checks
  E="$(cygpath -m "$PWD")/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js"; T="$(cygpath -m "$PWD")/out/second-pc-e6/lore/unity/tools"; M=$X/made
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
if is patches; then # the overhaul's patches and the people's, never run before: out/second-pc/e6-notes/over-README.md and people-and-beasts.md
  for n in settings foeplate bow wood clouds plumes air skywell answer stormshape trailtint footing brush underroof glassmark waters elderroom wetrock fenflies; do last $n; done
  for n in grazing leadbird wolfprints idoleyes pondlife; do last $n; done
  last below
  tour order lastlands -only atnothing,harbourbell,jars,motes,below,secondact # bell, jars and motes must pass after atnothing now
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
# Every place of a land: played, walked to, saved in, opened again, seen by day and by night (docs/world-plan/finish/PLAY-PLACES.md, in e6-notes). It goes on where it stopped.
places() { local l=$1 n=places-$1 a t="$(cygpath -m "$PWD")/out/second-pc-e6/lore/docs/world-plan/finish/play-places.mjs" o="$(cygpath -m "$PWD")/$X/places-$1"
  [ "$PART" = list ] && { echo "$n: node play-places.mjs run $l --sit 5 --ready, on the newest account of the land"; return; }
  [ -e "$X/$n.done" ] && { inside $l "$o"; return; }; [ -e "$HERE/STOP" ] && { echo "STOP is there: ended before $n"; exit; }
  a=$(newest $l); [ -n "$a" ] || { echo "MISSING: no account of $l"; return; }
  echo "== $n $(date '+%a %T'), from $a"; node "$t" run $l --pack "$PACK" --account "$a" --out "$o" --sit 5 --ready --quiet "$(cygpath -m "$PWD")/out/second-pc-e6/quiet.py" >> $X/$n.log 2>&1; local c=$?; tail -3 $X/$n.log
  [ $c = 0 ] || { echo "NOT FINISHED: $n, see $X/$n.log; start the part again and it goes on"; grep -qi 'fortnite' <(tail -3 $X/$n.log) && exit 1; return; }
  tail -1 $X/$n.log | grep -q '^played' || { echo "NOT FINISHED: $n was stopped"; exit; }
  node "$t" judge "$o" > $X/$n-judged.txt 2>&1 || { echo "NOT JUDGED: $n, see $X/$n-judged.txt"; return; }
  echo "LOOK $(grep -c '^LOOK' $X/$n-judged.txt), OPEN $(grep -c '^OPEN' $X/$n-judged.txt)"; touch $X/$n.done; tell send-if-old; inside $l "$o"; }
# Four more pictures of each place, from among its things: the two of the run stand at its edge and show only trees in a wood.
inside() { local l=$1 o=$2 f="$2/views-inside.txt"; [ -e "$X/inside-$l.done" ] && return
  node "$(cygpath -m "$PWD")/out/second-pc-e6/lore/docs/world-plan/finish/views-inside.mjs" "$o" "$f" && [ -s "$f" ] || { echo "NO PICTURES FROM INSIDE: $l"; return; }
  one inside-$l "$o/account" views -views "$f"; }
if is places; then # the Marsh and the Wilds first; the other six only where World-e5 did not end them
  for l in blackwindMarsh southernWilds willowmere frostpeak cloudpiercer thousandIsles ghostlightFens mirageSands; do
    case $l in blackwindMarsh|southernWilds) ;; *) [ "$PART" != list ] && [ -e out/second-pc/e5/places-$l.done ] && [ -e out/second-pc/e5/inside-$l.done ] && { echo "== places-$l: played in World-e5, left out"; continue; };; esac
    places $l; done
fi
if is uses; then # -use is good, says the main PC (29 Dec): two visits to each land, at least 21 days apart, both accounts kept
  for l in $LANDS; do [ "$PART" = list ] || have $l 3 && sitting $l uses; done
fi
if is lands; then # what the sixteen newly built lands may have broken
  tour sites sites -shots
  run folk $Q run $H/folk/folk-check.py -shots
  run doors-folk $Q run $H/doors/doors-check.py folk
  L="azureFoothills willowmere blackwindMarsh leviathanCoast kunlun redDust venomJungle emberWastes thousandIsles mirageSands frostpeak soulValley ghostlightFens fallenBattlefield cloudpiercer southernWilds"
  for l in $L; do run qi-$l $Q run $H/stories/story-check.py e6qi-$l qi $l; done
  for l in $L; do s=gone_$l; [ $l = fallenBattlefield ] && s=generalStands; [ $l = cloudpiercer ] && s=stairBreaker; run gone-$l $Q run $H/stories/story-check.py e6gone-$l slain $l -- -only $s; done # the same land with its terror already dead
  run keep $Q run $H/keep/keep-check.py
  run faults $Q run $H/hunts/faults-check.py -shots
  run stir $Q run $H/hunts/stir-check.py -shots
  tour birds birds -shots
  for n in weather wonders moves gaits life shelter; do tour $n $n -shots; done
fi
if is houses; then # one house of each kind and arrangement, group by group, and the page of every thing in it. A cultivator who has travelled, for in a land they never came to a thing says so and no more
  while IFS='|' read -r -u 3 name from only; do [ -n "$name" ] || continue; a=willowmere; case $name in frost*) a=frostpeak;; esac
    one rooms-$name "$(newest $a)" rooms -from "$from" -only "$only" -each -shots -pages; done 3< out/overhaul/f3/each-groups.txt
  one rooms-camps "$(newest willowmere)" rooms -from 2350,-3790 -only campPavilion,campTent -shots -pages
  one rooms-divers "$(newest willowmere)" rooms -from 8690,-2500,2.2 -only diversHouse -shots -pages
fi
if is stories; then # the small stories that are new in World-e6, in this PC's lands: once, and where a story waits for the end of the land's terror once more after it
  for l in $LANDS; do run story-$l $Q run $H/stories/story-check.py e6story-$l $l -- -shots; done
  for l in willowmere blackwindMarsh cloudpiercer southernWilds; do run slain-$l $Q run $H/stories/story-check.py e6slain-$l slain $l -- -shots; done
  run story-other $Q run $H/stories/story-check.py e6other willowmere -- -other -shots # the other choice of story 19
fi
if is spare; then # the main PC's own, for the mends of World-e6: only what the notes hand over, one by one
  E="$(cygpath -m "$PWD")/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js"; T="$(cygpath -m "$PWD")/out/second-pc-e6/lore/unity/tools"; M=$X/made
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
if is makers; then # 31 December: what the orders rounds did not get made, for four things can be made at a time and the first makers met took all four, and some goods were missing (GOODS in tasks.py). Each place alone, two sittings
  while read -r -u 3 l p; do sitting $l maker-$p; done 3<<'MAKERS'
frostpeak townFrostmarch
frostpeak townColdforge
cloudpiercer apesWinery
cloudpiercer townPinegate
cloudpiercer townStarsilver
mirageSands townPottersShade
willowmere gooseBlueClayPits
willowmere thornappleHideout
willowmere whistlingCanes
thousandIsles townPearlhaven
cloudpiercer quSilkCourt
MAKERS
fi
if is pictures; then # views aimed anew on 31 December; a land whose views are not here is left for later (mend.sh brings them)
  for l in $LANDS old-faults; do f="$V/e6-proof-$l.txt"; [ $l = old-faults ] && f="$V/e6-old-faults.txt"; [ -s "$f" ] || { echo "== pictures-$l: its new views are not here yet, see mend.sh"; continue; }
    if [ $l = old-faults ]; then tour pictures-$l views -views "$f"; elif [ "$PART" = list ] || [ -n "$(newest $l)" ]; then one pictures-$l "$(newest $l)" views -views "$f"; fi
    [ "$PART" = list ] || [ -e $X/pictures-first-seen ] || [ ! -e $X/pictures-$l.done ] || { echo "LOOK FIRST: the first land ends here ($l). Look at every picture of it and count how many show their thing (START-HERE.md, pictures). Half or more: touch unity/$X/pictures-first-seen, and start the part again. Fewer: leave this part, go on with places"; exit; }; done
  # what is there on one day only, or in one season
  for d in willowmere-raceDay=every:7:6 southernWilds-harbourDay=every:7:4 willowmere-ricePackets=; do f="$V/e6-day-${d%%=*}.txt"; l=${d%%-*}; [ -s "$f" ] || continue
    if [ -n "${d#*=}" ]; then ONDAY=${d#*=} one pictures-${d%%=*} "$(newest $l)" views -views "$f"; else one pictures-${d%%=*} "$(newest $l)" views -views "$f" -wallday 2027-06-09; fi; done
  if [ -s "$V/e6-proof-frostpeak.txt" ]; then for s in summer winter; do ONDAY=season:$s one pictures-frostpeak-$s "$(newest frostpeak)" views -views "$V/e6-proof-frostpeak.txt" -only frostpeak-lowthaw-pond; done; fi
  [ -s "$V/e6-proof-mirageSands.txt" ] && ONDAY=every:6:1 one pictures-mirageSands-sheet "$(newest mirageSands)" views -views "$V/e6-proof-mirageSands.txt" -only townNinewells-sheet
  # inside, where no view can stand
  one under-willowmere "$(newest willowmere)" under -only willowmere:tipsyHeron,willowmere:roofsBelow,willowmere:sluiceUnderTheDyke -shots
  one under-ghostlightFens "$(newest ghostlightFens)" under -only ghostlightFens:candleCellar -shots
  one under-southernWilds "$(newest southernWilds)" under -only southernWilds:drumHoles,southernWilds:galleryOfHands,southernWilds:barrowOfTheWoodsBride -shots
fi
echo "== PART $PART DONE $(date '+%a %T')"
