"""A bronze reflecting basin for soul cultivation, from art/model-refs/props/reflectingBasin.png: a wide
shallow bowl on a low carved stand, a polished inner surface, a ring of stars round the outer rim. Empty."""
import math

import kit
import parts as P

BRONZE = '#8a6a3a'


def build():
    m = kit.Model('reflectingBasin')
    bronze = P.flat(BRONZE, scale=5, depth=0.16)
    # The stand: a wide foot, a waist, a collar under the bowl.
    m.lathe([(0, 0), (0.42, 0), (0.44, 0.06), (0.3, 0.14), (0.2, 0.3), (0.22, 0.46), (0.34, 0.56), (0, 0.56)], bronze, n=12, sharp_rings=(1, 2, 6))
    # The bowl, and the polished surface inside it.
    m.lathe([(0.3, 0.54), (0.78, 0.78), (0.84, 0.8), (0.84, 0.86), (0.78, 0.86), (0.3, 0.62)], bronze, n=16, sharp_rings=(2, 3, 4), loop=True)
    m.lathe([(0, 0.615), (0.3, 0.625), (0.775, 0.855)], kit.painted('polishedBronze', '#d2b46a', scale=2, depth=0.06, rough=0.3), n=16, hint=kit.UP)
    # A ring of small stars round the rim.
    star = P.flat('#e0cf9a', scale=10, depth=0.08)
    for k in range(12):
        a = 2 * math.pi * k / 12
        P.ball(m, (0.845 * math.cos(a), 0.845 * math.sin(a), 0.83), 0.028, star, n=5, rings=3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
