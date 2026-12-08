"""The Pearl Hall on Pearlhaven's shore (docs/map-sheets/thousand-isles.md, 2): about 14 m by 12 m,
two sweeping roofs, looking out over the lagoon.

A grey stone base and wide steps, pale walls in a red-brown frame, a deep skirt roof all round and an
upper hall under a slate-blue tiled roof with high-swept horns, a gilt pearl on its ridge. The front
faces -Y. In the harbour's sea colours (harbour.py).
"""
import kit
import parts as P
import redcity as C
import harbour as H


def build():
    m = kit.Model('pearlHall')
    M = H.mats()
    base = 0.9
    m.box((-7.0, -6.0, 0), (7.0, 6.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -6.0, 5.0, 3, base, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    C.storey(m, M, 6.0, 4.8, base, base + 4.2, door_w=2.6, name='pearlHallLow', rail=False, windows=3)
    top = base + 4.2
    P.roof(m, (7.6, 6.4), (5.4, 3.8), top, top + 1.3, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.6)
    C.storey(m, M, 4.4, 3.2, top + 0.8, top + 3.8, door_w=0, name='pearlHallHigh', rail=True, windows=2)
    up = top + 3.8
    P.roof(m, (5.8, 4.6), (3.4, 0.3), up, up + 2.6, M['tiles'], lift=0.6, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.8)
    P.ball(m, (0, 0, up + 2.85), 0.45, M['gold'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
