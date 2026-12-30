# Draft an inside without Blender, so that nobody waits for a turn. From Git Bash, anywhere:
#   sh unity/out/handover/world-overhaul/prep/insides/try.sh <name> [look]      e.g. try.sh furnacePalace look
# It makes a private copy of the kit's code in art/blender/out/_dry_<name> with the patches and in_<name>.py in it, builds the
# open building and its room with stand-ins, and walks them. `look` also draws the pictures asked for in <name>.views.json (a minute or two).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE/../../../../../.."; ROOT=$(pwd -W 2>/dev/null || pwd)
C=art/blender/out/_dry_$1; mkdir -p $C/steamkit
(cd art/blender/steamkit && tar cf - --exclude=out --exclude=__pycache__ .) | tar xf - -C $C/steamkit
export GIT_INDEX_FILE="$ROOT/$C/index"; rm -f "$GIT_INDEX_FILE"; git read-tree HEAD
for p in insides-kit restaurant-kit insides-parts; do git apply --cached "$HERE/../$p.patch" 2>/dev/null || echo "$p.patch: in the kit already, or it does not fit"; done
git apply --cached "$HERE/../faults/tree-rails.patch" 2>/dev/null || true  # the great trees' decks, until it is in the kit
for f in $(git diff --cached --name-only HEAD -- art/blender/steamkit); do git show ":$f" > $C/steamkit/$(basename $f); done
unset GIT_INDEX_FILE
rm -f $C/steamkit/in_*.py; cp "$HERE"/insides.py "$HERE"/in_$1.py $C/steamkit/
for k in 1 2 3; do for f in $(grep -ohE "\bin_[A-Za-z0-9]+" $C/steamkit/in_*.py | sort -u); do [ -f "$HERE/$f.py" ] && cp "$HERE/$f.py" $C/steamkit/; done; done  # and the buildings it borrows from
 cp -r "$HERE"/dry/. $C/
cd $C; export COPY="$ROOT/$C/steamkit" MATS=mats.json PYTHONDONTWRITEBYTECODE=1 PYTHONIOENCODING=utf8
PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
"$PY" house.py $1; "$PY" "$HERE/walk.py" $1.boxes.json
[ "$2" = look ] && "$PY" look.py $1 "$HERE/$1.views.json" && echo "pictures in $C/out" || true
