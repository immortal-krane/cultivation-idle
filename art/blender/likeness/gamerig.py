"""gamerig.py <sex>: puts the baked pieces on the game's own skeleton and carries over its clips unaltered. Writes <sex>-mortal-game.blend."""
import sys, json, time; from lib import *; import numpy as np; from mathutils import Matrix; from rig import tail, rot
sex = sys.argv[-1]; D = f'{OUT}/{sex}/{STAGE}'; T0 = time.time(); say = lambda *a: print('GAME', sex, round(time.time() - T0, 1), *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-baked.blend'); sc = bpy.context.scene; vl = bpy.context.view_layer; O = bpy.data.objects; fit = json.load(open(f'{D}/{sex}-fit.json')); GAME = [o for o in O if o.get('game')]; [setattr(o, 'hide_render', False) for o in GAME]; outfit = O['outfit_' + STAGE]; hair = O['hair_' + STAGE]
def co(me): V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); return V.reshape(-1, 3)
def pick(objs, active): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; vl.objects.active = active
before = set(O); acts0 = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=f'{ROOT}/art/models/player-{sex}.glb'); new = [o for o in O if o not in before]; arm = next(o for o in new if o.type == 'ARMATURE'); om = next(o for o in new if o.type == 'MESH' and o.find_armature() == arm); G0 = {b.name: np.array((arm.matrix_world @ b.matrix_local).to_translation()) for b in arm.data.bones}; J = {n: np.array(v) for n, v in fit['joints'].items()}; Pn = {b.name: b.parent.name if b.parent else None for b in arm.data.bones}
gn = lambda n: n.replace('HandThumb', 'Thumb').replace('HandIndex', 'Index').replace('HandMiddle', 'Middle').replace('HandRing', 'Ring').replace('HandPinky', 'Pinky'); inv = {gn(n): n for n in J}; miss = [n for n in G0 if n not in inv]; say('bones', len(G0), 'only in the game file', miss)
unit = lambda a: a / np.linalg.norm(a); R = {}
for b in arm.data.bones:
    n = b.name; m = inv.get(n)
    if m is None: R[n] = R[Pn[n]]; continue
    t = tail(m); key = n.replace('Left', '').replace('Right', '')
    if key in ('Neck', 'Head', 'HeadTop_End', 'Foot', 'ToeBase', 'Toe_End'): R[n] = np.eye(3)
    elif key == 'Hand':
        p = n[:-4]; fr = lambda X, k_: (lambda y, s: np.stack([y, unit(s - y * (s @ y)), np.cross(y, unit(s - y * (s @ y)))], 1))(unit(X[k_('Middle1')] - X[k_('Hand')]), X[k_('Index1')] - X[k_('Pinky1')]); R[n] = fr(G0, lambda q: p + q) @ fr(J, lambda q: inv[p + q]).T
    elif t is None: R[n] = R[Pn[n]]
    else: R[n] = rot(J[t] - J[m], G0[gn(t)] - G0[n])
G = {}
for b in arm.data.bones:
    n, p = b.name, Pn[b.name]
    if p is None: G[n] = J[inv[n]] - [0, 0, .95]
    elif n in inv: G[n] = G[p] + R[p] @ (J[inv[n]] - J[inv[p]])
    else: s = np.linalg.norm(J[inv[p[:-4] + 'Middle1']] - J[inv[p]]) / np.linalg.norm(G0[p[:-4] + 'Middle1'] - G0[p]) if p.endswith('Hand') else 1.; G[n] = G[p] + (G0[n] - G0[p]) * s
def bend(o):
    """from the sheet's pose to the game's resting pose"""
    [o.vertex_groups.remove(g) for g in list(o.vertex_groups) if g.name not in J]; me = o.data; n = len(me.vertices); W = np.zeros((n, len(o.vertex_groups)))
    for v in me.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    W /= W.sum(1, keepdims=True).clip(1e-6); K_ = [('b', co(me))] + ([(kb, None) for kb in me.shape_keys.key_blocks] if me.shape_keys else [])
    def mv(V):
        q = np.zeros_like(V)
        for g in o.vertex_groups: b = gn(g.name); w = W[:, g.index:g.index + 1]; q += w * ((V - J[g.name]) @ R[b].T + G[b])
        return q
    if me.shape_keys:
        for kb in me.shape_keys.key_blocks: a = np.empty(n * 3); kb.data.foreach_get('co', a); kb.data.foreach_set('co', mv(a.reshape(-1, 3)).astype(np.float32).ravel())
    if o == hair: N = np.empty(n * 3)
    me.vertices.foreach_set('co', mv(co(me)).astype(np.float32).ravel()); me.update()
    for g in o.vertex_groups: g.name = gn(g.name)
def pieces(me):
    V = co(me); E = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); lab = np.arange(len(V))
    while True:
        a = np.minimum(lab[E[:, 0]], lab[E[:, 1]]); b = lab.copy(); np.minimum.at(b, E[:, 0], a); np.minimum.at(b, E[:, 1], a); b = b[b]
        if (b == lab).all(): break
        lab = b
    leg = [i for i in np.unique(lab) if (lab == i).sum() > 300 and V[lab == i, 2].min() < (.45 if STAGE == 'mortal' else .36) and V[lab == i, 2].max() > 1.05]
    if STAGE not in ('mortal', 'early'):      # long skirt panels are as tall as a trouser leg: the leg is the piece that goes round its knee
        kn = [np.array(J[b]) for b in ('LeftLeg', 'RightLeg')]; off = lambda i, k: (lambda q: np.hypot(*((q.min(0) + q.max(0)) / 2 - k[:2])) if len(q) > 5 else 9.)(V[(lab == i) & (abs(V[:, 2] - k[2]) < .06), :2]); d = [[off(i, k) for i in leg] for k in kn]; say('knee distance', np.round(d, 3).tolist()); leg = [leg[int(np.argmin(q))] for q in d]; assert max(min(q) for q in d) < .07 and leg[0] != leg[1], d
    assert len(leg) == 2, leg; return V, E, np.isin(lab, leg)
def finer(o, longest=.05):
    """long trouser triangles are split, and what lies under the skirt gets the skirt's own movement rule (mortal.py, follow)"""
    import bmesh
    me = o.data; V, E, sel = pieces(me); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); n0 = len(bm.verts)
    for v in bm.verts: v.tag = bool(sel[v.index])
    for _ in range(3):
        e = [q for q in bm.edges if q.verts[0].tag and q.verts[1].tag and q.calc_length() > longest]
        if not e: break
        r = bmesh.ops.subdivide_edges(bm, edges=e, cuts=1); [setattr(q, 'tag', True) for q in r['geom_inner'] if isinstance(q, bmesh.types.BMVert)]; bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bm.to_mesh(me); bm.free(); me.update(); V, E, sel = pieces(me); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mm, sole = {'mortal': {'male': (.003975, 495), 'female': (.00394, 492)}, 'early': {'male': (.004034, 490.5), 'female': (.00395, 490.5)}, 'mid': {'male': (.004066, 489.3), 'female': (.004038, 491.5)}, 'high': {'male': (.00404, 489.5), 'female': (.003932, 491)}}[STAGE][sex]; y = sole - V[:, 2] / mm; hy = sole - J['LeftUpLeg'][2] / mm; leg = ss(hy - 16, hy + 30, y); side = ss(-.065, .065, V[:, 0]); up = np.where(sel & (y < 292))[0]
    for g in o.vertex_groups: g.remove(up.tolist())
    for n, w in (('Hips', 1 - leg), ('LeftUpLeg', leg * side), ('RightUpLeg', leg * (1 - side))):
        g = o.vertex_groups.get(n) or o.vertex_groups.new(name=n); [g.add([int(k)], float(w[k]), 'REPLACE') for k in up if w[k] > .004]
    say('trousers split finer', n0, '->', len(me.vertices), 'points')
def tuck(o, deep=.012):
    """trousers hidden under the skirt sit a little further in, so no pose brings them through it"""
    from mathutils.bvhtree import BVHTree
    me = o.data; V, E, sel = pieces(me); n = len(V)
    me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); tree = BVHTree.FromPolygons([Vector(v) for v in V], T[~sel[T[:, 0]]].tolist()); N = np.empty(n * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); w = np.zeros(n)
    for i in np.where(sel)[0]: w[i] = tree.ray_cast(Vector(V[i]) - Vector(N[i]) * .004, Vector(N[i]), .06)[0] is not None
    d = np.bincount(E.ravel(), minlength=n).clip(1)
    for _ in range(1): a = np.zeros(n); np.add.at(a, E[:, 0], w[E[:, 1]]); np.add.at(a, E[:, 1], w[E[:, 0]]); w = (w + a / d) / 2 * sel
    V -= N * (w * deep)[:, None]; me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.update(); say('trouser points tucked under the skirt', int((w > .1).sum()), 'of', int(sel.sum()))
def eye_picture(w=1024, iris=5.9):
    """the master's eye shader, painted flat: distance from the middle is the turn away from the pupil"""
    R = fit['info']['R']; y, x = np.mgrid[0:w, 0:w]; x = (x + .5) / w - .5; y = (y + .5) / w - .5; r = np.hypot(x, y); th = np.minimum(r / .49, 1) * np.pi; rad = np.where(th < np.pi / 2, R * np.sin(th), 20.); u = rad / iris; a = np.arctan2(y, x); g = np.random.default_rng(2); fib = sum(np.sin(a * k + g.uniform(0, 6) + u * g.uniform(-2, 2)) * g.uniform(.4, 1) for k in (17, 29, 41, 53, 71, 97)) / 7 + .5; mix = lambda p, q, t: np.array(p) * (1 - t[..., None]) + np.array(q) * t[..., None]
    C = mix((.030, .014, .007), (.105, .052, .024), fib.clip(0, 1)); C = C * np.interp(u, [.36, .42, .80, .96], [0, 1, .8, .12])[..., None]; W = mix((.50, .44, .41), (.50, .30, .25), ((rad - 5.5) / 5.5).clip(0, 1)); e = ((u - .94) / .15).clip(0, 1); C = mix((0, 0, 0), (1, 1, 1), e) * W + C * (1 - e[..., None]); C = np.where(C <= .0031308, C * 12.92, 1.055 * C.clip(1e-9) ** (1 / 2.4) - .055); i = bpy.data.images['eye_colour']; assert i.size[0] == w; i.pixels.foreach_set(np.dstack([C, np.ones((w, w))]).astype(np.float32).ravel()); i.update(); i.pack()
eye_picture()
def unfold(o, rounds=12):
    """a trouser triangle turned over by the thinning shows as a small dark nick: its corners are eased back among their neighbours"""
    me = o.data; V, E, sel = pieces(me); n = len(V); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); T = T[sel[T].all(1)]; E = E[sel[E].all(1)]; d = np.bincount(E.ravel(), minlength=n).clip(1)[:, None]; first = None
    for k in range(rounds):
        X = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros((n, 3)); [np.add.at(N, T[:, i], X) for i in range(3)]
        for _ in range(2): M = np.zeros((n, 3)); np.add.at(M, E[:, 0], N[E[:, 1]]); np.add.at(M, E[:, 1], N[E[:, 0]]); N = N + M
        bad = (X * N[T].sum(1)).sum(1) < 0; first = int(bad.sum()) if first is None else first
        if not bad.any(): break
        q = np.unique(T[bad]); A = np.zeros((n, 3)); np.add.at(A, E[:, 0], V[E[:, 1]]); np.add.at(A, E[:, 1], V[E[:, 0]]); V[q] = V[q] * .4 + (A / d)[q] * .6
    me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.update(); say('turned-over trouser triangles', first, '->', int(bad.sum()))
def hem_in(o, deep=.014):
    """the lowest end of the pale shirt band stays behind the wrap, just above the belt"""
    me = o.data; i = bpy.data.images['outfit_colour']; w = i.size[0]; A = np.empty(w * w * 4, np.float32); i.pixels.foreach_get(A); A = A.reshape(w, w, 4); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); u = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', u); u = (u.reshape(-1, 2) * w).astype(int).clip(0, w - 1); c = A[u[:, 1], u[:, 0], :3].min(1); n = len(me.vertices); p = np.bincount(vi, c, n) / np.bincount(vi, minlength=n).clip(1); V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); N = np.empty(n * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3)
    E = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); k = (p > .55) & (V[:, 2] > .9)      # the pale shoe strap is not the shirt
    for _ in range(3): j = k.copy(); j[E[:, 0]] |= k[E[:, 1]] & (p[E[:, 0]] > .4); j[E[:, 1]] |= k[E[:, 0]] & (p[E[:, 1]] > .4); k = j
    isl = np.arange(n)      # the shirt band is the one loose piece that is pale nearly all over: pale fold ridges on a sleeve are not it
    while True:
        m_ = np.minimum(isl[E[:, 0]], isl[E[:, 1]]); q_ = isl.copy(); np.minimum.at(q_, E[:, 0], m_); np.minimum.at(q_, E[:, 1], m_); q_ = q_[q_]
        if (q_ == isl).all(): break
        isl = q_
    share = np.bincount(isl, k * 1., n) / np.bincount(isl, minlength=n).clip(1); k &= share[isl] > .6
    k &= (V[:, 1] < .02) & (V[:, 2] > .9); lo = V[k, 2].min(); t = np.clip((lo + (.11 if sex == 'male' else .035) - V[:, 2]) / .05, 0, 1) * k; R = np.c_[V[:, 0] * .35, V[:, 1] - .03, np.zeros(n)]; R /= np.linalg.norm(R, axis=1, keepdims=True).clip(1e-6); V -= R * (t * deep)[:, None]; me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.update(); say('pale shirt points eased in at the belt', int((t > .1).sum()), 'of', int(k.sum()), 'lowest', round(float(lo), 3))
MID_ = STAGE in ('mid', 'high')
def cover(o):
    """cloth on the shoulders and upper back that lies under another layer moves with that layer, and all of it under the long hair stays by the spine: the coat no longer comes through the cape or the hair when the arms hang"""
    from mathutils.bvhtree import BVHTree
    me = o.data; n = len(me.vertices); V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); N = np.empty(n * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); E = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); nm = [g.name for g in o.vertex_groups]; ix = {k: i for i, k in enumerate(nm)}; W = np.zeros((n, len(nm)))
    for v in me.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    W0 = W.copy(); H = np.empty(len(hair.data.vertices) * 3); hair.data.vertices.foreach_get('co', H); H = H.reshape(-1, 3); H = H[(H[:, 2] > 1.12) & (H[:, 2] < 1.42) & (H[:, 1] > V[:, 1].min() + .1)]; half = float(np.percentile(np.abs(H[:, 0]), 97)); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    mid = float(np.median(V[(V[:, 2] > 1.2) & (V[:, 2] < 1.4) & (np.abs(V[:, 0]) < .1), 1])); near = (1 - ss(half, half + .07, np.abs(V[:, 0]))) * ss(mid, mid + .05, V[:, 1]) * ss(.95, 1.05, V[:, 2]) * .85; sp = ix['Spine2']
    for k in ('LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm'): W[:, sp] += W[:, ix[k]] * near; W[:, ix[k]] *= 1 - near
    me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); tree = BVHTree.FromPolygons([Vector(v) for v in V], T.tolist()); c = np.zeros(n); X = W.copy()
    zone = (V[:, 2] > 1.05) & (V[:, 2] < 1.62) & (W0[:, [ix['LeftArm'], ix['RightArm']]].sum(1) < .55) & (W0[:, [ix[k] for k in ('LeftForeArm', 'RightForeArm')]].sum(1) < .02)
    for i in np.where(zone)[0]:
        p, d, last = Vector(V[i]), Vector(N[i]), None
        for _ in range(4):
            h = tree.ray_cast(p + d * .0012, d, .045)
            if h[0] is None or h[1].dot(d) < .2: break
            last = h; p = h[0]
        if last: t = T[last[2]]; w = 1 / np.linalg.norm(V[t] - np.array(last[0]), axis=1).clip(1e-5); X[i] = (W[t] * (w / w.sum())[:, None]).sum(0); c[i] = 1
    d = np.bincount(E.ravel(), minlength=n).clip(1); b = c.copy()
    for _ in range(3): a = np.zeros(n); np.add.at(a, E[:, 0], b[E[:, 1]]); np.add.at(a, E[:, 1], b[E[:, 0]]); b = np.maximum(b * .0 + (b + a / d) / 2, 0) * c
    W = W * (1 - b)[:, None] + X * b[:, None]; W /= W.sum(1, keepdims=True).clip(1e-9); q = np.where(np.abs(W - W0).max(1) > .004)[0]; V[c > 0] -= (N * (b * .003)[:, None])[c > 0]; me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.update()
    for i in q:
        w = W[i].copy(); w[np.argsort(-w)[4:]] = 0; w /= w.sum()
        for g in np.where((w > .004) | (W0[i] > 0))[0]: o.vertex_groups[int(g)].add([int(i)], float(w[g]), 'REPLACE')
    say('hidden shoulder cloth moves with its cover', int((c > 0).sum()), 'under the hair', int((near > .1).sum()), 'hair half width', round(half, 3))
finer(outfit); tuck(outfit); unfold(outfit)
if MID_: cover(outfit)
if STAGE == 'mortal': hem_in(outfit)
def neck(o, body):
    """the ivory collars lie on the neck and turn with it: they take the weights of the skin under them, so it no longer comes through when the arms hang"""
    from mathutils.bvhtree import BVHTree
    bm_ = body.data; B = co(bm_); bm_.calc_loop_triangles(); T = np.array([t.vertices[:] for t in bm_.loop_triangles]); tree = BVHTree.FromPolygons([Vector(v) for v in B], T.tolist()); nb = [g.name for g in body.vertex_groups]; WB = np.zeros((len(B), len(nb)))
    for v in bm_.vertices:
        for g in v.groups: WB[v.index, g.group] = g.weight
    V = co(o.data); nk = J['Neck']; c = 0; up = 0
    for i in np.where((V[:, 2] > nk[2] - .16) & (V[:, 2] < nk[2] + .10) & (np.abs(V[:, 0]) < .12))[0]:
        h = tree.find_nearest(Vector(V[i]), .016)
        if h[0] is None: continue
        d = (Vector(V[i]) - h[0]).dot(h[1]); k = 1 - min(1., max(0., (h[3] - .007) / .009)); t = T[h[2]]; w = 1 / np.linalg.norm(B[t] - np.array(h[0]), axis=1).clip(1e-5); w = (WB[t] * (w / w.sum())[:, None]).sum(0); w /= max(w.sum(), 1e-9); old = {g.group: g.weight for g in o.data.vertices[int(i)].groups}; s_ = sum(old.values()) or 1.; new = {o.vertex_groups[g].name: x / s_ * (1 - k) for g, x in old.items()}
        for n_, x in zip(nb, w):
            if x > .004: new[n_] = new.get(n_, 0) + x * k
        for g in old: o.vertex_groups[g].remove([int(i)])
        top = sorted(new.items(), key=lambda q: -q[1])[:4]; s_ = sum(x for _, x in top)
        for n_, x in top: (o.vertex_groups.get(n_) or o.vertex_groups.new(name=n_)).add([int(i)], x / s_, 'REPLACE')
        c += 1
        if d < .0022: V[i] += np.array(h[1]) * (.0022 - d); up += 1
    o.data.vertices.foreach_set('co', V.astype(np.float32).ravel()); o.data.update(); say('collar points that move with the neck', c, 'lifted off it', up)
def scales(o):
    """his shoulder scales: satin, not glass, and as light as on the detailed model when the arms hang"""
    me = o.data; nm = [m.name.split('.')[0] for m in me.materials]; a, b = nm.index('outfit'), nm.index('outfit_smooth'); im = next(n.image for n in me.materials[a].node_tree.nodes if n.type == 'TEX_IMAGE' and 'colour' in n.image.name); w, h = im.size; A = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(A); A = A.reshape(h, w, 4); M = np.zeros((h, w), bool); uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * [w, h]; c = 0
    for p in me.polygons:
        if p.material_index != b or abs(p.center[0]) < .17 or p.center[2] < 1.29: continue
        p.material_index = a; c += 1; q = uv[list(p.loop_indices)]
        for k in range(1, len(q) - 1):
            t = q[[0, k, k + 1]]; lo = np.floor(t.min(0)).astype(int); hi = np.ceil(t.max(0)).astype(int); x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); e = [(t[(j + 1) % 3, 0] - t[j, 0]) * (y + .5 - t[j, 1]) - (t[(j + 1) % 3, 1] - t[j, 1]) * (x + .5 - t[j, 0]) for j in range(3)]; g = (np.min(e, 0) >= -1.5) | (np.max(e, 0) <= 1.5); M[y[g] % h, x[g] % w] = True
    L = A[M][:, :3]; before = np.median(L, 0); lum = L.mean(1, keepdims=True); L = np.clip(L * (1.10 + .55 * np.clip(1 - lum / .55, 0, 1)) * [1.02, 1.03, .96], 0, .93); A[M, :3] = L; im.pixels.foreach_set(A.ravel()); im.update(); im.pack(); say('shoulder scales', c, 'faces satin, middle colour', before.round(2), 'to', np.median(L, 0).round(2))
if STAGE == 'high' and sex == 'male': neck(outfit, O['player_body']); scales(outfit)
for i in bpy.data.images:
    if not i.name.endswith('_normal'): continue
    A = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(A); A = A.reshape(-1, 4); q = A[:, 2] < .55; A[q, :3] = (.5, .5, 1); i.pixels.foreach_set(A.ravel()); i.update(); i.pack(); say(i.name, 'missed or inside-out points set flat', round(float(q.mean()) * 100, 1), '%')
for o in GAME: bend(o)
acts = [a for a in bpy.data.actions if a not in acts0]; base = lambda a: a.name.split('_Swordsman')[0].split('.')[0]
def play(name, fr):
    a = next(x for x in acts if base(x) == name); arm.animation_data_create(); [setattr(t, 'mute', True) for t in arm.animation_data.nla_tracks]; arm.animation_data.action = a; arm.animation_data.action_slot = a.slots[0]; sc.frame_set(int(a.frame_range[0] + fr * (a.frame_range[1] - a.frame_range[0]))); vl.update()
def foot(o): q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = q.to_mesh(); V = co(m); q.to_mesh_clear(); M = np.array(o.matrix_world); return float((V @ M[:3, :3].T + M[:3, 3])[:, 2].min())
play('Idle', .3); f0 = foot(om); arm.animation_data.action = None; [setattr(p, 'matrix_basis', Matrix()) for p in arm.pose.bones]; pick([arm], arm); bpy.ops.object.mode_set(mode='EDIT'); Mi = arm.matrix_world.inverted()
for b in arm.data.edit_bones: b.use_connect = False
for b in arm.data.edit_bones: v = b.tail - b.head; r0 = b.roll; h = Mi @ Vector(G[b.name]); b.head = h; b.tail = h + v; b.roll = r0
bpy.ops.object.mode_set(mode='OBJECT')
for o in GAME: o.parent = arm; o.matrix_parent_inverse = arm.matrix_world.inverted(); m = o.modifiers.new('skeleton', 'ARMATURE'); m.object = arm
def tails(o, clips=(('Idle', .3), ('Walk', .4), ('SwordGuard', .25), ('Attack', .25))):
    """the hidden end of the ivory collar may slide out over the robe when the arms drop: what shows there is trimmed away"""
    from mathutils.bvhtree import BVHTree
    import bmesh
    me = o.data; n = len(me.vertices); i = bpy.data.images['outfit_colour']; w = i.size[0]; A = np.empty(w * w * 4, np.float32); i.pixels.foreach_get(A); A = A.reshape(w, w, 4); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); u = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', u); u = (u.reshape(-1, 2) * w).astype(int).clip(0, w - 1); p = np.bincount(vi, A[u[:, 1], u[:, 0], :3].min(1), n) / np.bincount(vi, minlength=n).clip(1)
    E = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); lab = np.arange(n)
    while True:
        m_ = np.minimum(lab[E[:, 0]], lab[E[:, 1]]); q_ = lab.copy(); np.minimum.at(q_, E[:, 0], m_); np.minimum.at(q_, E[:, 1], m_); q_ = q_[q_]
        if (q_ == lab).all(): break
        lab = q_
    V0 = co(me); half = .55 * np.abs(V0[:, 0]).max(); num = np.bincount(lab, minlength=n); shirt = [l for l in np.unique(lab) if num[l] > 300 and np.quantile(p[lab == l], .2) > .55 and num[l] > 400 and np.abs(V0[lab == l, 0]).max() < half and V0[lab == l, 2].min() > V0[:, 2].min() + .5 * np.ptp(V0[:, 2])]; is_ = np.isin(lab, shirt); F = [q.vertices[:] for q in me.polygons]; mine = np.array([is_[f_[0]] for f_ in F]); out = np.zeros(len(F), bool); say('ivory collar pieces', [(int(l), int(num[l])) for l in shirt], 'lowest fifth of the paint', sorted([round(float(np.quantile(p[lab == l], .2)), 2) for l in np.unique(lab) if num[l] > 300 and np.abs(V0[lab == l, 0]).max() < half]))
    for c_ in clips:
        play(*c_); q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = q.to_mesh(); V = co(m); q.to_mesh_clear(); M = np.array(o.matrix_world); V = V @ M[:3, :3].T + M[:3, 3]; T = BVHTree.FromPolygons([Vector(v) for v in V], [f_ for f_, k in zip(F, mine) if not k])
        for j in np.where(mine)[0]:
            f_ = V[list(F[j])]; nn = Vector(np.cross(f_[1] - f_[0], f_[2] - f_[0]))
            if nn.length < 1e-12: continue
            nn.normalize(); x = Vector(f_.mean(0)); out[j] |= T.ray_cast(x, -nn, .012)[0] is not None and T.ray_cast(x + nn * .0005, nn, .05)[0] is None
    C = np.array([V0[list(f_)].mean(0) for f_ in F]); z0 = np.array([V0[lab == l, 2].min() + .20 * np.ptp(V0[lab == l, 2]) for l in shirt]); low_ = np.zeros(len(F), bool)
    for l, z in zip(shirt, z0): k = np.array([lab[f_[0]] == l for f_ in F]); low_ |= k & (C[:, 2] < z)
    hit = out & low_; near = np.zeros(len(F), bool); r_ = .010 * np.ptp(V0[:, 2]) / 1.5
    for j in np.where(mine & low_)[0]: near[j] = hit.any() and ((C[hit] - C[j]) ** 2).sum(1).min() < r_ ** 2
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[j] for j in np.where(near)[0]], context='FACES'); bm.to_mesh(me); bm.free(); me.update(); say('collar ends trimmed, faces', int(near.sum()), 'seen over the robe', int(hit.sum()), 'left alone higher up', int((out & ~low_).sum()))
if STAGE not in ('mortal', 'early') and sex == 'female': tails(outfit)
play('Idle', .3); f1 = foot(outfit); dz = f0 - f1; say('soles in the idle clip: game', round(f0, 3), 'mine', round(f1, 3), 'shift', round(dz, 3)); arm.animation_data.action = None; [setattr(p, 'matrix_basis', Matrix()) for p in arm.pose.bones]; pick([arm], arm); bpy.ops.object.mode_set(mode='EDIT'); d_ = Mi.to_3x3() @ Vector((0, 0, dz))
for b in arm.data.edit_bones: b.head = b.head + d_; b.tail = b.tail + d_
bpy.ops.object.mode_set(mode='OBJECT')
for o in GAME: o.data.transform(Matrix.Translation((0, 0, dz)), shape_keys=True)
for o in [om] + [o for o in list(O) if o not in GAME and o != arm and o not in new]: bpy.data.objects.remove(o)
bpy.ops.outliner.orphans_purge(do_recursive=True); arm.name = 'Swordsman'; bpy.ops.wm.save_as_mainfile(filepath=f'{D}/{sex}-{STAGE}-game.blend', compress=True); say('game file saved', 'clips', len([a for a in bpy.data.actions]))
