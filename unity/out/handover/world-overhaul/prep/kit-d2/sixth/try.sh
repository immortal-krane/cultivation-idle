# The sixth set on paper, without Blender: builds each with stand-ins, checks it, and with `look` draws them all.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/sixth/try.sh <an empty folder outside the repo> [look]
# Nothing in the checkout is written to.
set -e; PYTHONUTF8=1; export PYTHONUTF8
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json art/blender/steamkit/; cp "$HERE"/crests.py art/blender/steamkit/
grep -q "SETS\['crests'\]" art/blender/steamkit/build.py || sed -i "/^SETS\['delves'\] = ()/a SETS['crests'] = ()" art/blender/steamkit/build.py
cp -r "$HERE/../../insides/dry/." .; cp "$HERE/../check.py" .
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set',os.environ['SET_']];#" d_kit.py
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$ROOT")/art/blender'#" dry.py
export COPY=$(cygpath -m "$PWD/art/blender/steamkit") MATS=mats.json PYTHONDONTWRITEBYTECODE=1
SET_=crests "/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" check.py $2
