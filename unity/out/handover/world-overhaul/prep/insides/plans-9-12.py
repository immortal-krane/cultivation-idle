"""Room plans for lands 9 to 12, in each building's own frame (metres, front is -y), and a paper walk through them.
python plans-9-12.py : draws one picture a building beside this file, and says whether a body 0.7 m wide gets from the way in to every room."""
import os
from collections import deque
HERE = os.path.dirname(os.path.abspath(__file__))
T = 0.1  # half an inner wall


def ring(x0, x1, y0, y1, t=0.2):  # outer walls, given their INNER faces
    return [(x0 - t, y0 - t, x1 + t, y0), (x0 - t, y1, x1 + t, y1 + t), (x0 - t, y0, x0, y1), (x1, y0, x1 + t, y1)]


def v(x, a, b): return (x - T, a, x + T, b)
def h(y, a, b): return (a, y - T, b, y + T)


# floor: size (for the picture), walls, doors (middle x, y, width, 'v' in a wall along y or 'h'), solid things, rooms, start
P = {}
P['pearlPalace'] = [
    dict(name='Ground floor, 4.8 m high', view=(-14.5, -9, 14.5, 8.5), start=(0, -8),
         walls=ring(-12.9, 12.9, -6.9, 6.9) + [v(-5.61, -6.9, 4.26), v(5.61, -6.9, 4.26), h(4.26, -12.9, 5.71), h(-1.42, -12.9, -5.61), h(-1.42, 5.61, 12.9), v(-9.36, -1.42, 4.26)],
         doors=[(0, -7.0, 3.07, 'h'), (-5.61, -4.2, 1.6, 'v'), (5.61, -4.2, 1.6, 'v'), (-4.4, 4.26, 1.4, 'h'), (4.4, 4.26, 1.4, 'h'), (-11.1, 4.26, 1.3, 'h'), (-9.36, 1.4, 1.2, 'v')],
         solid=[('dais and seat', -2.6, 1.4, 2.6, 4.16), ('pillar', -3.75, -4.4, -3.25, -3.9), ('pillar', 3.25, -4.4, 3.75, -3.9), ('pillar', -3.75, -0.3, -3.25, 0.2), ('pillar', 3.25, -0.3, 3.75, 0.2),
                ('scales', -12.4, 0.6, -11.3, 2.2), ('pearl chests', -8.9, 3.2, -6.1, 4.1), ('pearl chests', -8.9, -1.3, -6.1, -0.5), ('benches', -12.8, -6.2, -12.1, -2.2), ('writing table', -9.4, -4.6, -7.6, -3.6),
                ('robe chests', 10.6, -2.3, 12.8, -1.55), ('mirror and table', 11.6, -5.4, 12.8, -3.6), ('stair up', 10.05, -0.17, 11.3, 4.42), ('stair above', 8.75, -0.17, 10.0, 3.0), ('landing', 8.75, -1.32, 11.3, -0.17)],
         rooms=[('Audience hall', 0, -2.4), ('Petition room', -10.4, -2.6), ('Robing room', 8.4, -4.6), ('Weighing room', -10.4, 3.2), ('Pearl vault', -7.4, 1.3), ('Back corridor', 0, 5.6), ('Stair hall', 7.2, 1.8), ('foot of stair', 10.6, 5.0)]),
    dict(name='Upper floor, 2.8 m high', view=(-12.8, -7, 12.8, 7), start=(9.4, 5.0),
         walls=ring(-11.4, 11.4, -5.6, 5.6) + [h(2.9, -11.4, 8.29), v(-4.97, -5.6, 2.9), v(4.97, -5.6, 2.9), v(8.29, -5.6, 2.9), h(-1.5, 8.29, 11.4)],
         doors=[(-8.2, 2.9, 1.2, 'h'), (0, 2.9, 1.6, 'h'), (6.6, 2.9, 1.2, 'h'), (8.29, -3.6, 1.2, 'v'), (-4.97, -2.0, 1.2, 'v')],
         solid=[('stair opening', 8.75, -1.32, 11.3, 4.42), ('bed', -11.2, -3.2, -9.0, -0.8), ('chests', -8.6, -5.5, -6.2, -4.9), ('raised window seat', -4.8, -5.5, 4.8, -4.3), ('low table', -1.0, -3.2, 1.0, -2.0), ('zither', 2.8, -1.0, 4.4, -0.4), ('two beds', 5.2, -5.4, 7.0, -4.2), ('linen', 9.0, -5.5, 11.3, -4.9)],
         rooms=[('Bedroom', -7.6, 0.6), ('Pearl room, over the harbour', 0, 0.4), ('Attendants', 6.6, -1.0), ('Linen', 9.8, -3.4), ('Upper corridor', 0, 4.3)])]
P['diversHouse'] = [
    dict(name='One deck, three rooms: 2.7, 2.4 and 2.2 m high', view=(-11.5, -9, 11.5, 8.5), start=(0, -7),
         walls=ring(-8.0, -1.2, -1.2, 4.8) + ring(2.0, 7.6, 0.0, 4.8) + ring(1.2, 6.0, -5.8, -2.6),
         doors=[(-4.6, -1.3, 1.2, 'h'), (4.8, -0.1, 1.2, 'h'), (3.6, -5.9, 1.2, 'h')],
         solid=[('rail', -10, -7.6, -2, -7.4), ('rail', 2, -7.6, 10, -7.4), ('rail', -10, 7.4, -2, 7.6), ('rail', 2, 7.4, 10, 7.6), ('rail', -10.1, -7.5, -9.9, -1.6), ('rail', -10.1, 1.6, -9.9, 7.5), ('rail', 9.9, -7.5, 10.1, -1.6), ('rail', 9.9, 1.6, 10.1, 7.5),
                ('shell heaps', -8.8, -6.0, -5.7, -4.6), ('hearth', -5.1, 1.6, -4.1, 2.6), ('mats', -7.9, 3.4, -3.4, 4.7), ('table', -2.6, 0.2, -1.3, 1.8), ('drying racks', 2.1, 3.6, 7.5, 4.7), ('rack', 6.6, 0.6, 7.5, 3.0), ('ropes and weights', 1.3, -3.5, 5.9, -2.7)],
         rooms=[('Family room', -6.3, 1.2), ('Drying room', 4.4, 2.0), ('Gear room', 3.6, -4.6)])]
P['motherTree'] = [
    dict(name='The great hall on the deck, 3.0 m high', view=(-6, -14, 6, -4), start=(0, -12.2),
         walls=ring(-4.34, 4.34, -10.64, -5.76), doors=[(0, -10.74, 1.47, 'h')],
         solid=[('stair up', -3.0, -7.56, 2.0, -6.56), ('hearth', 2.6, -9.2, 3.6, -8.2), ('healing mats', -4.2, -10.0, -2.4, -9.0), ('shelves', 2.6, -6.2, 4.3, -5.8)],
         rooms=[('Hall of the camp', 0.8, -8.8), ('foot of stair', -3.7, -7.1)]),
    dict(name='The loft, 2.4 m high', view=(-5, -11.5, 5, -5), start=(2.65, -7.0),
         walls=ring(-3.24, 3.24, -9.84, -6.56), doors=[],
         solid=[('stair opening', -3.0, -7.56, 2.0, -6.56), ('bed', -3.2, -9.8, -1.2, -8.7), ('chest', 2.2, -9.8, 3.2, -9.2)], rooms=[('Loft', 0.4, -8.6)]),
    dict(name='A side hall, 2.5 m high (one either side)', view=(4.5, -1, 10.7, 6.5), start=(7.6, 0.8), walls=ring(6.16, 9.04, 1.96, 4.84), doors=[(7.6, 1.86, 1.9, 'h')],
         solid=[('drying herbs / shrine', 6.2, 4.2, 9.0, 4.8), ('chest', 8.3, 2.6, 9.0, 3.6)], rooms=[('Side hall', 7.2, 3.4)]),
    dict(name='A daughter tree\'s hall, 2.4 m high, DOOR MOVED', view=(21.5, -6.8, 34.8, 6.8), start=(23, 0), deck=((28, 0), 6.2),
         walls=ring(26.76, 30.04, -5.04, -2.56), doors=[(26.66, -3.8, 1.2, 'v')], solid=[('bole', 26.6, -1.2, 29.4, 1.6), ('hammock', 29.0, -4.9, 29.9, -2.7)], rooms=[('Watch room', 28, -3.8)])]
P['perchA and perchB'] = [
    dict(name='A house in the trees, 2.5 m high, DOOR MOVED to the side', view=(-6.8, -6.8, 6.8, 7.4), start=(0, 5.2), deck=((0, 0), 5.8),
         walls=ring(-2.34, 2.34, -4.24, -0.96), doors=[(2.44, -2.6, 1.2, 'v')], solid=[('bole', -1.35, -0.1, 1.45, 2.8), ('bed', -2.3, -3.1, -1.1, -1.0), ('stove', 0.9, -1.6, 1.9, -1.0), ('chest', -0.8, -4.2, 0.4, -3.7)],
         rooms=[('One room', 0.6, -2.8)])]
P['perch as it is drawn now'] = [
    dict(name='The front door as it is: the rail shuts the way at both corners', view=(-6.8, -6.8, 6.8, 7.4), start=(0, 5.2), deck=((0, 0), 5.8), expect=False,
         walls=ring(-2.34, 2.34, -4.24, -0.96), doors=[(0, -4.34, 1.39, 'h')], solid=[('bole', -1.35, -0.1, 1.45, 2.8)], rooms=[('One room', 0.6, -2.8)])]


def walk(f, step=0.1, r=0.36):
    import math
    x0, y0, x1, y1 = f['view']
    bars = []
    for w in f['walls']:  # cut the doorways out of the walls
        parts = [w]
        for dx, dy, wide, way in f['doors']:
            new = []
            for a, b, c, d in parts:
                if a <= dx <= c and b <= dy <= d and ((c - a > d - b) == (way == 'h')):
                    new += [(a, b, dx - wide / 2, d), (dx + wide / 2, b, c, d)] if way == 'h' else [(a, b, c, dy - wide / 2), (a, dy + wide / 2, c, d)]
                else:
                    new.append((a, b, c, d))
            parts = new
        bars += parts
    if 'deck' in f:  # the round deck's rail, as the boxes the kit gives it; open at the stair or the bridge
        (cx, cy), R = f['deck']
        n = round(R * 2.6)
        for k in range(n):
            a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
            x, y = cx + (R - .16) * (math.cos(a) + math.cos(b)) / 2, cy + (R - .16) * (math.sin(a) + math.sin(b)) / 2
            if (cx == 0 and y > R - 1 and abs(x) < 1.3) or (cx > 0 and x < cx - R + 1 and abs(y) < 1.3): continue
            bars.append((x - .3, y - .3, x + .3, y + .3))
    f['bars'] = bars
    hard = bars + [s[1:] for s in f['solid']]
    free = lambda x, y: all(math.hypot(max(a - x, 0, x - c), max(b - y, 0, y - d)) > r for a, b, c, d in hard) and ('deck' not in f or math.hypot(x - f['deck'][0][0], y - f['deck'][0][1]) < f['deck'][1])
    nx, ny = int((x1 - x0) / step), int((y1 - y0) / step)
    at = lambda x, y: (round((x - x0) / step), round((y - y0) / step))
    s = at(*f['start']); seen, q = {s}, deque([s])
    if not free(*f['start']): return ['the start is not clear'], seen
    while q:
        i, j = q.popleft()
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c = (i + a, j + b)
            if 0 <= c[0] <= nx and 0 <= c[1] <= ny and c not in seen and free(x0 + c[0] * step, y0 + c[1] * step): seen.add(c); q.append(c)
    return [n for n, x, y in f['rooms'] if at(x, y) not in seen], seen


bad = 0
for b, floors in P.items():
    S = 34 if b == 'pearlPalace' else 40
    W = max([int((f['view'][2] - f['view'][0]) * S) + 40 for f in floors] + [640]); out, top = [], 6
    text = lambda x, y, n, size, col, mid=False: out.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size}" fill="{col}" font-family="Arial"' + (' text-anchor="middle"' if mid else '') + f'>{n}</text>')
    for f in floors:
        lost, seen = walk(f); ok = bool(lost) != f.get('expect', True); bad += not ok
        print(b, '|', f['name'], '|', 'every room reached' if not lost else 'NOT reached: ' + ', '.join(lost), '' if ok else ' <-- WRONG')
        x0, y0, x1, y1 = f['view']; text(12, top + 18, b + ': ' + f['name'], 17, '#222'); top += 28
        X = lambda x: 20 + (x - x0) * S; Y = lambda y: top + (y1 - y) * S
        box = lambda q, style: out.append(f'<rect x="{X(q[0]):.1f}" y="{Y(q[3]):.1f}" width="{(q[2] - q[0]) * S:.1f}" height="{(q[3] - q[1]) * S:.1f}" {style}/>')
        rows = {}
        for i, j in seen: rows.setdefault(j, []).append(i)
        for j, r in rows.items():  # where a body's middle can go, a run at a time
            r.sort(); a = r[0]
            for k, i in enumerate(r):
                if k + 1 == len(r) or r[k + 1] != i + 1:
                    box((x0 + a * .1 - .05, y0 + j * .1 - .05, x0 + i * .1 + .05, y0 + j * .1 + .05), 'fill="#cfe3cf"'); a = r[k + 1] if k + 1 < len(r) else a
        for q in f['bars']: box(q, 'fill="#4a3b2e"')
        for n, *q in f['solid']:
            box(q, 'fill="#d9b98a" stroke="#8a6a3a"')
            if (q[2] - q[0]) * S > 6 * len(n): text(X(q[0]) + 3, Y((q[1] + q[3]) / 2) + 4, n, 11, '#3a2a14')
        for n, x, y in f['rooms']: text(X(x), Y(y) + 5, n, 14, '#103a5a', True)
        top += int((y1 - y0) * S) + 18
    open(os.path.join(HERE, b.replace(' ', '-') + '.svg'), 'w', encoding='utf-8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {top}" width="{W}" height="{top}"><rect width="{W}" height="{top}" fill="#faf7f0"/>' + ''.join(out) + '</svg>')
print('wrong:', bad)
