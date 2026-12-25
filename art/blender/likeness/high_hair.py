"""The High hair on the same two heads: his half up under a gold dragon crown, hers coiled under a gold crane and jade lotuses; the length falls loose down the back.
Mid's tables carried over by the two sheets' scales; what differs is read off Stages/<sex>-04-high.png (px). Ornament points = (px out from the middle, + is the wearer's left; right profile x; y)."""
import numpy as np, math
import mid_hair, mid, early
from mid_hair import Mid, SHEET_M
from early_hair import Early
from cut_mid import CUT_M
from cut_high import CUT_H
import groom
from groom import unit, ss
PLAIN = groom.hair_material
from person import curve
from mortal import tube, join
from cloth import grid, pc
def carry(sex):
    a, b = CUT_M[sex], CUT_H[sex]; r = a['mm'] / b['mm']; P = lambda x: b['pax'] + (x - a['pax']) * r; Y = lambda y: b['sole'] - (a['sole'] - y) * r; S = dict(SHEET_M[sex])
    S.update(tie=(P(S['tie'][0]), Y(S['tie'][1])), bun=(P(S['bun'][0]), Y(S['bun'][1])), bunr=tuple(x * r for x in S['bunr']), cord=S['cord'] * r, shell=[(Y(y), P(p), P(q), h * r) for y, p, q, h in S['shell']], line=[(Y(y), P(x)) for y, x in S['line']], hw=[(Y(y), h * r) for y, h in S['hw']], back=[(Y(y), P(x)) for y, x in S['back']], inn=[(Y(y), P(x)) for y, x in S['inn']], bow=[(Y(y), h * r) for y, h in S['bow']])
    if 'plait' in S: S['plait'] = [[(P(x), Y(y)) for x, y in q] for q in S['plait']]
    return S, P, Y
OVER = dict(
 male=dict(tie=(1236, 37), bun=(1231, 29.6), bunr=(9.4, 8.6, 7.0), hw=[(36, 12), (45, 19), (60, 20.6), (76, 22.8), (92, 26.4), (105, 28), (130, 28), (160, 27), (188, 23.5), (205, 18), (220, 11), (236, 4)],
  back=[(36, 1238), (40, 1234.6), (45, 1231.6), (50, 1229), (60, 1226.6), (70, 1224), (80, 1220.6), (90, 1216), (100, 1211), (108, 1207.4), (116, 1203.6), (124, 1200.4), (134, 1198.4), (148, 1197.4), (158, 1195.4), (168, 1194.4), (180, 1196.6), (190, 1199.4), (204, 1202.6), (214, 1205), (224, 1210), (236, 1214)], tip=(232, 38, 6, 26)),
 female=dict(tie=(1243, 27.5), bun=(1240, 18), hw=[(36, 19), (45, 25), (60, 25), (75, 25.6), (90, 26.6), (110, 28.4), (135, 28.6), (150, 27), (170, 23.5), (185, 19), (200, 13), (216, 5)],
  back=[(34, 1228), (40, 1221), (50, 1217), (60, 1217), (80, 1215.4), (95, 1212.6), (108, 1210), (124, 1205.6), (140, 1204.4), (158, 1199.6), (172, 1200), (185, 1202), (205, 1207), (216, 1211)], tip=(203, 15, 5, 22)))
def ink_hair(name, *a, **k):
    """the same strands, drawn nearer black: less light thrown back off the swept-up front"""
    m = PLAIN(name, *a, **k)
    if name in ('hair', 'hair_main'):
        h = next(n for n in m.node_tree.nodes if n.type == 'BSDF_HAIR_PRINCIPLED'); [setattr(h.inputs[k_], 'default_value', v_) for k_, v_ in (('Color', (.0062, .0046, .0038, 1)), ('IOR', 1.36), ('Coat', 0.), ('Random Color', .35)) if k_ in h.inputs]
    return m
class High(Mid):
    def __init__(e, f):
        groom.hair_material = ink_hair if f.sex == 'male' else PLAIN
        S, P, Y = carry(f.sex); S.update(OVER[f.sex]); e.wave = (.085, 2.0, .115) if f.sex == 'male' else (.135, 3.0, .165); e.midx = P(1272. if f.sex == 'male' else 1249.); e.lobepx = (Y(74), P(1250)); old = mid_hair.CUT_M, mid_hair.SHEET_M
        try: mid_hair.CUT_M = CUT_H; mid_hair.SHEET_M = {f.sex: S}; super().__init__(f)
        finally: mid_hair.CUT_M, mid_hair.SHEET_M = old
    def coil(e, q, k, bun, tie, ax, rng):
        if e.sex == 'male': return super().coil(q, k, bun, tie, ax, rng)
        P, w = Early.coil(e, q, k, bun, tie, ax, rng); e.plies = [np.stack([A[0] - (((A[0] - tie) @ ax) * .32)[:, None] * ax] + [v_ - ((v_ @ ax) * .32)[:, None] * ax for v_ in A[1:]]) for A in e.plies]; h = (P - tie) @ ax; return P - (h * .32)[..., None] * ax, w      # the same plaited dome, pressed flatter
    # small tools for the ornaments, all in sheet px
    def at3(e, p): p = np.atleast_2d(np.asarray(p, float)); return e.world(p[:, 0], p[:, 1], p[:, 2])
    def run(e, pts, r, n=40, k=9, rings=0.):
        """a smooth tapering rod through the points; r: px, one or one per point"""
        p = np.array(pts, float); r = np.broadcast_to(np.asarray(r, float), len(p)); c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; u = np.linspace(0, c[-1], n); q = np.stack([curve(np.c_[c, p[:, i]], u) for i in range(3)], -1); r = r.copy(); r[-1] = r[-1] if r[-1] > .5 else .02; rr = np.interp(u, c, r) * e.mm * getattr(e, 'fat', 1.); return tube(e.at3(q), rr * (1 + rings * np.abs(np.sin(u * 2.2))) if rings else rr, k)
    def pearl(e, p, r): return mid.ball(e.at3(p)[0], r * e.mm)
    def frame(e, n): n = np.array(n, float); n /= np.linalg.norm(n); a = np.cross(n, [0, 0, 1.]); a /= np.linalg.norm(a); return n, a, np.cross(a, n)
    def petal(e, o, d, n, L, W, t0, t1, cup=.35, m=(12, 9)):
        """one petal from o along d, rising towards n by the angles t0 to t1"""
        u = np.linspace(0, 1, m[0]); v = np.linspace(-1, 1, m[1]); t = np.radians(t0 + (t1 - t0) * u); s = np.c_[np.r_[0, np.cumsum((np.cos(t[1:]) + np.cos(t[:-1])) / 2)], np.r_[0, np.cumsum((np.sin(t[1:]) + np.sin(t[:-1])) / 2)]] / (m[0] - 1) * L; wd = W * (np.sin(np.pi * u ** .75) ** .7 * .96 + .05) * (1 - .12 * u); sd = np.cross(n, d); rise = np.cos(t)[:, None] * n - np.sin(t)[:, None] * d
        Q = o + s[:, :1, None] * d + s[:, 1:, None] * n + (wd[:, None] * v)[..., None] * sd + (cup * wd[:, None] * (v ** 2) - .06 * L * np.exp(-(v / .2) ** 2) * np.sin(np.pi * u)[:, None])[..., None] * rise[:, None]; th = rise[:, None] * (.10 * e.mm); G = np.concatenate([Q + th, (Q - th)[:, ::-1]], 1); return G.reshape(-1, 3), grid(G, True), np.zeros((G.size // 3, 3)) + [0, 0, 1.]
    def lotus(e, p, n, r, J, W_, G):
        """a carved lotus: pale outer petals, a jade heart, gold stamens and two gold leaves behind"""
        o = e.at3(p)[0]; n, a, b = e.frame(n); r = r * 1.36 * e.mm; d = lambda q: math.cos(q) * a + math.sin(q) * b
        for i in range(8): W_.append(e.petal(o, d(i * math.pi / 4 + .2), n, r * 1.02, r * .36, 12, 52))
        for i in range(7): W_.append(e.petal(o + n * r * .10, d(i * 2 * math.pi / 7), n, r * .74, r * .30, 34, 72))
        for i in range(5): J.append(e.petal(o + n * r * .16, d(i * 2 * math.pi / 5 + .4), n, r * .50, r * .22, 58, 84))
        G += [mid.ball(o + n * r * .42 + d(q) * r * .13, r * .07) for q in np.arange(5) * 1.2566] + [mid.ball(o + n * r * .46, r * .09)]
        for q in (-.5, -2.1, 3.6): G.append(e.petal(o - n * r * .10, d(q), n, r * 1.35, r * .26, -4, 14))
    def string(e, top, y1, G, Wh, J, step=2.4, r=.62, end='pearl', sway=0.):
        """a hanging string of small beads, gold between pearls"""
        x, p, y = top; ys = np.arange(y + 1, y1, step); G.append(e.run([(x, p, y), (x + sway * .5, p, (y + y1) / 2), (x + sway, p, y1)], .16, 24, 6))
        for i, q in enumerate(ys): (Wh if i % 3 else G).append(e.pearl((x + sway * (q - y) / (y1 - y), p, q), r * (1. if i % 3 else .8)))
        if end == 'pearl': Wh.append(e.pearl((x + sway, p, y1), r * 1.6)); G.append(e.pearl((x + sway, p, y1 + 1.3), r * .7))
        if end == 'jade': J.append(e.drop((x + sway, p, y1 - .4), 5.2, 1.25)); G.append(e.pearl((x + sway, p, y1 - .7), r * .9))
    def drop(e, p, L, r): return mid.lathe(e.at3(p)[0], [(0, .10 * r * e.mm), (.12 * L * e.mm, .45 * r * e.mm), (.42 * L * e.mm, r * e.mm), (.66 * L * e.mm, .82 * r * e.mm), (.9 * L * e.mm, .26 * r * e.mm), (L * e.mm, .05 * r * e.mm)], 0, 24)
    def give(e, f, **L):
        M = dict(gold=mid.metal('gold_crown', (1.0, .70, .36), .31), jade=mid.jade_('jade_hair', (.10, .30, .22), (.34, .54, .44)), pale=mid.jade_('jade_petals', (.58, .70, .61), (.82, .84, .77)), pearl=early.leather('hair_pearl', (.72, .68, .60), .22), ribbon=early.silk('hair_ribbon', (.020, .052, .050), (.05, .11, .10), .3)); [n_.inputs['Metallic'].__setattr__('default_value', .70) for n_ in M['gold'].node_tree.nodes if n_.type == 'BSDF_PRINCIPLED']      # a dark room mirrored in it made it read as bronze
        for i, (n, l) in enumerate(L.items()):
            if not l: continue
            V, F, U = join(l); o = e.thing('hair_' + n, V, F, U, M[n]); (setattr(f, 'cord', o) if i == 0 else f.extra.append(o))
    def band(e, f, tie, ax):
        e.f = f; f.extra = []; return e.dragon_crown(f) if e.sex == 'male' else e.crane(f)
    def dragon_crown(e, f):
        G, J, R, W_ = [], [], [], []; e.fat = 1.55      # the drawn dragon is thick cast gold, not wire
        for s in (1, -1):
            G += [e.run([(s * 8, 1220, 38), (s * 11, 1219.6, 31), (s * 10.8, 1223.6, 24.6), (s * 9.2, 1231, 21.8), (s * 7.8, 1238, 23.4), (s * 7, 1243.6, 28), (s * 6.4, 1249, 31), (s * 4.6, 1253, 31.6)], [1.3, 1.7, 1.6, 1.4, 1.35, 1.2, 1.1, .8], 60), e.run([(s * 9.6, 1221, 37.6), (s * 10, 1229, 37.6), (s * 9, 1238, 36), (s * 7.4, 1246, 34), (s * 5, 1253, 32)], [1.2, 1.1, 1.1, 1., .8], 50), e.run([(s * 9.8, 1226, 37), (s * 9.4, 1231, 34), (s * 8.4, 1236, 34.6), (s * 7.6, 1240, 31.4), (s * 7, 1243, 32)], [.8, .9, .8, .8, .5], 40), e.run([(s * 7.6, 1238, 24), (s * 6.4, 1243, 25), (s * 5.4, 1246.6, 22.4), (s * 6.6, 1248, 19.8)], [.9, .8, .6, .25], 30),
                  e.run([(s * 9.6, 1222, 36.4), (s * 16, 1218.6, 35.6), (s * 21, 1215.4, 34.4), (s * 24.6, 1213.6, 31)], [1.3, 1.15, .9, .3], 34), e.run([(s * 13, 1220, 36), (s * 19, 1215, 38), (s * 24, 1213, 36.4)], [1., .8, .25], 30), e.run([(s * 17, 1218, 35), (s * 20.6, 1217, 30.6), (s * 19.8, 1216, 27.6)], [.8, .6, .2], 24)]
            h0 = len(G)      # the dragon's horns, brow, mane, whiskers, jaw and teeth
            G += [e.run([(s * 2.4, 1237.4, 8.6), (s * 4.6, 1232, 4.4), (s * 6.8, 1226, 2.0), (s * 8.8, 1220.6, .4)], [1.3, 1.15, .85, .25], 34), e.run([(s * 2.8, 1240, 8.4), (s * 5.4, 1238.6, 4), (s * 7.4, 1236, 1.4), (s * 9.4, 1234.4, -.8)], [1.15, .95, .7, .22], 30), e.run([(s * 4.4, 1231.6, 4.2), (s * 7.4, 1231, 1.6), (s * 8.4, 1229, -.4)], [.6, .4, .15], 18), e.run([(s * 1.6, 1246, 10.6), (s * 2.5, 1242.8, 8.8), (s * 3.0, 1238, 9.4), (s * 3.2, 1233, 9.6)], [.5, .95, .9, .5], 30)]
            G += [e.run([(s * 2.6, 1234, 10.4 + d), (s * (4.6 + d * .3), 1226, 9.4 + d * 1.5), (s * (6.4 + d * .5), 1219.4, 9.2 + d * 2.1), (s * (7 + d), 1214.6 + d * .6, 9.6 + d * 2.6)], [.95, .85, .6, .15], 34) for d in (0, 1.7, 3.6)]
            G += [e.run([(s * 2.6, 1243.4, 14.6), (s * 5, 1240.4, 16.6), (s * 8.6, 1240.6, 18.4), (s * 10.4, 1242.8, 16.8)], [.55, .5, .4, .14], 30), e.run([(s * 1.5, 1236.4, 17), (s * 2.2, 1241, 18.2), (s * 1.6, 1245, 17), (0, 1246, 16.6)], [.9, .85, .6, .5], 28), e.run([(0, 1237, 17.6), (s * 1.6, 1239, 21), (s * 2.6, 1237.6, 24)], [.6, .5, .15], 20), e.pearl((s * 2.7, 1242, 11.6), .62), e.pearl((s * 1.3, 1247.6, 11.4), .55), e.run([(s * 1.5, 1245.4, 14), (s * 1.5, 1245.2, 15.6)], [.34, .1], 6, 6), e.run([(s * 1.7, 1243, 14), (s * 1.7, 1242.8, 15.2)], [.3, .1], 6, 6)]
            G[h0:] = [(V_ * [1.35, 1, 1], F_, U_) for V_, F_, U_ in G[h0:]]      # a broad head, as the front draws it
            G += [e.run([(0, 1220.6, 36), (s * 4.4, 1219.6, 32.6), (s * 8.2, 1219.8, 34.4), (s * 7.2, 1219.8, 38.6), (s * 3, 1219.8, 38), (0, 1220.6, 36)], .95, 44), e.run([(s * 6, 1251, 32), (s * 7.2, 1252, 28), (s * 5.4, 1252.6, 25), (s * 4.6, 1252.8, 23)], [.9, .8, .6, .2], 26)]
        for s in (1, -1):      # finer casting: pierced scrolls round the jade, fins and scale lines on the coil, a fuller mane, crest and beard
            e.fat = 1.15; curl = lambda x, y, p, r, a0, turn, w, dp=0.: e.run([(s * (x + r * (1 - .62 * q) * math.cos(a0 + turn * q)), p + dp * q, y + r * (1 - .62 * q) * math.sin(a0 + turn * q)) for q in np.linspace(0, 1, 16)], np.interp(np.linspace(0, 1, 16), [0, .5, 1], [w, w * .85, w * .5]), 44, 7)
            G += [curl(7.6 * math.cos(a), 26 + 8.0 * math.sin(a), 1249.4 - .5 * (i % 2), 1.9, a + 2.2 * (-1) ** i, 4.6 * (-1) ** i, .50) for i, a in enumerate(np.linspace(-1.35, 1.35, 7))]
            G += [curl(x, y, p, r, a0, t_, w, dp) for x, y, p, r, a0, t_, w, dp in ((10.2, 33.6, 1246.4, 2.6, -2.0, 5.2, .62, -2), (8.4, 36.0, 1248.6, 2.0, 2.2, -5.0, .55, -1), (12.4, 35.6, 1241.4, 2.4, -2.4, 5.0, .58, -2), (11.6, 32.0, 1238.6, 1.9, 2.6, -4.8, .50, 1), (12.6, 36.8, 1234.4, 2.2, -1.8, 5.0, .55, -2))]
            G += [e.run([(s * 6.4, 1251, 30.6), (s * 10.6, 1249.6, 30.4), (s * 13.2, 1246.4, 28.4), (s * 13.8, 1243.6, 25.6)], [.8, .7, .5, .12], 26), e.run([(s * 4.6, 1252, 33), (s * 8, 1251.2, 34.4), (s * 11.6, 1248, 34.2), (s * 14, 1244.6, 32.2)], [.7, .65, .5, .12], 26)]
            coil = [(8, 1220, 38), (11, 1219.6, 31), (10.8, 1223.6, 24.6), (9.2, 1231, 21.8), (7.8, 1238, 23.4), (7, 1243.6, 28)]; cq = np.linspace(0, 1, 23); cp_ = np.stack([curve(np.c_[np.linspace(0, 1, 6), np.array(coil)[:, i]], cq) for i in range(3)], -1); td = unit(np.gradient(cp_, axis=0)); mid_ = np.array([8.4, 1233, 32.]); out_ = cp_ - mid_; out_ -= (out_ * td).sum(1, keepdims=True) * td; out_ = unit(out_ * [0, 1, 1] + [.15, 0, 0])
            for k_ in range(1, 22): a = cp_[k_] + out_[k_] * 2.0; b = a + out_[k_] * (2.0 + .7 * (k_ % 2)) - td[k_] * 1.5; G.append(e.run([(s * a[0], a[1], a[2]), (s * (a[0] + b[0]) / 2 + s * .1, (a[1] + b[1]) / 2 + .2, (a[2] + b[2]) / 2), (s * b[0], b[1], b[2])], [.8, .55, .08], 9, 6))
            for k_ in range(1, 22):      # one raised lip across the coil at every scale
                n1 = out_[k_]; n2 = np.cross(td[k_], n1); an = np.linspace(-1.9, 1.9, 13); w_ = 2.42 * np.interp(cq[k_], [0, .3, 1], [.95, 1.12, .82]); G.append(e.run([tuple((cp_[k_] - td[k_] * (.7 * abs(math.sin(2 * q)) - .3) + n2 * math.sin(q) * w_ * .92 + n1 * math.cos(q) * w_ * .92) * [s, 1, 1]) for q in an], .24, 22, 5))
            G += [e.run([(s * x0, 1236 + d, 7.6 + h), (s * (x0 + 2.4 * k1), 1229 + d, 5.4 + h), (s * (x0 + 4.4 * k1), 1222.6, 4.6 + h), (s * (x0 + 5.2 * k1), 1217 - d, 6 + h * .6)], [.75, .62, .45, .08], 30) for x0, k1, d, h in ((1.4, .5, 0, 0), (2.4, 1.1, 1, 1.6), (3.0, 1.6, .5, 3.6), (3.2, 1.9, 0, 6.4))]
            G += [e.run([(s * 2.8, 1239, 17), (s * 4.6, 1235.4, 19.4), (s * 5, 1231.6, 22.6), (s * 7.2, 1229.6, 23.4)], [.6, .5, .35, .08], 26), e.run([(s * 3.4, 1236, 15.6), (s * 6.4, 1231, 17.4), (s * 9, 1227.6, 21)], [.62, .5, .08], 22), e.run([(s * 1.1, 1249, 12.4), (s * 2.2, 1250.6, 12), (s * 2.4, 1249.6, 10.4), (s * 1.6, 1248, 10.2)], [.42, .4, .34, .1], 18), e.run([(s * 3.6, 1244, 11.8), (s * 4.5, 1241.4, 11.6), (s * 4.7, 1238, 12.4)], [.35, .5, .1], 16)]
            G += [e.run([(s * a, 1249.6 - i * 1.7, 11.2 - .25 * i), (0, 1249.4 - i * 1.7, 10.4 - .45 * i), (-s * a, 1249.6 - i * 1.7, 11.2 - .25 * i)], .22, 12, 5) for i, a in enumerate((1.0, 1.3, 1.6, 1.9))] if s > 0 else []
        for sx, tip in ((-1, (-25.4, 1206.6, 15.6)), (1, (15.4, 1212, 13.6))): G.append(e.run([(sx * 3, 1239, 13.4), (sx * 6.4, 1230, 14.6), (tip[0] * .62, 1219, 18), (tip[0] * .86, 1211, 18.4), tip], [.8, .85, .75, .55, .15], 44))
        e.fat = 1.22; G.append(e.run([(0, 1221.4, 36), (0, 1218.8, 28), (0, 1220.6, 19), (0, 1225, 12.6), (0, 1231, 10.8), (0, 1236.4, 12.2), (0, 1241, 12.6), (0, 1245, 12.8), (0, 1248.2, 13.2), (0, 1249.4, 13.3)], [2.1, 2.3, 2.4, 2.4, 2.5, 3.0, 2.6, 1.9, 1.3, .02], 110, 14, .10)); t = np.linspace(.08, .62, 12)      # the neck, and spines along it
        for q in t: a = np.array([pc(np.array([(0, 1219.6, 34), (.25, 1216.6, 27), (.5, 1218.4, 18), (.75, 1223.4, 10.6), (1, 1231, 8.2)]), np.array([q / .62]))]).ravel(); G.append(e.run([(0, a[0], a[1]), (0, a[0] - 1.6 - q, a[1] - .8 - 1.6 * q)], [.6, .1], 8, 6))
        e.fat = 1.; th = np.linspace(0, 2 * math.pi, 41); el = lambda rx, ry, p: [(rx * math.cos(a), p, 26 + ry * math.sin(a)) for a in th]; G += [e.run(el(4.5, 5.2, 1250.6), .62, 60), e.run(el(5.8, 6.4, 1249.6), .5, 60)] + [e.pearl((5.2 * math.cos(a), 1250.2, 26 + 5.8 * math.sin(a)), .52) for a in np.arange(14) * .4488]; g, h = np.meshgrid(np.linspace(0, 1, 14), th[:-1], indexing='ij'); c = np.stack([4.3 * g * np.cos(h), 1250.4 + 2.6 * np.sqrt(np.clip(1 - g ** 2.3, 0, 1)), 26 + 5. * g * np.sin(h)], -1); V = e.at3(c.reshape(-1, 3)); J.append((V, grid(c, True), np.zeros((len(V), 3)) + [0, 0, 1.]))
        # the strand down the back: gold, a jade bead, a round jade in gold, a gold cap, the narrow ribbon
        back = lambda y: float(curve(np.array(e.S['back'], float), y)); z = lambda y: min(1218.6, back(y) - 1.6); G += [e.run([(0, 1220, 38), (0, 1218.4, 41), (0, z(46), 46)], [1.3, 1.0, .7], 20), e.run([(0, z(46), 46), (0, z(62), 62)], .28, 14), e.run([(0, z(62), 62), (0, z(78), 78)], .3, 14)] + [e.pearl((0, z(y), y), r) for y, r in ((43, 1.2), (45, 1.), (49.4, .8), (52, .7), (54, .9), (57.4, .8), (68.6, 1.1), (71, .8), (73, 1.3), (75.4, .8))]; J.append(e.pearl((0, z(47), 47), 1.7)); J.append(e.drop((0, z(54), 49.6), 4.2, .8))
        rr = [(4.2 * math.cos(a), z(63) - .2, 63 + 4.2 * math.sin(a)) for a in th]; G.append(e.run(rr, .55, 60)); c = np.stack([4. * g * np.cos(h), z(63) - .2 - 1.7 * np.sqrt(np.clip(1 - g ** 2.4, 0, 1)), 63 + 4. * g * np.sin(h)], -1); J.append((e.at3(c.reshape(-1, 3)), grid(c, True)[:, ::-1], np.zeros((c.size // 3, 3)) + [0, 0, 1.])); c2 = c.copy(); c2[..., 1] = 2 * (z(63) - .2) - c[..., 1]; J.append((e.at3(c2.reshape(-1, 3)), grid(c2, True), np.zeros((c.size // 3, 3)) + [0, 0, 1.]))
        G.append(e.run([(0, z(76), 76), (0, z(77), 77), (0, z(80), 80), (0, z(85), 85)], [.6, 1.5, 1.7, 2.0], 30, 16, .06)); y = np.linspace(84, 131, 70); v = np.linspace(-1, 1, 9); wd = np.interp(y, [84, 88, 112, 131], [1.9, 2.4, 2.3, .15]); px = np.array([z(q) for q in y]) + .5 * np.sin(y * .22); c = np.stack([wd[:, None] * v + .5 * np.sin(y * .13)[:, None], (px[:, None] - .5 * (1 - v ** 2)), y[:, None] * np.ones(9)], -1); K = np.concatenate([c, (c + [0, .35, 0])[:, ::-1]], 1); V = e.at3(K.reshape(-1, 3)); R.append((V, grid(K, True), np.c_[np.stack(np.broadcast_arrays(v_ := np.r_[v, v[::-1]][None] * 2.4 * e.mm, y[:, None] * e.mm), -1).reshape(-1, 2), np.zeros(len(V)) + 1.]))
        e.give(f, gold=G, jade=J, ribbon=R)
    def crane(e, f):
        G, J, P_, W_ = [], [], [], []; back = lambda y: float(curve(np.array(e.S['back'], float), y))
        body = [(-23, 1220, 37.6), (-21.4, 1224.6, 32.4), (-18.4, 1231, 27.4), (-13.6, 1237, 23.6), (-8.6, 1240.4, 19.6), (-5.4, 1239, 14.6), (-5.2, 1235.6, 10.6), (-4.4, 1234.4, 7.4), (-2.6, 1236.6, 6.2), (-.6, 1239, 7.2), (1.4, 1241.4, 9.4)]
        def off(L, k=1.10):      # laid on the outside of the coil, never through it
            o_, r_ = np.array([0, 1240, 20.]), np.array([21.5, 18.5, 12.5]); q = (np.array(L, float) - o_) / r_; n_ = np.linalg.norm(q, axis=1, keepdims=True); return o_ + q * np.maximum(1, k / n_) * r_
        body = off(body); G.append(e.run(body, [.5, 1.9, 2.9, 2.4, 1.35, 1.0, .95, 1.0, 1.25, .6, .16], 90, 14)); G.append(e.pearl((-3.6, 1236.8, 6.1), .4))
        for tip, bend, w_ in (((-39, 1200.6, 9.6), (-29, 1215, 14.6), 1.5), ((-38.4, 1200.6, 15.6), (-29, 1214, 18.4), 1.6), ((-36, 1204, 12.6), (-29, 1215.4, 16.4), 1.5), ((-31, 1210.6, 5.6), (-26.6, 1219, 12), 1.5), ((-34, 1206, 18.6), (-27, 1217, 20.6), 1.4), ((-27.6, 1215, 5.4), (-24, 1222, 12.4), 1.3), ((-29, 1212.6, 21), (-24.6, 1220.6, 22.4), 1.2)):      # wing feathers
            q = np.array([*off([(-17.6, 1231, 23.6), (-21, 1226, 19)]), bend, tip], float); u = np.linspace(0, 1, 30); c = np.stack([curve(np.c_[[0, .22, .58, 1], q[:, i]], u) for i in range(3)], -1); W = e.at3(c); T = unit(np.gradient(W, axis=0)); sd = unit(np.cross(T, [1., .5, .2])); nn = np.cross(sd, T); wd = w_ * 1.7 * e.mm * np.interp(u, [0, .15, .5, .8, 1], [.6, 1.1, 1.1, .60, .06]); v = np.linspace(-1, 1, 7); Q = W[:, None] + (wd[:, None] * v)[..., None] * sd[:, None] + ((.55 * (1 - v ** 2) + .25 * np.exp(-(v / .2) ** 2))[None] * wd[:, None] * .6)[..., None] * nn[:, None]; B = W[:, None] + (wd[:, None] * v)[..., None] * sd[:, None] - ((.5 * (1 - v ** 2))[None] * wd[:, None] * .6)[..., None] * nn[:, None]; K = np.concatenate([Q, B[:, ::-1]], 1); G.append((K.reshape(-1, 3), grid(K, True), np.zeros((K.size // 3, 3)) + [0, 0, 1.]))
        for i, (a, b) in enumerate((((-19, 1229, 24), (-25.6, 1219, 14.6)), ((-19.6, 1227, 25.4), (-26, 1217, 19.6)), ((-18.6, 1231, 23), (-23.4, 1222, 12.6)))): m_ = tuple((x + y) / 2 for x, y in zip(a, b)); G.append(e.run([a, m_, b], [1.6, 2.9, 1.0], 26, 12, .08))      # the wing's scaled shoulder
        for i in range(5): s_ = i / 4; G.append(e.run([(-21, 1225, 31.4), (-23.4, 1221.6 - 1.4 * i, 34 + .9 * i), (-24.4 - .3 * i, 1217.6 - 1.6 * i + 6 * s_, 37 + 1.4 * i)], [1.2, .8, .14], 20))      # tail
        G += [e.run(off([(-20, 1236, 30), (-15.6, 1242, 26), (-9.4, 1247.4, 21.6), (-7.4, 1250, 17), (-9.6, 1249.6, 12.4)], 1.06), [1.1, 1.2, 1.0, .8, .2], 44), e.run(off([(-9, 1248, 21), (-4, 1252, 18.4), (1.6, 1253.4, 16.4), (7.6, 1253, 18)], 1.06), [.8, .7, .6, .15], 30), e.run([(-3.6, 1252.4, 18.2), (-1, 1254, 14.6), (2.4, 1254, 13.6)], [.6, .5, .15], 20)]
        for p, n, r in (((-29, 1211.6, 30), (-.8, -.5, .25), 6.2), ((-22.6, 1233, 40), (-1, .0, .1), 5.), ((-16.4, 1213.6, 41), (-.35, 1, .1), 4.4), ((13, 1213.2, 41), (.35, 1, .1), 4.4), ((24, 1217, 35), (.8, -.2, .2), 4.8), ((22.6, 1233, 41), (1, .0, .1), 4.4)): e.lotus(p, n, r, J, W_, G)
        z = lambda y: back(y) - 1.6; G += [e.run([(12, 1211.4, 43), (7.4, min(1213, z(48)), 48.4), (0, min(1212, z(50)), 50.4), (-7.4, min(1213, z(48)), 48.4), (-15, 1211.8, 43)], .42, 60), e.run([(13, 1214, 40), (20, 1219, 38.6), (25, 1224, 38)], [.7, .8, .5], 26), e.run([(-17, 1214, 40), (-22, 1218, 38.6), (-25, 1224, 39)], [.7, .8, .5], 26)]
        st = lambda *a, **k: e.string(*a, G, P_, J, **k); st((13, 1211.4, 45), 70); st((-16.4, 1211.8, 45), 70); st((-25.6, 1233, 45), 67); st((25.6, 1233, 46), 66); st((-34, 1208.4, 38), 71); st((-30.6, 1211.6, 40), 58, r=.5); st((28.6, 1215, 40), 73); st((25, 1217, 41), 60, r=.5)
        G.append(e.run([(0, z(50), 50), (0, z(66), 66), (0, z(88), 88)], .24, 24, 6)); P_ += [e.pearl((0, z(y), y), r) for y, r in ((53, 1.), (55.6, 1.1), (60.6, 1.1), (65, 1.5), (68.4, .9), (74, 2.3))]; G += [e.pearl((0, z(y), y), r) for y, r in ((51, .9), (58, .8), (62.8, .7), (70.6, .7), (77.2, .9), (80, .6), (84.6, 1.7), (87.4, .9), (99, .5))]; J.append(e.drop((0, z(92), 88), 10.4, 3.3))
        L_ = []
        for sx in (1, -1):
            o = e.lobe(sx); a_ = np.linspace(0, 2 * math.pi, 25); G.append(tube(o + np.stack([0 * a_, .0030 * np.sin(a_), -.0030 + .0032 * np.cos(a_)], -1), .0006, 7)); G.append(tube(o + np.stack([np.zeros(9), np.zeros(9), np.linspace(-.006, -.086, 9)], -1), .00045, 6)); P_ += [mid.lathe(o - [0, 0, a], [(0, .0006), (.003, .0019), (.0075, .0023), (.012, .0018), (.0145, .0006)], 0) for a in (.021, .040, .059)]; G += [mid.ball(o - [0, 0, a], r) for a, r in ((.0085, .0019), (.0185, .0017), (.0378, .0014), (.0570, .0014), (.0760, .0016), (.0860, .0012))]; J.append(mid.ball(o - [0, 0, .0128], .0026))
        e.give(f, gold=G, jade=J, pale=W_, pearl=P_)
