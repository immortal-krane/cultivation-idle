"""The boat, from art/model-refs/buildings/boat.png. Remade in Blender from the picture the Meshy
one was made from (docs/MESHY-BUILDINGS-REMAKE.md). They lie at a harbour's berths.

A small river junk of dark weathered planks: a hull that rises to a pointed bow and a raised stern,
a rail all round an open deck, a cabin aft under an arched roof of woven mats, a rudder, and a mast
carrying a tall cloth sail stiffened with bamboo battens. Built bow first along -Y, as a piece's
front is, so the game lays it along its berth without turning it. Its keel is at the ground: the
game sinks it 0.6 m into the water (buildingModels.ts AFLOAT_OF).
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P

HULL, TRIM, DECK = '#5e4a35', '#7a5a3a', '#8a6a45'
SAIL, BAMBOO, MAT = '#cdb892', '#a8854e', '#a98a55'
SWING = 24  # how far the sail is swung out from the boat's length, in degrees

# Along the hull from bow to stern: where, half its beam, its keel's height and its rail's.
YS = [-3.9, -3.3, -2.3, -1.1, 0.1, 1.3, 2.4, 3.3, 3.8]
BEAM = [0.10, 0.55, 0.98, 1.24, 1.30, 1.26, 1.10, 0.85, 0.62]
KEEL = [1.05, 0.50, 0.16, 0.02, 0.0, 0.02, 0.14, 0.42, 0.80]
RAIL = [2.10, 1.75, 1.48, 1.32, 1.25, 1.28, 1.40, 1.62, 1.85]


def eased(vals, per=2):
    """The same curve through more points (Catmull-Rom), so the hull bends rather than folds."""
    out, n = [], len(vals)
    for i in range(n - 1):
        p0, p1, p2, p3 = vals[max(i - 1, 0)], vals[i], vals[i + 1], vals[min(i + 2, n - 1)]
        for k in range(per):
            t = k / per
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return out + [vals[-1]]


def hull(m, planks, trim, deck):
    ys, beam, keel, rail = eased(YS), eased(BEAM), eased(KEEL), eased(RAIL)
    beam, keel = [max(b, 0.1) for b in beam], [max(k, 0.0) for k in keel]
    verts = []
    for y, b, zk, zs in zip(ys, beam, keel, rail):
        bi, zd, zb = max(b - 0.09, 0.03), zs - 0.3, zk + 0.28 * (zs - zk)
        # Across the boat: deck edge, inside of the rail, outside of the rail, bilge, keel, and back up.
        verts += [(-bi, y, zd), (-bi, y, zs), (-b, y, zs), (-0.74 * b, y, zb), (0, y, zk), (0.74 * b, y, zb), (b, y, zs), (bi, y, zs), (bi, y, zd)]
    n = len(ys)

    def strips(pairs):
        return [(i * 9 + a, i * 9 + b, (i + 1) * 9 + b, (i + 1) * 9 + a) for i in range(n - 1) for a, b in pairs]

    m.add(verts, strips(((2, 3), (3, 4), (4, 5), (5, 6))), planks, smooth=True, hint=lambda c: Vector((math.copysign(1, c.x), 0, -0.4)))
    m.add(verts, strips(((1, 2), (6, 7))), trim, smooth=False, hint=(0, 0, 1))
    m.add(verts, strips(((0, 1), (7, 8))), trim, smooth=False, hint=lambda c: Vector((-c.x, 0, 0)))
    m.add(verts, strips(((8, 0),)), deck, smooth=False, hint=(0, 0, 1))
    # Closed at the bow and across the stern.
    m.add(verts[:9], [tuple(range(9))], planks, smooth=False, hint=(0, -1, 0))
    m.add(verts[-9:], [tuple(range(9))], planks, smooth=False, hint=(0, 1, 0))
    return ys, beam, rail


def build():
    m = kit.Model('boat')
    planks = P.logged(HULL, row=0.2)
    trim, dark = P.timber(TRIM), P.timber(HULL)
    deck = P.planked(DECK, width=0.22)
    ys, beam, rail = hull(m, planks, trim['Y'], deck)

    # The stem at the bow, the post at the stern, and the rudder hung from it down to the keel's depth.
    m.strut((0, -3.78, 0.95), (0, -3.93, 2.5), 0.16, 0.14, trim['Z'])
    m.box((-0.07, 3.76, 0.9), (0.07, 3.94, 2.5), trim['Z'])
    m.box((-0.04, 3.5, 0.0), (0.04, 4.0, 1.25), dark['Z'])

    # Bitts along the rail, three a side.
    for y in (-2.3, 0.1, 2.4):
        i = min(range(len(ys)), key=lambda k: abs(ys[k] - y))
        for sx in (-1, 1):
            x = sx * (beam[i] - 0.05)
            m.box((x - 0.06, ys[i] - 0.06, rail[i] - 0.05), (x + 0.06, ys[i] + 0.06, rail[i] + 0.2), trim['Z'])

    # The cabin aft: plank walls, an arched roof of woven mats, a door towards the bow.
    y0, y1, floor, eave, r = 1.0, 2.9, 0.98, 1.36, 0.72
    m.box((-0.68, y0, floor), (0.68, y1, eave), P.planked(TRIM, width=0.2), skip=('bottom', 'top'))
    mat = kit.painted('boatMat', MAT, scale=22, depth=0.2)
    m.tube([((0, y0 - 0.06, eave), r), ((0, y1 + 0.06, eave), r)], mat, n=8, half=True, smooth=True)
    arch = [(r * 0.97 * math.cos(math.pi * j / 8), r * 0.97 * math.sin(math.pi * j / 8)) for j in range(9)]
    for y, way in ((y0, -1), (y1, 1)):
        m.add([(x, y, eave + z) for x, z in arch], [tuple(range(9))], mat, smooth=False, hint=(0, way, 0))
    door = kit.decal('boatDoor', HULL, P.door(HULL, 1, 4, ring=False))
    P.panel(m, door, (0, y0, floor + 0.48), 0.62, 0.9, depth=0.03)

    # The mast, stepped forward of the middle, and the sail on its bamboo battens.
    my = -0.9
    m.box((-0.09, my - 0.09, 0.9), (0.09, my + 0.09, 5.45), dark['Z'], skip=('bottom',))
    # Measured from the mast, along the sail and up: fore foot, aft foot, aft head, fore head. The sail
    # is swung out across the boat, as one set to the wind is, so it shows its breadth from any side.
    a, b, c, d = (-0.75, 2.3), (3.0, 2.45), (2.65, 5.25), (-0.4, 4.8)
    swing = Matrix.Translation((0, my, 0)) @ kit.rot_z(SWING)
    x0, x1 = 0.1, 0.13
    quad = [a, b, c, d]
    cloth = P.flat(SAIL, scale=3, depth=0.1)
    m.add([(x0, y, z) for y, z in quad] + [(x1, y, z) for y, z in quad],
          [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cloth, smooth=False, M=swing)
    bamboo = kit.painted('boatBamboo', BAMBOO, scale=6, depth=0.14)
    for i in range(8):
        t = i / 7
        p0 = swing @ Vector((0.115, a[0] + (d[0] - a[0]) * t - 0.1, a[1] + (d[1] - a[1]) * t))
        p1 = swing @ Vector((0.115, b[0] + (c[0] - b[0]) * t + 0.1, b[1] + (c[1] - b[1]) * t))
        m.strut(p0, p1, 0.075, 0.075, bamboo)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
