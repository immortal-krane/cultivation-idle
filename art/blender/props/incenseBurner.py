"""A large bronze temple incense burner, from art/model-refs/props/incenseBurner.png: a round bowl on three
legs with two handles, green in its hollows, thick incense sticks standing in its ash. No smoke."""
import math

from mathutils import Matrix

import kit
import parts as P

BRONZE, PATINA = '#7a6a45', '#5f7a66'


def build():
    m = kit.Model('incenseBurner')
    bronze = P.flat(BRONZE, scale=5, depth=0.18)
    green = P.flat(PATINA, scale=5, depth=0.18)
    # Three legs, splayed a little.
    for k in range(3):
        a = math.radians(120 * k + 90)
        foot = (0.5 * math.cos(a), 0.5 * math.sin(a), 0)
        knee = (0.36 * math.cos(a), 0.36 * math.sin(a), 0.5)
        m.tube([(foot, 0.1), (knee, 0.13)], bronze, n=7, cap_start=True, cap_end=True)
    # The bowl, a green band round its belly, and the ash inside.
    m.lathe([(0, 0.42), (0.4, 0.42), (0.62, 0.62), (0.68, 0.9), (0.6, 1.08), (0.66, 1.14), (0.6, 1.14), (0.54, 1.06), (0, 1.02)], bronze, n=14, sharp_rings=(4, 5, 6))
    m.lathe([(0.655, 0.7), (0.7, 0.72), (0.7, 0.88), (0.668, 0.9)], green, n=14, hint=lambda c: (c.x, c.y, 0))
    m.lathe([(0, 1.06), (0.56, 1.07)], P.flat('#b8b2a4', scale=10, depth=0.1), n=14, hint=kit.UP)
    # Two upright handles on the rim.
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 0.6 - 0.04, sy * 0.14 - 0.04, 1.1), (sx * 0.6 + 0.04, sy * 0.14 + 0.04, 1.42), bronze)
        m.box((sx * 0.6 - 0.045, -0.2, 1.4), (sx * 0.6 + 0.045, 0.2, 1.5), bronze)
    # Thick incense sticks, their tips glowing.
    stick, ember = P.flat('#6b3a2a', scale=10, depth=0.1), P.flat('#e0792a', scale=10, depth=0.05)
    for x, y, lean in ((0, 0, 0.0), (-0.16, 0.08, -0.05), (0.15, -0.06, 0.06)):
        P.pole(m, (x, y, 1.05), (x + lean, y, 1.75), 0.022, stick, n=5)
        P.ball(m, (x + lean, y, 1.76), 0.03, ember, n=5, rings=3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
