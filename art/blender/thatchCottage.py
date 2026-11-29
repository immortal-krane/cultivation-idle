"""The thatched cottage, from art/model-refs/buildings/thatchCottage.png.

For marsh and riverside villages: low mud-and-timber walls under a thick rounded straw roof that
hangs low over them, ridge logs on top, a small porch on two rough posts, reed mats by the door.
"""
from mathutils import Matrix

import kit
import parts as P

STRAW, MUD, ROUGH = '#c79a45', '#c2924f', '#7a5230'


def build():
    m = kit.Model('thatchCottage')
    wood = P.timber(ROUGH, depth=0.24)
    mud = P.flat(MUD, scale=1.3, depth=0.16)
    thatch = P.plain_mats(STRAW, under=P.shade(STRAW, 0.6), name='straw')
    x, y, floor, top = 3.3, 2.2, 0.15, 2.3

    # A low footing of packed earth.
    m.box((-3.5, -2.4, 0), (3.5, 2.4, floor), P.flat('#8a6f4d', scale=1.4, depth=0.14), skip=('bottom',))

    # Mud walls in a rough timber frame.
    P.shell(m, -x, x, -y, y, floor, top, mud, wood, post=0.14, rail=1.25, posts_x=(-0.3, 1.9))
    P.panel(m, kit.decal('cottageDoor', ROUGH, P.door(ROUGH, 1, 5)), (0.8, -y + 0.02, floor + 0.98), 1.15, 1.95, depth=0.06)
    paper = kit.decal('cottageWindow', ROUGH, P.lattice(3, 3, ROUGH))
    for wx in (-1.75, 2.6):
        P.panel(m, paper, (wx, -y + 0.02, 1.55), 0.95, 0.95)
    P.panel(m, paper, (x + 0.03, 0.2, 1.55), 0.95, 0.95, face=90)

    # Two reed mats leaning by the door.
    mat = kit.decal('reedMat', '#c9a55c', P.weave('#c9a55c'))
    P.panel(m, mat, (-0.55, -y - 0.05, 0.85), 0.95, 1.4, depth=0.07)
    P.panel(m, mat, (-0.25, -y - 0.14, 0.65), 0.8, 1.0, depth=0.07)

    # The thatch: four rounded slopes laid in courses, hanging low.
    reach_x, reach_y, rise, curve = 4.3, 3.3, 2.2, 0.85
    eave = P.eave_for(top, y, reach_y, rise, top=0.2, curve=curve, thick=0.2)
    under = P.roof(m, (reach_x, reach_y), (2.3, 0.2), eave, eave + rise, thatch, cover='courses', courses=6, step=0.11,
                   lift=0.0, curve=curve, thick=0.2, ridge_r=0.12)
    # The end walls run up to the thatch.
    for sx in (-1, 1):
        lo, hi = sorted((sx * (x - 0.05), sx * (x - 0.19)))
        m.box((lo, -y, top - 0.05), (hi, y, under(x, across='x') + 0.1), mud)

    # Two logs lashed along the ridge, crossed at the ends.
    peak = eave + rise + 0.2
    for sy in (-1, 1):
        m.tube([((-3.0, sy * 0.14, peak), 0.1), ((3.0, sy * 0.14, peak), 0.1)], wood['X'], n=6, cap_start=True, cap_end=True)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.tube([((sx * 2.6, sy * 0.5, peak - 0.3), 0.08), ((sx * 2.6, -sy * 0.3, peak + 0.3), 0.08)], wood['Z'], n=5, cap_start=True, cap_end=True, side_ref=(1, 0, 0))

    # The porch over the door, on two rough posts.
    P.roof(m, (1.2, 1.05), (1.2, 0), 1.9, 2.3, thatch, sides='F', at=(0.8, -y - 0.05), cover='courses', courses=3, step=0.07, lift=0.0, thick=0.14)
    for px in (-0.35, 1.95):
        m.lathe([(0, 0), (0.1, 0), (0.09, 1.9), (0, 1.9)], wood['Z'], n=7, M=Matrix.Translation((px, -y - 1.0, 0)))
    m.tube([((-0.45, -y - 1.0, 1.88), 0.08), ((2.05, -y - 1.0, 1.88), 0.08)], wood['X'], n=6, cap_start=True, cap_end=True)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
