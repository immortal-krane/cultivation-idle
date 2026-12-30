"""The fifth wave into another checkout's kit: the new set `quiet` (ten pieces) and the leviathan's ribs with cracks and stains higher up.

    python unity/out/handover/world-overhaul/prep/kit-d2/eleventh/fifth/take.py <the other checkout> [--write]

Without --write it only says what it would do. The models wait in main's art/blender/out/fifth-wave, which is not in git (this PC only).
The new rows go to the end of kit.json; every row that is not named here stays as it is, and it stops if a colour lies elsewhere on that kit's sheet.
"""
import json
import os
import shutil
import sys

ROOT = os.path.abspath(__file__)
for _ in range(9):
    ROOT = os.path.dirname(ROOT)
FROM = os.path.join(ROOT, 'art', 'blender', 'out', 'fifth-wave')
INTO = os.path.join(sys.argv[1], 'art', 'models', 'steam', 'kit')


def load(path):
    with open(path, newline='') as f:
        text = f.read()
    return json.loads(text), text


def dump(data, like):
    text = json.dumps(data, indent=1)
    return text.replace('\n', '\r\n') if '\r\n' in like else text


kit, kit_text = load(os.path.join(INTO, 'kit.json'))
assert dump(kit, kit_text).strip() == kit_text.strip(), 'kit.json is not written as build.py writes it: every row would change'
out, rows = {}, {}
part, _ = load(os.path.join(FROM, 'rows', 'steeps.json'))
path = os.path.join(INTO, 'sets', 'steeps.json')
whole, text = load(path)
moved = [m for m, at in part['materials'].items() if list(whole['materials'].get(m, ())) != list(at)]
assert not moved, f'steeps: {len(moved)} colours lie elsewhere on that sheet, for example {moved[0]}'
new = {v['name']: v for v in part['variants']}
whole['variants'] = [new.get(v['name'], v) for v in whole['variants']]
out[path] = dump(whole, text)
rows.update({n: dict(v, sheet=part['sheet']) for n, v in new.items()})
fresh, fresh_text = load(os.path.join(FROM, 'rows', 'quiet.json'))
out[os.path.join(INTO, 'sets', 'quiet.json')] = dump(fresh, kit_text)
rows.update({v['name']: dict(v, sheet=fresh['sheet']) for v in fresh['variants']})
have = {v['name'] for v in kit['variants']}
assert 'ribSands' in have
others = len([n for n in have if n not in rows])
changed = [v['name'] for v in kit['variants'] if rows.get(v['name'], v) != v]
added = [n for n in rows if n not in have]
kit['variants'] = [rows.get(v['name'], v) for v in kit['variants']] + [rows[n] for n in added]
out[os.path.join(INTO, 'kit.json')] = dump(kit, kit_text)
files = [n + '.glb' for n in sorted(rows)] + ['steamKit_quiet.png']
missing = [f for f in files if not os.path.exists(os.path.join(FROM, f))]
assert not missing, missing
print(f'{len(files)} files; rows that change: {", ".join(changed) or "none"}; new rows: {", ".join(added) or "none"}; {others} others stay')
if '--write' in sys.argv:
    for f in files:
        shutil.copyfile(os.path.join(FROM, f), os.path.join(INTO, f))
    for p, text in out.items():
        with open(p, 'w', newline='') as f:
            f.write(text)
    print('written')
else:
    print('nothing written: add --write')
