"""The Blood Moon Palace's main hall (docs/map-sheets/blackwind-marsh.md, number 1): about 30 m wide
and 18 m deep, as the map paints it beside the houses of Reedmoor Landing.

Three storeys on a dark stone terrace, each smaller than the one below, red pillars and frames, pale
walls, black tiled roofs whose ridges curl up into tall horns, a gilt finial on top. A row of red
pillars before the ground floor, the great studded doors, the sect's name board over the gallery
and its emblem on the top storey, red lanterns at the corners of the lower eaves. The front faces -Y.
"""
from mathutils import Matrix

import kit
import parts as P
import palace as B


def build():
    m = kit.Model('palaceHall')
    M = B.mats()
    tiles = M['tiles']
    floor = 1.4
    # The terrace fills the plot: 30 m by 18 m, its stair cut into the front.
    m.box((-15, -7.4, 0), (15, 9, floor), M['stone'], skip=('bottom',))
    P.steps(m, 0, -7.4, 8.0, 5, floor, P.stone(0.9, 0.22, hexcol=B.STONE), run=0.32, cheeks=M['stoneFlat'])
    for sx in (-1, 1):
        m.box((sx * 4.4 - 0.25, -9, 0), (sx * 4.4 + 0.25, -7.2, floor + 0.7), M['stoneFlat'], skip=('bottom',))
        m.box((sx * 14.7 - 0.25, -7.4, floor), (sx * 14.7 + 0.25, -7.1, floor + 0.8), M['stoneFlat'])

    # The ground storey, its pillared front gallery and the lower roof all round.
    x1, y0, y1, top1 = 11.5, -4.6, 6.6, 6.6
    B.storey(m, M, x1, y0, y1, floor, top1, door_w=3.4, name='palaceHall')
    py = -6.3
    for k in range(8):
        px = -x1 + k * (2 * x1 / 7)
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, floor + 0.3), (0.3, floor + 0.3), (0.3, top1 - 0.3), (0, top1 - 0.3)], M['red']['Z'], n=10, sharp_rings=True, M=at)
        m.lathe([(0, floor), (0.42, floor), (0.42, floor + 0.22), (0.34, floor + 0.34), (0, floor + 0.34)], M['stoneFlat'], n=10, sharp_rings=True, M=at)
        m.box((px - 0.26, py - 0.26, top1 - 0.6), (px + 0.26, py + 0.26, top1 - 0.3), M['gold'])
    m.box((-x1 - 0.3, py - 0.16, top1 - 0.3), (x1 + 0.3, py + 0.16, top1), M['red']['X'])
    cy1 = (py + y1) / 2
    P.roof(m, (13.6, (y1 - py) / 2 + 1.7), (x1, (y1 - py) / 2), top1 - 0.2, top1 + 0.9, tiles, at=(0, cy1), lift=0.4, row_gap=0.8, tile_r=0.12, tile_len=1.0, lapped=False, horn=1.4)
    B.eave_lanterns(m, [(-13.0, py - 1.2), (13.0, py - 1.2), (-6.0, py - 1.2), (6.0, py - 1.2)], top1 - 0.9)

    # The second storey, its gallery and the name board, and its roof skirt.
    x2, y20, y21, z2, top2 = 8.6, -3.2, 5.0, top1 + 0.9, top1 + 4.6
    deck = z2
    m.box((-x2 - 1.0, y20 - 1.0, deck - 0.12), (x2 + 1.0, y21 + 1.0, deck), M['black']['X'], skip=('bottom',))
    P.railing(m, (-x2 - 0.9, y20 - 0.95), (x2 + 0.9, y20 - 0.95), deck, M['red'], height=0.9)
    B.storey(m, M, x2, y20, y21, z2, top2, door_w=2.2, name='palaceHall2', rail=False)
    by, bz, bw, bh = y20 - 0.32, z2 + 2.55, 5.0, 1.1
    P.panel(m, kit.decal('palaceBoard', '#2b1d1a', P.board('#2b1d1a')), (0, by, bz), bw, bh, depth=0.1, back=True)
    for z in (bz - bh / 2, bz + bh / 2):
        m.box((-bw / 2 - 0.08, by - 0.09, z - 0.07), (bw / 2 + 0.08, by + 0.09, z + 0.07), M['gold'])
    cy2 = (y20 + y21) / 2
    P.roof(m, (x2 + 1.9, (y21 - y20) / 2 + 1.9), (x2, (y21 - y20) / 2), top2 - 0.2, top2 + 0.8, tiles, at=(0, cy2), lift=0.42, row_gap=0.8, tile_r=0.12, tile_len=1.0, lapped=False, horn=1.5)

    # The top storey, with the sect's emblem on its front wall, and the great roof with its horns.
    x3, y30, y31, z3, top3 = 5.6, -1.6, 3.8, top2 + 0.8, top2 + 4.0
    B.storey(m, M, x3, y30, y31, z3, top3, windows=True, name='palaceHall3', rail=False)
    wall_r, cy3 = (y31 - y30) / 2, (y30 + y31) / 2
    half, rise = (x3 + 2.3, wall_r + 2.3), 3.2
    eave = P.eave_for(top3, wall_r, half[1], rise)
    P.roof(m, half, (3.4, 0), eave, eave + rise, tiles, at=(0, cy3), lift=0.6, row_gap=0.8, tile_r=0.12, tile_len=1.0, lapped=False, horn=1.9)
    B.finial(m, M, eave + rise + 0.1, height=1.8)
    return m.finish(), {'board_z': bz, 'board_y': by, 'emblem_z': z3 + (top3 - z3) * 0.5, 'emblem_y': y30}


(obj, tris), at = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions], **at}
