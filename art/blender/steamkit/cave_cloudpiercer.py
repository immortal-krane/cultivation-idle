"""Cloudpiercer under the ground (undergrounds.py).

`cavern_sunkenStream`: a low river cave with a chain along its left wall, three bends, somebody fishing in the dark on the third, and behind
the fall at its end a dry shelf. It is meant to be black: the few lights in it are only so that a screen shows where the walls are.
"""
import math

from mathutils import Matrix, Vector

import parts as P
from cave_parts import bowl
from caves import mat
from underparts import carved_steps, chain, disc, fall, ground, mark, person, pole, rope, rubbly, stream, terrace, thing, view

karst = ground('Karst', '6f7186', '504f58', 0.24)
WAY = [(0, 0, 0), (0, 9, -0.2), (-4.5, 18, -0.5), (-3.0, 29, -0.7), (5.0, 37, -0.9), (13.0, 41, -1.0), (17.0, 50, -1.1), (13.5, 60, -1.2), (6.0, 66, -1.3), (3.0, 76, -1.4), (3.0, 82, -1.4)]
BENDS = {'bend1': 2, 'bend2': 4, 'bend3': 7}


def sunken(c):
    r, h = 1.75, 2.45
    c.tunnel(WAY, r, h, 2.3)
    c.tunnel([(14.6, 59.4, -1.2)], 3.6, 3.6, 2.3)       # the third bend
    c.tunnel([(3.0, 85.0, -1.4)], 5.0, 7.4, 2.2)        # the fall
    c.tunnel([(3.0, 90.6, -0.5), (3.0, 93.2, -0.5)], 2.6, 3.0, 2.4)        # and the shelf behind it
    c.carve(*karst())
    c.mouth(1.75, 2.6)
    m = P.flat('#5b5c68', name='underKarstCut', scale=1.6, depth=0.16)
    stream(c, [(0, 3.0, -0.12)] + WAY[1:] + [(3.0, 86, -1.4)], r + 0.1, 0.13)
    disc(c, 3.0, 85.0, -1.25, 4.9, mat('pondWater'))
    disc(c, 14.6, 59.4, -1.05, 3.5, mat('pondWater'))
    # .. a chain along the left wall as far as the third bend, then a rope, then a row of holes for a hand
    def left(a, b, n):
        a, b = Vector(a), Vector(b)
        d = (b - a).to_2d().normalized()
        for i in range(n):
            q = a.lerp(b, i / n)
            p = c.reach((q.x, q.y, q.z + 1.05), Vector((-d.y, d.x, 0)), 4.0)
            yield p - Vector((-d.y, d.x, 0)) * 0.1
    pts = [p for a, b in zip(WAY[:7], WAY[1:8]) for p in left(a, b, 4)][1:]
    iron = mat('hoopIron')
    for k, (p, q) in enumerate(zip(pts, pts[1:])):
        chain(c, [p, p.lerp(q, 0.5) - Vector((0, 0, 0.12)), q], 0.036, 0.15)
        c.m.box((p.x - 0.05, p.y - 0.05, p.z - 0.06), (p.x + 0.05, p.y + 0.05, p.z + 0.08), iron)
    pts = list(left(WAY[8], WAY[9], 4)) + [Vector((WAY[9][0] - 1.6, WAY[9][1], WAY[9][2] + 1.05))]
    rope(c, pts[:4], 0.03, sag=0.1)
    for p in left(WAY[9], WAY[10], 9):
        d = Vector((p.x - 3.0, 0, 0)).normalized()
        c.m.lathe([(0.1, 0), (0.07, -0.03), (0, -0.03)], mat('slitDark'), n=9, M=Matrix.Translation(p + d * 0.06) @ Matrix.Rotation(math.pi / 2 * (1 if d.x > 0 else -1) * -1, 4, 'Y'))
    # .. Dai Ming's ledge on the third bend, a lamp beside him that nobody has lit
    terrace(c, 16.0, 60.6, -1.2, 2.6, 2.2, 0.55, m, step=0)
    person(c, 'dai', 16.2, 60.7, -0.65, 0)
    mark(c, 'bend3', 14.0, 58.6, -1.2, 130, dark=True)
    pole(c, (15.2, 59.9, -0.6), (13.4, 58.2, 0.7), 0.014, P.timber(P.WOOD)['Z'])
    bowl(c, 16.9, 61.0, -0.65)
    P.lantern(c.m, (17.0, 60.2, -0.4), r=0.14, paper='#8a8272')
    for name, k in list(BENDS.items())[:2]:
        x, y, z = WAY[k]
        mark(c, name, x, y, z, 150 if k == 2 else 120, dark=True)
    mark(c, 'fourth', 5.4, 68.0, -1.32, 170, dark=True)
    mark(c, 'loud', 3.0, 79.0, -1.4, 180, dark=True)
    mark(c, 'grey', 3.0, 84.4, -1.4, 180)
    # .. the grey door, and what is behind it
    fall(c, 3.0, 88.2, -1.5, 0, 4.6, 6.6, P.flat('#c4d2d2', name='underFoam', scale=2, depth=0.2))
    fall(c, 3.2, 88.6, -1.5, 0, 4.4, 6.4)
    carved_steps(c, (3.0, 89.0, -1.4), (3.0, 91.2, -0.5), 1.8, m)
    mark(c, 'shelf', 3.0, 93.4, -0.5, 0)
    thing(c, 'shelf', 3.7, 93.8, -0.5, 0)
    for k in range(9):  # pebbles, set down one at each visit
        P.ball(c.m, (1.7 + 0.21 * k, 94.9 + 0.1 * math.sin(k * 0.8), -0.47), 0.06 + 0.012 * (k % 3), P.flat(('#c9c6bd', '#8d8f98', '#b3a48c')[k % 3]), n=7, squash=(1, 0.8, 0.6), rings=4)
    for x, y, z, r_ in ((-3.6, 20, 0.9, 5.0), (4.0, 36, 0.5, 5.0), (15.2, 47, 0.3, 5.0), (14.8, 58.6, 0.5, 5.5), (5.2, 69, 0.1, 5.0)):
        c.light(x, y, z, r_)
        c.lights[-1]['id'] = 'dim'
    c.light(3.0, 86.4, 2.0, 8.0, day=True)
    c.light(3.0, 93.2, 1.2, 5.0, day=True)
    c.spikes(9, (14.6, 59.4, -1.2, 3.0), 0.7, up=0.1)
    c.rubble([(-0.6, 85.6, -1.4), (6.6, 83.6, -1.4)], 0.6)
    view(c, 5.0, 69.4, -1.3, 180)
    view(c, -2.2, 14, -0.4, 180)
    view(c, 3, 80, -1.4, 180)


PLANS = {'sunkenStream': (rubbly('Karst', '7a7c8c')(sunken), 'cavern_sunkenStream', 0.34)}
