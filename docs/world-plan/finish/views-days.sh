#!/bin/sh
# The pictures that need a day of their own, on this PC: kilnDay, riddleStreet, lanternRest, sheetDay, smallNamesDay.
#   sh docs/world-plan/finish/views-days.sh [folder of AscendantDao.exe]
# For each: copies an account that has played the land (the original stays), sets its day, and prints the finished start line.
# Kiln day and sheet day are days of the game: such an account stands at the start of its day, so start it within twenty minutes, or run this again.
cd "$(dirname "$0")/../../.." || exit 1
PACK=${1:-F:/AscendantDao-expansion/Builds/World-e6}
OUT=unity/out/e6
HERE=$(pwd -W 2>/dev/null || pwd)
QUIET=${HERE%/.claude/worktrees/*}/unity/out/overhaul/c1/quiet.py # stops our game when Fortnite opens
one() { # name, land, "every N on M" or a date
  FROM=""; for a in aim-acc uses-acc sit-acc pic-acc; do [ -z "$FROM" ] && [ -f "$OUT/$a-$2/slot0.json" ] && FROM="$OUT/$a-$2"; done
  [ -z "$FROM" ] && { echo "# $1: no account of $2 in $OUT"; return; }
  ACC="$OUT/day-acc-$1"; mkdir -p "$ACC" && cp "$FROM/slot0.json" "$ACC/slot0.json" || return
  WALL=""
  case "$3" in
    20*) WALL=" -wallday $3"; echo "# $1: $3, from $FROM" ;;
    *) SAID=$(node docs/world-plan/finish/views-days.mjs "$ACC/slot0.json" $3) || { echo "# $1: the day was not set"; return; }; echo "# $1: $SAID, from $FROM" ;;
  esac
  echo "python \"$QUIET\" run \"$HERE/docs/world-plan/finish/play-places-start.py\" 15 \"$PACK/AscendantDao.exe\" -screen-width 1600 -screen-height 900 -screen-fullscreen 0 -savecheck views -views \"$HERE/docs/world-plan/finish/views-$2-$1.txt\" -account \"$HERE/$ACC\" -out \"$HERE/$OUT/day-$1\" -logFile \"$HERE/$OUT/day-$1.log\"$WALL"
}
one kilnDay azureFoothills "10 6"
one sheetDay soulValley "6 3"
one riddleStreet azureFoothills 2027-02-20
one lanternRest soulValley 2027-02-20
one smallNamesDay soulValley 2027-04-05
