#!/bin/bash
# room.sh: hold a Blender run while the file HOLD stands beside this one (the Steam overhaul goes first, owner's choice, 24 Dec 2026), then until 12 GB of memory are free. ROOM=0 skips it
[ "$ROOM" = 0 ] && exit 0
h="$(dirname "$0")/HOLD"
while :; do
  if [ -e "$h" ]; then sleep 30; continue; fi
  g=$(powershell.exe -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)" | tr -d '\r')
  [ "${g:-0}" -ge 12 ] && [ ! -e "$h" ] && exit 0
  echo "ROOM only $g GB free, waiting, $(date +%H:%M)" >&2; sleep 20
done
