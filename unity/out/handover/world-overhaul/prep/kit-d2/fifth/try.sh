# The fifth set on paper, without Blender: builds each with stand-ins, checks it, and with `look` draws them all.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/fifth/try.sh <an empty folder outside the repo> [look]
# Nothing in the checkout is written to.
set -e; PYTHONUTF8=1; export PYTHONUTF8
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json art/blender/steamkit/; cp "$HERE"/steeps.py art/blender/steamkit/
grep -q "SETS\['steeps'\]" art/blender/steamkit/build.py || sed -i "/^SETS\['yonder'\] = ()/a SETS['steeps'] = ()" art/blender/steamkit/build.py
cp -r "$HERE/../../insides/dry/." .; cp "$HERE/../check.py" .
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set',os.environ['SET_']];#" d_kit.py
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$ROOT")/art/blender'#" dry.py
export COPY=$(cygpath -m "$PWD/art/blender/steamkit") MATS=mats.json PYTHONDONTWRITEBYTECODE=1
SET_=steeps "/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" check.py $2
# the four rooms and the ways into them, the set `delves`
cp "$HERE"/delves.py art/blender/steamkit/
grep -q "SETS\['delves'\]" art/blender/steamkit/build.py || sed -i "/^SETS\['steeps'\] = ()/a SETS['delves'] = ()" art/blender/steamkit/build.py
SET_=delves "/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" check.py $2
grep -q "class noise" stub/mathutils.py || cat "$HERE/../../insides/noise_stub.py" >> stub/mathutils.py
cp "$HERE"/rooms_check.py .; PYTHONIOENCODING=utf8 LOOK="$2" SET_=delves "/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" rooms_check.py
