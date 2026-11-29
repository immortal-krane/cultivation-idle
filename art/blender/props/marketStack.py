"""A trader's goods laid out for sale, from art/model-refs/props/marketStack.png: baskets of fruit and greens,
a bolt of cloth and a few pots on a low wooden platform."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('marketStack')
    wood = P.timber(P.WOOD)
    m.box((-1.15, -0.65, 0.12), (1.15, 0.65, 0.24), P.planked(P.WOOD, 0.22))
    for x in (-1.0, 0, 1.0):
        m.box((x - 0.06, -0.6, 0), (x + 0.06, 0.6, 0.13), wood['Y'], skip=('bottom',))
    # Three shallow baskets, each heaped.
    for x, y, colour in ((-0.72, -0.2, '#d98a2b'), (-0.05, -0.3, '#7fa24a'), (-0.55, 0.38, '#b8392b')):
        P.basket(m, (x, y, 0.24), 0.32, 0.14)
        heap = P.flat(colour, scale=16, depth=0.18)
        P.ball(m, (x, y, 0.36), 0.25, heap, n=9, squash=(1, 1, 0.5))
        for dx, dy in ((0.1, 0.05), (-0.09, 0.08), (0.0, -0.11)):
            P.ball(m, (x + dx, y + dy, 0.47), 0.085, heap, n=6, rings=4)
    # A bolt of cloth, and three pots.
    cloth = Matrix.Translation((0.35, 0.38, 0.35)) @ kit.rot_z(8) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -0.4), (0.11, -0.4), (0.11, 0.4), (0, 0.4)], P.flat('#3f5f8a', scale=10, depth=0.1), n=10, M=cloth, sharp_rings=True)
    P.jar(m, (0.85, -0.3, 0.24), 0.75, body='#6b3a22', lid='#c9b58a')
    P.jar(m, (0.55, -0.42, 0.24), 0.55, body='#3f4a3a', lid='#a83a2a')
    P.jar(m, (0.95, 0.2, 0.24), 0.6, body='#5a2f24', lid='#c9b58a')
    return m.finish()


obj, tris = build()
result = {"object": obj.name, "triangles": tris, "size": [round(d, 2) for d in obj.dimensions]}
