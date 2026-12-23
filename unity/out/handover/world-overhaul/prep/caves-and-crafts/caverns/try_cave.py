"""Builds one land's cavern with the stand-ins for Blender, walks it from the way in, and draws it. Run by try_cave.sh.
views.json, by land: `see` [[eye, to]...]; `cuts` {what it proves: [[x0, x1, y0, y1], [from], [to]]}: with that piece shut, one still gets there."""
import json
import math
import os
import sys
from collections import deque
land = sys.argv[1]
from d_kit import *  # noqa
import caves, caverns, importlib
plan, name, rough = importlib.import_module('cave_' + land).PLANS[land]
caverns.PLANS[land] = plan
V = json.load(open('views.json'))[land]
spec = {'name': name, 'w': 10.0, 'd': 10.0, 'cavern': land, 'rough': rough, 'seed': sum(ord(q) * (i + 1) for i, q in enumerate(name))}
m, sk = R['cavern'](spec, 0)
T = mesh(m)
P_, F_ = np.array(spec['shell'][0]), np.array(spec['shell'][1])
print(name, '| triangles', len(T[0]), '| shell', len(F_), '| lamps', len(sk['lights']), '| colours', len(m.mats), '| from', P_.min(0).round(1), 'to', P_.max(0).round(1))
print(' ', sorted(q.name for q in m.mats))
S = P_[F_]
n = np.cross(S[:, 1] - S[:, 0], S[:, 2] - S[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
B = np.array([[b['x0'], b['y0'], b['z0'], b['x1'], b['y1'], b['z1']] for b in sk['boxes']])
STEP, bins = 0.2, {}
for i, t in enumerate(S):
    lo, hi = t.min(0), t.max(0)
    for a in range(math.floor(lo[0]), math.floor(hi[0]) + 1):
        for b in range(math.floor(lo[1]), math.floor(hi[1]) + 1):
            bins.setdefault((a, b), []).append(i)
bins = {k: np.array(v) for k, v in bins.items()}
NONE = np.zeros(0, int)


def heights(x, y, up):
    """Where a plumb line meets the rock's floors (up) or its roofs."""
    i = bins.get((math.floor(x), math.floor(y)), NONE)
    i = i[n[i, 2] > 0.6] if up else i[n[i, 2] < -0.05]
    a, b, c = S[i, 0], S[i, 1], S[i, 2]
    k = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
    ok = np.abs(k) > 1e-12
    a, b, c, k = a[ok], b[ok], c[ok], k[ok]
    u = ((x - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (y - a[:, 1])) / k
    v = ((b[:, 0] - a[:, 0]) * (y - a[:, 1]) - (x - a[:, 0]) * (b[:, 1] - a[:, 1])) / k
    h = (u > -1e-6) & (v > -1e-6) & (u + v < 1 + 1e-6)
    return (a[:, 2] + u * (b[:, 2] - a[:, 2]) + v * (c[:, 2] - a[:, 2]))[h]


def ground(x, y, z):
    q = heights(x, y, True)
    tops = B[(B[:, 0] - 0.1 <= x) & (x <= B[:, 3] + 0.1) & (B[:, 1] - 0.1 <= y) & (y <= B[:, 4] + 0.1), 5]
    q = np.concatenate([q, tops])
    q = q[q <= z + 0.32]
    return float(q.max()) if len(q) else None


def segments(p, a, b):
    d = b - a
    t = np.clip(((p - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-12), 0, 1)
    return ((a + d * t[:, None] - p) ** 2).sum(1)


def far2(p, i):
    """The square of how far a point is from each of the triangles."""
    a, b, c, w = S[i, 0], S[i, 1], S[i, 2], n[i]
    h = ((p - a) * w).sum(1)
    q = p - w * h[:, None]
    within = np.ones(len(i), bool)
    for s, e in ((a, b), (b, c), (c, a)):
        within &= (np.cross(e - s, q - s) * w).sum(1) >= -1e-9
    return np.where(within, h * h, np.minimum(np.minimum(segments(p, a, b), segments(p, b, c)), segments(p, c, a)))


def free(x, y, z, r=0.35):
    dx, dy = np.maximum(np.maximum(B[:, 0] - x, 0), x - B[:, 3]), np.maximum(np.maximum(B[:, 1] - y, 0), y - B[:, 4])
    if ((dx * dx + dy * dy < r * r) & (B[:, 2] < z + 1.8) & (B[:, 5] > z + 0.35)).any():
        return False
    i = [bins[k] for k in {(math.floor(x + a), math.floor(y + b)) for a in (-0.4, 0.4) for b in (-0.4, 0.4)} if k in bins]
    i = np.unique(np.concatenate(i)) if i else NONE
    return all((far2(np.array([x, y, z + h]), i) >= r * r).all() for h in (0.72, 1.1, 1.45))


start = next(q for q in sk['spots'] if q['act'] == 'arrive')
o = (start['x'], start['y'])
key = lambda a, b, z: (a, b, round(z / 1.6))
g0 = ground(*o, 0.3)
at, q, slips = {key(0, 0, g0): (0, 0, g0)}, deque([(0, 0, g0)]), []
while q:
    a, b, z = q.popleft()
    for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        X, Y = o[0] + (a + da) * STEP, o[1] + (b + db) * STEP
        g = ground(X, Y, z)
        if g is None:
            continue
        k = key(a + da, b + db, g)
        if k in at or not free(X, Y, max(g, z) if abs(g - z) > 0.32 else g):
            continue
        if g < z - 0.6:
            slips.append((round(X, 1), round(Y, 1), round(z - g, 1)))
        at[k] = (a + da, b + db, g); q.append((a + da, b + db, g))
pts = np.array([(o[0] + a * STEP, o[1] + b * STEP, z) for a, b, z in at.values()])


def miner(x, y, z):
    """Whether somebody at work is in the way here. They are solid by day: 0.26 m to each side, and the player 0.35 m."""
    return any(math.hypot(max(abs(x - s['x']) - 0.26, 0), max(abs(y - s['y']) - 0.26, 0)) < 0.35 and abs(z - s['z']) < 1.6 for s in sk['spots'] if s['act'] == 'stand')


held = {k for k, (a, b, z) in at.items() if miner(o[0] + a * STEP, o[1] + b * STEP, z)}


def climbs(frm, to, shut=None, day=False):
    """From one place to another on foot, up steps too, with a piece shut or not, and by day with the miners at their places."""
    near = lambda p: min((kv for kv in at.items() if not day or kv[0] not in held), key=lambda kv: math.dist((o[0] + kv[1][0] * STEP, o[1] + kv[1][1] * STEP, kv[1][2]), p))[0]
    inside = lambda k: shut and shut[0] < o[0] + at[k][0] * STEP < shut[1] and shut[2] < o[1] + at[k][1] * STEP < shut[3]
    s, e = near(frm), near(to)
    seen, w = {s}, deque([s])
    while w:
        k = w.popleft()
        if k == e:
            return True
        a, b, z = at[k]
        for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            for lv in (-1, 0, 1):
                j = (a + da, b + db, k[2] + lv)
                if j in at and j not in seen and abs(at[j][2] - z) <= 0.32 and not inside(j) and not (day and j in held):
                    seen.add(j); w.append(j)
    return False


bad = 0
home = (o[0], o[1], g0)
for s in sk['spots']:
    d = np.hypot(np.hypot(pts[:, 0] - s['x'], pts[:, 1] - s['y']), np.where(np.abs(pts[:, 2] - s['z']) < 0.9, 0, 9)); r = d.min()
    back = climbs((s['x'], s['y'], s['z']), home)
    wrong = r > 1.0 or not back or s['act'] == 'stand' and r > 0.3
    bad += wrong
    print('WRONG' if wrong else 'ok   ', s['act'], s['look'], (s['x'], s['y'], s['z']), 'near', round(float(r), 2), '' if back else 'NO WAY BACK')
for s in sk['spots']:  # CavernTour.cs sets the player down 2.4 m behind each miner
    if s['act'] == 'stand':
        f = math.radians(s['face']); X, Y = s['x'] - 2.4 * math.sin(f), s['y'] + 2.4 * math.cos(f)
        r = np.where(np.abs(pts[:, 2] - s['z']) < 0.7, np.hypot(pts[:, 0] - X, pts[:, 1] - Y), 99).min()
        ok = r <= 0.3 and climbs(home, (X, Y, s['z']), day=True); bad += not ok
        print('ok   ' if ok else 'WRONG', 'behind the miner at', (s['x'], s['y']), 'near', round(float(r), 2))
for what, (shut, a, b) in V['cuts'].items():
    ok = climbs(a, b, shut, True); bad += not ok
    print('ok   ' if ok else 'WRONG', what)
head = []
for x, y, z in pts:
    r = heights(x, y, False); r = r[r > z + 0.5]
    head.append(r.min() - z if len(r) else 99)
head = np.array(head)
stuck = [tuple(p.round(1)) for p in pts[::25] if not climbs(tuple(p), home)]
print('reached', len(pts), 'places,', round(len(pts) * STEP * STEP), 'm2, floor from', pts[:, 2].min().round(2), 'to', pts[:, 2].max().round(2), '| lowest roof', head.min().round(2), 'at', pts[head.argmin()].round(1), '| under 2.3 m:', int((head < 2.3).sum()))
print('drops one can step off:', len(slips), slips[:8], '| places with no way back:', len(stuck), stuck[:8]); bad += len(stuck) > 0
lit = np.array([[l['x'], l['y'], l['z'], l['reach']] for l in sk['lights']])
glow = np.array([np.max(1 - np.linalg.norm(lit[:, :3] - (p + (0, 0, 1)), axis=1) / lit[:, 3]) for p in pts])
print('floor no lamp reaches:', round(float((glow <= 0).mean() * 100)), '% | WRONG:', bad)
if os.environ.get('LOOK') == 'look':
    os.makedirs('out', exist_ok=True)
    L = [(l['x'], l['y'], l['z'], l['reach'] * 1.25, (.8, .92, 1) if l['day'] else (1, .78, .52), 1.1) for l in sk['lights']]
    png('out/cave.png', grid([draw(T, e, t, W=620, H=440, lens=18, sunp=0, ambient=(.15, .15, .16), lights=[l for l in L if math.dist(l[:2], e[:2]) < 30]) for e, t in V['see']], 3))
    h = V.get('cut', 2.2)
    k = np.ones(len(T[0]), bool) if h is None else np.array([t[:, 2].max() < h for t in T[0]])
    k &= np.cross(T[0][:, 1] - T[0][:, 0], T[0][:, 2] - T[0][:, 0])[:, 2] >= -1e-6
    c0 = (P_.min(0) + P_.max(0)) / 2
    png('out/plan.png', draw(tuple(a[k] for a in T), (c0[0], c0[1], 60), (c0[0], c0[1] + .001, 0), W=1000, H=1200, ortho=V.get('wide', 50), sunp=.5, ambient=(.5, .5, .52)))
# the shell must be whole: every edge has one face on each side, going the other way, and every face looks into the hollow
Q = np.unique(P_.round(4), axis=0, return_inverse=True)[1].reshape(-1)[F_]
E = {}
for a, b, c in Q:
    for e in ((a, b), (b, c), (c, a)):
        E[e] = E.get(e, 0) + 1
print('edges of the shell with nothing on the other side:', sum(v != E.get((b, a), 0) for (a, b), v in E.items()))
