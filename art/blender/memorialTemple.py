"""The Memorial Temple on the Fallen Battlefield, by the Sword Grave (docs/map-sheets/fallen-battlefield.md,
"Changed after your notes"; first drawn as the war temple, 2): 26 m wide on a stone platform with a
stair, a row of red pillars along its front, two tiled roofs one over the other and a gilt finial.

In the colours of Red Dust City across the border (redcity.py): pale walls in red frames, slate
roofs. The front faces -Y.
"""
from mathutils import Matrix

import kit
import parts as P
import redcity as C


def build():
    m = kit.Model('memorialTemple')
    M = C.mats()
    tiles = M['tiles']
    floor = 1.6
    # The platform, its stair cut into the front, and a low parapet along the front either side of it.
    m.box((-13, -8.6, 0), (13, 8.6, floor), M['stone'], skip=('bottom',))
    P.steps(m, 0, -8.6, 7.0, 5, floor, M['stone'], run=0.32, cheeks=M['stoneFlat'])
    for sx in (-1, 1):
        lo, hi = sorted((sx * 3.8, sx * 12.8))
        m.box((lo, -8.55, floor), (hi, -8.25, floor + 0.7), M['stoneFlat'])

    # The hall: pale walls in a red frame, its door at the front.
    x1, y1, top1 = 9.6, 5.4, 7.4
    C.storey(m, M, x1, y1, floor, top1, door_w=3.4, name='memorialTemple', rail=False)
    # A row of red pillars along the front gallery, on stone bases, under a red beam.
    py = -7.2
    for k in range(8):
        px = -11.2 + k * (22.4 / 7)
        at = Matrix.Translation((px, py, 0))
        m.lathe([(0, floor + 0.3), (0.32, floor + 0.3), (0.32, top1 - 0.3), (0, top1 - 0.3)], M['red']['Z'], n=10, sharp_rings=True, M=at)
        m.lathe([(0, floor), (0.46, floor), (0.46, floor + 0.24), (0.36, floor + 0.36), (0, floor + 0.36)], M['stoneFlat'], n=10, sharp_rings=True, M=at)
        m.box((px - 0.28, py - 0.28, top1 - 0.62), (px + 0.28, py + 0.28, top1 - 0.3), M['gold'])
    m.box((-11.5, py - 0.17, top1 - 0.3), (11.5, py + 0.17, top1), M['red']['X'])
    # The lower roof all round, over the gallery.
    cy = (py + y1) / 2
    P.roof(m, (12.8, (y1 - py) / 2 + 1.8), (x1 - 2.6, (y1 - py) / 2 - 2.4), top1 - 0.2, top1 + 1.1, tiles, at=(0, cy), lift=0.4, row_gap=0.8, tile_r=0.12, tile_len=1.0, lapped=False, horn=1.4)
    C.lanterns(m, [(-12.2, py - 1.3), (12.2, py - 1.3), (-5.0, py - 1.3), (5.0, py - 1.3)], top1 - 0.9)

    # The upper storey, a clerestory under the second roof, and the name board on its front.
    x2, y2, z2, top2 = 7.0, 3.6, top1 + 1.1, top1 + 4.6
    C.storey(m, M, x2, y2, z2, top2, name='memorialTemple2', windows=2)
    P.panel(m, kit.decal('memorialBoard', '#2b1d1a', P.board('#2b1d1a')), (0, -y2 - 0.12, z2 + 1.9), 4.2, 1.0, depth=0.1, back=True)
    half, rise = (x2 + 2.4, y2 + 2.4), 3.0
    eave = P.eave_for(top2, y2, half[1], rise)
    P.roof(m, half, (4.6, 0), eave, eave + rise, tiles, lift=0.6, row_gap=0.8, tile_r=0.12, tile_len=1.0, lapped=False, horn=1.8)
    top = eave + rise
    m.lathe([(0, top), (0.3, top), (0.18, top + 0.6), (0, top + 0.6)], M['gold'], n=8)
    for f, r in ((0.9, 0.28), (1.3, 0.22), (1.65, 0.15)):
        P.ball(m, (0, 0, top + f), r, M['gold'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
