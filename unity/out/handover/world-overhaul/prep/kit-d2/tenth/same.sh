# NOT while a land builds or another Blender runs (Reference/Mistakes.md). Use a NEW folder after every change of the kit.
# Every model of the full build against what it was at a commit, on paper.  sh same.sh <an empty folder outside the repo> [commit; 2a68323c]
set -e; PYTHONUTF8=1; export PYTHONUTF8 PYTHONDONTWRITEBYTECODE=1
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); BEFORE=${2:-2a68323c}; mkdir -p "$1/new/art/blender/steamkit" "$1/old/art/blender/steamkit"; cd "$1"
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
for k in new old; do
  cp "$ROOT"/art/blender/*.py $k/art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json $k/art/blender/steamkit/
  cp -r "$HERE/../../insides/dry/." $k/; cp "$HERE/same.py" $k/
  sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$PWD")/$k/art/blender'#" $k/dry.py
done
for f in $(git -C "$ROOT" diff --name-only $BEFORE -- art/blender | grep '\.py$'); do git -C "$ROOT" show $BEFORE:$f > old/$f 2>/dev/null || rm -f old/$f; done
export KIT="$(cygpath -m "$ROOT")/art/models/steam/kit/kit.json" MATS=mats.json
N=16; free() { powershell.exe -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)" | tr -d '\r'; }
for d in old new; do for k in $(seq 0 $((N - 1))); do  # one after the other, never two at once; it stops by itself when others need the memory
  [ "$(free)" -ge 8 ] || { echo "stopped at $d $k: under 8 GB free. Run again later: finished parts are kept"; exit 1; }
  [ -f $d/all.$k.pkl ] || (cd $d; PART=$k/$N COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" same.py save)
done; done
(cd new; PART=0/$N COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" same.py judge ../old)
