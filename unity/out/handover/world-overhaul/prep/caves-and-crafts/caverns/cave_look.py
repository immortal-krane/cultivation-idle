"""Pictures of a built cavern, from its .glb file; made from insides/inside_look.py. Changes nothing.

blender --background --factory-startup --threads 4 --python cave_look.py -- <the copy's out folder> <set>/<cavern> <views.json, by land: see [[eye, to]...]> <folder for the pictures>

views.json: {"out": [{"eye": [x, y, z], "to": [x, y, z], "lens": 35}], "in": [...]}, in the building's own metres, front to -y.
Lit by the room's own lamps, as the game lights it."""
import json
import os
import sys

import bpy
from mathutils import Vector

KIT, NAME, VIEWS, TO = sys.argv[sys.argv.index('--') + 1:]
KIT, TO = os.path.abspath(KIT), os.path.abspath(TO)
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(KIT)), 'steamkit'), os.path.abspath('art/blender')]
import kit  # noqa: E402

PLAIN = {'mm_plaster': 'e6dfcd', 'mm_darkTimber': '6f4827', 'mm_redLacquer': '9c3027', 'mm_roofTiles': '48525e', 'mm_stoneFoundation': '8d8a80', 'mm_doorsShutters': '6b4f38', 'mm_avenuePaving': '8f8b82'}
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
with open(os.path.join(KIT, 'sets', NAME.split('/')[0] + '.json')) as f:
    NAME = NAME.split('/')[1]
    rows = {v['name']: v for v in json.load(f)['variants']}
ROOMS = [NAME]
near, seen = [], set()
for part in ROOMS:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(KIT, part + '.glb'))
    for o in set(bpy.data.objects) - before:
        if o.type == 'MESH':
            o.hide_render = '_LOD0' not in o.name
            o.hide_viewport = o.hide_render
            near += [] if o.hide_render else [o]
    for m in list(bpy.data.materials):  # each file's own sheet, before the next one brings a material of the same name
        name = m.name.split('.')[0]
        if m in seen:
            continue
        seen.add(m)
        if name.startswith('steamKit'):
            _, nt, bsdf = kit._tree(m.name, '#888888')
            tex = kit._node(nt, 'ShaderNodeTexImage', image=bpy.data.images.load(os.path.join(KIT, 'steamKitAtlas.png' if name == 'steamKit' else name + '.png'), check_existing=True))
            nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
        elif not name.startswith('lanternPaper'):
            tail = name.rsplit('_', 1)[-1]
            kit.material(m.name, '#' + (PLAIN.get(name) or (tail if len(tail) == 6 and all(c in '0123456789abcdef' for c in tail) else '888888')))
scn = bpy.context.scene
scn.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in {i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items} else 'BLENDER_EEVEE_NEXT'
scn.eevee.taa_render_samples = 24
scn.view_settings.view_transform = 'AgX'
world = scn.world or bpy.data.worlds.new('w')
scn.world = world
world.use_nodes = True
back = world.node_tree.nodes['Background']
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.rotation_euler = (0.75, 0.1, -0.5)
scn.collection.objects.link(sun)
lamps = []
for q in [q for n in ROOMS for q in rows[n]['sockets']['lights']]:
    d = bpy.data.lights.new('lamp', 'POINT')
    d.energy, d.color, d.shadow_soft_size = 14 * q['reach'], (1, 0.78, 0.52), 0.25
    d.use_shadow = False  # it hangs inside its own paper
    o = bpy.data.objects.new('lamp', d)
    o.location = (q['x'], q['y'], q['z'])
    scn.collection.objects.link(o)
    lamps.append(o)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.clip_start = 0.05
scn.collection.objects.link(cam)
scn.camera = cam
scn.render.resolution_x, scn.render.resolution_y = 960, 640
os.makedirs(TO, exist_ok=True)
with open(VIEWS) as f:
    views = {'in': [{'eye': a, 'to': b} for a, b in json.load(f)[NAME.replace('cavern_', '')]['see']]}
for kind in ('out', 'in'):
    sun.data.energy = 3.5 if kind == 'out' else 0.0
    back.inputs['Color'].default_value, back.inputs['Strength'].default_value = (0.55, 0.62, 0.7, 1), 0.9 if kind == 'out' else 0.35
    for k, v in enumerate(views.get(kind, [])):
        eye = Vector(v['eye'])
        for o in lamps:
            o.hide_render = kind == 'out' or (o.location - eye).length > 22
        cam.location = eye
        cam.rotation_euler = (Vector(v['to']) - eye).to_track_quat('-Z', 'Y').to_euler()
        cam.data.lens = v.get('lens', 35 if kind == 'out' else 18)
        scn.render.filepath = os.path.join(TO, f'{NAME}_{kind}{k}.png')
        bpy.ops.render.render(write_still=True)
        print('SEEN', scn.render.filepath)
