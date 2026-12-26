#!/usr/bin/env bash
# the 21 patches of F-ORDER.md, in order; stops at the first that does not go on
cd /c/Users/keife/Project/cultivation-idle; F=unity/out/handover/world-overhaul/prep/faults
tasklist | grep -qi "^Unity.exe" && { echo "Unity is open: nothing put on"; exit 1; }
for p in checks-f heels-quiet wet-coat rain-thin map-edge one-red blow-ink mount-keeps-out few-motes smoke-own bark-whole cushion-wait camera-high thunder water-answers air-bits lair-after map-wash soul-scraps low-mist reef-fish; do
  git apply --check --ignore-whitespace $F/$p.patch || { echo "STOP at $p, nothing of it put on"; exit 1; }
  git apply --ignore-whitespace $F/$p.patch && echo "on: $p"; done
