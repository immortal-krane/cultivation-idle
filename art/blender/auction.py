"""The auction house, from art/model-refs/buildings/auction.png. Remade in Blender from the picture
the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

The grandest building in a town: two storeys on a high stone terrace with a broad stair and stone
newels, round red pillars banded in gold, studded double doors, a tiled roof skirting the ground
floor with a dark gilt-framed name board standing on it, a railed balcony, red lanterns under both
eaves, and a great hipped roof with gilded ornaments on its ridge.
"""
from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('auction')
    red, wood = P.timber(P.RED_DARK), P.timber(P.WOOD_DARK)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    x, y0, y1, floor, mid, top = 4.6, -3.0, 3.9, 1.0, 4.4, 7.1
    skirt = 1.5

    # The terrace, its broad stair, and a stone newel capped in gold at each corner and stair head.
    m.box((-5.55, -4.6, 0), (5.55, 4.75, floor), P.stone(1.0, 0.33), skip=('bottom',))
    P.steps(m, 0, -4.6, 4.2, 5, floor, P.stone(0.9, 0.2), run=0.34, cheeks=stone)
    for nx, ny in ((-5.4, -4.45), (5.4, -4.45), (-2.5, -4.45), (2.5, -4.45), (-5.4, 4.6), (5.4, 4.6)):
        m.box((nx - 0.2, ny - 0.2, floor), (nx + 0.2, ny + 0.2, floor + 0.7), stone, skip=('bottom',))
        m.box((nx - 0.24, ny - 0.24, floor + 0.7), (nx + 0.24, ny + 0.24, floor + 0.82), gold)
    for sx in (-1, 1):
        m.box((sx * 2.75, -4.52, floor + 0.3), (sx * 5.2, -4.4, floor + 0.42), stone)
        m.box((sx * 5.46, -4.3, floor + 0.3), (sx * 5.34, 4.45, floor + 0.42), stone)

    # Two storeys of plaster in a dark red frame, a stone dado round the ground floor.
    P.shell(m, -x, x, y0, y1, floor, mid, plaster, red, post=0.14, round_posts=False, posts_x=(-1.6, 1.6), posts_y=(0.45,))
    P.shell(m, -x, x, y0, y1, mid, top, plaster, red, post=0.14, round_posts=False, rail=mid + 1.25, sill=False, posts_x=(-1.6, 1.6), posts_y=(0.45,))
    dado = P.stone(0.6, 0.3, P.STONE_DARK)
    for sx in (-1, 1):
        m.box((sx * 1.75, y0 - 0.03, floor), (sx * (x - 0.05), y0 + 0.08, floor + 0.7), dado, skip=('bottom',))
        m.box((sx * x - 0.1, y0, floor), (sx * x + 0.1, y1, floor + 0.7), dado, skip=('bottom',))

    # Round red pillars before the front wall, a gold band at foot and head, on stone drums.
    py = y0 - 0.55
    for px in (-x, -1.6, 1.6, x):
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, floor + 0.3), (0.24, floor + 0.3), (0.24, mid - 0.25), (0, mid - 0.25)], red['Z'], n=12, sharp_rings=True, M=at)
        m.lathe([(0, floor), (0.34, floor), (0.34, floor + 0.2), (0.28, floor + 0.32), (0, floor + 0.32)], stone, n=12, sharp_rings=True, M=at)
        for z in (floor + 0.34, mid - 0.72):
            m.lathe([(0.245, z), (0.275, z), (0.275, z + 0.34), (0.245, z + 0.34)], gold, n=12, loop=True, sharp_rings=True, M=at)
    m.box((-x - 0.3, py - 0.13, mid - 0.27), (x + 0.3, py + 0.13, mid - 0.02), red['X'])

    # The studded doors, and a lattice window either side and in each side wall.
    P.panel(m, kit.decal('auctionDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 4, studs=True)), (0, y0 - 0.03, floor + 1.5), 2.7, 3.0, depth=0.09)
    window = kit.decal('auctionLattice', P.RED_DARK, P.lattice(3, 4, P.RED_DARK))
    for sx in (-1, 1):
        P.panel(m, window, (sx * 3.1, y0 - 0.03, floor + 1.85), 1.9, 1.9)
        P.panel(m, window, (sx * (x + 0.03), -1.3, floor + 1.85), 1.9, 1.9, face=sx * 90)
        P.panel(m, window, (sx * (x + 0.03), 2.2, floor + 1.85), 1.9, 1.9, face=sx * 90)

    # The lower roof all round, and the balcony on it with its rail.
    tiles = P.tile_mats(under=P.RED_DARK, fascia=P.RED_DARK)
    cy = (y0 + y1) / 2
    wall_r = (y1 - y0) / 2
    P.roof(m, (x + skirt, wall_r + skirt), (x, wall_r), mid - 0.2, mid + 0.55, tiles, at=(0, cy), lift=0.28, row_gap=0.56, tile_len=0.7, lapped=False)
    deck = mid + 0.46
    m.box((-x - 0.8, y0 - 0.8, deck - 0.1), (x + 0.8, y1 + 0.8, deck), wood['X'], skip=('bottom',))
    for a, b in (((-x - 0.75, y0 - 0.75), (-2.1, y0 - 0.75)), ((2.1, y0 - 0.75), (x + 0.75, y0 - 0.75)),
                 ((-x - 0.75, y0 - 0.75), (-x - 0.75, y1 + 0.75)), ((x + 0.75, y0 - 0.75), (x + 0.75, y1 + 0.75))):
        P.railing(m, a, b, deck, red, height=0.85, posts=4)

    # The dark name board in its gilt frame, standing on the front of the lower roof.
    by, bz, bw, bh = y0 - skirt + 0.2, mid + 0.5, 3.6, 1.05
    P.panel(m, kit.decal('auctionBoard', '#33261f', P.board('#33261f')), (0, by, bz), bw, bh, depth=0.1, back=True)
    for z in (bz - bh / 2, bz + bh / 2):
        m.box((-bw / 2 - 0.07, by - 0.08, z - 0.06), (bw / 2 + 0.07, by + 0.08, z + 0.06), gold)
    for sx in (-1, 1):
        m.box((sx * bw / 2 - 0.06, by - 0.08, bz - bh / 2), (sx * bw / 2 + 0.06, by + 0.08, bz + bh / 2), gold)

    # Upstairs: lattice windows across the front and the sides.
    upper = kit.decal('auctionUpper', P.RED_DARK, P.lattice(4, 2, P.RED_DARK))
    for cx in (-3.1, 0, 3.1):
        P.panel(m, upper, (cx, y0 - 0.03, mid + 2.0), 2.3, 1.15)
    for sx in (-1, 1):
        for cyw in (-1.3, 2.2):
            P.panel(m, upper, (sx * (x + 0.03), cyw, mid + 2.0), 2.3, 1.15, face=sx * 90)

    # Red lanterns under both eaves.
    for px in (-3.9, -2.3, 2.3, 3.9):
        P.lantern(m, (px, y0 - skirt + 0.3, mid - 0.3), r=0.22, paper='#b23a2c')
        P.lantern(m, (px, y0 - 1.0, top - 0.2), r=0.22, paper='#b23a2c')

    # The great roof: a ridge along the front, hipped at both ends, gilded ornaments on the ridge.
    half, rise = (5.9, wall_r + 1.5), 2.0
    eave = P.eave_for(top, wall_r, half[1], rise)
    P.roof(m, half, (3.0, 0), eave, eave + rise, tiles, at=(0, cy), lift=0.42, row_gap=0.56, tile_len=0.7, lapped=False)
    peak = eave + rise
    for sx in (-1, 1):
        m.taper((sx * 2.95, cy), peak + 0.05, peak + 0.6, (0.3, 0.26), (0.14, 0.12), gold)
    m.taper((0, cy), peak + 0.05, peak + 0.5, (0.34, 0.26), (0.12, 0.1), gold)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
