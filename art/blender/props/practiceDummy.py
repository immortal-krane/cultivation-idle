"""A wooden sword-practice dummy, from art/model-refs/props/practiceDummy.png: a thick post with three short
arms at different heights and a straw-wrapped band round its middle, on a stone base."""
import math

import kit
import parts as P


def build():
    m = kit.Model('practiceDummy')
    wood = P.timber('#8a6a45', depth=0.24)
    m.lathe([(0, 0), (0.55, 0), (0.5, 0.2), (0.3, 0.26), (0, 0.26)], P.flat(P.STONE), n=8, sharp_rings=True, smooth=False)
    m.lathe([(0, 0.25), (0.15, 0.25), (0.15, 1.95), (0.1, 2.0), (0, 2.0)], wood['Z'], n=8, smooth=False)
    # The straw band, bound with rope.
    m.lathe([(0.15, 0.7), (0.21, 0.72), (0.22, 1.02), (0.15, 1.04)], kit.painted('strawBand', '#c79a45', scale=24, depth=0.25), n=10, hint=lambda c: (c.x, c.y, 0))
    rope = kit.painted('dummyRope', '#8f6f3e', scale=30, depth=0.12)
    for z in (0.76, 0.98):
        m.lathe([(0.21, z - 0.02), (0.235, z - 0.02), (0.235, z + 0.02), (0.21, z + 0.02)], rope, n=10, loop=True)
    # Three short arms, each a different way and a different height.
    for z, turn, reach in ((1.2, 0, 0.62), (1.5, 125, 0.56), (1.78, -110, 0.5)):
        a = math.radians(turn)
        m.strut((0, 0, z), (reach * math.sin(a), -reach * math.cos(a), z + 0.06), 0.09, 0.09, wood['X'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
