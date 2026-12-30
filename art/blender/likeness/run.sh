#!/bin/bash
# bash run.sh <script.py> [args...]   Blender in the background on the private profile
export BLENDER_USER_RESOURCES="C:/Users/keife/Project/art-tools/human-base/profile"
here="C:/Users/keife/Project/cultivation-idle/art/blender/likeness"
s="$1"; shift
export PYTHONPATH="$here"
bash "$here/room.sh" || exit 1
exec "/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-use-system-env --python-exit-code 3 --python "$( [[ "$s" == *:* ]] && echo "$s" || echo "$here/$s" )" -- "$@"
