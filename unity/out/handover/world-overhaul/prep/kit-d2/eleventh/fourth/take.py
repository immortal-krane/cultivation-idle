"""The fourth wave into another checkout's kit: a dry, smooth-edged floor in the Hermit's Empty Cave, and one lamp moved in each of two mines.

    python unity/out/handover/world-overhaul/prep/kit-d2/eleventh/fourth/take.py <the other checkout> [--write]

Without --write it only says what it would do. The models wait in main's art/blender/out/fourth-wave, which is not in git (this PC only).
Every row that is not named here stays as it is, and it stops if a colour lies elsewhere on that kit's sheet.
"""
import json
import os
import shutil
import sys

ROOT = os.path.abspath(__file__)
for _ in range(9):
    ROOT = os.path.dirname(ROOT)
FROM = os.path.join(ROOT, 'art', 'blender', 'out', 'fourth-wave')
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
rows, out = {}, {}
for v in load(os.path.join(FROM, 'rows', 'today.json'))[0]['variants']:  # today's own set has no file besides kit.json
    rows[v['name']] = v
for s in ('caves',):
    part, _ = load(os.path.join(FROM, 'rows', s + '.json'))
    path = os.path.join(INTO, 'sets', s + '.json')
    whole, text = load(path)
    moved = [m for m, at in part['materials'].items() if list(whole['materials'].get(m, ())) != list(at)]
    assert not moved, f'{s}: {len(moved)} colours lie elsewhere on that sheet, for example {moved[0]}'
    new = {v['name']: v for v in part['variants']}
    assert not set(new) - {v['name'] for v in whole['variants']}
    whole['variants'] = [new.get(v['name'], v) for v in whole['variants']]
    out[path] = dump(whole, text)
    rows.update({n: dict(v, sheet=part['sheet']) for n, v in new.items()})
assert not set(rows) - {v['name'] for v in kit['variants']}
changed = [v['name'] for v in kit['variants'] if rows.get(v['name'], v) != v]
kit['variants'] = [rows.get(v['name'], v) for v in kit['variants']]
out[os.path.join(INTO, 'kit.json')] = dump(kit, kit_text)
files = [n + '.glb' for n in sorted(rows)]  # no sheet changes
missing = [f for f in files if not os.path.exists(os.path.join(FROM, f))]
assert not missing, missing
print(f'{len(files)} models, rows of kit.json that change: {", ".join(changed) or "none"}; {len(kit["variants"]) - len(rows)} others stay')
if '--write' in sys.argv:
    for f in files:
        shutil.copyfile(os.path.join(FROM, f), os.path.join(INTO, f))
    for p, text in out.items():
        with open(p, 'w', newline='') as f:
            f.write(text)
    print('written')
else:
    print('nothing written: add --write')
