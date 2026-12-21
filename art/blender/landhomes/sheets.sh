#!/bin/sh
# The contact sheets of one land's set: sh art/blender/landhomes/sheets.sh frostpeak  (after build_land.py)
cd "$(dirname "$0")/../out/homes-$1" || exit 1
node ../../sheet.mjs sheet-front.jpg 400 5 previews/*_front.png
node ../../sheet.mjs sheet-back.jpg 300 5 previews/*_back.png $(ls previews/*_lod?.png previews/*Open.png 2>/dev/null)
rm -rf previews
