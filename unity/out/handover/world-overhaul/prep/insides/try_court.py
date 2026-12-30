"""Builds the buried court (court.py) with the stand-ins for Blender, walks it from the way in, and draws it. Run by try_court.sh."""
import json
import os
import math
from collections import deque
from d_kit import *
import bpy
import court
v = [('cavern', n, w, d, 1, 0, x) for n, w, d, x in court.CAVERNS][0]
kind, name, w, d, st, wl, x = v
spec = dict({'name': name, 'w': w, 'd': d, 'seed': sum(ord(q) * (i + 1) for i, q in enumerate(name))}, **x)
m, sk = R['cavern'](spec, 0)
T = mesh(m)
P_, F_ = np.array(spec['shell'][0]), np.array(spec['shell'][1])
print('triangles', len(T[0]), '| shell', len(F_), '| lamps', len(sk['lights']), '| people', [q['look'] for q in sk['spots'] if q['look']], '| colours', len(m.mats))
print(sorted(q.name for q in m.mats))
# -- the walk: a body 0.35 m in the round, on the shell as Unity stands on it
S = P_[F_]
n = np.cross(S[:, 1] - S[:, 0], S[:, 2] - S[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
STEP, bins = 0.15, {}
for i, t in enumerate(S):
    lo, hi = t.min(0), t.max(0)
    for a in range(math.floor(lo[0]), math.floor(hi[0]) + 1):
        for b in range(math.floor(lo[1]), math.floor(hi[1]) + 1):
            bins.setdefault((a, b), []).append(i)


def ground(x, y):
    """The floor under a point: the highest face looking up, below knee height."""
    q = [i for i in bins.get((math.floor(x), math.floor(y)), []) if n[i][2] > 0.6]
    best = None
    for i in q:
        a, b, c = S[i]
        k = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        u, v_ = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / k, ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / k
        if u > -1e-6 and v_ > -1e-6 and u + v_ < 1 + 1e-6:
            z = a[2] + u * (b[2] - a[2]) + v_ * (c[2] - a[2])
            best = z if best is None or z > best else best
    return best


def near(p, a, b, c):
    """The nearest point of a triangle to p (Ericson)."""
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = ab @ ap, ac @ ap
    if d1 <= 0 and d2 <= 0: return a
    bp = p - b; d3, d4 = ab @ bp, ac @ bp
    if d3 >= 0 and d4 <= d3: return b
    vc = d1 * d4 - d3 * d2
    if vc <= 0 and d1 >= 0 and d3 <= 0: return a + ab * (d1 / (d1 - d3))
    cp = p - c; d5, d6 = ab @ cp, ac @ cp
    if d6 >= 0 and d5 <= d6: return c
    vb = d5 * d2 - d1 * d6
    if vb <= 0 and d2 >= 0 and d6 <= 0: return a + ac * (d2 / (d2 - d6))
    va = d3 * d6 - d5 * d4
    if va <= 0 and d4 - d3 >= 0 and d5 - d6 >= 0: return b + (c - b) * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))
    k = 1 / (va + vb + vc)
    return a + ab * (vb * k) + ac * (vc * k)


def free(x, y, z):
    for b in sk['boxes']:
        dx, dy = max(b['x0'] - x, 0, x - b['x1']), max(b['y0'] - y, 0, y - b['y1'])
        if dx * dx + dy * dy < 0.35 ** 2 and b['z0'] < z + 1.8 and b['z1'] > z + 0.35:
            return False
    seen = {i for a in (math.floor(x - 0.4), math.floor(x + 0.4)) for b in (math.floor(y - 0.4), math.floor(y + 0.4)) for i in bins.get((a, b), [])}
    for h in (0.5, 0.8, 1.1, 1.45):
        p = np.array([x, y, z + h])
        for i in seen:
            if ((near(p, *S[i]) - p) ** 2).sum() < 0.35 ** 2:
                return False
    return True


start = next(q for q in sk['spots'] if q['act'] == 'arrive')
o = (start['x'], start['y'])
at, q = {(0, 0): ground(*o)}, deque([(0, 0)])
while q:
    c = q.popleft()
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        k = (c[0] + a, c[1] + b)
        if k in at: continue
        X, Y = o[0] + k[0] * STEP, o[1] + k[1] * STEP
        g = ground(X, Y)
        if g is None or abs(g - at[c]) > 0.3 or not free(X, Y, g): continue
        at[k] = g; q.append(k)
pts = np.array([(o[0] + a * STEP, o[1] + b * STEP) for a, b in at])
bad = 0
go = [(q_['act'] + ' ' + q_['look'], q_['x'], q_['y'], 0.95) for q_ in sk['spots']] + [('before the seat', 0, 12.0, .3), ('among the jars', 10.8, 12.5, .3), ('behind the seat', 0, 16.3, .3), ('hall of guards', 0, 30, .3), ('tomb', 0, 40, .3), ('robbers\' tunnel', 10.9, 26.0, .5)]
for what, X, Y, far in go:
    r = np.hypot(pts[:, 0] - X, pts[:, 1] - Y).min(); bad += r > far
    print('ok   ' if r <= far else 'WRONG', what, (X, Y), round(float(r), 2))
print('reached', len(at), 'floor from', round(min(at.values()), 2), 'to', round(max(at.values()), 2), '| places nobody reaches:', bad)
if bad:
    e = pts[(pts[:, 0] > 9) & (pts[:, 1] > 12)]; print('furthest into the tunnel', e[e[:, 1].argmax()])
# once more without the guards' hall, so that the tunnel is proved to go right through
def through(cut):
    ok = {k for k in at if not cut(o[0] + k[0] * STEP, o[1] + k[1] * STEP)}; seen, q = {(0, 0)}, deque([(0, 0)])
    while q:
        c = q.popleft()
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            k = (c[0] + a, c[1] + b)
            if k in ok and k not in seen: seen.add(k); q.append(k)
    return any(abs(o[0] + a * STEP) < 0.3 and abs(o[1] + b * STEP - 40) < 0.3 for a, b in seen)
print('to the tomb by the guards alone:', through(lambda x, y: x > 7 and y > 16), '| by the tunnel alone:', through(lambda x, y: x < 3 and 25 < y < 26))
if os.environ.get('LOOK') == 'look':
    os.makedirs('out', exist_ok=True)
    L = [(l['x'], l['y'], l['z'], l['reach'] * 1.25, (1, .78, .52), 1.1) for l in sk['lights']]
    V_ = [((0, 1.2, 1.9), (0, 9, 1.6)), ((-3.5, 7.1, 1.8), (-12, 7.0, 1.2)), ((0, 9.2, 2.0), (0, 14, 2.0)), ((-5.2, 13.8, 2.6), (3.5, 9.5, 1.6)), ((-7.4, 9.4, 2.0), (-12.8, 13.2, 1.0)), ((8.0, 9.4, 2.0), (12, 14, 0.9)),
          ((0, 18.4, 1.8), (0, 30, 1.6)), ((-4.0, 38.2, 2.4), (1.5, 43, 0.6)), ((2.5, 38.4, 2.0), (6.5, 41.6, 1.2)), ((11.4, 21.0, 1.7), (10.6, 28.0, 1.3)), ((11.2, 19.5, 1.6), (10.8, 14.5, 1.2)), ((9.5, 41.3, 1.7), (5.0, 41.4, 1.0)), ((10.8, 12.2, 1.7), (10.9, 18.0, 1.0)), ((3.2, 41.2, 1.7), (8.0, 41.5, 1.0)), ((3.6, 16.2, 1.8), (-4, 16.4, 1.0))]
    png('out/court_in.png', grid([draw(T, e, t, W=620, H=440, lens=18, sunp=0, ambient=(.16, .16, .17), lights=[l for l in L if math.dist(l[:2], e[:2]) < 26]) for e, t in V_], 3))
    k = T[0][:, :, 2].max(1) < 2.6; q = tuple(a[k] for a in T)
    png('out/court_plan.png', draw(q, (0, 23, 60), (0, 23.001, 0), W=1000, H=1300, ortho=36, sunp=.5, ambient=(.5, .5, .52)))
