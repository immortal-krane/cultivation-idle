# The set `aged` on paper, without Blender: worn houses of every land, and shop signs.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/eleventh/try.sh <an empty folder outside the repo> [set] [names to draw]
# Nothing in the checkout is written to.
set -e; PYTHONUTF8=1; export PYTHONUTF8 PYTHONDONTWRITEBYTECODE=1
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"; SET_=${2:-aged}; export SET_
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json art/blender/steamkit/
cp -r "$ROOT"/art/blender/landhomes "$ROOT"/art/blender/homes-* art/blender/; cp -r "$HERE/../../insides/dry/." .; cp "$HERE"/../tenth/*.py .; cp "$HERE"/*.py .
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$PWD")/art/blender'#" dry.py
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--',]+(['--set',os.environ['SET_']] if os.environ['SET_']!='homes' else []);#" d_kit.py
export KIT="$(cygpath -m "$ROOT")/art/models/steam/kit/kit.json" MATS=mats.json COPY="$(cygpath -m "$PWD/art/blender/steamkit")"
case $SET_ in aged) ONLY=$3 "$PY" aged_check.py;; *) "$PY" sheet_check.py;; esac
