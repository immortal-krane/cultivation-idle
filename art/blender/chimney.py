"""The forge chimney, from art/model-refs/buildings/chimney.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). Four stand at the Ember Wastes' town.

A tall tapering stack of red brick on a square brick base: a dark stone footing with a buttress at
each corner, a stone band where the stack begins, a stepped head blackened with soot round an open
mouth, and an arched hearth in the front with a fire in it. The fire is painted in the one colour
the game lights (buildingModels.ts GLOWING_PAINT_OF.chimney).
"""
import math

from mathutils import Vector

import kit
import parts as P

BRICK, JOINT = '#8a4a38', '#4a3a34'
SOOT_BRICK, SOOT = '#5e443b', '#2a2523'
STONE = '#5f5b57'
FIRE = '#c26632'


def fire_picture():
    """The back of the hearth: brick lit orange, its joints a little darker so they do not glow."""
    c = P.Canvas(FIRE, 128, 128)
    joint = P.shade(FIRE, 0.8)
    for row in range(8):
        y = row / 8
        c.rect(0, y, 1, y + 0.016, joint)
        for k in range(4):
            x = (k + (0.5 if row % 2 else 0)) / 4
            c.rect(x, y, x + 0.016, y + 0.125, joint)
    return c.px


def hearth(m, stone, y_wall, y_front, floor, half=0.85, top=1.55, a=0.45, spring=0.8):
    """A stone surround standing out from the wall, an arch cut through it."""
    # The arch's outline, and where each of its points meets the surround's edge.
    cut = math.degrees(math.atan2(top - spring, half))
    angles = [180, 160, 180 - cut, 115, 90, 65, cut, 20, 0]
    inner, outer = [(-a, floor)], [(-half, floor)]
    for deg in angles:
        c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
        t = min(half / abs(c) if abs(c) > 1e-6 else 1e9, (top - spring) / s if s > 1e-6 else 1e9)
        inner.append((a * c, spring + a * s))
        outer.append((t * c, spring + t * s))
    inner.append((a, floor))
    outer.append((half, floor))
    n = len(inner)
    # The front, round the arch.
    verts = [(x, y_front, z) for x, z in inner] + [(x, y_front, z) for x, z in outer]
    m.add(verts, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], stone, smooth=False, hint=(0, -1, 0))
    # The inside of the arch, back to the wall.
    verts = [(x, y_front, z) for x, z in inner] + [(x, y_wall, z) for x, z in inner]
    m.add(verts, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], stone, smooth=False,
          hint=lambda c: Vector((-c.x, 0, spring - c.z if c.z > spring else 0)))
    # Its two sides and its top.
    box = [(-half, y_front, floor), (half, y_front, floor), (half, y_front, top), (-half, y_front, top),
           (-half, y_wall, floor), (half, y_wall, floor), (half, y_wall, top), (-half, y_wall, top)]
    m.add(box, [(0, 3, 7, 4), (1, 2, 6, 5), (3, 2, 6, 7)], stone, smooth=False, hint=lambda c: Vector((c.x, 0, c.z - (floor + top) / 2)))


def build():
    m = kit.Model('chimney')
    brick = kit.stone_blocks('forgeBrick', BRICK, JOINT, width=0.34, row=0.13, depth=0.14)
    sooty = kit.stone_blocks('forgeBrickSoot', SOOT_BRICK, P.shade(SOOT_BRICK, 0.6), width=0.34, row=0.13, depth=0.16)
    stone = P.stone(0.7, 0.3, hexcol=STONE, joint=P.shade(STONE, 0.6))
    plain = P.flat(STONE, scale=3, depth=0.14)

    # The footing, the brick base, a stone buttress at each corner, and the band where the stack begins.
    m.box((-1.4, -1.4, 0), (1.4, 1.4, 0.3), stone, skip=('bottom',))
    m.box((-1.2, -1.2, 0.3), (1.2, 1.2, 2.0), brick, skip=('bottom',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.taper((sx * 1.1, sy * 1.1), 0.3, 1.35, (0.6, 0.6), (0.42, 0.42), stone, skip=('bottom',))
    m.box((-1.3, -1.3, 2.0), (1.3, 1.3, 2.3), plain)

    # The stack, and its head stepping out to the rim round the open mouth.
    m.taper((0, 0), 2.3, 6.0, (2.1, 2.1), (1.5, 1.5), brick, skip=('bottom', 'top'))
    m.box((-0.82, -0.82, 6.0), (0.82, 0.82, 6.2), sooty)
    m.box((-0.9, -0.9, 6.2), (0.9, 0.9, 6.4), sooty)
    r, hole = 0.98, 0.6
    m.box((-r, -r, 6.4), (r, -hole, 6.9), sooty)
    m.box((-r, hole, 6.4), (r, r, 6.9), sooty)
    m.box((-r, -hole, 6.4), (-hole, hole, 6.9), sooty)
    m.box((hole, -hole, 6.4), (r, hole, 6.9), sooty)
    m.box((-hole, -hole, 6.4), (hole, hole, 6.62), P.flat(SOOT, scale=6, depth=0.2), skip=('bottom',))

    # The hearth in the front: a stone arch, the fire-lit brick behind it and the hot floor.
    hearth(m, plain, -1.2, -1.4, 0.3)
    fire = kit.decal('forgeFire', FIRE, fire_picture(), depth=0.05)
    P.panel(m, fire, (0, -1.2, 0.3 + 0.475), 0.9, 0.95, depth=0.01, sharp=1.2)
    m.box((-0.45, -1.39, 0.3), (0.45, -1.2, 0.32), P.flat(FIRE, scale=8, depth=0.05), skip=('bottom',))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
