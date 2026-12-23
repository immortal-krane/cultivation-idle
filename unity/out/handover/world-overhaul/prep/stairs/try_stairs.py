"""Builds the models of stairs.patch with stand-ins for Blender and walks their boxes: 1.8 m high, 0.35 m round, 0.3 m a step up.
Each line: can one get from a to b without a drop of more than half a metre? Run by try_stairs.sh, once with the kit as it is and once with the patch."""
import sys
from collections import deque
from d_kit import *  # noqa
import ember, mire, redland  # noqa
D = {v[1]: v for v in V}
for one in (ember, mire, redland, willow, frost):
    D.update({n: ('land', n, w, d, 1, 0, x) for n, w, d, x in one.BUILDINGS})
ROADS = {  # model: what, from, to (x, y, height)
    'compoundGate': [('street to the gate floor', (0, -4.5, 0), (0, 0.6, .45)), ('gate floor to the yard', (0, 0.6, .45), (0, 3.4, 0)), ('yard to the gate floor', (0, 3.4, 0), (0, 0.6, .45))],
    'compoundGateRich': [('street to the gate floor', (0, -5, 0), (0, 0.6, .7)), ('gate floor to the yard', (0, 0.6, .7), (0, 3.4, 0)), ('yard to the gate floor', (0, 3.4, 0), (0, 0.6, .7))],
    'bellTemple': [('ground to the bell, up the middle', (0, -23.5, 0), (0, -9, 7.2)), ('ground to the lower terrace', (0, -23.5, 0), (13.5, 0, 3.6)), ('lower terrace to the bell', (13.5, 0, 3.6), (0, -9, 7.2))],
    'saltTower': [('ground to the tower floor', (0, -9, 0), (0, 0, 1.62))],
    'firstFurnace': [('ground to the furnace', (0, -14, 0), (0, -7, 1.8))],
    'bloodHall': [('water to the deck', (0, -14, 0), (0, -8, 2.6)), ('deck to the hall door', (0, -8, 2.6), (0, -4.9, 3.4))],
    'waterMill': [('ground to the door', (0, -7, 0), (0, -4.55, .56))],
    'silentMill': [('ground to the door', (0, -7, 0), (0, -4.55, .56))]}
G, RAD = 0.1, 0.35


def walk(cols, a, b):
    B = np.array([[*lo, *hi] for lo, hi in cols])
    near = {}

    def stand(x, y, z):
        """How high one stands at (x, y) coming from z, or None."""
        if (x, y, z) in near:
            return near[x, y, z]
        dx = np.maximum(np.maximum(B[:, 0] - x, x - B[:, 3]), 0); dy = np.maximum(np.maximum(B[:, 1] - y, y - B[:, 4]), 0)
        t = B[dx * dx + dy * dy < RAD * RAD]
        floor = max([0.0] + [q for q in t[:, 5] if q <= z + 0.3 + 1e-6])
        ok = z - floor <= 0.5 and not any(q[2] < floor + 1.8 - 1e-6 and q[5] > floor + 1e-6 for q in t)
        near[x, y, z] = floor if ok else None
        return near[x, y, z]
    s = (round(a[0] / G), round(a[1] / G), a[2]); seen, todo = {s}, deque([s])
    while todo:
        i, j, z = todo.popleft()
        if abs(i * G - b[0]) < 0.15 and abs(j * G - b[1]) < 0.15 and abs(z - b[2]) < 0.1:
            return True
        for p, q in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if abs(i + p) * G > 24 or abs(j + q) * G > 26:
                continue
            h = stand(round((i + p) * G, 2), round((j + q) * G, 2), z)
            if h is not None and (i + p, j + q, round(h, 3)) not in seen:
                seen.add((i + p, j + q, round(h, 3))); todo.append((i + p, j + q, round(h, 3)))
    return False


for name, roads in ROADS.items():
    if sys.argv[1:] and name not in sys.argv[1:]:
        continue
    m, sk = build(D[name])
    cols = sk.get('cols')
    if D[name][0] == 'gate':  # a gatehouse's boxes are made in build.py
        w, d, wealth = D[name][2], D[name][3], D[name][5]
        cols = kits.gate_cols(w, d, wealth) if hasattr(kits, 'gate_cols') else [((min(s * .9, s * w / 2), -.25, 0), (max(s * .9, s * w / 2), .05, 3)) for s in (-1, 1)] + [((min(s * w / 2, s * (w / 2 - .3)), -d / 2, 0), (max(s * w / 2, s * (w / 2 - .3)), d / 2, 3)) for s in (-1, 1)]
    T = mesh(m)[0].reshape(-1, 3); tris = [len(mesh(build(D[name], k)[0])[0]) for k in (0, 1, 2)]
    print(f'{name}: from {T.min(0).round(2)} to {T.max(0).round(2)}, triangles {tris}, {len(cols)} boxes')
    for what, a, b in roads:
        print('   ', 'yes' if walk(cols, a, b) else 'NO ', what)
