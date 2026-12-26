# The outside look's pieces on paper, without Blender: the new set `goods`, and the rebuilt forge and rooms against what they were at the commit <before>.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/eighth/try.sh <an empty folder outside the repo> [before, a commit; b1d6efd0]
# Nothing in the checkout is written to.
set -e; PYTHONUTF8=1; export PYTHONUTF8 PYTHONDONTWRITEBYTECODE=1
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); BEFORE=${2:-b1d6efd0}; mkdir -p "$1/new/art/blender/steamkit" "$1/old/art/blender/steamkit"; cd "$1"
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
for k in new old; do
  cp "$ROOT"/art/blender/*.py $k/art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json $k/art/blender/steamkit/
  cp -r "$HERE/../../insides/dry/." $k/; cp "$HERE/../check.py" "$HERE/compare.py" "$HERE/look8.py" "$HERE/fire.py" $k/
  sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$PWD")/$k/art/blender'#" $k/dry.py
done
for f in $(git -C "$ROOT" diff --name-only $BEFORE -- art/blender | grep '\.py$'); do git -C "$ROOT" show $BEFORE:$f > old/$f 2>/dev/null || rm -f old/$f; done
export KIT="$(cygpath -m "$ROOT")/art/models/steam/kit/kit.json" MATS=mats.json
for k in old new; do (cd $k; COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" compare.py save); done
(cd new; COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" compare.py judge ../old/saved.pkl)
cp new/d_kit.py plain.py; cd new; sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set',os.environ['SET_']];#" d_kit.py
SET_=goods COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" check.py look
SET_=wayside COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" fire.py
cp ../plain.py d_kit.py; COPY=$(cygpath -m "$PWD/art/blender/steamkit") "$PY" look8.py > /dev/null; echo "pictures: $PWD/look8.png and goods1.png"
