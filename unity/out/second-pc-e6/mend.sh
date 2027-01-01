#!/usr/bin/env bash
# Brings what changed on the main PC after the World-e6 folder was copied: the picture views, play.sh and START-HERE.md. Start it between two parts, never while play.sh runs.
# In the repo folder, after setup.sh: git fetch origin main; git show origin/main:unity/out/second-pc-e6/mend.sh | bash -s -- [folder, if not C:/AscendantDao-second-pc-e6]
set -e
cd /c/Users/keife/Project/cultivation-idle; D=${1:-/c/AscendantDao-second-pc-e6}; N=unity/out/second-pc-e6; V=unity/out/handover/world-overhaul/prep/views
[ -f "$D/play.sh" ] || { echo "The folder is not at $D: give its place after bash -s --"; exit 1; }
[ -d "$N/lore" ] || { echo "Run setup.sh in $D first"; exit 1; }
git fetch -q origin main; mkdir -p $V; rm -f $V/e6-*.txt # only this pack's own lists, all of them are on GitHub
for f in $(git ls-tree --name-only origin/main $N/views/); do git show "origin/main:$f" > "$V/$(basename $f)"; echo "views: $(basename $f) $(grep -vc '^#' "$V/$(basename $f)")"; done
for f in one.py tasks.py; do git show origin/main:$N/$f > $N/$f.new; mv $N/$f.new $N/$f; done
for f in play.sh START-HERE.md; do git show origin/main:$N/$f > "$D/$f.new"; mv "$D/$f.new" "$D/$f"; done
echo "MENDED: bash $D/play.sh pictures plays the lands named above"
