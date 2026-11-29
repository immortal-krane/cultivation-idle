"""The small mountain temple hall, from art/model-refs/buildings/mountainTemple.png.

One storey on a high stone platform with steps up the front, a heavy upswept double-eaved tile
roof, red doors with brass studs, and a stone incense burner on the platform before the door.
"""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('mountainTemple')
    red = P.timber(P.RED)
    plaster = P.flat(P.PLASTER)
    stone = P.stone(1.0, 0.5)
    base, top, hall = 1.5, 4.75, 5.2  # the platform, the pillars' tops, the hall's wall tops
    x, y0, y1, porch = 4.4, -2.2, 2.9, -3.5
    cy = -0.3

    # The high platform, a moulding round its top, and the steps.
    m.box((-6.1, -4.7, 0), (6.1, 4.3, base), stone, skip=('bottom',))
    m.box((-6.25, -4.85, base - 0.22), (6.25, 4.45, base + 0.02), P.flat(P.STONE_DARK))
    P.steps(m, 0, -4.85, 4.2, 7, base, P.stone(0.9, 0.2), run=0.36, cheeks=P.flat(P.STONE_DARK))
    for sx in (-1, 1):
        px = sx * 2.6
        m.box((px - 0.3, -7.75, 0), (px + 0.3, -7.15, 0.95), P.flat(P.STONE), skip=('bottom',))
        m.lathe([(0, 0), (0.2, 0), (0.24, 0.16), (0.1, 0.36), (0, 0.42)], P.flat(P.STONE_DARK), n=8, M=Matrix.Translation((px, -7.45, 0.94)))

    # The hall: plaster in a red frame, and a row of red pillars before it carrying the eaves.
    P.shell(m, -x, x, y0, y1, base, hall, plaster, red, post=0.2, rail=base + 0.9, posts_x=(-1.7, 1.7))
    for px in (-x, -1.7, 1.7, x):
        m.lathe([(0, base), (0.2, base), (0.2, top), (0, top)], red['Z'], n=10, sharp_rings=True, M=Matrix.Translation((px, porch, 0)))
        m.lathe([(0, 0), (0.34, 0), (0.36, 0.16), (0.26, 0.3), (0, 0.3)], P.flat(P.STONE), n=10, M=Matrix.Translation((px, porch, base - 0.01)))
        P.brackets(m, px, porch, top - 0.26, red, [(1, 0), (-1, 0)] if abs(px) < x else [(-px / x, 0)], n=3, reach=0.7)
    m.box((-x - 0.3, porch - 0.13, top - 0.26), (x + 0.3, porch + 0.13, top), red['X'])
    for px in (-x, x):
        m.box((px - 0.12, porch, top - 0.28), (px + 0.12, y0, top - 0.02), red['Y'])

    # The red doors with their brass studs.
    P.panel(m, kit.decal('templeDoor', P.RED, P.door(P.RED, 2, 3, studs=True)), (0, y0 + 0.04, base + 1.4), 3.1, 2.75, depth=0.09)

    # The lower eaves all round, the red band of wall above them, and the upper roof.
    tiles = P.tile_mats()
    P.roof(m, (6.4, 5.3), (4.3, 3.0), top - 0.2, top + 0.75, tiles, at=(0, cy), lift=0.4, row_gap=0.56, tile_len=0.7, lapped=False)
    upper = hall + 0.35
    m.box((-4.2, cy - 2.9, hall - 0.1), (4.2, cy + 2.9, upper + 0.95), red['X'])
    m.box((-4.35, cy - 3.05, upper + 0.75), (4.35, cy + 3.05, upper + 0.97), P.timber(P.RED_DARK)['X'])
    P.roof(m, (5.6, 4.3), (2.7, 0.2), upper + 0.95, upper + 2.75, tiles, at=(0, cy), lift=0.45, row_gap=0.56, tile_len=0.7, ridge_r=0.12, lapped=False)
    m.lathe([(0, 0), (0.3, 0), (0.34, 0.2), (0.18, 0.42), (0, 0.5)], P.flat(P.STONE_DARK), n=8, M=Matrix.Translation((0, cy, upper + 2.85)))

    # The incense burner before the door: a round bowl on three feet, a handle either side.
    bronze = P.flat('#8f8c85', scale=6, depth=0.12)
    at = Matrix.Translation((0, -4.1, base))
    m.lathe([(0, 0.28), (0.4, 0.28), (0.62, 0.5), (0.66, 0.8), (0.56, 0.84), (0.5, 0.56), (0, 0.5)], bronze, n=12, M=at, sharp_rings=(3, 4))
    for i in range(3):
        leg = at @ kit.rot_z(120 * i + 30) @ Matrix.Translation((0.4, 0, 0))
        m.lathe([(0, 0), (0.12, 0), (0.09, 0.34), (0, 0.34)], bronze, n=6, M=leg)
    for sx in (-1, 1):
        m.box((sx * 0.62 - 0.06, -4.16, base + 0.74), (sx * 0.62 + 0.06, -4.04, base + 1.08), bronze)
        m.box((sx * 0.74 - 0.16, -4.16, base + 1.0), (sx * 0.74 + 0.12, -4.04, base + 1.1), bronze)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
