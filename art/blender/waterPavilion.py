"""The water pavilion in Ninewells' pool (docs/map-sheets/mirage-sands.md, number 3): about 10 m by
8 m, on stilts at the water's edge, the boardwalk's branch running out to it. It takes in the wine
shop that stood by the lake.

A plank deck on posts, a low red rail round it, an open hall of red pillars with lattice screens at
its back, and a curved hip roof of green-blue glazed tiles. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import oasis as O


def build():
    m = kit.Model('waterPavilion')
    M = O.mats()
    deck = 1.4
    for x in (-4.6, -1.6, 1.6, 4.6):
        for y in (-3.6, 0, 3.6):
            m.box((x - 0.15, y - 0.15, 0), (x + 0.15, y + 0.15, deck), M['wood']['Z'], skip=('bottom',))
    m.box((-5.0, -4.0, deck), (5.0, 4.0, deck + 0.25), M['wood']['X'])
    for s in (-1, 1):
        m.box((-5.0, s * 3.95 - 0.05, deck + 0.85), (5.0, s * 3.95 + 0.05, deck + 0.95), M['red']['X'])
        m.box((s * 4.95 - 0.05, -4.0, deck + 0.85), (s * 4.95 + 0.05, 4.0, deck + 0.95), M['red']['Y'])
    z0 = deck + 0.25
    z1 = z0 + 3.4
    P.shell(m, -4.0, 4.0, -3.0, 3.0, z0, z1, M['plaster'], M['red'], open_sides='FLR', post=0.22, round_posts=True, posts_x=(-1.4, 1.4))
    rise = 2.4
    eave = P.eave_for(z1, 3.0, 4.6, rise)
    P.roof(m, (6.0, 4.6), (2.8, 0), eave, eave + rise, M['tiles'], lift=0.6, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.4)
    C.lanterns(m, [(sx * 5.4, -4.3) for sx in (-1, 1)], z1 - 0.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
