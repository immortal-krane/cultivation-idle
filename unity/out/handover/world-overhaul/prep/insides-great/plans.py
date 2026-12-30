"""Room plans of the five great insides, to scale, and a check that a person can walk them.
    python plans.py          checks, and writes plans.html beside this file
Metres in the model's own frame: x to the right as one faces the front, y to the back, the front at -y; z over the model's foot.
A floor: rooms (what one stands on), gaps (doorways and stairs between them), things (what stops one), goals (what one must reach).
Reads nothing from the kit: the numbers were copied from frost.py, dunes.py, redland.py and cloudland.py on 2026-12-22."""
import math
import os

BODY = 0.40   # the walker's half width, 0.35, and 5 cm to spare
STEP = 0.05


def F(name, z, shell, rooms, gaps, things, start, goals, stairs=(), note=''):
    return dict(name=name, z=z, shell=shell, rooms=rooms, gaps=gaps, things=things, start=start, goals=goals, stairs=stairs, note=note)


def bell_gallery():
    ring = [('gallery, front', -10.6, -10.6, 10.6, -7.1), ('gallery, back', -10.6, 7.1, 10.6, 10.6), ('', -10.6, -7.2, -7.1, 7.2), ('', 7.1, -7.2, 10.6, 7.2)]
    piers = [('pier', x - .9, y - .9, x + .9, y + .9) for x in (-7.4, 7.4) for y in (-7.4, 7.4)]
    rail = [('rail', -7.1, -7.2, 7.1, -7.1), ('rail', -7.1, 7.1, 7.1, 7.2), ('rail', -7.2, -7.1, -7.1, 7.1), ('rail', 7.1, -7.1, 7.2, 7.1)]
    wells = [('stair opening', 8.3, -3.6, 9.5, 1.2), ('stair opening', -9.5, -3.6, -8.3, 1.2)]
    return F('Gallery, level with the lower terrace', 3.6, (-11.2, -11.2, 11.2, 11.2), ring, [],
             piers + rail + wells + [('names of the keepers', -7.0, -10.6, 7.0, -10.35), ('bench', -4, 10.1, 4, 10.6), ('offerings', -1, -7.75, 1, -7.25)],
             (8.9, 1.9), {'look down into the hall': (0, -8.4), 'right stair, top': (8.9, 1.9), 'left stair, top': (-8.9, 1.9), 'bench': (0, 9.5)},
             [(8.3, -4.2, 9.5, 1.2, 'down to the front'), (-9.5, -4.2, -8.3, 1.2, 'down to the front')])


def bell_hall():
    rooms = [('PRAYER HALL, 6.4 m high', -7.1, -7.1, 7.1, 7.1), ('corridor', -11.5, 8.3, 11.5, 10.5), ('', -11.5, -10.5, -8.3, 8.4), ('', 8.3, -10.5, 11.5, 8.4), ('corridor', -11.5, -10.5, 11.5, -8.3)]
    gaps = [('', -1.4, -8.4, 1.4, -7.0), ('', -8.4, 3.4, -7.0, 5.4), ('', 7.0, 3.4, 8.4, 5.4)]
    rooms += [('ENTRANCE HALL', -13.0, -15.9, 3.4, -11.1), ('sledges', 4.0, -15.9, 15.9, -11.1)]
    gaps += [('DOOR', -8.0, -17.6, -6.0, -15.8), ('', -1.2, -11.2, 1.2, -10.4), ('', 3.3, -14.2, 4.1, -12.8)]
    y = -10.5
    for k in range(5):
        rooms.append((('cell 1', 'cell 2', 'cell 3', 'cell 4', 'wash room')[k], -15.9, y, -12.2, y + 4.04))
        gaps.append(('', -12.3, y + 1.5, -11.4, y + 2.7)); y += 4.24
    rooms += [('common room', 12.2, -10.5, 15.9, 0.6), ('sick room', 12.2, 0.9, 15.9, 10.5), ('rope and timber', -15.9, 11.2, -5.4, 15.9), ('the count of strokes', -5.0, 11.2, 5.0, 15.9), ('store', 5.4, 11.2, 15.9, 15.9)]
    gaps += [('', 11.4, -5.6, 12.3, -4.4), ('', 11.4, 7.2, 12.3, 8.4), ('', -9.6, 10.4, -8.0, 11.3), ('', -0.8, 10.4, 0.8, 11.3), ('', 8.0, 10.4, 9.6, 11.3)]
    things = [('pier', x - .9, yy - .9, x + .9, yy + .9) for x in (-7.4, 7.4) for yy in (-7.4, 7.4)]
    things += [('bench', -13.0, -15.0, -12.4, -11.6), ('cloaks and staves', -11.6, -11.5, -2.4, -11.1), ('stove', 1.6, -15.9, 2.8, -14.9), ('sledge', 6.0, -15.0, 8.4, -14.0), ('sledge', 9.6, -15.0, 12.0, -14.0), ('snow shovels', 5.0, -11.5, 15.9, -11.1)]
    things += [('pillar', x - .3, yy - .3, x + .3, yy + .3) for x in (-3.8, 3.8) for yy in (-3.8, 3.8)]
    things += [('altar', -1.6, 5.4, 1.6, 6.6), ('ring of 9 bowls', -1.3, -1.3, 1.3, 1.3)] + [('mat', s * 2.4 - .35, yy - .35, s * 2.4 + .35, yy + .35) for s in (-1, 1) for yy in (-5.2, -2.4, 2.6)]
    things += [('stair', 8.3, -4.2, 9.5, 1.2), ('stair', -9.5, -4.2, -8.3, 1.2)]
    y = -10.5
    for k in range(4):
        things += [('bed', -15.9, y, -13.9, y + 1.1), ('chest', -15.9, y + 3.4, -15.0, y + 4.0)]; y += 4.24
    things += [('tubs', -15.9, 6.5, -14.4, 10.5), ('long table', 13.4, -8.6, 14.5, -3.0), ('brazier', 13.4, -1.6, 14.4, -.6), ('shelves', 15.4, -10.5, 15.9, .6)]
    things += [('bed', 14.0, 1.4 + 2.6 * k, 15.9, 2.5 + 2.6 * k) for k in range(3)] + [('spare trunk', -14.6, 13.2, -10.2, 14.0), ('rope', -15.9, 15.0, -5.4, 15.9)]
    things += [('desk', -1.0, 13.6, 1.0, 14.4), ('strokes, year by year', -5.0, 15.4, 5.0, 15.9), ('jars and wood', 5.4, 14.6, 15.9, 15.9)]
    goals = {'altar': (0, 4.9), 'right stair, foot': (8.9, -4.8), 'left stair, foot': (-8.9, -4.8), 'cell 1': (-13.2, -8.4), 'cell 4': (-13.2, 4.2), 'wash room': (-13.2, 8.6), 'table': (12.8, -6), 'sick bed': (13.2, 4.6), 'trunk': (-9, 12.6), 'desk': (0, 12.9), 'store': (9, 13.2)}
    return F('Lower floor, inside the lower terrace', 0.3, (-16.5, -16.5, 16.5, 16.5), rooms, gaps, things, (-7.0, -17.0), goals, [(8.3, -4.2, 9.5, 1.2, 'up to the gallery'), (-9.5, -4.2, -8.3, 1.2, 'up to the gallery')], 'one comes in from the ground; the corner on the left stays solid, because a haystack stands half in it') | {'halls': [('front', -11.5, -10.5, 11.5, -8.3), ('back', -11.5, 8.3, 11.5, 10.5), ('left', -11.5, -10.5, -9.5, 10.5), ('right', 9.5, -10.5, 11.5, 10.5)]}


def court():
    """A cavern of its own, far below the face, as the mines have: y 0 is where one comes out of the dark."""
    rooms = [('entry', -1.5, 0.0, 1.5, 6.0), ('LAMP PASSAGE', -14.8, 6.0, 14.8, 8.2), ('HALL OF AUDIENCE, 5.2 m high', -6.0, 8.8, 6.0, 14.6), ('scribes', -14.8, 8.8, -6.6, 14.2), ('jar store', 6.6, 8.8, 14.8, 14.2)]
    rooms += [('behind the seat', -6.0, 15.2, 6.0, 17.4), ('HALL OF GUARDS, 19 m long', -2.0, 18.0, 2.0, 37.0), ('TOMB, robbed', -5.0, 37.6, 5.0, 45.0)]
    gaps = [('', -1.4, 8.1, 1.4, 8.9), ('', -11.3, 8.1, -10.1, 8.9), ('', 10.1, 8.1, 11.3, 8.9), ('', -3.2, 14.5, -1.8, 15.3), ('', 1.8, 14.5, 3.2, 15.3), ('', -1.0, 17.3, 1.0, 18.1), ('', -1.0, 36.9, 1.0, 37.7)]
    gaps += [('', 9.8, 14.1, 11.8, 42.4), ('', 4.9, 40.4, 11.8, 42.4)]
    things = [('empty seat', -1.3, 12.6, 1.3, 14.6)] + [('pillar', x - .4, y - .4, x + .4, y + .4) for x in (-4.4, 4.4) for y in (10.2, 13.0)] + [('petition stone', -.6, 10.8, .6, 11.3)]
    things += [('tablet shelves', -14.8, 13.6, -6.6, 14.2), ('desk', -12.0, 11.0, -10.4, 11.8), ('desk', -9.2, 11.0, -7.6, 11.8), ('lamp', -13.9, 11.1, -13.3, 11.7)]
    things += [('jars', 6.6, 12.7, 9.8, 14.2), ('jars', 11.8, 12.7, 14.8, 14.2), ('jars', 13.5, 8.8, 14.8, 12.7), ('sand', -14.8, 6.0, -13.2, 8.2), ('sand', 13.4, 6.0, 14.8, 8.2)]
    things += [('guard', s * 1.65 - .35, y - .4, s * 1.65 + .35, y + .4) for s in (-1, 1) for y in (20.5, 24.5, 28.5, 32.5)]
    things += [('stone bed, open', -1.2, 41.0, 1.2, 43.4), ('lid, thrown down', -3.6, 41.4, -2.0, 43.2), ("robbers' ropes", 3.4, 38.0, 4.8, 39.4)]
    goals = {'before the seat': (0, 12.0), 'tablets': (-10, 13.0), 'desk': (-11.2, 10.4), 'jars': (9, 12.0), 'passage, left': (-12.6, 7.1), 'passage, right': (12.8, 7.1), 'guards, end': (0, 36), 'stone bed': (0, 40.4), "robbers' tunnel": (10.8, 30)}
    return F('One floor: a cavern below the face', 0.0, (-16, 0.0, 16, 46.0), rooms, gaps, things, (0, 1), goals, (), "the narrow way on the right, from the jar store round to the tomb, is the robbers' tunnel; the drawn face and rock are not touched") | {'halls': [('lamp passage', -13.2, 6.0, 13.4, 8.2), ('behind the seat', -6, 15.2, 6, 17.4), ('guards', -1.3, 18, 1.3, 37), ('tunnel', 9.8, 14.2, 11.8, 42.4)]}


def sun():
    out = []
    a = 4.34
    out.append(F('Ground: the sun shrine', 1.5, (-4.6,) * 2 + (4.6,) * 2, [('', -a, -a, a, a)], [('DOOR', -1.2, -4.7, 1.2, -a + .1)],
                 [('stair', -3.55, -2.6, -2.45, 2.5), ('altar', -1.3, 2.9, 1.3, 3.9), ('gilt sun', -.5, 3.9, .5, 4.3), ('mat', -1.6, -.4, -.9, .3), ('mat', .9, -.4, 1.6, .3), ('oil jars', 3.4, 1.6, 4.3, 4.3), ('bench', 3.8, -2.6, 4.3, .8)],
                 (0, -4.2), {'altar': (0, 2.3), 'stair foot': (-3.0, -3.2), 'jars': (2.9, 2.4)}, [(-3.55, -2.6, -2.45, 2.5, 'up')]))
    a = 3.59
    out.append(F('Second: the caravan register', 5.57, (-3.85,) * 2 + (3.85,) * 2, [('', -a, -a, a, a)], [],
                 [('stair opening', -3.59, -2.0, -2.4, 2.5), ('stair', 1.75, -1.85, 2.8, 1.85), ('register desk', -1.2, -.4, .6, .5), ('books', -1.6, 3.15, 1.6, 3.59)],
                 (-3.0, 3.05), {'desk': (-.3, 1.1), 'stair foot': (2.3, 2.4), 'front window': (0, -3.0)}, [(1.75, -1.85, 2.8, 1.85, 'up, to the front')]))
    a = 2.84
    out.append(F('Third: the lamp store', 8.54, (-3.1,) * 2 + (3.1,) * 2, [('', -a, -a, a, a)], [],
                 [('stair opening', 1.7, -1.85, 2.84, 1.25), ('stair', -2.05, -1.85, -1.1, 1.12), ('oil and wicks', -1.0, 2.35, 1.6, 2.84)],
                 (2.3, -2.35), {'stair foot': (-1.55, -2.35), 'shelves': (.4, 1.9)}, [(-2.05, -1.85, -1.1, 1.12, 'up')]))
    a = 2.09
    out.append(F('Top: the lookout', 11.51, (-2.35,) * 2 + (2.35,) * 2, [('', -a, -a, a, a)], [],
                 [('stair opening', -2.09, -1.35, -1.05, 1.12), ('great lamp', -.1, -.4, .7, .4), ('seat', .4, 1.7, 1.9, 2.09)],
                 (-1.55, 1.62), {'east window': (1.5, 0), 'front window': (.3, -1.4), 'seat': (1.1, 1.2)}))
    return out


def yard():
    rooms = [('gallery', -14.4, 7.75, 14.4, 8.8), ('', 9.75, -9.9, 10.8, 7.9), ('', -10.8, -9.9, -9.75, 7.9)]
    gaps, things, goals = [('', 8.15, 7.2, 9.35, 7.9)], [('post', 7.87, 7.55, 8.07, 7.75)], {}
    names = ("master's room", 'drivers, six beds', 'COMMON ROOM', 'keeper, by the stair', 'strong room')
    cut = (-14.3, -8.06, -1.61, 4.83, 11.28, 14.3)
    for k in range(5):
        x = -14.5 + 29 / 9 * (2 * k + .5); rooms.append((names[k], cut[k] + (.1 if k else 0), 9.0, cut[k + 1] - (.1 if k < 4 else 0), 12.3)); gaps.append(('', x - .6, 8.7, x + .6, 9.1)); goals[names[k]] = (x, 9.6)
    for s, nn in ((-1, ('two beds', 'drivers, four beds', 'saddles')), (1, ('merchant', 'two beds ', 'linen'))):
        for k, (a, b) in enumerate(((-9.8, -3.1), (-2.9, 3.9), (4.1, 7.4))):
            y = -10 + 3.5 * (2 * k + .5); x0, x1 = sorted((s * 11.0, s * 14.3)); rooms.append((nn[k], x0, a, x1, b)); g = sorted((s * 10.7, s * 11.1)); gaps.append(('', g[0], y - .6, g[1], y + .6)); goals[nn[k]] = (s * 11.6, y)
            if k < 2:
                things += [('bed', *sorted((s * 14.3, s * 12.4))[:1], b - 1.0, sorted((s * 14.3, s * 12.4))[1], b), ('bed', sorted((s * 14.3, s * 12.4))[0], a + (2.9 if k else 0.0) - (0 if k else 0), sorted((s * 14.3, s * 12.4))[1], a + (3.9 if k else 1.0))]
    things += [('bed', -14.3, 11.0, -12.3, 12.3), ('desk', -10.4, 11.6, -8.8, 12.3)] + [('bunks', -7.9 + 2.1 * k, 11.3, -5.9 + 2.1 * k, 12.3) for k in range(3)]
    things += [('stove', -1.4, 11.4, .2, 12.3), ('long table', 1.0, 10.6, 4.0, 11.5), ('counter', 7.6, 9.6, 8.1, 11.4), ('bed', 9.2, 11.2, 11.1, 12.3), ('strongboxes', 11.5, 11.6, 14.3, 12.3)]
    return F('Upper floor: the gallery and its eleven rooms', 3.3, (-15, -13, 15, 13), rooms, gaps, things, (8.75, 7.5), goals, [(8.15, 3.1, 9.35, 7.3, 'down to the yard')], 'the yard and the stalls below stay open to the sky, as today')


def peak():
    a, b = 2.44, 2.12
    leg = [('stair', -2.1, -1.4, -1.1, 1.1), ('landing', -2.1, 1.1, -1.1, 2.1), ('stair', -1.1, 1.1, 0.1, 2.1)]
    return [F('Ground: the shrine', 0.9, (-2.7,) * 2 + (2.7,) * 2, [('', -a, -a, a, a)], [('DOOR', -.7, -2.8, .7, -a + .1)],
              leg + [('altar', .7, 1.6, 1.9, 2.3), ('mat', 1.0, .1, 1.6, .7), ('umbrellas', 2.0, -2.44, 2.44, -1.7)],
              (0, -2.3), {'altar': (1.2, 1.1), 'stair foot': (-1.7, -1.9)}, [(-2.1, -1.4, -1.1, 1.1, 'up'), (-1.1, 1.1, .1, 2.1, 'up')]),
            F('Upper: the window seat', 4.04, (-2.38,) * 2 + (2.38,) * 2, [('', -b, -b, b, b)], [],
              [('stair opening', -2.12, -.8, -1.05, 2.12), ('stair opening', -1.1, 1.05, .1, 2.12), ('seat', -.9, -2.12, .9, -1.65), ('tea table', 1.5, -.3, 2.12, .4), ('chest', 1.3, 1.7, 2.12, 2.12)],
              (.6, 1.2), {'seat': (0, -1.2), 'table': (1.05, .1)})]


ALL = [('bellTemple, Frostpeak', [bell_gallery(), bell_hall()]), ('buriedCourt, Mirage Sands', [court()]), ('sunPagoda, Mirage Sands', sun()), ('caravanserai, Mirage Sands and Red Dust', [yard()]), ('peakPagoda, four lands', peak())]


def check(f):
    """Can a body of BODY half width go from the start to every goal? Where it stands, all its square is on a floor or in a gap, and clear of things."""
    x0, y0, x1, y1 = (min(r[1] for r in f['rooms'] + f['gaps']), min(r[2] for r in f['rooms'] + f['gaps']), max(r[3] for r in f['rooms'] + f['gaps']), max(r[4] for r in f['rooms'] + f['gaps']))
    nx, ny = int((x1 - x0) / STEP) + 1, int((y1 - y0) / STEP) + 1
    free = [bytearray(nx) for _ in range(ny)]
    fill = lambda r, v: [free[j].__setitem__(i, v) for j in range(max(0, round((r[2] - y0) / STEP)), min(ny, round((r[4] - y0) / STEP) + 1)) for i in range(max(0, round((r[1] - x0) / STEP)), min(nx, round((r[3] - x0) / STEP) + 1))]
    for r in f['rooms'] + f['gaps']:
        fill(r, 1)
    for r in f['things']:
        fill(r, 0)
    n = round(BODY / STEP)
    disc = [(a, b) for a in range(-n, n + 1) for b in range(-n, n + 1) if (n - 1) ** 2 < a * a + b * b <= n * n] + [(0, 0)]
    ok = lambda i, j: all(0 <= i + a < nx and 0 <= j + b < ny and free[j + b][i + a] for a, b in disc)
    cell = lambda p: (round((p[0] - x0) / STEP), round((p[1] - y0) / STEP))
    s = cell(f['start']); seen, todo = {s}, [s]
    near = [(s[0] + a, s[1] + b) for a in range(-12, 13) for b in range(-12, 13) if ok(s[0] + a, s[1] + b)]
    if not near:
        return ['no room at the start']
    todo = [min(near, key=lambda q: (q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2)]; seen = set(todo)
    while todo:
        i, j = todo.pop()
        for q in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if q not in seen and ok(*q):
                seen.add(q); todo.append(q)
    bad = ['cannot reach ' + k.strip() for k, p in f['goals'].items() if not any((cell(p)[0] + a, cell(p)[1] + b) in seen for a in range(-4, 5) for b in range(-4, 5))]
    named = [r for r in f['rooms'] if r[0]]
    bad += [f'{a[0]} overlaps {b[0]}' for i, a in enumerate(named) for b in named[i + 1:] if min(a[3], b[3]) - max(a[1], b[1]) > .01 and min(a[4], b[4]) - max(a[2], b[2]) > .01]
    for r in named:  # every room, not only the places somebody thought of
        a, b, c, d = (*cell(r[1:3]), *cell(r[3:5]))
        if not any(a + 8 <= i <= c - 8 and b + 8 <= j <= d - 8 for i, j in seen):
            bad.append('cannot get into ' + r[0])
    bad += ['doorway under 1.2 m at %.1f, %.1f' % r[1:3] for r in f['gaps'] if max(r[3] - r[1], r[4] - r[2]) < 1.199]
    for t, a, b, c, d in f.get('halls', ()):  # the clear part of each hallway: 2 m wide, and nothing solid in it
        if min(c - a, d - b) < 1.999 or any(min(c, o[3]) - max(a, o[1]) > .01 and min(d, o[4]) - max(b, o[2]) > .01 for o in f['things']):
            bad.append('hallway not 2 m clear: ' + t)
    return bad


def climbs(floors):
    """Each stair must come up inside the walls of the floor above, through its opening, no steeper than the 50 degrees allowed indoors, with 2 m over the head."""
    bad, fs = [], sorted(floors, key=lambda f: f['z'])
    for low, up in zip(fs, fs[1:]):
        rise, run = up['z'] - low['z'], 0
        rs = [r for r in up['rooms']]; x0, y0, x1, y1 = min(r[1] for r in rs), min(r[2] for r in rs), max(r[3] for r in rs), max(r[4] for r in rs)
        flights = low['stairs'] if low['name'].startswith('Ground: the shrine') else None  # two flights of one stair; elsewhere each is a whole stair
        for a, b, c, d, t in low['stairs']:
            if a < x0 - .01 or c > x1 + .01 or b < y0 - .01 or d > y1 + .01:
                bad.append(f'{low["name"]}: a stair comes up in the wall above')
            if min(c - a, d - b) < .949:
                bad.append(f'{low["name"]}: a stair under 0.95 m wide')
            holes = [h for h in up['things'] if h[0] == 'stair opening' and h[1] <= a + .06 and h[3] >= c - .06 and min(h[4], d) > max(h[2], b)]
            if not holes:
                bad.append(f'{low["name"]}: no opening as wide as its stair'); continue
            n = sum(max(q[2] - q[0], q[3] - q[1]) for q in flights) if flights else max(c - a, d - b)
            lid = max(holes[0][2] - b, d - holes[0][4]) if d - b > c - a else 0
            head, slope = rise - .25 - lid / n * rise, math.degrees(math.atan2(rise, n))
            print('   stair', t, '| %.2f up in %.2f, %.0f degrees, %.1f m over the head' % (rise, n, slope, head))
            if slope > 50 or head < 2:
                bad.append(f'{low["name"]}: stair too steep or too low')
    return bad


def svg(f):
    X0, Y0, X1, Y1 = f['shell']; Y0 = min(Y0, min(r[2] for r in f['rooms'] + f['gaps'])); k = min(900 / (X1 - X0), 60)
    box = lambda r, c, more='': f'<rect x="{(r[0] - X0) * k:.1f}" y="{(Y1 - r[3]) * k:.1f}" width="{(r[2] - r[0]) * k:.1f}" height="{(r[3] - r[1]) * k:.1f}" fill="{c}" {more}/>'
    word = lambda x, y, t, s=11, c='#222': f'<text x="{(x - X0) * k:.1f}" y="{(Y1 - y) * k:.1f}" font-size="{s}" fill="{c}" text-anchor="middle">{t}</text>'
    o = [box((X0, f['shell'][1], X1, Y1), '#8d8579')] + [box(r[1:], '#efe7d6') for r in f['rooms']] + [box(r[1:], '#d9b36c' if r[0] else '#e4d6b4') for r in f['gaps']]
    o += [box(r[1:], '#b8a58a', 'stroke="#6b5a42"') for r in f['things']]
    for a, b, c, d, t in f['stairs']:
        o += [box((a, b, c, d), '#9fb4a6', 'stroke="#466"')]
    o += [word((r[1] + r[3]) / 2, (r[2] + r[4]) / 2 - .1, r[0], 9) for r in f['things'] if r[0] and r[0] not in ('mat', 'pillar', 'rail', 'stair', 'stair opening')]
    o += [word((a + c) / 2, (b + d) / 2, t, 9, '#033') for a, b, c, d, t in f['stairs']]
    o += [word((r[1] + r[3]) / 2, r[4] - 14 / k if r[4] - r[2] > 1.5 else (r[2] + r[4]) / 2, r[0], 12, '#7a1f14') for r in f['rooms'] if r[0]] + [word((r[1] + r[3]) / 2, r[2] + .1, r[0], 12, '#7a1f14') for r in f['gaps'] if r[0]]
    o += [f'<circle cx="{(p[0] - X0) * k:.1f}" cy="{(Y1 - p[1]) * k:.1f}" r="4" fill="#2b6cb0"/>' for p in f['goals'].values()] + [f'<circle cx="{(f["start"][0] - X0) * k:.1f}" cy="{(Y1 - f["start"][1]) * k:.1f}" r="6" fill="#c0392b"/>']
    o += [f'<path d="M10 {(Y1 - Y0) * k + 16:.0f} h{k:.1f}" stroke="#222" stroke-width="3"/><text x="{16 + k:.0f}" y="{(Y1 - Y0) * k + 20:.0f}" font-size="11">1 m; the front is at the bottom</text>']
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{(X1 - X0) * k:.0f}" height="{(Y1 - Y0) * k + 26:.0f}" font-family="sans-serif">' + ''.join(o) + '</svg>'


def squash(f, k):
    """The same floor as it is built when its plot is less deep than its drawing."""
    q = lambda r: (r[0], r[1], r[2] * k, r[3], r[4] * k)
    return dict(f, name=f['name'] + ', as built', rooms=[q(r) for r in f['rooms']], gaps=[q(r) for r in f['gaps']], things=[q(r) for r in f['things']], start=(f['start'][0], f['start'][1] * k), goals={n: (p[0], p[1] * k) for n, p in f['goals'].items()}, stairs=[(a, b * k, c, d * k, t) for a, b, c, d, t in f['stairs']])


if __name__ == '__main__':
    page, wrong = ['<!DOCTYPE html><meta charset="utf-8"><title>Great insides, plans</title><body style="font-family:sans-serif;margin:20px;width:1000px"><p>Red dot: where one comes in. Blue dots: places the check walks to. Green: stairs. Grey: walls and rock.</p>'], 0
    for name, floors in ALL:
        page.append(f'<section id="{name.split(",")[0]}"><h2>{name}</h2>')
        bad = climbs(floors); wrong += len(bad); print(name, '| stairs |', bad or 'ok')
        for f in floors:
            bad = check(f); wrong += len(bad); print(name, '|', f['name'], '|', bad or 'ok, %d places' % len(f['goals']))
            page.append(f'<h3>{f["name"]}, floor at {f["z"]} m</h3>{svg(f)}' + (f'<p>{f["note"]}</p>' if f['note'] else ''))
        page.append('</section>')
    built = [squash(f, .9) for f in sun()]; bad = climbs(built)  # the Sun Pagoda stands at 0.9 of its drawn depth
    for f in built:
        bad += check(f)
    wrong += len(bad); print('sunPagoda at 0.9 depth |', bad or 'ok')
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plans.html'), 'w', encoding='utf8').write('\n'.join(page))
    raise SystemExit(1 if wrong else 0)
