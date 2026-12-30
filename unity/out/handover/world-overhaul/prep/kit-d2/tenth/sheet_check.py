"""Which colours a set wears now, against the sheet it has on disk (art/models/steam/kit/sets/<set>.json): the same ones, and it may be built with --keep-sheet."""
import json
import os

from d_kit import V, build

have = set(json.load(open(os.path.join(os.path.dirname(os.environ['KIT']), 'sets', os.environ['SET_'] + '.json'), encoding='utf8'))['materials'])
now = set()
for v in V:
    for lod in range(3):
        now |= {m.name for m in getattr(build(v, lod)[0], 'mats', [])}
print(os.environ['SET_'], len(V), 'models', len(now), 'colours; new:', sorted(now - have), ' gone:', sorted(have - now)[:12], len(have - now))
