"""The great waterwheel of Willowmere's mill (docs/map-sheets, Willowmere 1): fourteen metres across,
the wheel alone, so the game can turn it. Its hub is the middle of the model; the axle lies along Y.
The frame it turns in is millFrame.py. Built like the small wheel (waterWheel.py), with heavier timber
and a second ring of bracing, because at this size the spokes alone would look like wire."""
import math

from mathutils import Matrix

import kit
import parts as P

R = 7.0
HALF = 0.95


def build():
    m = kit.Model('greatWheel')
    wood, dark = P.timber('#9a5f33'), P.timber('#7a4a28')
    turn = Matrix.Rotation(-math.pi / 2, 4, 'X')  # the wheel's axle along Y
    hub = Matrix.Translation((0, 0, R))
    # Two rims with their spokes, an inner ring to brace them, and the paddles between the rims.
    for sy in (-1, 1):
        at = Matrix.Translation((0, sy * HALF, R)) @ turn
        t = 0.3
        # The rim, an inner bracing ring, the hub, and sixteen spokes a hand and a half thick.
        m.lathe([(R - 0.55, -t / 2), (R, -t / 2), (R, t / 2), (R - 0.55, t / 2)], wood['X'], n=32, sharp_rings=True, loop=True, M=at)
        m.lathe([(R * 0.55 - 0.3, -t * 0.4), (R * 0.55, -t * 0.4), (R * 0.55, t * 0.4), (R * 0.55 - 0.3, t * 0.4)], dark['X'], n=32, sharp_rings=True, loop=True, M=at)
        m.lathe([(0, -t * 0.9), (0.9, -t * 0.9), (0.9, t * 0.9), (0, t * 0.9)], wood['X'], n=10, sharp_rings=True, M=at)
        for k in range(16):
            m.box((0.7, -0.13, -t * 0.3), (R - 0.45, 0.13, t * 0.3), wood['X'], M=at @ kit.rot_z(360 * k / 16))
    for k in range(32):
        at = hub @ Matrix.Rotation(2 * math.pi * k / 32, 4, 'Y')
        m.box((R - 1.15, -HALF, -0.07), (R - 0.05, HALF, 0.07), dark['Y'], M=at)
    # The axle through it.
    m.lathe([(0, -1.9), (0.42, -1.9), (0.42, 1.9), (0, 1.9)], dark['Y'], n=10, sharp_rings=True, M=hub @ turn)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
