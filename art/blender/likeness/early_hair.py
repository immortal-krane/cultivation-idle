"""The Early hair on the same two heads: his smoothed topknot in a green cloth cuff, her low coiled plait with a thin plait along each side.
Every position is a px read off Stages/<sex>-02-early.png (front half width, right profile x, y) and turned into the units groom.py works in."""
import numpy as np, math, bpy
from cut_early import CUT_E
from groom import FREE, unit, ss
from person import curve
SHEET_E = dict(
 male=dict(tie=(1241, 37.3), bun=(1232.4, 25.2), bunr=(10., 9.4, 8.2), cord=6.4, amp=3.8, solo=.14, fly=.022, nape=240, dip=1.,
  shell=[(32.4, 1262, 1250, 5), (33.3, 1266, 1247, 10), (34.5, 1269, 1244, 13), (36.5, 1272.5, 1241, 15.5), (40, 1276, 1236.5, 18), (45, 1278.3, 1232, 20), (50, 1278, 1229.8, 20.6), (55, 1277.5, 1228.8, 20.8), (60, 1277, 1229, 20.5), (65, 1277, 1230.5, 20), (70, 1276, 1233, 18), (75, 1274, 1236, 15.5), (80, 1272, 1239.5, 12.5)],
  free=[([(17, 1267, 50), (18.6, 1264.5, 56), (19.4, 1262.5, 63), (19, 1261.5, 70)], 26, .7, .35, 1.2), ([(20.3, 1246, 66), (21, 1245, 73), (19.6, 1243, 82)], 12, .6, .5, 1.6)], keep=(3, 4, 5)),
 female=dict(tie=(1239.5, 42.6), bun=(1229, 44.4), bunr=(22, 20, 20), cord=6.6, crown=.45, amp=3.2, solo=.14, fly=.02, nape=300, dip=.6,
  shell=[(18.3, 1258, 1252, 5), (19.2, 1262, 1247.5, 9), (21, 1266.5, 1244, 13), (24, 1271, 1240.5, 16.5), (28, 1275, 1238, 19.3), (32, 1278.5, 1236, 21.3), (37, 1281, 1235, 22.8), (42, 1282, 1234.5, 23), (47, 1282, 1234.5, 22.5), (52, 1281, 1234.8, 21.5), (57, 1280, 1235.3, 20), (62, 1278, 1236.5, 17.5), (67, 1275, 1238.5, 14.5), (71, 1272, 1241, 11.5)],
  free=[([(13., 1278, 38), (17.4, 1272, 46), (20.4, 1266, 55), (21., 1263, 64), (20.4, 1262, 73), (18, 1264, 82)], 260, 1.1, .5, 1.4), ([(12, 1279, 37), (16.5, 1274.5, 45), (19.5, 1270, 52), (20.6, 1267, 60), (19.6, 1266, 69)], 220, 1., .45, 1.2), ([(19, 1270, 42), (23, 1262, 50), (25, 1257, 60), (24, 1256, 70), (21, 1259, 80)], 70, .7, .4, 1.8), ([(21, 1262, 46), (25.6, 1254, 56), (26, 1252, 66), (23, 1254, 76)], 18, .6, .5, 2.)], keep=(0, 1, 7, 8),
  plait=[(1266, 33.4), (1260, 34.8), (1253, 36.6), (1246, 39.), (1241, 42), (1237, 45)]))
class Early:
    def __init__(e, f):
        c = CUT_E[f.sex]; i = f.info; e.sex = f.sex; e.c = c; e.k = i['k']; e.a = f.g * i['k'] / c['mm']; e.U = c['mm'] / f.g; e.S = S = SHEET_E[f.sex]
        X = e.X = lambda x: i['p0'] + (x - c['pax'] + f.T[1] / c['mm']) / e.a; Y = e.Y = lambda y: i['eye_y'] + (y - (c['sole'] - f.T[2] / c['mm'])) / e.a; w = e.w = lambda d: d / e.a
        e.st = dict(tie=(X(S['tie'][0]), Y(S['tie'][1])), bun=(X(S['bun'][0]), Y(S['bun'][1])), bunr=tuple(w(b) for b in S['bunr']), cord=w(S['cord']), shell=[(Y(y), X(a), X(b), w(h)) for y, a, b, h in S['shell']], **{n: S[n] for n in ('amp', 'solo', 'fly', 'nape', 'dip', 'crown') if n in S})
        e.free = [FREE[f.sex][n] for n in S['keep']] + [([(w(h), X(x), Y(y)) for h, x, y in p], m, w(s0), w(s1), wv) for p, m, s0, s1, wv in S['free']]
    def plaited(e, C, side, up, turns, A, B, r, m, span, rng, seed=1):
        """a real three-strand plait along a path. C, side, up: dense tables; A, B: how far a strand swings across and through; r: its own half width and thickness"""
        n = len(C); s = np.linspace(0, 1, n); G = np.random.default_rng(seed).normal(size=(3, 7, 3)); K = 40; u = np.linspace(0, 1, K); out = []; A, B, r0, r1 = (np.broadcast_to(np.asarray(q, float), n)[:, None] for q in (A, B, r[0], r[1]))
        for j in range(3):
            ph = 2 * math.pi * (turns * s + j / 3); P = C + side * A * np.sin(ph)[:, None] + up * B * np.sin(2 * ph)[:, None]; T = unit(np.gradient(P, axis=0)); sd = unit(np.cross(up, T)); e.plies = getattr(e, 'plies', []) + [np.stack([P, sd * r0, up * r1])]; q = m // 3; st = rng.uniform(-.5 * span[0], 1, q); ln = rng.uniform(*span, q); at = (st[:, None] + ln[:, None] * u).clip(0, 1); lk = rng.integers(0, 7, q)
            an = lk / 7 * 6.283 + rng.normal(0, .24, q); dd = np.sqrt(rng.uniform(.45, 1, q)) * (1 + .07 * G[j, lk, 0]); fl = (rng.random(q) < .035) * rng.uniform(.1, .7, q); an = an[:, None] + 1.1 * (at - st[:, None]) / span[1]; dd = dd[:, None] + fl[:, None] * np.sin(math.pi * u)
            g = lambda M: np.stack([np.interp(at, s, M[:, i]) for i in range(M.shape[1])], -1); out.append(g(P) + g(sd) * (np.cos(an) * dd)[..., None] * g(r0 + 0 * A) + g(up) * (np.sin(an) * dd)[..., None] * g(r1 + 0 * A))
        return np.concatenate(out)
    def coil(e, q, k, bun, tie, ax, rng):
        """her plait wound two and a half times into a dome"""
        U = e.U; a1 = np.array([1., 0, 0]); a2 = np.cross(ax, a1); n = 3000; s = np.linspace(0, 1, n); turns = 2.7; th = 1.2 + s * turns * 2 * math.pi; w = 1 - s ** .92; wb = 1 + .05 * np.sin(th * 2.3 + 1) + .035 * np.sin(th * 5.1); R = (3.6 + 14.4 * w) * U * wb; off = (20.5 - 18. * w ** 1.5 + .8 * np.sin(th * 3.3)) * U; tau = np.radians(62 * w ** 1.2)
        rd = np.cos(th)[:, None] * a1 * 1.13 + np.sin(th)[:, None] * a2; C = tie + rd * R[:, None] + ax * off[:, None]; ru = unit(rd); up = unit(ax * np.cos(tau)[:, None] + ru * np.sin(tau)[:, None]); sd = unit(ru * np.cos(tau)[:, None] - ax * np.sin(tau)[:, None]); sw = (.86 + .14 * w)
        P = [e.plaited(C, sd, up, 9.2, 3.5 * U * sw * (1 + .13 * np.sin(th * 1.7)), 1.5 * U, (2.5 * U * sw * (1 + .12 * np.sin(th * 2.9 + 2)), 2.1 * U * sw), 42000, (.05, .10), rng, 3)]
        m = 9000; u = np.linspace(0, 1, 40); lo = rng.random((m, 1)) * 6.283 + 1.4 * u; la = rng.uniform(-.15, 1.3, (m, 1)) + .4 * u; P.append(tie - ax * 1 * U + (np.cos(la) * 15.5 * U)[..., None] * (np.cos(lo)[..., None] * a1 * 1.13 + np.sin(lo)[..., None] * a2) + (np.sin(la) * 16 * U)[..., None] * ax)
        P = np.concatenate(P); return P, rng.uniform(.05, .08, (len(P), 1))
    def plaits(e, head, C0, over, rng):
        """the thin plait over each ear, lying on the drawn outline of the hair"""
        pts = np.array(e.S['plait'], float); c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; c /= c[-1]; s = np.linspace(0, 1, 1200); x = e.X(curve(np.c_[c, pts[:, 0]], s)); y = e.Y(curve(np.c_[c, pts[:, 1]], s)); hw = over(x, y); P = np.stack([hw * e.k, head.F(x), head.Z(y)], -1); out = []
        for sx in (1, -1):
            Q = P * [sx, 1, 1]; up = unit((Q - C0) * [1, 1, .25]); Q = Q + up * .75 * e.U; T = unit(np.gradient(Q, axis=0)); sd = unit(np.cross(up, T)); tp = .55 + .45 * ss(0, .25, s); out.append(e.plaited(Q, sd, up, 4.4, 1.25 * e.U * tp, .5 * e.U, (.9 * e.U * tp, .72 * e.U * tp), 7000, (.18, .34), rng, 5))
        P = np.concatenate(out); return P, rng.uniform(.045, .07, (len(P), 1))
    def band(e, f, tie, ax):
        """his cloth cuff: a strip wound round the foot of the topknot, each turn lying over the last"""
        import early; U = e.U; a1 = np.array([1., 0, 0]); a2 = np.cross(ax, a1); nu, nv = 220, 90; th = np.linspace(0, 2 * math.pi, nu, endpoint=False)[:, None]; v = np.linspace(0, 1, nv)[None]; H = 8.8 * U
        w = v * 3.4 + .55 * np.sin(th * 1. + .6) * (v * (1 - v)) * 1.6 + .1 * np.sin(3 * th); fr = w - np.floor(w); fold = ss(0, .16, fr) * (1 - .55 * fr); lift = .85 * fold + .22 * np.sin(w * 19 + 2 * np.sin(th * 2)) * (.4 + .6 * np.sin(th * 1.5) ** 2); end = np.sqrt(np.clip(1 - ((v - .5) / .5) ** 14, 0, 1))
        R = (7.5 + .45 * (1 - v) ** 2 + .2 * v) * U - 1.9 + lift * 1.35 * end + 1.2 * end + .35 * np.sin(th * 2 + 1); h = (v - .08) * H + .5 * np.sin(th * 2 + v * 3)
        P = tie + (np.cos(th) * R)[..., None] * a1 + (np.sin(th) * R)[..., None] * a2 + h[..., None] * ax; In = tie + (np.cos(th) * (R - 3.0))[..., None] * a1 + (np.sin(th) * (R - 3.0))[..., None] * a2 + h[..., None] * ax; G = np.concatenate([P, In[:, ::-1]], 1); n2 = G.shape[1]
        i, j = np.meshgrid(np.arange(nu), np.arange(n2), indexing='ij'); q = np.stack([i * n2 + j, (i + 1) % nu * n2 + j, (i + 1) % nu * n2 + (j + 1) % n2, i * n2 + (j + 1) % n2], -1).reshape(-1, 4); me = bpy.data.meshes.new('hair_band'); me.from_pydata(f.X(G.reshape(-1, 3)).tolist(), [], q.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
        rr = 7.6 * U / 1000 * f.g; hh = H / 1000 * f.g; uu = np.stack([i, i + 1, i + 1, i], -1) / nu * 2 * math.pi * rr; vv = np.stack([j, j, j + 1, j + 1], -1) / nv * hh; me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.stack([uu, vv], -1).reshape(-1)); g = (.0215, .0365, .0265); me.materials.append(early.silk('silk_hairband', g, tuple(2.5 * x for x in g), .35)); me.update()
        o = bpy.data.objects.new('hair_band', me); bpy.context.scene.collection.objects.link(o); f.cord = o
