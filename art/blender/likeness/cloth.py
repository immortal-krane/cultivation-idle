"""Mortal clothing as separate removable pieces, cut from the measured sheet outline and laid over the fitted body.
Pieces that hug the body reuse its own surface, so they carry its skin weights; the others take the weights of the nearest skin."""
import numpy as np, math, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from cut import CUT
def ss(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(x, seed, f, n=8): r = np.random.default_rng(seed); w = r.normal(size=(n, x.shape[-1])) * f; p = r.random(n) * 6.283; return np.sin(x @ w.T + p).sum(-1) / math.sqrt(n / 2)
def pc(tab, y):
    """smooth curve through a table's columns"""
    T = np.array(tab, float); x = T[:, 0]; y = np.clip(np.asarray(y, float), x[0], x[-1]); i = np.clip(np.searchsorted(x, y) - 1, 0, len(x) - 2); h = (x[i + 1] - x[i])[..., None]; t = (y - x[i])[..., None] / h; D = np.diff(T[:, 1:], axis=0) / np.diff(x)[:, None]
    m = np.zeros_like(T[:, 1:]); a, b = D[:-1], D[1:]; m[1:-1] = np.where(a * b > 0, 2 * a * b / np.where(np.abs(a + b) < 1e-12, 1, a + b), 0); m[0], m[-1] = D[0], D[-1]
    return (2*t**3-3*t**2+1)*T[i, 1:] + (t**3-2*t**2+t)*h*m[i] + (-2*t**3+3*t**2)*T[i+1, 1:] + (t**3-t**2)*h*m[i+1]
def tris(ls, st):
    n = np.diff(np.r_[st, len(ls)]); a = [np.c_[ls[st], ls[st + 1], ls[st + 2]]]; q = st[n >= 4]; a.append(np.c_[ls[q], ls[q + 2], ls[q + 3]]); return np.concatenate(a)
def vnorm(V, F): n = np.zeros_like(V); f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); [np.add.at(n, F[:, i], f) for i in range(3)]; return n / np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)
def edges(F): e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); return np.unique(e, axis=0)
def relax(V, F, it, f=.5, w=None):
    E = edges(F); d = np.bincount(E.ravel(), minlength=len(V)).clip(1)[:, None]; w = 1. if w is None else w[:, None]
    for _ in range(it): A = np.zeros_like(V); np.add.at(A, E[:, 0], V[E[:, 1]]); np.add.at(A, E[:, 1], V[E[:, 0]]); V = V + (A / d - V) * f * w
    return V
def compact(A, F): u, i = np.unique(F, return_inverse=True); return A[u], i.reshape(F.shape)
def clip(A, F, g):
    """keep the side where g > 0, cutting triangles along g = 0. A: every per-point value in columns"""
    s = g > 0; c = s[F].sum(1); out = [F[c == 3]]; new = []; base = len(A)
    def cutp(i, j):
        k = base + sum(map(len, new)); t = g[i] / (g[i] - g[j]); new.append(A[i] + (A[j] - A[i]) * t[:, None]); return np.arange(k, k + len(i))
    for k in range(3):
        a, b, d = F[:, k], F[:, (k + 1) % 3], F[:, (k + 2) % 3]
        m = (c == 1) & s[a]; p, q = cutp(a[m], b[m]), cutp(a[m], d[m]); out.append(np.c_[a[m], p, q]); m = (c == 2) & ~s[a]; p, q = cutp(b[m], a[m]), cutp(d[m], a[m]); out += [np.c_[p, b[m], d[m]], np.c_[p, d[m], q]]
    A = np.concatenate([A] + new); F = np.concatenate(out); k = np.round(A[:, :3] * 2e5).astype(np.int64); _, f, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); F = f[inv.ravel()][F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; return compact(A, F)
class Tailor:
    def __init__(s, f):
        s.f = f; s.c = c = CUT[f.sex]; s.mm = c['mm'] / 1000; s.male = f.sex == 'male'; s.names, I, W = f.wt; s.F = tris(f.d['loops'], f.d['starts']); s.V = f.V; s.N = vnorm(s.V, s.F); s.W = np.zeros((len(s.V), len(s.names)), np.float32); np.put_along_axis(s.W, I.astype(int), W.astype(np.float32), 1); s.skin = BVHTree.FromPolygons([Vector(v) for v in s.V], s.F.tolist()); s.kd = KDTree(len(s.V)); [s.kd.insert(v, i) for i, v in enumerate(s.V)]; s.kd.balance(); s.parts = {}
        s.rng = np.random.default_rng(3)
    X = lambda s, px: (np.asarray(px, float) - s.c['ax']) * s.mm
    Y = lambda s, px: -(np.asarray(px, float) - s.c['pax']) * s.mm
    Z = lambda s, y: (s.c['sole'] - np.asarray(y, float)) * s.mm
    y = lambda s, V: s.c['sole'] - V[..., 2] / s.mm
    def section(s, tab, y): T = pc(tab, y); return T[..., 0] * s.mm, (s.Y(T[..., 1]) + s.Y(T[..., 2])) / 2, np.abs(s.Y(T[..., 1]) - s.Y(T[..., 2])) / 2      # half width, middle, half depth
    def out(s, V, gap, tree=None):
        """never closer to the skin than gap"""
        t = tree or s.skin; V = V.copy(); gap = np.broadcast_to(gap, len(V))
        for i, v in enumerate(V):
            h = t.find_nearest(Vector(v), .05)
            if h[0] is not None:
                d = (Vector(v) - h[0]).dot(h[1])
                if d < gap[i]: V[i] = np.array(h[0]) + np.array(h[1]) * gap[i]
        return V
    def add(s, name, V, F, uv, mat, W=None, thick=.0022, sub=0, extra=None, period=None):
        me = bpy.data.meshes.new(name); me.from_pydata([], [], []); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); F = np.asarray(F); k = F.shape[1]; me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        L = uv[F].astype(float)[:, :, :2]
        if uv.shape[1] == 3: p = uv[F][:, :, 2].mean(1); v0 = L[:, :, 1]; far = (v0.max(1) - v0.min(1)) > p / 2; L[:, :, 1] += np.where(far[:, None] & (v0 < (v0.max(1) + v0.min(1))[:, None] / 2), p[:, None], 0)
        if period is not None: p = period[F].mean(1); u0 = L[:, :, 0]; far = (u0.max(1) - u0.min(1)) > p / 2; L[:, :, 0] += np.where(far[:, None] & (u0 < (u0.max(1) + u0.min(1))[:, None] / 2), p[:, None], 0)
        u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', L.astype(np.float32).ravel()); me.update(calc_edges=True); me.validate(); me.materials.append(mat)
        for n, v in (extra or {}).items(): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', v.astype(np.float32))
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        if W is None: W = np.array([s.W[s.kd.find(v)[1]] for v in V])
        W = W / W.sum(1, keepdims=True).clip(1e-6)
        for j in np.where(W.max(0) > .01)[0]:
            g = o.vertex_groups.new(name=s.names[j]); r = np.round(W[:, j], 2)
            for q in np.unique(r[r > .009]): g.add(np.where(r == q)[0].tolist(), float(q), 'REPLACE')
        if thick: m = o.modifiers.new('thickness', 'SOLIDIFY'); m.thickness = thick; m.offset = 0; m.use_rim = True
        if sub: m = o.modifiers.new('smooth', 'SUBSURF'); m.levels = 0; m.render_levels = sub
        s.parts[name] = o; return o
def grid(P, close=False):
    n, m = P.shape[:2]; i = np.arange(n * m).reshape(n, m); a = i[:, :] if not close else np.c_[i, i[:, :1]]; return np.c_[a[:-1, :-1].ravel(), a[1:, :-1].ravel(), a[1:, 1:].ravel(), a[:-1, 1:].ravel()]
# ---------------------------------------------------------------- materials
def linen(name, colour, dark=.54, thread=.0025, rough=.92, rows=(), soil=0., sheen=.08, crease=0., ridge=.72, mottle=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; L = t.links; t.nodes.clear()
    def n(k, **q):
        x = t.nodes.new(k); [setattr(x, a, b) for a, b in q.items()]; return x
    def M(op, a, b=None, c=None):
        x = n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: L.new(v, x.inputs[i])
        return x.outputs[0]
    uv = n('ShaderNodeUVMap', uv_map='UVMap'); sp = n('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sp.inputs[0]); u, v = sp.outputs[0], sp.outputs[1]
    def tex(sx, sy, scale, det=3):
        c = n('ShaderNodeCombineXYZ'); L.new(M('MULTIPLY', u, sx), c.inputs[0]); L.new(M('MULTIPLY', v, sy), c.inputs[1]); q = n('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = scale; q.inputs['Detail'].default_value = det; L.new(c.outputs[0], q.inputs['Vector']); return q.outputs[0]
    wob = M('MULTIPLY', M('SUBTRACT', tex(1, 1, 90), .5), .0035); f = 2 * math.pi / thread
    warp = M('SINE', M('MULTIPLY', M('ADD', u, wob), f)); weft = M('SINE', M('MULTIPLY', M('ADD', v, wob), f)); slubu = tex(420, 9, 1., 4); slubv = tex(9, 420, 1., 4); w1 = M('MULTIPLY_ADD', warp, .5, .5); w2 = M('MULTIPLY_ADD', weft, .5, .5); h = M('ADD', M('MULTIPLY', w1, slubu), M('MULTIPLY', w2, slubv))
    streak = M('MULTIPLY_ADD', M('ADD', slubu, slubv), .5, 0.); wear = tex(1, 1, 9, 5); big = tex(1, 1, 3.2, 3); tone = M('ADD', M('MULTIPLY', M('SUBTRACT', streak, .5), 1.0), M('MULTIPLY', M('SUBTRACT', wear, .5), .55 * mottle)); tone = M('ADD', tone, M('MULTIPLY', M('SUBTRACT', big, .5), .55 * mottle)); tone = M('ADD', tone, M('MULTIPLY', M('SUBTRACT', h, .5), .5)); knub = tex(170, 60, 1., 5); knub2 = tex(60, 170, 1., 5); tone = M('ADD', tone, M('MULTIPLY', M('SUBTRACT', M('ADD', knub, knub2), 1.), 1.0)); fac = M('ADD', tone, .5)
    r = n('ShaderNodeMix', data_type='RGBA'); L.new(fac, r.inputs[0]); r.inputs[6].default_value = (*[x * dark for x in colour], 1); r.inputs[7].default_value = (*[min(1, x * (2 - dark)) for x in colour], 1); col = r.outputs[2]
    if rows:      # stitched rows along a band: v runs across it
        d = None
        for q in rows: x = M('LESS_THAN', M('ABSOLUTE', M('SUBTRACT', v, q)), .0011); d = x if d is None else M('MAXIMUM', d, x)
        k = n('ShaderNodeMix', data_type='RGBA'); L.new(M('MULTIPLY', d, .55), k.inputs[0]); L.new(col, k.inputs[6]); k.inputs[7].default_value = (*[x * .28 for x in colour], 1); col = k.outputs[2]; h = M('SUBTRACT', h, M('MULTIPLY', d, 1.6))
    at = n('ShaderNodeAttribute', attribute_name='shade'); k = n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); L.new(at.outputs['Fac'], k.inputs[0]); L.new(col, k.inputs[6]); k.inputs[7].default_value = (.40, .33, .29, 1); col = k.outputs[2]
    wn = n('ShaderNodeAttribute', attribute_name='worn'); k = n('ShaderNodeMix', data_type='RGBA'); L.new(wn.outputs['Fac'], k.inputs[0]); L.new(col, k.inputs[6]); k.inputs[7].default_value = (*[min(1, x * 1.9 + .02) for x in colour], 1); col = k.outputs[2]
    ln = None
    if crease:    # thin pale crush lines, as pressed into the sheet's linen
        a_ = M('SUBTRACT', 1., M('MINIMUM', M('DIVIDE', M('ABSOLUTE', M('SUBTRACT', tex(1, .8, 21, 2), .5)), .017), 1.)); ln = M('MULTIPLY', a_, M('MINIMUM', M('MULTIPLY', M('MAXIMUM', M('SUBTRACT', tex(1, 1, 13, 2), .42), 0.), 6.), 1.)); k = n('ShaderNodeMix', data_type='RGBA'); L.new(M('MULTIPLY', ln, crease * .6), k.inputs[0]); L.new(col, k.inputs[6]); k.inputs[7].default_value = (*[min(1, x * 1.9) for x in colour], 1); col = k.outputs[2]
    # the folds themselves say where it is dark (deep in a crease) and where it is rubbed pale (out on a ridge)
    ao = n('ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .035; ri = n('ShaderNodeNewGeometry')
    a1 = n('ShaderNodeMapRange'); L.new(ao.outputs['AO'], a1.inputs[0]); a1.inputs[1].default_value = .45; a1.inputs[2].default_value = .99; a1.inputs[3].default_value = .22; a1.inputs[4].default_value = 1.0
    a2 = n('ShaderNodeMapRange'); L.new(ri.outputs['Pointiness'], a2.inputs[0]); a2.inputs[1].default_value = .465; a2.inputs[2].default_value = .535; a2.inputs[3].default_value = 1 - .32 * ridge; a2.inputs[4].default_value = 1 + .40 * ridge
    sc_ = n('ShaderNodeVectorMath', operation='SCALE'); L.new(col, sc_.inputs[0]); L.new(M('MULTIPLY', a1.outputs[0], a2.outputs[0]), sc_.inputs['Scale']); col = sc_.outputs[0]
    p = n('ShaderNodeBsdfPrincipled'); L.new(col, p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = .15; p.inputs['Sheen Weight'].default_value = sheen; p.inputs['Sheen Roughness'].default_value = .5
    crumple = tex(1, 1, 45, 4); b0 = n('ShaderNodeBump'); b0.inputs['Strength'].default_value = .8; b0.inputs['Distance'].default_value = .004; hb = M('ADD', crumple, M('MULTIPLY', M('ADD', knub, knub2), .30)); hb = M('ADD', hb, M('MULTIPLY', ln, crease * .45)) if ln else hb; L.new(hb, b0.inputs['Height']); b = n('ShaderNodeBump'); b.inputs['Strength'].default_value = .75; b.inputs['Distance'].default_value = .0007; L.new(h, b.inputs['Height']); L.new(b0.outputs[0], b.inputs['Normal']); L.new(b.outputs[0], p.inputs['Normal']); L.new(p.outputs[0], n('ShaderNodeOutputMaterial').inputs[0]); return m
