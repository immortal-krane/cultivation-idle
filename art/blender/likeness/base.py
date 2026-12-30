"""The sculpted CC0 bodies (Blender human base meshes 1.4.1) as plain numpy meshes, cached: base(sex) -> dict."""
from lib import *
import numpy as np
BUNDLE = BASE + '/blender-meshes/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend'
CACHE = BASE + '/cache'
def co(me, name='position'): a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', a); return a.reshape(-1, 3).astype(float)
def base(sex, level=2):
    f = f'{CACHE}/{sex}_{level}.npz'
    if os.path.exists(f): z = np.load(f); return {k: z[k] for k in z.files}
    os.makedirs(CACHE, exist_ok=True); n = f'GEO-body_{sex}_realistic'
    with bpy.data.libraries.load(BUNDLE) as (a, b): b.objects = [n, n + '.eye.L', n + '.eye.R']
    o, l, r = b.objects
    for q in (o, l, r): bpy.context.scene.collection.objects.link(q)
    o.location = (0, 0, 0); o.modifiers[0].levels = level; bpy.context.view_layer.update()
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); V = co(me); L = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', L)
    ps = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_start', ps); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv)
    d = dict(V=V, loops=L, starts=ps, uv=uv.reshape(-1, 2), eyeL=np.array(l.matrix_local.translation), eyeR=np.array(r.matrix_local.translation), eyer=np.array(l.dimensions[0] / 2))
    e.to_mesh_clear(); np.savez(f, **d)
    for q in (o, l, r): bpy.data.objects.remove(q)
    return d
def mesh(name, d, V=None):
    me = bpy.data.meshes.new(name); V = d['V'] if V is None else V; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(len(d['loops'])); me.loops.foreach_set('vertex_index', d['loops']); me.polygons.add(len(d['starts'])); me.polygons.foreach_set('loop_start', d['starts'])
    u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', d['uv'].astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth', np.ones(len(d['starts']), bool)); me.update(calc_edges=True); me.validate()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
