"""The two new ways to live in resCommonI and resCommonF, and the ones that stand today for comparison: from the door one can walk to every place somebody uses, in the
size the kit has and as narrow and as wide as the plots of the lands press them; nobody's way runs through a thing; nothing sticks through a wall. SPOIL=1 puts a chest
in the inner doorway: then it must say so."""
import os
from collections import deque

import numpy as np

from d_kit import V, build, mesh
from dry import draw, grid, png

NEAR, BODY, STEP = {'sit': 1.25, 'sleep': 1.6, 'stand': 0.45}, 0.3, 0.08
bad, pics = 0, []
for v in V:
    name = v[1]
    if not name.startswith(('resCommonIRoom', 'resCommonFRoom')):
        continue
    m, k = build(v, 0)
    who, w, d = v[6]['household'], v[2], v[3]
    boxes = [(b['x0'], b['y0'], b['z0'], b['x1'], b['y1'], b['z1']) if isinstance(b, dict) else tuple(b) for b in k['boxes']]
    if os.environ.get('SPOIL') and who in ('elders', 'kin'):
        x, y = k['spots'][-1]['way'][-3:-1]
        boxes.append((x - 0.5, y - 0.4, 0, x + 0.5, y + 0.4, 9))
    floor = min(s['z'] for s in k['spots'] if s['act'] != 'sleep')
    T, said = mesh(m), []
    P = T[0].reshape(-1, 3)
    if abs(P[:, 0]).max() > w / 2 + 0.05 or abs(P[:, 1]).max() > d / 2 + 0.05:
        said.append('sticks out: %.2f %.2f' % (abs(P[:, 0]).max() - w / 2, abs(P[:, 1]).max() - d / 2))
    stop = [b for b in boxes if b[2] < floor + 1.5 and b[5] > floor + 0.35]
    for s in k['spots']:
        way = [(s['way'][i], s['way'][i + 1]) for i in range(0, len(s['way']), len(s['way']) and 3 if len(s['way']) % 3 == 0 and (len(s['way']) % 2 or s['way'][2] == floor) else 2)]
        for a, b in zip(way, way[1:]):
            for t in np.linspace(0, 1, 30):
                x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                hit = [q for q in stop if q[0] < x < q[3] and q[1] < y < q[4]]
                if hit:
                    said.append('%s: its way goes through a box at %.1f %.1f' % (s['act'], x, y)); break
    door = k['spots'][0]['way'][:2]
    for sx, sy in ((1, 1), (0.88, 0.88), (0.88, 1.15), (1.2, 0.9)):
        n, h = int(w * sx / STEP) + 1, int(d * sy / STEP) + 1
        X, Y = np.meshgrid(-w * sx / 2 + STEP * np.arange(n), -d * sy / 2 + STEP * np.arange(h), indexing='ij')
        free = (abs(X) < w * sx / 2 - 0.2 - BODY) & (abs(Y) < d * sy / 2 - 0.2 - BODY)
        for q in stop:
            dx, dy = np.maximum(np.maximum(q[0] * sx - X, X - q[3] * sx), 0), np.maximum(np.maximum(q[1] * sy - Y, Y - q[4] * sy), 0)
            free &= np.hypot(dx, dy) > BODY
        at = np.argwhere(free); q0 = at[np.argmin(np.hypot(X[free] - door[0] * sx, Y[free] - door[1] * sy))]
        seen = np.zeros_like(free); seen[tuple(q0)] = True; todo = deque([tuple(q0)])
        while todo:
            i, j = todo.popleft()
            for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= a < n and 0 <= b < h and free[a, b] and not seen[a, b]:
                    seen[a, b] = True; todo.append((a, b))
        for s in k['spots']:
            off = np.hypot(X[seen] - s['x'] * sx, Y[seen] - s['y'] * sy).min()
            if off > NEAR.get(s['act'], 1):
                said.append('%s at %.1f %.1f is %.2f m out of reach, plot %s x %s' % (s['act'], s['x'], s['y'], off, sx, sy))
    print(name, who, len(T[0]), 'triangles', len(k['spots']), 'places', 'lamps', len(k['lights']), said or 'good')
    bad += bool(said)
    if who in ('elders', 'kin'):
        keep = T[0][:, :, 2].max(1) < floor + 2.3
        cut = tuple(np.asarray(q)[keep] if len(q) == len(T[0]) else q for q in T)
        pics.append(draw(cut, np.array((0.01, -d * 0.62, floor + 9.5)), np.array((0, -0.2, floor)), W=640, H=560, lens=33, ground=None, cull=False, ss=2))
png('homes.png', grid(pics, 2)) if pics else None
print(bad, 'with a fault')
