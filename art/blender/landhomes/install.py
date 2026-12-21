"""Hand one land's set to the kit, for the land's own session to run (the session that made the sets never ran this):

    python art/blender/landhomes/install.py frostpeak

Copies art/blender/out/homes-<land>/*.glb and its sheet into art/models/steam/kit, its <set>.json into .../kit/sets, and joins
the set into kit.json the way steamkit/build.py joins a region's set. To keep it there through later kit builds, add the
set's name to SETS in steamkit/build.py with no regions, for example  'homesFrost': (),  (build.py joins only the sets it lists).
Unity copies the kit in when the land is rebuilt (KitStreet.CopyKit)."""
import glob
import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
src = os.path.join(ROOT, 'art', 'blender', 'out', 'homes-' + sys.argv[1])
kit = os.path.join(ROOT, 'art', 'models', 'steam', 'kit')
part_file = [f for f in glob.glob(os.path.join(src, '*.json'))][0]
with open(part_file) as f:
    part = json.load(f)
for f in glob.glob(os.path.join(src, '*.glb')) + [os.path.join(src, part['atlas'])]:
    shutil.copy2(f, kit)
shutil.copy2(part_file, os.path.join(kit, 'sets'))
with open(os.path.join(kit, 'kit.json')) as f:
    whole = json.load(f)
whole['variants'] = [v for v in whole['variants'] if v.get('sheet') != part['sheet']] + [dict(v, sheet=part['sheet']) for v in part['variants']]
whole['sheets'] = [s for s in whole.get('sheets', []) if s['name'] != part['sheet']] + [{'name': part['sheet'], 'file': part['atlas'], 'size': part['size']}]
whole['mmMaterials'] = sorted(set(whole['mmMaterials']) | set(part['mmMaterials']))
with open(os.path.join(kit, 'kit.json'), 'w') as f:
    json.dump(whole, f, indent=1)
print('joined', part['sheet'], len(part['variants']), 'models')
