"""The restaurant, from art/model-refs/buildings/restaurant.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

One storey open to the street: four red pillars on carved stone feet along the front of a stone
platform, cream door curtains hung under the front beam, a low plank screen across the end bays, a
stove with its steamer and two tables inside, plaster side walls with a lattice window, and a grey
tiled roof with a gable at each end. No board: the game hangs the name across the curtains.
"""
from mathutils import Matrix

import kit
import parts as P

CLOTH = '#e3d6b4'


# Where the game stands things at this building (see teahouse.py): the threshold between the middle
# pillars, the foot of the steps, the front beam the name hangs across, the host, and where you stand
# to be offered the way in.
ANCHORS = {
    'door': (0, -3.3, 0.6),
    'stepFoot': (0, -4.57, 0),
    'sign': (0, -3.3, 2.95),
    'keeper': (2.64, -5.77, 0),
    'prompt': (0, -5.77, 0),
}


def build():
    m = kit.Model('restaurant')
    red, wood = P.timber(P.RED), P.timber(P.WOOD)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    x, y0, y1, floor, top = 3.9, -3.3, 3.5, 0.6, 3.95
    bays = (-x, -1.45, 1.45, x)

    # The stone platform and the steps to the middle bay.
    m.box((-4.35, -3.85, 0), (4.35, 3.9, floor), P.stone(0.9, 0.3), skip=('bottom',))
    P.steps(m, 0, -3.85, 2.6, 2, floor, P.stone(0.8, 0.3), run=0.36, cheeks=stone)

    # Plaster walls at the back and sides in a brown frame, the whole front open.
    P.shell(m, -x, x, y0 + 1.5, y1, floor, top, plaster, wood, open_sides='F', post=0.15, round_posts=False, rail=floor + 1.0, posts_y=(1.2,))
    window = kit.decal('restaurantLattice', P.WOOD, P.lattice(3, 3, P.WOOD))
    for sx in (-1, 1):
        P.panel(m, window, (sx * (x + 0.03), 2.35, floor + 1.75), 1.5, 1.25, face=sx * 90)

    # The front: four pillars on carved feet, the beam across them, side beams back to the walls.
    for px in bays:
        m.lathe([(0, floor), (0.19, floor), (0.19, top - 0.24), (0, top - 0.24)], red['Z'], n=10, sharp_rings=True, M=Matrix.Translation((px, y0, 0)))
        P.foot(m, px, y0, floor - 0.01, stone, size=0.27, height=0.34)
        P.brackets(m, px, y0, top - 0.24, red, [(-1, 0), (1, 0)] if abs(px) < x else [(-px / abs(px), 0)], n=2, reach=0.45)
    m.box((-x - 0.3, y0 - 0.12, top - 0.26), (x + 0.3, y0 + 0.12, top), red['X'])
    for sx in (-1, 1):
        m.box((sx * x - 0.1, y0, top - 0.24), (sx * x + 0.1, y0 + 1.5, top - 0.02), red['Y'])
        m.box((sx * x - 0.07, y0, floor), (sx * x + 0.07, y0 + 1.5, floor + 1.0), P.planked(P.WOOD, 0.26), skip=('bottom',))

    # Door curtains under the beam, a low plank screen across each end bay, a red lantern at two pillars.
    cloth = P.flat(CLOTH, scale=1.8, depth=0.1)
    for a, b in zip(bays[:-1], bays[1:]):
        n = 3 if b - a > 2.6 else 2
        w = (b - a - 0.5) / n
        for i in range(n):
            cx = a + 0.25 + w * (i + 0.5)
            m.box((cx - w / 2 + 0.03, y0 - 0.03, top - 1.05), (cx + w / 2 - 0.03, y0 + 0.01, top - 0.26), cloth)
    screen = P.planked(P.WOOD, 0.28)
    for sx in (-1, 1):
        lo, hi = sorted((sx * 1.65, sx * (x - 0.2)))
        m.box((lo, y0 - 0.05, floor), (hi, y0 + 0.05, floor + 0.95), screen, skip=('bottom',))
        m.box((lo - 0.04, y0 - 0.08, floor + 0.95), (hi + 0.04, y0 + 0.08, floor + 1.05), wood['X'])
    # At the outer pillars: the game hangs the name across the middle bay.
    for sx in (-1, 1):
        P.lantern(m, (sx * (x - 0.45), y0 - 0.2, top - 0.5), r=0.25, paper='#b23a2c')

    # Inside: the stove with its steamer, and a table with stools either side.
    clay = P.flat('#b9ab92', scale=1.6, depth=0.14)
    m.box((-0.95, 0.2, floor), (0.95, 1.5, floor + 0.85), clay, skip=('bottom',))
    for sx in (-1, 1):
        m.box((sx * 0.48 - 0.22, 0.17, floor + 0.12), (sx * 0.48 + 0.22, 0.21, floor + 0.5), kit.material('stoveMouth', '#2b2420'))
    m.lathe([(0, 0), (0.42, 0), (0.42, 0.34), (0.34, 0.4), (0, 0.42)], P.flat('#c8a86a', scale=8, depth=0.2), n=10, M=Matrix.Translation((0, 0.85, floor + 0.85)), sharp_rings=(1, 2))
    for sx in (-1, 1):
        tx = sx * 2.45
        m.box((tx - 0.6, -0.9, floor + 0.7), (tx + 0.6, 0.0, floor + 0.78), wood['X'])
        for lx in (-0.5, 0.5):
            for ly in (-0.8, -0.1):
                m.box((tx + lx - 0.05, ly - 0.05, floor), (tx + lx + 0.05, ly + 0.05, floor + 0.7), wood['Z'], skip=('bottom',))
        m.box((tx - 0.5, -1.45, floor + 0.4), (tx + 0.5, -1.15, floor + 0.46), wood['X'])

    # The roof: a ridge along the front, a plaster gable at each end.
    cy = (y0 + y1) / 2
    reach, rise = 4.3, 2.5
    eave = P.eave_for(top, (y1 - y0) / 2, reach, rise)
    under = P.roof(m, (4.75, reach), (4.75, 0), eave, eave + rise, P.tile_mats(), sides='FB', at=(0, cy), lift=0.2, row_gap=0.42, tile_len=0.6)
    for sx in (-1, 1):
        P.gable(m, sx * x, (y1 - y0) / 2, top - 0.02, under, plaster, wood=wood, face=sx, M=Matrix.Translation((0, cy, 0)))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
