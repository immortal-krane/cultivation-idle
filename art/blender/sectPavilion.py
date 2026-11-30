"""A pavilion of a sect's seat, from the world map (docs/map-sheets/azure-foothills.md, 3): the two
smaller halls beside the court, about 11 m by 9 m, one storey under a tall roof.

A stone terrace with a stair; one storey of plaster in a red frame set back behind a porch of four
round pillars, studded doors between lattice windows, a dark gilt-framed name board over the door,
and a tall hipped roof, half the building's height, with stone beasts on its ridge.
"""
from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('sectPavilion')
    red, wood = P.timber(P.RED), P.timber(P.WOOD_DARK)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    x, y0, y1, floor, top = 4.1, -1.6, 3.3, 0.9, 4.7

    # The terrace, its stair and corner posts.
    m.box((-5.1, -3.9, 0), (5.1, 4.1, floor), P.stone(1.0, 0.3), skip=('bottom',))
    P.steps(m, 0, -3.9, 3.4, 4, floor, P.stone(0.9, 0.2), run=0.34, cheeks=stone)
    for nx, ny in ((-4.9, -3.7), (4.9, -3.7), (-4.9, 3.9), (4.9, 3.9), (-2.1, -3.7), (2.1, -3.7)):
        m.box((nx - 0.18, ny - 0.18, floor), (nx + 0.18, ny + 0.18, floor + 0.8), stone, skip=('bottom',))
    for sx in (-1, 1):
        m.box((sx * 2.3, -3.77, floor + 0.38), (sx * 4.75, -3.63, floor + 0.52), stone)
        m.box((sx * 4.97, -3.5, floor + 0.38), (sx * 4.83, 3.7, floor + 0.52), stone)

    # The hall: plaster in a red frame.
    P.shell(m, -x, x, y0, y1, floor, top, plaster, red, post=0.15, round_posts=False, rail=floor + 0.85, posts_x=(-1.5, 1.5), posts_y=(0.85,))

    # The porch: four pillars on stone drums, a gilt block at each head, and their beam.
    py = y0 - 1.55
    for px in (-x, -1.5, 1.5, x):
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, floor + 0.3), (0.23, floor + 0.3), (0.23, top - 0.3), (0, top - 0.3)], red['Z'], n=10, sharp_rings=True, M=at)
        m.lathe([(0, floor), (0.34, floor), (0.34, floor + 0.2), (0.27, floor + 0.32), (0, floor + 0.32)], stone, n=10, sharp_rings=True, M=at)
        m.box((px - 0.2, py - 0.2, top - 0.56), (px + 0.2, py + 0.2, top - 0.3), gold)
        P.brackets(m, px, py, top - 0.3, wood, [(0, -1)], n=2, reach=0.6)
        m.box((px - 0.1, py, top - 0.3), (px + 0.1, y0, top - 0.06), red['Y'])
    m.box((-x - 0.3, py - 0.13, top - 0.3), (x + 0.3, py + 0.13, top - 0.04), red['X'])

    # The doors, the windows either side, and those in the side and back walls.
    P.panel(m, kit.decal('hallDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 4, studs=True)), (0, y0 - 0.03, floor + 1.4), 2.4, 2.8, depth=0.09)
    window = kit.decal('hallLattice', P.RED_DARK, P.lattice(3, 4, P.RED_DARK))
    for sx in (-1, 1):
        P.panel(m, window, (sx * 2.8, y0 - 0.03, floor + 1.95), 1.8, 1.8)
        P.panel(m, window, (sx * 2.8, y1 + 0.03, floor + 1.95), 1.8, 1.8, face=180)
        P.panel(m, window, (sx * (x + 0.03), 0.85, floor + 1.95), 2.2, 1.8, face=sx * 90)

    # The name board over the door, under the porch.
    by, bz, bw, bh = y0 - 0.3, floor + 3.25, 2.6, 0.72
    P.panel(m, kit.decal('hallBoard', '#33261f', P.board('#33261f')), (0, by, bz), bw, bh, depth=0.08)
    for z in (bz - bh / 2, bz + bh / 2):
        m.box((-bw / 2 - 0.06, by - 0.11, z - 0.05), (bw / 2 + 0.06, by + 0.02, z + 0.05), gold)
    for sx in (-1, 1):
        m.box((sx * bw / 2 - 0.05, by - 0.11, bz - bh / 2), (sx * bw / 2 + 0.05, by + 0.02, bz + bh / 2), gold)

    # The tall roof over hall and porch together, and the stone beasts on its ridge.
    cy = (py + y1) / 2
    wall_r = (y1 - py) / 2
    half, rise = (x + 1.5, wall_r + 1.4), 3.5
    eave = P.eave_for(top, wall_r, half[1], rise, curve=1.6)
    P.roof(m, half, (2.3, 0), eave, eave + rise, P.tile_mats(), at=(0, cy), lift=0.5, curve=1.6, row_gap=0.7, tile_r=0.11, tile_len=0.9, lapped=False)
    peak = eave + rise
    for sx in (-1, 1):
        m.taper((sx * 2.25, cy), peak + 0.05, peak + 0.65, (0.46, 0.28), (0.18, 0.15), stone)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
