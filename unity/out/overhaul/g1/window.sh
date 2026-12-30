#!/usr/bin/env bash
# Starts G1's frame times by itself, so that a hung session loses no window: from 13:30, once no Unity, no Blender that works and no node replay has run for three minutes.
cd /c/Users/keife/Project/cultivation-idle/unity; n=0
busy() { powershell -NoProfile -c "if (Get-Process Unity,FortniteClient*,AscendantDao -EA SilentlyContinue) {'app'}; if (Get-Process blender -EA SilentlyContinue | ? { \$_.WorkingSet64 -gt 1GB }) {'blender'}; if (Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ? { \$_.CommandLine -match 'replay' }) {'replay'}"; }
until [ "$(date +%H%M)" -ge 1330 ]; do sleep 20; done
echo "lands-13-16: the quiet window at 14:00 is waited for" > out/overhaul/c1/HOLD
until [ $n -ge 6 ]; do if [ -z "$(busy)" ]; then n=$((n+1)); else n=0; fi; [ "$(date +%H%M)" -ge 1800 ] && { rm -f out/overhaul/c1/HOLD; echo "NO WINDOW until 18:00"; exit 1; }; sleep 30; done
echo "the window begins $(date +%T)"; UNTIL=$(date -d '+42 minutes' +%H%M) bash out/overhaul/g1/cost.sh scenes > out/overhaul/g1/cost.log 2>&1; echo "ended $(date +%T)"; tail -5 out/overhaul/g1/cost.log
