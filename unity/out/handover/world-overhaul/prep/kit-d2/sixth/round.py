"""Walks over a piece that stands in the open, by its solid boxes alone (run in the paper folder made by try.sh):  python round.py <set> <piece or a+b> x y [z] [x,y,z to come to ...]
From x y on the ground (or another start) with steps of 0.36 m and a body 0.5 m wide and 1.8 m high. Says how much one can stand on, and from which edges
one can fall more than 1.2 m and where to; a fall to a place with no way back is a fault."""
import os
import sys
from collections import deque

HIGH = [float(sys.argv[5])] if len(sys.argv) > 5 and ',' not in sys.argv[5] else []  # a start's height: then there is no ground but the piece's own
WANT = sys.argv[5 + len(HIGH):]
os.environ.setdefault('SET_', sys.argv[1])
SET, NAME, X0, Y0 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
from d_kit import V, build  # noqa: E402

G, STEP, HALF, TALL = 0.15, 0.36, 0.25, 1.8


def survey(boxes, start, ground=0.0, extent=None):
    lo = [min(b[0][k] for b in boxes) - 1.5 for k in (0, 1)]
    hi = [max(b[1][k] for b in boxes) + 1.5 for k in (0, 1)]
    nx, ny = int((hi[0] - lo[0]) / G) + 1, int((hi[1] - lo[1]) / G) + 1
    near = {}
    for b in boxes:  # which boxes a body at a cell can touch, and which carry its middle
        for i in range(max(0, int((b[0][0] - HALF - lo[0]) / G)), min(nx, int((b[1][0] + HALF - lo[0]) / G) + 2)):
            x = lo[0] + i * G
            if not b[0][0] - HALF < x < b[1][0] + HALF:
                continue
            for j in range(max(0, int((b[0][1] - HALF - lo[1]) / G)), min(ny, int((b[1][1] + HALF - lo[1]) / G) + 2)):
                y = lo[1] + j * G
                if b[0][1] - HALF < y < b[1][1] + HALF:
                    near.setdefault((i, j), []).append((b[0][2], b[1][2]))

    def stand(cell, z):
        """Where a body that was at height z comes to stand in the next cell, or None when something is in its way."""
        tops = [t for _, t in near.get(cell, ()) if t <= z + STEP + 1e-6] + ([ground] if ground is not None and ground <= z + STEP else [])
        if not tops:
            return 'gone'
        t = max(tops)
        if any(a < max(z, t) + TALL and b > t + 0.02 and b > z + STEP for a, b in near.get(cell, ())):
            return None
        return t
    c0 = (round((start[0] - lo[0]) / G), round((start[1] - lo[1]) / G))
    z0 = stand(c0, start[2] if len(start) > 2 else 0.0)
    assert isinstance(z0, float) or isinstance(z0, int), 'the start lies in something'
    seen, todo, falls, back = {(c0, round(z0, 2))}, deque([(c0, z0)]), [], {}
    while todo:
        (i, j), z = todo.popleft()
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c = (i + di, j + dj)
            if not (0 <= c[0] < nx and 0 <= c[1] < ny):
                continue
            t = stand(c, z)
            if t is None:
                continue
            if t == 'gone' or t < z - 1.2:
                falls.append((lo[0] + c[0] * G, lo[1] + c[1] * G, z, t))
                if t == 'gone':
                    continue
            k = (c, round(t, 2))
            back.setdefault(k, set()).add(((i, j), round(z, 2)))
            if k not in seen:
                seen.add(k)
                todo.append((c, t))
    home, todo = {(c0, round(z0, 2))}, deque([(c0, round(z0, 2))])  # and from where one comes back to the start
    while todo:
        for p in back.get(todo.popleft(), ()):
            if p not in home:
                home.add(p)
                todo.append(p)
    at = lambda k: (round(lo[0] + k[0][0] * G, 1), round(lo[1] + k[0][1] * G, 1), k[1])
    return [at(k) for k in seen], falls, [at(k) for k in seen - home]


if __name__ == '__main__':
    pieces = [next(v for v in V if v[1] == n) for n in NAME.split('+')]  # pieces that share a place, as a+b
    boxes = [((*b[0],), (*b[1],)) for v in pieces for b in build(v, 0)[1]['cols']]
    seen, falls, lost = survey(boxes, (X0, Y0, *HIGH), None if HIGH else 0.0)
    levels = {}
    for x, y, z in seen:
        levels[round(z, 1)] = levels.get(round(z, 1), 0) + 1
    print(NAME, 'stood on, square metres by height:', {z: round(n * G * G, 1) for z, n in sorted(levels.items()) if n * G * G > 0.8})
    print('falls of more than 1.2 m from:', sorted({(round(x), round(y), round(z, 1), t if t == 'gone' else round(t, 1)) for x, y, z, t in falls})[:12], len(falls))
    print('no way back from', len(lost), lost[:5])
    for want in WANT:
        x, y, z = map(float, want.split(','))
        d = min(((p[0] - x) ** 2 + (p[1] - y) ** 2) ** 0.5 + abs(p[2] - z) * 3 for p in seen)
        print('PASS' if d < 0.7 else 'FAIL', 'one comes to', want, round(d, 2))
