"""The roadside inn one can go into (rooms.py has the other open buildings): the web game's inn (art/blender/inn.py), part
for part, with a doorway, an upper floor and a stair; and inside it a common room with the keeper's counter and, up the
stair, a gallery past three guest rooms.
"""
from mathutils import Matrix

import kit
import kits
import parts as P
import rooms as R  # it imports this file in turn: nothing of it is used until a room is built
from furniture import (Room, bed, chest, lamp, mat, pot, rack, shift, stores, stove, table, tea_things, wares, wood)

IN = 0.2
K = 1.19  # the size it mostly stands at in the city
FLAT = kit.rot_z(-90)  # the stair climbs along the back wall: the stair's own frame (R.stair), its climb turned to +x


def along_x(boxes):
    """Boxes given in the stair's frame, as they stand."""
    return [((lo[1], -hi[0], lo[2]), (hi[1], -lo[0], hi[2]), *(['rampx'] if rest else [])) for lo, hi, *rest in boxes]


class Turned:
    """Whatever is added to a model meanwhile is given in the stair's frame."""

    def __init__(self, m):
        self.m = m

    def __enter__(self):
        add = type(self.m).add
        self.m.add = lambda v, f, what, *a, M=None, **k: add(self.m, v, f, what, *a, M=FLAT @ M if M else FLAT, **k)

    def __exit__(self, *_):
        del self.m.add


def frame():
    x, y0, y1, fl, mid, top = (v * K for v in (5.0, -1.4, 3.0, 0.45, 3.5, 6.1))
    return x, y0, y1, fl, mid, top, (-(y1 - IN), -(y1 - IN) + 1.2, 0.6, 4.8)


def inn(spec, lod=0):
    x, y0, y1, fl, mid, top, well = frame()
    porch, cy, reach, rise = -3.5 * K, (y0 + y1) / 2, 3.2 * K, 1.75 * K
    m = kit.Model(spec['name'] + ('' if lod == 0 else f'_LOD{lod}'))
    look = kits.Look(1)
    roofs = look.roof(1)
    red, brown, dado, dark = wood(P.RED), wood(P.WOOD), look.stone_dark, mat('flat7b786f')
    m.box((-5.7 * K, -4.3 * K, 0), (5.7 * K, 3.4 * K, fl), look.stone, skip=('bottom',))
    eave = P.eave_for(top, (y1 - y0) / 2, reach, rise)
    if lod == 2:
        m.box((-x, y0, fl), (x, y1, top), look.wall, skip=('bottom',))
        for rx, ya, yr, yb, za, zb in ((5.8 * K, cy - reach, cy, cy + reach, eave, eave + rise), (5.7 * K, y0 - 2.9 * K, y0, None, mid - 0.2 * K, mid + 0.55 * K)):
            v, f = [(-rx, ya, za), (rx, ya, za), (rx, yr, zb), (-rx, yr, zb)], [(0, 1, 2, 3)]
            if yb is not None:
                v, f = v + [(-rx, yb, za), (rx, yb, za)], f + [(3, 2, 5, 4)]
            m.add(v, f, roofs['tile'], smooth=False, hint=(0, 0, 1))
            m.add(v, f, roofs['under'], smooth=False, hint=(0, 0, -1))
        return m
    m.windows = []
    P.steps(m, 0, -4.3 * K, 2.6 * K, 2, fl, look.stone, run=0.34 * K, cheeks=dark)
    posts_x, dw, dh = (-1.7 * K, 1.7 * K), 2.1 * K, 2.5 * K
    P.shell(m, -x, x, y0, y1, fl, mid, look.wall, brown, post=0.15 * K, round_posts=False, posts_x=posts_x, doorway=(0, dw, dh))
    P.shell(m, -x, x, y0, y1, mid, top, look.wall, brown, post=0.15 * K, round_posts=False, rail=mid + 0.75 * K, sill=False, posts_x=posts_x)
    for a, b in ((-x + 0.05, -dw / 2 - 0.12), (dw / 2 + 0.12, x - 0.05)):
        m.box((a, y0 - 0.03, fl), (b, y0 + 0.1, fl + 0.9 * K), dado, skip=('bottom',))
    for sx in (-1, 1):
        m.box((sx * x - 0.1, y0, fl), (sx * x + 0.1, y1, fl + 0.9 * K), dado, skip=('bottom',))
        m.box((sx * (dw / 2 + 0.06) - 0.06, y0 - 0.08, fl), (sx * (dw / 2 + 0.06) + 0.06, y0 + 0.14, fl + dh), brown['Z'])
    m.box((-dw / 2 - 0.12, y0 - 0.08, fl + dh), (dw / 2 + 0.12, y0 + 0.2, fl + dh + 0.16), brown['X'])

    def window(centre, w, h):
        P.panel(m, look.window, centre, w, h)
        m.windows.append([round(v, 3) for v in (*centre, w, h, 0)])

    for sx in (-1, 1):
        window((sx * 3.3 * K, y0 - 0.03, fl + 1.75 * K), 2.3 * K, 1.15 * K)
    for cx in (-3.3, 0, 3.3):
        window((cx * K, y0 - 0.03, mid + 1.55 * K), 2.6 * K, 1.05 * K)
    pillars = (-5.0, -3.0, -1.15, 1.15, 3.0, 5.0)
    for px in pillars:
        m.lathe([(0, fl), (0.16 * K, fl), (0.16 * K, mid - 0.2 * K), (0, mid - 0.2 * K)], red['Z'], n=10, sharp_rings=True,
                M=Matrix.Translation((px * K, porch, 0)))
        P.foot(m, px * K, porch, fl - 0.01, dark, size=0.2 * K, height=0.22 * K)
    m.box((-x - 0.3, porch - 0.12, mid - 0.42 * K), (x + 0.3, porch + 0.12, mid - 0.18 * K), brown['X'])
    for sx in (-1, 1):
        m.box((sx * x - 0.1, porch, mid - 0.4 * K), (sx * x + 0.1, y0, mid - 0.2 * K), brown['Y'])
    tiles = dict(cover='courses', courses=1, lapped=False)
    P.roof(m, (5.7 * K, 2.9 * K), (5.7 * K, 0), mid - 0.2 * K, mid + 0.55 * K, roofs, sides='F', at=(0, y0), lift=0.14 * K, **tiles)
    P.panel(m, look.sign, (0, porch - 0.12, mid - 0.75 * K), 2.6 * K, 0.85 * K, depth=0.08, back=True)
    for sx in (-1, 1):
        P.lantern(m, (sx * 2.05 * K, porch, mid - 0.42 * K), r=0.3 * K)
    under = P.roof(m, (5.8 * K, reach), (5.8 * K, 0), eave, eave + rise, roofs, sides='FB', at=(0, cy), lift=0.16 * K, **tiles)
    for sx in (-1, 1):
        P.gable(m, sx * x, (y1 - y0) / 2, top - 0.02, under, look.wall, wood=brown, face=sx, M=Matrix.Translation((0, cy, 0)))
    floors = along_x(R.floor_cols(-y1, -y0, -x, x, mid - 0.2, mid, well))  # the floor between, with the stair's opening
    for lo, hi in floors:
        m.box(lo, hi, brown['X'])

    t, a = IN, dw / 2
    cols = [((-5.7 * K, -4.3 * K, 0), (5.7 * K, 3.4 * K, fl)),
            ((-x, y1 - t, fl), (x, y1, top)), ((-x, y0, fl), (-x + t, y1, top)), ((x - t, y0, fl), (x, y1, top)),
            ((-x, y0, fl), (-a, y0 + t, top)), ((a, y0, fl), (x, y0 + t, top)), ((-a, y0, fl + dh), (a, y0 + t, top)),
            ((-x, y0, top - 0.05), (x, y1, top + 0.3))]
    cols += [((px * K - 0.2, porch - 0.2, fl), (px * K + 0.2, porch + 0.2, mid - 0.2)) for px in pillars]
    cols += [((-1.3 * K, -(4.3 + (i + 1) * 0.34) * K, 0), (1.3 * K, -(4.3 + i * 0.34) * K, fl - (i + 1) * fl / 3)) for i in range(2)]
    cols += floors + along_x(R.stair_cols(*well, fl, mid) + R.rail_cols(well, mid))
    door = {'x': 0.0, 'y': round(y0, 3), 'z': round(fl, 3), 'w': round(dw, 3), 'h': round(dh, 3)}
    within = dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), (round(v, 3) for v in (-x, y0, fl, x, y1, top))))
    return m, {'cols': cols, 'doors': [door], 'storeys': [fl, mid], 'windows': m.windows, 'roofTop': round(eave + rise, 3), 'within': [within]}


def inn_room(spec):
    x, y0, y1, fl, mid, top, well = frame()
    r = Room(spec['name'], spec['seed'])
    R.windows(r, inn(dict(spec, name=spec['name'] + 'x'), 1)[1], kits.Look(1))
    X, Yf, Yb, plaster = x - IN, y0 + IN, y1 - IN, mat('flate6dfcd')
    R.floor(r, -X, X, Yf, Yb, fl)
    for k in range(1, 4):
        y = Yf + (Yb - 1.1 - Yf) * k / 3
        r.m.box((-X, y - 0.08, mid - 0.4), (X, y + 0.08, mid - 0.2), r.dark['X'])
    way = [(0, y0 - 0.6), (0, y0 + 1.0)]
    cx, cw = -3.4, 3.6
    M = r.at(cx, Yb - 1.75, fl)
    r.m.box((-cw / 2, -0.3, 0), (cw / 2, 0.3, 0.94), mat('planked7d6145_0.34'), M=M, skip=('bottom',))
    r.m.box((-cw / 2 - 0.06, -0.36, 0.94), (cw / 2 + 0.06, 0.36, 1.0), r.red['X'], M=M)
    r.solid(M, (-cw / 2, -0.33, 0), (cw / 2, 0.33, 1.0))
    wares(r, M, -1.5, 0.2, 0.05, 1.0, 'pottery', room=0.4)
    tea_things(r, shift(M, 1.0, 0.05), h=1.0, cups=3)
    for a in (-1.45, 0, 1.45):
        rack(r, r.at(cx + a, Yb - 0.24, fl), 1.35, 'pottery' if a else 'mixed', h=2.3, levels=5)
    r.spot('keep', r.at(0, 0, fl), cx + 0.4, Yb - 0.85, 0, way=way + [(-0.6, 1.0), (-0.9, Yb - 0.85)], look='host')
    for tx, sit in ((-4.15, (0,)), (-2.0, (0, 1)), (2.1, (0, 1)), (4.3, (1,))):
        right = tx < 0  # the counter's side: narrower and nearer the window, so that one gets between its stools and the counter to the last seat
        T = r.at(tx, -0.3 if right else -0.2, fl)
        table(r, T, w=1.2, d=0.7 if right else 0.9, woods=r.dark, only=(0, 1), sitters=[(k, way + [(tx * 0.45, y0 + 1.0)]) for k in sit])
        tea_things(r, T, cups=3)
    for lx in (-3.2, 0, 3.2):
        lamp(r, lx, 0.3, mid - 0.2, reach=7.0, paper='#b8402e' if lx == 0 else '#efe2c0')
    pot(r, r.at(X - 0.35, Yf + 0.35, fl), 1.2)
    stores(r, r.at(3.6, Yb - 0.45, fl), w=1.6)
    stove(r, r.at(X - 0.45, 1.55, fl, -90), w=1.0, logs=-1, way=way + [(0, 1.35), (3.4, 1.35)])  # its kitchen: whoever stands at it may cook

    # Upstairs: the stair comes up along the back, and a gallery runs past three rooms.
    with Turned(r.m):
        R.stair(r, well, fl, mid)
    for lo, hi in along_x(R.floor_cols(-Yb, -Yf, -X, X, mid, mid, well)):
        if hi[1] - lo[1] > 0.1 and hi[0] - lo[0] > 0.1:
            R.floor(r, lo[0], hi[0], lo[1], hi[1], mid)
    R.ceiling(r, -X, X, Yf, Yb, top - 0.02)
    yq, t2, gaps = Yb - 2.3, top - 0.02, (-2.6, 1.1, 2.6)
    R.wall(r, -X, X, yq - 0.05, yq + 0.05, mid, t2, [(g, 0.95) for g in gaps], plaster)
    for px in (-1.9, 1.9):
        R.wall(r, px - 0.05, px + 0.05, Yf, yq, mid, t2, [], plaster)
    up = way + [(0, Yb - 0.6), (well[2], Yb - 0.5)]
    for k, (head, out) in enumerate(((-X, -1), (-1.85, -1), (X, 1))):
        bed(r, r.at(head - out * 1.06, Yf + 0.72, mid, -90 * out), w=1.2, way=up, both=k == 1, cloth=('kitCloth5f6e7a', 'kitCloth8f6a4a', 'kitCloth5d6b55')[k])
        T = r.at(gaps[k] + (0.35 if k < 2 else -0.35), Yf + 0.45, mid)
        table(r, T, w=0.7, d=0.6, only=(1,))
        tea_things(r, T, cups=2)
        if k != 1:
            chest(r, r.at(head - out * 0.3, yq - 0.6, mid, -90 * out), w=0.8)
        lamp(r, gaps[k] * (0.55 if k == 1 else 1.3), Yf + 1.6, top, reach=4.5)
    chest(r, r.at(-4.4, Yb - 0.3, mid))
    pot(r, r.at(-X + 0.4, Yb - 0.4, mid), 1.2)
    lamp(r, -1.2, Yb - 0.9, top, reach=5.5)
    return r
