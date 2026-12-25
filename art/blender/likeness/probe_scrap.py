"""probe_scrap.py <sex>: which parts lie at the ragged dark scrap beside the hip, and how far the underskirt pokes through the skirt"""
import sys; from lib import *; import numpy as np; from mathutils import Vector; from mathutils.bvhtree import BVHTree
sex = sys.argv[-1]; bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{sex}/{STAGE}/{sex}-{STAGE}.blend'); dg = bpy.context.evaluated_depsgraph_get(); sys.path.insert(0, '.')
import cut_high; mm = cut_high.CUT_H[sex]['mm'] / 1000; sole = cut_high.CUT_H[sex]['sole']; z = lambda y: (sole - y) * mm
print('PROBE mm', mm, 'sole', sole, 'z at 215', z(215))
for o in bpy.data.objects:
    if o.type != 'MESH' or o.hide_render: continue
    e = o.evaluated_get(dg); me = e.to_mesh(); q = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', q); q = q.reshape(-1, 3) @ np.array(o.matrix_world)[:3, :3].T + np.array(o.matrix_world)[:3, 3]
    for sx in (1, -1):
        m = (np.abs(q[:, 0] * sx - 45.5 * mm) < 5 * mm) & (np.abs(q[:, 2] - z(214)) < 6 * mm)
        if m.any(): print('PROBE', sx, o.name, int(m.sum()), 'x', (q[m, 0].min() / mm).round(1), (q[m, 0].max() / mm).round(1), 'y', q[m, 1].min().round(3), q[m, 1].max().round(3), 'mats', [k.name for k in me.materials])
    e.to_mesh_clear()
a, b = bpy.data.objects.get('skirt_petti') or next(o for o in bpy.data.objects if 'petti' in o.name), next(o for o in bpy.data.objects if 'skirt_main' in o.name)
t = BVHTree.FromPolygons([v.co.copy() for v in b.data.vertices], [p.vertices[:] for p in b.data.polygons]); D = []; Z = []
for v in a.data.vertices:
    n = Vector((v.co.x, v.co.y - .03, 0)).normalized(); h = t.ray_cast(v.co - n * .03, n, .06)
    if h[0] is not None: D.append((v.co - h[0]).dot(n)); Z.append(v.co.z)
D = np.array(D) * 1000; print('PROBE petti', len(a.data.vertices), 'under main', len(D), 'poking', int((D > 0).sum()), 'most mm', D.max().round(1), 'closer than 4 mm', int((D > -4).sum()), 'median', np.median(D).round(1))
