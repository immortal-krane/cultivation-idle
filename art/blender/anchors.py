"""Prints every recipe's ANCHORS as one line of JSON, without building anything.

    blender -b --python art/blender/anchors.py

scripts/building-anchors.mjs runs this and writes src/world3d/buildingAnchors.json. A recipe owns
its anchors: where its door, the foot of its steps, its sign, its keeper and its prompt are, in its
own metres (x across, y back, z up).
"""
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

out = {}
for f in sorted(os.listdir(HERE)):
    if not f.endswith('.py') or f in ('anchors.py', 'kit.py', 'parts.py', 'studio.py'):
        continue
    with open(os.path.join(HERE, f), encoding='utf-8') as fh:
        if '\nANCHORS = ' not in fh.read():
            continue
    mod = importlib.import_module(f[:-3])
    out[f[:-3]] = {k: [round(c, 4) for c in v] for k, v in mod.ANCHORS.items()}
print('ANCHORS_JSON ' + json.dumps(out, sort_keys=True))
