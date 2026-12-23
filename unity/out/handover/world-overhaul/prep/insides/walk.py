"""Can a body get everywhere? RoomCheck.cs's search in plain Python, over the boxes of an open building and its room.

python walk.py <boxes.json>   {"open": [[lo, hi, slope?]...], "room": [{x0..z1}], "spots": [...], "insides": [...]}: house.py writes it
Prints each place of the room with how near a body gets to it, and the levels it reached.
"""
import json
import math
import sys
from collections import defaultdict, deque


def outside(d):
    """Where one stands before a door."""
    ox, oy = {0: (0, -1), 90: (1, 0), 180: (0, 1), 270: (-1, 0)}[d['face']]
    return d['x'] + ox * d['step'], d['y'] + oy * d['step'], d['z']


def search(d, cell=0.15, body=0.4, within=0.37):
    B = [(b[0], b[1], b[2] if len(b) > 2 else '') for b in d['open']] + [((b['x0'], b['y0'], b['z0']), (b['x1'], b['y1'], b['z1']), '') for b in d['room']]
    bins = defaultdict(list)
    for b in B:
        for i in range(math.floor(b[0][0] - 0.7), math.floor(b[1][0] + 0.7) + 1):
            for j in range(math.floor(b[0][1] - 0.7), math.floor(b[1][1] + 0.7) + 1):
                bins[i, j].append(b)

    def top(b, x, y):
        lo, hi, r = b
        if not r:
            return hi[2]
        k = 0 if r.startswith('rampx') else 1
        t = min(1, max(0, ((x, y)[k] - lo[k]) / (hi[k] - lo[k])))
        return lo[2] + (hi[2] - lo[2]) * (1 - t if r[-1] == '-' else t)

    def ground(x, y, z):
        best = (-99, '')
        for b in bins[math.floor(x), math.floor(y)]:
            if b[0][0] - 0.1 <= x <= b[1][0] + 0.1 and b[0][1] - 0.1 <= y <= b[1][1] + 0.1:
                t = top(b, x, y)
                if best[0] < t <= z + 0.6 and b[0][2] < z + 0.75:
                    best = (t, b[2])
        return best

    def hit(x, y, z0, z1, r):
        for b in bins[math.floor(x), math.floor(y)]:
            dx, dy = max(b[0][0] - x, 0, x - b[1][0]), max(b[0][1] - y, 0, y - b[1][1])
            if dx * dx + dy * dy >= r * r:
                continue
            t, lean = top(b, x, y), 1.0
            if b[2] and dx == dy == 0:
                k = 0 if b[2].startswith('rampx') else 1
                lean = math.cos(math.atan((b[1][2] - b[0][2]) / (b[1][k] - b[0][k])))
            dz = max(b[0][2] - z1, 0, (z0 - t) * lean)
            if dx * dx + dy * dy + dz * dz < r * r:
                return b
    W = [b for q in d['insides'] for b in q['within']]
    starts = [outside(q) for g in d['insides'] for q in g['doors']]
    s = starts[0]
    first = (0, 0, round(s[2] / 0.5))
    q, at = deque([first]), {first: s[2]}
    while q:
        c = q.popleft()
        z = at[c]
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            x, y = s[0] + (c[0] + a) * cell, s[1] + (c[1] + b) * cell
            t, slope = ground(x, y, z)
            k = (c[0] + a, c[1] + b, round(t / 0.5))
            if k in at or abs(t - z) > (0.2 if slope else 0.31):
                continue
            ins = any(w['x0'] < x < w['x1'] and w['y0'] < y < w['y1'] and w['z0'] < t + 0.4 < w['z1'] for w in W)
            if not ins and min(math.hypot(x - q[0], y - q[1]) for q in starts) > 6:
                continue
            if hit(x, y, t + (0.75 if slope else 0.69), t + (1.58 if slope else 1.45), within if ins else body):
                continue
            at[k] = t
            q.append(k)
    return [(s[0] + k[0] * cell, s[1] + k[1] * cell, z) for k, z in at.items()]


if __name__ == '__main__':
    d = json.load(open(sys.argv[1]))
    P = search(d)
    bad = 0
    for k, q in [(k, q) for k, g in enumerate(d['insides']) for q in [*g['doors'], *([g['entry']] if 'entry' in g else [])]]:
        near = min((math.hypot(p[0] - q['x'], p[1] - q['y']) for p in P if abs(p[2] - q['z']) < 0.4), default=99)
        bad += near > 0.5
        print('ok   ' if near <= 0.5 else 'WRONG', 'way into room', k, (q['x'], q['y'], q['z']), round(near, 2))
    for sp in d['spots']:
        near = min((math.hypot(p[0] - sp['x'], p[1] - sp['y']) for p in P if abs(p[2] - sp['z']) < 0.7), default=99)
        ok = near < (1.6 if sp['act'] == 'sleep' else 1.0)
        bad += not ok
        print('ok   ' if ok else 'WRONG', sp['act'], sp['look'] or '-', (sp['x'], sp['y'], sp['z']), round(near, 2))
    levels = defaultdict(int)
    for p in P:
        levels[round(p[2], 1)] += 1
    print('floors reached (height: places):', {k: v for k, v in sorted(levels.items()) if v > 60}, '| places nobody reaches:', bad)
