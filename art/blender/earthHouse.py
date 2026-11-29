"""The rammed-earth house, from art/model-refs/buildings/earthHouse.png.

For desert and dusty plains: thick smooth earth walls in layered bands, a flat roof inside a low
parapet, a small tiled canopy over the timber door, tiny high windows.
"""
import kit
import parts as P

EARTH = '#cf9a57'


def build():
    m = kit.Model('earthHouse')
    earth = P.flat(EARTH, scale=1.0, depth=0.17, bands=True)
    wood = P.timber(P.WOOD_DARK)
    top = 3.6

    # The walls, leaning in a little as they rise, and the parapet round the flat roof.
    m.taper((0, 0), 0, top, (8.8, 6.4), (8.5, 6.1), earth, skip=('bottom',))
    for sy in (-1, 1):
        m.box((-4.3, sy * 3.08 - 0.22, top - 0.02), (4.3, sy * 3.08 + 0.22, top + 0.45), earth)
    for sx in (-1, 1):
        m.box((sx * 4.28 - 0.22, -3.1, top - 0.02), (sx * 4.28 + 0.22, 3.1, top + 0.44), earth)
        for sy in (-1, 1):
            m.box((sx * 4.25 - 0.3, sy * 3.05 - 0.3, top - 0.02), (sx * 4.25 + 0.3, sy * 3.05 + 0.3, top + 0.58), earth)

    # The door under its tiled canopy.
    front = -3.2
    P.panel(m, kit.decal('earthDoor', P.WOOD_DARK, P.door(P.WOOD_DARK, 1, 6, ring=False)), (-0.5, front + 0.06, 1.2), 1.35, 2.4, depth=0.09)
    P.roof(m, (1.45, 1.0), (1.45, 0), 2.62, 3.05, P.tile_mats(tile='#6f6a66', pan='#4f4b49', cap='#7c7773', under=P.WOOD_DARK, fascia=P.WOOD),
           sides='F', at=(-0.5, front + 0.1), lift=0.1, row_gap=0.32, tile_len=0.4)
    for bx in (-1.75, 0.75):
        m.strut((bx, front + 0.08, 2.05), (bx, front - 0.7, 2.55), 0.12, 0.12, wood['Z'])
        m.box((bx - 0.07, front - 0.75, 2.5), (bx + 0.07, front + 0.1, 2.64), wood['Y'])

    # Tiny high windows.
    slit = kit.decal('earthWindow', P.WOOD_DARK, P.bars(3, P.WOOD_DARK))
    for wx in (-3.0, 2.4):
        P.panel(m, slit, (wx, front + 0.03, 2.55), 0.85, 0.5, depth=0.02)
    P.panel(m, slit, (4.3, 0.6, 2.55), 0.7, 0.5, face=90, depth=0.02)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
