"""A stilt pavilion of Lampwick in the Ghostlight Fens (docs/map-sheets/ghostlight-fens.md, 5): a
home, upright on its own deck of black piles over the fen, a lantern by its door.

About 8 m square and 9 m tall. The front faces -Y. In Lampwick's colours (fens.py).
"""
import kit
import redcity as C
import fens as F


def build():
    m = kit.Model('stiltPavilion')
    M = F.mats()
    z0 = F.piles(m, M, 4.0, 4.0, 1.6, every=2.6, gap=0.9)
    C.storey(m, M, 2.7, 2.7, z0, z0 + 3.0, door_w=1.3, name='stiltPavilion', rail=False, windows=1)
    C.cap(m, M, 2.7, 3.9, z0 + 3.0, 1.9, horn=1.3, finial=0.9)
    m.box((1.4 - 0.06, -3.6 - 0.06, z0), (1.4 + 0.06, -3.6 + 0.06, z0 + 2.2), M['dark']['Z'])
    C.lanterns(m, [(1.4, -3.6)], z0 + 1.9)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
