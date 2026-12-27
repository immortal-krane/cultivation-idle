#!/usr/bin/env bash
# follows a Unity job: ends when its log says so, when Unity is gone, when memory falls under 1.9 GB or C under 5 GB
L=$1; END=$2; low=0; cd /c/Users/keife/Project/cultivation-idle/unity/out/overhaul/f1
while :; do
 grep -q "$END\|STOPPED" "$L" 2>/dev/null && { echo "ended $(date +%T)"; break; }
 tasklist | grep -qi "^unity.exe" || { echo "UNITY IS GONE $(date +%T)"; break; }
 m=$(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'); d=$(df -m /c | tail -1 | awk '{print $4}'); echo "$(date +%T) mem $m disk $d" >> mem.txt
 [ "$m" -lt 1536 ] && low=$((low+1)) || low=0; [ $low -ge 2 ] && { echo "MEMORY LOW $m MB $(date +%T)"; break; }
 [ "$d" -lt 9216 ] && { echo "DISK LOW $d MB"; break; }
 sleep 15
done; cut -c1-420 "$L"; tail -1 mem.txt
