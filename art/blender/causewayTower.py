"""The causeway tower of the Southern Wilds (docs/map-sheets/southern-wilds.md, "Changed after your
notes"; first drawn as the stone tower on the rocks, 3): a square stone tower 6 m across and 11 m
tall at the end of the raised causeway, on a footing of rough rock, battlements round its top, a
plank door and arrow slits, a red cord tied round it under the battlements.

The front (its door) faces -Y.
"""
import kit
import parts as P


def build():
    m = kit.Model('causewayTower')
    stone = P.stone(0.7, 0.32, hexcol='#8c877c')
    rock = P.flat('#6f6a60', name='causewayRock', scale=3, depth=0.3)
    cap = P.flat('#77726a', name='causewayCap', scale=4, depth=0.1)
    red = P.flat('#a3281e', name='causewayCord', scale=5, depth=0.05)
    door = kit.decal('causewayDoor', '#4a3424', P.door('#4a3424', 2, 4, studs=True))
    slit = P.flat('#1d1a17', name='causewaySlit', scale=5, depth=0.02)
    # The footing of rough rock, a little wider than the tower.
    m.taper((0, 0), 0, 1.0, (7.2, 7.2), (6.4, 6.4), rock, skip=('bottom',))
    # The tower, narrowing a little as it rises.
    m.taper((0, 0), 1.0, 10.0, (6.0, 6.0), (5.6, 5.6), stone)
    # A string course, the battlements' walk and the merlons.
    m.box((-3.0, -3.0, 10.0), (3.0, 3.0, 10.35), cap)
    for i in range(4):
        for s in (-1, 1):
            t = -2.4 + i * 1.6
            m.box((t - 0.4, s * 2.95 - 0.3, 10.35), (t + 0.4, s * 2.95 + 0.3, 11.2), stone)
            m.box((s * 2.95 - 0.3, t - 0.4, 10.35), (s * 2.95 + 0.3, t + 0.4, 11.2), stone)
    # The red cord round it under the battlements.
    m.box((-2.88, -2.88, 9.2), (2.88, 2.88, 9.45), red)
    # The door, and arrow slits on every face.
    P.panel(m, door, (0, -2.98, 2.1), 1.4, 2.2, depth=0.08)
    for face, at in ((0, (0, -2.88)), (180, (0, 2.88)), (-90, (-2.88, 0)), (90, (2.88, 0))):
        for z in (5.0, 7.6):
            P.panel(m, slit, (at[0], at[1], z), 0.22, 1.0, face=face, depth=0.03)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
