"""Red Dust City's Market Tower (docs/map-sheets/red-dust.md, number 3): about 10 m square and 17 m
tall, at the head of the square where the two main streets cross.

A battered stone base with a door, a broad storey of pale wall over it with a railed gallery round
it, a skirt roof, an open lookout with the market drum in it, and a pointed roof with a gilt finial.
The front faces -Y.
"""
import kit
import parts as P
import redcity as C


def build():
    m = kit.Model('marketTower')
    M = C.mats()
    base = 4.2
    m.taper((0, 0), 0, base, (10.0, 10.0), (9.4, 9.4), M['stone'], skip=('bottom',))
    m.box((-4.75, -4.75, base - 0.1), (4.75, 4.75, base + 0.2), M['stoneFlat'])
    P.panel(m, C.door('marketTowerGate'), (0, -4.92, 1.6), 2.4, 3.2, depth=0.09)
    # The gallery round the first storey: a rail along the base's edge on posts.
    z1 = base + 0.2
    C.storey(m, M, 3.9, 3.9, z1, z1 + 3.8, door_w=1.6, name='marketTower', rail=False)
    for s in (-1, 1):
        m.box((-4.6, s * 4.6 - 0.05, z1 + 0.8), (4.6, s * 4.6 + 0.05, z1 + 0.95), M['red']['X'])
        m.box((s * 4.6 - 0.05, -4.6, z1 + 0.8), (s * 4.6 + 0.05, 4.6, z1 + 0.95), M['red']['Y'])
        for t in (-4.6, -2.3, 0, 2.3, 4.6):
            m.box((t - 0.06, s * 4.6 - 0.06, z1), (t + 0.06, s * 4.6 + 0.06, z1 + 0.95), M['red']['Z'])
            m.box((s * 4.6 - 0.06, t - 0.06, z1), (s * 4.6 + 0.06, t + 0.06, z1 + 0.95), M['red']['Z'])
    top1 = z1 + 3.8
    C.skirt(m, M, 5.2, 3.0, top1)
    C.lanterns(m, [(sx * 4.8, sy * 4.8) for sx in (-1, 1) for sy in (-1, 1)], top1 - 0.9)
    z2 = top1 + 0.9
    # The lookout: open on every side, the drum on its stand in the middle.
    P.shell(m, -3.0, 3.0, -3.0, 3.0, z2, z2 + 3.0, None, M['red'], open_sides='FBLR', post=0.22, round_posts=False, rail=z2 + 0.9)
    m.box((-3.0, -3.0, z2 - 0.1), (3.0, 3.0, z2 + 0.05), M['dark']['X'])
    m.lathe([(0, z2 + 0.9), (0.9, z2 + 0.9), (1.05, z2 + 1.4), (0.9, z2 + 1.9), (0, z2 + 1.9)], M['lacquer'], n=14)
    m.box((-0.7, -0.1, z2), (0.7, 0.1, z2 + 0.9), M['dark']['X'])
    C.cap(m, M, 3.0, 4.4, z2 + 3.0, 2.6, finial=1.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
