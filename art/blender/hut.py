"""The village hut, from art/model-refs/buildings/hut.png. Remade in Blender from the picture the
Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

Mud walls in a dark timber frame on a footing of stone blocks, a plank door at one end of the front,
a small barred window and a bench beside it, and a thatched roof laid in courses with a gable at each
end, a log lashed along its ridge. The upper front wall is left blank: a venue's name hangs there.

Painted in the four colours the game repaints a hut from (buildingModels.ts, PAINTED_OF.hut).
"""
import math

from mathutils import Matrix

import kit
import parts as P

STRAW, MUD, DARK, FOOT, ROPE = '#9c703a', '#d4ac7c', '#4b3e31', '#8a7c6c', '#b89a66'


def build():
    m = kit.Model('hut')
    wood = P.timber(DARK, depth=0.24)
    mud = P.flat(MUD, scale=1.3, depth=0.16)
    thatch = P.plain_mats(STRAW, under=P.shade(STRAW, 0.6), name='hutStraw')
    # Tall in the wall: the name board hangs between the door's lintel and the eaves, and the player's
    # eye is above the eaves, so the board must sit well below them to be read.
    x, y, floor, top = 3.3, 2.3, 0.4, 3.5

    # The footing of stone blocks, and a slab before the door.
    m.box((-3.6, -2.6, 0), (3.6, 2.6, floor), P.stone(0.62, 0.4, hexcol=FOOT), skip=('bottom',))
    m.box((-2.75, -3.05, 0), (-1.05, -2.6, floor - 0.12), P.stone(0.85, 0.28, hexcol=FOOT), skip=('bottom',))

    # Mud walls in a heavy frame: a post each side of the door.
    P.shell(m, -x, x, -y, y, floor, top, mud, wood, post=0.16, round_posts=False, posts_x=(-2.6, -1.2))
    door_wood = P.shade(DARK, 1.35)
    P.panel(m, kit.decal('hutDoor', door_wood, P.door(door_wood, 1, 4)), (-1.9, -y - 0.02, floor + 0.92), 1.15, 1.84, depth=0.07)
    # The lintel over the door, and the barred window with its sill.
    m.box((-2.7, -y - 0.09, floor + 1.86), (-1.1, -y + 0.02, floor + 2.04), wood['X'])
    bars = kit.decal('hutBars', DARK, P.bars(5, DARK))
    P.panel(m, bars, (1.25, -y - 0.02, floor + 1.15), 0.95, 0.95, depth=0.07)
    P.panel(m, bars, (x + 0.02, 0.3, floor + 1.35), 0.95, 0.95, face=90, depth=0.07)
    P.panel(m, bars, (-x - 0.02, 0.3, floor + 1.35), 0.95, 0.95, face=-90, depth=0.07)

    # The bench under the window.
    m.box((0.2, -y - 0.8, floor + 0.36), (2.3, -y - 0.38, floor + 0.45), wood['X'])
    for bx in (0.4, 2.1):
        m.box((bx - 0.08, -y - 0.74, 0), (bx + 0.08, -y - 0.44, floor + 0.37), wood['Z'], skip=('bottom',))

    # The thatch: two slopes laid in courses, a gable of mud and timber at each end.
    # Short eaves: a board with the venue's name hangs on the wall under them, and must show.
    reach, rise = 2.9, 2.3
    eave = P.eave_for(top, y, reach, rise, curve=1.0, thick=0.2)
    under = P.roof(m, (3.95, reach), (3.95, 0), eave, eave + rise, thatch, sides='FB', cover='courses', courses=5, step=0.1,
                   lift=0.0, curve=1.0, thick=0.2, ridge_r=0.12)
    for sx in (-1, 1):
        P.gable(m, sx * x, y, top - 0.02, under, mud, wood=wood, face=sx)

    # The log lashed along the ridge.
    peak = eave + rise + 0.22
    m.tube([((-4.15, 0, peak), 0.12), ((4.15, 0, peak), 0.12)], wood['X'], n=7, cap_start=True, cap_end=True)
    rope = P.flat(ROPE, scale=9, depth=0.2)
    for rx in (-3.2, -1.1, 1.1, 3.2):
        m.lathe([(0.125, -0.09), (0.165, -0.09), (0.165, 0.09), (0.125, 0.09)], rope, n=7, loop=True, sharp_rings=True,
                M=Matrix.Translation((rx, 0, peak)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
