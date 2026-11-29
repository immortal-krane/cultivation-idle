"""The marsh hut on stilts, from art/model-refs/buildings/stiltHut.png. Remade in Blender from the
picture the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

A plank hut under thatch at the back of a deck of boards, the deck on six thick posts braced
crosswise, a rail round it with nets hung to dry, a ladder up its front. The upper front wall is
left blank: a venue's name hangs there.

Painted in the four colours the game repaints it from (buildingModels.ts, PAINTED_OF.stiltHut): the
stilts are its footing, the lowest third of it (PLINTH_OF).
"""
import math

from mathutils import Matrix

import kit
import parts as P

STRAW, PLANK, DARK, STILT, ROPE = '#8f6b3d', '#6e5f4f', '#4a3e32', '#5b4f43', '#a58d62'


def build():
    m = kit.Model('stiltHut')
    wood = P.timber(DARK, depth=0.24)
    stilt = P.timber(STILT, name='stilt', depth=0.24)
    boards = P.logged(PLANK, 0.27)
    thatch = P.plain_mats(STRAW, under=P.shade(STRAW, 0.6), name='stiltStraw')
    # Tall in the wall, so the name board over the door sits well below the eaves and can be read.
    deck, top = 2.4, 5.7
    x, y0, y1 = 2.5, -0.5, 3.0

    # Six posts, a rope bound round each, and braces crossed between them.
    rope = P.flat(ROPE, scale=9, depth=0.2)
    posts = [(sx * 3.0, py) for sx in (-1, 1) for py in (-2.7, 0.3, 3.0)]
    for px, py in posts:
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, 0), (0.21, 0), (0.19, deck), (0, deck)], stilt['Z'], n=8, M=at)
        m.lathe([(0.2, 1.05), (0.245, 1.05), (0.245, 1.3), (0.2, 1.3)], rope, n=8, loop=True, sharp_rings=True, M=at)
    for sx in (-1, 1):
        for a, b in ((-2.7, 0.3), (0.3, 3.0)):
            m.strut((sx * 3.0, a, 0.5), (sx * 3.0, b, deck - 0.35), 0.11, 0.16, stilt['Y'])
            m.strut((sx * 3.0, b, 0.5), (sx * 3.0, a, deck - 0.35), 0.11, 0.16, stilt['Y'])
    m.strut((-3.0, 3.0, 0.5), (3.0, 3.0, deck - 0.35), 0.11, 0.16, stilt['X'])
    m.strut((3.0, 3.0, 0.5), (-3.0, 3.0, deck - 0.35), 0.11, 0.16, stilt['X'])

    # The deck: beams on the posts and boards across them.
    for py in (-2.7, 0.3, 3.0):
        m.box((-3.35, py - 0.13, deck - 0.24), (3.35, py + 0.13, deck - 0.02), stilt['X'])
    m.box((-3.5, -3.2, deck - 0.04), (3.5, 3.3, deck + 0.1), P.planked(PLANK, 0.3), skip=('bottom',))
    floor = deck + 0.1

    # The hut at the back of it: boards laid level in a dark frame, a door and a shuttered window.
    P.shell(m, -x, x, y0, y1, floor, top, boards, wood, post=0.14, round_posts=False, posts_x=(-0.05, 1.3))
    door_wood = P.shade(DARK, 1.35)
    P.panel(m, kit.decal('stiltDoor', door_wood, P.door(door_wood, 1, 4, ring=False)), (0.62, y0 - 0.02, floor + 0.95), 1.1, 1.9, depth=0.07)
    shutter = kit.decal('stiltShutter', door_wood, P.planks(door_wood, 4))
    P.panel(m, shutter, (-1.3, y0 - 0.02, floor + 1.25), 1.0, 0.85, depth=0.08)
    for sx in (-1, 1):
        P.panel(m, shutter, (sx * (x + 0.02), 1.3, floor + 1.25), 1.0, 0.85, face=sx * 90, depth=0.08)

    # The rail round the deck, open at the ladder, and two nets hung on it to dry.
    rail_z = floor - 0.01
    for a, b in (((-3.35, -3.05), (-0.75, -3.05)), ((0.75, -3.05), (3.35, -3.05)), ((-3.35, -3.05), (-3.35, 3.15)), ((3.35, -3.05), (3.35, 3.15))):
        P.railing(m, a, b, rail_z, wood, height=0.9, posts=3)
    net = kit.decal('stiltNet', '#8a7a58', P.net())
    for nx in (-2.75, -1.4):
        P.panel(m, net, (nx, -3.13, floor + 0.52), 1.15, 0.8, depth=0.05)

    # The ladder up the front.
    P.ladder(m, (0, -3.95, 0), (0, -3.2, deck + 0.05), 1.05, wood, rungs=7)

    # The thatch, a gable of boards at each end, and the log lashed along the ridge.
    cy, wall_r = (y0 + y1) / 2, (y1 - y0) / 2
    # Short eaves: a board with the venue's name hangs on the wall under them, and must show.
    reach, rise = 2.2, 2.2
    eave = P.eave_for(top, wall_r, reach, rise, curve=1.0, thick=0.2)
    under = P.roof(m, (3.15, reach), (3.15, 0), eave, eave + rise, thatch, sides='FB', at=(0, cy), cover='courses', courses=5, step=0.1,
                   lift=0.0, curve=1.0, thick=0.2, ridge_r=0.12)
    for sx in (-1, 1):
        P.gable(m, sx * x, wall_r, top - 0.02, under, boards, wood=wood, face=sx, M=Matrix.Translation((0, cy, 0)))
    peak = eave + rise + 0.22
    m.tube([((-3.35, cy, peak), 0.12), ((3.35, cy, peak), 0.12)], wood['X'], n=7, cap_start=True, cap_end=True)
    for rx in (-2.6, -0.9, 0.9, 2.6):
        m.lathe([(0.125, -0.09), (0.165, -0.09), (0.165, 0.09), (0.125, 0.09)], rope, n=7, loop=True, sharp_rings=True,
                M=Matrix.Translation((rx, cy, peak)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
