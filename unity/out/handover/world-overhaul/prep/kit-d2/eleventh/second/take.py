"""The second wave into another checkout's kit: the caverns of set `undergrounds` (the tomb with its riddle), the tall shops' rooms, the three dugouts,
and four caves with their dark spots lit.

    python unity/out/handover/world-overhaul/prep/kit-d2/eleventh/second/take.py <the other checkout> [--shops] [--write]

Without --write it only says what it would do. --shops: only the shops' rooms (a kit without the undergrounds, as main's).
The models wait in main's art/blender/out/second-wave, which is not in git (76 MB, this PC only). Every row that is not named here stays as it is,
and it stops if a colour that a shop's room wears lies elsewhere on that kit's sheet.
"""
import glob
import json
import os
import shutil
import sys

ROOT = os.path.abspath(__file__)
for _ in range(9):
    ROOT = os.path.dirname(ROOT)
FROM = os.path.join(ROOT, 'art', 'blender', 'out', 'second-wave')
INTO = os.path.join(sys.argv[1], 'art', 'models', 'steam', 'kit')
WRITE, SHOPS = '--write' in sys.argv, '--shops' in sys.argv


def load(path):
    with open(path, newline='') as f:
        text = f.read()
    return json.loads(text), text


def dump(data, like):
    text = json.dumps(data, indent=1)
    return text.replace('\n', '\r\n') if '\r\n' in like else text


def place(part, whole, name):
    mine, theirs = part['materials'], whole['materials']
    moved = [m for m in mine if m not in theirs or list(theirs[m]) != list(mine[m])]
    assert not moved, f'{name}: {len(moved)} colours lie elsewhere on that sheet, for example {moved[0]}'


kit, kit_text = load(os.path.join(INTO, 'kit.json'))
assert dump(kit, kit_text).strip() == kit_text.strip(), 'kit.json is not written as build.py writes it: every row would change'
rows, out = {}, {}
today, _ = load(os.path.join(FROM, 'rows', 'today.json'))
place(today, kit, 'today')
glbs = {os.path.basename(p)[:-4] for p in glob.glob(os.path.join(FROM, '*.glb'))}
rows.update({v['name']: v for v in today['variants'] if v['name'] in glbs and not v['name'].startswith(('cavern', 'hm', 'coolWall', 'dugout'))})
if not SHOPS:
    dens, _ = load(os.path.join(FROM, 'rows', 'caves-today.json'))
    place(dens, kit, 'caves-today')
    rows.update({v['name']: v for v in dens['variants']})
for p in sorted(glob.glob(os.path.join(FROM, 'rows', 'homes*.json'))) + ([] if SHOPS else [os.path.join(FROM, 'rows', s + '.json') for s in ('wildsouth', 'caves')]):
    part, _ = load(p)
    path = os.path.join(INTO, 'sets', os.path.basename(p))
    whole, text = load(path)
    place(part, whole, os.path.basename(p))
    new = {v['name']: v for v in part['variants']}
    assert not set(new) - {v['name'] for v in whole['variants']}
    whole['variants'] = [new.get(v['name'], v) for v in whole['variants']]
    out[path] = dump(whole, text)
    rows.update({n: dict(v, sheet=part['sheet']) for n, v in new.items()})
if not SHOPS:
    part, text = load(os.path.join(FROM, 'rows', 'undergrounds.json'))
    old = {v['name']: v for v in kit['variants']}
    rows.update({v['name']: dict(v, sheet=old[v['name']]['sheet']) if 'sheet' in old[v['name']] else v for v in part['variants']})
    out[os.path.join(INTO, 'sets', 'undergrounds.json')] = text
was = {v['name'] for v in kit['variants']}
assert not set(rows) - was, sorted(set(rows) - was)
changed = [v['name'] for v in kit['variants'] if v['name'] in rows and rows[v['name']] != v]
kit['variants'] = [rows.get(v['name'], v) for v in kit['variants']]
out[os.path.join(INTO, 'kit.json')] = dump(kit, kit_text)
files = [n + '.glb' for n in sorted(rows)] + ([] if SHOPS else ['steamKit_undergrounds.png', 'steamKit_wildsouth.png'])
missing = [f for f in files if not os.path.exists(os.path.join(FROM, f))]
assert not missing, missing
print(f'{len(files)} models and sheets, {len(changed)} rows of kit.json change, {len(kit["variants"]) - len(rows)} others stay')
if WRITE:
    for f in files:
        shutil.copyfile(os.path.join(FROM, f), os.path.join(INTO, f))
    for p, text in out.items():
        with open(p, 'w', newline='') as f:
            f.write(text)
    print('written')
else:
    print('nothing written: add --write')
