"""Kunlun Highlands' own: what a sword sect left on top of the plateau when it fell, its gate, its court, its bell and its
great hall, the cliff its disciples left their swords in, and the works of the quarry that now cuts stone below it.
Unity puts them out by the region's plan (Regions/kunlun.json).

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground.
"""
import math

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import sect
import country as C
import gathering as G
import frost
import redland as R
from soul import _begin as _start
from soul import _broken_post, _ring_at

HEWN, DRESSED, LINE = '#98958c', '#bdb7a8', '#57544e'  # the sect's pale stone, its mouldings, what is cut into it
SLATE, LACQUER, BRONZE = '#3d4a52', '#8f3328', '#8a6b3a'  # roofs; posts; a bell nobody has polished
OLD = '#7a6148'  # quarry timber


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame, look.tile = P.timber(LACQUER), SLATE
    return look, m, rnd


def _hewn():
    return P.stone(1.2, 0.55, hexcol=HEWN)


def _dressed():
    return P.flat(DRESSED, name='highDressed', bands=True)


def _works(hexcol=OLD):
    return P.timber(hexcol)


def _column(m, cols, rnd, x, y, z, h, r, lod, whole=True):
    """A round column on a square foot; whole ones keep their head, the others end where they broke."""
    n, at = 12 if lod == 0 else 7, Matrix.Translation((x, y, 0))
    m.box((x - r * 1.5, y - r * 1.5, z - 1.2), (x + r * 1.5, y + r * 1.5, z + 0.35), _dressed(), skip=('bottom',))
    m.lathe([(r * 1.2, z + 0.35), (r, z + 0.7), (r * 0.9, z + h)], _hewn(), n=n, smooth=lod == 0, M=at)
    if whole:
        m.box((x - r * 1.45, y - r * 1.45, z + h), (x + r * 1.45, y + r * 1.45, z + h + 0.5), _dressed())
    else:
        M = Matrix.Translation((x, y, z + h)) @ Matrix.Rotation(rnd.uniform(0.2, 0.45), 4, 'X') @ kit.rot_z(rnd.uniform(0, 360))
        m.lathe([(r * 0.95, -0.35), (r * 0.9, 0.12), (0, 0.2)], _hewn(), n=n, smooth=False, M=M)
    cols.append(((x - r * 1.5, y - r * 1.5, z - 1.2), (x + r * 1.5, y + r * 1.5, z + 0.35)))
    cols.append(((x - r, y - r, z), (x + r, y + r, z + h + (0.5 if whole else 0))))


def _drum(m, cols, rnd, x, y, z, r, long_, lod):
    """A length of a fallen column, lying where it rolled."""
    turn = rnd.uniform(0, 360)
    M = Matrix.Translation((x, y, z + r * 0.85)) @ kit.rot_z(turn) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -long_ / 2), (r, -long_ / 2), (r * 0.96, long_ / 2), (0, long_ / 2)], _hewn(), n=12 if lod == 0 else 7, smooth=False, M=M)
    c, s = abs(math.cos(math.radians(turn))), abs(math.sin(math.radians(turn)))
    if min(c, s) < 0.35:  # only where a box is a fair shape for it
        a, b = long_ / 2 * c + r * s, long_ / 2 * s + r * c
        cols.append(((x - a, y - b, z), (x + a, y + b, z + r * 1.7)))
    else:
        cols.append(((x - r * 1.3, y - r * 1.3, z), (x + r * 1.3, y + r * 1.3, z + r * 1.7)))


def fallen_gate(spec, lod=0):
    """The Gate of the Fallen Sect: two towers of pale stone either side of a road for ten abreast, and over it the lintel
    that broke. Half the roof stayed on the left tower. The name stone lies face up in the way, and everyone walks round it."""
    look, m, rnd = _begin(spec, lod)
    cols, stone, trim = [], _hewn(), _dressed()
    for s, h in ((-1, 15.0), (1, 11.2)):
        x = s * 9.6
        m.taper((x, 0), -2.0, 2.2, (8.4, 8.4), (7.4, 7.4), trim, skip=('bottom',))
        m.taper((x, 0), 2.2, h, (6.6, 6.6), (5.9, 5.9), stone, skip=('bottom',))
        m.box((x - 3.5, -3.5, 7.2), (x + 3.5, 3.5, 7.7), trim)
        cols += [((x - 4.0, -4.0, -2), (x + 4.0, 4.0, 2.2)), ((x - 3.3, -3.3, 2.2), (x + 3.3, 3.3, h))]
        if lod < 2:  # a sword cut the height of each tower, point down
            for y, face in ((-3.36, -1), (3.36, 1)):
                dark = P.flat(LINE, name='highLine')
                m.add([(x - 0.42, y * 1.012, 6.6), (x + 0.42, y * 1.012, 6.6), (x + 0.3, y * 1.025, 3.6), (x, y * 1.03, 2.7), (x - 0.3, y * 1.025, 3.6)], [(0, 1, 2, 3, 4)], dark, smooth=False, hint=(0, face, 0))
    m.box((-13.4, -3.7, 15.0), (-5.9, 3.7, 15.6), trim)
    L._hip(m, look, (-9.6, 0), (3.5, 3.5), 15.6, 1.5, 2.6, lod, lift=0.5, horn=1.3, plate=False)
    R._jagged(m, cols, rnd, (7.0, 0), (12.3, 0), 11.1, (2.4, 1.1, 2.0, 0.6), stone, t=5.0)
    # the lintel: a stub on the left, and the rest of it down on the right, one end still up on the tower's foot
    m.box((-6.6, -1.9, 10.4), (-2.6, 1.9, 13.2), stone)
    R._jagged(m, cols, rnd, (-2.6, 0), (-0.4, 0), 10.9, (2.2, 1.1, 0.3), stone, t=3.6)
    cols.append(((-6.6, -1.9, 10.4), (-2.6, 1.9, 13.2)))
    M = Matrix.Translation((6.2, -5.6, 1.5)) @ kit.rot_z(24) @ Matrix.Rotation(math.radians(13), 4, 'Y')
    m.box((-3.6, -1.5, -1.3), (3.6, 1.5, 1.3), stone, M=M)
    cols.append(((3.2, -7.8, -0.5), (9.2, -3.6, 2.2)))
    # the name stone, two of its characters whole
    N = Matrix.Translation((-1.4, -6.4, 0.28)) @ kit.rot_z(-11) @ Matrix.Rotation(math.radians(4), 4, 'X')
    m.box((-2.9, -1.25, -0.5), (2.9, 1.25, 0.28), trim, M=N)
    cols.append(((-4.3, -8.0, -0.3), (1.5, -4.8, 0.56)))
    if lod < 2:
        gold = G.dot('#8d7442')
        for k, whole in enumerate((1, 1, 0)):
            cx = -1.8 + 1.8 * k
            for a, b, c, d in ((-0.5, 0.42, 0.5, 0.54), (-0.06, -0.6, 0.06, 0.7), (-0.5, -0.1, 0.5, 0.0), (-0.45, -0.62, 0.45, -0.52))[:4 if whole else 2]:
                m.box((cx + a, b, 0.27), (cx + c, d, 0.31), gold, M=N)
        for s in (-1, 1):  # what hung from the towers
            x = s * 9.6
            m.box((x + s * 2.1 - 0.75, -3.66, 6.6), (x + s * 2.1 + 0.75, -3.4, 6.76), look.frame['X'])
            L._cloth(m, x + s * 2.1, -3.62, 6.6, 1.1, 3.6 if s < 0 else 1.9, 0, cloth='#8f3328')
    R._rubble(m, rnd, [(rnd.uniform(3, 13), rnd.choice((-1, 1)) * rnd.uniform(4.2, 6.5), rnd.uniform(0.7, 1.7)) for _ in range(12)], stone, lod)
    return L._out(m, cols, 19.5)


def westwind_bell(spec, lod=0):
    """The Westwind Bell: a bronze bell three men high in an arch that was one of many. Nothing strikes it. The wind comes
    up over the west cliff and it hums."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, trim = [], _hewn(), _dressed()
    A = type('Arch', (), {'face': stone, 'dressed': trim, 'dark': trim})
    top = 15.6
    for x in (-6.4, 6.4):
        R._solid(m, cols, (x - 2.3, -2.5, -2.0), (x + 2.3, 2.5, 1.3), trim, skip=('bottom',))
        R._solid(m, cols, (x - 1.8, -2.0, 1.3), (x + 1.8, 2.0, top), stone, skip=('bottom',))
        m.box((x - 2.05, -2.25, 8.2), (x + 2.05, 2.25, 8.75), trim)
    L._arch(m, A, 4.6, 9.2, top, -2.0, 2.0, lod)
    m.box((-8.5, -2.35, top), (8.5, 2.35, top + 0.7), trim)
    cols.append(((-8.3, -2.1, 13.8), (8.3, 2.1, top + 0.7)))
    R._jagged(m, cols, rnd, (-8.0, 0), (8.0, 0), top + 1.5, (0.4, 1.3, 2.6, 2.2, 2.9, 1.6, 0.5), stone, t=3.4)
    R._jagged(m, cols, rnd, (8.2, 0), (11.8, 0), 0.8, (8.2, 5.0, 2.6, 1.0), stone, t=2.6)  # where the next arch sprang
    bell, n = P.flat(BRONZE, name='highBronze', bands=True), 24 if lod == 0 else 12 if lod == 1 else 8
    z, r, h = 5.4, 2.1, 5.2
    m.lathe([(r * 0.9, z), (r, z), (r * 1.0, z + 0.35), (r * 0.86, z + 1.2), (r * 0.8, z + h * 0.7), (r * 0.66, z + h * 0.93), (r * 0.3, z + h), (0, z + h)], bell, n=n, smooth=True)
    m.lathe([(r * 0.9, z), (r * 0.74, z + h * 0.7), (0, z + h * 0.85)], G.dot('#2c322a'), n=n, smooth=True, hint=(0, 0, -1))
    if lod < 2:
        for zz, k in ((z + 1.5, 0.865), (z + 3.3, 0.82), (z + 3.6, 0.815)):
            _ring_at(m, (0, 0, zz), r * k, G.dot('#8c8a5e'), n=n)
    if lod == 0:
        for i in range(24):
            for j in range(2):
                a = 2 * math.pi * i / 24
                P.ball(m, (r * 0.82 * math.cos(a), r * 0.82 * math.sin(a), z + 2.1 + 0.55 * j), 0.1, bell, n=5, rings=3)
    for dx in (-0.35, 0.35):
        m.strut((dx, 0, z + h - 0.1), (dx * 0.6, 0, 13.9), 0.24, 0.24, P.flat('#37352f', name='highIron'))
    cols.append(((-r, -r, z), (r, r, z + h)))
    L._stair(m, L.Stones(True), 0, -2.6, 8.0, 0.36, lod, cols)
    m.box((-4.1, -2.6, -1.2), (4.1, 2.6, 0.36), trim, skip=('bottom',))
    cols.append(((-4.1, -2.6, -1.2), (4.1, 2.6, 0.36)))
    R._rubble(m, rnd, [(rnd.uniform(8.5, 12.5), rnd.uniform(-4, 4), rnd.uniform(0.6, 1.5)) for _ in range(9)], stone, lod)
    return L._out(m, cols, 19.5)


def court_of_the_round(spec, lod=0):
    """The sect's sword court: a floor of pale flags as broad as a threshing field, rings and eight directions cut in it, a
    ring of columns round it of which three still carry anything."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, trim, n = [], _hewn(), _dressed(), 48 if lod == 0 else 24 if lod == 1 else 14
    line = P.flat(LINE, name='highLine')
    r = 14.0
    for rr, z in ((r, 0.18), (r - 0.9, 0.36)):
        m.lathe([(rr, -1.8), (rr, z - 0.06), (rr - 0.06, z)], trim, n=n, smooth=False)
        m.lathe([(rr - 0.06, z), (0, z)], P.stone(1.4, 1.4, hexcol='#a9a497') if rr < r else trim, n=n, smooth=False, hint=(0, 0, 1))
        cols += sect._round_cols(rr, -1.8, z)
    for rr in (3.2, 3.6, 7.6, 11.6, 12.0):
        pts = [(rr + dx, 0.372) for dx in (0.11, 0)]
        m.lathe(pts, line, n=n, smooth=False, hint=(0, 0, 1))
    for k in range(8):
        M = kit.rot_z(45 * k)
        m.add([(-0.1, 3.7, 0.375), (0.1, 3.7, 0.375), (0.1, 11.5, 0.375), (-0.1, 11.5, 0.375)], [(0, 1, 2, 3)], line, smooth=False, M=M, hint=(0, 0, 1))
        if lod < 2:  # a blade between each two of them
            N = kit.rot_z(45 * k + 22.5)
            m.add([(0, 4.4, 0.375), (0.5, 5.6, 0.375), (0.16, 10.8, 0.375), (-0.16, 10.8, 0.375), (-0.5, 5.6, 0.375)], [(0, 1, 2, 3, 4)], line, smooth=False, M=N, hint=(0, 0, 1))
    m.lathe([(2.9, 0.374), (1.5, 0.374)], line, n=n, smooth=False, hint=(0, 0, 1))
    whole = {3, 4, 9}
    for k in range(12):
        a = math.radians(30 * k + 15)
        h = 6.2 if k in whole else rnd.uniform(0.9, 4.6)
        if abs(math.degrees(a) - 270) < 20:
            continue  # the way in
        _column(m, cols, rnd, (r + 1.6) * math.cos(a), (r + 1.6) * math.sin(a), 0, h, 0.62, lod, whole=k in whole)
    a, b = math.radians(105), math.radians(135)  # the beam two of them still hold
    pa, pb = [Vector(((r + 1.6) * math.cos(t), (r + 1.6) * math.sin(t), 6.95)) for t in (a, b)]
    over = (pb - pa).normalized() * 0.9
    m.strut(pa - over, pb + over, 1.1, 0.85, stone)
    for x, y, l in ((10.5, -8.6, 2.6), (-12.6, 4.2, 3.4), (6.4, 10.2, 2.2)):
        _drum(m, cols, rnd, x, y, 0.36 if math.hypot(x, y) < r else 0, 0.6, l, lod)
    return L._out(m, cols, 7.4)


def broken_hall(spec, lod=0):
    """The hall where the sword sect fell. Its platform and its stair are as they were built. Twenty columns stood on it; the
    roof of the west end still stands on eight of them, and the rest of it lies along the floor in one piece, ridge and all."""
    look, m, rnd = _begin(spec, lod)
    S, cols, stone, trim = L.Stones(True), [], _hewn(), _dressed()
    a, b, z = 21.0, 11.5, 3.2
    for da, zz in ((2.2, 1.6), (0.0, z)):
        m.box((-a - da, -b - da, -2.4), (a + da, b + da, zz), stone, skip=('bottom',))
        m.box((-a - da - 0.2, -b - da - 0.2, zz - 0.3), (a + da + 0.2, b + da + 0.2, zz), trim)
        cols.append(((-a - da, -b - da, -2.4), (a + da, b + da, zz)))
    frost._flight(m, S, cols, -b - 2.2, 0, 1.6, 9.0)
    frost._flight(m, S, cols, -b, 1.6, z, 9.0, rise=0.2, run=0.27)
    xs, ys = (-18.5, -11.1, -3.7, 3.7, 11.1, 18.5), (-9.0, -3.0, 3.0, 9.0)
    red = look.frame
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            if j in (1, 2) and 0 < i < 5:
                continue
            m.box((x - 0.8, y - 0.8, z), (x + 0.8, y + 0.8, z + 0.3), trim, skip=('bottom',))
            h = 7.2 if i <= 1 else rnd.uniform(1.0, 5.2)
            if h > 7:
                m.lathe([(0.5, z + 0.3), (0.46, z + h)], red['Z'], n=10 if lod == 0 else 6, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
            else:
                _broken_post(m, x, y, z + 0.3, h, red, rnd, lod)
            cols.append(((x - 0.6, y - 0.6, z), (x + 0.6, y + 0.6, z + h)))
    for y in ys:
        if y in (-9.0, 9.0):
            m.box((-19.4, y - 0.3, z + 6.7), (-9.6, y + 0.3, z + 7.3), red['X'])
    for x in (-18.5, -11.1):
        m.box((x - 0.28, -9.6, z + 6.75), (x + 0.28, 9.6, z + 7.25), red['Y'])
    P.roof(m, (6.0, 11.4), (4.6, 0), z + 7.2, z + 13.0, look.roof(1), sides='FBL', at=(-14.8, 0), lift=0.6 if lod < 2 else 0, cover='courses', courses=1, horns=lod < 2, horn=1.6, ornate=lod < 2)
    cols.append(((-20.6, -11.0, z + 7.2), (-9.0, 11.0, z + 8.4)))
    # the rest of the roof, down on the floor: its ridge unbroken, its slopes gone into the flags
    M = Matrix.Translation((6.2, 1.6, z + 0.1)) @ kit.rot_z(-7) @ Matrix.Rotation(math.radians(5), 4, 'Y')
    tile, under = look.roof(1), red['X']
    L2, wide, up = 10.5, 6.4, 3.1
    for s in (-1, 1):
        v = []
        for k in range(8):
            x = -L2 + 2 * L2 * k / 7
            v += [(x, s * (wide + 0.9 * math.sin(k * 2.1 + s)), -0.35), (x, 0, up)]
        m.add(v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(7)], tile['tile'], smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, s * 0.45, 0.9))))
        if lod < 2:  # the rows of cap tiles down it
            for k in range(22 if lod == 0 else 11):
                x = -L2 + 0.4 + (2 * L2 - 0.8) * k / (21 if lod == 0 else 10)
                p, q = M @ Vector((x, s * wide * 0.96, -0.12)), M @ Vector((x, 0, up + 0.08))
                m.strut(p, q, 0.2, 0.14, tile['cap'])
    for k in range(7):
        p, q = M @ Vector((-L2 + 3 * k, 0, up + 0.2)), M @ Vector((-L2 + 3 * (k + 1), 0, up + 0.2))
        m.strut(p, q, 0.5, 0.6, tile['cap'])
    m.add([tuple(M @ Vector(p)) for p in ((-L2, -wide, -0.4), (-L2, wide, -0.4), (-L2, 0, up))], [(0, 1, 2)], P.flat('#5b4a40', name='highDark'), smooth=False, hint=(-1, 0, 0))
    m.add([tuple(M @ Vector(p)) for p in ((L2, -wide, -0.4), (L2, wide, -0.4), (L2, 0, up))], [(0, 1, 2)], P.flat('#5b4a40', name='highDark'), smooth=False, hint=(1, 0, 0))
    for k in range(5):
        x = -8.4 + 4.2 * k
        c = M @ Vector((x, 0, 0))
        cols.append(((c.x - 2.2, c.y - 4.2, z), (c.x + 2.2, c.y + 4.2, z + 1.3)))
        cols.append(((c.x - 2.2, c.y - 1.6, z + 1.3), (c.x + 2.2, c.y + 1.6, z + 3.0)))
    R._jagged(m, cols, rnd, (-18.5, 9.6), (4.0, 9.6), z, (6.8, 6.9, 6.2, 4.6, 3.4, 2.4, 0.8), stone, t=0.7)
    R._jagged(m, cols, rnd, (-19.1, 9.4), (-19.1, -3.0), z, (6.8, 6.8, 5.9, 4.0), stone, t=0.7)
    if lod < 2:  # the founder's seat, under the part that stood, and a sword by it
        m.box((-16.6, 5.0, z), (-13.0, 8.6, z + 0.5), trim, skip=('bottom',))
        m.box((-15.8, 6.6, z + 0.5), (-13.8, 7.8, z + 1.25), red['X'])
        m.box((-15.8, 7.6, z + 1.25), (-13.8, 7.85, z + 3.2), red['X'])
        cols += [((-16.6, 5.0, z), (-13.0, 8.6, z + 0.5)), ((-15.8, 6.6, z), (-13.8, 7.85, z + 2.4))]
        sect._sword(m, (-12.6, 5.6, z - 0.1), 1.9, 7, 40, sect._steel(), P.flat('#6f6138', name='highHilt'))
    if lod == 0:
        t = G.dot('#34434b')
        for k in range(90):
            x, y = rnd.uniform(-6, 20), rnd.uniform(-11, 11)
            N = Matrix.Translation((x, y, z + 0.06)) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(rnd.uniform(-0.4, 0.4), 4, 'X')
            m.box((-0.24, -0.16, -0.03), (0.24, 0.16, 0.03), t, M=N)
    return L._out(m, cols, z + 14.6)


def lesser_hall(spec, lod=0):
    """One of the sect's lesser halls: a platform, its columns at every height they broke at, a back wall with a round window."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, trim, a, b, z = [], _hewn(), _dressed(), 8.6, 5.6, 0.9
    R._solid(m, cols, (-a, -b, -1.8), (a, b, z), stone, skip=('bottom',))
    m.box((-a - 0.15, -b - 0.15, z - 0.25), (a + 0.15, b + 0.15, z), trim)
    L._stair(m, L.Stones(True), 0, -b, 4.0, z, lod, cols)
    for i, x in enumerate((-7.2, -2.6, 2.6, 7.2)):
        _column(m, cols, rnd, x, -4.2, z, (5.2, 5.2, 2.3, 3.6)[i], 0.5, lod, whole=i < 2)
    m.box((-8.1, -4.75, z + 5.7), (-1.7, -3.65, z + 6.5), stone)
    cols.append(((-8.1, -4.75, z + 5.7), (-1.7, -3.65, z + 6.5)))
    R._jagged(m, cols, rnd, (-8.0, 4.8), (-1.6, 4.8), z, (5.8, 5.9, 5.4), stone, t=0.8)
    R._jagged(m, cols, rnd, (1.6, 4.8), (8.0, 4.8), z, (4.9, 3.2, 1.2), stone, t=0.8)
    for lo, hi in (((-1.65, 4.4, z), (1.65, 5.2, z + 1.2)), ((-1.65, 4.4, z + 4.4), (1.65, 5.2, z + 5.2))):
        R._solid(m, cols, lo, hi, stone)
    n = 20 if lod == 0 else 12
    for y, face in ((4.4, -1), (5.2, 1)):  # the round window's corners
        for qx in (-1, 1):
            for qz in (-1, 1):
                c = Vector((0, y, z + 2.8))
                arc = [c + Vector((qx * 1.6 * math.cos(t), 0, qz * 1.6 * math.sin(t))) for t in [math.pi / 2 * i / (n // 4) for i in range(n // 4 + 1)]]
                v = [c + Vector((qx * 1.65, 0, qz * 1.65))] + arc
                m.add([tuple(p) for p in v], [(0, i, i + 1) for i in range(1, len(arc))], stone, smooth=False, hint=(0, face, 0))
    _drum(m, cols, rnd, 4.6, -1.0, z, 0.48, 2.8, lod)
    R._rubble(m, rnd, [(rnd.uniform(0, 8), rnd.uniform(0.5, 4.0), rnd.uniform(0.5, 1.1)) for _ in range(8)], stone, lod)
    return L._out(m, cols, z + 7.0)


def sword_cliff(spec, lod=0):
    """The Sword-Planted Cliff: a face of bare rock with a hundred swords driven into it to the guard. Each disciple left one
    on the day they were told they would never be great. Some of them were wrong; those have a gap where the sword was."""
    _, m, rnd = _begin(spec, lod)
    cols, rock, n, rows = [], P.flat('#8b8982', name='highRock', bands=True), 17 if lod == 0 else 11 if lod == 1 else 7, 7 if lod == 0 else 5
    w, deep, top = 13.0, 4.2, 10.5
    odd = [[rnd.uniform(-0.5, 0.5) for _ in range(n + 1)] for _ in range(rows + 1)]
    crest = [top * (0.72 + 0.3 * math.sin(math.pi * (0.12 + 0.8 * i / n))) + rnd.uniform(-0.8, 0.8) for i in range(n + 1)]

    def face(i, j):
        t = j / rows
        return (-w + 2 * w * i / n, -deep + 1.5 * t + 1.3 * odd[j][i], -1.6 + (crest[i] + 1.6) * t)
    v = [face(i, j) for j in range(rows + 1) for i in range(n + 1)]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(rows) for i in range(n)]
    m.add(v, f, rock, smooth=False, hint=(0, -1, 0.2))
    up = [face(i, rows) for i in range(n + 1)]
    rim = [(p[0] * 0.96, deep * 0.7, p[2] * 0.62) for p in up]
    foot = [(p[0], deep + 1.2, -1.6) for p in up]
    m.add(up + rim + foot, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)] + [(n + 1 + i, n + 2 + i, 2 * n + 3 + i, 2 * n + 2 + i) for i in range(n)], rock, smooth=False, hint=lambda c: Vector((0, 0.5, 1)))
    for s, i in ((-1, 0), (1, n)):
        edge = [face(i, j) for j in range(rows + 1)] + [rim[i], foot[i]]
        m.add(edge, [tuple(range(len(edge)))], rock, smooth=False, hint=(s, 0, 0))
    cols += [((-w, -deep + 0.5, -1.6), (w, deep + 0.6, 5.0)), ((-w * 0.8, -deep + 1.6, 5.0), (w * 0.8, deep * 0.6, 8.0))]
    steel, hilt, grip, gap = P.flat('#9aa3a8', name='highSteel'), P.flat('#7d6a3c', name='highHilt'), P.flat('#4a2c28', name='highGrip'), G.dot('#26241f')
    for k in range(96 if lod == 0 else 44 if lod == 1 else 0):
        x, t = rnd.uniform(-w * 0.94, w * 0.94), rnd.uniform(0.2, 0.9)
        i, j = min(n - 1, int((x + w) / (2 * w) * n)), min(rows - 1, int(t * rows))
        p = (Vector(face(i, j)) + Vector(face(i + 1, j)) + Vector(face(i, j + 1)) + Vector(face(i + 1, j + 1))) / 4 + Vector((rnd.uniform(-0.4, 0.4), 0, rnd.uniform(-0.4, 0.4)))
        if p.z < 0.6:
            continue
        M = Matrix.Translation(p) @ kit.rot_z(rnd.uniform(-22, 22)) @ Matrix.Rotation(rnd.uniform(-0.35, 0.2), 4, 'X')
        if k % 13 == 5:
            m.box((-0.07, -0.16, -0.02), (0.07, 0.0, 0.03), gap, M=M)
            continue
        out, M = rnd.uniform(0.15, 0.75), M @ Matrix.Scale(1.7, 4)
        m.box((-0.045, -out - 0.3, -0.012), (0.045, 0.5, 0.012), steel, M=M)
        m.box((-0.15, -out - 0.36, -0.035), (0.15, -out - 0.3, 0.035), hilt, M=M)
        if lod == 0:
            m.box((-0.03, -out - 0.62, -0.03), (0.03, -out - 0.36, 0.03), grip, M=M)
            m.box((-0.05, -out - 0.68, -0.05), (0.05, -out - 0.62, 0.05), hilt, M=M)
    if lod < 2:
        for k in range(9):  # and some stood at its foot, by those who could not reach
            x = -9 + 2.3 * k + rnd.uniform(-0.6, 0.6)
            sect._sword(m, (x, -deep - 1.0 - rnd.uniform(0, 0.8), -0.25), rnd.uniform(1.1, 1.5), rnd.uniform(-12, 12), rnd.uniform(0, 180), steel, hilt)
    return L._out(m, cols, top + 0.8)


def first_step(spec, lod=0):
    """The First Step: one tread of a stair, as broad as a room and split across, with no second step above it. It is worn
    by one foot: a single print, heel and sole, on the slab it stood on, its toes toward the drop."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, trim = [], P.flat(HEWN, name='highStep', bands=True), _dressed()
    for s in (-1, 1):
        v = [(s * 0.12, -1.7, 0), (s * 3.4, -1.7, 0), (s * 3.4, 1.7, 0), (s * 0.42, 1.7, 0)]
        tilt = Matrix.Translation((s * 1.7, 0, 0)) @ Matrix.Rotation(s * 0.05, 4, 'Y') @ Matrix.Translation((-s * 1.7, 0, 0))
        lo, hi = [(x, y, -0.8) for x, y, _ in v], [(x * (0.985 if abs(x) > 1 else 1), y * 0.97, 0.62) for x, y, _ in v]
        mid = Vector((s * 1.8, 0, 0))
        m.add(lo + hi, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4, 5, 6, 7)], stone, smooth=False, M=tilt, hint=lambda c, o=mid: c - o)
        cols.append(((min(s * 0.15, s * 3.4), -1.7, -0.8), (max(s * 0.15, s * 3.4), 1.7, 0.62)))
    if lod < 2:  # the one footprint, a giant's: an outline drawn round a heel, a narrow waist and a sole, sunk dark with a pale worn lip
        half = [(0.0, -1.3), (0.2, -1.27), (0.36, -1.14), (0.44, -0.9), (0.43, -0.62), (0.34, -0.3), (0.27, 0.0), (0.27, 0.3), (0.32, 0.6), (0.31, 0.88), (0.2, 1.08), (0.0, 1.15)]
        line = half + [(-x * (0.8 if -0.5 < y < 0.5 else 1.0), y) for x, y in half[-2:0:-1]]  # the inner side cut in at the waist
        tilt = Matrix.Translation((1.7, 0, 0)) @ Matrix.Rotation(0.05, 4, 'Y') @ Matrix.Translation((-1.7, 0, 0)) @ Matrix.Translation((1.75, -0.12, 0)) @ kit.rot_z(-9)
        k = len(line)
        for grow, z, mat in ((1.0, 0.645, P.flat('#a9a59a', name='highWornLip')), (0.86, 0.65, P.flat('#6b6860', name='highWorn'))):
            m.add([(x * grow, y * (grow + 0.06 * (1 - grow)), z) for x, y in line] + [(0, 0, z)], [(i, (i + 1) % k, k) for i in range(k)], mat, smooth=False, M=tilt, hint=(0, 0, 1))
    for x, y, h in ((-4.6, 1.8, 2.2), (4.5, 2.1, 1.2)):
        _column(m, cols, rnd, x, y, 0, h, 0.42, lod, whole=False)
    if lod < 2:
        green = P.flat('#6f8a4e', name='highMoss')
        for k in range(7):
            m.lathe([(0.2, 0), (0.12, 0.09), (0, 0.12)], green, n=6, smooth=True, M=Matrix.Translation((rnd.uniform(-0.1, 0.3), -1.5 + 0.5 * k, 0.1)))
    return L._out(m, cols, 2.6)


def colonnade(spec, lod=0):
    """What is left of a covered way: six columns one side and four the other, a beam over three of them."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, trim = [], _hewn(), _dressed()
    m.box((-11.0, -2.9, -1.4), (11.0, 2.9, 0.16), trim, skip=('bottom',))
    cols.append(((-11.0, -2.9, -1.4), (11.0, 2.9, 0.16)))
    for y, tall in ((2.2, (5.0, 5.0, 5.0, 3.4, 1.4, 2.6)), (-2.2, (3.1, 5.0, 0.0, 1.8, 0.0, 4.2))):
        for x, h in zip((-9.6, -5.8, -2.0, 1.8, 5.6, 9.4), tall):
            if h:
                _column(m, cols, rnd, x, y, 0.16, h, 0.46, lod, whole=h == 5.0)
    m.box((-10.4, 1.65, 5.66), (-1.2, 2.75, 6.4), stone)
    cols.append(((-10.4, 1.65, 5.66), (-1.2, 2.75, 6.4)))
    for x, y, l in ((-1.0, -3.8, 3.0), (6.0, -0.6, 2.2)):
        _drum(m, cols, rnd, x, y, 0 if y < -2.9 else 0.16, 0.44, l, lod)
    return L._out(m, cols, 6.8)


def horn_gate(spec, lod=0):
    """The gate on the plateau's roads: two leaning stones with a ram's horns set on each, and a beam of cloth between. A road
    of six metres goes through."""
    _, m, rnd = _begin(spec, lod)
    cols, wood = [], P.timber(LACQUER)
    horn = P.flat('#b7a482', name='highHorn', bands=True)
    for s in (-1, 1):
        x = s * 4.4
        m.box((x - 1.0, -1.0, -1.5), (x + 1.0, 1.0, 0.5), _dressed(), skip=('bottom',))
        v = [(x + dx * k + s * lean, dy * k2, z) for z, k, k2, lean in ((0.5, 0.75, 0.7, 0.0), (5.6, 0.5, 0.5, -0.45)) for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        m.add(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4, 5, 6, 7)], _hewn(), smooth=False, hint=lambda c, o=x: Vector((c.x - o, c.y, 0.2 if c.z < 5 else 2)))
        cols += [((x - 1.0, -1.0, -1.5), (x + 1.0, 1.0, 0.5)), ((x - 0.8, -0.7, 0.5), (x + 0.8, 0.7, 5.6))]
        if lod < 2:
            for w in (-1, 1):  # the horns, curling out and down
                pts = []
                for k in range(10 if lod == 0 else 6):
                    t = k / (9 if lod == 0 else 5)
                    a = math.radians(80 - 290 * t)
                    r = 0.75 * (1 - 0.45 * t)
                    pts.append(Vector((x - s * 0.45 + w * (0.5 + r * math.cos(a) + 0.3 * t), -0.1 - 0.5 * t, 5.75 + r * math.sin(a))))
                for k in range(len(pts) - 1):
                    g = 0.36 * (1 - 0.8 * k / len(pts))
                    m.strut(pts[k], pts[k + 1], g, g, horn)
    m.box((-4.4, -0.16, 5.0), (4.4, 0.16, 5.34), wood['X'])
    cols.append(((-4.4, -0.2, 4.95), (4.4, 0.2, 5.4)))
    if lod < 2:
        for k in range(9):
            x = -3.6 + 0.9 * k
            L._cloth(m, x, -0.18, 5.0, 0.55, 0.9 + 0.35 * math.sin(k * 2.2), 0, cloth=('#8f3328', '#d6c49a', '#3d5f6b')[k % 3])
    return L._out(m, cols, 6.8)


def horn_post(spec, lod=0):
    """One small gatepost of Hornfold: a hewn stone as high as a man's chin, leaning a little, with one pair of ram's horns bound on its head."""
    _, m, rnd = _begin(spec, lod)
    horn = P.flat('#b7a482', name='highHorn', bands=True)
    m.box((-0.55, -0.55, -0.6), (0.55, 0.55, 0.22), _dressed(), skip=('bottom',))
    v = [(dx * k, dy * k2, z + 0.04 * dx * (z > 1)) for z, k, k2 in ((0.22, 0.42, 0.4), (1.3, 0.33, 0.31), (1.6, 0.2, 0.22)) for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.add(v, [(4 * j + i, 4 * j + (i + 1) % 4, 4 * j + 4 + (i + 1) % 4, 4 * j + 4 + i) for j in range(2) for i in range(4)] + [(8, 9, 10, 11)], _hewn(), smooth=False, hint=lambda c: Vector((c.x, c.y, 0.1 if c.z < 1.4 else 1)))
    if lod < 2:
        m.box((-0.25, -0.37, 1.36), (0.25, -0.14, 1.72), horn)  # the brow they grow from, in front of the stone's head
        n = 10 if lod == 0 else 6
        for w in (-1, 1):  # as on the great gate, curling out and down
            pts = []
            for k in range(n):
                t = k / (n - 1)
                a, r = math.radians(95 - 300 * t), 0.27 * (1 - 0.45 * t)
                pts.append(Vector((w * (0.22 + r * math.cos(a) + 0.14 * t), -0.27 - 0.2 * t, 1.4 + r * math.sin(a))))
            for k in range(n - 1):
                g = 0.17 * (1 - 0.8 * k / n)
                m.strut(pts[k], pts[k + 1], g, g, horn)
    return L._out(m, [((-0.55, -0.55, -0.6), (0.55, 0.55, 0.22)), ((-0.42, -0.4, 0.22), (0.42, 0.4, 1.6))], 1.7)


# -- the quarry -----------------------------------------------------------------------------------------------

def quarry_crane(spec, lod=0):
    """The quarry's crane: a mast on a turning foot, a long arm with a stone box for its balance, a block on its rope, and the
    tread wheel that two men walk in."""
    _, m, rnd = _begin(spec, lod)
    cols, wood, iron, rope = [], _works(), P.flat('#3b3a38', name='highIron'), P.flat('#a08a5e', name='highRope')
    for x, y, u, v in ((-2.4, 0, 2.4, 0), (0, -2.4, 0, 2.4)):
        m.strut((x, y, 0.2), (u, v, 0.2), 0.42, 0.4, wood['X' if y == 0 else 'Y'])
    cols += [((-2.5, -0.25, 0), (2.5, 0.25, 0.42)), ((-0.25, -2.5, 0), (0.25, 2.5, 0.42))]
    top = 8.2
    m.lathe([(0.34, 0.3), (0.26, top)], wood['Z'], n=10 if lod == 0 else 6, smooth=lod == 0)
    cols.append(((-0.34, -0.34, 0), (0.34, 0.34, top)))
    for x, y in ((-2.2, 0), (2.2, 0), (0, 2.2), (0, -2.2)):
        m.strut((x, y, 0.35), (x * 0.08, y * 0.08, 4.2), 0.2, 0.2, wood['Z'])
    far, near = Vector((0, -6.2, 10.4)), Vector((0, 3.4, 6.6))
    m.strut(near, far, 0.3, 0.36, wood['Y'])
    m.strut((0, 0, 4.6), near.lerp(far, 0.74), 0.2, 0.2, wood['Z'])
    P.crate(m, (-0.75, 2.7, 5.2), (0.75, 4.1, 6.5), wood['X'], wood['Z'])
    if lod < 2:
        for k in range(5):
            m.box((-0.6 + 0.25 * k, 2.85 + 0.2 * (k % 3), 6.45), (-0.3 + 0.25 * k, 3.3 + 0.2 * (k % 3), 6.75), P.flat(HEWN, name='highStep', bands=True))
    M = Matrix.Translation(far) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -0.1), (0.34, -0.1), (0.26, 0), (0.34, 0.1), (0, 0.1)], iron, n=10, smooth=False, M=M)
    hang = Vector((0, -6.5, 3.1))
    m.strut(far + Vector((0, -0.3, 0)), hang, 0.06, 0.06, rope)
    stone = P.flat(DRESSED, name='highDressed', bands=True)
    m.box((-0.9, -7.2, 1.4), (0.9, -5.8, 2.6), stone)
    cols.append(((-0.9, -7.2, 1.4), (0.9, -5.8, 2.6)))
    if lod < 2:
        for x in (-0.6, 0.6):
            m.box((x - 0.04, -7.24, 1.36), (x + 0.04, -5.76, 2.64), iron)
            m.strut((x, -6.5, 2.6), hang, 0.05, 0.05, rope)
    W = Matrix.Translation((2.9, 1.0, 1.75)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    for dx in (-0.55, 0.55):
        P.wheel(m, Matrix.Translation((dx, 0, 0)) @ W, 1.65, wood['X'], spokes=8 if lod < 2 else 4)
    if lod < 2:
        for k in range(18 if lod == 0 else 10):
            a = 2 * math.pi * k / (18 if lod == 0 else 10)
            c = Vector((2.9, 1.0 + 1.55 * math.cos(a), 1.75 + 1.55 * math.sin(a)))
            m.strut(c - Vector((0.55, 0, 0)), c + Vector((0.55, 0, 0)), 0.22, 0.05, wood['X'])
    m.strut((1.9, 1.0, 1.75), (3.9, 1.0, 1.75), 0.16, 0.16, wood['X'])
    for x in (2.05, 3.75):
        m.strut((x, 0.1, 0), (x, 1.0, 1.75), 0.14, 0.14, wood['Z'])
        m.strut((x, 1.9, 0), (x, 1.0, 1.75), 0.14, 0.14, wood['Z'])
    m.strut((2.9, 1.0, 3.3), (0.1, 0, 7.6), 0.05, 0.05, rope)
    cols.append(((2.0, -0.7, 0), (3.8, 2.7, 3.4)))
    return L._out(m, cols, 10.8)


def cut_blocks(spec, lod=0):
    """Blocks cut and waiting: squared, stacked, one on rollers with its ropes still on."""
    _, m, rnd = _begin(spec, lod)
    cols, pale, wood = [], (P.flat('#bdb9ad', name='highBlockA', bands=True), P.flat('#a9a598', name='highBlockB', bands=True)), _works()
    for k, (x, y, z, a, b, h) in enumerate(((-2.4, 1.2, 0, 1.2, 0.8, 1.2), (-2.6, -0.6, 0, 1.1, 0.8, 1.1), (-0.1, 1.3, 0, 1.0, 0.7, 1.2), (-2.3, 0.6, 1.2, 1.1, 0.8, 1.0), (2.3, 1.2, 0, 1.2, 0.9, 1.3), (-0.2, -0.5, 0, 0.9, 0.7, 0.8))):
        M = Matrix.Translation((x, y, 0)) @ kit.rot_z(rnd.uniform(-7, 7))
        m.box((-a, -b, z - (0.3 if z == 0 else 0)), (a, b, z + h), pale[k % 2], M=M, skip=('bottom',) if z == 0 else ())
        cols.append(((x - a, y - b, z - 0.3), (x + a, y + b, z + h)))
        if lod == 0:  # the wedge marks along one edge
            for q in range(5):
                m.box((-a + 0.3 + q * (2 * a - 0.6) / 4 - 0.05, -b - 0.012, z + h - 0.3), (-a + 0.3 + q * (2 * a - 0.6) / 4 + 0.05, -b + 0.02, z + h - 0.02), G.dot('#77736a'), M=M)
    for x in (1.2, 2.1, 3.0, 3.9):
        m.lathe([(0, -1.2), (0.16, -1.2), (0.16, 1.2), (0, 1.2)], wood['Y'], n=8, smooth=False, M=Matrix.Translation((x, -1.4, 0.16)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    m.box((1.2, -2.1, 0.32), (3.8, -0.7, 1.5), pale[0])
    cols.append(((1.0, -2.6, 0), (4.1, -0.3, 1.5)))
    if lod < 2:
        for x in (1.9, 3.1):
            m.box((x - 0.05, -2.14, 0.3), (x + 0.05, -0.66, 1.54), P.flat('#a08a5e', name='highRope'))
    return L._out(m, cols, 2.4)


def masons_shed(spec, lod=0):
    """Where the blocks are dressed: a plank roof on posts, a block half squared on its bench, hammers on a rail."""
    look, m, rnd = _begin(spec, lod)
    cols, wood, a, b, h = [], _works(), 5.2, 3.0, 3.1
    for x in (-a, 0, a):
        for y, hh in ((-b, h), (b, h - 0.5)):
            m.box((x - 0.14, y - 0.14, -0.6), (x + 0.14, y + 0.14, hh), wood['Z'])
            cols.append(((x - 0.16, y - 0.16, 0), (x + 0.16, y + 0.16, hh)))
    m.box((-a - 0.3, -b - 0.14, h - 0.1), (a + 0.3, -b + 0.14, h + 0.16), wood['X'])
    m.box((-a - 0.3, b - 0.14, h - 0.6), (a + 0.3, b + 0.14, h - 0.34), wood['X'])
    boards = P.planked('#8a7257', 0.3)
    v = [(x, y, z) for x in (-a - 0.7, a + 0.7) for y, z in ((-b - 0.9, h + 0.32), (b + 0.7, h - 0.5), (-b - 0.9, h + 0.22), (b + 0.7, h - 0.6))]
    m.add(v, [(0, 1, 5, 4), (2, 3, 7, 6), (0, 4, 6, 2), (1, 5, 7, 3), (0, 1, 3, 2), (4, 5, 7, 6)], boards, smooth=False, hint=lambda c: Vector((c.x * 0.05, c.y * 0.05, c.z - (h - 0.14 - 0.14 * c.y))))
    cols.append(((-a - 0.7, -b - 0.9, h - 0.6), (a + 0.7, b + 0.7, h + 0.3)))
    pale = P.flat('#bdb9ad', name='highBlockA', bands=True)
    for x, w, t in ((-3.0, 1.1, 0.8), (2.6, 1.0, 1.0)):
        m.box((x - w - 0.2, -0.7, 0), (x + w + 0.2, 0.7, 0.45), wood['X'])
        m.box((x - w, -0.6, 0.45), (x + w, 0.6, 0.45 + t), pale)
        cols.append(((x - w - 0.2, -0.7, 0), (x + w + 0.2, 0.7, 0.45 + t)))
    if lod < 2:
        iron = P.flat('#3b3a38', name='highIron')
        m.box((-a + 0.2, b - 0.2, 1.5), (a - 0.2, b - 0.1, 1.62), wood['X'])
        for k in range(8):
            x = -4.2 + 1.1 * k
            m.box((x - 0.03, b - 0.28, 0.9), (x + 0.03, b - 0.22, 1.7), wood['Z'])
            m.box((x - 0.16, b - 0.32, 1.6), (x + 0.16, b - 0.18, 1.74), iron)
        for k in range(24 if lod == 0 else 8):  # chips
            x, y, s = rnd.uniform(-a, a), rnd.uniform(-b, b), rnd.uniform(0.06, 0.2)
            m.box((x - s, y - s * 0.7, 0), (x + s, y + s * 0.7, s * 0.6), pale)
    return L._out(m, cols, h + 0.5)


def pale_arch(spec, lod=0):
    """An arch of the sect's covered ways, on its own on the grass."""
    sand, worn = R.SANDSTONE, R.WORN
    try:
        R.SANDSTONE, R.WORN, R._worn, was = HEWN, DRESSED, _dressed, R._worn
        return R.red_arch(spec, lod)
    finally:
        R.SANDSTONE, R.WORN, R._worn = sand, worn, was


BUILDINGS = [
    ('fallenGate', 29.0, 14.0, {'land': 'fallenGate'}),
    ('westwindBell', 25.0, 9.0, {'land': 'westwindBell'}),
    ('swordCourt', 34.0, 34.0, {'land': 'swordCourt'}),
    ('brokenHall', 47.0, 33.0, {'land': 'brokenHall'}),
    ('lesserHall', 18.0, 14.0, {'land': 'lesserHall'}),
    ('swordCliff', 27.0, 12.0, {'land': 'swordCliff'}),
    ('firstStep', 11.0, 6.0, {'land': 'firstStep'}),
    ('colonnade', 22.0, 8.0, {'land': 'colonnade'}),
    ('paleArch', 11.0, 5.0, {'land': 'paleArch'}),
    ('paleArches', 18.0, 5.0, {'land': 'paleArch', 'two': True}),
    ('hornGate', 11.0, 3.0, {'land': 'hornGate'}),
    ('hornPost', 1.2, 1.2, {'land': 'hornPost'}),
    ('quarryCrane', 8.0, 12.0, {'land': 'quarryCrane'}),
    ('cutBlocks', 8.5, 5.5, {'land': 'cutBlocks'}),
    ('masonsShed', 12.0, 8.0, {'land': 'masonsShed'}),
]
L.RECIPES.update({'fallenGate': fallen_gate, 'westwindBell': westwind_bell, 'swordCourt': court_of_the_round, 'brokenHall': broken_hall, 'lesserHall': lesser_hall,
                  'swordCliff': sword_cliff, 'firstStep': first_step, 'colonnade': colonnade, 'paleArch': pale_arch, 'hornGate': horn_gate, 'hornPost': horn_post,
                  'quarryCrane': quarry_crane, 'cutBlocks': cut_blocks, 'masonsShed': masons_shed})
