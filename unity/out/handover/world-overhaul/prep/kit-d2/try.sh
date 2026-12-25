# The first twenty on paper, without Blender: builds each with stand-ins, checks it, and with `look` draws them all.
#   sh unity/out/handover/world-overhaul/prep/kit-d2/try.sh <an empty folder outside the repo> [look]
# Nothing in the checkout is written to. build.py looks upwards for art/blender/kit.py for ever, so the copy keeps those folders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../../../../../.." && pwd); mkdir -p "$1/art/blender/steamkit"; cd "$1"
cp "$ROOT"/art/blender/*.py art/blender/; cp "$ROOT"/art/blender/steamkit/*.py "$ROOT"/art/blender/steamkit/*.json art/blender/steamkit/; cp "$HERE"/wayside.py "$HERE"/weathered.py art/blender/steamkit/
grep -q "SETS\['wayside'\]" art/blender/steamkit/build.py || patch -s -p1 --binary < "$HERE/build-sets.patch"
cp -r "$HERE/../insides/dry/." .; cp "$HERE/check.py" .
sed -i "s#sys.argv=\['x'\];#sys.argv=['x','--','--set',os.environ['SET_']];#" d_kit.py  # the stand-ins build no set unless asked
sed -i "s#LIVE=os.path.abspath(S+'/../..').replace([^;]*)#LIVE='$(cygpath -m "$ROOT")/art/blender'#" dry.py
export COPY=$(cygpath -m "$PWD/art/blender/steamkit") MATS=mats.json PYTHONDONTWRITEBYTECODE=1
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
for s in wayside weathered; do SET_=$s "$PY" check.py $2; done
