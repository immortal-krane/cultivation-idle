#!/usr/bin/env bash
# Once, after copying: puts the big file together again, checks it, and lays the check scripts into the repo.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); R=/c/Users/keife/Project/cultivation-idle; B="$HERE/World-e6/AscendantDao_Data/data.unity3d"
[ -d "$R/unity" ] || { echo "The repo is not at $R"; exit 1; }
[ -f "$B" ] || cat "$B".part? > "$B"
[ "$(sha256sum "$B" | cut -d' ' -f1)" = "$(cat "$HERE/data.sha256")" ] || { echo "DAMAGED: the pack did not copy whole. Copy the .part files again, and delete data.unity3d first."; exit 1; }
# The small files too: a pack whose engine was changed after packing, or a file that did not copy whole, is refused.
(cd "$HERE" && sha256sum -c --quiet small.sha256) || { echo "DAMAGED or OLD: the files named above are not the ones that were packed. Copy them from the stick again. Nothing was laid into the repo."; exit 1; }
# The test save and the engine laid in below belong to this pack: a run of an older one that is still going would be spoilt.
tasklist 2>/dev/null | grep -qi '^AscendantDao.exe' && { echo "WAIT: the game is running. Let the older pack's run end (a file STOP beside its play.sh), then start this again."; exit 1; }
cp -r "$HERE/files/." "$R/"
# The newest account of a land is taken by its date, so the first sittings keep the day on which they were played.
for a in "$R"/unity/out/second-pc/e6/accounts/*-1; do touch -d '2026-12-29 12:00' "$a/slot0.json" "$a"; done
# What this PC played in World-e5 and World-e4 is not lost: a land's later sittings go on here.
for p in e5 e4; do for a in "$R"/unity/out/second-pc/$p/accounts/*/; do [ -e "$a/slot0.json" ] || continue; t="$R/unity/out/second-pc/e6/accounts/$(basename "$a")"; [ -e "$t" ] || { cp -rp "$a" "$t"; echo "brought over from World-$p: $(basename "$a")"; }; done; done
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done # on some PCs "python" only opens the Store
ok=1; for l in mirageSands ghostlightFens blackwindMarsh southernWilds thousandIsles cloudpiercer frostpeak willowmere; do ls "$R"/unity/out/second-pc/e6/accounts/$l-*/slot0.json >/dev/null 2>&1 || { echo "MISSING: the main PC's cultivator of $l"; ok=0; }; done
for t in git node; do command -v $t >/dev/null || { echo "MISSING: $t"; ok=0; }; done
[ -n "$PY" ] || { echo "MISSING: a working Python"; ok=0; }
node --input-type=module -e "await import(process.argv[1])" "file:///$(cygpath -m "$R")/unity/out/second-pc-e6/lore/src/data/steamCrafts.ts" 2>/dev/null || { echo "MISSING: a Node that reads .ts files by itself (22.18 or newer; here $(node --version)). The parts tasks (its third sitting), more and uses need it."; ok=0; }
[ $ok = 1 ] && echo "READY, Python is: $PY"
