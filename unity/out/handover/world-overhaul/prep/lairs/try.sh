# Both rooms on paper, without Blender: draws them with stand-ins, walks them from the way in and looks for gaps.
#   sh unity/out/handover/world-overhaul/prep/lairs/try.sh <an empty folder outside the repo> [look]
# Nothing in the checkout is written to. build.py looks upwards for art/blender/kit.py for ever, so the copy keeps those folders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../.." && pwd); I="$HERE/../insides"; mkdir -p "$1/art/blender/steamkit"; cd "$1"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json "$HERE/lairs.py" art/blender/steamkit/
cp -r "$I/dry/." .; cp "$HERE"/lairs_check.py .
grep -q "class noise" stub/mathutils.py || cat "$I/noise_stub.py" >> stub/mathutils.py
grep -q "SETS\['lairs'\]" art/blender/steamkit/build.py || sed -i "s/^SETS\['court'\] = ()/SETS['lairs'] = ()\n&/" art/blender/steamkit/build.py
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set','lairs'];#" d_kit.py  # the stand-ins build no set unless asked
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$ROOT")/art/blender'#" dry.py
export COPY=$(cygpath -m "$PWD/art/blender/steamkit") MATS=mats.json PYTHONDONTWRITEBYTECODE=1 PYTHONIOENCODING=utf8 LOOK="$2"
"/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" lairs_check.py
