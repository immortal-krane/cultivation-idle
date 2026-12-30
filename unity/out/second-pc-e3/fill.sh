#!/usr/bin/env bash
# Fills F:/AscendantDao-second-pc with World-e3, on the main PC. Usage: bash unity/out/second-pc-e3/fill.sh <commit of steam-lore that was packed>. Only reads the pack.
# The older pack's folder in there is left alone: take it out by hand once this says FILLED.
set -e; C=$1; R=/c/Users/keife/Project/cultivation-idle; A=F:/AscendantDao-expansion/Builds/World-e3; D=F:/AscendantDao-second-pc; B=$D/World-e3; N=$R/unity/out/second-pc-e3; E=AscendantDao_Data/StreamingAssets/engine/engine.js
cd $R; git cat-file -e "$C^{commit}"; [ -f "$A/AscendantDao.exe" ]; [ ! -e "$B" ] || { echo "$B is there already"; exit 1; }
F=$D/files-e3; [ ! -e "$F" ] || { echo "$F is there already"; exit 1; }
mkdir "$B"; cd "$A"; find . -type f ! -name data.unity3d ! -path '*DontShip*' -print0 | xargs -0 cp --parents -t "$B"
split -b 1500m -d -a 1 "$A/AscendantDao_Data/data.unity3d" "$B/AscendantDao_Data/data.unity3d.part"; cd $R
put() { for f in "$@"; do mkdir -p "$F/$(dirname "$f")"; if git cat-file -e "$C:$f" 2>/dev/null; then git show "$C:$f" > "$F/$f"; elif [ -f "$f" ]; then cp "$f" "$F/$f"; else echo "NOWHERE: $f"; exit 1; fi; done; } # from the packed branch where it is there, else main's
H=unity/out/handover
put shared/fixtures/late-game-two-lives.json $H/doors/{doors-check.py,newborn.cjs} $H/extras/terror-save.cjs $H/folk/{folk-check.py,newborn.cjs} $H/hunts/{faults-check.py,hunts-check.py,lairs-check.py,stir-check.py,newborn.cjs} \
  $H/journey/long-check.py $H/keep/{keep-check.py,lair-save.cjs} $H/map/map-check.py $H/stories/{slay.cjs,story-check.py} $H/acts/acts-check.py $H/world-overhaul/prep/views/g-look.txt unity/out/overhaul/c1/quiet.py unity/out/overhaul/c2/idle.ps1 unity/out/overhaul/f3/each-groups.txt
mkdir -p "$F/unity/AscendantDaoSteam/Assets/StreamingAssets/engine" "$F/unity/out/second-pc-e3" "$F/unity/out/second-pc/e3-notes"
cp "$A/$E" "$F/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js"; cp $N/tasks.py "$F/unity/out/second-pc-e3/"
git show "$C:src/steam/spots/shipped.ts" > "$F/shipped.ts"; node $N/tasklist.mjs "$F/shipped.ts" "$F/unity/out/second-pc-e3/tasks.json"; rm "$F/shipped.ts"
L="$F/unity/out/second-pc-e3/lore"; T=docs/world-plan/finish/test-account.mjs # the expansion's tool between two sittings, in its newest form, with the packed lands beside it
for f in src/data/steamCrafts.ts src/data/festivals.ts src/steam/spots/shipped.ts src/steam/works/shipped.ts src/steam/living/shipped.ts; do mkdir -p "$L/$(dirname $f)"; git show "$C:$f" > "$L/$f"; done
mkdir -p "$L/docs/world-plan/finish"; git fetch -q; git show "origin/steam-lore:$T" > "$L/$T"
node --input-type=module -e "const m = await import(process.argv[1]); if (!m.TASKS.length) throw 1; m.festivals('willowmere')" "file:///$L/$T" || { echo "THE TOOL WANTS ANOTHER FILE from the branch"; exit 1; }
for f in patches/over-README patches/people-and-beasts SECOND-PLAY; do git show "$C:docs/world-plan/finish/$f.md" > "$F/unity/out/second-pc/e3-notes/$(basename $f).md"; done
cp $N/play.sh $N/setup.sh $N/START-HERE.md $D/; echo "World-e3, steam-lore $(git log -1 --format='%h %ad %s' $C)" > $D/PACK.txt
[ ! -e $D/files ] || mv $D/files $D/files-before; mv "$F" $D/files; rm -f $D/engine.sha256
big=$(sha256sum "$A/AscendantDao_Data/data.unity3d" | cut -d' ' -f1); parts=$(cat "$B"/AscendantDao_Data/data.unity3d.part? | sha256sum | cut -d' ' -f1); [ "$big" = "$parts" ] || { echo "THE BIG FILE DIFFERS"; exit 1; }; echo $big > $D/data.sha256
(cd "$A" && find . -type f ! -name data.unity3d ! -path '*DontShip*' -print0 | sort -z | xargs -0 sha256sum | sed 's# [ *]\./#  World-e3/#') > $D/small.sha256
(cd $D && find files -type f -print0 | sort -z | xargs -0 sha256sum | sed 's# \*#  #') >> $D/small.sha256
cd $D; sha256sum -c --quiet small.sha256; bash -n play.sh; bash -n setup.sh; n=$(bash play.sh list | wc -l); echo "FILLED: $(wc -l < small.sha256) small files and the big one are the same as packed; $n lines in the list"
