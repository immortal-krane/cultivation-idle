"""Takes the open granary and the restaurant with their rooms, and nothing else, from a kit built in a private copy into the real kit (insides.md, step 3).

python unity/out/handover/world-overhaul/prep/insides-take.py <the copy's out folder> [--do]

Stops, and changes nothing, where the copy's colour sheet lies differently from the real one. Without --do it only says what it would do.
"""
import json
import os
import shutil
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), *['..'] * 5))
KIT = os.environ.get('KIT') or os.path.join(ROOT, 'art', 'models', 'steam', 'kit')
PAIRS = (('countryStoreOpen', 'countryStoreRoom0'), ('restaurantOpen', 'restaurantRoom0'))  # the restaurant only where restaurant-kit.patch was in the copy
src = sys.argv[1]


def read(folder):
    with open(os.path.join(folder, 'kit.json'), encoding='utf-8') as f:
        return json.load(f)


ours, theirs = read(KIT), read(src)
moved = [n for n, at in theirs['materials'].items() if ours['materials'].get(n) != at]
if moved:
    sys.exit(f'STOP: {len(moved)} colours lie elsewhere on the copy\'s sheet: {moved[:5]}')
rows = {v['name']: v for v in theirs['variants']}
old = {v['name']: v for v in ours['variants']}
NEW = [n for pair in PAIRS if pair[0].startswith('country') or set(pair) & set(rows) for n in pair]
if set(NEW) - set(rows):
    sys.exit(f'STOP: not in the copy: {sorted(set(NEW) - set(rows))}')
for field in ('w', 'd', 'triangles', 'sockets'):  # the closed one must have come out as it was
    if rows['countryStore'][field] != old['countryStore'][field]:
        sys.exit(f'STOP: the closed granary changed: {field}')
wears = {t for n in NEW for t in rows[n]['materials']}
if wears - set(ours['mmMaterials']):
    sys.exit(f'STOP: a texture the real kit does not use: {sorted(wears - set(ours["mmMaterials"]))}')
print('the sheet lies as it did;', {n: rows[n]['triangles'] for n in NEW})
if '--do' not in sys.argv:
    sys.exit('nothing written: add --do')
for n in NEW:
    shutil.copyfile(os.path.join(src, n + '.glb'), os.path.join(KIT, n + '.glb'))
ours['variants'] = [v for v in ours['variants'] if v['name'] not in NEW]
last = max(i for i, v in enumerate(ours['variants']) if 'sheet' not in v) + 1  # after the shared kit's own, before the lands' sets
ours['variants'][last:last] = [rows[n] for n in NEW]
with open(os.path.join(KIT, 'kit.json'), 'w', encoding='utf-8') as f:
    json.dump(ours, f, indent=1)
print('taken:', ', '.join(NEW))
