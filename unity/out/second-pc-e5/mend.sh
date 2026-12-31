#!/usr/bin/env bash
# Only when World-e5's folder was copied to the second PC before 30 December, 19:30: brings over the mended walks to the places, the picture run second-again and test accounts whose makers are free to take orders. Start it between two parts, never while play.sh runs.
# Usage, in the repo folder, after setup.sh and git fetch (through git show, because a checkout may give Windows line ends): git show origin/main:unity/out/second-pc-e5/mend.sh | bash -s -- [folder]
set -e
cd /c/Users/keife/Project/cultivation-idle; D=${1:-/c/AscendantDao-second-pc-e5}; L=unity/out/second-pc-e5/lore; W=df3071c2; V=735c8f52; PACKED=010ca306
[ -f "$D/play.sh" ] || { echo "The folder is not at $D: give its place after bash -s --"; exit 1; }
[ -d "$L" ] || { echo "Run setup.sh in $D first"; exit 1; }
git fetch -q origin steam-lore main
put() { mkdir -p "$L/$(dirname "$2")"; git show "$1:$2" > "$L/$2.new"; mv "$L/$2.new" "$L/$2"; }
for f in play-places.mjs play-places-start.py play-places.json; do put $W docs/world-plan/finish/$f; done; put 4bfdbfbb docs/world-plan/finish/test-account.mjs; put $V docs/world-plan/finish/views-inside.mjs
for f in ground.mjs ground-patches.json; do git show origin/main:unity/out/second-pc-e5/$f > "$L/docs/world-plan/improve/tools/$f"; done # the heights round each place; the whole ground is only on the main PC
for f in $(git ls-tree --name-only $PACKED shared/world/spots/ | grep json); do put $PACKED $f; done
for f in tasks.py report.py quiet.py; do git show origin/main:unity/out/second-pc-e5/$f > "$(dirname "$L")/$f"; done
W2=unity/out/handover/world-overhaul/prep/views/e3-second-again.txt; [ -f $W2 ] || { mkdir -p "$(dirname $W2)"; git show origin/main:$W2 > $W2; } # the picture run at the end of friday
for f in play.sh START-HERE.md from-old-pack.sh; do git show origin/main:unity/out/second-pc-e5/$f > "$D/$f.new"; mv "$D/$f.new" "$D/$f"; done
echo "MENDED: the walks to the places are the ones of $W, their pictures of $V"
