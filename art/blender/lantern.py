"""The street lantern, from art/model-refs/buildings/lantern.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). Every street and sect path has them.

A square red-brown post on a stone foot, a capped head, an arm reaching out over the street with a
brace under it, and a square paper lantern hung from the arm's end under a little slate roof. The
paper is painted in the one colour the game lights at night (buildingModels.ts GLOWING_PAINT_OF).
"""
import kit
import parts as P

WOOD, DARK = '#8a4636', '#6c3529'
PAPER = '#e0cdb5'
# Darker than the kit's stone: pale stone would be near enough the paper's colour to glow with it.
FOOT = '#75726b'
Y = -0.72  # where the lantern hangs, out from the post


def paper_picture():
    """One side of the lantern: paper in a frame, a rail near the top and the foot, short uprights."""
    c = P.Canvas(PAPER, 256, 320)
    for y0, y1 in ((0.13, 0.155), (0.845, 0.87)):
        c.rect(0, y0, 1, y1, DARK)
    for x in (0.3, 0.68):
        c.rect(x, 0, x + 0.025, 0.14, DARK).rect(x, 0.86, x + 0.025, 1, DARK)
    c.frame(0, 0, 1, 1, 0.07, DARK)
    return c.px


def build():
    m = kit.Model('lantern')
    wood, dark = P.timber(WOOD), P.timber(DARK)
    stone = P.flat(FOOT, scale=4, depth=0.14)
    slate = P.flat(P.TILE, scale=6, depth=0.14)
    paper = kit.decal('streetLanternPaper', PAPER, paper_picture(), depth=0.04)

    # The stone foot, the post and its capped head.
    m.taper((0, 0), 0, 0.3, (0.44, 0.44), (0.38, 0.38), stone, skip=('bottom',))
    m.taper((0, 0), 0.3, 0.55, (0.36, 0.36), (0.3, 0.3), stone, skip=('bottom',))
    m.box((-0.1, -0.1, 0.5), (0.1, 0.1, 3.2), wood['Z'], skip=('bottom',))
    m.box((-0.13, -0.13, 3.2), (0.13, 0.13, 3.29), dark['X'])
    m.box((-0.1, -0.1, 3.29), (0.1, 0.1, 3.35), wood['X'])
    m.taper((0, 0), 3.35, 3.4, (0.17, 0.17), (0.07, 0.07), dark['X'], skip=('bottom',))

    # The arm over the street, the block on its end, and the brace under it.
    m.box((-0.07, Y - 0.06, 2.95), (0.07, 0.1, 3.09), wood['Y'])
    m.box((-0.09, Y - 0.1, 2.93), (0.09, Y + 0.08, 3.11), dark['Y'])
    m.strut((0, -0.08, 2.45), (0, -0.46, 2.97), 0.1, 0.08, wood['Z'])

    # The lantern: hung by a short peg, a slate roof turned up at the eaves, paper on all four sides.
    m.box((-0.035, Y - 0.035, 2.76), (0.035, Y + 0.035, 2.95), dark['Z'])
    m.taper((0, Y), 2.58, 2.66, (0.6, 0.6), (0.46, 0.46), slate)
    m.taper((0, Y), 2.66, 2.79, (0.46, 0.46), (0.12, 0.12), slate, skip=('bottom',))
    a, lo, hi = 0.19, 2.14, 2.58
    m.box((-a, Y - a, lo), (a, Y + a, hi), dark['Z'])
    mid = (lo + hi) / 2
    for face, cx, cy in ((0, 0, Y - a), (180, 0, Y + a), (90, a, Y), (-90, -a, Y)):
        P.panel(m, paper, (cx, cy, mid), 2 * a - 0.02, hi - lo - 0.02, face=face, depth=0.012, sharp=3)
    m.box((-a - 0.03, Y - a - 0.03, lo - 0.06), (a + 0.03, Y + a + 0.03, lo), dark['X'])

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
