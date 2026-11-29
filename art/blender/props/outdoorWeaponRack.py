"""A courtyard weapon rack, from art/model-refs/props/outdoorWeaponRack.png: a timber frame holding two spears,
a staff and a sheathed sword upright."""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('outdoorWeaponRack')
    wood, shaft = P.timber(P.WOOD_DARK), P.timber('#8a6a45')
    steel = P.flat('#8f9197', scale=8, depth=0.1)
    for sx in (-1, 1):
        m.box((sx * 0.85 - 0.06, -0.06, 0), (sx * 0.85 + 0.06, 0.06, 1.55), wood['Z'], skip=('bottom',))
        m.box((sx * 0.85 - 0.07, -0.4, 0), (sx * 0.85 + 0.07, 0.4, 0.12), wood['Y'], skip=('bottom',))
        for sy in (-1, 1):
            m.strut((sx * 0.85, sy * 0.34, 0.1), (sx * 0.85, sy * 0.04, 0.6), 0.07, 0.07, wood['Z'])
    for z in (0.35, 1.3):
        m.box((-0.9, -0.05, z - 0.05), (0.9, 0.05, z + 0.05), wood['X'])
    # Two spears, a staff and a sword, leaning a little against the top rail.
    for x in (-0.6, -0.25):
        P.pole(m, (x, -0.12, 0.02), (x, 0.06, 2.0), 0.03, shaft['Z'])
        m.lathe([(0, 0), (0.06, 0.05), (0.035, 0.12), (0, 0.42)], steel, n=4, M=Matrix.Translation((x, 0.063, 1.98)), sharp_rings=True)
        P.ball(m, (x, 0.058, 1.93), 0.06, P.flat('#a83a2a', scale=14, depth=0.14), n=6, rings=4)
    P.pole(m, (0.15, -0.12, 0.02), (0.15, 0.06, 1.85), 0.035, shaft['Z'])
    m.strut((0.55, -0.1, 0.05), (0.55, 0.06, 1.05), 0.09, 0.035, P.flat('#3a2a24', scale=8, depth=0.12))
    m.box((0.45, 0.03, 1.04), (0.65, 0.09, 1.08), P.flat(P.BRASS, scale=8, depth=0.1))
    m.strut((0.55, 0.06, 1.07), (0.55, 0.09, 1.32), 0.045, 0.035, P.flat('#5a2f24', scale=10, depth=0.12))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
