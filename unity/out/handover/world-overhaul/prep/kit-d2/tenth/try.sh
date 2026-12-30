# Old and used houses, caves and the hidden room on paper, without Blender.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/tenth/try.sh <an empty folder outside the repo> [lived, mines, homes, or any set's name: its colours against its sheet] [names to draw]
# Nothing in the checkout is written to.
set -e; PYTHONUTF8=1; export PYTHONUTF8 PYTHONDONTWRITEBYTECODE=1
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"; SET_=${2:-lived}; export SET_
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json art/blender/steamkit/
cp -r "$HERE/../../insides/dry/." .; cp "$HERE"/*.py .
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$PWD")/art/blender'#" dry.py
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--',]+(['--set',os.environ['SET_']] if os.environ['SET_']!='homes' else []);#" d_kit.py
export KIT="$(cygpath -m "$ROOT")/art/models/steam/kit/kit.json" MATS=mats.json COPY="$(cygpath -m "$PWD/art/blender/steamkit")"
git -C "$ROOT" show 73db63b0:art/blender/steamkit/caverns.py > caverns_old.py; export OLD=caverns_old.py
case $SET_ in mines) "$PY" mines_check.py;; homes) "$PY" homes_check.py;; lived) ONLY=$3 "$PY" lived_check.py;; *) "$PY" sheet_check.py;; esac
