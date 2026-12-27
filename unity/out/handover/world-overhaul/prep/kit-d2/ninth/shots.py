"""The giant trees before and after, from 5 m and from 40 m, at a player's eye.
  blender --background --factory-startup --python shots.py -- <folder of the old .glb and sheets> <folder of the new> <where to>"""
import math
import os
import sys

import bpy
from mathutils import Vector

OLD, NEW, TO = sys.argv[sys.argv.index('--') + 1:][:3]
os.makedirs(TO, exist_ok=True)
# name, near: eye and what it looks at, far: the same (5 m from the bark, 40 m from it)
SHOTS = {'hollowTree': (((-6.5, -17.2, 1.8), (-7.0, -8.0, 3.2)), ((-13, -50, 1.8), (0, 0, 12))), 'eldestStump': (((-15.0, -19.0, 1.8), (-8, -9, 2.4)), ((-18, -50, 1.8), (0, 0, 5))),
         'watchersTree': (((-6.6, -6.6, 1.8), (0, 0, 3.4)), ((-14, -40, 1.8), (0, 0, 10))), 'elderOfTrees': (((-26, -13.5, 1.8), (-14, 0, 5)), ((-20, -48, 1.8), (0, 0, 17))), 'motherTree': (((-6.5, -11, 1.8), (0, 0, 4)), ((-14, -44, 1.8), (0, 0, 12)))}
S = bpy.context.scene
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    try:
        S.render.engine = e
        break
    except TypeError:
        pass
S.render.resolution_x, S.render.resolution_y = 960, 600
S.view_settings.view_transform = 'Standard'
S.render.use_freestyle = True  # the game draws an ink line round things: this stands in for it
S.render.line_thickness = 1.3
lines = bpy.context.view_layer.freestyle_settings.linesets
line = lines[0] if len(lines) else lines.new('ink')
for k in ('crease', 'border', 'silhouette', 'contour'):
    setattr(line, 'select_' + k, False)
line.select_external_contour = True  # Ink.shader draws no line inside a trunk from afar: only a jump of a fifth of the distance
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
world = bpy.data.worlds.new('sky')
S.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.72, 0.82, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.75
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy, sun.data.angle = 3.0, 0.02
sun.rotation_euler = (math.radians(48), 0, math.radians(-32))
S.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.lens, S.camera = 26, cam
S.collection.objects.link(cam)
bpy.ops.mesh.primitive_plane_add(size=400)
ground = bpy.context.object
gm = bpy.data.materials.new('ground')
gm.use_nodes = True
gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.13, 0.2, 0.06, 1)
ground.data.materials.append(gm)


def dress(folder, sheet):
    m = bpy.data.materials.new('sheet')
    m.use_nodes = True
    nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(os.path.join(folder, sheet))
    nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
    return m


for tag, folder in (('before', OLD), ('after', NEW)):
    own = dress(folder, 'steamKit_wildwood.png')
    crown = dress(folder, 'steamKit_crests.png') if tag == 'before' else own
    for name, views in SHOTS.items():
        have = set(bpy.data.objects)
        for part, mat in ((name, own), ('hollowTreeCrown', crown)) if name == 'hollowTree' else ((name, own),):
            was = set(bpy.data.objects)
            bpy.ops.import_scene.gltf(filepath=os.path.join(folder, part + '.glb'))
            for o in set(bpy.data.objects) - was:
                if o.type == 'MESH' and 'LOD0' not in o.name:
                    o.hide_render = True
                elif o.type == 'MESH':
                    for i, q in enumerate(o.data.materials):
                        if q.name.startswith('steamKit'):
                            o.data.materials[i] = mat
        for dist, (eye, to) in zip(('5m', '40m'), views):
            cam.location = eye
            cam.rotation_euler = (Vector(to) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
            S.render.filepath = os.path.join(TO, f'{name}-{dist}-{tag}.png')
            bpy.ops.render.render(write_still=True)
        for o in set(bpy.data.objects) - have:
            bpy.data.objects.remove(o, do_unlink=True)
