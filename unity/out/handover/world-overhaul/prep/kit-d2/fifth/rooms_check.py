"""The room behind the lower fall and the cellar under the mill, on paper: can one walk to everything there is to read and out again, and is there nowhere to look
out of the rock? Run by try.sh. Each rule is also tried on a room spoiled on purpose, which has to fail."""
import json
import math
import os
from collections import deque
from d_kit import *
import bpy
import delves

READ = {  # what there is to look at, and how near one must come
    'cavernColdFurnace': [('crack', -0.9, 15.3, 0.4), ('furnace', -0.9, 16.9, 0.7)],
    'cavernCustoms': [('ledger', 3.45, 8.95, 1.1), ('coin boxes', 4.0, 10.2, 0.8), ('rockfall', 5.75, 24.6, 0.4)],
    'cavernWreckHold': [('chest', -1.85, 3.4, 0.9), ('hammock', 1.6, 10.3, 0.9), ('far end', 0, 13.4, 0.4)],
    'cavernJaw': [('pool', 1.4, 17.6, 0.6), ('shells', 1.2, 15.8, 0.4), ('mat', -1.65, 16.95, 0.5)]}
STEP = 0.15
bad = 0


def say(ok, words):
    global bad
    bad += not ok
    print('PASS' if ok else 'FAIL', words)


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


class Walk:
    """A body 0.35 m in the round, on the shell as Unity stands on it. It takes a step of 0.2 m, as on the stairs of cavern_kunlun."""

    def __init__(self, S, boxes, start):
        n = np.cross(S[:, 1] - S[:, 0], S[:, 2] - S[:, 0])
        self.S, self.n, self.boxes, self.o = S, n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9), boxes, start
        self.bins = {}
        for i, t in enumerate(S):
            lo, hi = t.min(0), t.max(0)
            for a in range(math.floor(lo[0]), math.floor(hi[0]) + 1):
                for b in range(math.floor(lo[1]), math.floor(hi[1]) + 1):
                    self.bins.setdefault((a, b), []).append(i)
        self.at, q = {(0, 0): self.ground(*start, 9)}, deque([(0, 0)])
        while q:
            c = q.popleft()
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                k = (c[0] + a, c[1] + b)
                if k in self.at:
                    continue
                X, Y = start[0] + k[0] * STEP, start[1] + k[1] * STEP
                g = self.ground(X, Y, self.at[c] + 1.0)
                if g is None or abs(g - self.at[c]) > 0.3 or not self.free(X, Y, g):
                    continue
                self.at[k] = g
                q.append(k)
        self.pts = np.array([(start[0] + a * STEP, start[1] + b * STEP, z) for (a, b), z in self.at.items()])

    def ground(self, x, y, below):
        best = None
        for i in self.bins.get((math.floor(x), math.floor(y)), []):
            if self.n[i][2] <= 0.6:
                continue
            a, b, c = self.S[i]
            k = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            u, v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / k, ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / k
            if u > -1e-6 and v > -1e-6 and u + v < 1 + 1e-6:
                z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])
                if z < below and (best is None or z > best):
                    best = z
        return best

    def free(self, x, y, z):
        for b in self.boxes:
            dx, dy = max(b['x0'] - x, 0, x - b['x1']), max(b['y0'] - y, 0, y - b['y1'])
            if dx * dx + dy * dy < 0.35 ** 2 and b['z0'] < z + 1.8 and b['z1'] > z + 0.35:
                return False
        near_ = {i for a in (math.floor(x - 0.4), math.floor(x + 0.4)) for b in (math.floor(y - 0.4), math.floor(y + 0.4)) for i in self.bins.get((a, b), [])}
        return all(((near(p, *self.S[i]) - p) ** 2).sum() >= 0.35 ** 2 for h in (0.6, 0.85, 1.1, 1.45) for p in [np.array([x, y, z + h])] for i in near_)

    def off(self, x, y):
        return float(np.hypot(self.pts[:, 0] - x, self.pts[:, 1] - y).min())


def leaks(T, eyes, n=260):
    """Looks from where one can stand, in every direction: rays that meet nothing, or the back of a face, which is not drawn."""
    rng = np.random.default_rng(7)
    a, e1, e2 = T[:, 0], T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
    nor, none, back, worst = np.cross(e1, e2), 0, 0, {}
    for e in eyes:
        d = rng.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        s = np.array(e) - a
        q = np.cross(s, e1)
        for r in d:
            h = np.cross(r, e2)
            det = (e1 * h).sum(1)
            f = 1 / np.where(np.abs(det) < 1e-12, np.inf, det)
            u, v, t = f * (s * h).sum(1), f * (q @ r), f * (e2 * q).sum(1)
            ok = (np.abs(det) >= 1e-12) & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 1e-4)
            if not ok.any():
                none += 1
                continue
            i = np.where(ok, t, np.inf).argmin()
            if nor[i] @ r > 1e-9 and (nor[ok & (t < t[i] + 1e-3)] @ r > 0).all():
                back += 1
                k = tuple(float(q) for q in np.round(np.array(e) + r * t[i], 1))
                worst[k] = worst.get(k, 0) + 1
    return none, back, sorted(worst, key=worst.get)[-8:]


for name, w, d, x in delves.CAVERNS:
    spec = dict({'name': name, 'w': w, 'd': d, 'seed': sum(ord(q) * (i + 1) for i, q in enumerate(name))}, **x)
    m, sk = R['cavern'](spec, 0)
    T = mesh(m)
    S = np.array(spec['shell'][0], float)[np.array(spec['shell'][1])]
    print(name, '| triangles', len(T[0]), '| shell', len(S), '| solid things', len(sk['boxes']), '| lamps', len(sk['lights']), '| colours', len(m.mats), sorted(q.name for q in m.mats))
    a, b = [next(q for q in sk['spots'] if q['act'] == act) for act in ('arrive', 'leave')]
    walk = Walk(S, sk['boxes'], (a['x'], a['y']))
    say(walk.off(b['x'], b['y']) < 0.3, f"one walks back out ({walk.off(b['x'], b['y']):.2f})")
    for what, X, Y, far in READ[name]:
        say(walk.off(X, Y) <= far, f'one comes to the {what} ({walk.off(X, Y):.2f} m, {far} allowed)')
    print('     floor walked:', round(len(walk.at) * STEP * STEP), 'square metres, from', round(float(walk.pts[:, 2].min()), 2), 'to', round(float(walk.pts[:, 2].max()), 2))
    pick = np.random.default_rng(3).choice(len(walk.pts), 34, replace=False)
    eyes = [(p[0], p[1], p[2] + h) for p, h in zip(walk.pts[pick], np.tile([0.5, 1.6, 2.1], 12))]
    def free(e, z0):  # a high eye close to a wall that leans in would sit inside the rock, where no camera goes
        a, b, c = T[0][:, 0], T[0][:, 1] - T[0][:, 0], T[0][:, 2] - T[0][:, 0]
        h = np.cross([0, 0, 1.0], c)
        det = (b * h).sum(1)
        f = 1 / np.where(np.abs(det) < 1e-12, np.inf, det)
        s_ = np.array([e[0], e[1], z0]) - a
        q = np.cross(s_, b)
        u, v, t = f * (s_ * h).sum(1), f * q[:, 2], f * (c * q).sum(1)
        return not ((np.abs(det) > 1e-12) & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0) & (t < e[2] - z0 + 0.05)).any()
    was = len(eyes)
    eyes = [e for e, p in zip(eyes, walk.pts[pick]) if e[2] - p[2] < 1.5 or free(e, p[2] + 1.45)]
    say(len(eyes) >= was - 4, f'{was - len(eyes)} of {was} places to look from lie in the rock and are left out')
    none, back, where = leaks(T[0], eyes)
    say(none == 0 and back == 0, f'nowhere to look out of the rock ({none} looks met nothing, {back} the back of a face {where})')
    high = [l for l in sk['lights'] if walk.off(l['x'], l['y']) > 3.5]
    say(not high, f'every lamp hangs or stands by where one walks {high}')
    wall = dict(x0=-4, x1=4, y0=8.4, y1=8.8, z0=-3, z1=3)
    shut = Walk(S, sk['boxes'] + [wall], (a['x'], a['y']))
    say(shut.off(*READ[name][-1][1:3]) > READ[name][-1][3], 'spoiled: a wall across the way in is found')
    y_ = np.median(walk.pts[:, 1])
    say(sum(leaks(T[0][T[0][:, :, 1].min(1) < y_ + 3], eyes[:8], 120)[:2]) > 0, 'spoiled: an end left out is found')
    if os.environ.get('LOOK') == 'look':
        os.makedirs('out', exist_ok=True)
        lit = [(l['x'], l['y'], l['z'], l['reach'] * 1.3, (.8, .92, 1) if l['day'] else (1, .78, .52), 1.1) for l in sk['lights']]
        V = {'cavernColdFurnace': [((0.2, 9.5, 0.9), (-0.8, 19, 0.0)), ((2.6, 14.0, 0.8), (-1.6, 19, -0.2)), ((3.2, 18.0, 0.8), (-3.5, 16.5, -0.6))],
                      'cavernCustoms': [((0, 1.4, 1.7), (0, 9, -1.2)), ((1.5, 9.5, -0.3), (4.2, 8.6, -1.3)), ((5.75, 18, -0.4), (5.75, 25.5, -1.1))],
                      'cavernWreckHold': [((0, 1.0, 1.6), (0, 8, 1.0)), ((0.4, 7.2, 1.6), (-1.6, 1.0, 0.6)), ((0, 8.4, 1.5), (0.2, 13.8, 0.4))],
             'cavernJaw': [((0.3, 12.8, -0.2), (0.6, 19, -1.2)), ((3.0, 15.6, -0.2), (-2.2, 17.6, -1.4)), ((-1.0, 15.0, -0.2), (3.0, 19, -1.6))]}[name]
        png(f'out/{name}.png', grid([draw(T, e, t, W=620, H=440, lens=18, sunp=0, ambient=(.2, .2, .21), lights=lit) for e, t in V], 3))
print('all well' if not bad else f'{bad} wrong')
sys.exit(bool(bad))
