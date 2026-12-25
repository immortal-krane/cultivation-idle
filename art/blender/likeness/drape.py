"""drape(V, F, pin, ...): real cloth settling. The piece is given a little more linen than the shape it was cut to, so it buckles into folds of its own, held near the drawn outline by soft pins."""
import bpy, numpy as np, time, hashlib, os
CACHE = "C:/Users/keife/Project/art-tools/human-base/drape-cache"
def _mesh(name, V, F):
    me = bpy.data.meshes.new(name); k = F.shape[1]; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32)); me.update(calc_edges=True)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def even(V, F, size=.007, rounds=5):
    """the same surface in triangles of one size: long edges split, short ones closed up, points slid back onto the old surface. Returns V, F and, per point, the three old points it lies between and how much of each"""
    import bmesh; from mathutils import Vector; from mathutils.bvhtree import BVHTree; from mathutils.interpolate import poly_3d_calc
    from cloth import relax
    tr = BVHTree.FromPolygons([Vector(v) for v in V], F.tolist()); o = _mesh('even', V, F); bm = bmesh.new(); bm.from_mesh(o.data)
    for r in range(rounds):
        for _ in range(3 if r == 0 else 1):
            e = [e for e in bm.edges if e.calc_length() > size * 1.4]
            if e: bmesh.ops.subdivide_edges(bm, edges=e, cuts=1); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        for _ in range(3):
            used = set(); pick = []; bm.verts.index_update()
            for e in sorted((e for e in bm.edges if e.calc_length() < size * .72), key=lambda e: e.calc_length()):
                a, b = e.verts
                if a.index in used or b.index in used or ((a.is_boundary or b.is_boundary) and not e.is_boundary): continue
                na = {x.other_vert(a).index for x in a.link_edges}; nb = {x.other_vert(b).index for x in b.link_edges}
                if len(na & nb) != (1 if e.is_boundary else 2): continue
                used |= na | nb; pick.append(e)
            if len(pick) < 20: break
            bmesh.ops.collapse(bm, edges=pick)
        bm.verts.index_update(); dv = lambda v, k: (len(v.link_edges) + k - (4 if v.is_boundary else 6)) ** 2
        for e in list(bm.edges):      # turn an edge where that evens out the number of neighbours
            if not e.is_valid or len(e.link_faces) != 2: continue
            a, b = e.verts; c = [next(v for v in f.verts if v not in (a, b)) for f in e.link_faces]
            if dv(a, -1) + dv(b, -1) + dv(c[0], 1) + dv(c[1], 1) < dv(a, 0) + dv(b, 0) + dv(c[0], 0) + dv(c[1], 0) and e.calc_face_angle(9) < .7 and c[0] not in {x.other_vert(c[1]) for x in c[1].link_edges}: bmesh.utils.edge_rotate(e, True)
        bm.verts.index_update(); X = np.array([v.co for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); free = np.array([not v.is_boundary for v in bm.verts]); X = relax(X, T, 4, .5, free.astype(float))
        for v, x in zip(bm.verts, X):
            if free[v.index]: v.co = tr.find_nearest(Vector(x))[0]
    for _ in range(6):      # no edge may carry three faces and no single face may be missing: a torn piece cannot be pressed flat
        bad = {min(e.link_faces, key=lambda f: f.calc_area()) for e in bm.edges if len(e.link_faces) > 2}
        if bad: bmesh.ops.delete(bm, geom=list(bad), context='FACES_ONLY'); print('EVEN mended', len(bad), 'doubled faces', flush=True); [bm.edges.remove(e) for e in list(bm.edges) if not e.link_faces]
        rim = [e for e in bm.edges if len(e.link_faces) == 1]; n0 = len(bm.faces); bmesh.ops.holes_fill(bm, edges=rim, sides=5); n0 < len(bm.faces) and print('EVEN filled', len(bm.faces) - n0, 'holes', flush=True)
        if not bad and n0 == len(bm.faces): break
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bmesh.ops.dissolve_degenerate(bm, dist=size * .02, edges=bm.edges[:]); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); bm.verts.index_update(); X = np.array([v.co for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); d = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(d)
    u, T = np.unique(T, return_inverse=True); T = T.reshape(-1, 3); X = X[u]; I = np.empty((len(X), 3), int); B = np.empty((len(X), 3))
    for i, x in enumerate(X): a = tr.find_nearest(Vector(x)); f = F[a[2]]; I[i] = f; B[i] = poly_3d_calc([Vector(V[k]) for k in f], a[0]); X[i] = a[0]
    return X, T, I, B
def drape(V, F, pin, bodies, rest=None, grow=.08, frames=45, scale=4., hold=1., mass=.25, stiff=15., bend=.4, gap=.003, self_=False, gravity=1., grow_w=None, quality=6, air=1., slow=None):
    """V metres, F faces, pin 0..1 per point (1 = sewn fast), bodies = [(V, F, thickness)] solid things under the cloth. Works on an enlarged copy (scale), as the solver likes large pieces."""
    h = hashlib.sha1(); [h.update(np.round(np.asarray(q, float), 6).tobytes()) for b in [(V, F, pin, 0 if rest is None else rest, 0 if grow_w is None else grow_w)] + list(bodies) for q in b]; h.update(repr((grow, frames, scale, hold, mass, stiff, bend, gap, self_, gravity, quality, air)).encode()); os.makedirs(CACHE, exist_ok=True); cf = f'{CACHE}/{h.hexdigest()}.npy'
    if os.path.exists(cf): return np.load(cf)
    from cloth import edges; E = edges(F if F.shape[1] == 3 else np.concatenate([F[:, :3], F[:, [0, 2, 3]]])); L = np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1) * 1000; print('EDGES mm', np.percentile(L, [0, 1, 50, 99, 100]).round(2), flush=True)
    t = time.time(); sc = bpy.context.scene; keep = sc.frame_current, sc.frame_start, sc.frame_end, sc.gravity.copy(); sc.frame_start = 1; sc.frame_end = frames; sc.frame_set(1); sc.gravity = (0, 0, -9.81 * gravity); obs = []
    o = _mesh('drape_cloth', V * scale, F); obs.append(o); g = o.vertex_groups.new(name='pin'); r = np.round(pin, 2)
    for q in np.unique(r[r > .004]): g.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE')
    for b in bodies:
        c = _mesh('drape_body', b[0] * scale, b[1]); m = c.modifiers.new('c', 'COLLISION'); c.collision.thickness_outer = b[2] * scale; c.collision.cloth_friction = 6; c.collision.damping = .6; c.collision.use_culling = False; obs.append(c)
    m = o.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.quality = quality; s.mass = mass; s.air_damping = air; s.tension_stiffness = s.compression_stiffness = stiff; s.shear_stiffness = stiff * .35; s.bending_model = 'ANGULAR'; s.bending_stiffness = bend; s.tension_damping = s.compression_damping = 8; s.shear_damping = 5; s.bending_damping = .6; s.vertex_group_mass = 'pin'; s.pin_stiffness = hold; s.shrink_min = -grow; s.shrink_max = -grow
    if rest is not None: o.shape_key_add(name='Basis'); k = o.shape_key_add(name='rest'); k.data.foreach_set('co', (rest * scale).astype(np.float32).ravel()); k.value = 0; s.rest_shape_key = k
    if grow_w is not None:
        g2 = o.vertex_groups.new(name='grow'); r = np.round(grow_w, 2); [g2.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE') for q in np.unique(r[r > .004])]; s.shrink_min = 0; s.shrink_max = -grow; s.vertex_group_shrink = 'grow'
    c = m.collision_settings; c.use_collision = True; c.distance_min = gap * scale * .5; c.collision_quality = 3; c.use_self_collision = self_; c.self_distance_min = .002 * scale; m.point_cache.frame_start = 1; m.point_cache.frame_end = frames
    for i in range(1, frames + 1): sc.frame_set(i)
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).data; X = np.empty(len(V) * 3, np.float32); e.vertices.foreach_get('co', X); X = X.reshape(-1, 3).astype(float) / scale
    for q in obs: d = q.data; q.shape_key_clear() if d.shape_keys else None; bpy.data.objects.remove(q); bpy.data.meshes.remove(d)
    sc.frame_start, sc.frame_end, sc.gravity = keep[1], keep[2], keep[3]; sc.frame_set(keep[0]); mv = np.linalg.norm(X - V, axis=1); print('DRAPE', len(V), 'points', round(time.time() - t, 1), 's, moved mean/max mm', round(mv.mean() * 1000, 1), round(mv.max() * 1000, 1), flush=True); assert np.isfinite(X).all() and mv.max() < .2; np.save(cf, X); return X

def upsample(Q, n, m):
    """a coarse sheet of points made finer, smooth in both directions"""
    from cloth import pc
    a, b = Q.shape[:2]; r = pc(np.c_[np.linspace(0, 1, a), Q.reshape(a, -1)], np.linspace(0, 1, n)).reshape(n, b, 3).transpose(1, 0, 2); return pc(np.c_[np.linspace(0, 1, b), r.reshape(b, -1)], np.linspace(0, 1, m)).reshape(m, n, 3).transpose(1, 0, 2)
def flat(o, part, up, ways=('MINIMUM_STRETCH', 'ANGLE_BASED', 'CONFORMAL')):
    """a true sewing pattern: cut where `part` (a number per face, 0 = joins either side) changes, pressed flat, turned so the grain follows `up` (a height per point), in metres"""
    me = o.data; vl = bpy.context.view_layer; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); vl.objects.active = o; st = [(m, m.show_viewport) for m in o.modifiers]
    for m in o.modifiers: m.show_viewport = False
    n = len(me.polygons); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); ei = np.empty(len(me.loops), int); me.loops.foreach_get('edge_index', ei); T = vi.reshape(n, 3); eF = np.full((len(me.edges), 2), -1); 
    for j, e in enumerate(ei): eF[e, 0 if eF[e, 0] < 0 else 1] = j // 3
    seam = (eF[:, 1] >= 0) & (part[eF[:, 0]] != part[eF[:, 1]]) & (part[eF[:, 0]] != 0) & (part[eF[:, 1]] != 0); me.edges.foreach_set('use_seam', seam); me.update(); tries = []
    for how in ways:      # a folded piece can fold up under one method: each piece keeps the way that stretches it least
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.unwrap(method=how, fill_holes=False, margin=.01, iterations=30); bpy.ops.object.mode_set(mode='OBJECT'); q = np.empty(len(vi) * 2); me.uv_layers[0].data.foreach_get('uv', q); tries.append(q.reshape(n, 3, 2))
    V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
    lab = np.arange(n); ok = (eF[:, 1] >= 0) & ~seam
    while True:
        a, b = eF[ok].T; lo = np.minimum(lab[a], lab[b]); q = lab.copy(); np.minimum.at(q, a, lo); np.minimum.at(q, b, lo); q = q[q]
        if (q == lab).all(): break
        lab = q
    U = tries[0].copy(); P_ = V[T]; e3 = np.linalg.norm(np.roll(P_, -1, 1) - P_, axis=2)
    for l in np.unique(lab):
        m = lab == l; bad = []
        for q in tries: e2 = np.linalg.norm(np.roll(q[m], -1, 1) - q[m], axis=2) / e3[m].clip(1e-9); e2 = e2 / np.median(e2).clip(1e-12); w_ = np.nan_to_num(np.abs(np.log(e2.clip(1e-6, 1e6))), nan=99.); bad.append(w_.mean() + (99 if not np.isfinite(q[m]).all() else 0))
        U[m] = tries[int(np.argmin(bad))][m]; m.sum() > 200 and print('  PRESSED', o.name, int(m.sum()), 'faces, stretch by method', np.round(bad, 3), flush=True)
    x = 0.; info = []
    for l in np.unique(lab):
        m = lab == l; u = U[m]; P = V[T[m]]; A3 = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1) / 2; d1, d2 = u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]; det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; h = up[T[m]]; h1, h2 = h[:, 1] - h[:, 0], h[:, 2] - h[:, 0]; dt = np.where(np.abs(det) < 1e-14, 1e-14, det); g = np.stack([(h1 * d2[:, 1] - h2 * d1[:, 1]) / dt, (h2 * d1[:, 0] - h1 * d2[:, 0]) / dt], 1); g = (g * np.clip(np.abs(det), 0, None)[:, None]).sum(0); g /= np.linalg.norm(g) + 1e-12; k = np.sqrt(A3.sum() / (np.abs(det).sum() / 2 + 1e-15)); u = np.stack([u[..., 0] * g[1] - u[..., 1] * g[0], u[..., 0] * g[0] + u[..., 1] * g[1]], -1) * k; u -= u.min((0, 1)); u[..., 0] += x; x += np.ptp(u[..., 0]) + .02; U[m] = u; info.append((int(m.sum()), round(float(np.median(np.abs(det) / 2 * k * k / A3.clip(1e-12))), 2)))
    me.uv_layers[0].data.foreach_set('uv', U.astype(np.float32).ravel()); [setattr(m, 'show_viewport', q) for m, q in st]; print('FLAT', o.name, 'pieces', info[:6], flush=True)

def sag(E, n, wrap=False, axis1=1.):
    """the slow part of a displacement over a grid: taken off again, it leaves the folds and returns the cut to its drawn outline"""
    S = E.copy(); r = [0, len(S) - 1]
    for i in range(n):
        Q = np.concatenate([S[:1], S, S[-1:]]); S = (Q[:-2] + 2 * S + Q[2:]) / 4
        for _ in range(2): Q = np.concatenate([S[:, -1:], S, S[:, :1]], 1) if wrap else np.concatenate([S[:, :1], S, S[:, -1:]], 1); S = (Q[:, :-2] + 2 * S + Q[:, 2:]) / 4
    return S
