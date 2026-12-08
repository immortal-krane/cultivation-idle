"""The lantern makers' hall of Lampwick in the Ghostlight Fens (docs/map-sheets/ghostlight-fens.md,
3): a long low workshop on a deck of black piles, its front open on the benches, rows of paper
lanterns hung drying under its eaves.

About 18 m by 8 m and 8 m tall. The front faces -Y. In Lampwick's colours (fens.py).
"""
import kit
import parts as P
import redcity as C
import fens as F


def build():
    m = kit.Model('lanternHall')
    M = F.mats()
    z0 = F.piles(m, M, 9.0, 4.0, 1.5, every=3.0, gap=2.4)
    C.storey(m, M, 7.8, 2.6, z0, z0 + 3.4, door_w=2.0, name='lanternHall', rail=False, windows=3)
    top = z0 + 3.4
    P.roof(m, (9.0, 3.9), (7.4, 0.3), top, top + 2.2, M['tiles'], lift=0.45, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.2)
    # Lanterns drying on a pole along the front, and their frames stacked by the door.
    m.box((-8.6, -3.55, top - 0.25), (8.6, -3.45, top - 0.15), M['dark']['X'])
    C.lanterns(m, [(-7.8 + k * 1.3, -3.5) for k in range(13)], top - 0.75)
    for k in range(3):
        m.box((3.0 + k * 0.7, -3.6, z0), (3.6 + k * 0.7, -3.0, z0 + 0.6 + k * 0.1), M['plank'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
