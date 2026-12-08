"""The leviathan's skull in the shallows off Leviathan Coast (docs/map-sheets/leviathan-coast.md, 7):
about 38 m long and 20 m across, half sunk in the sand, its eye socket and nostril showing. The Great
Jaw on the beach is its fallen jawbone. The snout faces +Y.
"""
import math

from mathutils import Matrix

import kit
import parts as P
import harbour as H


def build():
    m = kit.Model('leviathanSkull')
    B = H.bone_mats()
    # The cranium: long and low, swelling from the snout to the brow and rounding off at the back.
    prof = [(0, -19), (5.5, -18.2), (8.6, -14), (9.6, -6), (9.2, 2), (8.0, 10), (6.4, 15), (3.0, 18.4), (0, 19)]
    M = Matrix.Translation((0, 0, -1.6)) @ Matrix.Diagonal((1.05, 1, 0.62, 1)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
    m.lathe([(r, z) for r, z in prof], B['bone'], n=10, smooth=False, M=M)
    # The cheekbones, a ridge down each side from under the eye to the snout.
    for s in (-1, 1):
        m.tube([((s * 9.4, -4.0, 0.6), 0.9), ((s * 8.6, 4.0, 1.4), 1.2), ((s * 6.2, 12.0, 1.0), 0.8), ((s * 3.0, 17.0, 0.4), 0.5)], B['boneDark'], n=6, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    # The brow ridges over the eyes, and the eye sockets under them, one each side.
    for s in (-1, 1):
        P.ball(m, (s * 7.4, 2.5, 3.6), 2.3, B['socket'], squash=(0.6, 1.2, 0.9))
        m.tube([((s * 4.0, -1.5, 6.0), 0.9), ((s * 7.0, 2.0, 6.2), 1.1), ((s * 8.6, 6.0, 5.0), 0.8)], B['boneDark'], n=6, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    # The nostril, on top towards the snout.
    P.ball(m, (0, 13.5, 4.4), 1.6, B['socket'], squash=(1.3, 0.8, 0.5))
    # A crest down the middle of the skull's back.
    m.tube([((0, -15, 5.8), 0.5), ((0, -6, 7.2), 0.9), ((0, 6, 6.6), 0.7), ((0, 14, 4.8), 0.4)], B['boneDark'], n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    # Teeth along the upper jaw's edge, the longest at the front.
    for s in (-1, 1):
        for k in range(9):
            y = 16.5 - k * 2.6
            r = 4.0 + k * 0.6
            long = 2.4 - k * 0.15
            m.taper((s * r, y), -0.2, -0.2 + long, (0.6, 0.6), (0.1, 0.1), B['bone'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
