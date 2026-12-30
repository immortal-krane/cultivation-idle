#!/usr/bin/env bash
# Only when World-e5's folder was copied to the second PC before 30 December, noon: brings the mended walks to the places over. Start it between two parts, never while play.sh runs.
# Usage, in the repo folder, after setup.sh and git fetch (through git show, because a checkout may give Windows line ends): git show origin/main:unity/out/second-pc-e5/mend.sh | bash -s -- [folder]
set -e
cd /c/Users/keife/Project/cultivation-idle; D=${1:-/c/AscendantDao-second-pc-e5}; L=unity/out/second-pc-e5/lore; W=df3071c2; PACKED=010ca306
[ -f "$D/play.sh" ] || { echo "The folder is not at $D: give its place after bash -s --"; exit 1; }
[ -d "$L" ] || { echo "Run setup.sh in $D first"; exit 1; }
git fetch -q origin steam-lore main
put() { mkdir -p "$L/$(dirname "$2")"; git show "$1:$2" > "$L/$2.new"; mv "$L/$2.new" "$L/$2"; }
for f in play-places.mjs play-places-start.py play-places.json views-inside.mjs; do put $W docs/world-plan/finish/$f; done
for f in $(git ls-tree --name-only $PACKED shared/world/spots/ | grep json); do put $PACKED $f; done
for f in play.sh START-HERE.md; do git show origin/main:unity/out/second-pc-e5/$f > "$D/$f.new"; mv "$D/$f.new" "$D/$f"; done
echo "MENDED: the walks to the places are the ones of $W"
