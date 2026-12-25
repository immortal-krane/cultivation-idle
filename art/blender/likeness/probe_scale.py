"""probe_scale.py: the baked colour of his shoulder scales in the light model, row by row, and where his neck stands proud of the ivory shirt"""
import sys; from lib import *; import numpy as np; from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/male/{STAGE}/male-baked.blend'); o = bpy.data.objects['outfit_' + STAGE]; print('PROBE objects', [(k.name, len(k.data.vertices)) for k in bpy.data.objects if k.get('game')]); me = o.data
for m in o.data.materials: print('PROBE mat', m.name, [(n.type, n.image.name) for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'], [(k.name, round(k.default_value, 2)) for k in m.node_tree.nodes['Principled BSDF'].inputs if k.name in ('Roughness', 'Metallic', 'Specular IOR Level')])
im = next(n.image for n in o.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and 'colour' in n.image.name); w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, 4); uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
R = []
for p in me.polygons:
    if o.data.materials[p.material_index].name == 'outfit_smooth' and abs(p.center[0]) > .17 and p.center[2] > 1.2: c = uv[list(p.loop_indices)].mean(0); R.append([p.center[2], *px[int(c[1] * h) % h, int(c[0] * w) % w, :3], p.normal[2]])
R = np.array(R); print('PROBE scale faces', len(R), 'z', R[:, 0].min().round(3), R[:, 0].max().round(3))
for a, b in zip(np.linspace(R[:, 0].min(), R[:, 0].max(), 7)[:-1], np.linspace(R[:, 0].min(), R[:, 0].max(), 7)[1:]): m = (R[:, 0] >= a) & (R[:, 0] < b); m.any() and print('PROBE z', round(a, 2), int(m.sum()), 'srgb middle', np.median(R[m, 1:4], 0).round(2), 'low', np.percentile(R[m, 1:4], 20, 0).round(2), 'high', np.percentile(R[m, 1:4], 85, 0).round(2))
