# Draft one land's cavern without Blender, from Git Bash:  sh .../prep/caves-and-crafts/caverns/try_cave.sh <land> [look]     e.g. kunlun look
# As insides/try.sh: a private copy of the kit's code in art/blender/out/_dry_cave_<land>, the cavern built in it, walked and drawn.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE/../../../../../../.."; ROOT=$(pwd -W 2>/dev/null || pwd); INS="$HERE/../../insides"
C=art/blender/out/_dry_cave_$1; mkdir -p $C/steamkit
(cd art/blender/steamkit && tar cf - --exclude=out --exclude=__pycache__ .) | tar xf - -C $C/steamkit
cp "$HERE"/cave_*.py $C/steamkit/; cp -r "$INS"/dry/. $C/; cp "$HERE"/try_cave.py "$HERE"/views.json $C/
cd $C; grep -q "class noise" stub/mathutils.py || cat "$INS/noise_stub.py" >> stub/mathutils.py
export COPY="$ROOT/$C/steamkit" MATS=mats.json PYTHONDONTWRITEBYTECODE=1 PYTHONIOENCODING=utf8 LOOK="$2"
"/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" try_cave.py $1; [ "$2" = look ] && echo "pictures in $C/out" || true
