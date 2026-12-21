#!/bin/sh
# Build the named lands one after another, with their sheets:  sh art/blender/landhomes/all.sh kunlun mirageSands ...   (CLOSED=1 for a quick look without rooms)
cd "$(dirname "$0")/../../.." || exit 1
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
for land in "$@"; do
  "$BL" --background --factory-startup --python art/blender/landhomes/build_land.py -- --land $land ${CLOSED:+--closed} 2>&1 | grep -E "Error|Traceback|LANDBUILD|  File|Exception" | tail -8
  sh art/blender/landhomes/sheets.sh $land
done
echo ALLDONE
