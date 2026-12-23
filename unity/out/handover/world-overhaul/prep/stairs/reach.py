"""reach.py <kit> <measured.json> <out.json> [names]: each flight measure.py found is walked freely on what is solid, 1.5 m round it on every side:
a body 1.8 m high and 0.3 m round that steps up 0.3 m. Says whether one gets from its foot to its top, whether its steps hold one up, and whether they lead anywhere."""
import glob
import json
import os
import sys
from collections import deque
import numpy as np
from measure import load, normals
G, R, TALL = 0.1, int(os.environ.get('ROUND', 3)), float(os.environ.get('TALL', 1.72))  # ROUND=4 TALL=1.8: a little more than the player, to find the tight places
DISC = [(i, j) for i in range(-R, R + 1) for j in range(-R, R + 1) if i * i + j * j <= R * R]


def columns(T, o, way, side, ns, no, s0, o0):
    """For every place of the grid along the flight, the heights where a plumb line meets T, and whether that face looks up."""
    col = {}
    if not len(T):
        return col
    q = T[:, :, :2] - o
    U = np.stack([q @ way, q @ side], 2)
    k = (U[:, :, 0].max(1) >= s0) & (U[:, :, 0].min(1) <= s0 + ns * G) & (U[:, :, 1].max(1) >= o0) & (U[:, :, 1].min(1) <= o0 + no * G)
    n = normals(T[k])[:, 2]
    for t, z, up in zip(U[k], T[k][:, :, 2], n):
        if abs(up) < 0.05:
            continue
        lo, hi = np.floor((t.min(0) - (s0, o0)) / G).astype(int), np.ceil((t.max(0) - (s0, o0)) / G).astype(int)
        i, j = np.meshgrid(np.arange(max(lo[0], 0), min(hi[0], ns - 1) + 1), np.arange(max(lo[1], 0), min(hi[1], no - 1) + 1), indexing='ij')
        if not i.size:
            continue
        x, y = s0 + i * G + 0.0137, o0 + j * G + 0.0171  # off the seams
        a, b, c = t
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9:
            continue
        u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d
        v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
        ok = (u > -1e-6) & (v > -1e-6) & (u + v < 1 + 1e-6)
        h = z[0] + u * (z[1] - z[0]) + v * (z[2] - z[0])
        for p, r, zz in zip(i[ok], j[ok], h[ok]):
            col.setdefault((int(p), int(r)), []).append((round(float(zz), 3), up))
    return {k: sorted(v) for k, v in col.items()}


def judge(f, seen, S):
    way = np.array(f['up'], float)
    way /= np.linalg.norm(way)
    side, o, L, half = np.array([-way[1], way[0]]), np.array(f['at'], float), f['run'] * (f['n'] - 1), f['width'] / 2
    s0, o0 = -1.6, -min(half, 2.0) - 1.4
    ns, no = int((L + 3.4) / G), int(-2 * o0 / G) + 1
    if ns * no > 60000:
        return {'reach': None, 'why': 'too big'}
    hard, soft = columns(S, o, way, side, ns, no, s0, o0), columns(seen, o, way, side, ns, no, s0, o0)
    ground = 0.0 if f['z0'] > -0.05 else f['z0'] - 0.2
    ups = {}

    def floors(c):
        if c not in ups:
            ups[c] = [z for z, up in hard.get(c, ()) if up > 0.6] + [ground]
        return ups[c]
    memo = {}

    def stand(i, j, z):
        key = i, j, round(z, 2)
        if key in memo:
            return memo[key]
        memo[key] = None
        best = -99
        for a, b in DISC:
            c = i + a, j + b
            best = max([best] + [q for q in floors(c) if q <= z + 0.301])
        if best < z - 1.2:
            return None
        for a, b in DISC:  # nothing solid from the knee to the crown, and not inside something
            over = [q for q in hard.get((i + a, j + b), ()) if q[0] > best + 0.31]
            if over and (over[0][1] > 0 or over[0][0] < best + TALL):
                return None
        memo[key] = best
        return best
    foot = range(0, int(1.5 / G)); lanes = range(R, no - R)
    todo, got = deque(), set()
    for i in foot:
        for j in lanes:
            if i < R or abs(o0 + j * G) > half + 0.3:
                continue
            h = stand(i, j, f['z0'])
            if h is not None and f['z0'] - 0.75 < h < f['z0'] + 0.05 and (i, j, round(h, 2)) not in got:
                got.add((i, j, round(h, 2))); todo.append((i, j, h))
    started, high, reach = len(todo), -99, False
    top = int((L - s0) / G)
    while todo:
        i, j, z = todo.popleft()
        high = max(high, z)
        if i >= top + 1 and f['z1'] - 0.12 <= z <= f['z1'] + 0.5:
            reach = True
            break
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p, q = i + a, j + b
            if not (R <= p < ns - R and R <= q < no - R):
                continue
            h = stand(p, q, z)
            if h is not None and (p, q, round(h, 2)) not in got:
                got.add((p, q, round(h, 2))); todo.append((p, q, h))
    # do the drawn steps hold one up: along the middle and both sides, step by step
    lost = 0
    for k in range(f['n']):
        i = int((f['run'] * k + min(f['run'], 0.4) / 2 - s0) / G); z = f['z0'] + (f['z1'] - f['z0']) * k / (f['n'] - 1)
        hit = [q for w in (-0.5, 0, 0.5) for q in floors((i, int((w * half - o0) / G)))]
        lost += not any(abs(q - z) < 0.27 for q in hit)
    near = [z for i in range(max(top - 3, 0), min(top + 11, ns)) for j in range(no) if abs(o0 + j * G) < half + 0.7 for z, up in soft.get((i, j), ()) if up > 0.6]
    on = any(f['z1'] + 0.05 < z < f['z1'] + 0.5 for z in near) or sum(abs(z - f['z1']) < 0.05 for z in near) * G * G > f['width'] * 0.75
    return {'reach': reach, 'high': round(high, 2), 'started': started, 'lost': lost, 'leads': bool(on)}


if __name__ == '__main__':
    kit, src, out = sys.argv[1:4]
    F = [f for f in json.load(open(src))['flights'] if not sys.argv[4:] or f['model'] in sys.argv[4:]]
    files, by = sorted(os.path.basename(f)[:-4] for f in glob.glob(kit + '/*.glb')), {}
    for f in F:
        by.setdefault(f['model'], []).append(f)
    for name, fs in by.items():
        d, s = [], []
        for g in [name] + ([q for q in files if q.startswith(name[:-4] + 'Room')] if name.endswith('Open') else []):
            a, b = load(kit + '/' + g + '.glb')
            d += a; s += b
        D = np.concatenate([t for _, t in d]); S = np.concatenate([t for _, t in s]) if s else np.zeros((0, 3, 3))
        for f in fs:
            f.update(judge(f, D, S))
    json.dump({'flights': F}, open(out, 'w'))
    print(len(by), 'models', len(F), 'flights', sum(bool(f['reach']) for f in F), 'climbed')
