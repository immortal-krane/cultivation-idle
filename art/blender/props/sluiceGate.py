"""The sluice at the head of Willowmere's millrace (docs/map-sheets/BUILT-REGIONS-FIXES.md,
Willowmere 3), where the race leaves the river: so its head is easy to find.

Two stone cheeks either side of the race, a timber gate board raised in grooves between them, a
beam across their tops with a winding wheel and its rope to the board, and a plank to stand on.
The race runs along Y, the water going towards -Y; the front faces -Y.
"""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('sluiceGate')
    stone = P.stone(0.55, 0.28, hexcol='#8a867a')
    worn = P.flat('#9a958a', scale=3, depth=0.15)
    wood, dark = P.timber('#8a5a32'), P.timber('#5e3e24')
    iron = P.flat('#34312d', scale=6, depth=0.12)
    rope = P.flat('#a88f62', scale=8, depth=0.1)
    # The race is 2.6 m wide (site.ts): the cheeks stand on its banks.
    gap, cheek, deep = 1.4, 1.0, 1.4
    for s in (-1, 1):
        x0, x1 = sorted((s * gap, s * (gap + cheek)))
        m.box((x0, -deep / 2, -0.9), (x1, deep / 2, 1.5), stone)
        m.box((x0 - 0.06 * s, -deep / 2 - 0.06, 1.5), (x1 + 0.06 * s, deep / 2 + 0.06, 1.68), worn)
        # The groove the board runs in.
        m.box((s * gap - 0.02 * s - 0.06, -0.1, -0.9), (s * gap + 0.06 - 0.02 * s, 0.1, 1.5), iron)
    # The gate board, raised a little so the race runs under it.
    m.box((-gap, -0.07, -0.5), (gap, 0.07, 1.05), wood['X'])
    for z in (-0.25, 0.4, 0.9):
        m.box((-gap + 0.05, -0.11, z - 0.05), (gap - 0.05, -0.07, z + 0.05), dark['X'])
    # Posts on the cheeks, a beam across, and the winding wheel on it with its rope to the board.
    beam = 2.85
    for s in (-1, 1):
        x = s * (gap + 0.45)
        m.box((x - 0.12, -0.12, 1.68), (x + 0.12, 0.12, beam), dark['Z'])
    m.box((-gap - 0.7, -0.14, beam), (gap + 0.7, 0.14, beam + 0.26), dark['X'])
    turn = Matrix.Translation((0.55, 0, beam + 0.55)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    P.wheel(m, turn, 0.42, wood['X'], spokes=6, t=0.08, rim=0.08, hub=0.1)
    m.box((0.45, -0.04, beam + 0.26), (0.65, 0.04, beam + 0.5), dark['Z'])
    m.box((-0.03, -0.03, 1.05), (0.03, 0.03, beam), rope)
    # A plank to stand on, from one cheek to the other, upstream of the board.
    m.box((-gap - cheek + 0.1, 0.25, 1.68), (gap + cheek - 0.1, 0.65, 1.76), wood['X'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
