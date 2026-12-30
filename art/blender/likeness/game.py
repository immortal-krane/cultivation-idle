"""game.py <sex>: the light game figure. Decimated pieces, pictures baked from the master, hair as cards, on the game's own skeleton (same bones, same rest turns, same clips).
The master is opened, never saved. Writes the baked pieces to <sex>-baked.blend; gamerig.py puts them on the skeleton."""
import sys, json, time; from lib import *; import numpy as np, face; from mathutils import Matrix
sex = sys.argv[-1]; D = f'{OUT}/{sex}/{STAGE}'; T0 = time.time(); say = lambda *a: print('GAME', sex, round(time.time() - T0, 1), *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=f'{D}/{sex}-{STAGE}.blend'); sc = bpy.context.scene; vl = bpy.context.view_layer; fit = json.load(open(f'{D}/{sex}-fit.json')); rng = np.random.default_rng(4)
class F: pass
f = F(); f.sex = sex; f.T = np.array(fit['head']['T']); f.g = fit['head']['g']; f.info = {k: np.array(v) if k == 'eye' else v for k, v in fit['info'].items()}; f.lips = fit['lips']; f.X = lambda P: (np.asarray(P) * f.g + f.T) / 1000; fc = face.Face(f); O = bpy.data.objects; toH = lambda V: (V * 1000 - f.T) / f.g
def co(me): V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); return V.reshape(-1, 3)
def pick(objs, active): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; vl.objects.active = active
low = bpy.data.collections.new('Game'); sc.collection.children.link(low)
def light(o, tris, name=None, keep=(), group=None):
    """a decimated copy standing where the original stands"""
    st = [(m, m.show_viewport, m.show_render) for m in o.modifiers]
    for m in o.modifiers: m.show_viewport = m.name in keep
    vl.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()), preserve_all_data_layers=True, depsgraph=bpy.context.evaluated_depsgraph_get()); me.transform(o.matrix_world); src = None
    if STAGE not in ('mortal', 'early') and ('_jade' in o.name or '_bead' in o.name or '_gem' in o.name or '_pearl' in o.name):      # slivers without area at a dome's middle made the thinning eat the whole dome
        import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
    if o.name.startswith(SOLID):      # twisted plies become one solid cord; the bake brings the plies back
        from mathutils.kdtree import KDTree
        t_ = O.new('t', me); low.objects.link(t_); r_ = t_.modifiers.new('r', 'REMESH'); r_.mode = 'VOXEL'; r_.voxel_size = .0024; r_.use_smooth_shade = True; e_ = t_.modifiers.new('s', 'SMOOTH'); e_.iterations = 6; vl.update(); src = me; me = bpy.data.meshes.new_from_object(t_.evaluated_get(bpy.context.evaluated_depsgraph_get())); O.remove(t_)
    for m, a, b in st: m.show_viewport = a
    q = O.new(name or o.name + '_low', me); low.objects.link(q); [q.vertex_groups.new(name=g.name) for g in o.vertex_groups]
    if src:
        kd = KDTree(len(src.vertices)); [kd.insert(v.co, v.index) for v in src.vertices]; kd.balance(); by = {}
        for v in me.vertices:
            for g in src.vertices[kd.find(v.co)[1]].groups: by.setdefault((g.group, round(g.weight, 2)), []).append(v.index)
        [q.vertex_groups[g].add(ix, w, 'REPLACE') for (g, w), ix in by.items()]
    me.calc_loop_triangles(); n = len(me.loop_triangles)
    if n > tris:
        m = q.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n
        if group is not None: g = q.vertex_groups.new(name='keep'); w = group(co(me)).round(2); [g.add(np.where(w == v)[0].tolist(), float(v), 'REPLACE') for v in np.unique(w)]; m.vertex_group = 'keep'; m.invert_vertex_group = True; m.vertex_group_factor = 1.
        pick([q], q); bpy.ops.object.modifier_apply(modifier='d')
        if group is not None: q.vertex_groups.remove(q.vertex_groups['keep'])
    q.data.calc_loop_triangles(); return q
def rigid(o, bone='Head'): g = o.vertex_groups.new(name=bone); g.add(list(range(len(o.data.vertices))), 1., 'REPLACE'); return o
# ---- clothing
EARLY = STAGE != 'mortal'; MID = STAGE in ('mid', 'high'); HI = STAGE == 'high'; SOLID = ('hair_band',) if EARLY else ('none',); BUD = dict(belt=1600, coat_body=3800, coat_sleeves=5600, coat_band=1300, shirt_under=500, shirt_front=1700, shirt_band=900, wrist_=1100, trousers_=4000, skirt_under=1000, skirt_gore=200, skirt_back=3000, skirt_inner=1500, skirt_front=2000, clasp_jade=800, clasp_rim=300, boot_=2300, sole_=600) if EARLY else dict(belt=1600, rope_belt=10500, rope_tassels=4600, skirt_A=3400, skirt_B=1900, skirt_C=2100, trousers_=4200, wrap_body=3600, wrap_front=2200, wrap_seams=700, sleeves=5200, cuff_=1700, collar=2800, shirt_collar=1300, binding_=700, strips_=2300, shoe_stitch_=500, shoe_band_=160, shoe_piping_=900, shoe_=1100, sole_=260, hem_threads=2600)
if MID: BUD = dict(belt=1500, buckle=3200, buckle_jade=360, coat_body=3400, coat_sleeves=5000, coat_band=1500, robe_band=900, shirt_band=800, robe_under=400, robe_front=1200, shirt_under=400, shirt_front=1000, bracer_L=900, bracer_R=900, cuff_=320, cape_L=1000, cape_R=1000, cape_drops=500, tassel_=700, trousers_=3000, skirt_petti=1400, skirt_under=2600, skirt_mid=700, skirt_in=900, skirt_back=2600, skirt_front=2300, skirt_pep0=1700, skirt_pep1=1700, pendant_silver=1500, pendant_jade=300, pendant_bead=160, pendant_tassel=2400, pendant_gems=260, boot_L=2200, boot_R=2200, sole_=600)
RIDE = dict(skirt_clouds='skirt_', skirt_trim='skirt_', skirt_seam='skirt_', emb_cuffs='coat_sleeves', coat_trim_cuffs='coat_sleeves', coat_trim='coat_', coat_seams='coat_', belt_cords='belt', boot_seams_L='boot_L', boot_seams_R='boot_R', boot_stitch_L='sole_L', boot_stitch_R='sole_R') if EARLY else {}
if MID: SK, CO, BO = 'skirt_', ('coat_', 'robe_', 'shirt_'), ('boot_L', 'boot_R'); RIDE = dict(pendant_tassel_threads='pendant_tassel', tassel_L_threads='tassel_L', tassel_R_threads='tassel_R', skirt_emb=SK, skirt_trim=SK, skirt_hems=SK, skirt_seam='skirt_back', skirt_pep_trim='skirt_pep', skirt_pep_emb='skirt_pep', emb_sleeves='coat_sleeves', coat_trim_cuffs='coat_sleeves', coat_trim=CO, coat_seams=CO, emb_robe=CO, cape_trim=('cape_L', 'cape_R'), cape_emb=('cape_L', 'cape_R'), belt_trim='belt', belt_emb='belt', bracer_trim='bracer_', bracer_emb='bracer_', boot_emb=BO, boot_seams_L='boot_L', boot_seams_R='boot_R', boot_stitch_L='sole_L', boot_stitch_R='sole_R')      # stitched on in the master, painted on (colour and relief) in the light model
if HI:
    both = lambda k, *h: {f'{k}_{p}': tuple(x + p for x in h) for p in 'LR'}; BUD = dict(belt=1500, coat_body=3000, coat_sleeves=4000, robe_band=900, shirt_band=700, shirt_front=600, shirt_under=300, bracer_L=900, bracer_R=900, cuff_=300, trousers_=2200, boot_L=2100, boot_R=2100, sole_=500, buckle_jade=360)
    BUD.update(dict(buckle=4400, coat_band=1300, robe_front=1000, robe_under=300, bracer_frame_=1300, bracer_jade_=300, plate_0_=700, plate_1_=700, plate_back_=700, plate_clasp_=1200, plate_gem_=160, plate_scales_=1700, plate_rims_=1500, pendant_gold_=1000, pendant_jade_=320, pendant_sash_cord=120, pendant_sash_tassel=500, tassel_=600, skirt_under=2400, skirt_in=700, skirt_mid=700, skirt_side=500, skirt_back=2600, skirt_front=2100, skirt_sash=240, skirt_tasset=600) if sex == 'male' else
               dict(buckle=2800, buckle_jade=2200, feathers_=4000, plate_gold_=3600, plate_beads_=360, plate_pearls_=200, plate_gem_=160, plate_leaf_=320, plate_leaf_rim_=900, pendant_gold=4400, pendant_jade=1900, pendant_pearls=400, pendant_ribbon=500, skirt_main=3600, skirt_petti=2000, skirt_over_=2600, skirt_ribbon_=500, skirt_strip=300, skirt_swag=1000))
    PL = ('plate_0_', 'plate_1_', 'plate_back_'); RIDE = dict(pendant_sash_tassel_threads='pendant_sash_tassel', tassel_L_threads='tassel_L', tassel_R_threads='tassel_R', skirt_emb=SK, skirt_emb_mid='skirt_mid', skirt_emb_cloud=SK, skirt_trim=SK, skirt_hems=SK, emb_sleeves='coat_sleeves', coat_trim=CO, coat_seams=CO, coat_trim_seams=CO, emb_robe=CO, belt_trim='belt', belt_emb='belt', bracer_trim=('bracer_L', 'bracer_R'), bracer_emb=('bracer_L', 'bracer_R'), boot_emb=BO, boot_stem=BO, boot_seams_L='boot_L', boot_seams_R='boot_R', boot_stitch_L='sole_L', boot_stitch_R='sole_R', **both('plate_emb', *PL), **both('plate_trim', *PL), **both('feather_edges', 'feathers_'))
high = [o for o in O if o.type == 'MESH' and any(o.name.startswith(k) for k in BUD) and o.name[-4:] != '_low' and o.name not in RIDE]; parts = []; rides = []
def ride(o, hosts):
    """what is sewn on is shared out: every loose piece goes to the garment it lies on, wound outward from it"""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); ev = lambda x: (lambda m: (m.transform(x.matrix_world), m)[1])(bpy.data.meshes.new_from_object(x.evaluated_get(dg), depsgraph=dg)); T = [BVHTree.FromPolygons([v.co.copy() for v in m.vertices], [p.vertices[:] for p in m.polygons]) for m in map(ev, hosts)]; me = ev(o); V = co(me); E = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); lab = np.arange(len(V))
    while True:
        a = np.minimum(lab[E[:, 0]], lab[E[:, 1]]); b = lab.copy(); np.minimum.at(b, E[:, 0], a); np.minimum.at(b, E[:, 1], a); b = b[b]
        if (b == lab).all(): break
        lab = b
    F = [p.vertices[:] for p in me.polygons]; fl = lab[[q[0] for q in F]]; C = np.empty(len(F) * 3); me.polygons.foreach_get('center', C); C = C.reshape(-1, 3); N = np.empty(len(F) * 3); me.polygons.foreach_get('normal', N); N = N.reshape(-1, 3); take = [[] for _ in hosts]; own = np.zeros(len(F), int); squash = []; turn = np.zeros(len(F), bool)
    for l in np.unique(fl):
        ix = np.where(fl == l)[0]; k = ix[np.linspace(0, len(ix) - 1, min(len(ix), 240)).astype(int)]; d = [[t.find_nearest(Vector(C[i])) for i in k] for t in T]; h = int(np.argmin([np.mean([x[3] for x in y]) for y in d])); own[ix] = h; turn[ix] = np.mean([(Vector(C[i]) - x[0]).dot(Vector(N[i])) for i, x in zip(k, d[h])]) < 0
        if MID:      # padded bodies stand higher than the bake looks: they are pressed to its reach, their own shapes kept
            vx = np.where(lab == l)[0]
            if max(x[3] for x in d[h]) > .0036:
                q_ = np.array([T[h].find_nearest(Vector(v))[0][:] for v in V[vx]]); e_ = V[vx] - q_; hi = np.linalg.norm(e_, axis=1).max(); V[vx] = q_ + e_ * min(1, .0040 / hi); squash.append(round(float(hi) * 1000, 1))
    if squash: me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.update(); say(o.name, 'raised pieces pressed for the bake', len(squash), 'highest mm', max(squash))
    for h, host in enumerate(hosts):
        if not (own == h).any(): continue
        import bmesh
        m = me.copy(); bm = bmesh.new(); bm.from_mesh(m); bm.faces.ensure_lookup_table(); [bm.faces[i].normal_flip() for i in np.where(turn & (own == h))[0]]; bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.where(own != h)[0]], context='FACES'); bm.to_mesh(m); bm.free(); q = O.new(f'{o.name}__{host.name}', m); sc.collection.objects.link(q); rides.append((q, host)); say('sewn on', q.name, len(m.polygons), 'turned', int((turn & (own == h)).sum()))
    o.hide_render = True
for n_, h_ in RIDE.items():
    if n_ in O: ride(O[n_], [x for x in high if x.name.startswith(h_)])
def outward(o):
    """tubes and rolls whose surface was wound inside out are turned, or the bake looks at them from within and paints them black"""
    import bmesh
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); todo = set(bm.faces); n = 0
    while todo:
        f0 = todo.pop(); isle = [f0]; st = [f0]
        while st:
            for e_ in st.pop().edges:
                for g_ in e_.link_faces:
                    if g_ in todo: todo.discard(g_); isle.append(g_); st.append(g_)
        P = np.array([g_.calc_center_median() for g_ in isle]); N = np.array([g_.normal for g_ in isle]); A = np.array([g_.calc_area() for g_ in isle]); m_ = P.mean(0)
        if (((P - m_) * N).sum(1) * A).sum() < 0: [g_.normal_flip() for g_ in isle]; n += 1
    bm.to_mesh(me); bm.free(); me.update()
    if n: say(o.name, 'pieces turned right side out', n)
for o in high:
    if o.name.startswith(('sole_', 'clasp_', 'buckle', 'pendant_', 'tassel_', 'cape_drops') + (('plate_gold', 'plate_beads', 'plate_pearls', 'plate_gem', 'plate_clasp', 'plate_leaf_', 'plate_rims', 'bracer_frame', 'bracer_jade') if HI else ()) if EARLY else ('rope_', 'cuff_', 'strips_', 'wrap_seams', 'shoe_piping', 'shoe_stitch', 'hem_threads')): outward(o)
for o in high: b = next(v for k, v in sorted(BUD.items(), key=lambda q: -len(q[0])) if o.name.startswith(k)); parts.append(light(o, b))
if 'hair_cord' in O:
    c = O['hair_cord']; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(c.evaluated_get(dg), depsgraph=dg); me.transform(c.matrix_world); h = O.new('hair_cord_mesh', me); sc.collection.objects.link(h); high.append(h); c.hide_render = True; parts.append(rigid(light(h, 900)))
for n_, b_ in (('hair_crown', 2200), ('hair_pin', 1800), ('earrings', 600), ('earring_jade', 240)) + ((('hair_gold', 6400 if sex == 'male' else 6000), ('hair_jade', 700), ('hair_pale', 1900), ('hair_pearl', 900), ('hair_ribbon', 500)) if HI else ()):
    if n_ in O: h = O[n_]; outward(h); high.append(h); parts.append(rigid(light(h, b_)))
if 'hair_band' in O: h = O['hair_band']; high.append(h); parts.append(rigid(light(h, 700)))
def under(o, top, gap=.0026, most=.018):
    """the thin shirt band stays below the collar that covers it, wherever the light pieces cut corners"""
    from mathutils.bvhtree import BVHTree
    t = BVHTree.FromPolygons([v.co.copy() for v in top.data.vertices], [p.vertices[:] for p in top.data.polygons]); b = O['body'].data; sk = BVHTree.FromPolygons([v.co.copy() for v in b.vertices], [p.vertices[:] for p in b.polygons]); c = 0
    for v in o.data.vertices:
        n = sk.find_nearest(v.co)[1]; h = t.ray_cast(v.co - n * most, n, most * 2)
        if h[0] is not None and (v.co - h[0]).dot(n) > -gap: v.co = v.co + n * max(-most, -gap - (v.co - h[0]).dot(n)); c += 1
    o.data.update(); say(o.name, 'points put back under the collar', c, 'of', len(o.data.vertices))
nm = {h.name: p for h, p in zip(high, parts)}
def unseen(o, tops, side=.05, down=.08, floor=None):
    """cloth that always lies covered is left out of the light model, so no bend can push it through; a wide border under every edge stays"""
    from mathutils.bvhtree import BVHTree
    import bmesh
    T = [BVHTree.FromPolygons([v.co.copy() for v in t.data.vertices], [p.vertices[:] for p in t.data.polygons]) for t in tops]; bm = bmesh.new(); bm.from_mesh(o.data); gone = []; n0 = len(bm.faces)
    for f_ in bm.faces:
        if floor is not None and min(v.co.z for v in f_.verts) < floor: continue      # whole down to one height, so no torn edge shows under a hem
        c = f_.calc_center_median(); n = Vector((c.x, c.y - .03, 0)).normalized(); t = Vector((-n.y, n.x, 0))
        if all(any(b.ray_cast(q - n * .012, n, .09)[0] is not None for b in T) for q in (c, c + t * side, c - t * side, c - Vector((0, 0, down)))): gone.append(f_)
    bmesh.ops.delete(bm, geom=gone, context='FACES'); bm.to_mesh(o.data); bm.free(); o.data.update(); say(o.name, 'covered faces left out', len(gone), 'of', n0)
def layer(o, tops, gap=.0060, most=.022):
    """a skirt layer stays inside the layer worn over it, though both light pieces cut corners"""
    from mathutils.bvhtree import BVHTree
    c = 0
    for top in tops:
        t = BVHTree.FromPolygons([v.co.copy() for v in top.data.vertices], [p.vertices[:] for p in top.data.polygons])
        for v in o.data.vertices:
            n = Vector((v.co.x, v.co.y - .03, 0)).normalized(); h = t.ray_cast(v.co - n * most, n, most * 2)
            if h[0] is not None and (v.co - h[0]).dot(n) > -gap: v.co = v.co - n * min(most, gap + (v.co - h[0]).dot(n)); c += 1
    o.data.update(); say(o.name, 'points put back under the layer above', c, 'of', len(o.data.vertices))
if HI and sex == 'female':
    ov = [nm['skirt_over_L'], nm['skirt_over_R']]; layer(nm['skirt_main'], ov); [layer(nm[n_], ov, .0030) for n_ in ('skirt_stripL', 'skirt_stripR')]; layer(nm['skirt_petti'], [nm['skirt_main']] + ov, .0090); unseen(nm['skirt_petti'], [nm['skirt_main']], .08, .32, .62); under(nm['shirt_front'], nm['coat_body'], .0030, .012)
elif HI:
    fr = [nm['skirt_front_L'], nm['skirt_front_R']]; layer(nm['skirt_mid'], fr); layer(nm['skirt_side'], [nm['skirt_mid']] + fr); layer(nm['skirt_under'], [nm['skirt_mid'], nm['skirt_side'], nm['skirt_back']] + fr); layer(nm['skirt_in'], [nm['skirt_mid'], nm['skirt_side'], nm['skirt_under']] + fr); unseen(nm['skirt_under'], [nm['skirt_mid'], nm['skirt_back']] + fr, .05, .34); under(nm['robe_front'], nm['coat_body']); under(nm['shirt_front'], nm['robe_front'], .0015, .010); under(nm['shirt_front'], nm['coat_body'], .0040, .012)
elif MID:
    fr = [nm['skirt_front_L'], nm['skirt_front_R']]; layer(nm['skirt_mid'], fr); layer(nm['skirt_in'], [nm['skirt_mid'], nm['skirt_under']] + fr); layer(nm['skirt_under'], [nm['skirt_mid']] + fr); layer(nm['skirt_petti'], [nm['skirt_under'], nm['skirt_back']]); unseen(nm['skirt_under'], [nm['skirt_mid']] + fr, .05, .14); under(nm['robe_front'], nm['coat_body']); under(nm['shirt_front'], nm['robe_front'], .0015, .010); under(nm['shirt_front'], nm['coat_body'], .0040, .012)
elif EARLY:
    fr = [nm['skirt_front_L'], nm['skirt_front_R']]; layer(nm['skirt_inner'], fr); layer(nm['skirt_under'], [nm['skirt_inner']] + fr); unseen(nm['skirt_under'], [nm['skirt_inner']] + fr, .05, .14); unseen(nm['skirt_inner'], fr, .022, .05)
if MID: [under(nm['robe_band'], nm[n_]) for n_ in ('coat_band',) if n_ in nm]; under(nm['shirt_band'], nm['robe_band']); [under(nm['shirt_band'], nm[n_], .0022, .022) for n_ in ('robe_front', 'coat_body', 'coat_band') if n_ in nm]
if HI:      # and the collars never sink into the neck they lie on
    from mathutils.bvhtree import BVHTree as T_; b_ = O['body'].data; sk_ = T_.FromPolygons([v.co.copy() for v in b_.vertices], [p.vertices[:] for p in b_.polygons])
    for n_, up_ in (('shirt_under', .0016), ('shirt_front', .0022), ('shirt_band', .0036)):
        c_ = 0
        for v in nm[n_].data.vertices:
            h_ = sk_.find_nearest(v.co); d_ = (v.co - h_[0]).dot(h_[1])
            if d_ < up_: v.co = v.co + h_[1] * (up_ - d_); c_ += 1
        nm[n_].data.update(); say(n_, 'points lifted off the skin', c_, 'of', len(nm[n_].data.vertices))
if MID: pass
elif EARLY: under(nm['shirt_band'], nm['coat_band']); under(nm['shirt_front'], nm['coat_band'], .0015, .010); under(nm['shirt_front'], nm['shirt_band'], .0010, .008)
else: under(nm['shirt_collar'], nm['collar']); under(nm['wrap_front'], nm['collar'], .0015, .010)
if HI and sex == 'female':      # what hangs from her belt bends with the skirt it lies on; a small stone or bead turns as one
    from mathutils.kdtree import KDTree
    sk_ = [q for k_, q in nm.items() if k_.startswith(('skirt_main', 'skirt_over_', 'skirt_petti'))]; Ws = []
    for q in sk_:
        for v in q.data.vertices: Ws.append((v.co.copy(), {q.vertex_groups[g.group].name: g.weight for g in v.groups if g.weight > .003}))
    kd = KDTree(len(Ws)); [kd.insert(c_, i) for i, (c_, _) in enumerate(Ws)]; kd.balance()
    rb_ = co(nm['pendant_ribbon'].data); mids_ = [(rb_[s_, 0].min() + rb_[s_, 0].max(), rb_[s_]) for s_ in (rb_[:, 1] < 0, rb_[:, 1] >= 0) if s_.any()]      # the front and the back ribbon
    for k_, o in nm.items():
        if not k_.startswith('pendant_'): continue
        me = o.data; P = co(me); par = np.arange(len(P)); E_ = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E_); E_ = E_.reshape(-1, 2)
        while True:
            a_ = par[E_[:, 0]]; b_ = par[E_[:, 1]]; d_ = a_ != b_
            if not d_.any(): break
            np.minimum.at(par, np.maximum(a_, b_)[d_], np.minimum(a_, b_)[d_]); par = par[par]
        z0 = P[:, 2].max()
        for u_ in np.unique(par):
            ix_ = np.where(par == u_)[0]; small = np.ptp(P[ix_], axis=0).max() < .13; mid_ = (P[ix_].min(0) + P[ix_].max(0)) / 2; bin_ = np.round(P[ix_, 2] / .012); sets_ = [(ix_, mid_)] if small else [(ix_[bin_ == b_], np.r_[mid_[0], P[ix_[bin_ == b_], 1].mean(), b_ * .012]) for b_ in np.unique(bin_)]
            for x2_, R_ in mids_:      # ribbon, its gold edge and the stone over it all move with the ribbon's own middle line
                if R_[:, 1].mean() * mid_[1] > 0 and abs(mid_[0] - x2_ / 2) < .05: xb_ = np.round(P[ix_, 0] / .010); zb_ = np.round(P[ix_, 2] / .012); sets_ = [(ix_[(xb_ == i_) & (zb_ == j_)], np.r_[x2_ / 2 + .15 * (i_ * .010 - x2_ / 2), np.interp(j_ * .012, np.sort(R_[:, 2]), R_[np.argsort(R_[:, 2]), 1]), j_ * .012]) for i_, j_ in np.unique(np.c_[xb_, zb_], axis=0)] if not small else [(q_, np.r_[x2_ / 2, np.interp(a_[2], np.sort(R_[:, 2]), R_[np.argsort(R_[:, 2]), 1]), a_[2]]) for q_, a_ in sets_]; dn_ = np.clip((z0 - .05 - P[ix_, 2]) / .25, 0, 1) * .015 * np.sign(mid_[1]); lf_ = me.attributes.get('lift') or me.attributes.new('lift', 'FLOAT', 'POINT'); [setattr(lf_.data[int(i_)], 'value', float(d_)) for i_, d_ in zip(ix_, dn_)]      # hung a little clear of the cloth once the bake is done: moved before, the bake missed it and it came out black
            for idx_, at_ in sets_:
                near = kd.find_n(Vector(at_), 24); w_ = {}; tot = sum(1 / (d + .02) for _, _, d in near)
                for _, i, d in near:
                    for g, x in Ws[i][1].items(): w_[g] = w_.get(g, 0) + x / (d + .02) / tot
                L_ = [int(i) for i in idx_]; [g.remove(L_) for g in o.vertex_groups]; s_ = sum(w_.values())
                for g, x in w_.items(): (o.vertex_groups.get(g) or o.vertex_groups.new(name=g)).add(L_, x / s_, 'REPLACE')
        say(k_, 'hangs on the skirt', len(P), 'points,', len(np.unique(par)), 'pieces')
def charts(o, idx):
    """each piece keeps its own flat pattern; loose threads too small to paint share one plain patch of the piece's colour"""
    me = o.data; E = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); lab = np.arange(len(me.vertices))
    while True:
        a = np.minimum(lab[E[:, 0]], lab[E[:, 1]]); b = lab.copy(); np.minimum.at(b, E[:, 0], a); np.minimum.at(b, E[:, 1], a); b = b[b]
        if (b == lab).all(): break
        lab = b
    V = co(me); u, k = np.unique(lab, return_inverse=True); lo_, hi_ = np.full((len(u), 3), 9.), np.full((len(u), 3), -9.); np.minimum.at(lo_, k, V); np.maximum.at(hi_, k, V); L = np.empty(len(me.polygons), int); me.polygons.foreach_get('loop_start', L); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); num = np.bincount(k); tiny = (np.linalg.norm(hi_ - lo_, axis=1) < .035) | (num < 40) if o.name.startswith(('hem_', 'rope_tassels', 'shoe_stitch', 'tassel_', 'pendant_tassel', 'pendant_sash_tassel')) else np.zeros(len(u), bool)
    me.attributes.new('tiny', 'INT', 'FACE').data.foreach_set('value', np.where(tiny[k[vi[L]]], idx + 1, 0).astype(np.int32)); c = [x for x in me.materials[0].node_tree.nodes if x.type == 'MIX'] if me.materials else []; return (np.array(c[0].inputs[6].default_value[:3]) + np.array(c[0].inputs[7].default_value[:3])) / 2 if c else np.array([.1, .07, .05])
for o in parts:
    if not o.data.uv_layers:
        pick([o], o); u_ = o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(80), island_margin=.002); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.uv_layers[0].name = 'UVMap'
PLAIN = [charts(o, i) for i, o in enumerate(parts)]; [o.data.attributes.new('slot', 'INT', 'POINT').data.foreach_set('value', np.full(len(o.data.vertices), i, np.int32)) for i, o in enumerate(parts)]
pick(parts, parts[0]); bpy.ops.object.join(); outfit = parts[0]; outfit.name = outfit.data.name = 'outfit_' + STAGE
for a in [a.name for a in outfit.data.attributes if a.name in ('shade', 'worn')]: outfit.data.attributes.remove(outfit.data.attributes[a])
# ---- body, mouth
body = O['body']; r = fc.r; k = fc.k
def fine(V):
    H = toH(V); x = np.abs(H[:, 0]); s = face.ss; e = 1 - s(14, 30, np.hypot(x - fc.ex, H[:, 2] * 1.3)); m = 1 - s(16, 40, np.hypot(x * .8, (H[:, 2] - fc.cz) * 1.4)); fr = 1 - s(-8, 20, H[:, 1]); face_ = (1 - s(60, 85, x)) * (H[:, 2] > fc.men[1] - 12) * (H[:, 2] < 60); hand = s(.31, .355, np.abs(V[:, 0])) * (V[:, 2] < 1.2); return np.clip(np.maximum(np.maximum(np.maximum(e, m) * .97, face_ * .75) * fr, hand * .62) + .12, 0, 1)
bl = light(body, 25000, 'body_low', ('hide under clothes',), fine); ml = [rigid(light(O[n], b)) for n, b in (('teeth', 2200), ('gums', 700), ('tongue', 300))]
def expr(o, lower=None):
    V = co(o.data); H = toH(V); N = np.empty(len(V) * 3); o.data.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); hd = face.ss(fc.men[1] - 60, fc.men[1] - 30, H[:, 2]) * (np.abs(H[:, 0]) < 110); return {n: v * hd[:, None] for n, v in fc.deltas(H, N).items()}
def clear(o):
    if o.data.shape_keys: o.shape_key_clear()
face.keys(bl, f, expr(bl))
for o, h in zip(ml, ('teeth', 'gums', 'tongue')):
    src = O[h].data; A = co(src); B = np.empty(len(A) * 3); src.shape_keys.key_blocks['Jaw_Open'].data.foreach_get('co', B); A0 = A; dl = (B.reshape(-1, 3) - A) * 1000 / f.g; V = co(o.data); near = np.array([np.argmin(((A0 - v) ** 2).sum(1)) for v in V]); face.keys(o, f, dict(Jaw_Open=dl[near]))
def unwrap(o, sel=None, name='atlas'):
    pick([o], o); u = o.data.uv_layers.new(name=name); o.data.uv_layers.active = u; u.active_render = True; p = np.ones(len(o.data.polygons), bool) if sel is None else sel; o.data.polygons.foreach_set('select', p); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0025, area_weight=0., correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); return o.data.uv_layers[name]
def loops(u): a = np.empty(len(u.data) * 2); u.data.foreach_get('uv', a); return a.reshape(-1, 2)
me = bl.data; old = loops(me.uv_layers[0]); ls = np.empty(len(me.polygons), int); lt = ls.copy(); me.polygons.foreach_get('loop_start', ls); me.polygons.foreach_get('loop_total', lt); pid = np.repeat(np.arange(len(ls)), lt); mid = np.stack([np.bincount(pid, old[:, i]) / lt for i in (0, 1)], 1); isH = (mid[:, 0] < 1) & (mid[:, 1] > 2) & (mid[:, 1] < 3); u = unwrap(bl, ~isH); a = loops(u); hl = isH[pid]; q = old[hl] - old[hl].min(0); q *= .70 / q.max(0).max(); a[hl] = q + .004; b = a[~hl]; b = (b - b.min(0)) / np.ptp(b, 0).max(); a[~hl] = b * [.284, .284] + [.713, .003]; u.data.foreach_set('uv', a.ravel()); say('head picture covers', q.max(0).round(2), 'faces', int(isH.sum()), 'of', len(isH))
for n, o in enumerate(ml): u = unwrap(o); a = loops(u); u.data.foreach_set('uv', (a * .13 + [.72 + (n % 2) * .14, .32 + (n // 2) * .14]).ravel())
for o in [bl] + ml:
    for n in [x.name for x in o.data.uv_layers if x.name != 'atlas']: o.data.uv_layers.remove(o.data.uv_layers[n])
    for n in [x.name for x in o.data.attributes if x.name in ('uvf', 'uvp', 'wf', 'wp', 'lip', 'lidrim', 'hairline', 'arm')]: o.data.attributes.remove(o.data.attributes[n])
bh = [body, O['teeth'], O['gums'], O['tongue'], O['brows']]; pick([bl] + ml, bl); bpy.ops.object.join(); bl.name = bl.data.name = 'body'; bl.name = 'player_body'
tiny = np.empty(len(outfit.data.polygons), np.int32); outfit.data.attributes['tiny'].data.foreach_get('value', tiny); a = loops(outfit.data.uv_layers['UVMap']); u = outfit.data.uv_layers.new(name='atlas'); u.data.foreach_set('uv', a.ravel()); outfit.data.uv_layers.active = u; u.active_render = True; outfit.data.polygons.foreach_set('select', tiny == 0); pick([outfit], outfit); sc.tool_settings.use_uv_select_sync = False
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0015, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); u = outfit.data.uv_layers['atlas']; a = loops(u); lt = np.empty(len(tiny), int); outfit.data.polygons.foreach_get('loop_total', lt); tl = np.repeat(tiny, lt); big = tl == 0; say('patterns lie in', a[big].min(0).round(3), a[big].max(0).round(3), 'plain threads', int((~big).sum() / 3)); a[big] *= .985 / max(1, a[big].max()); w_ = 1 / 64; a[~big] = np.c_[(tl[~big] - .5) * w_, np.full((~big).sum(), .9925)] + rng.uniform(-.001, .001, ((~big).sum(), 2)); u.data.foreach_set('uv', a.ravel()); outfit.data.attributes.remove(outfit.data.attributes['tiny']); [outfit.data.uv_layers.remove(outfit.data.uv_layers[n]) for n in [x.name for x in outfit.data.uv_layers if x.name != 'atlas']]; say('pieces ready', 'outfit', len(outfit.data.loop_triangles), 'body', len(bl.data.loop_triangles))
# ---- pictures
def picture(name, size, data): i = bpy.data.images.new(name, size, size, alpha=False); i.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return i
def material(name, col, nor, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = .35; c = t.nodes.new('ShaderNodeTexImage'); c.image = col; t.links.new(c.outputs[0], p.inputs['Base Color']); n = t.nodes.new('ShaderNodeTexImage'); n.image = nor
    if nor: q = t.nodes.new('ShaderNodeNormalMap'); t.links.new(n.outputs[0], q.inputs['Color']); t.links.new(q.outputs[0], p.inputs['Normal'])
    m.use_backface_culling = False; return m, c, n
def glow(mats, on):
    """show each material's plain colour only, for the colour picture"""
    for m in mats:
        t = m.node_tree; out = next(x for x in t.nodes if x.type == 'OUTPUT_MATERIAL'); p = next(x for x in t.nodes if x.type == 'BSDF_PRINCIPLED')
        if on:
            e = t.nodes.new('ShaderNodeEmission'); e.name = 'glow'; b = p.inputs['Base Color']
            if b.is_linked: t.links.new(b.links[0].from_socket, e.inputs[0])
            else: e.inputs[0].default_value = b.default_value
            t.links.new(e.outputs[0], out.inputs[0])
        else: t.nodes.remove(t.nodes['glow']); t.links.new(p.outputs[0], out.inputs[0])
def mend(i):
    """rays that found nothing left black: filled from the paint around them"""
    w, h = i.size; A = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(A); A = A.reshape(h, w, 4); bad = A[..., :3].max(2) < .0008; n0 = bad.mean()
    for _ in range(40):
        if not bad.any(): break
        S_, C_ = np.zeros((h, w, 3)), np.zeros((h, w, 1)); g = ~bad[..., None]
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): S_ += np.roll(A[..., :3] * g, (dy, dx), (0, 1)); C_ += np.roll(g, (dy, dx), (0, 1))
        new = bad & (C_[..., 0] > 0); A[new, :3] = (S_ / C_.clip(1))[new]; bad = bad & ~new
    A[bad, :3] = np.median(A[~bad][:, :3], 0); i.pixels.foreach_set(A.ravel()); i.update(); say('empty paint filled', round(float(n0) * 100, 1), '% (gutters included)')
QUICK = bool(__import__('os').environ.get('QUICK'))      # a rough bake, to look at shapes only
def bake(lowo, highs, name, size, rough, reach):
    if QUICK: size = 1024
    col, nor = picture(name + '_colour', size, False), picture(name + '_normal', size, True); m, c, n = material(name, col, nor, rough); lowo.data.materials.clear(); lowo.data.materials.append(m); lowo.data.polygons.foreach_set('material_index', np.zeros(len(lowo.data.polygons), np.int32))
    for o in sc.objects: o.hide_render = o not in highs and o != lowo
    pick(highs + [lowo], lowo); mats = {s.material for o in highs for s in o.material_slots}; [setattr(x.inputs['Strength'], 'default_value', .12) for q in mats for x in q.node_tree.nodes if x.type == 'BUMP' and x.inputs['Distance'].default_value < .001]; t = m.node_tree; B = dict(use_selected_to_active=True, cage_extrusion=reach, max_ray_distance=reach * 2.2, margin=6, use_clear=True); lk = [l for l in t.links if l.to_node.type == 'NORMAL_MAP' or l.from_node.type == 'NORMAL_MAP']
    sc.cycles.samples = 2 if QUICK else 24; glow(mats, True); t.nodes.active = c; bpy.ops.object.bake(type='EMIT', **B); glow(mats, False); mend(col); sc.cycles.samples = 2 if QUICK else 12; t.nodes.active = n; bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', **B); say('baked', name); return m
gpu(sc, 4); sc.cycles.use_denoising = False
for q in {s.material for o in high for s in o.material_slots if s.material}:      # a crease is shaded by its own cloth only, never by the light copy standing in the same place
    for x in q.node_tree.nodes:
        if x.type == 'AMBIENT_OCCLUSION': x.only_local = True
for o in high + bh:
    for md in o.modifiers:
        if md.type == 'ARMATURE': md.show_render = False
# every garment is baked standing by itself, so no ray can catch the piece above or below it
assert len(high) == len(parts); at = lambda i: np.array([(i % 7 - 3) * 2.5, (i // 7 - 2) * 2.5, 0]); sl = np.empty(len(outfit.data.vertices), np.int32); outfit.data.attributes['slot'].data.foreach_get('value', sl); home = co(outfit.data); stand = [o.matrix_world.copy() for o in high]
outfit.data.vertices.foreach_set('co', (home + np.array([at(i) for i in range(len(high))])[sl]).astype(np.float32).ravel()); outfit.data.update()
for i, o in enumerate(high): o.matrix_world = Matrix.Translation(at(i)) @ stand[i]
for q, h in rides: q.matrix_world = Matrix.Translation(at(high.index(h)))
vl.update()
def one(objs):
    """all garments as one object: the baker makes a full pass per object, 45 of them took six minutes"""
    for o in objs:
        for m in o.modifiers:
            if m.type == 'SUBSURF': m.levels = m.render_levels
    vl.update(); dg = bpy.context.evaluated_depsgraph_get(); C_ = []
    for o in objs: m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); m.transform(o.matrix_world); [setattr(m.uv_layers[0], 'name', 'UVMap') for _ in (1,) if m.uv_layers]; q = O.new('one', m); sc.collection.objects.link(q); C_.append(q)
    pick(C_, C_[0]); bpy.ops.object.join(); say('garments joined for the bake', len(objs), 'triangles', sum(len(p.vertices) - 2 for p in C_[0].data.polygons)); return C_[0]
bake(outfit, [one(high + [q for q, _ in rides])] if EARLY else high, 'outfit', 2048, .92, .0060)
if EARLY:      # leather and jade shine more than cloth: the same pictures under a second, smoother material
    sm_ = np.array([h.name.startswith(('boot_', 'sole_', 'clasp_', 'buckle_jade', 'pendant_jade', 'pendant_gems', 'pendant_bead', 'earring_jade', 'pendant_pearls', 'hair_jade', 'hair_pale', 'hair_pearl', 'bracer_jade', 'plate_gem', 'plate_pearls', 'plate_scales_') + (('plate_leaf_L', 'plate_leaf_R') if HI else ())) + 2 * (h.name in ('buckle', 'pendant_silver', 'hair_crown', 'hair_pin', 'earrings', 'hair_gold', 'pendant_gold') or h.name.startswith(('plate_gold', 'plate_beads', 'plate_rims', 'plate_clasp', 'plate_leaf_rim', 'pendant_gold', 'bracer_frame'))) for h in high])[sl]; fv = np.empty(len(outfit.data.polygons), int); outfit.data.polygons.foreach_get('loop_start', fv); vi_ = np.empty(len(outfit.data.loops), int); outfit.data.loops.foreach_get('vertex_index', vi_); m2_ = outfit.data.materials[0].copy(); m2_.name = 'outfit_smooth'; m2_.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .46; outfit.data.materials.append(m2_)
    if MID: m3_ = m2_.copy(); m3_.name = 'outfit_gold' if HI else 'outfit_silver'; p3 = m3_.node_tree.nodes['Principled BSDF']; p3.inputs['Metallic'].default_value = .72 if HI else 1.; p3.inputs['Roughness'].default_value = .42 if HI else .36; gild_ = HI and m3_.node_tree; outfit.data.materials.append(m3_)
    outfit.data.polygons.foreach_set('material_index', sm_[vi_[fv]].astype(np.int32))
    if HI:      # the painted gold came out paler and yellower than the master's: a plain factor over the picture, which the web file keeps
        mx_ = gild_.nodes.new('ShaderNodeMix'); mx_.data_type = 'RGBA'; mx_.blend_type = 'MULTIPLY'; mx_.inputs[0].default_value = 1.; l_ = p3.inputs['Base Color'].links[0]; gild_.links.new(l_.from_socket, mx_.inputs[6]); mx_.inputs[7].default_value = (.82, .66, .60, 1); gild_.links.new(mx_.outputs[2], p3.inputs['Base Color'])
if 'lift' in outfit.data.attributes: lift_ = np.empty(len(home), np.float32); outfit.data.attributes['lift'].data.foreach_get('value', lift_); home[:, 1] += lift_; say('hung clear of the skirt', int((np.abs(lift_) > .001).sum()), 'points, most mm', round(float(np.abs(lift_).max()) * 1000, 1)); outfit.data.attributes.remove(outfit.data.attributes['lift'])
outfit.data.vertices.foreach_set('co', home.astype(np.float32).ravel()); outfit.data.attributes.remove(outfit.data.attributes['slot']); outfit.data.update()
for o, m_ in zip(high, stand): o.matrix_world = m_
vl.update()
for nm_, flat in (('outfit_colour', False), ('outfit_normal', True)):
    i = bpy.data.images[nm_]; w = i.size[0]; A = np.empty(w * w * 4, np.float32); i.pixels.foreach_get(A); A = A.reshape(w, w, 4); y0 = int(.987 * w); A[y0:, :, :3] = (.5, .5, 1)
    if not flat:
        for k, c in enumerate(PLAIN): A[y0:, int(k * w / 64):int((k + 1) * w / 64), :3] = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    i.pixels.foreach_set(A.ravel()); i.update()
bake(bl, bh, 'skin', 2048, .52, .0030)
# ---- eyes
def eye_uv(me, M=None):
    V = co(me) if M is None else co(me) @ np.array(M)[:3, :3].T + np.array(M)[:3, 3]; c = f.X([fc.ex * np.sign(V[:, 0].mean()), 0, 0]); d = V - c; d /= np.linalg.norm(d, axis=1, keepdims=True); t = np.arccos(np.clip(-d[:, 1], -1, 1)) / math.pi * .49; q = d[:, [0, 2]]; q = q / np.linalg.norm(q, axis=1, keepdims=True).clip(1e-6); return .5 + q * t[:, None]
eyes = []
hi = O['eye.L']; uvl = hi.data.uv_layers.new(name='front'); vi = np.empty(len(hi.data.loops), int); hi.data.loops.foreach_get('vertex_index', vi); uv = eye_uv(hi.data, hi.matrix_world); uvl.data.foreach_set('uv', uv[vi].ravel()); hi.data.uv_layers.active = uvl; ei = picture('eye_colour', 1024, False); em, c, _ = material('eye_game', ei, None, .08); em.node_tree.nodes.remove(_)
mt = hi.data.materials[0]; tx = mt.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = ei; mt.node_tree.nodes.active = tx
for o in sc.objects: o.hide_render = o != hi
kinds = {x.type for x in mt.node_tree.nodes}; say('eye nodes', sorted(kinds)); pick([hi], hi); glow([mt], True); sc.cycles.samples = 4; bpy.ops.object.bake(type='EMIT', margin=4, use_selected_to_active=False); glow([mt], False)
for s in 'LR':
    q = light(O['eye.' + s], 900); m2 = q.data; uvl = m2.uv_layers.new(name='atlas'); vi = np.empty(len(m2.loops), int); m2.loops.foreach_get('vertex_index', vi); uv = eye_uv(m2); uvl.data.foreach_set('uv', uv[vi].ravel()); [m2.uv_layers.remove(m2.uv_layers[n]) for n in [x.name for x in m2.uv_layers if x.name != 'atlas']]; m2.materials.clear(); m2.materials.append(em); eyes.append(rigid(q))
pick(eyes, eyes[0]); bpy.ops.object.join(); eyes = eyes[0]; eyes.name = eyes.data.name = 'eyes'
# ---- hair cards
def hairs(o):
    d = o.data; n = len(d.curves); K = len(d.points) // n; P = np.empty(n * K * 3); d.attributes['position'].data.foreach_get('vector', P); return P.reshape(n, K, 3)
def card_picture():
    w = 512; A = np.zeros((w, w)); C = np.zeros((w, w)); r_ = np.random.default_rng(9); y = np.arange(w)
    for c in range(4):
        for i in range(150 if c < 3 else 34):
            x0 = c * 128 + 64 + r_.normal(0, 25 if c < 3 else 13); amp = r_.normal(0, 3.5, 2); x = x0 + amp[0] * np.sin(y / w * 3 + r_.random() * 6) + amp[1] * np.sin(y / w * 7 + r_.random() * 6) + (x0 - c * 128 - 64) * -.25 * (y / w) ** 2; end = w * min(1, r_.uniform(.55, 1.25)); st_ = r_.uniform(0, 1) ** 2 * 55; wd = r_.uniform(.7, 1.5); v = r_.uniform(.45, 1.25)
            for dx in range(-3, 4): xi = np.floor(x).astype(int) + dx; al = np.clip(1.25 - np.abs(xi - x) / wd, 0, 1) * np.clip((end - y) / 40, 0, 1) * np.clip((y - st_) / 14 + .2, 0, 1); ok = (xi >= c * 128 + 2) & (xi < c * 128 + 126); yy = y[ok]; xx = xi[ok]; a = al[ok]; up = a > A[yy, xx] * .8; C[yy[up], xx[up]] = v; A[yy, xx] = np.maximum(A[yy, xx], a)
    b = np.array([.0066, .0050, .0042] if HI and sex == 'male' else [.0095, .0070, .0058]); L = np.where(C > 0, C, .8)[..., None] * b; S = np.where(L <= .0031308, L * 12.92, 1.055 * L ** (1 / 2.4) - .055); i = bpy.data.images.new('hair_colour', w, w, alpha=True); i.pixels.foreach_set(np.dstack([S, A])[::-1].astype(np.float32).ravel()); i.update(); i.pack(); return i
def cards(P, width, seg, kind, centre, tw=0.):
    n, K, _ = P.shape; s = np.linspace(0, K - 1, seg + 1); i = np.minimum(s.astype(int), K - 2); u = (s - i)[None, :, None]; Q = P[:, i] * (1 - u) + P[:, i + 1] * u; t = np.gradient(Q, axis=1); t /= np.linalg.norm(t, axis=2, keepdims=True).clip(1e-9); o_ = Q - centre; o_ /= np.linalg.norm(o_, axis=2, keepdims=True); w = np.cross(t, o_); w /= np.linalg.norm(w, axis=2, keepdims=True).clip(1e-6); ang = rng.normal(0, tw, (n, 1, 1)); w = w * np.cos(ang) + o_ * np.sin(ang)
    v = np.linspace(0, 1, seg + 1); wd = np.broadcast_to(np.asarray(width).reshape(-1, 1), (n, 1)) * (.72 + .28 * np.sin(np.pi * np.clip(v * 1.1, 0, 1)))[None]; V = np.stack([Q - w * wd[..., None] / 2, Q + w * wd[..., None] / 2], 2); c = rng.integers(0, 3, n) if kind == 0 else np.full(n, 3); fl = rng.random(n) < .5; U = np.empty((n, seg + 1, 2, 2)); U[..., 0, 0] = (c / 4 + np.where(fl, .245, .005))[:, None]; U[..., 1, 0] = (c / 4 + np.where(fl, .005, .245))[:, None]; U[..., 1] = (1 - v * .985)[None, :, None]; ix = np.arange(n * (seg + 1) * 2).reshape(n, seg + 1, 2); Fc = np.stack([ix[:, :-1, 0], ix[:, :-1, 1], ix[:, 1:, 1], ix[:, 1:, 0]], -1).reshape(-1, 4); return V.reshape(-1, 3), U.reshape(-1, 2), Fc, np.repeat(o_, 2, 1).reshape(-1, 3) if False else np.repeat(o_[:, :, None], 2, 2).reshape(-1, 3)
def clear(Q, gap=.016, below=1.60):
    """the long hair hangs behind the cape and the belt, with room for the shoulders to move"""
    from mathutils.bvhtree import BVHTree
    t = BVHTree.FromPolygons([v.co.copy() for v in outfit.data.vertices], [p.vertices[:] for p in outfit.data.polygons]); Q = Q.copy(); up = np.zeros(Q.shape[:2])
    for i, j in np.argwhere((Q[..., 2] < below) & (Q[..., 1] > -.02)):
        h = t.ray_cast(Vector((Q[i, j, 0], 1., Q[i, j, 2])), Vector((0, -1, 0)))
        if h[0] is not None: up[i, j] = max(0, h[0].y + gap + (.030 if sex == 'male' else .012) * float(np.interp(Q[i, j, 2], [1.12, 1.24, 1.46, 1.56], [0, 1, 1, .2])) - Q[i, j, 1])
    for _ in range(2): up[:, 1:-1] = np.maximum(up[:, 1:-1], (up[:, :-2] + 2 * up[:, 1:-1] + up[:, 2:]) / 4)
    Q[..., 1] += up; say('hair points moved out of the cape', int((up > 1e-4).sum()), 'of', up.size, 'most mm', round(up.max() * 1000, 1)); return Q
def falling(P, width, seg):
    """the long loose hair: cards that face away from the body all the way down"""
    v, u_, q, n = cards(P * [1, 1, 0] + [0, 0, 1], width, seg, 0, np.array([0, -.02, 1.]), .10); Q = P[:, np.linspace(0, P.shape[1] - 1, seg + 1).round().astype(int)]; k = np.linspace(0, P.shape[1] - 1, seg + 1); i = np.minimum(k.astype(int), P.shape[1] - 2); f_ = (k - i)[None, :, None]; Q = clear(P[:, i] * (1 - f_) + P[:, i + 1] * f_); o_ = Q - np.array([0, -.02, 0]); o_[..., 2] = 0; o_ /= np.linalg.norm(o_, axis=2, keepdims=True); w = np.stack([-o_[..., 1], o_[..., 0], 0 * o_[..., 0]], -1); v_ = np.linspace(0, 1, seg + 1); wd = np.asarray(width).reshape(-1, 1) * (.75 + .25 * np.sin(np.pi * np.clip(v_ * 1.1, 0, 1)))[None]; an = rng.normal(0, .16, (len(P), 1, 1)); w = w * np.cos(an) + o_ * np.sin(an); V_ = np.stack([Q - w * wd[..., None] / 2, Q + w * wd[..., None] / 2], 2).reshape(-1, 3); N_ = np.repeat(o_[:, :, None], 2, 2).reshape(-1, 3); q = np.array(q); t_ = (np.cross(V_[q[:, 1]] - V_[q[:, 0]], V_[q[:, 2]] - V_[q[:, 0]]) * N_[q].mean(1)).sum(1) < 0; q[t_] = q[t_][:, ::-1]; say('long hair cards turned to face out', int(t_.sum()), 'of', len(q)); return V_, u_, q, N_
def spread(P, m):
    """roots picked far apart from each other"""
    R = P[:, 0]; R = R[:, :] ; c = rng.integers(len(R)); d = np.full(len(R), 9.); out = []
    for _ in range(m): out.append(c); d = np.minimum(d, ((R - R[c]) ** 2).sum(1)); c = int(d.argmax())
    return np.array(out)
main, bun, loose = (hairs(O[n]) for n in ('hair_main', 'hair_bun', 'hair_loose')); C0 = f.X([0, 90 if sex == 'male' else 85, 20]); bc = bun.reshape(-1, 3).mean(0); sets = [cards(main[spread(main, 720)], rng.uniform(.013, .019, 720), 9, 0, C0, .12), cards(main[spread(main[::-1], 160)], .008, 9, 3, C0, .2)] + ([] if STAGE in ('early', 'high') and sex == 'female' else [cards(bun[rng.choice(len(bun), 700 if MID and sex == 'female' else 330, replace=False)], .011 if MID and sex == 'female' else .013, 7, 0, bc, .3)])
big = np.linalg.norm(loose[:, -1] - loose[:, 0], axis=1); lo = loose[np.argsort(-big)[:int((big > .045).sum())]]; sets.append(cards(lo[rng.choice(len(lo), min(150, len(lo)), replace=False)], .0055, 8, 3, C0, .5))
if 'hair_plaits' in O and MID: pl_ = hairs(O['hair_plaits']); sets.append(cards(pl_[rng.choice(len(pl_), 420, replace=False)], .009, 8, 0, C0, .25))
nl0 = nl1 = sum(len(q[0]) for q in sets)
if 'hair_long' in O: lg = hairs(O['hair_long']); sets.append(falling(lg[spread(lg[:, ::-1], 400)], rng.uniform(.019, .027, 400), 13)); sets.append(falling(lg[rng.choice(len(lg), 400, replace=False)], rng.uniform(.012, .018, 400), 13)); nl1 = nl0 + sum(len(q[0]) for q in sets[-2:])
V, U, Fq, N, b = [], [], [], [], 0
for v, u_, q, n in sets: V.append(v); U.append(u_); Fq.append(q + b); N.append(n); b += len(v)
V, U, Fq, N = map(np.concatenate, (V, U, Fq, N)); me = bpy.data.meshes.new('hair_' + STAGE); me.from_pydata(V.tolist(), [], Fq.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(Fq), bool)); me.uv_layers.new(name='atlas').data.foreach_set('uv', U[Fq.ravel()].ravel()); me.normals_split_custom_set_from_vertices(N.tolist()); hair = O.new('hair_' + STAGE, me); low.objects.link(hair); rigid(hair)
if nl1 > nl0:      # below the nape the long hair goes with the back, not with every turn of the head
    J_ = fit['joints']; zs_ = [J_['Head'][2], J_['Neck'][2], J_['Spine2'][2], J_['Spine1'][2]]; z_ = V[nl0:nl1, 2]; g_ = {n: hair.vertex_groups.get(n) or hair.vertex_groups.new(name=n) for n in ('Head', 'Neck', 'Spine2', 'Spine1')}; e_ = np.array([zs_[0] - .02, zs_[1] - .03, zs_[2] - .02, zs_[3] - .06]); t_ = np.interp(-z_, -e_, [0, 1, 2, 3]); g_['Head'].remove(list(range(nl0, nl1)))
    for i_, n_ in enumerate(('Head', 'Neck', 'Spine2', 'Spine1')): w_ = np.clip(1 - np.abs(t_ - i_), 0, 1).round(2); [g_[n_].add((nl0 + np.where(w_ == v_)[0]).tolist(), float(v_), 'REPLACE') for v_ in np.unique(w_) if v_ > 0]
hm, c, n = material('hair_cards', card_picture(), None, .42); t = hm.node_tree; t.nodes.remove(n); mth = t.nodes.new('ShaderNodeMath'); mth.operation = 'GREATER_THAN'; mth.inputs[1].default_value = .34; t.links.new(c.outputs[1], mth.inputs[0]); t.links.new(mth.outputs[0], t.nodes['Principled BSDF'].inputs['Alpha']); me.materials.append(hm)
if STAGE in ('early', 'high') and sex == 'female':      # her plaits as real twisted cords, covered with the same painted hair
    Z = np.load(f'{D}/{sex}-plies.npz'); V, U, Fq, N, b = [], [], [], [], 0; em_ = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)
    for key_ in Z.files:
        A = Z[key_]
        if key_ == 'dome': tie_, a1, a2, ax_ = A; lo_, la_ = np.meshgrid(np.linspace(0, 2 * np.pi, 21), np.linspace(-.3, 1.55, 7), indexing='ij'); Pn = tie_ + (np.cos(la_) * np.cos(lo_))[..., None] * a1 + (np.cos(la_) * np.sin(lo_))[..., None] * a2 + np.sin(la_)[..., None] * ax_; No = Pn - tie_; uu, vv = lo_ / 6.2832, la_ * .2 + .3; r_ = 0
        else:
            big_ = key_.startswith('bun'); m_ = 104 if big_ else 34; sd_ = 8 if big_ else 6; ix = np.linspace(0, A.shape[1] - 1, m_).round().astype(int); P_, S_, W_ = A[:, ix]; an = np.linspace(0, 2 * np.pi, sd_ + 1); fat = np.ones(m_); fat[[0, -1]] = .25; Pn = P_[:, None] + (S_[:, None] * np.cos(an)[None, :, None] + W_[:, None] * np.sin(an)[None, :, None]) * fat[:, None, None] * 1.02; No = S_[:, None] * np.cos(an)[None, :, None] / (np.linalg.norm(S_, axis=1) ** 2)[:, None, None] + W_[:, None] * np.sin(an)[None, :, None] / (np.linalg.norm(W_, axis=1) ** 2)[:, None, None]; uu = np.broadcast_to(np.abs(an / np.pi - 1)[None], Pn.shape[:2]); q_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P_, axis=0), axis=1))]; vv = np.broadcast_to((np.abs(q_ / (.05 if big_ else .03) % 2 - 1))[:, None], Pn.shape[:2])
        g_ = Pn.shape; i_ = np.arange(g_[0] * g_[1]).reshape(g_[:2]); f_ = np.stack([i_[:-1, :-1], i_[:-1, 1:], i_[1:, 1:], i_[1:, :-1]], -1).reshape(-1, 4); V.append(Pn.reshape(-1, 3)); N.append((No / np.linalg.norm(No, axis=-1, keepdims=True)).reshape(-1, 3)); U.append(np.stack([.03 + .19 * uu, .42 + .42 * np.clip(vv, 0, 1)], -1).reshape(-1, 2)); Fq.append(f_ + b); b += len(V[-1])
    V, U, Fq, N = map(np.concatenate, (V, U, Fq, N)); fn = np.cross(V[Fq[:, 1]] - V[Fq[:, 0]], V[Fq[:, 3]] - V[Fq[:, 0]]); w_ = (fn * N[Fq].mean(1)).sum(1) < 0; Fq[w_] = Fq[w_][:, ::-1]; mb = bpy.data.meshes.new('plaits'); mb.from_pydata(V.tolist(), [], Fq.tolist()); mb.polygons.foreach_set('use_smooth', np.ones(len(Fq), bool)); mb.uv_layers.new(name='atlas').data.foreach_set('uv', U[Fq.ravel()].ravel()); mb.normals_split_custom_set_from_vertices(N.tolist()); pb = O.new('plaits', mb); low.objects.link(pb); rigid(pb); ms, c, n = material('hair_solid', bpy.data.images['hair_colour'], None, .42); ms.node_tree.nodes.remove(n); mb.materials.append(ms); n0 = len(hair.data.polygons); pick([hair, pb], hair); bpy.ops.object.join(); say('plaits', len(Fq) * 2, 'triangles')
# brows and lashes: a share of the master's own hairs, as flat blades with the same expressions
def blades(o, nh, K, share, fat, rng):
    V = co(o.data).reshape(nh, K, 3, 3); B = [np.empty(nh * K * 9) for _ in face.NAMES]; [o.data.shape_keys.key_blocks[n].data.foreach_get('co', b) for n, b in zip(face.NAMES, B)]; i = np.sort(rng.choice(nh, int(nh * share), replace=False)); s = [0, 2, 5, K - 1]; c = V[i][:, s].mean(2); w = np.repeat(np.cross(c[:, -1] - c[:, 0], [0, -1, .2])[:, None], 4, 1); w /= np.linalg.norm(w, axis=2, keepdims=True).clip(1e-9); h = fat * np.array([1, .9, .6, .12])[None, :, None]; P = np.stack([c - w * h, c + w * h], 2).reshape(-1, 3); d = {n: np.repeat((b.reshape(nh, K, 3, 3)[i][:, s].mean(2) - c)[:, :, None], 2, 2).reshape(-1, 3) * 1000 / f.g for n, b in zip(face.NAMES, B)}; ix = np.arange(len(i) * 8).reshape(-1, 4, 2); return P, np.stack([ix[:, :-1, 0], ix[:, :-1, 1], ix[:, 1:, 1], ix[:, 1:, 0]], -1).reshape(-1, 4), d
P1, F1, d1 = blades(O['brows'], fit['strands']['brows'], 8, .30, .00016, rng); P2, F2, d2 = blades(O['lashes'], fit['strands']['lashes'], 8, .42, .00013, rng); me = bpy.data.meshes.new('brows_lashes'); me.from_pydata(np.r_[P1, P2].tolist(), [], np.r_[F1, F2 + len(P1)].tolist()); me.materials.append(face.plain('brow_game', (.014, .010, .008), .6)); bl2 = O.new('brows_lashes', me); low.objects.link(bl2); face.keys(bl2, f, {n: np.r_[d1[n], d2[n]] for n in face.NAMES}); rigid(bl2); GAME = [bl, outfit, hair, eyes, bl2]
if HI:      # every leaf of gauze in its own field of one picture: its dye, its creases and pale rim as the master has them
    vs = [n_ for n_ in ('veil_L', 'veil_R', 'veil_back') if n_ in O]; at_ = lambda m, k: (lambda b: (m.attributes[k].data.foreach_get('value', b), b)[1])(np.empty(len(m.vertices), np.float32)); num_ = sum(len(np.unique(np.floor(at_(O[n_].data, 'leaf_u')))) for n_ in vs); gc = math.ceil(math.sqrt(num_)); gr = math.ceil(num_ / gc); fw, fh = 1024 // gc, 1024 // gr; Cr, Dy = np.zeros((1024, 1024)), np.zeros((1024, 1024)); n_l = 0
    for n_ in vs:
        m = O[n_].data; lu_, lv_, cr_ = (at_(m, k) for k in ('leaf_u', 'leaf_v', 'crease')); lf = np.floor(lu_).astype(int); uv_ = np.zeros((len(lu_), 2))
        for l in np.unique(lf):
            q = np.where(lf == l)[0]; fu = lu_[q] - l; cols = int((np.diff(fu) > 0).argmin()) + 1; rows = len(q) // cols; assert rows * cols == len(q); y_, x_ = np.linspace(0, rows - 1, fh - 2), np.linspace(0, cols - 1, fw - 2); y0, x0 = np.floor(y_).astype(int).clip(0, rows - 2), np.floor(x_).astype(int).clip(0, cols - 2); b_, a_ = (y_ - y0)[:, None], (x_ - x0)[None]; c0, r0 = n_l % gc * fw, n_l // gc * fh
            for A_, src in ((Cr, cr_), (Dy, lv_)): C_ = src[q].reshape(rows, cols); I_ = (C_[y0][:, x0] * (1 - a_) + C_[y0][:, x0 + 1] * a_) * (1 - b_) + (C_[y0 + 1][:, x0] * (1 - a_) + C_[y0 + 1][:, x0 + 1] * a_) * b_; A_[r0:r0 + fh, c0:c0 + fw] = np.pad(I_, 1, mode='edge')
            i_, j_ = np.divmod(np.arange(len(q)), cols); uv_[q] = np.c_[(c0 + 1.5 + j_ / (cols - 1) * (fw - 3)) / 1024, (r0 + 1.5 + i_ / (rows - 1) * (fh - 3)) / 1024]; n_l += 1
        m.uv_layers[0].data.foreach_set('uv', uv_[[l_.vertex_index for l_ in m.loops]].astype(np.float32).ravel())
    r_ = np.random.default_rng(3); y_, x_ = np.mgrid[0:1024, 0:1024] / fw; st_ = sum(np.sin(2 * np.pi * (x_ * k + r_.random() + .12 * np.sin(2 * np.pi * (y_ * .8 + r_.random())))) * a for k, a in ((7, .35), (13, .3), (23, .3))); rp = [(0, (.028, .100, .086)), (.42, (.055, .235, .200)), (.75, (.125, .400, .345)), (1, (.36, .62, .53))] if sex == 'male' else [(0, (.92, .87, .77)), (.40, (.88, .88, .78)), (.75, (.80, .86, .77)), (1, (.66, .81, .73))]; dye = np.stack([np.interp(Dy + .05 * st_, [p_ for p_, _ in rp], [c_[k] for _, c_ in rp]) for k in range(3)], -1); pale = np.minimum(np.array(rp[-1][1]) * (1.5 if sex == 'male' else 1.15), .86); c_ = dye + (pale - dye) * (.55 * Cr)[..., None]; a0_ = np.interp(Dy, [.25, .95], [.86, .50] if sex == 'male' else [.42, .30]); al_ = np.clip(a0_ + .05 * st_ + .34 * Cr, .24, .94); S_ = np.where(c_ <= .0031308, c_ * 12.92, 1.055 * c_.clip(1e-6) ** (1 / 2.4) - .055).clip(0, 1)
    gi = bpy.data.images.new('gauze_colour', 1024, 1024, alpha=True); gi.pixels.foreach_set(np.dstack([S_, al_]).astype(np.float32).ravel()); gi.update(); gi.pack(); gm, c, n = material('gauze_game', gi, None, .6); gm.node_tree.nodes.remove(n); gm.node_tree.links.new(c.outputs[1], gm.node_tree.nodes['Principled BSDF'].inputs['Alpha']); gm.surface_render_method = 'BLENDED'; tm = bpy.data.materials.new('gold_thread_game'); tm.use_nodes = True; pg = tm.node_tree.nodes['Principled BSDF']; pg.inputs['Base Color'].default_value = (.84, .66, .40, 1) if sex == 'male' else (.90, .82, .68, 1); pg.inputs['Roughness'].default_value = .55; ga = []
    def petals_(o, R_=20, C2=13):
        """her gauze sleeves for the game: every petal an even sheet cut from the master's own rows and columns, small creases eased, and one clean rim; thinning by collapse tore them into shards"""
        m = o.data; lf = np.floor(at_(m, 'leaf_u')).astype(int); lu_ = at_(m, 'leaf_u'); M4 = np.array(o.matrix_world); V = co(m) @ M4[:3, :3].T + M4[:3, 3]; vi = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', vi); UV = np.zeros((len(V), 2)); UV[vi] = loops(m.uv_layers[0]); W = np.zeros((len(V), len(o.vertex_groups)))
        for v in m.vertices:
            for g in v.groups: W[v.index, g.group] = g.weight
        P_, F_, U_, W_, RP, RF, RW = [], [], [], [], [], [], []; n0 = r0 = 0
        for l in np.unique(lf):
            q = np.where(lf == l)[0]; cols = int((np.diff(lu_[q]) > 0).argmin()) + 1; rows = len(q) // cols; G = V[q].reshape(rows, cols, 3).copy(); f0 = m.polygons[int(np.where(vi == q[0])[0][0]) // 4].vertices[:]; a_ = np.cross(V[f0[1]] - V[f0[0]], V[f0[2]] - V[f0[0]]); H = V[q].reshape(rows, cols, 3); flip = np.cross(H[0, 1] - H[0, 0], H[1, 1] - H[0, 0]) @ a_ < 0
            for _ in range(16): G[1:-1] = (G[:-2] + 2 * G[1:-1] + G[2:]) / 4; G[:, 1:-1] = (G[:, :-2] + 2 * G[:, 1:-1] + G[:, 2:]) / 4
            ri = np.round(np.linspace(0, rows - 1, R_)).astype(int); ci = np.round(np.linspace(0, cols - 1, C2)).astype(int); ix = q.reshape(rows, cols)[np.ix_(ri, ci)]; P_.append(G[np.ix_(ri, ci)].reshape(-1, 3)); U_.append(UV[ix.ravel()]); W_.append(W[ix.ravel()]); k = np.arange(R_ * C2).reshape(R_, C2); f = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], -1).reshape(-1, 4); F_.append((f[:, ::-1] if flip else f) + n0); n0 += R_ * C2
            r_ = ri[ri >= int(rows * .16)][:-1]; e = np.concatenate([G[r_, 0], G[-1:, cols // 2], G[r_[::-1], -1]]); w = np.concatenate([W[q.reshape(rows, cols)[r_, 0]], W[q.reshape(rows, cols)[-1:, cols // 2]], W[q.reshape(rows, cols)[r_[::-1], -1]]]); t = np.gradient(e, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True).clip(1e-9); a = np.cross(t, [0., 0., 1.]); a /= np.linalg.norm(a, axis=1, keepdims=True).clip(1e-6); b = np.cross(t, a); rd = np.interp(np.linspace(0, 1, len(e)), [0, .12, .88, 1], [.0004, .0024, .0024, .0004])[:, None]; an = np.arange(3) * 2.0944; T = np.stack([e + rd * (a * math.cos(x) + b * math.sin(x)) for x in an], 1); RP.append(T.reshape(-1, 3)); RW.append(np.repeat(w, 3, 0)); k = np.arange(len(e) * 3).reshape(-1, 3); RF.append(np.stack([k[:-1], np.roll(k[:-1], -1, 1), np.roll(k[1:], -1, 1), k[1:]], -1).reshape(-1, 4) + r0); r0 += len(e) * 3
        out = []
        for tag, P, F, UU, WW in (('_low', P_, F_, U_, W_), ('_rim_low', RP, RF, None, RW)):
            P, F, WW = np.concatenate(P), np.concatenate(F), np.concatenate(WW); me = bpy.data.meshes.new(o.name + tag); me.from_pydata(P.tolist(), [], F.tolist()); q = O.new(o.name + tag, me); low.objects.link(q); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
            if UU is not None: UU = np.concatenate(UU); me.uv_layers.new(name='atlas'); li = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', li); me.uv_layers[0].data.foreach_set('uv', UU[li].astype(np.float32).ravel())
            for j, g in enumerate(o.vertex_groups):
                g2 = q.vertex_groups.new(name=g.name); wj = (WW[:, j] / WW.sum(1).clip(1e-9)).round(2); [g2.add(np.where(wj == x)[0].tolist(), float(x), 'REPLACE') for x in np.unique(wj) if x > 0]
            out.append(q)
        say(o.name, 'petals', len(P_), 'faces', [len(q.data.polygons) for q in out]); return out
    own = {}
    if sex == 'female': own = {k: v for p_ in 'LR' for k, v in zip((f'veil_{p_}', f'veil_edge_{p_}'), petals_(O['veil_' + p_]))}
    for n_ in vs + [v_.replace('veil_', k_) for k_ in ('veil_edge_', 'veil_vein_') for v_ in vs]:
        if n_ not in O: continue
        q = own.get(n_) or light(O[n_], {'veil_back': 900, 'veil_edge_back': 400, 'veil_vein_L': 900, 'veil_vein_R': 900}.get(n_) or ((2000 if sex == 'male' else 3600) if 'edge' in n_ else 5000 if sex == 'male' else 6600)); me = q.data; uv = loops(me.uv_layers[0]) if me.uv_layers else np.zeros((len(me.loops), 2)); [me.uv_layers.remove(me.uv_layers[k]) for k in [x.name for x in me.uv_layers]]; me.uv_layers.new(name='atlas').data.foreach_set('uv', uv.ravel()); me.materials.clear(); [me.materials.append(m) for m in (gm, tm)]; me.polygons.foreach_set('material_index', np.full(len(me.polygons), int('edge' in n_ or 'vein' in n_), np.int32)); [me.attributes.remove(me.attributes[k]) for k in [x.name for x in me.attributes if x.name in ('shade', 'worn', 'crease', 'leaf_u', 'leaf_v')]]; ga.append(q)
    pick(ga, ga[0]); bpy.ops.object.join(); ga[0].name = ga[0].data.name = 'gauze_' + STAGE; GAME.append(ga[0]); say('gauze', len(ga[0].data.polygons), 'leaves', num_)
elif 'veil_L' in O:      # the gauze sleeves stay see-through: one picture holding every leaf with its own creases, drawn from the master's, and the gold edge as plain thread
    cw_, ch_ = 340, 254; A_ = np.zeros((1024, 1024)); n_l = 0; at_ = lambda m, k: (lambda b: (m.attributes[k].data.foreach_get('value', b), b)[1])(np.empty(len(m.vertices), np.float32))
    for side, n_ in enumerate(('veil_L', 'veil_R')):
        m = O[n_].data; lu_, lv_, cr_ = (at_(m, k) for k in ('leaf_u', 'leaf_v', 'crease')); leaf = np.floor(lu_).astype(int); fu, fv = lu_ - leaf, lv_
        for l in range(leaf.max() + 1):
            q = leaf == l; rows = int((np.abs(fu[q] - fu[q].min()) < 1e-6).sum()); C_ = cr_[q].reshape(rows, -1); y_, x_ = np.linspace(0, rows - 1, ch_), (np.linspace(0, 1, cw_) - .02).clip(0, .96) / .96 * (C_.shape[1] - 1); y0, x0 = np.floor(y_).astype(int).clip(0, rows - 2), np.floor(x_).astype(int).clip(0, C_.shape[1] - 2); b_, a_ = (y_ - y0)[:, None], (x_ - x0)[None]
            I_ = (C_[y0][:, x0] * (1 - a_) + C_[y0][:, x0 + 1] * a_) * (1 - b_) + (C_[y0 + 1][:, x0] * (1 - a_) + C_[y0 + 1][:, x0 + 1] * a_) * b_; c0, r0 = n_l % 3 * 341, n_l // 3 * 256; A_[r0 + 1:r0 + 1 + ch_, c0:c0 + cw_] = I_; fu[q] = (c0 + 1 + fu[q] * (cw_ - 2)) / 1024; fv[q] = (r0 + 2 + fv[q] * (ch_ - 4)) / 1024; n_l += 1
        m.uv_layers[0].data.foreach_set('uv', np.stack([fu, fv], -1)[[l_.vertex_index for l_ in m.loops]].astype(np.float32).ravel())
    r_ = np.random.default_rng(3); y_, x_ = np.mgrid[0:1024, 0:1024] / 341.; st_ = sum(np.sin(2 * np.pi * (x_ * k + r_.random() + .12 * np.sin(2 * np.pi * (y_ * .8 + r_.random())))) * a for k, a in ((7, .35), (13, .3), (23, .3), (41, .2))); male_ = f.sex == 'male'; al_ = np.clip(.40 + .07 * st_ + .42 * A_, .24, .92); c_ = np.array([.40, .42, .385] if male_ else [.50, .52, .49]) * (1 + .06 * st_[..., None] + .40 * A_[..., None]); S_ = np.where(c_ <= .0031308, c_ * 12.92, 1.055 * c_.clip(1e-6) ** (1 / 2.4) - .055).clip(0, 1); gi = bpy.data.images.new('gauze_colour', 1024, 1024, alpha=True); gi.pixels.foreach_set(np.dstack([S_, al_]).astype(np.float32).ravel()); gi.update(); gi.pack(); gm, c, n = material('gauze_game', gi, None, .6); gm.node_tree.nodes.remove(n); gm.node_tree.links.new(c.outputs[1], gm.node_tree.nodes['Principled BSDF'].inputs['Alpha']); gm.surface_render_method = 'BLENDED'; tm = bpy.data.materials.new('gold_thread_game'); tm.use_nodes = True; pg = tm.node_tree.nodes['Principled BSDF']; pg.inputs['Base Color'].default_value = (.80, .70, .54, 1); pg.inputs['Roughness'].default_value = .55; ga = []
    for n_, b_ in (('veil_L', 5400), ('veil_R', 5400), ('veil_edge_L', 2000), ('veil_edge_R', 2000)):
        q = light(O[n_], b_); me = q.data; uv = loops(me.uv_layers[0]) if me.uv_layers else np.zeros((len(me.loops), 2)); [me.uv_layers.remove(me.uv_layers[k]) for k in [x.name for x in me.uv_layers]]; me.uv_layers.new(name='atlas').data.foreach_set('uv', uv.ravel()); me.materials.clear(); [me.materials.append(m) for m in (gm, tm)]; me.polygons.foreach_set('material_index', np.full(len(me.polygons), int('edge' in n_), np.int32)); [me.attributes.remove(me.attributes[k]) for k in [x.name for x in me.attributes if x.name in ('shade', 'worn', 'crease', 'leaf_u', 'leaf_v')]]; ga.append(q)
    pick(ga, ga[0]); bpy.ops.object.join(); ga[0].name = ga[0].data.name = 'gauze_' + STAGE; GAME.append(ga[0]); say('gauze', len(ga[0].data.polygons))
for q in GAME: q.data.update()
say('cards', len(Fq) * 2, 'brows and lashes', len(F1) * 2 + len(F2) * 2)
for q in GAME: q['game'] = True
for i in bpy.data.images:
    if i.name.startswith(('outfit', 'skin', 'eye_colour', 'gauze')): i.pack()
for q in [q for q in O if q not in GAME]: bpy.data.objects.remove(q)
bpy.ops.outliner.orphans_purge(do_recursive=True); bpy.ops.wm.save_as_mainfile(filepath=f'{D}/{sex}-baked.blend', compress=True); say('baked file saved')
