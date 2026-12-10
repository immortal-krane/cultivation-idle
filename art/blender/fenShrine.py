"""The Lampwick Shrine in the Ghostlight Fens (docs/map-sheets/ghostlight-fens.md, 1): the flooded
shrine Lampwick keeps its lamps for, upright on a 16 m deck of black piles over the fen, its doors
open on the warm light inside, lanterns hung round its eaves.

About 16 m square and 13 m tall. The front faces -Y. In Lampwick's colours (fens.py).
"""
import kit
import parts as P
import redcity as C
import fens as F


def build():
    m = kit.Model('fenShrine')
    M = F.mats()
    z0 = F.piles(m, M, 8.0, 8.0, 1.8, every=3.2, gap=2.0)
    # A low stone plinth on the deck, two steps up to the door.
    m.box((-5.4, -5.4, z0), (5.4, 5.4, z0 + 0.5), M['stone'], skip=('bottom',))
    P.steps(m, 0, -5.4, 3.4, 2, z0 + 0.5, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    base = z0 + 0.5
    C.storey(m, M, 4.6, 4.6, base, base + 4.4, door_w=0, name='fenShrineLow', rail=False, windows=2)
    # The doorway open on the light within.
    F.glow(m, M, 2.2, 3.2, (0, -4.66, base + 1.7))
    top = base + 4.4
    C.skirt(m, M, 6.4, 3.2, top, rise=1.1, horn=1.4)
    C.lanterns(m, [(sx * 5.9, sy * 5.9) for sx in (-1, 1) for sy in (-1, 1)], top - 0.9)
    C.storey(m, M, 3.2, 3.2, top + 0.9, top + 3.4, door_w=0, name='fenShrineHigh', rail=True, windows=1)
    C.cap(m, M, 3.2, 4.6, top + 3.4, 2.4, horn=1.5, finial=1.4)
    # Lanterns on posts at the deck's front corners.
    for sx in (-1, 1):
        m.box((sx * 7.6 - 0.08, -7.6 - 0.08, z0), (sx * 7.6 + 0.08, -7.6 + 0.08, z0 + 2.6), M['dark']['Z'])
    C.lanterns(m, [(-7.6, -7.6), (7.6, -7.6)], z0 + 2.3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
