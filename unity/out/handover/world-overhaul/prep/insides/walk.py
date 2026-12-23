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
    B.append(((-40, -40, -9), (40, 40, 0), ''))  # the ground
    about = max(math.hypot(b[k][0], b[k][1]) for b in d['open'] for k in (0, 1)) + 3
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
            if not ins and math.hypot(x, y) > about:
                continue
            if hit(x, y, t + (0.75 if slope else 0.69), t + (1.58 if slope else 1.45), within if ins else body):
                continue
            at[k] = t
            q.append(k)
    P = [(s[0] + k[0] * cell, s[1] + k[1] * cell, z) for k, z in at.items()]
    near, shut = {(round(p[0] / 0.3) + i, round(p[1] / 0.3) + j, round(p[2])) for p in P for i in (-1, 0, 1) for j in (-1, 0, 1)}, defaultdict(int)
    for w in W:  # where one could stand on a room's floor, and never came to
        for i in range(math.ceil((w['x0'] + 0.4) / 0.3), math.floor((w['x1'] - 0.4) / 0.3) + 1):
            for j in range(math.ceil((w['y0'] + 0.4) / 0.3), math.floor((w['y1'] - 0.4) / 0.3) + 1):
                x, y, z = i * 0.3, j * 0.3, w['z0']
                if (i, j, round(z)) not in near and abs(ground(x, y, z)[0] - z) < 0.05 and not hit(x, y, z + 0.4, z + 1.45, within):
                    shut[round(x / 3) * 3, round(y / 3) * 3, round(z, 1)] += 1
    return P, {k: v for k, v in shut.items() if v > 4}


def heads(d, need=0.3, tall=1.94):
    """The edges a head catches on coming DOWN a stair: the body goes forward first and falls after, so under the low edge of the
    opening above it needs more than its own height. Found in the packed game (Dec 2026): 0.13 and 0.16 m to spare stuck, 0.23 passed.
    Gives (to spare, axis, where the edge is, the lane's middle, the ceiling's height, which way is up)."""
    B = [(b[0], b[1], b[2] if len(b) > 2 else '') for b in d['open']] + [((b['x0'], b['y0'], b['z0']), (b['x1'], b['y1'], b['z1']), '') for b in d['room']]
    found = {}
    for lo, hi, r in B:
        if not r:
            continue
        k, up = (0 if r.startswith('rampx') else 1), r[-1] != '-'
        q = 1 - k
        mid = (lo[q] + hi[q]) / 2
        for a, b, kind in B:
            if a is lo or not a[q] < mid < b[q]:
                continue
            edge = b[k] if up else a[k]  # its side toward the stair's head
            if not lo[k] < edge <= hi[k] + 1e-6:
                continue
            t = (edge - lo[k]) / (hi[k] - lo[k])
            z = lo[2] + (hi[2] - lo[2]) * (t if up else 1 - t)
            spare = a[2] - z - tall
            if a[2] < z + 0.7 or spare >= need:  # it is walked on, or it is a step or a wall: the search above sees those
                continue
            key = (k, round(edge, 1), round(mid, 1), round(a[2], 1))
            if key not in found or spare < found[key][0]:
                found[key] = (spare, 'xy'[k], edge, mid, a[2], 1 if up else -1)
    return sorted(found.values())


def landings(d, P, need=0.3, tall=1.94):
    """Where one stands before a stair's foot, or comes down onto, with little over the head: `heads` sees only what hangs over the
    stair itself. Of the spots `P` the search reached, up to 1.2 m before each foot. Gives (to spare, x, y, the floor's height)."""
    B = [(b[0], b[1], len(b) > 2) for b in d['open']] + [((b['x0'], b['y0'], b['z0']), (b['x1'], b['y1'], b['z1']), False) for b in d['room']]
    found = {}
    for lo, hi, *r in d['open']:
        if not r:
            continue
        k, up = (0 if r[0].startswith('rampx') else 1), r[0][-1] != '-'
        q, foot = 1 - k, lo[k] if up else hi[k]
        if any(e and e[0] == r[0] and abs((b[k] if up else a[k]) - foot) < 0.05 and abs(b[2] - lo[2]) < 0.05 and abs(a[q] - lo[q]) < 0.05 for a, b, *e in d['open']):
            continue  # a flight is cut into lengths: this one goes on from another, and its low end is no foot
        for p in P:
            if not (lo[q] <= p[q] <= hi[q] and abs(p[2] - lo[2]) < 0.35 and 0 <= (foot - p[k]) * (1 if up else -1) <= 1.2):
                continue
            for a, b, ramp in B:
                if a[2] > p[2] + 0.7 and a[0] <= p[0] <= b[0] and a[1] <= p[1] <= b[1]:
                    spare, key = a[2] - p[2] - tall, (k, round(foot, 1), round(lo[2], 1), round(lo[q], 1))
                    if spare < need and (key not in found or spare < found[key][0]):
                        found[key] = (spare, p[0], p[1], p[2])
    return sorted(found.values())


if __name__ == '__main__':
    d = json.load(open(sys.argv[1]))
    P, shut = search(d)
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
    for g in d['insides']:  # the open leaves stand inward at both sides of a door, as far as each is wide; a single one hangs on the left, seen from outside
        for q in g['doors']:
            if q['leaf'] == 'none':
                continue
            ox, oy = {0: (0, 1), 90: (-1, 0), 180: (0, -1), 270: (1, 0)}[q['face']]
            one, long = q['leaf'] == 'single', 0.1 + (q['w'] if q['leaf'] == 'single' else q['w'] / 2)
            for sp in d['spots']:
                w = sp.get('way') or []
                w = [((x - q['x']) * oy - (y - q['y']) * ox, (x - q['x']) * ox + (y - q['y']) * oy) for x, y in [*zip(w[::2], w[1::2]), (sp['x'], sp['y'])]]
                if len(w) < 2 or abs(sp['z'] - q['z']) > 1 or math.hypot(*w[0]) > 2.5:
                    continue
                for (a, b), (e, f) in zip(w, w[1:]):
                    if any(q['w'] / 2 - 0.15 < (-(a + (e - a) * t / 20) if one else abs(a + (e - a) * t / 20)) < q['w'] / 2 + 0.35 and 0 < b + (f - b) * t / 20 < long + 0.15 for t in range(21)):
                        print('WRONG the way to', sp['act'], (sp['x'], sp['y'], sp['z']), 'goes through an open door leaf: turn', round(long + 0.4, 1), 'm in, or later')
                        bad += 1
                        break
    solid = [(b[0], b[1]) for b in d['open'] if len(b) < 3] + [((b['x0'], b['y0'], b['z0']), (b['x1'], b['y1'], b['z1'])) for b in d['room']]
    for sp in d['spots']:  # a body on its way passes clear of pillars and walls
        w = list(zip((sp.get('way') or [])[::2], (sp.get('way') or [])[1::2]))
        tight = [(gap, x, y) for (a, b), (e, f) in zip(w, w[1:]) for t in range(21) for x, y in [(a + (e - a) * t / 20, b + (f - b) * t / 20)] if math.hypot(x - sp['x'], y - sp['y']) > 1
                 for lo, hi in solid if lo[2] < sp['z'] + 1.4 and hi[2] > sp['z'] + 0.6 for gap in [math.hypot(max(lo[0] - x, 0, x - hi[0]), max(lo[1] - y, 0, y - hi[1]))] if gap < 0.38]
        if tight:
            gap, x, y = min(tight)
            print('WRONG the way to', sp['act'], (sp['x'], sp['y'], sp['z']), 'passes', round(gap, 2), 'm from something solid at', (round(x, 1), round(y, 1)), '(a body needs 0.39)')
            bad += 1
    for spare, axis, edge, mid, z, up in heads(d):
        print(f"WRONG a head coming down catches at {axis} {edge:.2f} (the lane's middle {mid:.2f}, ceiling {z:.2f}): {spare:.2f} m to spare, 0.30 wanted. Move that edge of the opening {'back' if up > 0 else 'on'} to about {axis} "
              f"{edge - up * (0.3 - spare) * 1.3 - up * 0.02:.2f}")
        bad += 1
    for spare, x, y, z in landings(d, P):
        print(f"LOOK  little over the head at a stair's foot: {spare:.2f} m to spare at {x:.2f}, {y:.2f} on the floor at {z:.2f}, 0.30 wanted")
    low = [p for p in P if p[2] < 0.35]
    print('ok    one walks in from the ground' if low else f"LOOK  nobody walks to it from the ground: {d['apart']}" if d.get('apart') else 'WRONG nobody gets from the ground to the door')
    for k, v in shut.items():
        print('WRONG a corner nobody can get to, about', k, '|', v, 'places')
    levels, floors = defaultdict(int), {round(w['z0'], 1) for g in d['insides'] for w in g['within']}
    for p in P:
        levels[round(p[2], 1)] += 1
    print('floors reached (height: places):', {k: v for k, v in sorted(levels.items()) if v > 60 or k in floors}, '| places nobody reaches:', bad)
