"""The pill cauldron, from art/model-refs/buildings/cauldron.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). It stands in a pill sect's courtyard.

A great round bronze cauldron, green with age, on three paw feet over a round stone dais of two
steps: a broad belly with a band in relief between two raised rings, a thick flat rim, and a heavy
squared handle on either side. The game lights its elixir and the fire under it (GLOW_OF.cauldron).
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P

BRONZE, GOLD, PATINA = '#6f6039', '#8a7541', '#4e7f6b'
STONE = '#8b8a8e'


def build():
    m = kit.Model('cauldron')
    bronze = P.flat(BRONZE, scale=2.5, depth=0.22)
    gold = P.flat(GOLD, scale=4, depth=0.18)
    green = P.flat(PATINA, scale=2.5, depth=0.22)
    stone = P.stone(0.9, 0.27, hexcol=STONE, joint=P.shade(STONE, 0.66), round_radius=2.3)

    # The dais: two round steps.
    m.lathe([(0, 0), (2.4, 0), (2.4, 0.28), (2.08, 0.28), (2.08, 0.55), (0, 0.55)], stone, n=24, sharp_rings=True)

    # Three paw feet, one to the front.
    for deg in (-90, 30, 150):
        at = Matrix.Translation((1.2 * math.cos(math.radians(deg)), 1.2 * math.sin(math.radians(deg)), 0))
        m.lathe([(0, 0.55), (0.36, 0.55), (0.4, 0.72), (0.27, 0.94), (0.3, 1.2), (0.44, 1.55), (0.3, 1.9), (0, 1.95)], bronze, n=8, M=at, sharp_rings=(1,))

    # The bowl: belly, shoulder, a thick flat rim, and down inside to where the elixir lies.
    bowl = [(0, 1.12), (0.7, 1.18), (1.3, 1.45), (1.68, 1.9), (1.8, 2.4), (1.72, 2.9), (1.55, 3.25), (1.52, 3.36), (1.74, 3.4), (1.74, 3.62), (1.5, 3.62), (1.5, 3.3), (0, 3.3)]
    m.lathe(bowl, bronze, n=24, sharp_rings=(7, 8, 9, 10, 11))
    m.lathe([(0, 3.32), (1.49, 3.32)], green, n=24, hint=(0, 0, 1))
    # The band in relief round the belly, between two raised rings.
    m.lathe([(1.8, 2.42), (1.845, 2.46), (1.775, 2.88), (1.725, 2.92)], green, n=24, hint=lambda c: Vector((c.x, c.y, 0)))
    for r, z in ((1.8, 2.42), (1.72, 2.92), (1.6, 3.2)):
        m.lathe([(r - 0.02, z - 0.045), (r + 0.05, z - 0.045), (r + 0.05, z + 0.045), (r - 0.02, z + 0.045)], gold, n=24, loop=True, sharp_rings=True)

    # The handles: out from the shoulder, up past the rim, and curled back in over it.
    path = ((1.62, 2.86), (2.02, 2.8), (2.22, 2.98), (2.24, 3.4), (2.2, 3.62), (2.04, 3.71), (1.86, 3.66), (1.82, 3.5))
    for sx in (-1, 1):
        m.tube([((sx * x, 0, z), 0.155) for x, z in path], bronze, n=6, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
        a, b = sorted((sx * 1.6, sx * 1.95))
        m.box((a, -0.22, 2.66), (b, 0.22, 3.02), gold)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
