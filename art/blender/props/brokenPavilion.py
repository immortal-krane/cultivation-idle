"""The broken pavilion of the Drowned Shrines in the Ghostlight Fens
(docs/map-sheets/ghostlight-fens.md): a small stone-floored pavilion the fen took, two of its four
posts snapped, its roof slid half off and resting on the ground, moss on its floor.

About 7 m across and 4 m tall. The front faces -Y. In Lampwick's colours (fens.py).
"""
import kit
import parts as P
import fens as F


def build():
    m = kit.Model('brokenPavilion')
    M = F.mats()
    moss = P.flat('#4e5e3e', scale=3, depth=0.2)
    m.box((-3.0, -3.0, 0), (3.0, 3.0, 0.4), M['stone'], skip=('bottom',))
    m.box((-2.2, -1.0, 0.4), (1.4, 2.2, 0.45), moss)
    # Two posts standing, two snapped short.
    for x, y, h in ((-2.4, 2.4, 3.2), (2.4, 2.4, 3.2), (-2.4, -2.4, 1.1), (2.4, -2.4, 0.7)):
        m.box((x - 0.17, y - 0.17, 0.4), (x + 0.17, y + 0.17, 0.4 + h), M['dark']['Z'])
    # The roof, fallen off the snapped posts and lying askew on the floor beside the standing ones.
    P.roof(m, (3.4, 3.4), (0.3, 0.3), 0.6, 2.0, M['tiles'], at=(0.8, -1.2), turn=0.35, lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.0)
    # The beam it hung from, still across the two standing posts.
    m.box((-2.6, 2.25, 3.5), (2.6, 2.55, 3.8), M['dark']['X'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
