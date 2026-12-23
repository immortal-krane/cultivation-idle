# Does every paper lantern hang on something, and does none stand in a roof? On paper: no Blender window, no Unity, nothing written to the kit.
#   sh unity/out/handover/world-overhaul/prep/faults/lamps-hang.sh [-p <patch>] --set wildwood motherTree perchA perchB
# -p tries a patch first, in the private copy only. Ends with exit 1 if a lantern is wrong, or if none was found.
set -e
P=
if [ "$1" = -p ]; then
  [ -f "$2" ] || { echo "no such patch: $2"; exit 2; }
  P=$(cd "$(dirname "$2")" && pwd)/$(basename "$2"); shift 2
fi
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE/../../../../../.."; ROOT=$(pwd -W 2>/dev/null || pwd)
C=art/blender/out/_dry_lampcheck; rm -rf $C; mkdir -p $C/steamkit
(cd art/blender/steamkit && tar cf - --exclude=out --exclude=__pycache__ .) | tar xf - -C $C/steamkit
if [ -n "$P" ]; then
  for f in $(grep '^+++ b/art/blender/steamkit/' "$P" | tr -d '\r' | sed 's#.*/##'); do tr -d '\r' < $C/steamkit/$f > $C/t.py; mv $C/t.py $C/steamkit/$f; done
  (cd $C/steamkit && tr -d '\r' < "$P" | patch -p4 --no-backup-if-mismatch)
fi
cp -r "$HERE"/../insides/dry/. "$HERE/lamps-hang.py" $C/; cd $C
export COPY="$ROOT/$C/steamkit" MATS=mats.json PYTHONDONTWRITEBYTECODE=1 PYTHONIOENCODING=utf8
"/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" lamps-hang.py "$@"
