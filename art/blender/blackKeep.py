"""The Black Keep of Cinderforge (docs/map-sheets/ember-wastes.md, number 1): about 22 m square and
32 m tall, the Hundred Pills seat at the back of the fortress.

A battered black plinth, a great block of black stone with rows of lit windows and a fire-lit arched
door, battlements round its top and small roofed turrets at its corners; a narrower block above, more
battlements; then a storey of red pillars with fire behind them, a skirt roof glowing underneath, a
second lit storey and a pointed horned roof with a gilt finial. The front faces -Y.
"""
import kit
import parts as P
import emberfort as E
import redcity as C


def build():
    m = kit.Model('blackKeep')
    M = E.mats()
    plinth = 1.6
    m.taper((0, 0), 0, plinth, (22.0, 22.0), (21.0, 21.0), M['stone'], skip=('bottom',))
    P.steps(m, 0, -10.5, 5.0, 4, plinth, M['stone'], run=0.34, cheeks=M['stoneFlat'])
    # The great block.
    b1 = 11.0
    m.box((-9.5, -9.5, plinth), (9.5, 9.5, b1), M['stone'], skip=('bottom',))
    m.box((-9.65, -9.65, b1 - 0.4), (9.65, 9.65, b1), M['stoneFlat'])
    door = kit.decal('blackKeepDoor', E.EMBER, P.door(E.EMBER_DEEP, 2, 4, studs=True))
    P.panel(m, door, (0, -9.53, plinth + 2.3), 3.2, 4.6, depth=0.09)
    E.windows(m, 'blackKeepLow', 9.5, 9.5, 6.0, 0.8, 1.6, along=(-0.66, -0.33, 0.33, 0.66))
    E.windows(m, 'blackKeepLow2', 9.5, 9.5, 9.0, 0.7, 1.3, along=(-0.75, -0.25, 0.25, 0.75))
    E.battlement(m, M, 9.5, 9.5, b1)
    # A small turret at each corner of the great block, roofed and lit.
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * 8.0, sy * 8.0
            m.box((cx - 1.6, cy - 1.6, b1), (cx + 1.6, cy + 1.6, b1 + 2.6), M['stone'])
            P.panel(m, E.window('blackKeepTurret'), (cx, cy + sy * 1.63, b1 + 1.4), 0.6, 1.0, face=0 if sy < 0 else 180)
            P.roof(m, (2.3, 2.3), (0.2, 0.2), b1 + 2.45, b1 + 4.1, M['tiles'], at=(cx, cy), lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=0.9)
    # The narrower block above.
    b2 = b1 + 7.0
    m.box((-7.0, -7.0, b1), (7.0, 7.0, b2), M['stone'], skip=('bottom',))
    E.windows(m, 'blackKeepMid', 7.0, 7.0, b1 + 3.8, 0.9, 2.0, along=(-0.5, 0, 0.5))
    E.battlement(m, M, 7.0, 7.0, b2)
    # The lit storeys and the roofs.
    z0 = b2 + 0.2
    E.lit_storey(m, M, 5.6, 5.6, z0, z0 + 3.8, 'blackKeepHall')
    top = z0 + 3.8
    C.skirt(m, M, 7.8, 4.2, top, rise=1.2, horn=1.5)
    z1 = top + 1.2
    E.lit_storey(m, M, 4.2, 4.2, z1, z1 + 2.8, 'blackKeepTop')
    C.cap(m, M, 4.2, 6.2, z1 + 2.8, 3.0, horn=1.9, finial=2.0)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
