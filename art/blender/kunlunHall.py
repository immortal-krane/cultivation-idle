"""The Elders' Hall of the fallen sect (docs/map-sheets/kunlun.md, number 2): about 14 m by 12 m and
14 m tall, beside the Stone Keep, its great door under a stone arch.

A stone ground storey with an arched doorway and a lacquered door shut in it, a red-framed upper
storey of pale wall, and a hipped roof of old green-grey tiles. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import kunlunfort as K
import frosthold as F


def build():
    m = kit.Model('kunlunHall')
    M = K.mats()
    base = 0.8
    m.box((-7.0, -6.0, 0), (7.0, 6.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -6.0, 4.0, 2, base, M['stone'], run=0.32, cheeks=M['stoneFlat'])
    z1 = base + 5.6
    way, spring = 1.8, base + 2.6
    for s in (-1, 1):
        lo, hi = sorted((s * way, s * 6.4))
        m.box((lo, -5.4, base), (hi, 5.4, z1), M['stone'], skip=('bottom',))
    F.arch(m, M, way, spring, z1, -5.4, -4.2)
    m.box((-way, -4.2, base), (way, 5.4, z1), M['stoneFlat'], skip=('bottom',))
    door = kit.decal('kunlunHallDoor', K.RED_DARK, P.door(K.RED_DARK, 2, 4, studs=True))
    P.panel(m, door, (0, -4.23, base + 1.9), 3.2, 3.8, depth=0.06)
    F.slits(m, 'kunlunHallSlit', 6.4, 5.4, (base + 3.2,))
    m.box((-6.6, -5.6, z1 - 0.35), (6.6, 5.6, z1), M['red']['X'])
    z2 = z1 + 3.6
    C.storey(m, M, 5.8, 4.8, z1, z2, name='kunlunHall', rail=True, windows=2)
    rise = 3.0
    eave = P.eave_for(z2, 4.8, 6.4, rise)
    P.roof(m, (7.4, 6.4), (3.6, 0), eave, eave + rise, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.5)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
