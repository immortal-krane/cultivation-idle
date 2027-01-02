"""Two more ways to live in the houses that are deeper than wide (rooms.py `home` has the first): the lands' commonest, resCommonI and resCommonF, showed one arrangement
down a whole row. The outside, the door and the windows are the same; only what stands inside differs.

`elders`: an old couple. They sleep on the door's side, off the hall; the kitchen is on the other. In the hall a low table on a mat to kneel at, and herbs drying.
`kin`:    a large family. One wall is left out: the stove stands in the hall itself, a long table before it, and everybody sleeps behind the one wall there is.
s is the door's side of the house, as in rooms.py."""
import kits
import rooms as R
from furniture import (altar, bed, books, cabinet, chest, lamp, lamp_stand, pot, rack, rug, stove, table, tea_things, vat)


def _shell(spec, sockets, r):
    X, y0, y1 = spec['w'] / 2 - R.IN, -spec['d'] / 2 + R.IN, spec['d'] / 2 - R.IN
    z = sockets['storeys'][0]
    top, dx = z + kits.STOREY, sockets['doors'][0]['x']
    R.floor(r, -X, X, y0, y1, z, 'wood' if spec['wealth'] else 'earth')
    R.ceiling(r, -X, X, y0, y1, top - 0.02)
    return X, y0, y1, z, top, dx, 1 if dx >= 0 else -1


def elders(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx, s = _shell(spec, sockets, r)
    middle = abs(dx) < 0.5
    yp = y0 + (y1 - y0) * 0.5
    xs = 0.35 * s if not middle else 0.1 * s
    bd = dx if not middle else s * 1.0       # to the bed, on the door's side
    kd = xs - s * 0.95                       # to the kitchen
    R.wall(r, -X, X, yp - 0.05, yp + 0.05, z, top - 0.02, [(kd, 0.95), (bd, 1.0)], plaster)
    R.wall(r, xs - 0.05, xs + 0.05, yp, y1, z, top - 0.02, [], plaster)
    come = [(dx, y0 + 0.5)]
    way = come + [(dx, yp - 0.75)]
    # the hall: a mat with a low table, away from the door
    tx, ty = -s * (X - 1.55), y0 + (yp - y0) * 0.5
    lamp(r, tx, ty, top - 0.2, drop=0.6, reach=6.5)
    rug(r, r.at(tx, ty, z + 0.016), 2.2, 2.2, cloth='kitCloth5d6b55')
    T = r.at(tx, ty, z)
    table(r, T, w=0.95, d=0.95, seats=4, only=(0, 3 if s > 0 else 2), woods=r.dark, sitters=[(0, come + [(dx, ty - 1.2), (tx, ty - 1.3)]), (3 if s > 0 else 2, come + [(dx, ty)])])
    tea_things(r, T, cups=2)
    rack(r, r.at(-s * (X - 0.22), ty, z, 90 * s), 1.4, 'herbs', h=0.95, levels=2)  # low: there is a window over it
    altar(r, r.at(tx, y0 + 0.28, z, 180))
    books(r, r.at(s * (X - 0.2), yp - 1.0, z, -90 * s), w=0.9) if X - abs(dx) > 1.0 else None
    pot(r, r.at(s * (X - 0.3), y0 + 0.35, z))
    # the kitchen, on the far side
    kx, wide = (xs - s * X) / 2, X - abs(xs) if xs * s < 0 else X + abs(xs)
    kw = way + [(kd, yp - 0.75), (kd, yp + 0.8), (kd, y1 - 1.5)]
    stove(r, r.at(xs - s * 0.95, y1 - 0.45, z), w=1.2, logs=-s, way=kw)
    rack(r, r.at(-s * (X - 0.24), (yp + y1) / 2 + 0.2, z, 90 * s), 1.2, 'pottery', h=1.7, levels=3)
    vat(r, r.at(-s * (X - 0.38), y1 - 0.38, z), 0.9)
    lamp(r, kx, yp + 1.5, top - 0.2, drop=0.45, reach=4.5)
    # and where they sleep
    bw = way + [(bd, yp - 0.75), (bd, yp + 0.8)]
    bed(r, r.at(xs + s * 0.85, y1 - 1.06, z), w=1.35, cloth='kitCloth5d6b55', way=bw, both=True, canopy=spec['wealth'] > 0)
    if X - abs(xs) > 3.2:
        cabinet(r, r.at(s * (X - 0.28), y1 - 0.75, z, -90 * s))
    chest(r, r.at(s * (X - 0.28), yp + 1.2, z, -90 * s), w=0.8) if X > 3.6 else None  # in the narrow house it stood in the way to the bed's far side
    lamp_stand(r, r.at(xs + s * 1.72, y1 - 0.25, z))


def kin(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx, s = _shell(spec, sockets, r)
    middle = abs(dx) < 0.5
    yp = y0 + (y1 - y0) * 0.6
    gd = -s * (X - 1.0)  # the one doorway, on the far side: past the table and round
    R.wall(r, -X, X, yp - 0.05, yp + 0.05, z, top - 0.02, [(gd, 0.95)], plaster)
    come = [(dx, y0 + 0.5)]
    ly = y0 + (yp - y0) * 0.42
    # the stove against the wall there is, on the door's side, with its wood; the long table on the other
    sx = s * (X - 1.15) if not middle else s * (X - 1.3)
    stove(r, r.at(sx, yp - 0.5, z), w=1.5, logs=s, way=come + [(sx, ly)])
    pot(r, r.at(s * (X - 0.3), y0 + 0.35, z))
    rack(r, r.at(s * (X - 0.24), ly - 0.1, z, -90 * s), 1.1, 'pottery', h=1.7, levels=3) if X - abs(dx) > 1.0 else None
    tx = -s * (X - 1.25)
    ty = ly + (0.15 if spec['name'].startswith('resCommonI') else 0)  # in the narrow house the near stool stood 0.63 m from the front wall, and a body is 0.70 m wide
    T = r.at(tx, ty, z)
    lamp(r, tx, ty, top - 0.2, drop=0.55, reach=6.5)
    lamp(r, sx, ly, top - 0.2, drop=0.4, reach=4.5)
    table(r, T, w=0.9, d=1.5, seats=4, only=(0, 3 if s > 0 else 2, 1), sitters=[(0, come + [(dx, ty - 1.4), (tx, ty - 1.6)]), (3 if s > 0 else 2, come + [(dx, ty)])])
    tea_things(r, T, cups=4)
    altar(r, r.at((gd + sx - s * 0.25) / 2, yp - 0.28, z))  # against the wall between the doorway and the stove
    # behind: beds side by side under the back wall, all their heads to it
    bw = come + [(dx, ly), ((dx + gd) / 2, yp - 0.55), (gd, yp - 0.55), (gd, yp + 0.6)]
    n = 3 if X > 3.4 else 2
    if n == 3:
        bed(r, r.at(-s * (X - 0.75), y1 - 1.06, z), w=1.35, way=bw, both=True, canopy=spec['wealth'] > 0)
        bed(r, r.at(s * 0.2, y1 - 1.06, z), w=0.95, cloth='kitCloth8f6a4a', way=bw)
        bed(r, r.at(s * (X - 1.35), y1 - 1.06, z), w=0.95, cloth='kitCloth5d6b55', way=bw)
        chest(r, r.at(s * (X - 0.3), y1 - 1.0, z, -90 * s), w=0.85)
    else:
        bed(r, r.at(-s * (X - 0.75), y1 - 1.06, z), w=1.35, way=bw, both=True, canopy=spec['wealth'] > 0)
        bed(r, r.at(s * (X - 1.25), y1 - 1.06, z), w=0.95, cloth='kitCloth8f6a4a', way=bw)
        chest(r, r.at(s * (X - 0.3), y1 - 1.3, z, -90 * s), w=0.85)
    lamp_stand(r, r.at(-s * (X - 1.65), y1 - 0.25, z))
    lamp(r, 0.0, yp + 0.9, top - 0.2, drop=0.4, reach=4.5)


PLANS = {'elders': elders, 'kin': kin}
