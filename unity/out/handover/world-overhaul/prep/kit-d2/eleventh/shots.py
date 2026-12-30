"""The new pieces as they were built: each dress on its own house, each cavern by its lamps.
  blender --background --factory-startup --python shots.py -- <the kit's folder> <where to> <name,name,...>"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

KIT, TO, NAMES = sys.argv[sys.argv.index('--') + 1:][:3]
os.makedirs(TO, exist_ok=True)
ROWS = {v['name']: v for v in json.load(open(os.path.join(KIT, 'kit.json')))['variants']}
VIEWS = [((-10.6, 31.8, -0.5), (-8.2, 38.0, -1.9)), ((8.2, 34.0, -0.4), (9.0, 39.0, -1.6)), ((5.5, 40.6, -0.8), (0, 42.6, -2.0))]  # the Battlefield's tunnels
MOTHER = [((0, 1.4, 1.9), (0.5, 7, 0.4)), ((-0.4, 12.4, -0.1), (0.3, 19, -0.3)), ((-3.6, 15.6, 0.2), (1.8, 20, -1.6))]
S = bpy.context.scene
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    try:
        S.render.engine = e
        break
    except TypeError:
        pass
S.render.resolution_x, S.render.resolution_y = 640, 450
S.view_settings.view_transform = 'Standard'
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
world = bpy.data.worlds.new('sky')
S.world = world
world.use_nodes = True
SKY = world.node_tree.nodes['Background'].inputs
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy, sun.data.angle = 3.0, 0.02
sun.rotation_euler = (math.radians(48), 0, math.radians(-32))
S.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
S.camera = cam
S.collection.objects.link(cam)
bpy.ops.mesh.primitive_plane_add(size=300)
ground = bpy.context.object
gm = bpy.data.materials.new('ground')
gm.use_nodes = True
gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.3, 0.26, 0.2, 1)
ground.data.materials.append(gm)
SHEETS = {}
REF = {'plaster': 'e6dfcd', 'darkTimber': '6f4827', 'redLacquer': '9c3027', 'roofTiles': '48525e'}  # build.py


def sheet(name):
    if name not in SHEETS:
        m = SHEETS[name] = bpy.data.materials.new('own ' + name)
        m.use_nodes = True
        nt = m.node_tree
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(os.path.join(KIT, name + '.png'))
        nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
        nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
    return SHEETS[name]


def shade(m):
    """Unity's own textures are not here: each wears its plain shade, as its name says it."""
    hexes = [w for w in m.name.split('.')[0].split('_') if len(w) == 6 and set(w) <= set('0123456789abcdef')]
    h = hexes[-1] if hexes else next((v for k, v in REF.items() if k in m.name), '8a8378')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)] + [1]
    b['Roughness'].default_value = 1


def bring(name):
    was = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(KIT, name + '.glb'))
    got = []
    for o in set(bpy.data.objects) - was:
        if o.type != 'MESH' or any(q in o.name for q in ('LOD1', 'LOD2', 'COL_')):
            o.hide_render = True
            continue
        got.append(o)
        for i, q in enumerate(o.data.materials):
            if q and q.name.startswith('steamKit'):
                o.data.materials[i] = sheet(ROWS[name].get('sheet') or 'steamKitAtlas')
            elif q:
                shade(q)
    return got


def shot(file, eye, to, lens):
    cam.location, cam.data.lens = eye, lens
    cam.rotation_euler = (Vector(to) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
    S.render.filepath = os.path.join(TO, file + '.png')
    bpy.ops.render.render(write_still=True)


for name in NAMES.split(','):
    have = set(bpy.data.objects)
    under = name.startswith('cavern')
    ground.hide_render = sun.hide_render = under
    SKY[0].default_value, SKY[1].default_value = ((0.3, 0.3, 0.32, 1), 0.35) if under else ((0.62, 0.72, 0.82, 1), 0.75)
    base = next((name[len(p):] for p in ('worn', 'dry', 'crest', 'cloth') if name.startswith(p)), '')
    base = 'LastWordStone' if name == 'lastWordCuts' else base
    if base:
        bring(base[0].lower() + base[1:])
    got = bring(name)
    if under:
        for p in ROWS[name]['sockets'].get('lights', []):
            q = (p['x'], p['y'], p['z'])
            lamp = bpy.data.objects.new('lamp', bpy.data.lights.new('lamp', 'POINT'))
            lamp.data.energy, lamp.data.color, lamp.data.shadow_soft_size = 90, (1, 0.72, 0.42), 0.1
            lamp.location = q
            S.collection.objects.link(lamp)
        for i, (eye, to) in enumerate(MOTHER if name == 'cavernMother' else VIEWS):
            shot(f'{name}-{i}', eye, to, 22)
    else:
        P = [o.matrix_world @ Vector(c) for o in set(bpy.data.objects) - have if o.type == 'MESH' and not o.hide_render for c in o.bound_box]
        lo, hi = (Vector([f(p[k] for p in P) for k in range(3)]) for f in (min, max))
        mid, r = (lo + hi) / 2, (hi - lo).length / 2
        for i, (az, up) in enumerate(((-35, 0.42), (145, 0.3))):  # the front stands to -y
            a = math.radians(az)
            shot(f'{name}-{i}', mid + Vector((math.sin(a), -math.cos(a), up)) * r * 2.3, mid, 38)
    for o in set(bpy.data.objects) - have:
        bpy.data.objects.remove(o, do_unlink=True)
