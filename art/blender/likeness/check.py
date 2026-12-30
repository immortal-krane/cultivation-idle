"""check.py <sex>: opens the saved master and brings the web model back in; prints what is really there"""
import sys, json, os; from lib import *; import numpy as np
sex = sys.argv[-1]; D = f'{OUT}/{sex}/{STAGE}'; bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-{STAGE}.blend'); O = bpy.data.objects; dg = bpy.context.evaluated_depsgraph_get()
miss = [i.name for i in bpy.data.images if i.source == 'FILE' and not i.packed_file and i.users]; libs = [l.filepath for l in bpy.data.libraries]; print('CHECK master', sex, 'pictures not packed', miss, 'linked files', libs)
print('CHECK collections', [(c.name, len(c.objects)) for c in bpy.data.collections]); a = O['skeleton']; print('CHECK bones', len(a.data.bones))
for n in [k for k in ('hair_main', 'hair_loose', 'hair_long', 'hair_bun', 'hair_plaits') if k in O]:
    e = O[n].evaluated_get(dg).data; m = len(e.curves); k = len(e.points) // m; P = np.empty(len(e.points) * 3, np.float32); e.attributes['position'].data.foreach_get('vector', P); P = P.reshape(m, k, 3); same = m - len(np.unique(np.round(P[:, 0] * 1e6).astype(np.int64), axis=0)); L = np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1); print('CHECK strands', sex, n, m, 'points each', k, 'shared roots', same, 'length mm min/median/max', (np.percentile(L, [0, 50, 100]) * 1000).round(1).tolist(), 'zero length', int((L < 1e-4).sum()))
for o in O:
    if o.type == 'MESH' and o.data.shape_keys and o.name == 'body': print('CHECK expressions', [k.name for k in o.data.shape_keys.key_blocks][1:])
tri = sum(len(p.vertices) - 2 for o in O if o.type == 'MESH' for p in o.data.polygons); print('CHECK master triangles before smoothing', tri)
bpy.ops.wm.read_factory_settings(use_empty=True)
src = f'{D}/{sex}-raw.glb'
if os.path.exists(src):
    def load(p): b = set(bpy.data.objects); ac = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=p); return [o for o in bpy.data.objects if o not in b], [x for x in bpy.data.actions if x not in ac]
    m, ma = load(src); g, ga = load(f'{ROOT}/art/models/player-{sex}.glb'); A = next(o for o in m if o.type == 'ARMATURE'); B = next(o for o in g if o.type == 'ARMATURE'); print('CHECK game skeleton', len(A.data.bones), 'same names and parents', [(b.name, b.parent.name if b.parent else '') for b in A.data.bones] == [(b.name, b.parent.name if b.parent else '') for b in B.data.bones])
    turn = [max(abs(x) for r in ((A.data.bones[b.name].matrix_local.to_3x3() - b.matrix_local.to_3x3())) for x in r) for b in B.data.bones]; print('CHECK rest turns, largest difference', round(max(turn), 5)); move = {b.name: (A.data.bones[b.name].head_local - b.head_local).length for b in B.data.bones}; print('CHECK joints moved to fit the new body, mm', sorted(((n, round(v * 1000)) for n, v in move.items()), key=lambda q: -q[1])[:6])
    key = lambda x: x.name.split('_Swordsman')[0].split('.')[0]; ka, kb = {key(x): x for x in ma}, {key(x): x for x in ga}; worst = 0.
    cv = lambda x: {(f.data_path, f.array_index): f for l in x.layers for s in l.strips for c in s.channelbags for f in c.fcurves}
    for n in kb:
        if n not in ka: print('CHECK clip missing', n); continue
        p, q = cv(ka[n]), cv(kb[n])
        for k, f in q.items():
            if 'rotation' in k[0] and k in p:
                for t in np.linspace(*kb[n].frame_range, 7): worst = max(worst, min(abs(f.evaluate(t) - p[k].evaluate(t)), abs(f.evaluate(t) + p[k].evaluate(t))))
    print('CHECK clips', len(ka), 'of', len(kb), 'largest change in any bone turn', round(worst, 5)); V = [o.matrix_world @ Vector(c) for o in m if o.type == 'MESH' for c in o.bound_box]; print('CHECK size', [round(max(v[i] for v in V) - min(v[i] for v in V), 3) for i in range(3)], 'materials', sorted({s.material.name for o in m if o.type == 'MESH' for s in o.material_slots if s.material}))
