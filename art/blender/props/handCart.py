"""A two-wheeled hand cart, from art/model-refs/props/handCart.png: long shafts resting on the ground,
spoked wheels, a few sacks and a basket aboard."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('handCart')
    wood = P.timber(P.WOOD)
    hemp = kit.painted('hemp', '#b59a6a', scale=18, depth=0.16)
    bed = 0.62
    # The bed, its low sides and the four corner stakes.
    m.box((-0.8, -0.45, bed), (0.8, 0.45, bed + 0.07), P.planked(P.WOOD, 0.18))
    for sy in (-1, 1):
        m.box((-0.8, sy * 0.45 - 0.03, bed + 0.06), (0.8, sy * 0.45 + 0.03, bed + 0.32), wood['X'])
    m.box((0.77, -0.45, bed + 0.06), (0.83, 0.45, bed + 0.32), wood['Y'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 0.8 - 0.05, sy * 0.45 - 0.05, bed - 0.08), (sx * 0.8 + 0.05, sy * 0.45 + 0.05, bed + 0.45), wood['Z'])
    # The axle and the two wheels.
    P.pole(m, (0.15, -0.62, 0.55), (0.15, 0.62, 0.55), 0.045, wood['Y'])
    for sy in (-1, 1):
        P.wheel(m, Matrix.Translation((0.15, sy * 0.57, 0.55)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), 0.55, wood['X'], spokes=10, t=0.1)
    # The shafts, running forward and down to the ground.
    for sy in (-1, 1):
        m.strut((-0.75, sy * 0.38, bed), (-2.3, sy * 0.42, 0.06), 0.09, 0.09, wood['X'])
    # The load.
    P.sack(m, hemp, 0.5, 0.62, M=Matrix.Translation((0.25, -0.12, bed + 0.07)) @ Matrix.Diagonal((1, 0.85, 1, 1)))
    P.sack(m, hemp, 0.5, 0.6, M=Matrix.Translation((-0.4, 0.05, bed + 0.3)) @ kit.rot_z(30) @ Matrix.Rotation(math.radians(80), 4, 'Y') @ Matrix.Diagonal((1, 0.85, 1, 1)))
    P.basket(m, (0.42, 0.18, bed + 0.07), 0.24, 0.3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
