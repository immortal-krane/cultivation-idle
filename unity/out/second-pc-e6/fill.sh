#!/usr/bin/env bash
# Makes the folder F:/AscendantDao-second-pc-e6, on the main PC. Usage: bash unity/out/second-pc-e6/fill.sh <commit of steam-lore that was packed> [accounts]. Only reads the pack and the expansion's checkout.
# The older folders beside it are left alone. With "accounts" it only fetches the main PC's cultivators anew into the folder that is there.
set -e; C=$1; R=/c/Users/keife/Project/cultivation-idle; A=F:/AscendantDao-expansion/Builds/World-e6; D=F:/AscendantDao-second-pc-e6; B=$D/World-e6; N=$R/unity/out/second-pc-e6; E=AscendantDao_Data/StreamingAssets/engine/engine.js
W=$R/.claude/worktrees/world-save
LANDS="mirageSands ghostlightFens blackwindMarsh southernWilds thousandIsles cloudpiercer frostpeak willowmere"
# A cultivator is fetched only when the sitting that wrote it is through: until then the game is still writing it. The number is that of the last sitting the main PC played.
accounts() { local to=$1 l n; rm -rf "$to"; for l in $LANDS; do n=0; while [ -e $W/unity/out/e3/round-$l-$((n+1)) ] || [ -e $W/unity/out/e4/round-$l-$((n+1)) ]; do n=$((n+1)); done; [ $n -gt 0 ] || { echo "NO SITTING of $l"; return 1; }
  local d=$W/unity/out/e3/round-$l-$n s=$W/unity/out/e3/sittings/$l; [ -e $W/unity/out/e4/round-$l-$n ] && { d=$W/unity/out/e4/round-$l-$n; [ -e $W/unity/out/e4/sittings/$l ] && s=$W/unity/out/e4/sittings/$l; }
  tail -1 $d/places-tour.txt 2>/dev/null | grep -q '^ALL PASS\|FAILED,' || { echo "NOT THROUGH: $l, sitting $n"; return 1; }
  mkdir -p "$to/$l-$n"; cp $s/slot0.json "$to/$l-$n/"; node $N/read.mjs $W/src/steam/spots/shipped.ts $l "$to/$l-$n" | head -1 | sed "s/^/sitting $n, /" || return 1; done; }
sums() { (cd "$A" && find . -type f ! -name data.unity3d ! -path '*DontShip*' -print0 | sort -z | xargs -0 sha256sum | sed 's# [ *]\./#  World-e6/#') > $D/small.sha256; (cd $D && find files -type f -print0 | sort -z | xargs -0 sha256sum | sed 's# \*#  #') >> $D/small.sha256; }
if [ "$2" = accounts ]; then accounts $D/files/unity/out/second-pc/e6/accounts; sums; echo "the cultivators are renewed"; exit; fi
[ ! -e "$A/NOT-WHOLE.txt" ] || { echo "NOT WHOLE YET: $A"; exit 1; }
accounts F:/e6-accounts-tried; rm -rf F:/e6-accounts-tried; mkdir -p "$D" # before anything big is copied
cd $R; git cat-file -e "$C^{commit}"; [ -f "$A/AscendantDao.exe" ]; [ ! -e "$B" ] || { echo "$B is there already"; exit 1; }
F=$D/files-e6; [ ! -e "$F" ] || { echo "$F is there already"; exit 1; }
mkdir "$B"; cd "$A"; find . -type f ! -name data.unity3d ! -path '*DontShip*' -print0 | xargs -0 cp --parents -t "$B"
split -b 1500m -d -a 1 "$A/AscendantDao_Data/data.unity3d" "$B/AscendantDao_Data/data.unity3d.part"; cd $R
put() { for f in "$@"; do mkdir -p "$F/$(dirname "$f")"; if git cat-file -e "$C:$f" 2>/dev/null; then git show "$C:$f" > "$F/$f"; elif [ -f "$f" ]; then cp "$f" "$F/$f"; else echo "NOWHERE: $f"; exit 1; fi; done; } # from the packed branch where it is there, else main's
H=unity/out/handover
put shared/fixtures/late-game-two-lives.json $H/doors/{doors-check.py,newborn.cjs} $H/extras/terror-save.cjs $H/folk/{folk-check.py,newborn.cjs} $H/hunts/{faults-check.py,hunts-check.py,lairs-check.py,stir-check.py,newborn.cjs} \
  $H/journey/long-check.py $H/keep/{keep-check.py,lair-save.cjs} $H/map/map-check.py $H/stories/{slay.cjs,story-check.py} $H/acts/acts-check.py unity/out/overhaul/c1/quiet.py unity/out/overhaul/c2/idle.ps1 unity/out/overhaul/f3/each-groups.txt
for f in $H/world-overhaul/prep/views/{g-look,e4-again,e3-one-picture-second,walk-e4}.txt $H/world-overhaul/prep/views/e4-stops-*.txt $H/world-overhaul/prep/routes/{routes,walk-e4,stops-*}.txt $H/world-overhaul/ledger/STOPS-*.md; do mkdir -p "$F/$(dirname $f)"; cp $f "$F/$f"; done # these are main's own
for l in $LANDS; do g="$F/$H/world-overhaul/prep/views/e6-proof-$l.txt"; git show origin/steam-lore:docs/world-plan/finish/proof-views.txt | node $N/one-land.mjs $l > "$g"; echo "$l $(grep -c "^$l-" "$g") pictures"; done; git show origin/steam-lore:docs/world-plan/finish/views-old-faults.txt > "$F/$H/world-overhaul/prep/views/e6-old-faults.txt"
mkdir -p "$F/unity/AscendantDaoSteam/Assets/StreamingAssets/engine" "$F/unity/out/second-pc-e6" "$F/unity/out/second-pc/e6-notes"
cp "$A/$E" "$F/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js"; cp $N/tasks.py $N/one.py $N/report.py $N/quiet.py "$F/unity/out/second-pc-e6/"; accounts "$F/unity/out/second-pc/e6/accounts"
git show "$C:src/steam/spots/shipped.ts" > "$F/shipped.ts"; node $N/tasklist.mjs "$F/shipped.ts" "$F/unity/out/second-pc-e6/tasks.json"; rm "$F/shipped.ts"
L="$F/unity/out/second-pc-e6/lore"; T=docs/world-plan/finish/test-account.mjs; P="docs/world-plan/finish/play-places.mjs docs/world-plan/finish/play-places-start.py docs/world-plan/finish/play-places.json docs/world-plan/finish/entry-places.json docs/world-plan/finish/views-inside.mjs docs/world-plan/improve/tools/ground.mjs" # the expansion's tool between two sittings, in its newest form, with the packed lands beside it
for f in unity/tools/own-sect-save.cjs unity/tools/young-save.cjs unity/tools/test-lives.cjs shared/fixtures/late-game-two-lives.json src/data/steamCrafts.ts src/data/festivals.ts src/engine/xp.ts src/steam/spots/shipped.ts src/steam/works/shipped.ts src/steam/living/shipped.ts $(git ls-tree --name-only "$C" shared/world/spots/ | grep json); do mkdir -p "$L/$(dirname $f)"; git show "$C:$f" > "$L/$f"; done
mkdir -p "$L/docs/world-plan/finish"; git fetch -q; for f in $T $P; do mkdir -p "$L/$(dirname $f)"; git show "origin/steam-lore:$f" > "$L/$f"; done
cp $N/play-places.json "$L/docs/world-plan/finish/" # the walks of the Marsh and the Wilds planned anew on their newly built roads
node $N/ground-patches.mjs "$(git worktree list | grep steam-lore | cut -d" " -f1)" "$L" "$L/docs/world-plan/improve/tools/ground-patches.json" | tail -8; cp $N/ground.mjs "$L/docs/world-plan/improve/tools/" # instead of the ground tiles, which stay here
node "$L/docs/world-plan/finish/play-places.mjs" list blackwindMarsh | tail -1 || { echo "THE PLACES RUN WANTS ANOTHER FILE from the branch"; exit 1; }
node --input-type=module -e "const m = await import(process.argv[1]); if (!m.TASKS.length) throw 1; m.festivals('willowmere')" "file:///$L/$T" || { echo "THE TOOL WANTS ANOTHER FILE from the branch"; exit 1; }
miss=; for n in $(bash $N/play.sh list | grep -o 'savecheck lastlands -only [a-z,-]*' | sed 's/.*only //' | tr , '\n' | sort -u); do git grep -q "\"$n\"" "$C" -- 'unity/AscendantDaoSteam/Assets/Scripts/Game/LastLandsTour*.cs' || miss="$miss $n"; done
[ -z "$miss" ] || echo "NOT IN THIS PACK, take them out of play.sh or say so in START-HERE.md:$miss"
for f in patches/SET-6 patches/after-e5-small-stories patches/after-e5-stories-40-84 patches/after-e5-under-the-new-places patches/after-e5-crowded-hall patches/after-e5-heaven-storm patches/after-e5-new-deeds patches/over-README patches/people-and-beasts patches/e5-hunters-dare PLAY-PLACES SECOND-PLAY TO-FRIDAY FAULTS; do for b in "$C" origin/steam-lore; do git cat-file -e "$b:docs/world-plan/finish/$f.md" 2>/dev/null && { git show "$b:docs/world-plan/finish/$f.md" > "$F/unity/out/second-pc/e6-notes/$(basename $f).md"; break; }; done || echo "no note $f"; done
cp $N/play.sh $N/setup.sh $N/from-old-pack.sh $N/START-HERE.md $D/; echo "World-e6, steam-lore $(git log -1 --format='%h %ad %s' $C)" > $D/PACK.txt
mv "$F" $D/files
! ls -d $D/files/unity/out/second-pc/e[1-5]* 2>/dev/null || { echo "THE FOLDER WOULD WRITE INTO AN OLDER PACK'S RESULTS"; exit 1; }
big=$(sha256sum "$A/AscendantDao_Data/data.unity3d" | cut -d' ' -f1); parts=$(cat "$B"/AscendantDao_Data/data.unity3d.part? | sha256sum | cut -d' ' -f1); [ "$big" = "$parts" ] || { echo "THE BIG FILE DIFFERS"; exit 1; }; echo $big > $D/data.sha256
sums
cd $D; sha256sum -c --quiet small.sha256; bash -n play.sh; bash -n setup.sh; bash -n from-old-pack.sh; n=$(bash play.sh list | wc -l); echo "FILLED: $(wc -l < small.sha256) small files and the big one are the same as packed; $n lines in the list"
