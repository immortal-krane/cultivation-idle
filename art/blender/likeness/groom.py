"""Rooted hair as Blender curves, shaped to the outline the owner's close-ups draw. Every scalp strand starts on the skin, follows its own
path inside the drawn silhouette and has its own radius. Counts are curves of the evaluated object; brows, lashes, bun coils and cord are counted apart.
All lengths here are head space mm, all pictures positions are px of PlayerConcepts/Details."""
import numpy as np, math, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from refs import REF
from person import curve
ST = dict(
 male=dict(roots=44000, side=[(1000, 174), (966, 172), (950, 160), (932, 170), (918, 190), (906, 216), (892, 250), (882, 285), (868, 285), (852, 262), (846, 214), (815, 203), (792, 225), (785, 275), (782, 330), (762, 352), (700, 352), (600, 300), (600, 40), (990, 40)],
   front=[(0, 169), (7, 165), (20, 160), (36, 155), (52, 152.5), (64, 155), (73, 166), (81, 190), (89, 218), (94, 245)], tie=(752, 84), bun=(722, 42), bunr=(58, 57, 54), cord=44, part=0, edge=925,
   # y px: how far the hair reaches forward, back (profile) and sideways (front)
   shell=[(57, 862, 800, 34), (62, 892, 795, 62), (69, 916, 788, 78), (80, 950, 772, 92), (100, 973, 745, 104), (120, 986, 722, 115), (140, 992, 703, 124), (160, 990, 682, 129), (180, 984, 670, 132), (200, 984, 665, 132), (220, 984, 666, 129), (240, 980, 668, 120), (270, 975, 678, 108), (300, 960, 694, 98), (325, 940, 715, 88), (350, 930, 738, 78)]),
 female=dict(roots=46000, side=[(1030, 160), (1002, 160), (978, 174), (958, 200), (928, 228), (915, 262), (905, 280), (892, 280), (880, 250), (872, 216), (846, 208), (822, 232), (815, 285), (812, 335), (796, 362), (740, 362), (620, 300), (620, 30), (1015, 30)],
   front=[(0, 152), (12, 151), (30, 154), (48, 162), (62, 180), (74, 204), (95, 240)], tie=(752, 82), bun=(730, 60), bunr=(72, 72, 66), cord=30, part=1, edge=955,
   shell=[(40, 872, 842, 30), (45, 900, 822, 46), (51, 924, 804, 62), (58, 946, 786, 75), (69, 970, 768, 89), (84, 991, 752, 102), (98, 1004, 742, 111), (114, 1012, 733, 118), (138, 1017, 722, 129), (160, 1015, 706, 135), (180, 1018, 694, 138), (200, 1018, 687, 138), (220, 1018, 684, 136), (240, 1016, 685, 130), (270, 1010, 690, 117), (300, 1000, 700, 102), (330, 980, 722, 88), (358, 960, 765, 74)]))
# loose locks drawn as paths: (half width in the front view, profile x, y); n strands, spread at the root and further on, wave
FREE = dict(
 male=[([(60, None, 153), (68, None, 166), (72, None, 188), (73, None, 210), (76, None, 232), (80, None, 250)], 16, 6.5, 4, 1.5), ([(66, None, 154), (76, None, 168), (80, None, 192), (82, None, 214), (86, None, 238)], 26, 6, 4, 1.4), ([(72, None, 162), (82, None, 182), (88, None, 205), (92, None, 230)], 60, 6, 4, 1.4),
  ([(88, 890, 226), (95, 884, 250), (97, 878, 275), (95, 874, 300), (93, 872, 322)], 260, 6.5, 2.6, 1.), ([(90, 880, 240), (97, 874, 265), (97, 868, 292), (94, 870, 318), (92, 868, 342)], 70, 4, 2.2, 1.2), ([(92, 868, 232), (99, 862, 256), (99, 860, 278), (96, 856, 296)], 50, 3, 2.2, 1.)],
 female=[([(6, 1004, 132), (22, 1011, 133), (44, 1014, 153), (60, 1006, 186), (73, 986, 216), (84, 960, 250), (93, 938, 290), (96, 922, 326)], 240, 7.5, 5.5, 1.2), ([(12, 998, 127), (34, 1005, 131), (56, 999, 157), (74, 976, 196), (90, 942, 232), (102, 914, 272), (107, 894, 312)], 260, 8, 6, 1.2), ([(50, 1000, 146), (66, 985, 172), (78, 968, 204), (88, 950, 238), (95, 930, 276), (103, 912, 318), (102, 908, 346), (94, 916, 380), (92, 928, 408)], 120, 5, 2.6, 1.4), ([(66, 975, 168), (82, 955, 205), (95, 930, 238), (106, 900, 280), (112, 880, 325), (107, 877, 360), (104, 884, 398), (110, 876, 446)], 120, 5, 2.4, 1.6),
  ([(78, 948, 196), (96, 918, 226), (110, 895, 262), (118, 884, 300), (116, 878, 340), (106, 880, 382), (100, 884, 415)], 80, 4, 2.6, 1.6), ([(110, 862, 206), (126, 850, 236), (135, 848, 272), (130, 852, 312), (124, 862, 352), (112, 866, 392), (98, 872, 420)], 46, 5, 3.4, 2.), ([(6, 1004, 130), (28, 1020, 128), (50, 1031, 156), (65, 1031, 196), (72, 1022, 232)], 30, 3, 2.2, .8),
  ([(56, 992, 158), (72, 976, 190), (83, 960, 226), (88, 946, 262), (90, 938, 300), (91, 934, 330)], 46, 3.2, 2.0, 1.), ([(70, 968, 172), (88, 940, 215), (100, 915, 250), (106, 898, 285)], 90, 5, 3, 1.)])
def inside(P_, x, y):
    c = np.zeros(len(x), bool); P = np.array(P_, float); j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]; m = ((a[1] > y) != (b[1] > y)) & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] + 1e-9) + a[0]); c ^= m; j = i
    return c
def unit(v): return v / np.linalg.norm(v, axis=-1, keepdims=True).clip(1e-9)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
XF = [None, 1.]
def curves(name, paths, radii, mat):
    n, k, _ = paths.shape; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n); cu.position_data.foreach_set('vector', XF[0](paths).astype(np.float32).ravel())
    r = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', (np.broadcast_to(radii, (n, k)) * XF[1] / 1000).astype(np.float32).ravel()); cu.materials.append(mat); o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); return o
def hair_material(name, colour=(.0108, .0074, .0056), rough=.36, tuck=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'
    for k, v in (('Color', (*colour, 1)), ('Roughness', rough), ('Radial Roughness', .5), ('Random Color', .5), ('Random Roughness', .3), ('Coat', .06)):
        if k in h.inputs: h.inputs[k].default_value = v
    out = h.outputs[0]
    if tuck:      # the last stretch lies in the shadow under the bun
        hi = t.nodes.new('ShaderNodeHairInfo'); mr = t.nodes.new('ShaderNodeMapRange'); t.links.new(hi.outputs['Intercept'], mr.inputs[0]); mr.inputs[1].default_value = .64; mr.inputs[2].default_value = .93; mr.inputs[4].default_value = .92
        dk = t.nodes.new('ShaderNodeBsdfDiffuse'); dk.inputs[0].default_value = (.007, .005, .004, 1); mx = t.nodes.new('ShaderNodeMixShader'); t.links.new(mr.outputs[0], mx.inputs[0]); t.links.new(out, mx.inputs[1]); t.links.new(dk.outputs[0], mx.inputs[2]); out = mx.outputs[0]
    t.links.new(out, t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
class Head:
    def __init__(s, f):
        i = f.info; s.k = i['k']; s.p0 = i['p0']; s.eye = i['eye_y']; s.V = V = f.W; ls, st = f.d['loops'], f.d['starts']; ends = np.r_[st[1:], len(ls)]; hv = V[:, 2] > -170; r = REF[f.sex]
        s.polys = [ls[a:b].tolist() for a, b in zip(st, ends) if hv[ls[a:b]].all()]; s.skin = BVHTree.FromPolygons([Vector(v) for v in V], s.polys)
    def F(s, px): return -(np.asarray(px, float) - s.p0) * s.k
    def Z(s, py): return (s.eye - np.asarray(py, float)) * s.k
    def px(s, P): return s.p0 - P[..., 1] / s.k, s.eye - P[..., 2] / s.k, np.abs(P[..., 0]) / s.k
def noise(x, seed, f): r = np.random.default_rng(seed); w = r.normal(size=(6, x.shape[-1])) * f; ph = r.random(6) * 6.28; return np.sin(x @ w.T + ph).mean(-1)
def groom(f, E=None):
    """E: another stage's hair on the same head (early_hair.py); without it, the Mortal hair"""
    sex = f.sex; r = REF[sex]; q = dict(ST[sex], **(E.st if E else {})); head = Head(f); k = head.k; rng = np.random.default_rng(7); male = sex == 'male'; XF[0] = f.X; XF[1] = f.g; mat = hair_material('hair'); objs = {}
    hx, hy = np.array(q['front']).T; ear = [(a, b) for a, b in ((r['ear']['front'][0] + 1, r['ear']['front'][1]), (r['ear']['top'][0] + 14, r['ear']['top'][1] + 6), (r['ear']['top'][0], r['ear']['top'][1] + 2), (r['ear']['back'][0] + 6, r['ear']['back'][1] - 14), (r['ear']['back'][0] + 2, r['ear']['back'][1] + 6), (r['ear']['lobe'][0] - 14, r['ear']['lobe'][1] - 12), r['ear']['lobe'], (r['ear']['front'][0] + 1, r['ear']['front'][1] + 30))]
    def keep(P, grid=False):
        px, py, ax = head.px(P); j2 = 0 if grid else rng.normal(0, 2.4, len(P)); side = inside(q['side'], px + j2, py + noise(P, 3, .35) * 4 + j2); jag = noise(P, 5, .5) * 3.5 + noise(P, 6, 2.2) * 2.5 + (0 if grid else rng.normal(0, 2.6, len(P))) ; return side & ((py < np.interp(ax, hx, hy) + jag) | (px < q['edge'] + 15)) & ~((q['part'] > 0) & (np.abs(P[:, 0] / k + 2.2 * noise(P, 12, .16) + .9 * noise(P, 13, .6)) < .20 + .55 * (noise(P, 8, .5) + .3)) & (px > 990))
    T = np.array([(p[0], p[i], p[i + 1]) for p in head.polys for i in range(1, len(p) - 1)]); A, B, D = (head.V[T[:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(B - A, D - A), axis=1); ce = (A + B + D) / 3; ok = np.any([keep(ce + o, True) for o in ([0, 0, 0], [0, 0, 9], [0, 0, -9], [0, 9, 0], [0, -9, 0])], 0)
    edge = head.px(ce)[0] > q['edge']; w = ar * ok * np.where(edge, 1.7, 1.); w /= w.sum()
    def scatter(n):
        out = []
        while sum(map(len, out)) < n: t = rng.choice(len(T), n, p=w); a, b = np.sqrt(rng.random((n, 1))), rng.random((n, 1)); P = A[t] * (1 - a) + B[t] * a * (1 - b) + D[t] * a * b; far = np.arccos((unit(P - C) @ unit(tie - C)).clip(-1, 1)); lo_ = rng.uniform(.40, .62, n); lo_ = np.where(E.loose(P), rng.uniform(.13, .24, n), lo_) if hasattr(E, 'long') else lo_; out.append(P[keep(P) & (far > lo_)])
        return np.concatenate(out)[:n]
    inn = np.mean([keep(head.V + o, True) for o in ([0, -4, -5], [0, -8, -9], [0, 6, -5], [0, -1, -1], [0, -10, 0], [0, 0, -12])], 0) ** 2 * (head.V[:, 2] > -110); f.body.data.attributes['hairline'].data.foreach_set('value', (inn * .8).astype(np.float32))
    C = np.array([0, float(head.F(850 if male else 885)), float(head.Z(190))]); tie = np.array([0, float(head.F(q['tie'][0])), float(head.Z(q['tie'][1]))]); bun = np.array([0, float(head.F(q['bun'][0])), float(head.Z(q['bun'][1]))]); ax = unit(bun - tie)
    # distance from the middle to the skin, and to the drawn outline, in every direction
    th = np.linspace(0, math.pi, 61); ph = np.linspace(-math.pi, math.pi, 121); tab = np.zeros((61, 121)); dirs = np.stack([np.sin(th)[:, None] * np.sin(ph), -np.sin(th)[:, None] * np.cos(ph), np.cos(th)[:, None] * np.ones(121)], -1)
    for i in range(61):
        for j in range(121): h = head.skin.ray_cast(Vector(C + dirs[i, j] * 160), Vector(-dirs[i, j]), 150); tab[i, j] = (h[0] - Vector(C)).length if h[0] else 80
    S = np.array(q['shell'], float)
    def out_of(P):
        px = head.p0 - P[..., 1] / k; py = head.eye - P[..., 2] / k; fr, bk, hw = (np.interp(py, S[:, 0], S[:, i]) for i in (1, 2, 3)); m = (fr + bk) / 2; a = (fr - bk) / 2; v = (np.abs(px - m) / a) ** 2.25 + (np.abs(P[..., 0]) / k / hw) ** 2.25; return np.where(py < S[0, 0], 9., v)
    lo, hi = np.full((61, 121), 40.), np.full((61, 121), 190.)
    for _ in range(18): md = (lo + hi) / 2; o_ = out_of(C + dirs * md[..., None]) > 1; hi = np.where(o_, md, hi); lo = np.where(o_, lo, md)
    shell = np.maximum(lo, tab + 1.5)
    def look(tb, d):
        a = np.arccos(d[..., 2].clip(-1, 1)) / math.pi * 60; c = (np.arctan2(d[..., 0], -d[..., 1]) + math.pi) / (2 * math.pi) * 120; i = a.astype(int).clip(0, 59); j = c.astype(int).clip(0, 119); u, v = a - i, c - j; return tb[i, j] * (1 - u) * (1 - v) + tb[i + 1, j] * u * (1 - v) + tb[i, j + 1] * (1 - u) * v + tb[i + 1, j + 1] * u * v
    K = 34; t = np.linspace(0, 1, K); e1 = unit(np.cross(ax, [1, 0, 0])); e2 = np.cross(ax, e1); dT = unit(tie - C)
    def paths(R, dep, twist, sweep):
        """from root to cord: round the head, dipping at the sides as drawn, dep = how near the drawn outline it rides"""
        d0 = unit(R - C); rel = d0 - (d0 @ dT)[:, None] * dT; an = np.arctan2(rel @ e2, rel @ e1) + twist; end = tie + (np.cos(an)[:, None] * e1 + np.sin(an)[:, None] * e2) * (q['cord'] * k * q.get('neck', .98 if male else 1.55)) * (.80 + .20 * dep)[:, None] + ax * (4 if male else 9); dE = unit(end - C)
        w_ = np.arccos((d0 * dE).sum(1).clip(-1, 1))[:, None]; sl = (np.sin((1 - t) * w_)[..., None] * d0[:, None] + np.sin(t * w_)[..., None] * dE[:, None]) / np.sin(w_)[..., None].clip(1e-4)
        px, py, _ = head.px(R); sd = unit(np.cross(d0, dE)); want = np.c_[np.sign(R[:, 0]) * (.9 if q['part'] else .35), 0 * px, -np.ones(len(R)) * .8]; sd *= np.sign((sd * want).sum(1) + 1e-9)[:, None]
        fore = ss(850, 960, px) if male else ss(962, 1012, px); axr = np.abs(R[:, 0]) / k; amt = (fore * ((.86 - .40 * ss(8, 55, axr)) if q['part'] else .20 * ss(0, 60, axr)) + sweep) * np.clip(w_[:, 0], 0, 1.4) * q.get('dip', 1.)
        sl = unit(sl + sd[:, None] * (np.sin(math.pi * t ** (.55 if q['part'] else .85)))[None, :, None] * amt[:, None, None]); sk = look(tab, sl); sh = look(shell, sl)
        env = (1 - np.exp(-t * w_ / (.13 if male else .11))) ; rad = sk + .8 * np.minimum(1, t * 10) + (sh - sk).clip(0) * dep[:, None] * env * (.25 + .75 * ss(.25, .85, w_)); 
        if q['part']: Q_ = C + sl * sk[..., None]; pf = head.p0 - Q_[..., 1] / k; gv = 1 - ss(940, 985, pf) * ss(92, 122, head.eye - Q_[..., 2] / k) * (1 - ss(.5, 13, np.abs(Q_[..., 0]) / k)) * .72; rad = sk + (rad - sk) * gv
        bl = ss(q.get('rise', .70), 1, t); rad = rad * (1 - bl) + np.maximum(np.linalg.norm(end - C, axis=1)[:, None], sk + 1) * bl; rad[:, 0] = np.linalg.norm(R - C, axis=1)
        return C + sl * rad[..., None], sl
    # locks: a guide path each; a strand is drawn towards its lock between root and cord, top locks ride on the outline, the rest fill below
    n = q['roots']
    if hasattr(E, 'long'): w = w * (1 + 7 * E.loose(ce) * (np.arccos((unit(ce - C) @ unit(tie - C)).clip(-1, 1)) < .70)); w /= w.sum()
    R = scatter(n); L = 520 if male else 700; li = rng.choice(n, L, replace=False); G = np.random.default_rng(11).normal(size=(L, 6)); near = np.concatenate([(((R[i:i + 1500, None] - R[li][None]) * [1, 1, 1]) ** 2).sum(-1).argmin(1) for i in range(0, n, 1500)])
    dl = np.where(np.arange(L) % 5 < 3, rng.uniform(.82, 1.0, L), rng.uniform(.35, .8, L)); _, ry_, rx_ = head.px(R); crown = (0. if male else q.get('crown', 1.)) * (1 - ss(40, 85, rx_)) * (1 - ss(150, 190, ry_)); dl = dl + (.90 + .09 * dl - dl) * crown[li]; gp, gs = paths(R[li], dl, G[:, 0] * .10, G[:, 1] * .045); side = unit(np.cross(gs[:, 1:] - gs[:, :-1] + 1e-9, gs[:, 1:])); side = np.concatenate([side, side[:, -1:]], 1)
    en = np.sin(math.pi * t) ** .6 * (1 - .92 * ss(.45, .85, t)); amp = q.get('amp', 5.0 if male else 2.3); short = lambda Q: ss(10, 120, np.linalg.norm(np.diff(Q, axis=1), axis=-1).sum(1))[:, None]; lg_ = short(gp); amp = amp * lg_ * (1 - .5 * crown[li])[:, None]; ph_ = G[:, 2:3] * 3; fq = (1.6 + .5 * np.abs(G[:, 3:4])) * (.35 + .65 * lg_) * (2 * math.pi) * (1.5 if male else .8); gp = gp + side * (np.sin(fq * t + ph_) * amp * en)[..., None] + gs * (np.cos(fq * t * .8 + ph_ * 2) * amp * .45 * en - amp * .3 * en)[..., None]
    solo = rng.random(n) < q.get('solo', .34 if male else .22); dep = np.where(solo, rng.uniform(.05, .90, n), np.clip(dl[near] + rng.normal(0, .05, n), .03, 1.02)); P, sl = paths(R, dep, G[near, 0] * .10 + rng.normal(0, .05, n), G[near, 1] * .045 + rng.normal(0, .008, n))
    hold = np.where(solo, rng.uniform(.0, .45, n), np.clip(rng.normal(.80, .09, n), .4, .97)) * (1 - .55 * crown); cl = ss(0, .30, t)[None] * hold[:, None] * (1 - (0 if male else .72) * ss(.38, .72, t)); ls_ = short(P); P = P + (gp[near] - P) * (cl * ls_)[..., None]
    P += (np.sin(t[None] * rng.uniform(5, 15, (n, 1)) + rng.random((n, 1)) * 6.28)[..., None] * rng.normal(0, .38, (n, 1, 3))) * en[None, :, None] * ls_[..., None]
    fly = rng.random(n) < q.get('fly', .09 if male else .05); P += sl * (np.sin(math.pi * np.clip((t[None] - rng.uniform(0, .4, (n, 1))) / rng.uniform(.25, .45, (n, 1)), 0, 1)) * rng.gamma(2., 1.9 if male else 1.5, (n, 1)) * fly[:, None] * ls_)[..., None]
    px, py, axx = head.px(P); ec = np.mean(ear, 0); hit = (inside([(ec[0] + (a - ec[0]) * .84, ec[1] + 3 + (b - ec[1]) * .84) for a, b in ear], px.ravel(), py.ravel()) & (axx.ravel() > 70)).reshape(px.shape).any(1); mid = np.linalg.norm(P - C, axis=-1); low = (mid < look(tab, sl) + .25) & (t > .02); P = np.where(low[..., None], C + sl * (look(tab, sl) + .25 + .6 * rng.random((n, 1)))[..., None], P); good = ~hit; P = P[good]; R = R[good]

    if hasattr(E, 'long'): dn = E.loose(R); objs['hair_long'] = curves('hair_long', *E.long(head, R[dn]), mat); P, R = P[~dn], R[~dn]
    base = rng.uniform(.046, .078, len(P))[:, None]; objs['hair_main'] = curves('hair_main', P, base * np.r_[np.linspace(.40, 1, 6), np.ones(K - 10), np.linspace(.9, .25, 4)], hair_material('hair_main', tuck=True))
    objs['hair_bun'] = curves('hair_bun', *(E.coil(q, k, bun, tie, ax, rng) if E and not male else coil(q, k, male, bun, tie, ax, rng)), mat)
    # drawn loose locks, both sides, each strand rooted on the skin
    def ahead(x, y):
        h = head.skin.ray_cast(Vector((x * k, -300, float(head.Z(y)))), Vector((0, 1, 0))); return head.p0 - (h[0][1] - 3.) / k
    out = []; K3 = 40; s3 = np.linspace(0, 1, K3)
    for pts, m, s0, s1, wave in (E.free if E else FREE[sex]):
        g = np.array(pts, float); c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.nan_to_num(g), axis=0), axis=1))]; c /= c[-1]
        for sx in (1, -1):
            jit = rng.normal(0, 2.2, g.shape); jit[0] = 0; g2 = g + jit; ln = 1 - rng.beta(1.2, 3.2, m) * .55; g2 = g2 if np.isfinite(g[0, 1]) else np.c_[g2[:, 0], [ahead(sx * a_, b_) for a_, b_ in g2[:, [0, 2]]], g2[:, 2]]; X = np.stack([curve(np.c_[c, g2[:, a]], (s3[None] * ln[:, None]).ravel()).reshape(m, K3) for a in range(3)], -1); W3 = np.stack([sx * X[..., 0] * k, head.F(X[..., 1]), head.Z(X[..., 2])], -1)
            sub = rng.integers(0, max(2, m // 14), m); sg = rng.normal(0, 1, (max(2, m // 14), 3)); off = sg[sub] * .75 + rng.normal(0, .45, (m, 3)); wid = (s0 + (s1 - s0) * ss(0, .35, s3)) * (1 + .5 * s3 ** 2); W3 += off[:, None] * wid[None, :, None] * k * [1, 1, .6]
            W3 += np.sin(s3[None] * (7 + 2 * sg[sub, :1]) + sg[sub, 1:2] * 3 + rng.normal(0, .25, (m, 1)))[..., None] * (sg[sub] * wave * .8 + rng.normal(0, .3, (m, 3)))[:, None] * (s3 ** .8)[None, :, None]
            out.append(W3)
    # her parting: locks laid from the middle line outwards over the front hair, as the close-up draws them. (front x, y); depth comes from the drawn outline
    if q['part']:
        def over(x, y): fr, bk, hw = (np.interp(y, S[:, 0], S[:, i]) for i in (1, 2, 3)); a_ = (fr - bk) / 2; return (fr + bk) / 2 + a_ * np.clip(1 - (np.abs(x) / hw).clip(0, 1) ** 2.25, 0, 1) ** (1 / 2.25)
        FAN = [([(1, 147), (16, 139), (38, 146), (62, 168), (82, 200), (98, 236)], 170), ([(1, 142), (15, 129), (38, 130), (66, 148), (92, 182), (110, 222)], 170), ([(1, 136), (14, 119), (36, 114), (66, 126), (98, 158), (120, 198)], 150), ([(1, 130), (11, 109), (29, 98), (56, 101), (88, 124), (114, 160)], 130), ([(1, 124), (8, 101), (22, 85), (44, 80), (70, 90), (94, 112)], 100), ([(1, 118), (5, 97), (14, 78), (29, 66), (47, 63), (66, 70)], 70)]
        for (pts, m) in FAN:
            for sx in (1, -1):
                g = np.array(pts, float); g[1:] += rng.normal(0, 1.8, (len(g) - 1, 2)); c = np.linspace(0, 1, len(g)); ln = 1 - rng.beta(1.3, 1.6, m) * .62; sub = rng.integers(0, 7, m); sg = rng.normal(0, 1, (7, 3)); w_ = (s3[None] * ln[:, None]); X = np.stack([curve(np.c_[c, g[:, a]], w_.ravel()).reshape(m, K3) for a in (0, 1)], -1)
                wd = 1.2 + 7.5 * ss(0, .55, s3); X[..., 0] += (sg[sub, 0] * .8 + rng.normal(0, .35, m))[:, None] * wd * .55; X[..., 1] += (sg[sub, 1] * .85 + rng.normal(0, .35, m) + 0)[:, None] * wd + rng.uniform(-3, 3, m)[:, None] * (1 - s3); X[..., 0] = np.maximum(X[..., 0], .35 + .5 * rng.random((m, 1)))
                X[..., 1] += np.sin(s3 * 8 + sg[sub, 2:3] * 3) * 1.6 * s3; sh_ = over(X[..., 0], X[..., 1]); up = ss(0, .42, w_); ride = rng.uniform(-3.5, 1.5, (m, 1)) + sg[sub, 2:3] * .8; root = np.array([ahead(sx * X[a, 0, 0], X[a, 0, 1]) for a in range(m)])[:, None]; gap = root - over(X[:, :1, 0], X[:, :1, 1]); Yp = sh_ + ride * up + gap * (1 - up) - 7 * ss(.45, 1, s3)[None]
                out.append(np.stack([sx * X[..., 0] * k, head.F(Yp), head.Z(X[..., 1])], -1))
    # nape wisps and short hairs at the edge
    px, py, axx = head.px(R); na = np.where((py > (300 if male else 318)) & (px < (775 if male else 815)))[0]; m = q.get('nape', 700); na = na if m else np.zeros(1, int); i = rng.choice(na, m); d_ = unit(np.c_[np.sign(R[i, 0]) * .25 + rng.normal(0, .25, m), 1.0 + rng.normal(0, .4, m), -.75 + rng.normal(0, .2, m)]); ln = rng.gamma(3.2, 6.2 if male else 9., m).clip(6, 46 if male else 74)
    cu_ = rng.normal(0, 1, (m, 3)) * .32; W3 = R[i][:, None] + d_[:, None] * (s3[None] * ln[:, None])[..., None] + (cu_[:, None] + np.array([0, -.25, -.35])) * (s3[None] ** 2 * ln[:, None])[..., None] + np.sin(s3[None] * 6 + rng.random((m, 1)) * 6)[..., None] * rng.normal(0, .7, (m, 1, 3)) * s3[None, :, None]; out.append(W3)
    e_ = np.where((px > q['edge'] - 5) & ~keep(R + np.array([0, -2., -6.]), True))[0]; m = min(2600, len(e_) * 2); i = rng.choice(e_, m); tt = rng.uniform(.10, .30, m)[:, None] * s3 * (K - 1); a_ = tt.astype(int).clip(0, K - 2); fr = (tt - a_)[..., None]; W3 = P[i][np.arange(m)[:, None], a_] * (1 - fr) + P[i][np.arange(m)[:, None], a_ + 1] * fr + np.c_[rng.normal(0, 1.0, m), 0 * tt[:, 0], -rng.uniform(.3, 3.6, m)][:, None] + rng.normal(0, 1.6, (m, 1, 3)) * (s3 ** 1.4)[None, :, None]; ne = m; out.append(W3)
    F_ = np.concatenate(out); o0 = F_[:, 0].copy()
    for a in range(len(F_)):
        h = head.skin.find_nearest(Vector(o0[a])); root = np.array(h[0]); F_[a] += (root - o0[a]) * (1 - s3[:, None]) ** 3
        for b in range(1, K3):
            h = head.skin.find_nearest(Vector(F_[a, b]), 15)
            if h[0] is not None:
                dd = (Vector(F_[a, b]) - h[0]).dot(h[1]); mn = .5 + min(1.2, b * .12)
                if dd < mn: F_[a, b:] += np.array(h[1]) * (mn - dd) * (1 if b < K3 - 1 else 1)
    objs['hair_loose'] = curves('hair_loose', F_, (rng.uniform(.030, .052, len(F_)) * np.where(np.arange(len(F_)) < (len(F_) - ne), 1, .62))[:, None] * (1 - s3 ** 3 * .85), mat)
    objs['brows'] = brows(head, sex, rng); objs['lashes'] = lashes(f, head, sex, rng)
    if E is None: cord(f, head, tie, ax, q, sex)
    elif male: E.band(f, tie, ax)
    else:
        def across(x, y): fr, bk, hw = (np.interp(y, S[:, 0], S[:, i]) for i in (1, 2, 3)); m = (fr + bk) / 2; a_ = (fr - bk) / 2; return hw * np.clip(1 - np.clip(np.abs(x - m) / a_, 0, 1) ** 2.25, 0, 1) ** (1 / 2.25)
        if hasattr(E, 'long'): E.band(f, tie, ax)
        objs['hair_plaits'] = curves('hair_plaits', *E.plaits(head, C, across, rng), mat)
    dg = bpy.context.evaluated_depsgraph_get(); cnt = {o: len(objs[o].evaluated_get(dg).data.curves) for o in objs}; print('STRANDS', sex, 'rooted on the scalp', cnt['hair_main'] + cnt['hair_loose'] + cnt.get('hair_long', 0), 'all', cnt); f.hair = objs; f.counts = cnt; return objs
def coil(q, k, male, bun, tie, ax, rng):
    a1 = np.array([1., 0, 0]); a2 = np.cross(ax, a1); K = 40; u = np.linspace(0, 1, K); br = np.array(q['bunr']) * k
    if male:   # hair out of the cord wound once and a half over a ball, in broad locks
        m = 15000; g = np.where(np.arange(m) % 2 == 0, rng.random(m) * 60, rng.integers(0, 60, m)); gi = g.astype(int); G = np.random.default_rng(5).normal(size=(60, 4)); lo = (g / 60 * 6.283 + rng.normal(0, .062, m))[:, None] + (1.7 + .3 * G[gi, 0])[:, None] * u; la = -1.15 + (2.80 + .10 * G[gi, 1])[:, None] * u; rr = np.where(np.arange(m) % 2 == 0, rng.uniform(.78, .96, m), .97 + .035 * G[gi, 2] + rng.normal(0, .008, m))[:, None] * (1 + .018 * np.sin(la * 5 + G[gi, 3:4] * 3))
        P = bun + (np.cos(la) * rr)[..., None] * (np.cos(lo)[..., None] * a1 * br[0] + np.sin(lo)[..., None] * a2 * br[1]) + (np.sin(la) * rr)[..., None] * ax * br[2]
        fl = rng.random(m) < .02; P += (P - bun) * (np.sin(math.pi * u)[None] * rng.uniform(.03, .13, (m, 1)) * fl[:, None])[..., None]; return P, rng.uniform(.05, .08, (m, 1))
    out = []; rad = []   # two thick plaited ropes: a wide ring at the foot, a smaller one on top, and a filled middle
    for at, ring, rope, m, seed, tilt in ((6, 54, 32, 17000, 1, .0), (47, 31, 32, 12000, 2, .25)):
        c = tie + ax * at * k; st = rng.random(m); sp = rng.uniform(.18, .34, m); s = (st[:, None] + sp[:, None] * u) * 2 * math.pi; ply = rng.integers(0, 3, m); lk = rng.integers(0, 9, m); lg = np.random.default_rng(seed).normal(size=(3, 9, 2)); tw = 1.9 * s + ply[:, None] * 2.0944; wob = 1 + .05 * np.sin(s * 2 + seed)
        rd = np.cos(s)[..., None] * a1 + np.sin(s)[..., None] * a2; cen = c + rd * (ring * k * wob)[..., None] + ax * (np.sin(s + 1) * tilt * 8 * k)[..., None]; pr = rope * k * .56; qr = rope * k * .54
        ang = (lk / 9 * 6.283 + rng.normal(0, .22, m))[:, None] + tw * .55; dd = np.sqrt(rng.uniform(.35, 1, m)) * (1 + .06 * lg[ply, lk, 0]); x = np.cos(tw) * pr + np.cos(ang) * (qr * dd)[:, None]; y = np.sin(tw) * pr + np.sin(ang) * (qr * dd)[:, None]; out.append(cen + rd * x[..., None] + ax * y[..., None])
    m = 9000; st = rng.random((m, 1)) * 6.283; s_ = st + rng.uniform(.8, 1.7, (m, 1)) * u; an = rng.integers(0, 14, m)[:, None] / 14 * 6.283 + rng.normal(0, .13, (m, 1)) + s_ * 2.2; rr_ = np.sqrt(rng.uniform(.4, 1, (m, 1))); rd = np.cos(s_)[..., None] * a1 + np.sin(s_)[..., None] * a2
    out.append(tie + rd * ((58 + 17 * rr_ * np.cos(an)) * k)[..., None] + ax * ((-9 + 15 * rr_ * np.sin(an)) * k)[..., None])
    m = 5000; lo = rng.random((m, 1)) * 6.283 + 1.5 * u; la = -1.2 + 2.6 * u[None] * np.ones((m, 1)); out.append(tie + ax * 26 * k + (np.cos(la) * 34 * k)[..., None] * (np.cos(lo)[..., None] * a1 + np.sin(lo)[..., None] * a2) + (np.sin(la) * 34 * k)[..., None] * ax); P = np.concatenate(out); return P, rng.uniform(.05, .08, (len(P), 1))
BROW = dict(male=dict(line=[(17, 239), (26, 235), (38, 230), (52, 224), (62, 219.5), (70, 221), (79, 227)], half=[3.6, 4.8, 5.4, 5.2, 4.4, 3.0, 1.0], n=470, r=.030, ln=(5, 8.5)), female=dict(line=[(19.5, 228), (28, 225.5), (40, 221), (52, 218), (62, 217.5), (70, 219.4), (75, 222)], half=[3.4, 4.4, 4.4, 4.0, 3.2, 2.3, 1.0], n=420, r=.028, ln=(4.5, 7)))
def brows(head, sex, rng):
    q = BROW[sex]; k = head.k; X, Y = np.array(q['line']).T; H = np.array(q['half']); out = []; K = 8; s = np.linspace(0, 1, K)
    for sx in (1, -1):
        for _ in range(q['n']):
            x = X[0] + (X[-1] - X[0]) * rng.beta(1.05, 1.15); y = np.interp(x, X, Y); h = np.interp(x, X, H); v = float(np.clip(rng.normal(0, .5), -1.1, 1.1)); sl = (np.interp(x + 3, X, Y) - np.interp(x - 3, X, Y)) / 6; f = (x - X[0]) / (X[-1] - X[0])
            up = (1 - f) ** 1.6 * 1.1 - v * .40 * (f > .15) + rng.normal(0, .10); d = np.array([1, sl - up * (.9 if f < .3 else .8)]); d /= np.linalg.norm(d); ln = rng.uniform(*q['ln']) * (1 - .5 * f); pts = []
            for a in s:
                bx = x + d[0] * a * ln; by = y - v * h + d[1] * a * ln + a * a * up * ln * .35; h_ = head.skin.ray_cast(Vector((sx * bx * k, -300, float(head.Z(by)))), Vector((0, 1, 0))); pts.append(np.array(h_[0]) + np.array(h_[1]) * (.1 + .7 * math.sin(a * 2.2)) if h_[0] else pts[-1] if pts else np.zeros(3))
            out.append(pts)
    return curves('brows', np.array(out), q['r'] * (1 - s ** 2 * .85)[None] * np.ones((len(out), 1)), hair_material('brow', (.021, .014, .011), .4))
def lashes(f, head, sex, rng):
    r = REF[sex]; k = head.k; c = f.info['eye']; R = f.info['R']; out = []; K = 8; s = np.linspace(0, 1, K)
    for nm, n, L, zz in (('upper', 360 if sex == 'female' else 250, 5.2 if sex == 'female' else 4., 1), ('lower', 55, 3. if sex == 'female' else 2.3, -1)):
        for sx in (1, -1):
            for _ in range(n):
                u = rng.uniform(.12, 1.03 if zz > 0 else .99); x = (r['inner'] + u * (r['outer'] - r['inner'])) * k; z = float(head.Z(float(curve(r[nm], u)))) + zz * .25; y = -math.sqrt(max((R + .9) ** 2 - (x - c[0]) ** 2 - z ** 2, 16)); l = L * rng.uniform(.65, 1.1) * (.55 + .6 * u); d = np.array([(u - .42) * .95 + rng.normal(0, .09), -1., -.15 * zz]); d /= np.linalg.norm(d)
                out.append([(np.array([x, y, z]) + d * l * a + np.array([0, 0, zz]) * l * .62 * a ** 2) * [sx, 1, 1] for a in s])
    return curves('lashes', np.array(out), (0.062 if sex == 'female' else .048) * (1 - s ** 1.5 * .9)[None] * np.ones((len(out), 1)), hair_material('lash', (.012, .009, .008), .4))
def cord(f, head, tie, ax, q, sex):
    """four turns of three-ply cord round the foot of the bun (his); hers is held by the plait itself"""
    if sex != 'male': return
    k = head.k; a1 = np.array([1., 0, 0]); a2 = np.cross(ax, a1); m = bpy.data.materials.new('cord'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (.15, .108, .08, 1); p.inputs['Roughness'].default_value = .9
    cu = bpy.data.curves.new('hair_cord', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 3.1 * k * f.g / 1000; cu.bevel_resolution = 3; w = 3.4 * k
    for ply in range(3):
        n = 900; s = np.linspace(0, 1, n); a = s * 4.1 * 2 * math.pi; rr = (q['cord'] + 5 + 2.5 * np.sin(s * 9) + 2 * np.sin(a * 2)) * k; h = (-15 + s * 33 + 2.2 * np.sin(a + 1)) * k; tw = a * 6 + ply * 2.094
        P = tie + (rr + w * np.cos(tw))[:, None] * (np.cos(a)[:, None] * a1 + np.sin(a)[:, None] * a2) + (h + w * np.sin(tw))[:, None] * ax; sp = cu.splines.new('POLY'); sp.points.add(n - 1); sp.points.foreach_set('co', np.c_[f.X(P), np.ones(n)].ravel())
    cu.materials.append(m); o = bpy.data.objects.new('hair_cord', cu); bpy.context.scene.collection.objects.link(o); f.cord = o
