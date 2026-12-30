"""Rooted hair as Blender curves. Every strand starts on the skin of the fitted head and has its own path and radius.
Counts printed are curves in the evaluated object; brows, lashes, bun wraps and the cord are counted apart."""
import numpy as np, math, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from refs import REF
ST = dict(
 male=dict(roots=24000, side=[(990, 150), (960, 160), (935, 172), (924, 200), (897, 222), (886, 258), (872, 296), (862, 300), (852, 262), (846, 214), (815, 203), (792, 225), (785, 275), (782, 330), (762, 372), (700, 372), (600, 300), (600, 40), (990, 40)],
   front=[(0, 168), (8, 160), (22, 152), (42, 151), (58, 157), (70, 176), (82, 205), (95, 235)], tie=(752, 82), bun=(726, 46), bunr=(40, 38, 35), cord=27, lift=21, back=26, part=False),
 female=dict(roots=26000, side=[(1015, 138), (1000, 146), (975, 170), (955, 200), (925, 228), (912, 262), (900, 292), (890, 290), (880, 250), (872, 216), (846, 208), (822, 232), (815, 285), (812, 335), (796, 368), (730, 368), (620, 300), (620, 30), (1015, 30)],
   front=[(0, 148), (12, 150), (30, 154), (48, 162), (62, 180), (74, 204), (95, 240)], tie=(760, 108), bun=(733, 80), bunr=(52, 52, 50), cord=30, lift=17, back=24, part=True))
def inside(poly, x, y):
    c = np.zeros(len(x), bool); P = np.array(poly, float); j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]; m = ((a[1] > y) != (b[1] > y)) & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] + 1e-9) + a[0]); c ^= m; j = i
    return c
def unit(v): return v / np.linalg.norm(v, axis=-1, keepdims=True).clip(1e-9)
def curves(name, paths, radii, mat, parent=None):
    n, k, _ = paths.shape; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n)
    cu.position_data.foreach_set('vector', (paths / 1000).astype(np.float32).ravel())
    r = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', (radii / 1000).astype(np.float32).ravel())
    cu.materials.append(mat); o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); o.parent = parent; return o
def hair_material(name, melanin=.80, red=.25, rough=.33):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'
    for k, v in (('Melanin', melanin), ('Melanin Redness', red), ('Roughness', rough), ('Radial Roughness', .45), ('Random Color', .18), ('Random Roughness', .2)):
        if k in h.inputs: h.inputs[k].default_value = v
    t.links.new(h.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
class Head:
    def __init__(s, b, info):
        me = b.data; V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); s.V = V = V.reshape(-1, 3) * 1000; s.info = info; s.k = info['k']
        g = {x.name: x.index for x in b.vertex_groups}; mem = {q: set() for q in ('body', 'ears')}
        for v in me.vertices:
            for x in v.groups:
                for q in mem:
                    if x.group == g[q]: mem[q].add(v.index)
        zt = V[list(mem['body']), 2].max(); s.polys = [tuple(p.vertices) for p in me.polygons if all(i in mem['body'] and V[i, 2] > zt - 330 for i in p.vertices)]
        s.noear = [p for p in s.polys if not any(i in mem['ears'] for i in p)]
        s.skin = BVHTree.FromPolygons([Vector(v) for v in V], s.polys); s.scalp = BVHTree.FromPolygons([Vector(v) for v in V], s.noear)
    def F(s, px): return -(px - s.info['p0']) * s.k
    def Z(s, py): return s.info['z0'] + (s.eye - py) * s.k
def scatter(head, n, rng, keep):
    T = []
    for p in head.noear:
        for i in range(1, len(p) - 1): T.append((p[0], p[i], p[i + 1]))
    T = np.array(T); A, B, C = (head.V[T[:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(B - A, C - A), axis=1); ce = (A + B + C) / 3; ok = keep(ce); out = []
    wide = keep(ce + [0, 0, 6]) | keep(ce - [0, 0, 6]) | ok; pr = ar * wide; pr /= pr.sum()
    while sum(map(len, out)) < n:
        t = rng.choice(len(T), n, p=pr); r1, r2 = np.sqrt(rng.random((n, 1))), rng.random((n, 1)); P = A[t] * (1 - r1) + B[t] * r1 * (1 - r2) + C[t] * r1 * r2; out.append(P[keep(P)])
    return np.concatenate(out)[:n]
def smooth_noise(x, seed, f): r = np.random.default_rng(seed); w = r.normal(size=(6, x.shape[-1])) * f; ph = r.random(6) * 6.28; return np.sin(x @ w.T + ph).mean(-1)
def groom(b, info, sex):
    r = REF[sex]; q = ST[sex]; head = Head(b, info); head.eye = r['eye_y']; k = head.k; rng = np.random.default_rng(7)
    hx, hy = np.array(q['front']).T
    def keep(P):
        px = info['p0'] - P[:, 1] / k; py = head.eye - (P[:, 2] - info['z0']) / k; ax = np.abs(P[:, 0]) / k
        side = inside(q['side'], px, py + smooth_noise(P, 3, .35) * 3); jag = smooth_noise(P, 5, .5) * 3
        return side & (py < np.interp(ax, hx, hy) + jag) | side & (P[:, 1] > head.F(940 if sex == 'male' else 965))
    R = scatter(head, q['roots'], rng, keep); C = np.array([0, head.F(860 if sex == 'male' else 895), info['z0'] + 38])
    tie = np.array([0, head.F(q['tie'][0]), head.Z(q['tie'][1])]); bun = np.array([0, head.F(q['bun'][0]), head.Z(q['bun'][1])]); ax = unit(bun - tie)
    # the front edge is thicker, so no scalp shows behind the hairline; skin under the hair is dark with short roots
    e = scatter(head, 9000, rng, keep); ey = head.eye - (e[:, 2] - info['z0']) / k; near_edge = keep(e) & (e[:, 1] < head.F(925 if sex == 'male' else 955)); R = np.concatenate([R, e[near_edge]])
    if 'hairline' not in b.data.attributes: b.data.attributes.new('hairline', 'FLOAT', 'POINT')
    inn = keep(head.V + np.array([0, -2, -5])) & (head.V[:, 2] > info['z0'] - 110); b.data.attributes['hairline'].data.foreach_set('value', inn.astype(np.float32) * .9)
    # how far the skull lies from its middle in every direction
    th = np.linspace(0, math.pi, 61); ph = np.linspace(-math.pi, math.pi, 121); tab = np.zeros((61, 121))
    for i, a in enumerate(th):
        for j, c in enumerate(ph):
            d = Vector((math.sin(a) * math.sin(c), -math.sin(a) * math.cos(c), math.cos(a))); h = head.scalp.ray_cast(Vector(C) + d * 260, -d, 250); tab[i, j] = (h[0] - Vector(C)).length if h[0] else 80
    def skull(d):
        a = np.arccos(d[..., 2].clip(-1, 1)) / math.pi * 60; c = (np.arctan2(d[..., 0], -d[..., 1]) + math.pi) / (2 * math.pi) * 120; i = a.astype(int).clip(0, 59); j = c.astype(int).clip(0, 119); u, v = a - i, c - j
        return tab[i, j] * (1 - u) * (1 - v) + tab[i + 1, j] * u * (1 - v) + tab[i, j + 1] * (1 - u) * v + tab[i + 1, j + 1] * u * v
    K = 30; t = np.linspace(0, 1, K); n = len(R); d0 = unit(R - C); dT = unit(tie - C)
    # locks: every strand leans to its nearest lock's own path
    li = rng.choice(n, 520, replace=False); lock = R[li]; near = np.concatenate([((R[i:i + 2000, None] - lock[None]) ** 2).sum(-1).argmin(1) for i in range(0, n, 2000)]); lr = np.random.default_rng(11); L_l = lr.normal(size=(520, 4))
    e1 = unit(np.cross(ax, [1, 0, 0])); e2 = np.cross(ax, e1); rel = d0 - (d0 @ dT)[:, None] * dT; an = np.arctan2(rel @ e2, rel @ e1) + rng.normal(0, .10, n)
    end = tie + (np.cos(an)[:, None] * e1 + np.sin(an)[:, None] * e2) * (q['cord'] * .72) * np.sqrt(rng.uniform(.35, 1, n))[:, None]
    dE = unit(end - C); w = np.arccos((d0 * dE).sum(1).clip(-1, 1))[:, None]; sl = (np.sin((1 - t) * w)[..., None] * d0[:, None] + np.sin(t * w)[..., None] * dE[:, None]) / np.sin(w)[..., None].clip(1e-4)
    # sideways sweep so the locks curve round the head and don't run as straight spokes
    side = unit(np.cross(d0, dE)); part = np.clip((head.F(930) - R[:, 1]) / 40, 0, 1) if q['part'] else 0; sag = ((.10 + .26 * part) * np.sign(R[:, 0]) * (np.abs(R[:, 0]) > (0 if q['part'] else 4)) + L_l[near, 0] * .035 + rng.normal(0, .012, n)) * np.clip(w[:, 0], 0, 1.3)
    sl = unit(sl + side[:, None] * (np.sin(math.pi * t) ** 1.1)[None, :, None] * sag[:, None, None])
    backness = np.clip((R[:, 1] - head.F(880 if sex == 'male' else 910)) / 60, 0, 1); depth = np.clip(.62 * rng.beta(1.6, 1.25, 520)[near] + .38 * rng.beta(1.6, 1.25, n), 0, 1)
    lift = (q['lift'] * (1 - backness) + q['back'] * backness) * (1 + .16 * L_l[near, 1]) * np.clip(w[:, 0] / .75, .25, 1)
    prof = np.sin(math.pi * np.clip(t, 0, 1) ** .62) ** .75
    r0 = np.linalg.norm(R - C, axis=1)[:, None]; sk_ = np.minimum(skull(sl), np.maximum(r0, 100) + 3)      # low rays would hit the shoulders
    rad = sk_ + 1.2 * np.minimum(1, t * 12) + (lift * depth)[:, None] * prof
    rE = np.linalg.norm(end - C, axis=1); blend = np.clip((t - .52) / .48, 0, 1); blend = blend * blend * (3 - 2 * blend)
    rad = rad * (1 - blend) + np.maximum(rE[:, None], sk_ + 1) * blend; rad[:, 0] = np.linalg.norm(R - C, axis=1)
    P = C + sl * rad[..., None]; wob = np.stack([smooth_noise(np.c_[np.repeat(near[:, None] * 1.7, 1, 1), np.full((n, 1), z * 9.)], 20 + a, .8) for a, z in ((0, 0), (1, 0), (2, 0))], -1)
    P += (np.sin(t * 9 + near[:, None] * 2.1)[..., None] * L_l[near, None, :3] * .55 + np.sin(t[None] * rng.uniform(5, 16, (n, 1)) + rng.random((n, 1)) * 6.28)[..., None] * rng.normal(0, .45, (n, 1, 3))) * (np.sin(math.pi * t) ** .8)[None, :, None]
    # strands draw together into their lock between root and cord, and each lock waves
    cl = (np.sin(math.pi * t) ** .8)[None, :, None]; P += (P[li[near]] - P) * cl * np.clip(rng.normal(.50, .16, n), .05, .85)[:, None, None]
    P += (np.sin(t[None] * (8 + 3 * L_l[near, 3:4]) + near[:, None] * 1.3)[..., None] * L_l[near, None, 1:4] * (1.5 if sex == 'male' else .9)) * cl
    base = rng.uniform(.034, .058, n)[:, None]; mat = hair_material('hair black'); objs = {}
    objs['hair_main'] = curves('hair_main', P, base * np.ones(K), mat, b)
    # the bun: hair from the cord wound over a ball
    m = 5200 if sex == 'male' else 9000; bu = []; br = np.array(q['bunr']); K2 = 34; u = np.linspace(0, 1, K2)
    a1 = unit(np.cross(ax, [0, 0, 1])); a2 = np.cross(ax, a1)
    if sex == 'male':
        a0 = rng.random(m) * 6.28; tw = rng.normal(2.3, .25, m); sh = rng.uniform(.90, 1.02, m); la = np.linspace(-1.12, 1.5, K2)[None] * np.ones((m, 1)); lo = a0[:, None] + tw[:, None] * u
        lk = rng.integers(0, 46, m); lkd = np.random.default_rng(5).normal(size=(46, 2)); a0 = lk / 46 * 6.28 + rng.normal(0, .045, m); lo = a0[:, None] + (2.0 + .35 * lkd[lk, 0])[:, None] * u; rr = sh[:, None] * (1 + .035 * lkd[lk, 1])[:, None] * (1 + .02 * np.sin(lo * 9 + la * 3)); p2 = bun + (np.cos(la) * rr)[..., None] * (np.cos(lo)[..., None] * a1 * br[0] + np.sin(lo)[..., None] * a2 * br[1]) + (np.sin(la) * rr)[..., None] * ax * br[2]
    else:   # two plaited ropes wound round and over one another
        rp = rng.integers(0, 3, m); st = rng.random(m); sp = .36; T_ = 1.65; s_ = st[:, None] * 2 * math.pi * T_ + u * sp * 6.28; hgt = -.62 + 1.38 * (s_ / (2 * math.pi * (T_ + sp))); ring = np.sqrt(np.clip(1 - hgt ** 2 * .72, .12, 1))
        cen = bun + (np.cos(s_) * ring * .66)[..., None] * a1 * br[0] + (np.sin(s_) * ring * .66)[..., None] * a2 * br[1] + (hgt * .70)[..., None] * ax * br[2]
        out = unit(np.cos(s_)[..., None] * a1 + np.sin(s_)[..., None] * a2); up = ax; ph2 = s_ * 2.7 + rp[:, None] * 2.094; q1 = rng.random(m) * 6.28; q2 = np.sqrt(rng.random(m)) * 9.2; g1 = q1[:, None] + ph2 * .35
        p2 = cen + out * (np.cos(ph2) * 7.6 + np.cos(g1) * q2[:, None])[..., None] + up * (np.sin(ph2) * 8.6 + np.sin(g1) * q2[:, None])[..., None]
        la = np.linspace(-1.3, 1.4, K2)[None] * np.ones((2600, 1)); lo = rng.random((2600, 1)) * 6.28 + 2 * u; p2 = np.concatenate([p2, bun + ((np.cos(la) * .74)[..., None] * (np.cos(lo)[..., None] * a1 * br[0] + np.sin(lo)[..., None] * a2 * br[1]) + (np.sin(la) * .74)[..., None] * ax * br[2])])
    objs['hair_bun'] = curves('hair_bun', p2, np.full(p2.shape[:2], .05), mat, b)
    # loose hair: temples, before the ears, nape, and short flyaways over the whole head
    def loose(name, roots, dirs, length, curl, rs, K3=22, gid=None):
        s3 = np.linspace(0, 1, K3); m3 = len(roots); q_ = roots.copy(); d_ = unit(dirs); out_ = [q_.copy()]; fq = rng.uniform(4, 9, (m3, 1)); f0_ = rng.random((m3, 3)) * 6.28; st_ = (length / (K3 - 1))[:, None]; tr = rng.normal(0, .16, (m3, 3)) * [1, 1, .2]
        gx = np.sign(roots[:, :1]) * .05
        if gid is not None: G = rng.normal(0, 1, (400, 3)); tr = G[gid] * [.17, .17, .05] + tr * .22; f0_ = G[gid] * 3 + rng.normal(0, .25, (m3, 3)); fq = 6 + 1.6 * G[gid, :1]; length = length * (1 + .2 * G[gid, 1])[:]; st_ = (length / (K3 - 1))[:, None]
        for z in s3[1:]:
            w_ = min(1, z * 2.6) ** .8; g_ = np.c_[gx, np.zeros((m3, 1)), -np.ones((m3, 1))] + tr + np.sin(fq * z + f0_) * curl * .13 * [1, 1, .1]; v_ = unit(d_ * (1 - w_) + g_ * w_); q_ = q_ + v_ * st_
            for i in range(m3):
                h = head.skin.find_nearest(Vector(q_[i]), 14)
                if h[0] is not None:
                    dd = (Vector(q_[i]) - h[0]).dot(h[1])
                    if dd < 1.1: q_[i] += np.array(h[1]) * (1.1 - dd)
            out_.append(q_.copy())
        P3 = np.stack(out_, 1); return curves(name, P3, rs * (1 - s3 ** 2 * .88)[None] * np.ones((m3, 1)), mat, b)
    px = info['p0'] - R[:, 1] / k; py = head.eye - (R[:, 2] - info['z0']) / k; ax_ = np.abs(R[:, 0]) / k
    if sex == 'male': fr = np.where((px > 905) & (py > 150) & (ax_ > 52) & (ax_ < 84))[0]; bk = np.where((px < 895) & (px > 855) & (py > 228))[0]; nf, nb, lf, lb = 90, 420, (38, 78), (12, 46)
    else: fr = np.where((px > 930) & (py > 140) & (ax_ > 34) & (ax_ < 80))[0]; bk = np.where((px < 935) & (px > 878) & (py > 215))[0]; nf, nb, lf, lb = 420, 420, (95, 165), (40, 130)
    def locks(idx, count, groups, spread):
        g = rng.choice(idx, groups); i = g[rng.integers(0, groups, count)]; return R[i] + rng.normal(0, spread, (count, 3)), i % 400
    def stick(P0): return np.array([list(head.skin.find_nearest(Vector(p))[0]) for p in P0])
    f0, fg = locks(fr, nf, 12 if sex == 'male' else 20, 1.1); f0 = stick(f0); sx = np.sign(f0[:, :1]); objs['hair_front'] = loose('hair_front', f0, np.c_[sx * (.45 if sex == 'male' else .75), np.full(nf, -.55), np.full(nf, .35 if sex == 'male' else -.15)], rng.uniform(*lf, nf), 2.6, .042, gid=fg)
    s0, sg = locks(bk, nb, 60, .9); s0 = stick(s0); sx = np.sign(s0[:, :1]); objs['hair_sideburn'] = loose('hair_sideburn', s0, np.c_[sx * .28, np.full(nb, -.05), np.full(nb, -.8)], rng.uniform(*lb, nb), 2.2, .040, gid=sg)
    na = np.where((py > 325) & (px < 800 + (40 if sex == 'female' else 0)))[0]; n0 = R[rng.choice(na, 320)]; objs['hair_nape'] = loose('hair_nape', n0, np.c_[np.sign(n0[:, :1]) * .15, np.full(320, .5), np.full(320, -.7)], rng.uniform(10, 34, 320), 2.2, .036)
    fi = rng.choice(n, 700, replace=False); f1 = P[fi, 8 + rng.integers(0, 12, 700)]; dr = unit(f1 - C) * .8 + unit(P[fi, 20] - P[fi, 10]) + rng.normal(0, .35, (700, 3)); s3 = np.linspace(0, 1, 14); ln = rng.uniform(8, 26, 700)
    # each flyaway keeps the root and path of a rooted strand up to where it breaks loose
    objs['hair_flyaway'] = curves('hair_flyaway', f1[:, None] + unit(dr)[:, None] * (s3[None] * ln[:, None])[..., None] * [1, 1, .8] + (np.array([0, .3, -1])[None, None] * (s3 ** 2)[None, :, None]) * ln[:, None, None] * .5, .026 * (1 - s3 * .85)[None] * np.ones((700, 1)), mat, b)
    objs['brows'] = brows(head, sex, rng, b); objs['lashes'] = lashes(head, sex, rng, b); cord(head, tie, ax, q, b, sex)
    dg = bpy.context.evaluated_depsgraph_get(); cnt = {o: len(objs[o].evaluated_get(dg).data.curves) for o in objs}
    root = sum(cnt[o] for o in ('hair_main', 'hair_front', 'hair_sideburn', 'hair_nape')); print('STRANDS', sex, 'rooted on the scalp', root, 'all', cnt); return objs
BROW = dict(male=dict(line=[(17, 240), (26, 236), (38, 230.5), (52, 224), (62, 219.5), (70, 222), (79, 227.5)], half=[5.0, 6.6, 7.2, 6.8, 6.0, 4.4, 2.0], n=1300, r=.050, ln=(6.5, 10.5)),
            female=dict(line=[(19.5, 228), (28, 225.5), (40, 221), (52, 218), (62, 217.5), (72, 220), (81, 224.5)], half=[3.4, 4.6, 4.8, 4.4, 3.6, 2.6, 1.3], n=850, r=.036, ln=(5, 8)))
def brows(head, sex, rng, b):
    q = BROW[sex]; k = head.k; X, Y = np.array(q['line']).T; H = np.array(q['half']); n = q['n']; out = []; K = 8; s = np.linspace(0, 1, K)
    for sx in (1, -1):
        for _ in range(n):
            x = X[0] + (X[-1] - X[0]) * rng.beta(1.05, 1.15); y = np.interp(x, X, Y); h = np.interp(x, X, H); v = float(np.clip(rng.normal(0, .52), -1.25, 1.25)); sl = (np.interp(x + 3, X, Y) - np.interp(x - 3, X, Y)) / 6; f = (x - X[0]) / (X[-1] - X[0])
            up = (1 - f) ** 1.6 * 1.2 - v * .42 * (f > .15); d = np.array([1, sl - up * (.9 if f < .3 else .8)]); d /= np.linalg.norm(d); ln = rng.uniform(*q['ln']) * (1 - .3 * f); pts = []
            for a in s:
                bx = x + d[0] * a * ln; by = y - v * h + d[1] * a * ln + sl * 0 + a * a * up * ln * .35; h_ = head.skin.ray_cast(Vector((sx * bx * k, -400, head.Z(by))), Vector((0, 1, 0)))
                pts.append(np.array(h_[0]) + np.array(h_[1]) * (.12 + 1.15 * math.sin(a * 2.2)) if h_[0] else pts[-1] if pts else np.zeros(3))
            out.append(pts)
    P = np.array(out); return curves('brows', P, q['r'] * (1 - s ** 2 * .85)[None] * np.ones((len(P), 1)), hair_material('brow', .97, .3, .45), b)
def lashes(head, sex, rng, b):
    from refs import UP, LOW, INNER, OUTER; V = head.V; out = []; K = 8; s = np.linspace(0, 1, K)
    mir = {i: int(np.argmin(((V - V[i] * [-1, 1, 1]) ** 2).sum(1))) for i in UP + LOW + [INNER, OUTER]}
    for ids, n, L, zz in ((UP, 105 if sex == 'female' else 80, 8.2 if sex == 'female' else 5.2, 1), (LOW, 55, 3.4 if sex == 'female' else 2.6, -1)):
        for sx in (1, -1):
            e = np.array([V[i if sx > 0 else mir[i]] for i in [INNER] + ids + [OUTER]]); o = np.argsort(np.abs(e[:, 0])); e = e[o]; c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))]
            for _ in range(n):
                f = rng.uniform(.10, .99); p = np.array([np.interp(f * c[-1], c, e[:, a]) for a in range(3)]); l = L * rng.uniform(.7, 1.1) * (.55 + .6 * f); d = np.array([sx * (f - .42) * .95 + rng.normal(0, .08), -1., -.12 * zz])
                out.append([p + d / np.linalg.norm(d) * l * a + np.array([0, 0, zz]) * l * .62 * a ** 2 for a in s])
    P = np.array(out); return curves('lashes', P, .042 * (1 - s ** 1.5 * .9)[None] * np.ones((len(P), 1)), hair_material('lash', 1., .2, .4), b)
def cord(head, tie, ax, q, b, sex):
    """three turns of twisted cord round the foot of the bun (his); hers is held by the plait itself"""
    if sex != 'male': return
    a1 = unit(np.cross(ax, [1, 0, 0])); a2 = np.cross(ax, a1); m = bpy.data.materials.new('cord'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.052, .032, .022, 1); p.inputs['Roughness'].default_value = .9
    cu = bpy.data.curves.new('hair_cord', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0021; cu.bevel_resolution = 3
    for ply in range(3):
        n = 520; s = np.linspace(0, 1, n); a = s * 3.35 * 2 * math.pi; rr = q['cord'] + 2.5 + 1.2 * np.sin(s * 3); h = -9 + s * 23; tw = a * 7 + ply * 2.094
        P = tie + ((rr + 2.2 * np.cos(tw))[:, None] * (np.cos(a)[:, None] * a1 + np.sin(a)[:, None] * a2) + (h + 2.2 * np.sin(tw))[:, None] * ax); sp = cu.splines.new('POLY'); sp.points.add(n - 1); sp.points.foreach_set('co', np.c_[P / 1000, np.ones(n)].ravel())
    cu.materials.append(m); o = bpy.data.objects.new('hair_cord', cu); bpy.context.scene.collection.objects.link(o); o.parent = b
