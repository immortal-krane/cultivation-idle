"""look_gold.py <sex>: the baked colour under the gold of the light model, against the master's own gold"""
import sys; from lib import *; import numpy as np
sex = sys.argv[-1]; bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{sex}/{STAGE}/{sex}-{STAGE}-game.blend')
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    for i, m in enumerate(o.data.materials):
        if m and m.name.startswith('outfit_gold'):
            im = next(n.image for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and 'colour' in n.image.name); w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, 4); uv = o.data.uv_layers.active.data; C = []; Z = []
            for p in o.data.polygons:
                if p.material_index == i: c = np.mean([uv[l].uv[:] for l in p.loop_indices], 0); C.append(px[int(c[1] * h) % h, int(c[0] * w) % w, :3]); Z.append(p.center[2])
            C = np.array(C); Z = np.array(Z); hi = Z > np.percentile(Z, 85); print('GOLD', o.name, im.name, im.colorspace_settings.name, 'faces', len(C), 'middle srgb', np.median(C, 0).round(3), 'crown', np.median(C[hi], 0).round(3), [ (n.type, n.inputs[0].default_value[:3] if n.type == 'MIX_RGB' else '') for n in m.node_tree.nodes][:8], [(k.name, round(k.default_value, 2)) for k in m.node_tree.nodes['Principled BSDF'].inputs if k.name in ('Metallic', 'Roughness', 'Coat Weight', 'Specular IOR Level')])
