# The seventh set on paper, without Blender: builds each with stand-ins, checks it, and with `look` draws them all.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/seventh/try.sh <an empty folder outside the repo> [look]
# Nothing in the checkout is written to.
set -e; PYTHONUTF8=1; export PYTHONUTF8
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json art/blender/steamkit/; cp "$HERE"/cove.py art/blender/steamkit/
grep -q "SETS\['cove'\]" art/blender/steamkit/build.py || sed -i "/^SETS\['crests'\] = ()/a SETS['cove'] = ()" art/blender/steamkit/build.py
cp -r "$HERE/../../insides/dry/." .; cp "$HERE/../check.py" .
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set',os.environ['SET_']];#" d_kit.py
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$ROOT")/art/blender'#" dry.py
export COPY=$(cygpath -m "$PWD/art/blender/steamkit") MATS=mats.json PYTHONDONTWRITEBYTECODE=1
SET_=cove "/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" check.py $2
# every ledge on foot, every fall and the way back; then the same without the steps out of the pool, which must be found
cp "$HERE"/../sixth/round.py walk_round.py; cp "$HERE"/spoiled.py .; export SET_=cove
"/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" walk_round.py cove pirateRock+pirateVillage -4.4 -30 0.6 -10,-11,0.6 -11.3,-2,3.4 -11.3,4,3.4 -15.5,11,3.4 -4,10.5,6.2 11.3,3,9 14,-9,9 2,-13,8.4 12.4,2.5,4.6 2,0.3,4.4 8,-12,0.6 0,8,-0.9
"/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" spoiled.py
