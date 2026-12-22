"""Hand one land's set to the kit, for the land's own session to run (the session that made the sets never ran this):

    python art/blender/landhomes/install.py frostpeak

Copies art/blender/out/homes-<land>/*.glb and its sheet into art/models/steam/kit, its <set>.json into .../kit/sets, and joins
the set into kit.json the way steamkit/build.py joins a region's set. Later kit builds keep it: SETS there lists every house set.
A set that is not whole (a quick build has no rooms and no open houses) is refused, and nothing is copied.
Unity copies the kit in when the land is rebuilt (KitStreet.CopyKit)."""
import glob
import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
if len(sys.argv) != 2:
    sys.exit('which land? for example: python art/blender/landhomes/install.py frostpeak')
src = os.path.join(ROOT, 'art', 'blender', 'out', 'homes-' + sys.argv[1])
kit = os.path.join(ROOT, 'art', 'models', 'steam', 'kit')
part_file = next(iter(glob.glob(os.path.join(src, 'homes*.json'))), None)
if part_file is None:
    sys.exit('nothing built in ' + src + ': see art/blender/landhomes/build_land.py')
with open(part_file) as f:
    part = json.load(f)
prefix = 'hm' + os.path.splitext(os.path.basename(part_file))[0][len('homes'):]
HOUSES = ['HouseA', 'HouseB', 'HouseD', 'HouseF', 'Cottage', 'LongHouse', 'DeepHouse', 'TallHouse', 'Hall', 'ShopLow', 'ShopTall']
want = [prefix + h + end for h in HOUSES for end in ('', 'Open')] + [prefix + 'Barn', prefix + 'Shed']
names = {v['name'] for v in part['variants']}
gone = [n for n in want if n not in names] + [n for n in sorted(names | set(want)) if not os.path.exists(os.path.join(src, n + '.glb'))]
gone += [prefix + h + ' (its rooms)' for h in HOUSES if not any(n.startswith(prefix + h) and 'Room' in n for n in names)]
if not os.path.exists(os.path.join(src, part['atlas'])):
    gone.append(part['atlas'])
if gone:
    sys.exit('not a whole set, so nothing was copied. Missing: ' + ', '.join(sorted(set(gone))))
for f in [os.path.join(src, n + '.glb') for n in sorted(names)] + [os.path.join(src, part['atlas'])]:
    shutil.copy2(f, kit)
os.makedirs(os.path.join(kit, 'sets'), exist_ok=True)
shutil.copy2(part_file, os.path.join(kit, 'sets'))
with open(os.path.join(kit, 'kit.json')) as f:
    whole = json.load(f)
whole['variants'] = [v for v in whole['variants'] if v.get('sheet') != part['sheet']] + [dict(v, sheet=part['sheet']) for v in part['variants']]
whole['sheets'] = [s for s in whole.get('sheets', []) if s['name'] != part['sheet']] + [{'name': part['sheet'], 'file': part['atlas'], 'size': part['size']}]
whole['mmMaterials'] = sorted(set(whole['mmMaterials']) | set(part['mmMaterials']))
with open(os.path.join(kit, 'kit.json'), 'w', newline='\n') as f:
    json.dump(whole, f, indent=1)
print('joined', part['sheet'], len(part['variants']), 'models')
