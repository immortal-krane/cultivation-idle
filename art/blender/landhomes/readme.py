"""Write a land's README from what was built:  python art/blender/landhomes/readme.py frostpeak "Frostpeak Range" 6"""
import ast
import glob
import json
import os
import sys

land, title, number = sys.argv[1:4]
BL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(BL, 'out', 'homes-' + land)
with open(glob.glob(os.path.join(out, '*.json'))[0]) as f:
    part = json.load(f)
with open(os.path.join(BL, 'homes-' + land, 'land.py')) as f:
    look = ast.get_docstring(ast.parse(f.read()))
SET = part['sheet'][len('steamKit_'):]
names = {v['name'] for v in part['variants']}
PLOT = {'HouseA': 'farmHouseA, cabinA, minerA', 'HouseB': 'farmHouseB, cabinC, minerC', 'HouseD': 'farmHouseD, cabinB, minerB', 'HouseF': 'farmHouseD, cabinB, minerB',
        'Cottage': 'farmHouseE', 'LongHouse': 'resCommonC, wtDustLongHouse', 'DeepHouse': 'resCommonF, wtDustDeepHouse', 'TallHouse': 'wtLoftHouse, wtDustTallHouse',
        'Hall': 'resRichC, wtDustHall', 'ShopLow': 'shopCommonA, wtDustShopLow', 'ShopTall': 'shopCommonB, wtDustShopTall', 'Barn': 'countryBarn', 'Shed': 'countryShed'}
rows = []
for v in part['variants']:
    if v['kit'] == 'room' or v['name'].endswith('Open'):
        continue
    suffix = next(s for s in sorted(PLOT, key=len, reverse=True) if v['name'].endswith(s))
    door = v['sockets']['doors']
    rooms = sum(1 for n in names if n.startswith(v['name'] + 'Room'))
    way = ('front (-Y), ' + ('middle' if abs(door[0]['x']) < 0.05 else f"{abs(door[0]['x']):.2f} m to the {'right' if door[0]['x'] > 0 else 'left'}") if door else 'open front (-Y)')
    if v['kit'] == 'shop':
        way = 'open front (-Y), way in ' + ('right' if door[0]['x'] > 0 else 'left') + ' of the counter'
    t = v['triangles']
    rows.append(f"| `{v['name']}` | {v['kit']} | {v['w']} x {v['d']} | {v['storeys']} | {way} | {PLOT[suffix]} | {t['LOD0']} / {t['LOD1']} / {t['LOD2']} | {v['bytes'] // 1024} | {'Open + ' + str(rooms) + (' room' if rooms == 1 else ' rooms') if rooms else 'scenery'} |")
total = sum(v['bytes'] for v in part['variants'])
text = f"""# Land {number}: {title} (`{land}`) - its own houses, shops, barn and shed

{look}

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-{land}/land.py`. Exports: `art/blender/out/homes-{land}/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `{SET}` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py {land}` copies the models and their sheet `steamKit_{SET}.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "{SET}"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `{part['sheet']}` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
{chr(10).join(rows)}

{len(part['variants'])} files, {total / 1e6:.1f} MB, sheet {part['size']} px. Near materials asked of Unity by name: {', '.join('`' + m + '`' for m in part['mmMaterials'])}
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land {land}` (about a minute), then
`sh art/blender/landhomes/sheets.sh {land}`.
"""
with open(os.path.join(BL, 'homes-' + land, 'README.md'), 'w', newline='\n') as f:
    f.write(text)
print('README', land, len(rows), 'models')
