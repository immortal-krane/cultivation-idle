# Draft the buried court without Blender, from Git Bash:  sh unity/out/handover/world-overhaul/prep/insides/try_court.sh [look]
# As try.sh, for a cavern: a private copy of the kit's code in art/blender/out/_dry_court, court.py built in it, walked and drawn.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE/../../../../../.."; ROOT=$(pwd -W 2>/dev/null || pwd)
C=art/blender/out/_dry_court; mkdir -p $C/steamkit
(cd art/blender/steamkit && tar cf - --exclude=out --exclude=__pycache__ .) | tar xf - -C $C/steamkit
cp "$HERE"/court.py $C/steamkit/; cp -r "$HERE"/dry/. $C/; cp "$HERE"/try_court.py $C/
cd $C; grep -q "class noise" stub/mathutils.py || cat "$HERE/noise_stub.py" >> stub/mathutils.py
export COPY="$ROOT/$C/steamkit" MATS=mats.json PYTHONDONTWRITEBYTECODE=1 PYTHONIOENCODING=utf8 LOOK="$1"
"/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" try_court.py; [ "$1" = look ] && echo "pictures in $C/out" || true
