"""The great hall, from art/model-refs/buildings/hall.png. Remade in Blender from the picture the
Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). A town's hall, and every hall of a sect.

Two storeys on a stone terrace with a broad stair: a row of round red pillars before the ground
floor, studded doors, a tiled roof skirting the ground floor, a railed gallery above it, the dark
gilt-framed name board hung over the upper door under the top eaves, and a great hipped roof with
stone beasts on its ridge.
"""
from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('hall')
    red, wood = P.timber(P.RED), P.timber(P.WOOD_DARK)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    x, y0, y1, floor, mid, top = 6.5, -3.3, 3.7, 1.2, 4.9, 7.9
    skirt = 1.6

    # The terrace, its stair, and stone posts with a rail between them along its front and sides.
    m.box((-7.7, -5.1, 0), (7.7, 5.5, floor), P.stone(1.0, 0.4), skip=('bottom',))
    P.steps(m, 0, -5.1, 5.0, 6, floor, P.stone(0.9, 0.2), run=0.34, cheeks=stone)
    for nx, ny in ((-7.5, -4.9), (7.5, -4.9), (-3.0, -4.9), (3.0, -4.9), (-7.5, 5.3), (7.5, 5.3), (-7.5, 0.2), (7.5, 0.2)):
        m.box((nx - 0.2, ny - 0.2, floor), (nx + 0.2, ny + 0.2, floor + 0.85), stone, skip=('bottom',))
    for sx in (-1, 1):
        m.box((sx * 3.2, -4.98, floor + 0.4), (sx * 7.3, -4.82, floor + 0.55), stone)
        m.box((sx * 7.58, -4.7, floor + 0.4), (sx * 7.42, 5.1, floor + 0.55), stone)

    # Two storeys of plaster in a red frame.
    P.shell(m, -x, x, y0, y1, floor, mid, plaster, red, post=0.15, round_posts=False, rail=floor + 0.8, posts_x=(-3.9, -1.5, 1.5, 3.9), posts_y=(0.2,))
    P.shell(m, -x, x, y0, y1, mid, top, plaster, red, post=0.15, round_posts=False, rail=mid + 1.3, sill=False, posts_x=(-3.9, -1.5, 1.5, 3.9), posts_y=(0.2,))

    # The pillars before the front wall, on stone drums, a gilt block at each head, and their beam.
    py = y0 - 0.75
    for px in (-x, -3.9, -1.5, 1.5, 3.9, x):
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, floor + 0.3), (0.25, floor + 0.3), (0.25, mid - 0.3), (0, mid - 0.3)], red['Z'], n=10, sharp_rings=True, M=at)
        m.lathe([(0, floor), (0.36, floor), (0.36, floor + 0.2), (0.29, floor + 0.32), (0, floor + 0.32)], stone, n=10, sharp_rings=True, M=at)
        m.box((px - 0.22, py - 0.22, mid - 0.56), (px + 0.22, py + 0.22, mid - 0.3), gold)
    m.box((-x - 0.3, py - 0.14, mid - 0.3), (x + 0.3, py + 0.14, mid - 0.04), red['X'])

    # The doors, the windows either side of them, and those in the side walls.
    P.panel(m, kit.decal('hallDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 4, studs=True)), (0, y0 - 0.03, floor + 1.55), 2.7, 3.1, depth=0.09)
    window = kit.decal('hallLattice', P.RED_DARK, P.lattice(3, 4, P.RED_DARK))
    for sx in (-1, 1):
        for cx in (2.7, 5.2):
            P.panel(m, window, (sx * cx, y0 - 0.03, floor + 2.0), 1.7, 1.8)
        P.panel(m, window, (sx * (x + 0.03), -1.5, floor + 2.0), 1.9, 1.8, face=sx * 90)
        P.panel(m, window, (sx * (x + 0.03), 2.0, floor + 2.0), 1.9, 1.8, face=sx * 90)

    # The lower roof all round, the gallery on it, and a plain rail round the gallery.
    tiles = P.tile_mats()
    cy, wall_r = (y0 + y1) / 2, (y1 - y0) / 2
    P.roof(m, (x + skirt, wall_r + skirt), (x, wall_r), mid - 0.2, mid + 0.6, tiles, at=(0, cy), lift=0.34, row_gap=0.78, tile_r=0.11, tile_len=1.0, lapped=False)
    deck = mid + 0.5
    m.box((-x - 0.8, y0 - 0.8, deck - 0.1), (x + 0.8, y1 + 0.8, deck), wood['X'], skip=('bottom',))
    for z in (deck + 0.45, deck + 0.8):
        m.box((-x - 0.78, y0 - 0.8, z - 0.05), (x + 0.78, y0 - 0.7, z + 0.05), red['X'])
        for sx in (-1, 1):
            m.box((sx * (x + 0.8), y0 - 0.75, z - 0.05), (sx * (x + 0.7), y1 + 0.75, z + 0.05), red['Y'])
    for px in (-x - 0.75, -3.9, -1.5, 1.5, 3.9, x + 0.75):
        m.box((px - 0.07, y0 - 0.82, deck), (px + 0.07, y0 - 0.68, deck + 0.95), red['Z'])

    # Upstairs: the upper door with the name board over it, and windows across the front and sides.
    P.panel(m, kit.decal('hallUpperDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 3)), (0, y0 - 0.03, mid + 0.95), 2.0, 1.5, depth=0.07)
    # Hung low on the wall, well under the eaves, so it shows from the courtyard.
    by, bz, bw, bh = y0 - 0.34, mid + 1.95, 4.0, 1.05
    P.panel(m, kit.decal('hallBoard', '#33261f', P.board('#33261f')), (0, by, bz), bw, bh, depth=0.1, back=True)
    for z in (bz - bh / 2, bz + bh / 2):
        m.box((-bw / 2 - 0.07, by - 0.08, z - 0.06), (bw / 2 + 0.07, by + 0.08, z + 0.06), gold)
    for sx in (-1, 1):
        m.box((sx * bw / 2 - 0.06, by - 0.08, bz - bh / 2), (sx * bw / 2 + 0.06, by + 0.08, bz + bh / 2), gold)
    upper = kit.decal('hallUpper', P.RED_DARK, P.lattice(3, 3, P.RED_DARK))
    for sx in (-1, 1):
        for cx in (2.7, 5.2):
            P.panel(m, upper, (sx * cx, y0 - 0.03, mid + 1.95), 1.6, 1.25)
        for cyw in (-1.5, 2.0):
            P.panel(m, upper, (sx * (x + 0.03), cyw, mid + 1.95), 1.8, 1.25, face=sx * 90)

    # The great roof, hipped at both ends, and the stone beasts on its ridge.
    half, rise = (x + 1.9, wall_r + 1.9), 2.35
    eave = P.eave_for(top, wall_r, half[1], rise)
    P.roof(m, half, (4.7, 0), eave, eave + rise, tiles, at=(0, cy), lift=0.5, row_gap=0.78, tile_r=0.11, tile_len=1.0, lapped=False)
    peak = eave + rise
    for sx in (-1, 1):
        m.taper((sx * 4.6, cy), peak + 0.05, peak + 0.75, (0.5, 0.3), (0.2, 0.16), stone)
    m.taper((0, cy), peak + 0.05, peak + 0.5, (0.6, 0.3), (0.2, 0.14), stone)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
