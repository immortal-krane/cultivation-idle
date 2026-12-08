"""The fallen sect's pagoda tower (docs/map-sheets/kunlun.md, number 3): about 7 m square and 16 m
tall, east of the Stone Keep.

A stone foot, two storeys of pale wall in a faded red frame each under a skirt roof of old tiles,
and a pointed top roof with a gilt finial. The front faces -Y.
"""
import kit
import redcity as C
import kunlunfort as K


def build():
    m = kit.Model('kunlunPagoda')
    M = K.mats()
    foot = 1.6
    m.taper((0, 0), 0, foot, (7.0, 7.0), (6.4, 6.4), M['stone'], skip=('bottom',))
    z = foot
    C.storey(m, M, 2.9, 2.9, z, z + 3.6, door_w=1.6, name='kunlunPagoda', rail=False, windows=1)
    top = z + 3.6
    C.skirt(m, M, 4.2, 2.5, top, rise=1.0)
    z = top + 0.9
    C.storey(m, M, 2.5, 2.5, z, z + 3.0, name='kunlunPagodaUp', rail=True, windows=1)
    top = z + 3.0
    C.skirt(m, M, 3.8, 2.1, top, rise=0.9)
    z = top + 0.8
    C.storey(m, M, 2.1, 2.1, z, z + 2.4, name='kunlunPagodaTop', rail=True, windows=1)
    C.cap(m, M, 2.1, 3.4, z + 2.4, 2.2, horn=1.2, finial=1.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
