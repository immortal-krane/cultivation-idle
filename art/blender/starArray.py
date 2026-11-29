"""The star array, from art/model-refs/buildings/starArray.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). It lies in a formation sect's courtyard
and is your own sect's guardian formation.

A round stone platform of two steps, an eight-pointed star and its rings inlaid in blue in the
floor, and eight short eight-sided pillars round its edge, a blue crystal standing in the crown of
each. The crystals and the inlay are painted in the blue the game lights (GLOWING_PAINT_OF.starArray).
"""
import math

import numpy as np
from mathutils import Matrix

import kit
import parts as P

STONE = '#8a8a8c'
CRYSTAL, INLAY = '#2554a7', '#3f6cb0'
FLOOR_R = 2.55


def inlay_picture(size=768):
    """The floor from above: a ring, an eight-pointed star drawn point to third point, two rings and a diamond at its heart."""
    px = np.empty((size, size, 3), np.float32)
    px[:] = P.rgb(STONE)
    y, x = np.mgrid[0:size, 0:size]
    u, v = (x + 0.5) / size * 2 - 1, (y + 0.5) / size * 2 - 1
    r = np.hypot(u, v)
    blue = np.abs(r - 0.92) < 0.024
    for k in range(8):
        a0, a1 = k * math.pi / 4, (k + 3) * math.pi / 4
        ax, ay, bx, by = 0.9 * math.cos(a0), 0.9 * math.sin(a0), 0.9 * math.cos(a1), 0.9 * math.sin(a1)
        t = np.clip(((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        blue |= np.hypot(u - (ax + t * (bx - ax)), v - (ay + t * (by - ay))) < 0.017
    blue |= np.abs(r - 0.27) < 0.02
    blue |= np.abs(r - 0.18) < 0.012
    blue |= (np.abs(u) + np.abs(v)) < 0.08
    px[blue] = P.rgb(INLAY)
    return px


def build():
    m = kit.Model('starArray')
    stone = P.stone(0.9, 0.22, hexcol=STONE, joint=P.shade(STONE, 0.66), round_radius=3.2)
    plain = P.flat(P.shade(STONE, 0.94), scale=4, depth=0.14)
    crystal = P.flat(CRYSTAL, scale=6, depth=0.1)

    # The platform: two round steps.
    m.lathe([(0, 0), (3.4, 0), (3.4, 0.2), (3.22, 0.2), (3.22, 0.45), (0, 0.45)], stone, n=32, sharp_rings=True)

    # The star inlaid in the floor.
    n = 32
    ring = [(FLOOR_R * math.cos(2 * math.pi * i / n), FLOOR_R * math.sin(2 * math.pi * i / n)) for i in range(n)]
    floor = kit.decal('starArrayFloor', STONE, inlay_picture(), depth=0.05)
    pts = [(0.0, 0.0)] + ring
    m.add([(x, y, 0.456) for x, y in pts], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], floor, smooth=False, hint=(0, 0, 1),
          detail=[((x / FLOOR_R + 1) / 2, (y / FLOOR_R + 1) / 2) for x, y in pts], uv=[(x * 1.4, y * 1.4) for x, y in pts])

    # Eight pillars round the edge, one to the front, a crystal in the crown of each; a blue stud in the rim between them.
    for k in range(8):
        a = math.radians(k * 45 - 90)
        at = Matrix.Translation((2.9 * math.cos(a), 2.9 * math.sin(a), 0.45)) @ kit.rot_z(k * 45 + 22.5)
        m.lathe([(0, 0), (0.46, 0), (0.46, 0.1), (0.36, 0.16), (0.3, 0.2), (0.25, 0.62), (0.34, 0.68), (0.36, 0.78), (0.22, 0.78), (0, 0.76)],
                plain, n=8, smooth=False, M=at)
        m.lathe([(0, 0.7), (0.19, 0.84), (0.21, 0.94), (0, 1.13)], crystal, n=6, smooth=False, M=at)
        stud = kit.rot_z(k * 45 - 67.5) @ Matrix.Translation((3.36, 0, 0))
        m.box((-0.05, -0.11, 0.02), (0.04, 0.11, 0.18), crystal, M=stud)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
