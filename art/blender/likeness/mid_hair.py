"""The Mid hair on the same two heads: half up under a pierced silver crown with a long pin, the rest falling loose down the back. Positions are px of Stages/<sex>-03-mid.png."""
import numpy as np, math, bpy
from cut_early import CUT_E
from cut_mid import CUT_M
import early_hair, groom
from early_hair import Early, SHEET_E
from groom import FREE, unit, ss
from person import curve
from mathutils import Vector
SHEET_M = dict(
 male=dict(tie=(1262, 35.6), bun=(1258.6, 27.4), bunr=(9.6, 8.8, 7.6), cord=6.6, amp=2.2, solo=.12, fly=.02, nape=0, dip=1.5,
  shell=[(33, 1281, 1262, 4), (34, 1285, 1260, 10), (36, 1290, 1258.5, 14), (40, 1295.5, 1255.5, 17.5), (45, 1299, 1253, 19.6), (50, 1299.5, 1251, 20.6), (55, 1299, 1250.4, 20.8), (60, 1298.5, 1250, 20.4), (65, 1298, 1249, 20), (70, 1297, 1248, 18.5), (75, 1295, 1247, 16.5), (80, 1293, 1246, 14)],
  line=[(30, 1260), (38, 1262), (50, 1263), (60, 1264), (120, 1263)], hw=[(36, 12), (45, 19), (60, 20.4), (70, 21.6), (80, 24.2), (90, 27.4), (100, 29.4), (115, 30), (140, 31), (170, 32.4), (188, 31), (202, 22), (213, 12), (228, 2)],
  back=[(36, 1259), (40, 1256), (45, 1253), (50, 1251), (60, 1250), (70, 1247), (80, 1243), (90, 1239), (100, 1236), (115, 1231.5), (128, 1228.5), (150, 1226), (175, 1225), (200, 1226), (212, 1229), (228, 1232)],
  inn=[(36, 1262), (60, 1258), (80, 1257), (90, 1250), (98, 1243.4), (110, 1237.6), (120, 1235), (130, 1234), (145, 1234), (160, 1236), (172, 1240), (182, 1243.6), (200, 1244), (228, 1243)], bow=[(36, 0), (60, 8), (72, 11.5), (80, 17), (90, 18), (98, 12), (104, 6), (112, 3), (130, 2), (170, 3), (228, 0)], tip=(223, 36, 5, 24), n=1.),
 female=dict(tie=(1244, 30.4), rise=.88, bun=(1237, 20), bunr=(13, 10.5, 9.5), cord=7., neck=.95, crown=.45, amp=1.8, solo=.12, fly=.018, nape=0, dip=1.3,
  shell=[(29, 1252, 1243, 4), (30.5, 1257, 1240, 9), (33, 1263, 1236.5, 14), (36, 1268, 1233, 17.5), (40, 1273, 1229.5, 20.5), (45, 1276.5, 1226.5, 22.3), (50, 1278, 1224.8, 22.6), (55, 1277.5, 1224.2, 22.2), (60, 1276, 1224, 21), (65, 1274, 1224, 19), (70, 1272, 1224, 16.5), (74, 1270, 1224, 14)],
  line=[(30, 1236), (44, 1237), (52, 1239.5), (62, 1242), (120, 1241)], hw=[(36, 14), (45, 20), (60, 20.6), (75, 21.6), (90, 24.4), (100, 26.6), (115, 28.6), (140, 30), (170, 32), (195, 33), (215, 31), (240, 25)],
  back=[(36, 1234), (45, 1227.5), (50, 1225.6), (60, 1224), (70, 1222.6), (80, 1221), (90, 1219), (100, 1217.4), (112, 1215.6), (128, 1213.6), (150, 1210), (175, 1206.5), (200, 1203.5), (212, 1203), (225, 1204), (240, 1208)],
  inn=[(36, 1238), (60, 1234), (80, 1236), (90, 1229.6), (97, 1224.4), (105, 1220), (113, 1218), (126, 1217), (142, 1218.6), (158, 1222), (170, 1226), (180, 1227), (200, 1223), (240, 1222)], bow=[(36, 0), (60, 9), (74, 10), (81, 13), (90, 13), (97, 9), (104, 5), (112, 2.4), (130, 1.6), (170, 3), (240, 3)], tip=(235, 13, 4, 20), n=1.,
  plait=[[(1251, 36.5), (1243, 38), (1235, 41.6), (1229, 46), (1226, 49.6), (1225, 52)], [(1251, 43.5), (1243, 45), (1235, 48.4), (1228.6, 52), (1225.4, 55), (1224.4, 58)], [(1249, 52), (1241, 53.4), (1233.6, 56.6), (1227.6, 60), (1224.6, 63), (1224, 66)]]))
def tubes(L):
    from mortal import join; return join(L)
class Mid(Early):
    def __init__(e, f):
        c, ce = CUT_M[f.sex], CUT_E[f.sex]; keep = SHEET_E[f.sex]; r = ce['mm'] / c['mm']; fx = lambda x: c['pax'] + (x - ce['pax']) * r; fy = lambda y: c['sole'] - (ce['sole'] - y) * r
        S = dict(SHEET_M[f.sex]); S['keep'] = keep['keep']; S['free'] = [([(h * r, fx(x), fy(y)) for h, x, y in p], m, a, b, w) for p, m, a, b, w in keep['free']]; old = early_hair.CUT_E, SHEET_E.get(f.sex)
        try: early_hair.CUT_E = CUT_M; early_hair.SHEET_E = {f.sex: S}; super().__init__(f)
        finally: early_hair.CUT_E = old[0]; early_hair.SHEET_E = SHEET_E
        e.f = f; f.extra = []; e.mm = c['mm'] / 1000
    def world(e, x, px, y): c = e.c; return np.stack(np.broadcast_arrays(np.asarray(x, float) * e.mm, -(np.asarray(px, float) - c['pax']) * e.mm, (c['sole'] - np.asarray(y, float)) * e.mm), -1)
    def head(e, W): return (np.asarray(W) * 1000 - e.f.T) / e.f.g
    def coil(e, q, k, bun, tie, ax, rng): return groom.coil(q, k * .98, False, bun, tie + ax * 8.8 * e.U + np.array([0, 2.2 * e.U, 0]), ax, rng)
    def plaits(e, head, C0, over, rng):
        """two twisted lengths a side, drawn from over the ear to the middle of the back"""
        out = []
        for j, pl in enumerate(e.S['plait']):
            pts = np.array(pl, float); c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; c /= c[-1]; s = np.linspace(0, 1, 900); x, y = e.X(curve(np.c_[c, pts[:, 0]], s)), e.Y(curve(np.c_[c, pts[:, 1]], s)); hw = over(x, y); hw = np.maximum(hw, .6 * e.w(1) * (1 - s)); P = np.stack([hw * e.k, head.F(x), head.Z(y)], -1)
            for _ in range(60): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
            for sx in (1, -1):
                Q = P * [sx, 1, 1]; up = unit((Q - C0) * [1, 1, .25]); T = unit(np.gradient(Q, axis=0)); sd = unit(np.cross(up, T)); m = 6500; K = 40; u = np.linspace(0, 1, K); st = rng.uniform(0, .12, m); en = rng.uniform(.88, 1., m); i = ((st[:, None] + (en - st)[:, None] * u) * 899).astype(int); z = i / 899.; tp = (.26 + .74 * ss(0, .40, z)) * (1 - .62 * ss(.70, 1, z)) * (1 + .10 * np.sin(z * 11 + j)); lk = rng.integers(0, 7, m); al = (lk / 7 * 6.283 + rng.normal(0, .20, m))[:, None] + (2.6 + .4 * j) * z * 2.2; r_ = np.sqrt(rng.uniform(.25, 1, m))[:, None] * (1 + .05 * np.cos(lk * 2.1))[:, None]; w_, h_ = 2.5 * e.U * tp, .95 * e.U * tp
                out.append(Q[i] + sd[i] * (np.cos(al) * r_ * w_)[..., None] + up[i] * ((np.sin(al) * r_ + .35) * h_)[..., None] + rng.normal(0, .35, (m, 1, 3)) + np.sin(z * 9 + lk[:, None])[..., None] * sd[i] * .10 * e.U)
        P = np.concatenate(out); return P, rng.uniform(.045, .07, (len(P), 1))
    def loose(e, R):
        """roots behind the line from the crown to the ear stay down"""
        W = e.f.X(R); px = e.c['pax'] - W[:, 1] / e.mm; y = e.c['sole'] - W[:, 2] / e.mm; L = np.array(e.S['line']); return px + np.random.default_rng(3).normal(0, .8, len(R)) < np.interp(y, L[:, 0], L[:, 1])
    def long(e, head, R):
        """the loose length: over the back of the head, clear of collar and shoulders, down to the belt, in tapering locks"""
        S = e.S; rng = np.random.default_rng(21); W = e.f.X(R); y_ = e.c['sole'] - W[:, 2] / e.mm; top = R[y_ < y_.min() + 9]; X_ = []      # more hair right under the crown, each with a root of its own
        for p in np.repeat(top, max(1, int(5200 / max(1, len(top)))), 0) + rng.normal(0, 4., (len(top) * max(1, int(5200 / max(1, len(top)))), 3)): h = head.skin.find_nearest(Vector(p)); X_.append(np.array(h[0]))
        R = np.concatenate([R, np.array(X_)]) if X_ else R; more = R[rng.choice(len(R), int(len(R) * (.42 if e.sex == 'male' else .75)), replace=False)] if len(R) else R
        R = np.concatenate([R, np.array([np.array(head.skin.find_nearest(Vector(p))[0]) for p in more + rng.normal(0, 2.2, more.shape)])]); m = len(R); W = e.f.X(R); x0, p0, y0 = W[:, 0] / e.mm, e.c['pax'] - W[:, 1] / e.mm, e.c['sole'] - W[:, 2] / e.mm; g = lambda k, y: curve(np.array(S[k], float), np.clip(y, S[k][0][0], S[k][-1][0]).ravel()).reshape(np.shape(y)); K = 56; t = np.linspace(0, 1, K)
        mid = getattr(e, 'midx', 1272. if e.sex == 'male' else 1249.); th = np.arctan2(x0, np.maximum(mid - p0, .5)); a = np.clip(np.sin(np.clip(th, -1.5, 1.5) * .98) * 1.02 + rng.normal(0, .05, m), -1, 1); order = np.argsort(np.argsort(a)); a = a * .45 + (2 * (order + .5) / m - 1) * .55      # spread evenly over the width
        nl = 58; cw = np.r_[0, np.cumsum(np.random.default_rng(31).gamma(1.7, 1, nl) + .22)]; cw = cw / cw[-1] * 2 - 1      # locks of uneven width
        lk = np.clip(np.searchsorted(cw, a + rng.normal(0, .011, m)) - 1, 0, nl - 1); G = np.random.default_rng(9).normal(size=(nl, 6)); lc = (cw[lk] + cw[lk + 1]) / 2; hi = (y0 - y0.min()) / np.ptp(y0); b = np.clip(hi * .75 + rng.uniform(-.02, .30, m) + rng.uniform(0, .55, m) * (1 - ss(.05, .30, hi)) + .10 * G[lk, 0], 0, 1)
        y1, dr, sd, sh = S['tip']; sd, sh = sd * 1.5, sh * 1.6; ye = y1 - (dr if e.sex == 'male' else dr + 9.) * np.abs(a) ** 1.5 + G[lk, 1] * sd + rng.normal(0, 1.5, m) - rng.beta(1.0, 4.6, m) * sh; Y = y0[:, None] + (ye - y0)[:, None] * t ** 1.04; u = ss(105, 215, Y); a_ = a[:, None] + (lc - a)[:, None] * (.20 * ss(60, 120, Y) + .40 * u + .30 * ss(.72, 1, t)[None]); a_ = a_ + (.016 + .098 * u) * np.sin(Y * (.060 + .016 * G[lk, 2:3]) + G[lk, 3:4] * 3) + .006 * np.sin(Y * .11 + rng.random((m, 1)) * 6) * ss(80, 140, Y)
        wv = getattr(e, 'wave', None)      # High: the lengths ripple, neighbouring locks nearly together
        if wv: ph = G[lk, 3:4] * 1.0 + a[:, None] * 2.2; a_ = a_ + wv[0] * ss(92, 150, Y) * np.sin(Y * wv[2] + ph + .5 * np.sin(Y * .05 + G[lk, 2:3]))
        hw, bk, inn, bow = (g(k, Y) for k in ('hw', 'back', 'inn', 'bow'))
        X = hw * a_; bb = np.clip(b[:, None] + .16 * np.sin(Y * .045 + G[lk, 4:5] * 3) * ss(90, 150, Y), 0, 1); Pp = bk + (inn - bk) * bb + bow * np.abs(a_) ** 2.2 * (1 - .15 * bb); Pp = Pp + (wv[1] * ss(95, 150, Y) * np.sin(Y * wv[2] + ph + 1.3) if wv else 0); H = e.world(X, Pp, Y); k_ = 1 - np.exp(-(Y - y0[:, None]) / np.interp(y0, [36, 60], [3., 7.])[:, None])[..., None]; H = W[:, None] * (1 - k_) + H * k_; fly = (rng.random(m) < .035)[:, None] * np.sin(np.pi * np.clip(t * 1.1 - .1, 0, 1)) * rng.gamma(2, 1.6, (m, 1)); H[..., 1] += fly * .002; H[..., 0] += fly * .002 * np.sign(rng.normal(size=(m, 1)))
        P = e.head(H); near = np.where(Y < 92); i, j = near
        for q in range(len(i)):
            v = P[i[q], j[q]]; h = head.skin.find_nearest(Vector(v), 14)
            if h[0] is not None:
                d = (Vector(v) - h[0]).dot(h[1]); mn = .4 + min(1.4, j[q] * .3)
                if j[q] and d < mn: P[i[q], j[q]] = np.array(h[0]) + np.array(h[1]) * mn
        for _ in range(2): P[:, 1:-1] = (P[:, :-2] + 2 * P[:, 1:-1] + P[:, 2:]) / 4
        return P, rng.uniform(.058, .092, (m, 1)) * np.r_[np.linspace(.5, 1, 6), np.ones(K - 16), np.linspace(1, .28, 10)]
    def band(e, f, tie, ax):
        """the pierced crown round the foot of the bun, the long pin through it, her earrings"""
        import mid; from mortal import tube, join; g_ = f.g / 1000; T = f.X(tie); A = np.array(ax) / np.linalg.norm(ax); a1 = np.array([1., 0, 0]); a2 = np.cross(A, a1); mm = e.mm; male = e.sex == 'male'; R0 = (8.4 if male else 10.2) * mm; H = (5.0 if male else 5.4) * mm; pk = (3.4 if male else 3.0) * mm; h0 = (-1.6 if male else -1.4) * mm; th = np.linspace(-math.pi, math.pi, 361); fw = np.where(np.sin(th) * a2[1] < 0, 1., .75); peak = lambda q: pk * (np.exp(-((np.abs(q) - math.pi / 2) / .30) ** 2))
        at = lambda q, v, up=0: T + (np.cos(q)[:, None] * a1 + np.sin(q)[:, None] * a2) * (R0 + up - .06 * R0 * v)[:, None] + (h0 + v * (H + peak(q)))[:, None] * A; o1 = np.ones(361); L = [tube(at(th, 0 * o1), .0014, 9), tube(at(th, o1), .0013, 9), tube(at(th, .16 * o1), .0006, 6)]
        n = 14
        for ph in (0, math.pi): L.append(tube(at(th, .56 + .34 * np.sin(n / 2 * th + ph), .0005 * np.cos(n * th / 2 + ph)), .0011, 8))
        for i in range(n): c = -math.pi + (i + .5) * 2 * math.pi / n; z = np.linspace(0, 1, 26); s_ = 1 if i % 2 else -1; L.append(tube(at(c + s_ * .11 * np.cos(z * 7.5) * (1 - .6 * z), .54 + .20 * np.sin(z * 7.5) * (1 - .6 * z), .0004 + 0 * z), .0008, 7))
        for s_ in (1, -1):      # a small finial over the brow and one behind
            c = s_ * math.pi / 2; z = np.linspace(-1, 1, 24); L.append(tube(at(c + .20 * np.sin(z * math.pi), 1.02 + .30 * (1 - np.abs(z)) ** .8, .0006 + 0 * z), .0010, 8)); L.append(mid.ball(at(np.array([c]), np.array([1.40]))[0], .0021))
        si = mid.metal('silver_crown', (.88, .83, .75), .36); V, F, U = join(L); f.cord = e.thing('hair_crown', V, F, U, si); D = []; tl = (h0 + H * .55)
        yaw = math.radians(16 if male else 12); d = np.array([-math.cos(yaw), math.sin(yaw), -.03 if male else 0.]); d /= np.linalg.norm(d); C_ = T + A * tl + np.array([0, (.0 if male else .004), 0]); lr = (30.5 if male else 41) * mm; ll = (29.5 if male else 37) * mm; z = np.linspace(-ll, lr, 60); D.append(tube(C_ + d * z[:, None], np.interp(z, [-ll, -ll * .6, 0, lr * .7, lr], [.0024, .0030, .0032, .0030, .0025]), 10)); up = np.cross(np.array([0, 1., 0]), d); up = up * np.sign(up[2]); bk = np.cross(d, up)
        def branch(o, s, pts, r): p = np.array(pts, float) * mm; c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; u = np.linspace(0, c[-1], 26); q = np.stack([curve(np.c_[c, p[:, i]], u) for i in range(3)], -1); D.append(tube(o + d * (s * q[:, :1]) + up * q[:, 1:2] * (.8 if male else 1) + bk * q[:, 2:3], np.linspace(r, r * .38, 26) * (1.75 if male else 1.25), 8))
        if male:      # a dragon's head and horns at either end
            for s, o in ((1, C_ + d * (lr - 11 * mm)), (-1, C_ - d * (ll - 12 * mm))):
                for pts, r in (([(0, 0, 0), (3, 1.4, .4), (6, .6, 0), (9, 1.6, 0), (11, .6, 0)], .0040), ([(3, 1, 1), (3.6, 3.4, 1.6), (1.6, 5.4, 2), (3.4, 7.4, 2)], .0017), ([(4, 1, -1), (5.4, 3.2, -1.6), (4.4, 5, -2), (6.6, 6.2, -2.2)], .0016), ([(6, 0, 0), (8, -2, .6), (10.6, -1.8, .4)], .0021), ([(3, -.5, .8), (3.4, -3, 1.2), (1.6, -4.4, 1.4)], .0016), ([(5.4, -.6, -.8), (6.4, -3, -1.2), (5, -5, -1.2)], .0015), ([(1, .4, 0), (-1, 2.6, 0), (-3, 2.4, 0)], .0015), ([(7, 1.4, 0), (8.6, 3.4, .8), (10.4, 3.8, 1)], .0014), ([(2, 0, 0), (0, -2, .4), (-2.4, -1.6, .4)], .0014)): branch(o, s, pts, r)
                D += [mid.ball(o + d * s * 5.5 * mm + up * 1.6 * mm + bk * q * 1.4 * mm, .0014) for q in (1, -1)]
        else:      # a crane rising from leaves on her left; a turned knob on her right
            o = C_ - d * (ll - 26 * mm); s = -1
            for pts, r in (([(0, 0, 0), (5, 1.4, 0), (10, 2.4, 0), (16, 2.6, 0), (22, 4, 0), (26, 5, 0)], .0036), ([(6, 1.6, 0), (9, 5, .3), (8, 8.4, .4), (9.6, 11.6, .4), (11.4, 12.2, .4)], .0021), ([(11.2, 12.2, .4), (13, 11.6, .4), (14.4, 10.6, .4)], .0010)): branch(o, s, pts, r)
            for (cx, cy, L_, w_, an) in ((17, -1.6, 10, 3.0, -.25), (15, 4, 12, 2.6, .22), (20, 3.2, 9, 2.2, .05), (10, -2.4, 8, 2.4, -.5)):      # leaves with a raised rib
                g1, g2 = np.meshgrid(np.linspace(0, 1, 18), np.linspace(-1, 1, 9), indexing='ij'); wd = w_ * np.sin(np.pi * g1 ** .8) ** .8 + .06; lx, ly = g1 * L_ - L_ / 3, g2 * wd; hx, hy = cx + lx * math.cos(an) - ly * math.sin(an), cy + lx * math.sin(an) + ly * math.cos(an); hz = 1.1 * (1 - g2 ** 2) * np.sin(np.pi * g1) - .35 * np.exp(-(g2 / .12) ** 2); fr = np.stack([o + d * (s * x * mm) + up * y * mm for x, y in zip(hx.ravel(), hy.ravel())]).reshape(18, 9, 3)
                a_ = fr + bk * ((hz + .25) * mm)[..., None]; b_ = fr - bk * ((hz + .25) * mm)[..., None]; q = np.concatenate([a_, b_[:, ::-1]], 1); from cloth import grid; D.append((q.reshape(-1, 3), grid(q, True), np.zeros((q.size // 3, 3)) + [0, 0, 1.]))
            e_ = C_ + d * lr; D += [mid.ball(e_, .0030), mid.ball(e_ - d * .006, .0038), mid.ball(e_ - d * .0105, .0026)]
        V, F, U = join(D); f.extra.append(e.thing('hair_pin', V, F, U, si))
        if not male:
            E_ = []; J_ = []
            for sx in (1, -1):
                o = e.lobe(sx); a_ = np.linspace(0, 2 * math.pi, 25); E_.append(tube(o + np.stack([0 * a_, .0030 * np.sin(a_), -.0030 + .0032 * np.cos(a_)], -1), .0006, 7)); E_.append(tube(o + np.stack([0 * a_[:9], 0 * a_[:9], np.linspace(-.006, -.020, 9)], -1), .0005, 6)); E_ += [mid.ball(o - [0, 0, .0085], .0019), mid.ball(o - [0, 0, .021], .0019), mid.lathe(o - [0, 0, .044], [(0, .0008), (.003, .0014), (.010, .0004)], 0)]; J_ += [mid.lathe(o - [0, 0, .0225], [(0, .0006), (.003, .0012), (.010, .0021), (.016, .0018), (.0215, .0006)], 0), mid.ball(o - [0, 0, .0125], .0024)]
            for n_, l_, m_ in (('earrings', E_, si), ('earring_jade', J_, mid.jade_('jade_drop', (.16, .32, .25), (.28, .44, .34)))): V, F, U = join(l_); f.extra.append(e.thing(n_, V, F, U, m_))
    def lobe(e, sx):
        """the lowest outer point of the ear"""
        W = e.f.X(e.f.W); ly, lx = getattr(e, 'lobepx', (74, 1250)); m = (W[:, 0] * sx > .058) & (np.abs((e.c['sole'] - W[:, 2] / e.mm) - ly) < 4.5) & (np.abs(e.c['pax'] - W[:, 1] / e.mm - lx) < 7); q = W[m]; i = q[:, 2].argmin(); o = q[i].copy(); print('LOBE', sx, len(q), np.round(o, 4), 'sheet x', round(o[0] / e.mm, 1), 'y', round(e.c['sole'] - o[2] / e.mm, 1)); o[0] += sx * .0012; o[2] += .0025; return o
    def thing(e, name, V, F, U, mat):
        me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', U[F][:, :, :2].astype(np.float32).ravel()); me.materials.append(mat); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
