"""The Azure Cloud Sword Sect's buildings, from the landmarks' parts (landmarks.py): grey tile in the outer sect, green
glaze in the inner sect and on the peaks, gold glaze over white stone at the summit. The halls are landmarks.great_hall
in those colours; here are the sect's own: dormitories, the scripture tower, the mountain gate, the gateways at the sky
bridges' ends, and what each peak is known for. The grand stair and the sky bridges are in sectspans.py.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import landmarks as L
import lodging
import lots
import parts as P
import rooms
import sectspans

GOLD = '#a08748'
TILES = {'grey': None, 'green': kits.GLAZE_GREEN, 'gold': GOLD}
FIRE = '#ffa040'


def _round(m, r, z0, z1, mat, lod, lip=None):
    """A round dais."""
    n = 32 if lod == 0 else 18 if lod == 1 else 12
    m.lathe([(r, z0), (r, z1)], mat, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    m.lathe([(r, z1), (0, z1)], mat, n=n, smooth=False, hint=(0, 0, 1))
    if lip and lod < 2:
        m.lathe([(r - 0.02, z1 - 0.2), (r + 0.16, z1 - 0.2), (r + 0.16, z1 + 0.02), (r - 0.45, z1 + 0.02)], lip, n=n, smooth=False,
                hint=lambda c: Vector((c.x, c.y, 0)) if z1 - 0.19 < c.z < z1 + 0.01 else Vector((0, 0, 1 if c.z > z1 else -1)))


def _round_cols(r, z0, z1):
    """Three boxes stand for a round dais."""
    a, b, c = r * 0.95, r * 0.38, r * 0.72
    return [((-a, -b, z0), (a, b, z1)), ((-b, -a, z0), (b, a, z1)), ((-c, -c, z0), (c, c, z1))]


def _bronze():
    return kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)


def _steel():
    return kit.painted('kitSteel', '#8f9aa0', scale=4, depth=0.1, rough=0.45)


def _fire():
    return kit.painted('lanternPaper' + FIRE.lstrip('#'), FIRE, scale=7, depth=0.05)


# -- halls and houses -----------------------------------------------------------------------------------

def dorm(spec, lod=0):
    """Disciples' rooms: one long low house, a door and a lattice by turns behind a deep veranda."""
    S, look, m, cols = L.Stones(), L._look(TILES[spec['tile']]), kit.Model(L._name(spec, lod)), []
    w, d, z, H, n = spec['w'], spec['d'], 0.45, 3.1, spec['bays']
    L._terrace(m, S, w, d, z, cols, lod)
    L._stair(m, S, 0, -d / 2, 3.0, z, lod, cols)
    hx, y0, y1, yv = w / 2 - 0.8, -d / 2 + 2.2, d / 2 - 0.7, -d / 2 + 0.6
    top, bx = z + H, 2 * (w / 2 - 0.8) / n
    opens, cy, walls = spec.get('open') and lod < 2, (y0 + y1) / 2, []
    m.windows = [] if opens else None
    way_in = (-hx + bx * (3 + 0.5), 1.7, 2.4)  # the middle one of its three doors
    if opens:
        walls = L._walls(m, look, (hx, (y1 - y0) / 2), z, top, way_in, cy)
    else:
        m.box((-hx, y0, z), (hx, y1, top), look.wall, skip=('bottom',))
    if lod < 2:
        for i in range(n + 1):
            x = -hx + bx * i
            for y in (y0, y1):
                m.box((x - 0.12, y - 0.1, z), (x + 0.12, y + 0.1, top), look.frame['Z'], skip=('bottom', 'top'))
            m.box((x - 0.12, yv - 0.12, z), (x + 0.12, yv + 0.12, top - 0.15), look.frame['Z'], skip=('bottom',))
            if lod == 0:
                m.box((x - 0.07, yv, top - 0.5), (x + 0.07, y0, top - 0.3), look.frame['Y'])
                P.foot(m, x, yv, z - 0.01, S.dark, size=0.2, height=0.16)
                cols.append(((x - 0.14, yv - 0.14, z), (x + 0.14, yv + 0.14, top)))
        for y in (yv, y0, y1):
            m.box((-hx - 0.2, y - 0.11, top - 0.34), (hx + 0.2, y + 0.11, top - 0.05), look.frame['X'])
        for i in range(n):
            x = -hx + bx * (i + 0.5)
            if i % 2:
                if not (opens and i == 3):
                    P.panel(m, look.door, (x, y0, z + 1.3), min(1.7, bx * 0.6), 2.45, depth=0.08)
            else:
                L._pane(m, look, (x, y0, z + 1.65), bx * 0.66, 1.4, depth=0.07)
                if lod == 0:
                    m.box((x - bx * 0.36, y0 - 0.12, z + 0.82), (x + bx * 0.36, y0, z + 0.93), look.frame['X'])
            L._pane(m, look, (x, y1, z + 1.8), bx * 0.5, 1.0, face=180, depth=0.06)
        if lod == 0:
            rnd = random.Random(spec['seed'])
            for s in (-1, 1):
                a, e = sorted((s * hx, s * (hx - bx * max(1, n // 2 - 1))))
                P.railing(m, (a, yv), (e, yv), z, look.frame, height=0.75, posts=2)
                cols.append(((a, yv - 0.08, z), (e, yv + 0.08, z + 0.8)))
            P.lantern(m, (0, yv, top - 0.35), r=0.26, paper=kits.LANTERN_RED)
            x = rnd.uniform(-hx * 0.6, hx * 0.6)
            for k in range(3):
                P.jar(m, (x + 0.5 * k, y0 - 0.42, z), scale=0.6, body='#5a4636')
    ridge = L._hip(m, look, (0, (yv + y1) / 2), (hx, (y1 - yv) / 2), top, 1.0, 2.5, lod, lift=0.3, horn=0.9)
    cols += [*walls, ((-hx, y0, top - 0.3), (hx, y1, top))] if opens else [((-hx, y0, z), (hx, y1, top))]
    return L._out(m, cols, ridge, **(dict(L._inside((hx, (y1 - y0) / 2), z, top, way_in, [z], m.windows, cy), bays=[n, 1]) if opens else {}))


SCRIPTURE = {'inset': (1.9, 1.7), 'heights': (4.0, 3.2, 3.0), 'shrink': (0.9, 0.8), 'bays': (5, 4), 'stair': 4.0}
TOWER_WELLS = ((3.04, 4.24, -3.7, 1.8), (-3.44, -2.24, -1.9, 2.8))  # its two stairs, climbing to +x along the back and then the front: y0, y1, x0, x1


def well_frame(well):
    """A stair climbing to +x, in the frame lodging.Turned and lodging.along_x turn from."""
    y0, y1, x0, x1 = well
    return -y1, -y0, x0, x1


def _spire(m, z, lod):
    """A pagoda's gilt mast and its nine rings."""
    gilt, n, step = P.flat(P.BRASS, name='kitGilt'), 9 if lod == 0 else 5, 0.3 if lod == 0 else 0.6
    m.lathe([(0, z - 0.2), (0.42, z - 0.2), (0.36, z + 0.15), (0.12, z + 0.4), (0.09, z + 3.4), (0.2, z + 3.6), (0, z + 4.0)], gilt, n=10)
    for k in range(n):
        zr, r = z + 0.6 + k * step, 0.42 - 0.1 * k * step
        m.lathe([(0.08, zr), (r, zr), (r, zr + 0.09), (0.08, zr + 0.09)], gilt, n=12)


def library(spec, lod=0):
    """A tower of lattice storeys, each under its own eaves and behind its own balcony: the scripture tower, or the one
    `tower` describes (how far its walls stand in from the terrace, each storey's height, how much smaller the next is).
    `open`: a real doorway, and an opening in the floor over each of its stairs; storeys past the last stair stay shut."""
    shape = spec.get('tower') or dict(SCRIPTURE, wells=TOWER_WELLS)
    wells, heights, last = shape['wells'], shape['heights'], len(shape['heights']) - 1
    S, look, m, cols = L.Stones(), L._look(TILES[spec['tile']]), kit.Model(L._name(spec, lod)), []
    w, d, z = spec['w'], spec['d'], 1.1
    L._terrace(m, S, w, d, z, cols, lod)
    L._stair(m, S, 0, -d / 2, shape['stair'], z, lod, cols)
    hx, hy, base = w / 2 - shape['inset'][0], d / 2 - shape['inset'][1], z
    foot = (hx, hy)
    opens, storeys, walls = spec.get('open') and lod < 2, [], []
    m.windows = [] if opens else None
    for s, h in enumerate(heights):
        climb = opens and s < len(wells)
        if s <= len(wells):
            storeys.append((z, hx, hy, z + h))
        if lod == 2:
            m.box((-hx, -hy, z), (hx, hy, z + h), look.wall, skip=('bottom',))
        else:
            xs, ys = L._storey(m, look, S, (0, 0), (hx, hy), shape['bays'][0], max(2, shape['bays'][1] - (s if last == 2 else 0)), z, h, lod, door='F' if s == 0 else None,
                               r=0.2 - 0.02 * s, win=(0.76, 0.52), hollow=walls if opens and s <= len(wells) else None)
            L._eaves(m, look, xs, ys, z + h - 0.3, lod, n=2, reach=0.55)
        if s == last:
            top = L._hip(m, look, (0, 0), (hx, hy), z + h, 1.4, 3.0, lod, lift=0.55, horn=1.6, pearl=not shape.get('spire'))
        else:
            bx, by = hx - shape['shrink'][0], hy - shape['shrink'][1]
            zz = L._hip(m, look, (0, 0), (hx, hy), z + h, 1.2, 1.0, lod, top=(bx + 0.25, by + 0.25), lift=0.4, horn=1.2, plate=not climb)
            if climb:  # the timbers between two storeys, with the stair's opening through them
                well = well_frame(wells[s])
                for e, (gx, gy, za, zb) in enumerate(((hx + 0.06, hy + 0.06, z + h - 0.3, z + h + 0.02), (bx, by, z + h + 0.02, zz + 0.16))):
                    part = lodging.along_x(rooms.floor_cols(-gy, gy, -gx, gx, za, zb, well))
                    walls += part
                    for lo, hi in part:
                        m.box(lo, hi, look.frame['X'])
                walls += lodging.along_x(rooms.stair_cols(*well, z, zz + 0.16) + rooms.rail_cols(well, zz + 0.16))
            else:
                m.box((-bx, -by, zz - 0.7), (bx, by, zz + 0.1), look.frame['X'], skip=('bottom',))
            if lod < 2:
                L._balcony(m, look, (0, 0), (bx, by), zz + 0.16, lod, out=0.65, deck=not climb)
            z, hx, hy = zz + 0.16, bx, by
    if shape.get('spire') and lod < 2:
        _spire(m, top, lod)
    if lod == 0:
        P.panel(m, look.sign, (0, -foot[1] - 0.22, base + 3.3), 2.6, 0.8, depth=0.12)
        for x in (-2.7, 2.7):
            P.lantern(m, (x, -foot[1] - 0.6, base + 3.5), r=0.32, paper=kits.LANTERN_RED)
        cols += [*walls, ((-hx, -hy, storeys[-1][3] - 0.3), (hx, hy, top - 3))] if opens else [((-foot[0], -foot[1], base), (foot[0], foot[1], top - 3))]
    if not opens:
        return L._out(m, cols, top)
    inside = L._inside((foot[0] - 0.06, foot[1] - 0.06), base, storeys[-1][3], (0.0, 1.9, 2.5), [s[0] for s in storeys], m.windows)
    return L._out(m, cols, top, frames=[[round(v, 3) for v in s] for s in storeys], **inside)


# -- gateways -------------------------------------------------------------------------------------------

def gateway(spec, lod=0):
    """The mountain gate: a three-bayed memorial gateway, the middle bay high and wide, each with its own roof."""
    S, look, m, cols = L.Stones(), L._look(TILES[spec['tile']]), kit.Model(L._name(spec, lod)), []
    mid, side = spec['mid'] / 2, spec['w'] / 2 - 0.9
    for s in (-1, 1):
        for x, tall, r in ((mid, 8.0, 0.36), (side, 5.6, 0.3)):
            x *= s
            m.taper((x, 0), -1.5, 1.5, (1.5, 2.5), (1.15, 1.9), S.dressed, skip=('bottom',))
            cols.append(((x - 0.7, -1.2, -1.5), (x + 0.7, 1.2, 1.6)))
            cols.append(((x - r, -r, 1.5), (x + r, r, tall)))
            if lod == 0:
                m.box((x - 0.66, -1.06, 1.5), (x + 0.66, 1.06, 1.68), S.dark)
                m.lathe([(r, 1.6), (r * 0.94, tall)], look.frame['Z'], n=12, M=Matrix.Translation((x, 0, 0)), hint=lambda c, x=x: Vector((c.x - x, c.y, 0)))
                for y in (-1, 1):  # braces leaning on the post
                    m.strut((x, y * 0.95, 1.6), (x, y * 0.25, 3.6), 0.2, 0.2, look.frame['Z'])
            else:
                m.box((x - r, -r, 1.4), (x + r, r, tall), look.frame['Z'], skip=('bottom',))
    for z in (6.2, 7.4):
        m.box((-mid - 0.5, -0.2, z), (mid + 0.5, 0.2, z + 0.5), look.frame['X'])
    m.box((-mid, -0.1, 6.7), (mid, 0.1, 7.4), look.wall)
    for s in (-1, 1):
        a, b = sorted((s * mid, s * (side + 0.5)))
        for z in (4.2, 5.1):
            m.box((a, -0.18, z), (b, 0.18, z + 0.42), look.frame['X'])
        m.box((a, -0.09, 4.6), (b, 0.09, 5.1), look.wall)
    if lod < 2:
        for y, f in ((-0.26, 0), (0.26, 180)):
            P.panel(m, look.sign, (0, y, 7.05), mid * 1.05, 1.15, face=f, depth=0.14)
        if lod == 0:
            for x in (-mid, -mid / 3, mid / 3, mid):
                P.brackets(m, x, 0, 7.95, look.frame, [(0, -1), (0, 1)], n=3, reach=0.85)
            for s in (-1, 1):
                for x in (s * side, s * (mid + side) / 2):
                    P.brackets(m, x, 0, 5.6, look.frame, [(0, -1), (0, 1)], n=2, reach=0.6)
                P.lantern(m, (s * mid * 0.62, 0, 6.2), r=0.4, paper=kits.LANTERN_RED)
    top = L._hip(m, look, (0, 0), (mid + 0.5, 0.55), 7.9, 1.1, 1.7, lod, lift=0.55, horn=1.5, pearl=lod == 0)
    for s in (-1, 1):
        L._hip(m, look, (s * ((mid + side) / 2 + 0.35), 0), ((side - mid) / 2 + 0.1, 0.45), 5.55, 0.85, 1.2, max(lod, 1), lift=0.4, horn=1.0)
    return L._out(m, cols, top)


def span_gate(spec, lod=0):
    """The roofed gateway at a sky bridge's end: you walk through it, front to back."""
    S, look, m = L.Stones(), L._look(TILES[spec['tile']]), kit.Model(L._name(spec, lod))
    a, H = spec['w'] / 2 - 0.7, 3.5
    m.box((-a - 0.7, -a - 0.7, -1.4), (a + 0.7, a + 0.7, 0.06), S.dressed, skip=('bottom',))
    xs, ys = L._posts(m, look, S, (0, 0), (a, a), 1, 1, 0.05, H, 0.2, lod)
    L._eaves(m, look, xs, ys, H - 0.1, lod, n=2, reach=0.6)
    cols = [((x - 0.24, y - 0.24, 0), (x + 0.24, y + 0.24, H)) for x in (-a, a) for y in (-a, a)]
    cols += [((x - 0.1, -a, 0), (x + 0.1, a, 0.9)) for x in (-a, a)] + [((-a - 0.7, -a - 0.7, -1.4), (a + 0.7, a + 0.7, 0.06))]
    if lod < 2:
        for x in (-a, a):
            P.railing(m, (x, -a), (x, a), 0.05, look.frame, height=0.8, posts=2)
        P.panel(m, look.sign, (0, -a - 0.2, H - 0.75), 2.0, 0.6, depth=0.1)
    if lod == 0:
        for x in (-a * 0.55, a * 0.55):
            P.lantern(m, (x, -a, H - 0.4), r=0.28, paper=kits.LANTERN_RED)
    top = L._hip(m, look, (0, 0), (a, a), H, 1.1, 2.0, lod, lift=0.45, horn=1.2, ball=True)
    return L._out(m, cols, top)


# -- what each peak is known for ------------------------------------------------------------------------

def furnace(spec, lod=0):
    """The great alchemy furnace: a bronze tripod taller than a house on a round dais, its fire showing at the mouths."""
    S, m = L.Stones(), kit.Model(L._name(spec, lod))
    r, z, br = spec['w'] / 2 - 0.6, 0.9, _bronze()
    _round(m, r, -1.5, z, S.face, lod, S.dressed)
    cols = _round_cols(r, -1.5, z)
    L._stair(m, S, 0, -r + 0.15, 3.0, z, lod, cols)
    n = 24 if lod == 0 else 12
    for k in range(3):
        a = math.radians(90 + 120 * k)
        P.pole(m, (2.2 * math.cos(a), 2.2 * math.sin(a), z), (1.55 * math.cos(a), 1.55 * math.sin(a), z + 2.0), 0.36, br, n=8)
    m.lathe([(0, z + 1.5), (1.5, z + 1.6), (2.3, z + 2.3), (2.45, z + 3.2), (2.0, z + 4.2), (1.6, z + 4.7), (1.95, z + 4.95), (1.95, z + 5.15), (1.65, z + 5.2),
             (1.5, z + 5.7), (0.8, z + 6.2), (0.3, z + 6.35), (0.34, z + 6.7), (0.12, z + 7.0), (0, z + 7.2)], br, n=n)
    if lod < 2:
        for f in (0, 90, 180, 270):
            c = kit.rot_z(f + 45) @ Vector((0, -2.42, z + 2.95))
            P.panel(m, _fire(), tuple(c), 0.9, 0.8, face=f + 45, depth=0.12)
        for s in (-1, 1):
            m.box((s * 1.95 - 0.16, -0.5, z + 4.9), (s * 1.95 + 0.16, 0.5, z + 6.0), br)
        m.lathe([(2.3, z + 2.5), (2.54, z + 2.6), (2.54, z + 2.75), (2.3, z + 2.85)], br, n=n, hint=lambda c: Vector((c.x, c.y, 0)))
        if lod == 0:
            for f in range(8):
                a = math.radians(45 * f + 22.5)
                P.ball(m, (2.42 * math.cos(a), 2.42 * math.sin(a), z + 3.5), 0.16, br, n=8, rings=5)
            for x in (-3.6, 3.6):
                L._censer(m, (x, -3.0, z), 1.2)
                cols.append(((x - 0.5, -3.5, z), (x + 0.5, -2.5, z + 1.3)))
    cols.append(((-2.1, -2.1, z), (2.1, 2.1, z + 6)))
    return L._out(m, cols, z + 7.2)


def _sword(m, at, tall, lean, turn, blade, hilt):
    """A straight sword standing point down."""
    M = Matrix.Translation(at) @ kit.rot_z(turn) @ Matrix.Rotation(math.radians(lean), 4, 'Y')
    w, t, h = tall * 0.034, tall * 0.012, tall * 0.74
    v = [(-w, 0, 0), (0, -t, 0), (w, 0, 0), (0, t, 0), (-w, 0, h), (0, -t, h), (w, 0, h), (0, t, h)]
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], blade, smooth=False, M=M)
    m.box((-w * 2.4, -t * 2.2, h), (w * 2.4, t * 2.2, h + tall * 0.035), hilt, M=M)
    m.box((-w * 0.45, -t * 1.1, h + tall * 0.035), (w * 0.45, t * 1.1, h + tall * 0.21), P.flat('#3a2a22'), M=M)
    m.box((-w * 0.8, -t * 1.6, h + tall * 0.21), (w * 0.8, t * 1.6, h + tall * 0.255), hilt, M=M)


def sword_stone(spec, lod=0):
    """The Sword Courtyard's heart: the founder's great sword standing in a split boulder, lesser blades round it."""
    S, m, rnd = L.Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    r = spec['w'] / 2 - 0.4
    _round(m, r, -1.5, 0.16, S.face, lod, S.dressed)
    _round(m, r * 0.6, 0.1, 0.48, S.face, lod, S.dressed)
    cols = _round_cols(r, -1.5, 0.16) + _round_cols(r * 0.6, 0.1, 0.32) + _round_cols(r * 0.58, 0.1, 0.48)
    rock, n = P.flat('#6f6d68'), 11 if lod == 0 else 7
    for c, rr, h in (((-0.95, 0.1), 1.5, 2.1), ((1.0, -0.15), 1.35, 1.7)):
        v = []
        for z, k in ((0.4, 1.12), (0.4 + h * 0.5, 1.0), (0.4 + h * 0.85, 0.7), (0.4 + h, 0.3)):
            v += [(c[0] + rr * k * math.cos(2 * math.pi * i / n) * rnd.uniform(0.85, 1.12), c[1] + rr * k * math.sin(2 * math.pi * i / n) * rnd.uniform(0.85, 1.12), z * rnd.uniform(0.95, 1.05)) for i in range(n)]
        f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(3) for i in range(n)] + [tuple(3 * n + i for i in range(n))]
        m.add(v, f, rock, smooth=False, hint=lambda q, c=c: Vector((q.x - c[0], q.y - c[1], 0.6)))
    gilt = P.flat(P.BRASS, name='kitGilt')
    _sword(m, (0, 0, 0.9), 11.5, 3, 0, _steel(), gilt)
    if lod < 2:
        for k in range(8):
            a = math.radians(22.5 + 45 * k)
            x, y = r * 0.8 * math.cos(a), r * 0.8 * math.sin(a)
            _sword(m, (x, y, 0.05), rnd.uniform(2.0, 2.7), rnd.uniform(-9, 9), math.degrees(a) + 90, _steel(), gilt)
            cols.append(((x - 0.14, y - 0.14, 0), (x + 0.14, y + 0.14, 2)))
    cols.append(((-2.3, -1.4, 0.4), (2.3, 1.5, 2.6)))
    return L._out(m, cols, 12)


def trial_ring(spec, lod=0):
    """The trial platform: a broad round stage and four carved pillars carrying fire bowls."""
    S, m = L.Stones(), kit.Model(L._name(spec, lod))
    r, z, br = spec['w'] / 2 - 1.2, 1.0, _bronze()
    _round(m, r, -1.5, z, S.face, lod, S.dressed)
    cols = _round_cols(r, -1.5, z)
    for f in (0, 180):
        L._stair(m, S, 0, -r + 0.15 if f == 0 else r - 0.15, 4.0, z, lod, cols, face=f)
    n = 32 if lod == 0 else 16
    if lod < 2:
        for q in (r * 0.72, r * 0.3):  # rings set in the floor
            v = [(q * k * math.cos(2 * math.pi * i / n), q * k * math.sin(2 * math.pi * i / n), z + 0.03) for i in range(n) for k in (0.95, 1.0)]
            m.add(v, [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)], S.dark, smooth=False, hint=(0, 0, 1))
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * r * 0.62, sy * r * 0.62
            T, away = Matrix.Translation((x, y, 0)), lambda c, x=x, y=y: Vector((c.x - x, c.y - y, 0.2))
            m.taper((x, y), z, z + 0.5, (1.5, 1.5), (1.3, 1.3), S.dark, skip=('bottom',))
            m.lathe([(0.48, z + 0.5), (0.42, z + 5.0), (0.62, z + 5.2), (0.62, z + 5.4)], S.dressed, n=12 if lod == 0 else 6, M=T, hint=away)
            m.lathe([(0.62, z + 5.4), (0, z + 5.4)], S.dressed, n=12 if lod == 0 else 6, M=T, hint=(0, 0, 1))
            if lod < 2:
                m.lathe([(0.2, z + 5.4), (0.75, z + 5.9), (0.8, z + 6.05)], br, n=12, M=T, hint=away)
                P.ball(m, (x, y, z + 6.0), 0.66, _fire(), n=10, squash=(1, 1, 0.7), rings=5)
            if lod == 0:  # a dragon's coil up the pillar
                m.tube([(Vector((x + 0.5 * math.cos(t * 2.1), y + 0.5 * math.sin(t * 2.1), z + 0.7 + t * 0.42)), 0.11) for t in [k * 0.5 for k in range(20)]], S.dark, n=5)
            cols.append(((x - 0.7, y - 0.7, z), (x + 0.7, y + 0.7, z + 5.4)))
    return L._out(m, cols, z + 6.6)


MOUTH = (0.575, 0.5, 1.5, 0.72)  # half its width, its sill and its top over the floor, how far it goes in


def hearth(m, S, brick, fx, y0, z, lod):
    """The furnace's body, 3.6 m wide and leaning back as it rises, with a mouth one can look into: coals on its bed, soot behind them, an arch
    of single bricks round it. `y0`: the body's middle; the mouth's sill and face stand where the flat board stood (wayside.py, mouthFire)."""
    half, low, top, deep = MOUTH
    high, face = 2.6, lambda q: y0 - 1.35 + 0.3 * q / 2.6
    wide = lambda q: 1.8 - 0.4 * q / 2.6  # noqa: E731
    at = lambda x, q: (fx + x, face(q), z + q)  # noqa: E731
    back = lambda s, q: (fx + s * wide(q), y0 + 1.35 - 0.3 * q / 2.6, z + q)  # noqa: E731
    front = [at(-wide(0), 0), at(wide(0), 0), at(wide(low), low), at(-wide(low), low), at(wide(top), top), at(-wide(top), top), at(wide(high), high), at(-wide(high), high),
             at(-half, low), at(half, low), at(half, top), at(-half, top)]
    m.add(front, [(0, 1, 2, 9, 8, 3), (3, 8, 11, 5), (9, 2, 4, 10), (5, 11, 10, 4, 6, 7)], brick, smooth=False, hint=(0, -1, 0))
    for s in (-1, 1):
        m.add([(fx + s * wide(0), face(0), z), back(s, 0), back(s, high), (fx + s * wide(high), face(high), z + high)], [(0, 1, 2, 3)], brick, smooth=False, hint=(s, 0, 0))
    m.add([back(-1, 0), back(1, 0), back(1, high), back(-1, high)], [(0, 1, 2, 3)], brick, smooth=False, hint=(0, 1, 0))
    m.add([at(-wide(high), high), at(wide(high), high), back(1, high), back(-1, high)], [(0, 1, 2, 3)], brick, smooth=False, hint=(0, 0, 1))
    soot, dark, end = P.flat('#3a2a22'), P.flat('#2b2826', name='slitDark'), face(low) + deep
    inner = [(fx + s * half * k, y, z + q) for y, k in ((None, 1), (end, 0.8)) for q in (low, top) for s in (-1, 1)]
    inner = [(x, face(q - z) if y is None else y, q if k < 4 or q - z < 1 else q - 0.2) for k, (x, y, q) in enumerate(inner)]  # it draws together towards its back
    m.add(inner, [(0, 4, 6, 2)], soot, smooth=False, hint=(1, 0, 0))
    m.add(inner, [(1, 3, 7, 5)], soot, smooth=False, hint=(-1, 0, 0))
    m.add(inner, [(2, 6, 7, 3)], soot, smooth=False, hint=(0, 0, -1))
    m.add(inner, [(4, 5, 7, 6)], dark, smooth=False, hint=(0, -1, 0))
    # The bed: a slope of embers that glow from between the coals.
    rows = [(face(low) + 0.02, 0.03), (face(low) + 0.2, 0.16), (face(low) + 0.45, 0.24), (end, 0.2)]
    n = 7 if lod == 0 else 2
    bed = [(fx - half + 2 * half * k / n, y, z + low + h + (0.025 * math.sin(4.1 * k + 9 * h) if 0 < k < n and lod == 0 else 0)) for y, h in rows for k in range(n + 1)]
    m.add(bed, [(j * (n + 1) + k, j * (n + 1) + k + 1, (j + 1) * (n + 1) + k + 1, (j + 1) * (n + 1) + k) for j in range(3) for k in range(n)], _fire(), smooth=False, hint=(0, 0, 1))
    if lod:
        return
    red, coal = kit.painted('lanternPaperb8402e', '#b8402e', scale=7, depth=0.05), P.flat('#3a3633', name='hoopIron')
    for k in range(17):  # coals: most of them black on top, a few red through
        x, t = half * 0.88 * math.sin(2.4 * k + 0.4), (k + 0.5) / 17
        y, s = face(low) + 0.05 + 0.5 * t, 0.05 + 0.022 * ((k * 5) % 3)
        P.ball(m, (fx + x, y, z + low + 0.05 + 0.24 * min(1, t * 1.5)), s, red if k % 4 == 1 else coal, n=5, squash=(1.2, 1, 0.75), rings=3)
    tones = [P.flat(c) for c in ('#84604a', '#8a5a3a', '#74473f', '#7a5a40')]
    pick = lambda k: tones[(k * 7 + k // 3) % 4 if k % 5 else 2]  # noqa: E731
    for s in (-1, 1):  # the jambs, a brick on edge and two flat by turns
        q = low
        for k in range(8):
            h, w = (0.12, 0.13) if k % 2 else (0.125, 0.2)
            a, b = sorted((s * (half + 0.004), s * (half + w)))
            m.box((fx + a, face(q) - 0.03, z + q), (fx + b, face(q) + 0.12, z + q + h - 0.012), pick(k + (s > 0) * 3), skip=())
            q += h
    for k in range(13):  # the flat arch, its bricks leaning out from the middle
        u = (k - 6) / 6
        x, lean = u * (half + 0.13), 0.09 * u
        v = [(fx + x + d + (lean if q else 0), face(top) + e, z + top - 0.005 + q) for q in (0, 0.24) for d, e in ((-0.05, -0.035), (0.05, -0.035), (0.05, 0.1), (-0.05, 0.1))]
        m.add(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], pick(k), smooth=False)
    m.box((fx - half - 0.24, face(low) - 0.05, z + low - 0.1), (fx + half + 0.24, face(low) + 0.1, z + low - 0.005), S.dark)  # the sill, one long stone
    for q in (0.0, 2.6):  # a course that stands out at the foot and under the chimney
        m.box((fx - wide(q) - 0.05, face(q) - 0.05, z + q - (0.0 if not q else 0.08)), (fx + wide(q) + 0.05, y0 + 1.35 - 0.3 * q / 2.6 - 0.02, z + q + (0.14 if not q else 0.05)), S.dark, skip=('bottom',) if not q else ())


def blades_rack(m, wood, wall, x0, x1, z):
    """What the smiths have made and what they have begun, standing against the back wall: swords, sabres, spear heads, dark blanks and bars."""
    steel, black, bronze = _steel(), P.flat('#3a3633', name='hoopIron'), _bronze()
    for x in (x0, (x0 + x1) / 2, x1):
        m.box((x - 0.045, wall - 0.3, z), (x + 0.045, wall - 0.21, z + 1.62), wood['Z'], skip=('bottom',))
        m.box((x - 0.035, wall - 0.3, z + 0.5), (x + 0.035, wall, z + 0.57), wood['Y'])
        m.box((x - 0.035, wall - 0.3, z + 1.5), (x + 0.035, wall, z + 1.57), wood['Y'])
    m.box((x0 - 0.12, wall - 0.36, z + 0.57), (x1 + 0.12, wall - 0.02, z + 0.61), wood['X'])
    m.box((x0 - 0.12, wall - 0.2, z + 1.42), (x1 + 0.12, wall - 0.15, z + 1.5), wood['X'])
    m.box((x0 - 0.12, wall - 0.36, z + 0.61), (x1 + 0.12, wall - 0.33, z + 0.67), wood['X'])
    kinds, n = ('jian', 'blank', 'dao', 'jian', 'spear', 'blankdao', 'jian', 'bar', 'dao', 'blank'), 10
    for k, kind in enumerate(kinds):
        x = x0 + 0.24 + (x1 - x0 - 0.48) * k / (n - 1)
        M = Matrix.Translation((x, wall - 0.29, z + 0.62)) @ Matrix.Rotation(math.radians(-6), 4, 'X') @ Matrix.Rotation(math.radians(2.5 * math.sin(3.3 * k)), 4, 'Y')
        if kind == 'bar':  # a bundle of bars as they come from the smelter
            for j in range(3):
                m.box((-0.07 + 0.05 * j, -0.02 + 0.012 * j, 0), (-0.03 + 0.05 * j, 0.02 + 0.012 * j, 0.86 + 0.07 * ((j * 2) % 3)), black, M=M)
            m.box((-0.08, -0.03, 0.3), (0.08, 0.055, 0.33), wood['X'], M=M)
        elif kind == 'spear':
            m.lathe([(0.016, 0), (0.02, 0.2), (0.026, 0.24), (0.018, 0.34)], black, n=6, M=M)
            lots.blade(m, M @ Matrix.Translation((0, 0, 0.3)), 0.42, 0.09, steel, 'spear')
        elif kind.startswith('blank'):  # forged to shape, not ground yet: its tang bare
            m.box((-0.012, -0.006, 0), (0.012, 0.006, 0.2), black, M=M)
            lots.blade(m, M @ Matrix.Translation((0, 0, 0.18)), 0.84, 0.07, black, 'dao' if kind == 'blankdao' else 'jian')
        else:
            H = M @ Matrix.Translation((0, 0, 0.24))
            lots.grip(m, H, 0.19, P.flat('#7a3b34' if k % 2 else '#3f4a52'), bronze, 0.15 if kind == 'jian' else 0.11)
            lots.blade(m, H, 0.86 if kind == 'jian' else 0.78, 0.058 if kind == 'jian' else 0.075, steel, kind)
    for k in range(5):  # billets on the floor under them, two and three
        x, q = x0 + 0.75 + 0.15 * (k if k < 3 else k - 2.5), 0.0 if k < 3 else 0.09
        m.box((x - 0.06, wall - 0.62, z + q), (x + 0.06, wall - 0.12, z + q + 0.085), black, M=None)


def forge(spec, lod=0):
    """The artifact forge: an open shed over a brick furnace and its chimney, anvil, quench trough and racks of blanks."""
    S, look, m, cols = L.Stones(), L._look(TILES[spec['tile']]), kit.Model(L._name(spec, lod)), []
    w, d, z, H = spec['w'], spec['d'], 0.4, 4.0
    L._terrace(m, S, w, d, z, cols, lod)
    L._stair(m, S, 0, -d / 2, w * 0.5, z, lod, cols)
    hx, hy, top = w / 2 - 1.0, d / 2 - 1.0, z + H
    xs, ys = L._posts(m, look, S, (0, 0), (hx, hy), 3, 2, z, top, 0.19, lod)
    L._eaves(m, look, xs, ys, top - 0.1, lod, n=2, reach=0.6)
    brick, fx = P.stone(0.5, 0.2, hexcol='#8a6a58'), hx * 0.45
    if lod == 2:
        m.taper((fx, hy - 1.5), z, z + 2.6, (3.6, 2.7), (2.8, 2.1), brick, skip=('bottom',))
    else:
        hearth(m, S, brick, fx, hy - 1.5, z, lod)
    m.taper((fx, hy - 1.2), z + 2.6, z + 9.0, (1.7, 1.5), (1.15, 1.05), brick, skip=('bottom',))
    cols += [((-hx, hy - 0.15, z), (fx - 1.8, hy + 0.15, top)), ((fx - 1.8, hy - 2.9, z), (fx + 1.8, hy + 0.1, z + 2.6)), ((fx - 0.85, hy - 2.0, z + 2.6), (fx + 0.85, hy - 0.4, z + 9))]
    cols += [((x - 0.22, y - 0.22, z), (x + 0.22, y + 0.22, top)) for x in (-hx, -hx / 3, hx / 3, hx) for y in (-hy, hy)]
    m.box((-hx, hy - 0.1, z), (fx - 1.7, hy + 0.1, top - 0.4), look.wall, skip=('bottom',))
    if lod < 2:
        m.box((fx - 0.75, hy - 1.95, z + 8.9), (fx + 0.75, hy - 0.45, z + 9.15), S.dark)
        iron = P.flat('#3a3633', name='hoopIron')
        if lod:
            m.box((fx - 2.9, -0.6, z), (fx - 2.2, 0.1, z + 0.6), look.wood['Z'], skip=('bottom',))
            m.box((fx - 3.1, -0.45, z + 0.6), (fx - 2.0, -0.05, z + 0.85), iron)
        else:  # the smith stands at its heel, to +X (HandSpots.cs, ForgeOf); the horn points away from them
            A = Matrix.Translation((fx - 2.55, -0.25, z))
            lots.block(m, A, 0.33, 0.56)
            lots.anvil(m, A, 0.56, 0.85, (-0.2, 0.55), -0.55)
            lots.hammer(m, Matrix.Translation((fx - 3.12, 0.24, z)) @ Matrix.Rotation(math.radians(24), 4, 'X') @ Matrix.Rotation(math.radians(18), 4, 'Y'))
        cols.append(((fx - 3.1, -0.6, z), (fx - 2.0, 0.1, z + 0.85)))
        a, b, t = -hx + 0.6, -hx + 1.5, 0.13  # a trough cut from one stone, the water a hand below its rim
        for lo, hi in (((a, -1.4), (a + t, 1.4)), ((b - t, -1.4), (b, 1.4)), ((a + t, -1.4), (b - t, -1.4 + t)), ((a + t, 1.4 - t), (b - t, 1.4))):
            m.box((*lo, z), (*hi, z + 0.62), S.dark, skip=('bottom',))
        m.add([(a + t, -1.4 + t, z + 0.53), (b - t, -1.4 + t, z + 0.53), (b - t, 1.4 - t, z + 0.53), (a + t, 1.4 - t, z + 0.53)], [(0, 1, 2, 3)], P.flat('#2e3b40', name='vatWater'), smooth=False, hint=(0, 0, 1))
        cols.append(((-hx + 0.6, -1.4, z), (-hx + 1.5, 1.4, z + 0.62)))
        if lod == 0:
            wall = hy - 0.1
            blades_rack(m, look.wood, wall, -hx + 1.5, fx - 2.5, z)
            m.box((-hx + 2.1, wall - 0.06, z + 2.15), (fx - 3.1, wall, z + 2.25), look.wood['X'])  # and over them tongs on their pegs
            for k in range(4):
                x = -hx + 2.4 + 0.62 * k
                P.pole(m, (x, wall - 0.02, z + 2.2), (x, wall - 0.12, z + 2.23), 0.014, look.wood['Y'], n=5)
                lots.tongs(m, Matrix.Translation((x, wall - 0.09, z + 2.24)), (0.52, 0.46, 0.5, 0.42)[k])
            for x in (-hx * 0.5, hx * 0.5):
                P.lantern(m, (x, -hy, top - 0.4), r=0.3, paper=kits.LANTERN_RED)
    ridge = L._hip(m, look, (0, 0), (hx, hy), top, 1.2, 2.8, lod, lift=0.35, horn=1.0)
    return L._out(m, cols, max(ridge, z + 9.2))


def beast_yard(spec, lod=0):
    """A spirit beasts' yard: a stout fence, a tiled shelter along the back, straw, a stone trough and a hitching post."""
    S, look, m, cols = L.Stones(), L._look(TILES[spec['tile']]), kit.Model(L._name(spec, lod)), []
    w, d, wood = spec['w'] / 2 - 0.2, spec['d'] / 2 - 0.2, P.timber(P.WOOD_DARK)
    for a, b in (((-w, -d), (-1.6, -d)), ((1.6, -d), (w, -d)), ((-w, -d), (-w, d)), ((w, -d), (w, d)), ((-w, d), (w, d))):
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = max(1, round(math.hypot(dx, dy) / 2.4))
        for i in range(n + 1):
            x, y = a[0] + dx * i / n, a[1] + dy * i / n
            m.box((x - 0.14, y - 0.14, -0.6), (x + 0.14, y + 0.14, 1.95), wood['Z'], skip=('bottom',))
        for z in (0.45, 1.0, 1.55):
            if lod < 2 or z != 1.0:
                m.strut((a[0], a[1], z), (b[0], b[1], z), 0.1, 0.18, wood['X' if abs(dx) > abs(dy) else 'Y'])
        cols.append(((min(a[0], b[0]) - 0.12, min(a[1], b[1]) - 0.12, -0.4), (max(a[0], b[0]) + 0.12, max(a[1], b[1]) + 0.12, 1.9)))
    for s in (-1, 1):  # the gateway's two tall posts
        m.box((s * 1.6 - 0.18, -d - 0.18, -0.6), (s * 1.6 + 0.18, -d + 0.18, 3.2), wood['Z'], skip=('bottom',))
    m.box((-2.2, -d - 0.14, 2.85), (2.2, -d + 0.14, 3.15), wood['X'])
    hx, cy, hy = w - 1.2, d - 2.4, 1.7
    L._posts(m, look, S, (0, cy), (hx, hy), 4, 1, 0, 2.9, 0.15, lod)
    m.box((-hx, cy + hy - 0.08, 0), (hx, cy + hy + 0.08, 2.6), look.wood['X'], skip=('bottom',))
    cols.append(((-hx, cy + hy - 0.15, 0), (hx, cy + hy + 0.15, 2.9)))
    cols += [((-hx + hx * i / 2 - 0.17, cy - hy - 0.17, 0), (-hx + hx * i / 2 + 0.17, cy - hy + 0.17, 2.9)) for i in range(5)]
    top = L._hip(m, look, (0, cy), (hx, hy), 2.9, 0.9, 1.7, lod, lift=0.3, horn=0.8)
    if lod == 0:
        for x, y, r in ((-hx * 0.5, cy, 1.1), (hx * 0.35, cy + 0.2, 1.3), (hx * 0.75, cy - 0.3, 0.8)):
            P.ball(m, (x, y, 0.1), r, P.flat('#b49a5a'), n=10, squash=(1, 0.8, 0.4), rings=5)
        m.box((-w + 0.6, -1.6, 0), (-w + 1.5, 1.2, 0.7), S.dressed, skip=('bottom',))
        m.box((-w + 0.74, -1.46, 0.6), (-w + 1.36, 1.06, 0.72), P.flat('#2e3b40', name='vatWater'))
        cols.append(((-w + 0.6, -1.6, 0), (-w + 1.5, 1.2, 0.7)))
        m.box((2.27, -d * 0.35 - 0.13, -0.4), (2.53, -d * 0.35 + 0.13, 1.6), wood['Z'])
    return L._out(m, cols, top)


def ruin(spec, lod=0):
    """What is left of a hall on the abandoned spur: a terrace, broken posts, a corner of wall, fallen beams and tiles."""
    S, m, rnd, cols = L.Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    w, d, z = spec['w'], spec['d'], spec.get('rise', 0.9)
    old_wall = P.flat('#a0967f', name='kitOldWall')
    L._terrace(m, S, w, d, z, cols, lod)
    L._stair(m, S, 0, -d / 2, min(5.0, w * 0.3), z, lod, cols)
    hx, hy = w / 2 - 1.6, d / 2 - 1.5
    nx, ny, old = max(2, round(2 * hx / 3.4)), max(1, round(2 * hy / 3.4)), P.timber('#55493d')
    for i in range(nx + 1):
        for j in range(ny + 1):
            if 0 < i < nx and 0 < j < ny:
                continue
            x, y, tall = -hx + 2 * hx * i / nx, -hy + 2 * hy * j / ny, rnd.choice((0.5, 0.9, 1.6, 2.6, 3.6, 4.0))
            if lod < 2 or tall > 1.5:
                m.taper((x, y), z, z + tall, (0.42, 0.42), (0.3, 0.36), old['Z'], skip=('bottom',))
                cols.append(((x - 0.22, y - 0.22, z), (x + 0.22, y + 0.22, z + tall)))
            if lod == 0:
                P.foot(m, x, y, z - 0.01, S.dark, size=0.36, height=0.2)
    for k, h in enumerate((3.3, 2.9, 3.1, 1.8, 0.8)):  # the back corner still stands, its top broken in steps
        a, b = -hx + k * hx * 0.28, -hx + (k + 1) * hx * 0.28
        m.box((a, hy - 0.16, z), (b, hy + 0.16, z + h), old_wall, skip=('bottom',))
        cols.append(((a, hy - 0.2, z), (b, hy + 0.2, z + h)))
    for k, h in enumerate((3.0, 2.2, 1.0)):
        a, b = hy - (k + 1) * hy * 0.3, hy - k * hy * 0.3
        m.box((-hx - 0.16, a, z), (-hx + 0.16, b, z + h), old_wall, skip=('bottom',))
        cols.append(((-hx - 0.2, a, z), (-hx + 0.2, b, z + h)))
    if lod < 2:
        for _ in range(4):
            x, y, a, ln = rnd.uniform(-hx, hx) * 0.7, rnd.uniform(-hy, hy) * 0.5, rnd.uniform(0, math.pi), rnd.uniform(2.2, 4.2)
            m.strut((x, y, z + 0.14), (x + ln * math.cos(a) * 0.7, y + ln * math.sin(a) * 0.4, z + rnd.uniform(0.15, 1.0)), 0.26, 0.26, old['X'])
    if lod == 0:
        tile, moss = P.flat('#4a4d4c'), P.flat('#5d6b45')
        for _ in range(46):
            M = Matrix.Translation((rnd.uniform(-hx, hx), rnd.uniform(-hy, hy), z + 0.03)) @ kit.rot_z(rnd.uniform(0, 180)) @ Matrix.Rotation(rnd.uniform(-0.3, 0.3), 4, 'X')
            m.box((-0.17, -0.13, 0), (0.17, 0.13, 0.06), tile, M=M)
        for _ in range(9):
            P.ball(m, (rnd.uniform(-hx, hx), rnd.uniform(-hy, hy), z), rnd.uniform(0.25, 0.6), moss, n=8, squash=(1, 0.8, 0.22), rings=4)
        for _ in range(6):
            x, y, s = rnd.uniform(-hx, hx), rnd.uniform(-hy, hy), rnd.uniform(0.2, 0.42)
            m.box((x - s, y - s * 0.7, z), (x + s, y + s * 0.7, z + s), S.dark, skip=('bottom',))
    return L._out(m, cols, z + 4)


RECIPES = {'dorm': dorm, 'library': library, 'gateway': gateway, 'spanGate': span_gate, 'furnace': furnace, 'swordStone': sword_stone,
           'trialRing': trial_ring, 'forge': forge, 'beastYard': beast_yard, 'ruin': ruin, 'sectSpan': sectspans.span}


def _hall(tile, body, bays, stair, post=4.4, tiers=1, double=False, white=False):
    return {'land': 'hall', 'body': body, 'tiers': tiers, 'post': post, 'bays': bays, 'stair': stair, 'double': double, 'tile': TILES[tile] or P.TILE, 'white': white}


MODELS = [
    ('sectHall', 28.0, 17.0, _hall('grey', (23.0, 11.6), (7, 3), 6.0)),
    ('sectHallSide', 17.0, 12.0, _hall('grey', (13.6, 8.0), (5, 2), 3.6, post=3.8)),
    ('sectHallGreen', 30.0, 19.0, _hall('green', (24.0, 12.6), (7, 3), 7.0, post=4.8, double=True)),
    ('sectHallSideGreen', 17.0, 12.0, _hall('green', (13.6, 8.0), (5, 2), 3.6, post=3.8)),
    ('supremeHall', 52.0, 34.0, _hall('gold', (38.0, 18.0), (9, 4), 12.0, post=5.8, tiers=3, double=True, white=True)),
    ('summitHall', 17.0, 12.0, _hall('gold', (13.6, 8.0), (5, 2), 4.0, post=4.0, white=True)),
    ('summitPavilion', 7.0, 7.0, {'land': 'shrine', 'body': 4.8, 'rise': 0.6, 'double': True, 'tile': GOLD, 'white': True}),
    ('sectPavilion', 6.0, 6.0, {'land': 'shrine', 'body': 4.4, 'rise': 0.5, 'double': False}),
    ('sectPavilionGreen', 6.0, 6.0, {'land': 'shrine', 'body': 4.4, 'rise': 0.5, 'double': False, 'green': True}),
    ('sectDorm', 22.0, 8.4, {'land': 'dorm', 'tile': 'grey', 'bays': 7}),
    ('sectDormGreen', 19.0, 8.4, {'land': 'dorm', 'tile': 'green', 'bays': 6}),
    ('scriptureTower', 16.0, 14.0, {'land': 'library', 'tile': 'grey', 'floors': 3}),
    ('scriptureTowerGreen', 16.0, 14.0, {'land': 'library', 'tile': 'green', 'floors': 3}),
    ('mountainGate', 17.0, 3.0, {'land': 'gateway', 'tile': 'grey', 'mid': 8.6}),
    ('innerGate', 17.0, 3.0, {'land': 'gateway', 'tile': 'green', 'mid': 8.6}),
    ('spanGate', 5.6, 5.6, {'land': 'spanGate', 'tile': 'green'}),
    ('spanGateGold', 5.6, 5.6, {'land': 'spanGate', 'tile': 'gold'}),
    ('alchemyFurnace', 13.0, 13.0, {'land': 'furnace'}),
    ('swordStone', 15.0, 15.0, {'land': 'swordStone'}),
    ('trialRing', 21.0, 21.0, {'land': 'trialRing'}),
    ('artifactForge', 14.0, 10.0, {'land': 'forge', 'tile': 'green'}),
    ('beastYard', 18.0, 13.0, {'land': 'beastYard', 'tile': 'green'}),
    ('ruinHall', 24.0, 14.0, {'land': 'ruin'}),
    ('ruinHut', 11.0, 8.0, {'land': 'ruin', 'rise': 0.4}),
    *sectspans.load(),
]
