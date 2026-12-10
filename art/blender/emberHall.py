"""A hall of the Hundred Pills seat inside the Black Keep's court (docs/map-sheets/ember-wastes.md):
about 12 m by 8 m, the alchemy hall on one side of the court and the disciples' hall on the other.

A black stone ground storey with lit windows and a fire-lit door, a red-pillared upper storey with
fire behind it, and a hipped roof glowing orange underneath. The front faces -Y.
"""
import kit
import parts as P
import emberfort as E


def build():
    m = kit.Model('emberHall')
    M = E.mats()
    base = 0.6
    m.box((-6.0, -4.0, 0), (6.0, 4.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -4.0, 2.6, 2, base, M['stone'], run=0.3)
    z1 = base + 3.6
    m.box((-5.6, -3.6, base), (5.6, 3.6, z1), M['stone'], skip=('bottom',))
    door = kit.decal('emberHallDoor', E.EMBER, P.door(E.EMBER_DEEP, 2, 4, studs=True))
    P.panel(m, door, (0, -3.63, base + 1.4), 1.8, 2.6, depth=0.08)
    E.windows(m, 'emberHallLow', 5.6, 3.6, base + 1.9, 0.7, 1.1, along=(-0.66, 0.66))
    E.lit_storey(m, M, 4.8, 3.0, z1, z1 + 2.6, 'emberHallUp')
    top = z1 + 2.6
    rise = 2.2
    eave = P.eave_for(top, 3.0, 4.2, rise)
    P.roof(m, (6.4, 4.2), (3.4, 0), eave, eave + rise, M['tiles'], lift=0.45, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.2)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
