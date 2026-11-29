"""The town shophouse, from art/model-refs/buildings/shophouse.png.

Narrow and deep, built to stand in a row: the ground floor open behind folding shutters, a lattice
window and a balcony rail upstairs, red pillars the full height of the front. Nothing reaches past
its side walls (no eaves, no horns on the ridge), so two stand wall to wall.
"""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('shophouse')
    red, wood = P.timber(P.RED), P.timber(P.WOOD)
    plaster = P.flat(P.PLASTER)
    x, y0, y1, floor, mid, top = 1.7, -3.6, 3.8, 0.5, 3.3, 5.9

    # The stone footing, a step proud at the front.
    m.box((-1.9, y0 - 0.1, 0), (1.9, y1 + 0.2, floor), P.stone(1.0, 0.5), skip=('bottom',))
    m.box((-1.9, y0 - 0.75, 0), (1.9, y0, floor - 0.12), P.stone(0.9, 0.38), skip=('bottom',))

    # The long plaster walls in their red frame, the front open.
    P.shell(m, -x, x, y0, y1, floor, top, plaster, red, open_sides='F', post=0.16, rail=mid, posts_y=(0.1,))
    for sx in (-1, 1):
        P.foot(m, sx * x, y0, floor - 0.01, P.flat(P.STONE_DARK), size=0.2, height=0.26)

    # The floor of the upper storey, its beam and brackets, and the shop's wooden floor.
    m.box((-x, y0 - 0.55, mid - 0.14), (x, y1 - 0.2, mid + 0.02), wood['Y'])
    m.box((-x - 0.15, y0 - 0.62, mid - 0.2), (x + 0.15, y0 - 0.44, mid + 0.06), red['X'])
    for sx in (-1, 1):
        P.brackets(m, sx * x, y0, mid - 0.2, red, [(-sx, 0)], n=2, reach=0.5)
    m.box((-x + 0.2, y0 + 0.1, floor - 0.02), (x - 0.2, y1 - 0.3, floor + 0.03), wood['Y'], skip=('bottom',))

    # Upstairs: the lattice window wall, set back behind the balcony and its rail.
    m.box((-x, y0 + 0.22, mid), (x, y0 + 0.34, top), plaster)
    P.panel(m, kit.decal('shopLattice', P.RED_DARK, P.lattice(4, 3, P.RED_DARK)), (0, y0 + 0.22, mid + 1.35), 2.7, 1.7)
    P.railing(m, (-x + 0.05, y0 - 0.5), (x - 0.05, y0 - 0.5), mid + 0.02, red, height=0.85, posts=2)

    # The shutters, folded back in pairs at either side of the shop front.
    leaf = kit.decal('shutter', P.WOOD, P.planks(P.WOOD, 3))
    for sx in (-1, 1):
        P.panel(m, leaf, (sx * 1.36, y0 - 0.3, floor + 1.25), 0.62, 2.45, face=sx * 75, back=True)
        P.panel(m, leaf, (sx * 1.12, y0 - 0.34, floor + 1.25), 0.62, 2.45, face=-sx * 70, back=True)

    # The roof: eaves to the street and to the back, gables down the long sides.
    reach, rise = 4.5, 2.15
    cy = (y0 + y1) / 2
    eave = P.eave_for(top, (y1 - y0) / 2, reach, rise)
    under = P.roof(m, (1.95, reach), (1.95, 0), eave, eave + rise, P.tile_mats(), sides='FB', at=(0, cy), lift=0.0, row_gap=0.33, horns=False)
    for sx in (-1, 1):
        P.gable(m, sx * x, (y1 - y0) / 2, top - 0.02, under, plaster, wood=red, face=sx, M=Matrix.Translation((0, cy, 0)))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
