import sys, json; from lib import *
from mathutils.bvhtree import BVHTree
sex = 'male'; clean(); H, T, O, R = mpfb()
d = T.get_default_macro_info_dict()
d.update(gender=1.0, age=0.5, muscle=0.62, weight=0.45, height=0.62, proportions=0.85); d['race'] = dict(asian=0.85, caucasian=0.15, african=0.0)
b = H.create_human(macro_detail_dict=d)
dg = bpy.context.evaluated_depsgraph_get()
keys = b.data.shape_keys; mix = b.shape_key_add(name='mix', from_mix=True)
P = [v.co.copy() for v in mix.data]
bg = b.vertex_groups['body'].index
body = {v.index for v in b.data.vertices if any(g.group == bg for g in v.groups)}
eye = {v.index for v in b.data.vertices if any(b.vertex_groups[g.group].name in ('helper-l-eye', 'helper-r-eye') for g in v.groups)}
polys = [tuple(p.vertices) for p in b.data.polygons if all(i in body or i in eye for i in p.vertices)]
bvh = BVHTree.FromPolygons(P, polys)
top = max(P[i].z for i in body)
def vis(i, d):
    h = bvh.ray_cast(P[i] + d * .5 , -d, .5 - .0004); return h[0] is None
F, S = Vector((0, -1, 0)), Vector((1, 0, 0))
zlow = top - .30
out = dict(top=top, v={}, e=[])
for i in body:
    p = P[i]
    if p.z > zlow and p.x > -.004: out['v'][i] = [round(p.x * 1000, 2), round(p.y * 1000, 2), round((p.z - top) * 1000, 2), int(vis(i, F)), int(vis(i, S))]
for e in b.data.edges:
    a, c = e.vertices
    if a in out['v'] and c in out['v']: out['e'].append([a, c])
groups = {}
for v in b.data.vertices:
    for g in v.groups:
        n = b.vertex_groups[g.group].name
        if n in ('lips', 'ears', 'scalp') : groups.setdefault(n, []).append(v.index)
out['groups'] = groups
json.dump(out, open(ROOT + '/art/blender/likeness/base-head.json', 'w')); print('DONE', len(out['v']), len(out['e']))
