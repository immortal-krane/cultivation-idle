"""A rope bridge of Nineleaf, slung between two giant trees' platforms in the Myriad Venom Jungle
(docs/map-sheets/venom-jungle.md, 5): 30 m long and about 2 m wide, 8 m up at its ends and sagging
a metre and a half in the middle. It runs along Y; its ends rest on the platforms either side, each
held up by a pair of lashed poles down to the forest floor (the game stands a model on its lowest
point). ropeBridgeLong.py is the 46 m span.
"""
import math

from mathutils import Matrix

import kit
import parts as P

LENGTH, TOP, SAG = 30.0, 8.0, 1.5


def build(name='ropeBridge', LENGTH=LENGTH, SAG=SAG):
    m = kit.Model(name)
    pole = P.flat('#5a4228', scale=4, depth=0.2)
    plank = P.planked('#8a6a44')
    rope = P.flat('#b09a6a', scale=6, depth=0.1)
    n = 40
    z = lambda t: TOP - SAG * math.sin(math.pi * t)
    for k in range(n):
        t = (k + 0.5) / n
        y = -LENGTH / 2 + LENGTH * t
        M = Matrix.Translation((0, y, z(t))) @ Matrix.Rotation(0.05 * math.sin(k * 1.7), 4, 'Z')
        m.box((-0.95, -0.28, -0.08), (0.95, 0.28, 0.0), plank, M=M)
    for s in (-1, 1):
        for h in (0.0, 1.0):
            stations = [((s * 1.0, -LENGTH / 2 + LENGTH * k / 12, z(k / 12) + h), 0.05) for k in range(13)]
            m.tube(stations, rope, n=4)
        for k in range(13):
            t = k / 12
            m.box((s * 1.0 - 0.03, -LENGTH / 2 + LENGTH * t - 0.03, z(t)), (s * 1.0 + 0.03, -LENGTH / 2 + LENGTH * t + 0.03, z(t) + 1.0), rope)
    # The poles under each end, lashed to the planks and the hand ropes.
    for e in (-1, 1):
        for s in (-1, 1):
            y = e * (LENGTH / 2 - 0.3)
            m.box((s * 1.0 - 0.12, y - 0.12, 0), (s * 1.0 + 0.12, y + 0.12, TOP + 1.1), pole)
        y = e * (LENGTH / 2 - 0.3)
        m.box((-1.05, y - 0.1, TOP - 0.4), (1.05, y + 0.1, TOP - 0.15), pole)
    return m.finish()


if __name__ == '<run_path>':
    obj, tris = build()
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
