#!/usr/bin/env bash
# Unity closed: its player data cache (Library/PlayerDataCache, made anew by every full pack, 12 GB) goes to F:, with a link in its place
set -e
cd /c/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Library
if tasklist | grep -qi "^unity.exe"; then echo "Unity is open: nothing moved"; exit 1; fi
[ -L PlayerDataCache ] && { echo "already a link"; exit 0; }
ls -la PlayerDataCache
rc=0; MSYS_NO_PATHCONV=1 robocopy PlayerDataCache 'F:\AscendantDao-packs\cache-stopped-f2' /E /MOVE /R:2 /W:2 /NFL /NDL /NP /MT:8 || rc=$?
[ $rc -lt 8 ] || { echo "robocopy failed $rc"; exit 1; }
[ -e PlayerDataCache ] && { echo "still there"; ls -la PlayerDataCache; exit 1; }
mkdir -p /f/AscendantDao-packs/PlayerDataCache
powershell -NoProfile -c "New-Item -ItemType Junction -Path PlayerDataCache -Target F:\AscendantDao-packs\PlayerDataCache | Out-Null"
ls -la | grep PlayerDataCache; df -m /c /f | tail -2; echo MOVED
