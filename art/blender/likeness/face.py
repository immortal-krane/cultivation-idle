"""Expressions, teeth and tongue. Every expression is a rule in head space (mm), so the sculpt, the brows, the lashes and the light game head all move the same way.
Nothing here changes the resting face: the shape keys rest at 0."""
import numpy as np, math, bpy
from refs import REF
from person import curve
def ss(a, b, x): t = np.clip((np.asarray(x, float) - a) / (np.asarray(b, float) - a), 0, 1); return t * t * (3 - 2 * t)
NAMES = ('Blink_L', 'Blink_R', 'Jaw_Open', 'Smile', 'Frown', 'Mouth_O', 'Mouth_E', 'Brow_Up', 'Brow_Down', 'Brow_Sad')
MOOD = dict(joy=dict(Smile=1, Blink_L=.06, Blink_R=.06, Brow_Up=.25, Mouth_E=.35), anger=dict(Brow_Down=1, Frown=.45, Mouth_E=.15), sorrow=dict(Brow_Sad=1, Frown=.8, Blink_L=.22, Blink_R=.22), surprise=dict(Brow_Up=1, Jaw_Open=.35, Mouth_O=.3), blink=dict(Blink_L=1, Blink_R=1), speak_A=dict(Jaw_Open=.8), speak_O=dict(Jaw_Open=.35, Mouth_O=1), speak_E=dict(Jaw_Open=.15, Mouth_E=1))
class Face:
    def __init__(s, f):
        i = f.info; s.sex = f.sex; s.r = r = REF[f.sex]; s.k = k = i['k']; s.R = i['R']; s.ex = float(i['eye'][0]); s.p0 = i['p0']; s.F = lambda px: -(np.asarray(px, float) - s.p0) * k; s.Z = lambda py: (r['eye_y'] - np.asarray(py, float)) * k
        s.cx = r['front']['corner'][0] * k; s.cz = float(s.Z(r['front']['corner'][1])); s.cy = float(s.F(r['cornerF'])); s.tmj = np.array([float(s.F(r['ear']['front'][0] + 12)), float(s.Z(r['ear']['front'][1] + 18))])
        s.men = (float(s.F(r['prof']['menton'][0])), float(s.Z(r['prof']['menton'][1]))); s.gon = (float(s.F(r['gonion'][0])), float(s.Z(r['gonion'][1])))
        # the line where the lips meet, measured on the sculpt itself
        if getattr(f, 'lips', None): s.lipx, s.lipz = map(np.array, f.lips[:2]); s.slit = f.lips[2]; return
        W, N = f.W, f.HN; b = np.linspace(0, s.cx - 1.5, 14); zz = []; sz = float(s.Z(r['front']['stom'][1])); band = (W[:, 1] < -13) & (W[:, 1] > -29) & (np.abs(W[:, 2] - sz) < 7)
        for x in b: q = band & (np.abs(np.abs(W[:, 0]) - x) < 1.8); u = q & (N[:, 2] < -.75); l = q & (N[:, 2] > .75); zz.append((W[u, 2].min() + W[l, 2].max()) / 2 if u.any() and l.any() else np.nan)
        zz = np.array(zz); ok = np.isfinite(zz); s.lipx, s.lipz = np.r_[b[ok], s.cx], np.r_[zz[ok], s.cz]; s.slit = s.cx * .72; print('LIPS', f.sex, 'meet at', np.round(s.lipz, 1).tolist(), 'drawn', round(sz, 1))
    def lower(s, P, N):
        """1 where the jaw carries the point, 0 where the skull does"""
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; t = np.clip((y - s.cy) / (s.tmj[0] - s.cy), 0, 1); line = np.where(y < s.cy, np.interp(x, s.lipx, s.lipz), s.cz + (s.tmj[1] - s.cz) * t); w = 1 - ss(-.3, .3, z - line)
        lip = (x < s.cx + 1) & (np.abs(z - line) < 4) & (y < -13); w = np.where(lip, ss(-.25, .25, N[:, 2] + .06 * (line - z)), w); c = np.sqrt(np.clip(1 - (x / s.slit) ** 2, 0, 1)) * (1 - ss(-8, 10, y)); mag = np.maximum(c, ss(0, 13 + 5 * ss(s.cx, s.cx + 20, x), np.abs(z - line))); w = .5 + (w - .5) * mag
        jaw = np.interp(-y, [-s.gon[0], -s.men[0]], [s.gon[1], s.men[1]]); return w * (1 - ss(0, 38, jaw - 3 - z)) * (1 - ss(0, 34, y - s.gon[0] + 6))
    def lids(s, P, root, side):
        """turn about the middle of the eyeball that brings the lids together"""
        r, k = s.r, s.k; q0 = P if root is None else root; sg = np.sign(q0[:, 0]) == side; x, y, z = np.abs(q0[:, 0]), q0[:, 1], q0[:, 2]; q = (x / k - r['inner']) / (r['outer'] - r['inner']); qc = q.clip(0, 1); zu, zl = (s.Z(curve(r[n], qc)) for n in ('upper', 'lower')); zc = zl + .10 * (zu - zl); ry = np.sqrt(np.maximum((s.R + .8) ** 2 - (x - s.ex) ** 2, 30.))
        a = lambda v: np.arcsin(np.clip(v / ry, -.95, .95)); tu, tl, tc = a(zu), a(zl), a(zc); th = np.arctan2(z, -np.minimum(y, -.5)); d = np.sqrt((x - s.ex) ** 2 + y ** 2 + z ** 2); m = sg * ss(s.R + 13, s.R + 5, d) * ss(3, -3, y) * ss(-.06, .14, q) * (1 - ss(.98, 1.26, q)); up = th > (tu + tl) / 2; rv = np.hypot(q0[:, 1], q0[:, 2]); fit = np.clip(ry / rv.clip(1e-3), .25, 1)
        into = np.clip((th - tl) / (tu - tl).clip(1e-3), 0, 1); out_ = ss(.6, .84, q) * (1 - ss(1.06, 1.25, q)); tt = tc - (.4 + 1.3 * out_) / ry; tc = tc + .5 * out_ / ry; D = fit * np.where(th > tu, (tt - tu) * (1 - ss(tu + .7 / ry, tu + 9.4 / ry, th)), np.where(th < tl, (tc - tl) * (1 - ss(-(tl - .5 / ry), -(tl - 7 / ry), -th)), (tc - tl) * (1 - into) + (tt - tu) * into)) * m; yy, zz = P[:, 1], P[:, 2]; c, n = np.cos(D), np.sin(D); return np.c_[0 * D, yy * c + zz * n, -yy * n + zz * c] - np.c_[0 * D, yy, zz]
    def deltas(s, P, N, root=None):
        P = np.asarray(P, float); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; sg = np.where(P[:, 0] < 0, -1., 1.); fr = 1 - ss(-6, 22, y); lw = s.lower(P, N); g = lambda cx, cz, rx, rz: np.exp(-((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2) * fr; v = lambda dx, dy, dz: np.stack(np.broadcast_arrays(dx * sg, dy, dz), 1).astype(float); O = {}
        O['Blink_L'], O['Blink_R'] = s.lids(P, root, 1), s.lids(P, root, -1)
        a = math.radians(15); ty, tz = s.tmj; ry, rz = y - ty, z - tz; O['Jaw_Open'] = np.c_[0 * x, ry * math.cos(a) - rz * math.sin(a) - ry, ry * math.sin(a) + rz * math.cos(a) - rz] * lw[:, None]
        cor = g(s.cx, s.cz, 13, 11); mouth = np.exp(-((z - s.cz) / 13) ** 2) * (1 - ss(s.cx, s.cx + 18, x)) * fr; soft = np.clip(x / 6, 0, 1); ck = g(37, s.cz + 27, 15, 14); O['Smile'] = v(4.6 * cor * soft, 2.6 * cor - 1.6 * ck, 5.2 * cor + 2.6 * ck) + .12 * (O['Blink_L'] + O['Blink_R'])
        chin = g(0, float(s.Z(s.r['prof']['mental'][1])), 16, 9); O['Frown'] = v(-.8 * cor * soft, .6 * cor - .9 * chin, -4.8 * cor + 1.6 * chin); part = (1 - lw) - lw; near = np.exp(-((z - s.cz) / 9) ** 2) * (1 - ss(s.cx * .45, s.cx * 1.02, x)) * fr
        O['Mouth_O'] = v(-.30 * x * mouth, -4.6 * mouth * (1 - .5 * ss(0, s.cx, x)), 1.5 * part * near); O['Mouth_E'] = v(4.2 * cor * soft, 1.8 * cor, 1.9 * part * near - .7 * lw * near)
        zb = float(s.Z(222)); br = np.exp(-((z - zb) / np.where(z > zb, 21, 9)) ** 2) * (1 - ss(46, 66, x)) * fr; O['Brow_Up'] = v(0, 0, 5.2 * br); O['Brow_Down'] = v(-2.2 * br * np.exp(-((x - 16) / 14) ** 2), -.9 * br, -4.2 * br * np.exp(-((x - 16) / 24) ** 2) + .6 * br * ss(34, 52, x)); O['Brow_Sad'] = v(-1.2 * br * np.exp(-((x - 13) / 11) ** 2), 0, 5.0 * br * np.exp(-((x - 12) / 15) ** 2) - 1.6 * br * ss(30, 48, x)); return O
    def rigid(s, P):
        """the lower teeth and tongue turn with the jaw as one piece"""
        a = math.radians(15); ry, rz = P[:, 1] - s.tmj[0], P[:, 2] - s.tmj[1]; return np.c_[0 * ry, ry * math.cos(a) - rz * math.sin(a) - ry, ry * math.sin(a) + rz * math.cos(a) - rz]
def keys(o, f, D):
    """D: name -> move in head-space mm for every point of the object"""
    me = o.data; n = len(me.vertices); V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); o.shape_key_add(name='Basis', from_mix=False)
    for nm in NAMES: b = o.shape_key_add(name=nm, from_mix=False); b.data.foreach_set('co', (V + D.get(nm, 0 * V) * f.g / 1000).astype(np.float32).ravel()); b.value = 0
def pose(objs, mood, amount=1.):
    for o in objs:
        if o.type == 'MESH' and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks[1:]: kb.value = MOOD.get(mood, {}).get(kb.name, 0) * amount
def strands(name, cu, mat, f, fc, root=False):
    """brow hairs and lashes as fine three-sided hairs of their own, so they can follow the expressions"""
    d = cu.data; n = len(d.curves); K = len(d.points) // n; P = np.empty(n * K * 3); d.attributes['position'].data.foreach_get('vector', P); P = P.reshape(n, K, 3); r = np.empty(n * K); d.attributes['radius'].data.foreach_get('value', r); r = r.reshape(n, K, 1); t = np.gradient(P, axis=1); t /= np.linalg.norm(t, axis=2, keepdims=True).clip(1e-9); e = np.cross(t, [.3, .2, .93]); e /= np.linalg.norm(e, axis=2, keepdims=True).clip(1e-9); b = np.cross(t, e); ang = np.arange(3) * 2 * math.pi / 3
    Q = P[:, :, None] + (e[:, :, None] * np.cos(ang)[None, None, :, None] + b[:, :, None] * np.sin(ang)[None, None, :, None]) * r[:, :, None]; i = np.arange(n * K * 3).reshape(n, K, 3); j = np.roll(i, -1, 2); F = np.stack([i[:, :-1], j[:, :-1], j[:, 1:], i[:, 1:]], -1).reshape(-1, 4); H = (Q.reshape(-1, 3) * 1000 - f.T) / f.g; rt = np.repeat((P[:, 0] * 1000 - f.T) / f.g, K * 3, 0) if root else None
    me = bpy.data.meshes.new(name); me.from_pydata(Q.reshape(-1, 3).tolist(), [], F.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.materials.append(mat); cu.name = name + '_curves'; o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); keys(o, f, fc.deltas(H, np.tile([0., -1, 0], (len(H), 1)), rt)); bpy.data.objects.remove(cu); return o
def plain(name, colour, rough, sss=0., spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*colour, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Scale'].default_value = .002; p.inputs['Specular IOR Level'].default_value = spec; return m
def obj(path):
    V, F = [], []
    for l in open(path):
        if l.startswith('v '): V.append([float(q) for q in l.split()[1:4]])
        elif l.startswith('f '): F.append([int(q.split('/')[0]) - 1 for q in l.split()[1:]])
    return np.array(V), F
def mouth(f, fc):
    """CC0 teeth and tongue (MakeHuman), fitted behind the lips; upper teeth stay with the skull, lower teeth and tongue with the jaw"""
    from lib import MH
    V, F = obj(MH + '/teeth/teeth_base/teeth_base.obj'); s = 92.; lz = float(np.interp(0, fc.lipx, fc.lipz)); y0 = float(f.W[(np.abs(f.W[:, 0]) < 2) & (np.abs(f.W[:, 2] - lz - 9) < 1.5) & (f.HN[:, 1] > .5) & (f.W[:, 1] < -10), 1].max()) + 1.6
    par = np.arange(len(V))
    def root(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for q in F:
        for b in q[1:]: par[root(b)] = root(q[0])
    isl = np.array([root(a) for a in range(len(V))]); big = np.bincount(isl).argmax(); gum = isl == big; low = np.where(gum, 1 - ss(6.215, 6.25, V[:, 1]), 0.)
    for c in np.unique(isl[~gum]): q = isl == c; low[q] = V[q, 1].mean() < 6.262 and V[q, 1].min() < 6.2 or (V[q, 2].mean() < 1.0 and V[q, 1].max() < 6.33)
    P = np.c_[V[:, 0] * s, -(V[:, 2] - 1.319) * s * .92 + y0, (V[:, 1] - 6.209) * s + lz - .8]; out = []; ro = fc.rigid(P) * low[:, None]
    for nm, sel, mat in (('teeth', ~gum, plain('teeth', (.70, .62, .50), .22, .15)), ('gums', gum, plain('gums', (.42, .12, .105), .35, .2))):
        ix = np.full(len(V), -1); ix[sel] = np.arange(sel.sum()); me = bpy.data.meshes.new(nm); me.from_pydata(f.X(P[sel]).tolist(), [], [[int(ix[a]) for a in q] for q in F if sel[q[0]]]); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.materials.append(mat); o = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(o); keys(o, f, dict(Jaw_Open=ro[sel])); m = o.modifiers.new('smooth', 'SUBSURF'); m.levels = 0; m.render_levels = 1; out.append(o)
    V, F = obj(MH + '/tongue/tongue01/tongue01.obj'); t = 82.; P = np.c_[V[:, 0] * t, -(V[:, 2] - V[:, 2].max()) * t + y0 + 7.5, (V[:, 1] - V[:, 1].max()) * t * .72 + lz - 1.5]; me = bpy.data.meshes.new('tongue'); me.from_pydata(f.X(P).tolist(), [], F); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.materials.append(plain('tongue', (.40, .115, .10), .38, .25)); o = bpy.data.objects.new('tongue', me); bpy.context.scene.collection.objects.link(o); keys(o, f, dict(Jaw_Open=fc.rigid(P) * .97)); m = o.modifiers.new('smooth', 'SUBSURF'); m.levels = 0; m.render_levels = 2; out.append(o); return out
def finish(f):
    """shape keys on the body, brows and lashes, plus the mouth"""
    fc = Face(f); f.fc = fc; hd = ss(fc.men[1] - 60, fc.men[1] - 30, f.W[:, 2]) * (np.abs(f.W[:, 0]) < 110); i = np.where(hd > 0)[0]; d = fc.deltas(f.W[i], f.HN[i]); D = {}
    for n, v in d.items(): a = np.zeros_like(f.W); a[i] = v * hd[i][:, None]; D[n] = a
    keys(f.body, f, D); mats = {n: f.hair[n].data.materials[0] for n in ('brows', 'lashes')}; bm = plain('brow_hair', (.016, .011, .009), .55, 0, .3); lm = plain('lash_hair', (.009, .007, .006), .5, 0, .3)
    f.hair['brows'] = strands('brows', f.hair['brows'], bm, f, fc); f.hair['lashes'] = strands('lashes', f.hair['lashes'], lm, f, fc, True); f.mouth = mouth(f, fc); return fc
