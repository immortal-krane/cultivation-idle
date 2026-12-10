"""A Star Hall, either side of the Gate of Wailing (docs/map-sheets/soul-valley.md, 2 and 3): about
14 m by 7 m and 11 m tall, so the gate is seen between the two all the way up the valley.

A dusk-violet stone base and steps, pale walls in a dark plum frame, a skirt roof and an upper storey
under a near-black tiled roof, soul-light in its upper windows. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import soulvale as S


def build():
    m = kit.Model('starHall')
    M = S.mats()
    base = 0.8
    m.box((-7.0, -3.5, 0), (7.0, 3.5, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -3.5, 3.0, 2, base, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    C.storey(m, M, 6.2, 2.8, base, base + 3.8, door_w=2.0, name='starHallLow', rail=False, windows=2)
    top = base + 3.8
    P.roof(m, (7.4, 3.9), (5.6, 0.25), top, top + 1.1, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.2)
    C.storey(m, M, 4.6, 2.0, top + 0.6, top + 3.4, door_w=0, name='starHallHigh', rail=True, windows=2)
    for s in (-1, 1):
        m.box((s * 2.4 - 0.6, -2.05, top + 1.6), (s * 2.4 + 0.6, -2.0, top + 2.6), M['glow'])
    up = top + 3.4
    P.roof(m, (6.0, 3.2), (3.6, 0.25), up, up + 2.0, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.4)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
