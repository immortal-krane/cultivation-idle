"""The apothecary, from art/model-refs/buildings/apothecary.png.

One storey on a stone step, its lattice doors folded open on a wall of small drawers and a counter,
dried herbs hung in a row under the front beam, a big jar by the door.
"""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('apothecary')
    red, wood = P.timber(P.RED), P.timber(P.WOOD)
    plaster = P.flat(P.PLASTER)
    paving = P.stone(0.9, 0.5)
    x, y0, y1, floor, top = 3.1, -2.2, 2.2, 0.5, 3.3

    # The stone platform and its step.
    m.box((-3.7, -3.0, 0), (3.7, 2.7, floor), paving, skip=('bottom',))
    P.steps(m, 0, -3.0, 2.6, 1, floor, P.stone(0.7, 0.25), run=0.4, cheeks=P.flat(P.STONE_DARK))

    # Plaster walls in a red frame, the whole front open.
    P.shell(m, -x, x, y0, y1, floor, top, plaster, red, open_sides='F', post=0.17, rail=1.2)
    for sx in (-1, 1):
        for y in (y0, y1):
            P.foot(m, sx * x, y, floor - 0.01, P.flat(P.STONE_DARK), size=0.21, height=0.24)
        P.brackets(m, sx * x, y0, top - 0.21, red, [(-sx, 0)], reach=0.7)

    # Inside: the wall of drawers, the counter, a shelf of jars.
    P.panel(m, kit.decal('drawers', P.WOOD, P.drawers()), (0.4, y1 - 0.2, 1.95), 4.6, 1.9, depth=0.06, sharp=1.3)
    m.box((-1.5, 0.3, floor), (1.9, 1.0, 1.35), wood['X'], skip=('bottom',))
    m.box((-1.6, 0.22, 1.33), (2.0, 1.08, 1.42), P.timber(P.WOOD_DARK)['X'])
    for z in (1.3, 2.0):
        m.box((-2.9, 1.2, z), (-2.1, 1.95, z + 0.05), wood['Y'])
        P.jar(m, (-2.5, 1.55, z + 0.05), 0.55, body='#8a8478', lid='#b9ad94')

    # The lattice doors, folded back in pairs at either side.
    leaf = kit.decal('latticeDoor', P.WOOD, P.lattice(2, 4, P.WOOD))
    for sx in (-1, 1):
        P.panel(m, leaf, (sx * 2.55, y0 - 0.15, 1.75), 0.8, 2.4, face=sx * 62, back=True)
        P.panel(m, leaf, (sx * 2.05, y0 - 0.3, 1.75), 0.8, 2.4, face=-sx * 55, back=True)

    # A lattice window in each side wall.
    window = kit.decal('latticeWindow', P.WOOD, P.lattice(3, 3, P.WOOD))
    for sx in (-1, 1):
        P.panel(m, window, (sx * (x + 0.03), 0.2, 2.1), 1.7, 1.3, face=sx * 90)

    # Bundles of dried herbs under the front beam.
    herbs = ['#9aa07a', '#a8764a', '#c9a23f', '#b0392b', '#7f9455', '#b98a5e', '#8c9a62']
    for i, colour in enumerate(herbs):
        hx = -1.9 + 3.8 * i / (len(herbs) - 1)
        at = Matrix.Translation((hx, y0 - 0.05, top - 0.24))
        m.lathe([(0, 0), (0.03, 0), (0.05, -0.16), (0.17, -0.5), (0, -0.56)], P.flat(colour, scale=14, depth=0.2), n=6, M=at, sharp_rings=(2, 3))

    # The big jar by the door.
    P.jar(m, (2.25, y0 + 0.4, floor), 1.25)

    # The roof: a ridge along the front, gables at the sides.
    reach, rise = 3.0, 1.6
    eave = P.eave_for(top, y1, reach, rise)
    under = P.roof(m, (4.0, reach), (4.0, 0), eave, eave + rise, P.tile_mats(), sides='FB', lift=0.16)
    for sx in (-1, 1):
        P.gable(m, sx * x, y1, top - 0.02, under, plaster, wood=red, face=sx)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
