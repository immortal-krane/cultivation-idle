#!/usr/bin/env bash
# Once, after copying: puts the big file together again, checks it, and lays the check scripts into the repo.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); R=/c/Users/keife/Project/cultivation-idle; B="$HERE/World-e2/AscendantDao_Data/data.unity3d"
[ -d "$R/unity" ] || { echo "The repo is not at $R"; exit 1; }
[ -f "$B" ] || cat "$B".part0 "$B".part1 "$B".part2 "$B".part3 > "$B"
[ "$(sha256sum "$B" | cut -d' ' -f1)" = "$(cat "$HERE/data.sha256")" ] || { echo "DAMAGED: the pack did not copy whole. Copy the four .part files again, and delete data.unity3d first."; exit 1; }
# The engine was mended after packing (29 December, 06:16): a folder copied before that has buttons without words.
(cd "$HERE" && sha256sum -c --status engine.sha256 2>/dev/null) || { echo "OLD ENGINE: this folder holds the engine from before the mend, or that file did not copy whole. Bring World-e2/AscendantDao_Data/StreamingAssets/engine/engine.js (13 MB) over again and put it there and in files/unity/AscendantDaoSteam/Assets/StreamingAssets/engine/. Nothing was laid into the repo."; exit 1; }
# The test save and the engine laid in below belong to this pack; G2's runs want the old ones. So G2 has to be through first.
left=; for n in next-rows herd-wilds herd-dust birds next-willow sizes roads long; do [ -e "$R/unity/out/second-pc/g2/$n.done" ] || left="$left $n"; done
[ -z "$left" ] || [ "$G2" = through ] || { echo "WAIT: of pack G2 there is no finished run of:$left. Finish G2 first. If its results stand in the notes all the same: G2=through bash setup.sh"; exit 1; }
cp -r "$HERE/files/." "$R/"
PY=; for p in python "py -3" py; do [ "$($p -c 'print(42)' 2>/dev/null | tr -d '\r')" = 42 ] && { PY=$p; break; }; done # on some PCs "python" only opens the Store
ok=1; for t in git node; do command -v $t >/dev/null || { echo "MISSING: $t"; ok=0; }; done
[ -n "$PY" ] || { echo "MISSING: a working Python"; ok=0; }
[ $ok = 1 ] && echo "READY, Python is: $PY"
