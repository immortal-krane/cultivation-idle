"""The country farmhouse, from art/model-refs/buildings/farmhouse.png.

An L-shaped house closing two sides of a small yard, a low plaster wall with a plank gate closing
the rest; a stone mortar and baskets by the door. Plainer than a town house: worn plaster, bare timber.
"""
from mathutils import Matrix

import kit
import parts as P

WORN = '#e3d3ae'


def build():
    m = kit.Model('farmhouse')
    wood = P.timber(P.WOOD)
    plaster = P.flat(WORN, scale=1.4, depth=0.14)
    footing = P.stone(0.6, 0.3, P.STONE)
    floor, top = 0.3, 2.9
    tiles = P.tile_mats(under=P.WOOD_DARK, fascia=P.WOOD)

    # The yard of packed earth, and a stone footing under everything.
    m.box((-4.7, -3.7, 0), (4.7, 4.2, 0.12), P.flat('#b59a78', scale=1.2, depth=0.12), skip=('bottom',))

    # The main wing across the back.
    P.shell(m, -4.5, 4.5, 1.0, 4.0, floor, top, plaster, wood, post=0.13, round_posts=False, posts_x=(-1.9, 0.3))
    m.box((-4.6, 0.9, 0.1), (4.6, 4.1, floor + 0.02), footing, skip=('bottom',))
    P.panel(m, kit.decal('farmDoor', P.WOOD_DARK, P.door(P.WOOD_DARK, 2, 3)), (-0.8, 1.02, floor + 1.02), 1.7, 2.05, depth=0.06)
    bars = kit.decal('farmWindow', P.WOOD, P.bars(6, P.WOOD, behind='#3a332c'))
    P.panel(m, bars, (-3.2, 1.02, 1.85), 1.3, 1.0)
    m.box((-1.5, 0.55, 0.1), (-0.1, 1.0, floor - 0.02), footing, skip=('bottom',))

    # The side wing, coming forward on the right.
    P.shell(m, 1.9, 4.5, -3.5, 1.0, floor, top, plaster, wood, post=0.13, round_posts=False, open_sides='B')
    m.box((1.8, -3.6, 0.1), (4.6, 1.0, floor + 0.02), footing, skip=('bottom',))
    for cy in (-2.3, -0.6):
        P.panel(m, bars, (1.9 - 0.03, cy, 1.85), 1.1, 1.0, face=-90)

    # Both roofs: the main ridge along the back, the wing's running forward into it.
    reach, rise = 2.3, 1.25
    eave = P.eave_for(top, 1.5, reach, rise)
    under = P.roof(m, (5.2, reach), (5.2, 0), eave, eave + rise, tiles, sides='FB', at=(0, 2.5), lift=0.08, horns=False)
    for sx in (-1, 1):
        P.gable(m, sx * 4.5, 1.5, top - 0.02, under, plaster, wood=wood, face=sx, M=Matrix.Translation((0, 2.5, 0)))
    reach2 = 2.1
    eave2 = P.eave_for(top, 1.3, reach2, rise - 0.1)
    wing = Matrix.Translation((3.2, -0.95, 0)) @ kit.rot_z(90)
    under2 = P.roof(m, (3.35, reach2), (3.35, 0), eave2, eave2 + rise - 0.1, tiles, sides='FB', at=(3.2, -0.95), turn=90, lift=0.08, horns=False)
    P.gable(m, -2.55, 1.3, top - 0.02, under2, plaster, wood=wood, face=-1, M=wing)

    # The yard wall with its stone cap, and the plank gate.
    cap = P.flat(P.STONE_DARK)

    def yard_wall(x0, y0, x1, y1):
        lo = (min(x0, x1) - 0.15, min(y0, y1) - 0.15, 0.1)
        hi = (max(x0, x1) + 0.15, max(y0, y1) + 0.15, 1.3)
        m.box(lo, hi, plaster, skip=('bottom',))
        m.box((lo[0] - 0.05, lo[1] - 0.05, 1.28), (hi[0] + 0.05, hi[1] + 0.05, 1.45), cap)

    yard_wall(-4.5, -3.5, -4.5, 0.9)
    yard_wall(-4.5, -3.5, -2.0, -3.5)
    yard_wall(-0.5, -3.5, 1.8, -3.5)
    for gx in (-1.95, -0.55):
        m.box((gx - 0.12, -3.62, 0.1), (gx + 0.12, -3.38, 1.6), wood['Z'], skip=('bottom',))
        m.box((gx - 0.2, -3.7, 1.58), (gx + 0.2, -3.3, 1.72), cap)
    P.panel(m, kit.decal('farmGate', P.WOOD, P.planks(P.WOOD, 6)), (-1.25, -3.46, 0.78), 1.3, 1.25, depth=0.07, back=True)

    # By the door: a stone mortar with its pestle, and two baskets.
    m.lathe([(0, 0), (0.4, 0), (0.46, 0.6), (0.36, 0.6), (0.22, 0.2), (0, 0.2)], P.flat(P.STONE), n=10, M=Matrix.Translation((0.7, 0.2, 0.12)), sharp_rings=(1, 2, 3))
    m.strut((0.7, 0.2, 0.35), (0.95, 0.05, 1.05), 0.09, 0.09, wood['Z'])
    P.basket(m, (1.35, -0.45, 0.12), 0.36, 0.55)
    P.basket(m, (0.75, -0.75, 0.12), 0.34, 0.24)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
