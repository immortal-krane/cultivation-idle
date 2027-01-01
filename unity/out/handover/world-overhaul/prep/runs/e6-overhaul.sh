#!/usr/bin/env bash
# The overhaul's runs of World-e6 on the main PC, best first. Needs nobody. Rows: ledger/OPEN-BY-WHAT-CLOSES.md, section 2.
#   bash e6-overhaul.sh [all|stands|stories|runs|quiet|list]     all: stands, stories, runs. quiet: only while nothing else works on the PC
#   stands: ten minutes of pictures; good on World-e5 too, and needs no set 6: PACK=F:/AscendantDao-expansion/Builds/World-e5 bash e6-overhaul.sh stands
#   PACK=<folder of the pack> before it for another place than F:/AscendantDao-expansion/Builds/World-e6
# What is finished (.done) is left out at the next start. Fortnite, or too little memory: it waits five minutes and plays that run again, for up to six hours.
# To stop after the run in hand: make a file STOP in the results' folder, unity/out/e6/overhaul of the worktree.
M=C:/Users/keife/Project/cultivation-idle; W=$M/.claude/worktrees/world-save; P=$M/unity/out/handover/world-overhaul/prep; PART=${1:-all}
export PACK=${PACK:-F:/AscendantDao-expansion/Builds/World-e6} FRONT=0 PYTHONIOENCODING=utf-8
OUT=$W/unity/out/e6/overhaul; T=$OUT/accounts; ACC=$W/unity/out; Q="python $M/unity/out/overhaul/c1/quiet.py"; ONE=$M/unity/out/second-pc-e5/one.py; TALE=$W/unity/out/handover/stories/story-check.py
UP=../../.claude/worktrees/world-save/unity/out/e6/overhaul   # OUT, seen from the main folder's unity/out: one.py begins there
if [ "$PART" != list ]; then
  [ -e "$PACK/AscendantDao.exe" ] || { echo "MISSING the pack $PACK"; exit 1; }
  [ "$PART" = stands ] || grep -q SmallA "$TALE" || { echo "MISSING: $TALE does not read the small stories yet; set 6 is not in this tree"; exit 1; }
  mkdir -p "$OUT" "$T"
fi
run() { local n=$1 tries=0; shift
  [ "$PART" = list ] && { echo "$n: $*"; return; }
  [ -e "$OUT/$n.done" ] && return
  while :; do
    [ -e "$OUT/STOP" ] && { echo "STOP is there: ended before $n"; exit 0; }
    local began=$SECONDS; echo "== $n $(date '+%a %T')"; "$@" > "$OUT/$n.log" 2>&1; local code=$?
    if grep -qi 'fortnite' "$OUT/$n.log" || grep -q 'STOPPED' "$OUT/$n.log"; then tries=$((tries+1)); [ $tries -gt 72 ] && { echo "GIVEN UP: $n"; return; }; echo "waits: $n is played again"; sleep 300; continue; fi
    break
  done
  echo "$n: $(( (SECONDS-began)/60 )) min, exit $code, pass $(grep -c '^PASS' "$OUT/$n.log"), fail $(grep -c '^FAIL' "$OUT/$n.log")" | tee -a "$OUT/RESULTS.txt"
  grep '^FAIL' "$OUT/$n.log" | cut -c1-300 | tee -a "$OUT/RESULTS.txt"
  if grep -q 'Traceback\|NO RESULT\|MISSING' "$OUT/$n.log" || ! grep -q '^PASS\|^FAIL\|^LOOK\|^== .*\(PASS\|FAIL\|LOOK\)\|median ' "$OUT/$n.log"; then echo "NOT FINISHED: $n, see its log" | tee -a "$OUT/RESULTS.txt"; else touch "$OUT/$n.done"; fi; }
tale() { local n=$1; shift; run "tale-$n" $Q run "$TALE" "e6-$n" "$@"; }   # each start has a name of its own: story-check empties the folder of its name. Pictures: unity/out/storycheck/e6-<n>/<land>
one() { local n=$1 a=$2; shift 2; run "$n" $Q run "$ONE" "$UP/$n" "$a" -savecheck "$@"; }   # on a fresh copy of the account

if [ "$PART" = all ] || [ "$PART" = stands ] || [ "$PART" = list ]; then
  one stands-main - views -views "$P/views/e6-stands-main.txt" -testcultivator     # above each view: its rows, and what must be plain to see
  one third - views -views "$P/views/e3-third.txt" -testcultivator               # L2141 L2814 L2818 L2812: aimed anew
  one stands-second - views -views "$P/views/e6-stands-second.txt" -testcultivator # the second PC's lands; every pack has all sixteen
fi
if [ "$PART" = all ] || [ "$PART" = stories ] || [ "$PART" = list ]; then
  for l in frostpeak cloudpiercer leviathanCoast soulValley azureFoothills southernWilds kunlun emberWastes ghostlightFens redDust willowmere blackwindMarsh venomJungle mirageSands thousandIsles fallenBattlefield; do tale $l $l -- -shots; done
  for l in cloudpiercer southernWilds willowmere blackwindMarsh emberWastes kunlun; do tale $l-slain slain $l -- -shots; done
  tale flour-other willowmere -- -only hisFlour -other -shots
  tale path-other southernWilds -- -only pathFirst -other -shots
  tale say azureFoothills -- -only ofEachOther -chain -shots
  tale cup kunlun -- -only sameCup -chain -shots
  tale wrong frostpeak -- -only wrongPlace -chain -shots
  tale rust kunlun -- -only neverRusted -chain -shots
fi
if [ "$PART" = all ] || [ "$PART" = runs ] || [ "$PART" = list ]; then
  [ "$PART" = list ] || [ -e "$T/travelled/slot0.json" ] || node "$P/runs/travelled.mjs" "$ACC/e5/lent-acc-venom" "$T/travelled"
  one storm "$ACC/e4/lives/storm-stands" lastlands -only storm -shots                      # L3411
  one must-nostorm "$ACC/e4/lives/storm-stands" lastlands -only storm -shots -noheavenstorm # must FAIL
  one lastword "$T/travelled" views -views "$P/views/e3-one-picture-main.txt" -only lastword- # L2320
  one tall-2 "$T/travelled" rooms -from 3541,-1029 -only wtDustTallHouse -burst -shots      # L0905 L3064 L3549
  one loft-1 "$T/travelled" rooms -from -1961,-1225 -only wtLoftHouse -burst -shots
  one loft-2 "$T/travelled" rooms -from -1981,-1238 -only wtLoftHouse -burst -shots
  one tower "$T/travelled" rooms -from 2320,-1152 -only crossTower -burst -stairshots -shots
  one lamps-cloud "$T/travelled" rooms -from 8480,2895 -only hmCloudHouseF -shots           # L5580 L4456: "a wall gets", 9 is the most
  one lamps-fens "$T/travelled" rooms -from -2112,-5074 -only hmFensHouseD -shots
  one lamps-soul "$T/travelled" rooms -from -1566,1180 -only hmSoulHouseF -shots
  one room-bell "$T/travelled" rooms -from 4150,2962 -only bellTemple -shots                # L3057: an altar and a bell
  one room-tide "$T/travelled" rooms -from 10185,85 -only tideTower -shots                 # L5612: more than a stair in the room
  one room-longhouse "$T/travelled" rooms -from 9450,1480 -only hmCoastLongHouse -shots    # L5613: no slit of light beside the door
  one under "$T/travelled" under -shots                                                     # L1638 L1906 L2324 L2406 L2421 L2497 L2577 L3015 L1813.2 L1813.3 F085
  one herd-willow "$T/travelled" herdlife -land willowmere -shots                           # L3159 L3157
  one stir-isles "$T/travelled" stir -only thousandIsles -shots                             # L2512
  one deeds "$T/travelled" lastlands -only secondact,clue,pool,summit -shots                # L2909 L2906 L2587 L2771
fi
if [ "$PART" = quiet ] || [ "$PART" = list ]; then
  one mist-1 - lastlands -only lowmist -shots -testcultivator # L1710: 0.1 ms is the most
  one mist-2 - lastlands -only lowmist -shots -testcultivator
fi
[ "$PART" = list ] || echo "== THROUGH: $PART $(date '+%a %T')" | tee -a "$OUT/RESULTS.txt"
