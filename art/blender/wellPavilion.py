"""The well pavilion, from art/model-refs/buildings/wellPavilion.png.

A stone platform, four red posts on stone feet, a grey tiled roof that lifts at the corners, and a
stone well under it with a windlass, a rope and a bucket. Run inside Blender; it replaces any earlier
build of the same name.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts

# Painted in the Azure Foothills' colours (site.ts TOWN_STYLE): blue-grey tiles, dark red timber,
# warm grey stone. The game repaints a building for each town from these, so they must be these.
PAVING = kit.stone_blocks('paving', '#8d8a80', '#5c5952', width=0.9, row=0.6)
FOOT = kit.painted('stoneFoot', '#827f76', scale=3)
FOOT_TOP = kit.painted('stoneFootTop', '#908d83', scale=3)
WELL = kit.stone_blocks('wellStone', '#918e84', '#5c5952', width=0.42, row=0.27, round_radius=0.8)
WELL_DARK = kit.material('wellDark', '#2c2b2d')
WATER = kit.material('water', '#1f3038', rough=0.4)
RED = {a: kit.painted('redLacquer' + a, '#9c3027', scale=2.2, depth=0.17, grain=a) for a in 'XYZ'}
RED_DARK = {a: kit.painted('redLacquerDark' + a, '#80271f', scale=2.2, depth=0.17, grain=a) for a in 'XYZ'}
TILE = kit.painted('tile', '#48525e', scale=4, depth=0.14)
TILE_PAN = kit.painted('tilePan', '#2e363f', scale=4, depth=0.1)
TILE_CAP = kit.decal('tileCap', '#5a6572', kit.rosette('#5a6572'))
WOOD = {a: kit.painted('wood' + a, '#a36f3e', scale=2.4, depth=0.24, grain=a) for a in 'XZ'}
WOOD_DARK = kit.painted('woodDark', '#7b4d2c', scale=2.4, depth=0.24, grain='Z')
ROPE = kit.painted('rope', '#c9a469', scale=30, depth=0.12)
IRON = kit.material('iron', '#66666b')


def build():
    m = kit.Model('wellPavilion')
    post = 1.35  # the posts stand this far from the middle
    top = 3.0  # the top of the posts and beams, where the eaves hang

    # The platform, and a stone foot in two steps under each post.
    m.box((-1.8, -1.8, 0), (1.8, 1.8, 0.36), PAVING, skip=('bottom',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * post, sy * post
            m.box((x - 0.3, y - 0.3, 0.35), (x + 0.3, y + 0.3, 0.5), FOOT)
            m.box((x - 0.235, y - 0.235, 0.49), (x + 0.235, y + 0.235, 0.64), FOOT_TOP)
            m.lathe([(0, 0.63), (0.15, 0.63), (0.15, top - 0.01), (0, top - 0.01)], RED['Z'], n=12, sharp_rings=True, M=Matrix.Translation((x, y, 0)))

    # The beams round the top, their ends standing proud of the posts, and the plate above them.
    for s in (-1, 1):
        m.box((-1.72, s * post - 0.09, top - 0.24), (1.72, s * post + 0.09, top), RED['X'])
        m.box((s * post - 0.09, -1.72, top - 0.26), (s * post + 0.09, 1.72, top - 0.02), RED['Y'])
        m.box((-1.40, s * post - 0.05, top - 0.03), (1.40, s * post + 0.05, top + 0.2), RED_DARK['X'])
        m.box((s * post - 0.05, -1.40, top - 0.03), (s * post + 0.05, 1.40, top + 0.19), RED_DARK['Y'])

    # Stepped brackets under the beams, three to a side of each post.
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * post, sy * post
            for i, length in enumerate((0.68, 0.48, 0.28)):
                z = top - 0.23 - 0.1 * i
                m.box((min(x, x - sx * length), y - 0.06, z - 0.11), (max(x, x - sx * length), y + 0.06, z), RED_DARK['X'])
                m.box((x - 0.06, min(y, y - sy * length), z - 0.12), (x + 0.06, max(y, y - sy * length), z - 0.01), RED_DARK['Y'])

    # The roof, its top block and the finial.
    parts.roof(m, half=(2.0, 2.0), top=(0.2, 0.2), z_eave=top, z_top=top + 1.1, lift=0.26, row_gap=0.29, tile_r=0.092, tile_len=0.34,
               mats={'pan': TILE_PAN, 'tile': TILE, 'ridge': TILE, 'cap': TILE_CAP, 'under': RED_DARK['X'], 'fascia': RED['X']})
    m.box((-0.26, -0.26, top + 0.98), (0.26, 0.26, top + 1.18), FOOT)
    knob = [(0, 0), (0.2, 0), (0.21, 0.06), (0.13, 0.1), (0.19, 0.2), (0.21, 0.3), (0.16, 0.4), (0.07, 0.46), (0.085, 0.52), (0.05, 0.58), (0, 0.62)]
    m.lathe([(r * 0.9, z * 0.9) for r, z in knob], FOOT_TOP, n=10, sharp_rings=(1, 3), M=Matrix.Translation((0, 0, top + 1.17)))

    # The well: three courses of stone, each set a little back, dark inside, water at the bottom.
    ring = [(0.86, 0.35), (0.86, 0.63), (0.81, 0.63), (0.81, 0.9), (0.77, 0.9), (0.77, 1.17), (0.54, 1.17), (0.54, 0.4)]
    m.lathe(ring, WELL, n=16, sharp_rings=True, loop=True)
    m.lathe([(0.535, 1.155), (0.535, 0.6)], WELL_DARK, n=16, hint=lambda c: (-c.x, -c.y, 0))
    m.lathe([(0, 0.62), (0.535, 0.62)], WATER, n=16, hint=kit.UP)

    # The windlass: two posts with braced feet, the drum between them, the rope wound on it.
    axle = 1.85
    for s in (-1, 1):
        x = s * 1.02
        m.box((x - 0.075, -0.075, 0.35), (x + 0.075, 0.075, 2.12), WOOD['Z'])
        m.taper((x, 0), 2.12, 2.2, (0.15, 0.15), (0.075, 0.075), WOOD['Z'])
        for f in (-1, 1):
            m.strut((x, f * 0.5, 0.35), (x, f * 0.05, 1.2), 0.1, 0.1, WOOD_DARK)
    along_x = Matrix.Translation((0, 0, axle)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -1.14), (0.035, -1.14), (0.035, 1.18), (0, 1.18)], IRON, n=8, sharp_rings=True, M=along_x)
    m.lathe([(0, -0.94), (0.14, -0.94), (0.14, 0.94), (0, 0.94)], WOOD['X'], n=12, sharp_rings=True, M=along_x)
    coil = [(0, -0.34)]
    for i in range(8):
        z = -0.32 + 0.08 * i
        coil += [(0.16, z), (0.186, z + 0.04)]
    coil += [(0.16, 0.32), (0, 0.34)]
    m.lathe(coil, ROPE, n=12, M=along_x)
    m.tube([((-0.06, -0.176, axle), 0.022), ((-0.06, -0.176, 0.7), 0.022)], ROPE, n=5)

    # The crank, on the right as you face it: an iron arm and a wooden grip.
    m.strut((1.17, 0, axle), (1.21, -0.05, axle - 0.33), 0.045, 0.045, IRON)
    grip = Matrix.Translation((1.21, -0.05, axle - 0.33)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -0.03), (0.02, -0.03), (0.02, 0.06), (0.048, 0.07), (0.048, 0.4), (0, 0.41)], WOOD['X'], n=8, sharp_rings=(2, 3), M=grip)

    # The bucket on the rim, with two iron bands and its handle up.
    at = Matrix.Translation((0.52, -0.42, 1.17)) @ Matrix.Scale(1.2, 4)
    m.lathe([(0, 0), (0.13, 0), (0.172, 0.3), (0.15, 0.3), (0.118, 0.035), (0, 0.035)], WOOD['Z'], n=12, sharp_rings=(1, 2, 3, 4), M=at)
    for z in (0.05, 0.2):
        r = 0.13 + 0.042 * z / 0.3
        m.lathe([(r + 0.002, z), (r + 0.012, z), (r + 0.017, z + 0.035), (r + 0.007, z + 0.035)], IRON, n=12, sharp_rings=True, loop=True, M=at)
    arc = [((at @ Vector((0.165 * math.cos(a), 0, 0.27 + 0.21 * math.sin(a)))), 0.014) for a in (math.pi * q / 8 for q in range(9))]
    m.tube(arc, IRON, n=4, side_ref=(0, 1, 0))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
