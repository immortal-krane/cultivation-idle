#!/usr/bin/env bash
# Once, after copying: puts the big file together again, checks it, and lays the check scripts into the repo.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); R=/c/Users/keife/Project/cultivation-idle; B="$HERE/World-e3/AscendantDao_Data/data.unity3d"
[ -d "$R/unity" ] || { echo "The repo is not at $R"; exit 1; }
[ -f "$B" ] || cat "$B".part? > "$B"
[ "$(sha256sum "$B" | cut -d' ' -f1)" = "$(cat "$HERE/data.sha256")" ] || { echo "DAMAGED: the pack did not copy whole. Copy the .part files again, and delete data.unity3d first."; exit 1; }
# The small files too: a pack whose engine was changed after packing, or a file that did not copy whole, is refused.
(cd "$HERE" && sha256sum -c --quiet small.sha256) || { echo "DAMAGED or OLD: the files named above are not the ones that were packed. Copy them from the stick again. Nothing was laid into the repo."; exit 1; }
# The test save and the engine laid in below belong to this pack; G2's runs want the old ones. So G2 has to be through first.
left=; for n in next-rows herd-wilds herd-dust birds next-willow sizes roads long; do [ -e "$R/unity/out/second-pc/g2/$n.done" ] || left="$left $n"; done
[ -z "$left" ] || [ "$G2" = through ] || { echo "WAIT: of pack G2 there is no finished run of:$left. Finish G2 first. If its results stand in the notes all the same: G2=through bash setup.sh"; exit 1; }
cp -r "$HERE/files/." "$R/"
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done # on some PCs "python" only opens the Store
ok=1; for t in git node; do command -v $t >/dev/null || { echo "MISSING: $t"; ok=0; }; done
[ -n "$PY" ] || { echo "MISSING: a working Python"; ok=0; }
node --input-type=module -e "await import(process.argv[1])" "file:///$(cygpath -m "$R")/unity/out/second-pc-e3/lore/src/data/steamCrafts.ts" 2>/dev/null || { echo "MISSING: a Node that reads .ts files by itself (22.18 or newer; here $(node --version)). Only the part 'more' needs it."; ok=0; }
[ $ok = 1 ] && echo "READY, Python is: $PY"
