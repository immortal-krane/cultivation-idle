"""Frostpeak under the ground (undergrounds.py).

`cavern_blueThroat`: ninety metres of blue ice going down, a ledge where one stops, a glove in the wall, its fellow further in, and the steps
somebody cut to get up again.
"""
import math

from mathutils import Matrix, Vector

import parts as P
from caves import mat
from underparts import ahead, bench, disc, ground, mark, panel, rubbly, thing, view, wall_at

ice = ground('Ice', '86adc4', '9dbdcd', 0.1)
WAY = [(0, 0, 0), (0, 7, -0.3), (1.6, 20, -3.9), (-2.6, 32, -7.0), (-8.6, 40, -9.4), (-10.0, 47.5, -10.4)]
ON = [(-10.0, 47.5, -10.4), (-6.0, 56, -11.6), (1.5, 62, -12.8), (4.0, 70, -13.4)]


def glove(c, M, s=1.0):
    """A glove, palm up."""
    m = P.flat('#7a5a40', name='underGlove', scale=4)
    c.m.box((-0.055 * s, -0.08 * s, 0), (0.055 * s, 0.05 * s, 0.035 * s), m, M=M)
    for k in range(4):
        c.m.box(((-0.055 + 0.029 * k) * s, 0.05 * s, 0.004), ((-0.032 + 0.029 * k) * s, (0.12 + 0.012 * (k in (1, 2))) * s, 0.03 * s), m, M=M)
    c.m.strut(M @ Vector((0.05 * s, -0.03 * s, 0.018)), M @ Vector((0.1 * s, 0.035 * s, 0.018)), 0.025 * s, 0.025 * s, m)
    c.m.box((-0.065 * s, -0.15 * s, -0.003), (0.065 * s, -0.08 * s, 0.045 * s), mat('flatd8cdb2'), M=M)


def throat(c):
    c.tunnel(WAY, 1.75, 2.9, 2.1)
    c.tunnel(ON, 1.45, 2.6, 2.1)
    c.tunnel([(-10.2, 48.6, -10.4)], 3.4, 3.8, 2.2)     # the ledge, where one stops
    c.tunnel([(4.2, 73.5, -13.4)], 4.4, 5.0, 2.1)       # and the end of it
    c.carve(*ice())
    c.mouth(1.75, 2.9)
    thing(c, 'mouth', 0, 5.4, 0, 180)
    mark(c, 'mouth', 0.6, 6.2, -0.25, 180)
    # .. steps cut up the left side with what somebody had, each a little smaller than the last: 112
    white, step = P.flat('#d9e8ee', name='underFrost', scale=2, depth=0.12), P.flat('#b9d2de', name='underIceStep', scale=2, depth=0.1)
    line = [Vector(p) for p in WAY[1:]]
    lens = [(q - p).length for p, q in zip(line, line[1:])]
    for k in range(112):
        s = sum(lens) * (k + 0.5) / 112
        for p, q, n in zip(line, line[1:], lens):
            if s <= n:
                break
            s -= n
        d = (q - p).normalized()
        flat = Vector((d.x, d.y, 0)).normalized()
        left = Vector((-flat.y, flat.x, 0))
        o = p + d * s + left * 1.0
        w = 0.24 + 0.2 * k / 112
        M = Matrix.Translation(o) @ Matrix.Rotation(math.atan2(-flat.x, flat.y), 4, 'Z')
        c.m.box((-w, -0.12, -0.25), (w, 0.1, 0.045), step, M=M, skip=('bottom',))
    # .. the slide itself: a paler band, polished
    for p, q in zip(line, line[1:]):
        flat = Vector(((q - p).x, (q - p).y, 0)).normalized()
        side = Vector((flat.y, -flat.x, 0))
        for i in range(4):
            a, b = p.lerp(q, i / 4), p.lerp(q, (i + 1) / 4)
            c.m.add([a - side * 0.35 + Vector((0, 0, 0.09)), a + side * 1.0 + Vector((0, 0, 0.09)), b + side * 1.0 + Vector((0, 0, 0.09)), b - side * 0.35 + Vector((0, 0, 0.09))], [(0, 1, 2, 3)], white, smooth=False, hint=(0, 0, 1))
    x, y, z = WAY[3]
    mark(c, 'bend', x, y, z, 220)
    x, y, z = -10.2, 48.6, -10.4
    mark(c, 'ledge', x, y, z, 200)
    # .. one glove, low in the wall, as clear as a fish in a pond
    clear = P.flat('#a9d0e2', name='underClearIce', scale=0.6, depth=0.05)
    q, f = panel(c, x, y, z, 160, 1.1, 0.75, 0.3, clear, 0.1)
    G = c.at(q.x, q.y, z + 0.6, f) @ Matrix.Translation((0, -0.004, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(0.5, 4, 'Z')
    glove(c, G, 1.15)
    w = c.at(q.x, q.y, z, f) @ Vector((0, -1.0, 0))
    mark(c, 'glove', w.x, w.y, z, f + 180)
    # .. and further in the other, laid on a stone, palm up, a slip of jade in its fingers
    x, y, z = 4.2, 73.5, -13.4
    c.m.lathe([(0, 0), (0.5, 0), (0.42, 0.42), (0.3, 0.5), (0, 0.52)], P.flat('#6f7a80', name='underDarkStone', scale=2, depth=0.18), n=9, M=Matrix.Translation((x - 1.7, y - 0.4, z)), smooth=False)
    c.cols.append([x - 2.1, y - 0.8, z, x - 1.3, y, z + 0.5])
    G = Matrix.Translation((x - 1.7, y - 0.4, z + 0.52)) @ Matrix.Rotation(-0.6, 4, 'Z')
    glove(c, G, 1.15)
    c.m.box((-0.05, 0.05, 0.035), (0.03, 0.15, 0.05), P.flat('#7fae8c', name='underJade', scale=2), M=G)
    mark(c, 'pair', x - 0.8, y - 1.0, z, -120)
    mark(c, 'slip', x - 0.6, y - 0.1, z, -100)
    mark(c, 'steps', *ON[1], 20)
    # .. the clear wall, with a leaf in it from before anybody had thought of a name for leaves
    q, f = panel(c, x, y, z, 78, 2.6, 2.0, 0.35, clear, 0.1)
    M = c.at(q.x, q.y, z, f)
    leaf = P.flat('#5f8f45', name='underOldLeaf', scale=4, depth=0.2)
    pts = [(0, -0.17), (0.07, -0.08), (0.1, 0.03), (0.06, 0.14), (0, 0.22), (-0.06, 0.14), (-0.1, 0.03), (-0.07, -0.08)]
    c.m.add([M @ Vector((0.25 + u * 1.2, -0.006, 1.45 + v * 1.2)) for u, v in pts], [tuple(range(8))], leaf, smooth=False, hint=tuple(ahead(f)))
    c.m.strut(M @ Vector((0.25, -0.008, 1.24)), M @ Vector((0.27, -0.008, 1.12)), 0.012, 0.006, leaf)
    for k in range(9):  # and air that was breathed then
        P.ball(c.m, M @ Vector((-0.9 + 0.23 * k, -0.002, 0.75 + 0.5 * ((k * 5) % 7) / 7)), 0.018 + 0.008 * (k % 3), white, n=6, rings=4)
    w = M @ Vector((0, -1.7, 0))
    thing(c, 'wall', w.x, w.y, z, f + 180)
    bench(c, w.x + 1.35, w.y - 0.3, z, f + 180, 1.1, m=step)
    # .. light with no lamp to it
    for (x, y, z, r) in ((0.9, 14, -0.8, 8.0), (-0.6, 26, -4.0, 8.0), (-6, 36.5, -7.0, 8.0), (-10.2, 47.8, -8.4, 9.0), (-3, 59, -10.8, 8.0), (3.4, 71.6, -11.2, 9.0), (5.4, 75.4, -11.6, 7.0)):
        c.light(x, y, z, r, day=True)
    c.spikes(7, (4.2, 73.5, -13.4, 3.6), 0.7, up=0.2)
    c.spikes(5, (-10.2, 48.6, -10.4, 2.6), 0.6, up=0)
    view(c, 0.2, 9.0, -0.8, 180)
    view(c, -2.0, 33, -7.2, 215)


PLANS = {'blueThroat': (rubbly('Ice', 'a3c4d3')(throat), 'cavern_blueThroat', 0.16)}
