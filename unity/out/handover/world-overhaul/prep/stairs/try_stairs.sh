# Try stairs.patch without Blender, from Git Bash:  sh .../prep/stairs/try_stairs.sh [model...]
# KITS=new tries only the patched one. Two private copies of the kit's code as committed, in art/blender/out/_dry_stairs: one as it is, one with the patch. Both are walked.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE/../../../../../.."; ROOT=$(pwd -W 2>/dev/null || pwd); PY="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"
export MATS=mats.json PYTHONDONTWRITEBYTECODE=1 PYTHONIOENCODING=utf8
for c in ${KITS:-old new}; do
  C=art/blender/out/_dry_stairs/$c; rm -rf $C; mkdir -p $C/steamkit
  (cd art/blender/steamkit && tar cf - --exclude=out --exclude=__pycache__ .) | tar xf - -C $C/steamkit
  export GIT_INDEX_FILE="$ROOT/$C/index"; git read-tree HEAD; [ $c = old ] || git apply --cached "$HERE/../stairs.patch"
  for f in kits build frost redland ember mire willow; do git show ":art/blender/steamkit/$f.py" > $C/steamkit/$f.py; done; unset GIT_INDEX_FILE
  cp -r "$HERE"/../insides/dry/. "$HERE"/try_stairs.py $C/; sed -i "s#S+'/../..'#S+'/../../..'#" $C/dry.py
  grep -q "class noise" $C/stub/mathutils.py || cat "$HERE/../insides/noise_stub.py" >> $C/stub/mathutils.py
  echo "== $c"; (cd $C; export COPY="$ROOT/$C/steamkit"; "$PY" try_stairs.py "$@")
done
