#!/usr/bin/env bash
# Test accounts whose makers are free to take orders (30 December, 19:20). May run while play.sh plays: it touches only the two files that each sitting reads anew when it begins, never play.sh.
# Usage, in the repo folder, after git fetch origin main steam-lore: git show origin/main:unity/out/second-pc-e5/mend-orders.sh | bash -s
set -e
cd "${1:-/c/Users/keife/Project/cultivation-idle}/unity/out/second-pc-e5"; T=lore/docs/world-plan/finish/test-account.mjs
[ -f $T ] || { echo "Run setup.sh in the World-e5 folder first"; exit 1; }
git show 4bfdbfbb:docs/world-plan/finish/test-account.mjs > $T.new; git show origin/main:unity/out/second-pc-e5/tasks.py > tasks.py.new
grep -q fetchMade $T.new && grep -q 'fetch all' tasks.py.new || { rm -f $T.new tasks.py.new; echo "Run git fetch origin main steam-lore first; nothing was changed"; exit 1; }
mv $T.new $T; mv tasks.py.new tasks.py; echo "MENDED: from the next sitting on, asks and uses begin with nothing in the making"
