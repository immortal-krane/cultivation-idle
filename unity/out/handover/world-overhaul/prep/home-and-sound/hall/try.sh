# The hall on paper, without Blender: draws it with stand-ins, checks it, and with `look` makes hall.png. About half a minute.
#   sh unity/out/handover/world-overhaul/prep/home-and-sound/hall/try.sh <an empty folder outside the repo> [look]
# Nothing in the checkout is written to. build.py looks upwards for art/blender/kit.py for ever, so the copy keeps those folders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json "$HERE/abode.py" art/blender/steamkit/
cp -r "$HERE/../../insides/dry/." .; cp "$HERE"/build_hall.py "$HERE"/hall_check.py "$HERE"/pic.py .
grep -q "SETS\['abode'\]" art/blender/steamkit/build.py || sed -i "s/^SETS\['court'\] = ()/SETS['abode'] = ()\n&/" art/blender/steamkit/build.py
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set','abode'];#" d_kit.py  # the stand-ins build no set unless asked
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$ROOT")/art/blender'#" dry.py
export COPY=$(cygpath -m "$PWD/art/blender/steamkit") MATS=mats.json PYTHONDONTWRITEBYTECODE=1
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
"$PY" build_hall.py; "$PY" hall_check.py now.pkl; if [ "$2" = look ]; then "$PY" pic.py; echo "picture: $PWD/hall.png"; fi
