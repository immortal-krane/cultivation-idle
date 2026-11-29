"""The village granary, from art/model-refs/buildings/granary.png.

A tall plank storehouse raised on stone stilts against damp and rats, vents under its steep tile
roof, a wooden stair up to its one door. Its gable faces the front.
"""
import kit
import parts as P


def build():
    m = kit.Model('granary')
    red = P.timber(P.RED)
    boards = P.planked(P.WOOD_PALE, 0.27)
    x, y0, y1, floor, top = 1.9, -2.6, 2.6, 1.35, 4.0

    # Six stone stilts.
    for sx in (-1, 1):
        for y in (y0 + 0.25, 0, y1 - 0.25):
            m.taper((sx * (x - 0.15), y), 0, floor - 0.28, (0.85, 0.85), (0.55, 0.55), P.flat(P.STONE), skip=('bottom',))
            m.box((sx * (x - 0.15) - 0.36, y - 0.36, floor - 0.3), (sx * (x - 0.15) + 0.36, y + 0.36, floor - 0.14), P.flat(P.STONE_DARK))

    # The floor frame, then plank walls in a red frame.
    m.box((-x - 0.12, y0 - 0.12, floor - 0.16), (x + 0.12, y1 + 0.12, floor + 0.06), red['Y'])
    P.shell(m, -x, x, y0, y1, floor, top, boards, red, post=0.15, round_posts=False, rail=top - 0.75, posts_y=(0.0,))

    # The door and the vents.
    P.panel(m, kit.decal('granaryDoor', P.WOOD_PALE, P.door(P.WOOD_PALE, 1, 5)), (0, y0 + 0.02, floor + 1.02), 1.25, 2.0, depth=0.07)
    vent = kit.decal('granaryVent', P.WOOD, P.bars(9, P.WOOD))
    P.panel(m, vent, (0, y0 + 0.02, top - 0.42), 1.25, 0.42, depth=0.05)
    for sx in (-1, 1):
        for cy in (-1.3, 1.3):
            P.panel(m, vent, (sx * (x + 0.02), cy, top - 0.4), 1.5, 0.42, face=sx * 90, depth=0.05)

    # The stair up to the door.
    P.ladder(m, (0, y0 - 1.75, 0.0), (0, y0 - 0.1, floor + 0.05), 1.15, P.timber(P.WOOD_PALE), rungs=6, rail=0.1)

    # The steep roof: its ridge runs front to back, a plaster gable over the door.
    reach, rise = 2.75, 1.95
    eave = P.eave_for(top, x, reach, rise)
    under = P.roof(m, (3.3, reach), (3.3, 0), eave, eave + rise, P.tile_mats(), sides='FB', turn=90, lift=0.16, row_gap=0.34)
    for s in (-1, 1):
        P.gable(m, s * y1, x, top - 0.02, under, P.flat(P.PLASTER), wood=red, face=s, M=kit.rot_z(90))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
