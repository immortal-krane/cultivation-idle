"""The east bastion of the fallen sect's castle (docs/map-sheets/kunlun.md, number 4): about 14 m by
12 m and 10 m tall, on the plateau's edge beside the falls.

A battered stone platform, a squat stone block with slit windows, a crenellated top with fallen
merlons, and a small watch hall of faded red on it under an old tiled roof. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import kunlunfort as K
import frosthold as F


def build():
    m = kit.Model('kunlunBastion')
    M = K.mats()
    foot = 2.2
    m.taper((0, 0), 0, foot, (14.0, 12.0), (13.2, 11.2), M['stone'], skip=('bottom',))
    top = 8.0
    m.box((-6.4, -5.4, foot), (6.4, 5.4, top), M['stone'], skip=('bottom',))
    F.slits(m, 'kunlunBastionSlit', 6.4, 5.4, (4.8,))
    K.ruined_battlement(m, M, 6.5, 5.5, top, missing=(2, 5, 9, 14, 15, 20))
    z = top + 0.5
    C.storey(m, M, 3.0, 2.4, z, z + 2.4, name='kunlunBastion', rail=False, windows=1)
    rise = 1.8
    eave = P.eave_for(z + 2.4, 2.4, 3.4, rise)
    P.roof(m, (4.2, 3.4), (2.2, 0), eave, eave + rise, M['tiles'], lift=0.45, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.2)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
