"""Pictures of models that are already built, to look them over. Reads the .glb files; changes none of them.

    blender --background --factory-startup --python art/blender/steamkit/look.py -- --kit <folder with kit.json or a set's .json> --to <folder>
        [--sheet steamKit_dunes] [--names a,b,c] [--res 300] [--back] [--lods] [--az -35] [--el 14]

One picture a model, <name>.png: its near model from the front corner, as a person comes to it (rooms: from above, cut open).
The near materials (mm_...) are drawn in their plain colour here; in Unity they wear the Material Maker textures.
The contact sheets are laid out by look.mjs beside this file."""
import glob
import json
import math
import os
import sys

import bpy
import bmesh

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HERE), HERE]
import kit  # noqa: E402

A = sys.argv[sys.argv.index('--') + 1:]


def arg(name, other=None):
    return A[A.index(name) + 1] if name in A else other


KIT, TO, RES = os.path.abspath(arg('--kit')), os.path.abspath(arg('--to')), int(arg('--res', 300))
os.makedirs(TO, exist_ok=True)
books = [os.path.join(KIT, 'kit.json')]
if not os.path.exists(books[0]):  # a set or a land's houses built in a folder of their own
    books = glob.glob(os.path.join(KIT, '*.json')) + glob.glob(os.path.join(KIT, 'sets', '*.json'))
rows = []
for book in books:
    with open(book) as f:
        whole = json.load(f)
    rows += [dict(v, sheet=v.get('sheet') or whole.get('sheet') or 'today') for v in whole.get('variants', [])]
if arg('--sheet'):
    rows = [v for v in rows if v['sheet'] == arg('--sheet')]
if arg('--names'):
    rows = [v for v in rows if any(v['name'] == n or n.endswith('*') and v['name'].startswith(n[:-1]) for n in arg('--names').split(','))]
PLAIN = {'mm_plaster': 'e6dfcd', 'mm_darkTimber': '6f4827', 'mm_redLacquer': '9c3027', 'mm_roofTiles': '48525e', 'mm_stoneFoundation': '8d8a80', 'mm_doorsShutters': '6b4f38',
         'mm_avenuePaving': '8f8b82', 'own_pondWater': '3f5a5c', 'own_grassBlade': '6f8f45', 'own_caveSky': 'cfd8dc'}
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def dress(m):
    name = m.name.split('.')[0]
    if name.startswith('steamKit'):
        path = os.path.join(KIT, 'steamKitAtlas.png' if name == 'steamKit' else name + '.png')
        _, nt, bsdf = kit._tree(m.name, '#888888')
        tex = kit._node(nt, 'ShaderNodeTexImage', image=bpy.data.images.load(path, check_existing=True))
        nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
        return
    tail = name.rsplit('_', 1)[-1]
    hexcol = PLAIN.get(name) or (tail if len(tail) == 6 and all(c in '0123456789abcdef' for c in tail) else '888888')
    kit.material(m.name, '#' + hexcol)


done = set()
for v in rows:
    path = os.path.join(KIT, v['name'] + '.glb')
    if not os.path.exists(path):
        print('LOOK missing', v['name'])
        continue
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    lods = {o.name.split('.')[0][-1]: o for o in new if o.type == 'MESH' and '_LOD' in o.name}
    for m in bpy.data.materials:
        if m.name not in done:
            dress(m)
            done.add(m.name)
    for o in lods.values():
        o.hide_viewport = False
    near = lods['0']
    bpy.context.view_layer.update()
    if v['kit'] == 'room':
        bm = bmesh.new()
        bm.from_mesh(near.data)
        low = min(x.co.z for x in bm.verts)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if max(x.co.z for x in f.verts) > low + 3.4 or f.calc_center_median().z > low + 2.7], context='FACES')
        bm.to_mesh(near.data)
        kit.preview(os.path.join(TO, v['name'] + '.png'), near, az=-20, el=58, res=RES)
    else:
        kit.preview(os.path.join(TO, v['name'] + '.png'), near, az=float(arg('--az', -35)), el=float(arg('--el', 14)), res=RES)
        if '--back' in A:
            kit.preview(os.path.join(TO, v['name'] + '~back.png'), near, az=145, el=14, res=RES)
        if '--lods' in A:
            for k in ('1', '2'):
                if k in lods:
                    kit.preview(os.path.join(TO, f"{v['name']}~lod{k}.png"), lods[k], az=-35, el=14, res=RES)
    for o in new:
        bpy.data.objects.remove(o, do_unlink=True)
    for me in [x for x in bpy.data.meshes if x.users == 0]:
        bpy.data.meshes.remove(me)
print('LOOK', len(rows), 'models from', book)
