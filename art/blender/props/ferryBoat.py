"""The ferry boat, from art/model-refs/nature/ferryBoat.png.

A long flat river sampan of warm planks: a shallow hull with squared, raised ends, plank strakes
held by iron straps, a plank deck, a canopy of woven bamboo mats on three bound hoops in the
middle, a long punting pole lying along the rail, and a lantern on a post at the stern. Built bow
first along -Y like the boat, keel at the ground (the game sinks a boat into the water).
"""
import math

from mathutils import Vector

import kit
import parts as P

HULL, TRIM, DECK = '#7a5232', '#6a4428', '#9a6c42'
MAT, BAND, POLE, IRON, PAPER = '#c49a48', '#a8782f', '#b98d4e', '#4a3a2c', '#e0cdb5'

# Bow to stern: where, half the beam, the bottom's height and the rail's.
YS = [-3.6, -3.25, -2.6, -1.4, 0.0, 1.4, 2.6, 3.25, 3.6]
BEAM = [0.72, 0.86, 0.96, 1.0, 1.0, 1.0, 0.96, 0.88, 0.76]
KEEL = [0.48, 0.26, 0.08, 0.0, 0.0, 0.0, 0.08, 0.24, 0.44]
RAIL = [1.12, 1.02, 0.92, 0.88, 0.88, 0.88, 0.92, 1.0, 1.08]


def eased(vals, per=2):
    out, n = [], len(vals)
    for i in range(n - 1):
        p0, p1, p2, p3 = vals[max(i - 1, 0)], vals[i], vals[i + 1], vals[min(i + 2, n - 1)]
        for k in range(per):
            t = k / per
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return out + [vals[-1]]


def hull(m, planks, trim, deck):
    ys, beam, keel, rail = eased(YS), eased(BEAM), eased(KEEL), eased(RAIL)
    verts = []
    for y, b, zk, zs in zip(ys, beam, keel, rail):
        bi, zd = b - 0.1, zs - 0.26
        # Across: deck edge, rail inside, rail outside, chine, flat bottom, chine, rail, rail inside, deck edge.
        verts += [(-bi, y, zd), (-bi, y, zs), (-b, y, zs), (-0.9 * b, y, zk + 0.06), (0, y, zk), (0.9 * b, y, zk + 0.06), (b, y, zs), (bi, y, zs), (bi, y, zd)]
    n = len(ys)

    def strips(pairs):
        return [(i * 9 + a, i * 9 + b, (i + 1) * 9 + b, (i + 1) * 9 + a) for i in range(n - 1) for a, b in pairs]

    m.add(verts, strips(((2, 3), (3, 4), (4, 5), (5, 6))), planks, smooth=False, hint=lambda c: Vector((math.copysign(1, c.x), 0, -0.3)))
    m.add(verts, strips(((1, 2), (6, 7))), trim, smooth=False, hint=(0, 0, 1))
    m.add(verts, strips(((0, 1), (7, 8))), trim, smooth=False, hint=lambda c: Vector((-c.x, 0, 0)))
    m.add(verts, strips(((8, 0),)), deck, smooth=False, hint=(0, 0, 1))
    m.add(verts[:9], [tuple(range(9))], planks, smooth=False, hint=(0, -1, 0))
    m.add(verts[-9:], [tuple(range(9))], planks, smooth=False, hint=(0, 1, 0))
    return ys, beam, rail


def build():
    m = kit.Model('ferryBoat')
    planks = P.logged(HULL, row=0.18)
    trim = P.timber(TRIM)
    deck = P.planked(DECK, width=0.2)
    ys, beam, rail = hull(m, planks, trim['Y'], deck)
    iron = kit.painted('ferryIron', IRON, scale=4, depth=0.1)

    # Iron straps down the sides, and a cap across each squared end.
    # Straps follow the side from the chine up to the rail.
    for y in (-2.6, -1.4, 0.0, 1.4, 2.6):
        for sx in (-1, 1):
            m.strut((sx * 0.915, y, 0.1), (sx * 1.012, y, 0.86), 0.09, 0.03, iron)
    for y, w, z in ((-3.56, 0.68, 1.06), (3.56, 0.72, 1.02)):
        m.box((-w, y - 0.05, z), (w, y + 0.05, z + 0.12), trim['X'])

    # The canopy: woven mats over the middle of the deck, upright sides and an arched top, on
    # three bound hoops. Taller than it is wide, as in the picture.
    deck_z, r, y0, y1 = 0.62, 0.8, -1.2, 1.3
    spring = deck_z + 0.42  # where the sides end and the arch begins
    mat = kit.painted('ferryMat', MAT, scale=26, depth=0.25)
    for sx in (-1, 1):
        m.box((sx * r - 0.03, y0, deck_z), (sx * r + 0.03, y1, spring), mat)
    m.tube([((0, y0, spring), r), ((0, y1, spring), r)], mat, n=10, half=True, smooth=True)
    band = kit.painted('ferryBand', BAND, scale=8, depth=0.15)
    for y in (y0, (y0 + y1) / 2, y1):
        m.tube([((0, y - 0.05, spring), r + 0.04), ((0, y + 0.05, spring), r + 0.04)], band, n=10, half=True, smooth=True)
        for sx in (-1, 1):
            m.box((sx * (r + 0.04) - 0.04, y - 0.05, deck_z), (sx * (r + 0.04) + 0.04, y + 0.05, spring), band)
    # The far end closed with a mat wall, the near end left open.
    arc = [(r * 0.98 * math.cos(math.pi * j / 10), r * 0.98 * math.sin(math.pi * j / 10)) for j in range(11)]
    m.add([(arc[0][0], y1, deck_z)] + [(x, y1, spring + z) for x, z in arc] + [(arc[-1][0], y1, deck_z)],
          [tuple(range(13))], mat, smooth=False, hint=(0, 1, 0))

    # The punting pole along the starboard rail, on two forked rests.
    pole = kit.painted('ferryPole', POLE, scale=5, depth=0.12)
    m.strut((0.98, -3.1, 1.0), (0.98, 2.4, 0.98), 0.045, 0.035, pole)
    for y in (-2.2, 0.9):
        m.box((0.93, y - 0.05, 0.86), (1.03, y + 0.05, 1.0), trim['Z'])

    # The lantern post at the stern: post, arm, a small lantern hung from it.
    px, py = -0.55, 3.2
    m.box((px - 0.07, py - 0.07, 0.8), (px + 0.07, py + 0.07, 2.75), trim['Z'])
    m.box((px - 0.07, py - 0.6, 2.62), (px + 0.07, py + 0.07, 2.74), trim['Z'])
    m.strut((px, py - 0.02, 2.2), (px, py - 0.45, 2.66), 0.035, 0.035, trim['Z'])
    m.box((px - 0.11, py - 0.66, 2.05), (px + 0.11, py - 0.44, 2.36), kit.painted('ferryPaper', PAPER, scale=3, depth=0.05))
    m.box((px - 0.13, py - 0.68, 2.36), (px + 0.13, py - 0.42, 2.42), iron)
    m.box((px - 0.13, py - 0.68, 2.0), (px + 0.13, py - 0.42, 2.05), iron)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
