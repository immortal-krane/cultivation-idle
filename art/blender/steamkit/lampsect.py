"""The Returning Lamp Soul Sect's own, in the Valley of Wailing Souls: what it needs that no other sect has. The Hall of Names
on its knoll with the lamp in the roof that never goes out, the galleries of lamps, the gate at the end of the unlit road, the
inn where mourners sleep, the elders' houses on the black needles and the chains between them, the incense house, the shade
houses where soul orchids grow, and its lamps, each once lit and once unlit in the same shape, so that one can be put in the
other's place as somebody walks by.

The valley's ash plaster, black timber and violet slate (the houses of homesSoul), and one warm colour: a burning lamp. Lamps are
glowing paper and flame, never real lights: a gallery holds near two hundred. Far off a row of them is one strip.

NOBODY HAS SEEN THESE YET. No picture was made of them (2026-12-24): only their sizes were checked. What the rest of the sect is
built from (dormitories, kitchens, stores and so on) is today's kit: docs/world-plan/lampsect-kit.md.

A set of its own (`--set lampsect`, sheet steamKit_lampsect). Its rooms are in lamprooms.py.
All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. `things`: what can be used, by a name
that never changes: a verb, where it is, where one stands, and which way one then looks.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import bridges as B
import landmarks as L
import country as C
import gathering as G
import sectspans

ASH, BLACK, WOOD, DOOR, TILE = '#bbb8b2', '#2a2528', '#5d4338', '#5a2f3a', '#3f3752'      # homesSoul's own
FACE, FOOT, WORN, SLATE = '#706b72', '#5f5a62', '#8b8596', '#413c4c'                      # and the valley's stone
WARM, COLD = '#ffcf7a', '#8d8794'                                                         # a lamp that burns, and one that waits
SLIP, CUT, IRON = '#d8cdb2', '#8d86a0', '#3a3633'                                         # a name on paper, a name in stone, chain
REED = '#8f8265'
STEP, ROW = 0.42, 0.5                                                                     # a gallery's lamps: apart, and row over row


class Look(kits.Look):
    """The sect's walls: ash plaster between black timbers under violet slate."""
    def __init__(self):
        super().__init__(2)
        self.tile, self.wall, self.frame, self.wood = TILE, P.flat(ASH), P.timber(BLACK), P.timber(WOOD)
        self.window = kit.decal('lampLattice', BLACK, P.lattice(3, 4, BLACK))
        self.door = kit.decal('lampDoor', DOOR, P.door(DOOR, leaves=2, planks=3, studs=True))
        self.sign = kit.decal('lampSign', BLACK, P.board(BLACK))

    def roof(self, lod, thatch=False):
        mats = P.tile_mats(TILE, cap=P.shade(TILE, 1.22), pan=P.shade(TILE, 0.66), fascia=BLACK, under=BLACK)
        return dict(mats, pan=mats['tile'], pan_x=mats['tile']) if lod else mats


class Stones:
    """Dark slate: its face, a darker foot, and the paler stone that feet have worn."""
    def __init__(self):
        self.face, self.base = P.stone(0.9, 0.34, hexcol=FACE), P.stone(1.2, 0.45, hexcol=FOOT)
        self.dressed, self.dark = P.stone(1.6, 0.6, hexcol=WORN), P.flat(FOOT)


def _begin(spec, lod):
    return Look(), Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []


def _iron():
    return P.flat(IRON, name='hoopIron')


def _thing(name, verb, at, stand, face=0):
    """What can be used: where it is, where one stands to it, and the way one looks then (0: toward -y, as everywhere)."""
    return {'id': name, 'verb': verb, 'at': [round(v, 3) for v in at], 'stand': [round(v, 3) for v in stand], 'face': face}


def _turned(M, lo, hi):
    """A box that stops you, turned with its piece (quarter turns)."""
    c = [M @ Vector(p) for p in (lo, hi)]
    return tuple(min(c[0][k], c[1][k]) for k in range(3)), tuple(max(c[0][k], c[1][k]) for k in range(3))


# -- walls and roofs: the kit's near by, and far off a few plain faces -------------------------------------------------

def _hip(m, look, at, half, z, reach, rise, lod, top=None, **more):
    """landmarks._hip; from far off one block with four slopes, so that a court full of these costs next to nothing."""
    if lod < 2:
        return L._hip(m, look, at, half, z, reach, rise, lod, top=top, **more)
    (hx, hy), slate = half, look.roof(2)['tile']
    rx, ry = hx + reach, hy + reach
    t = top or ((max(0.25, rx - ry * 0.92), 0.05) if rx - ry > 0.4 else (0.2, 0.2))
    eave = P.eave_for(z, hy, ry, rise, top=0.0 if top is None and rx - ry > 0.4 else t[1])
    m.taper(at, eave, eave + rise, (2 * rx, 2 * ry), (2 * t[0], 2 * t[1]), slate)
    return eave + rise


def _storey(m, look, S, at, half, nx, ny, z, h, lod, door=None, **more):
    """landmarks._storey; from far off a block of wall, its beam and its windows."""
    if lod < 2:
        return L._storey(m, look, S, at, half, nx, ny, z, h, lod, door=door, **more)
    (hx, hy), (cx, cy) = half, at
    m.box((cx - hx, cy - hy, z), (cx + hx, cy + hy, z + h - 0.4), look.wall, skip=('bottom', 'top'))
    m.box((cx - hx - 0.12, cy - hy - 0.12, z + h - 0.4), (cx + hx + 0.12, cy + hy + 0.12, z + h), look.frame['X'], skip=('top',))
    for f, wide, deep, n in ((0, hx, hy, nx), (180, hx, hy, nx), (90, hy, hx, ny), (-90, hy, hx, ny)):
        c = kit.rot_z(f) @ Vector((0, -deep - 0.01, 0))
        P.panel(m, look.window, (cx + c.x, cy + c.y, z + h * 0.48), 2 * wide * 0.86, h * 0.42, face=f, depth=0.05)
    return [cx - hx + 2 * hx * i / nx for i in range(nx + 1)], [cy - hy + 2 * hy * i / ny for i in range(ny + 1)]


# -- lamps ------------------------------------------------------------------------------------------------------

def _paper(lit):
    return G.lit(WARM) if lit else G.dot(COLD)


def _hanging(m, at, r, lit, lod):
    """A round paper lamp, `at` the point it hangs from; its bottom is 0.32 + 1.8 r lower."""
    if lod == 2:
        return
    x, y, z = at
    if lod == 1:
        m.box((x - r * 0.8, y - r * 0.8, z - 0.26 - 1.7 * r), (x + r * 0.8, y + r * 0.8, z - 0.3), _paper(lit))
        return
    M, dark = Matrix.Translation(at), G.dot(BLACK)

    def out(c):
        return Vector((c.x - x, c.y - y, 0))
    m.lathe([(0, 0), (0.02, 0), (0.02, -0.2), (0, -0.2)], dark, n=5, M=M)
    m.lathe([(0, -0.2), (r * 0.5, -0.2), (r * 0.5, -0.26), (0, -0.26)], dark, n=8, M=M, sharp_rings=True)
    m.lathe([(r * 0.45, -0.26), (r * 0.85, -0.26 - r * 0.35), (r, -0.26 - r * 0.9), (r * 0.85, -0.26 - r * 1.45), (r * 0.45, -0.26 - r * 1.8)], _paper(lit), n=10, M=M, hint=out)
    zb = -0.26 - r * 1.8
    m.lathe([(0, zb + 0.005), (r * 0.5, zb + 0.005), (r * 0.5, zb - 0.06), (0, zb - 0.06)], dark, n=8, M=M, sharp_rings=True)


def _cup(m, at, lit, s=1.0, n=6):
    """An oil lamp of the galleries: a clay cup, and its flame or its cold wick."""
    M = Matrix.Translation(at) @ Matrix.Scale(s, 4)
    m.lathe([(0, 0), (0.055, 0), (0.085, 0.06), (0, 0.05)], G.dot(FOOT), n=n, M=M, smooth=False)
    if lit:
        m.lathe([(0.03, 0.05), (0.038, 0.1), (0, 0.2)], G.lit(WARM), n=max(4, n - 1), M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0.05)))
    else:
        m.box((-0.008, -0.008, 0.05), (0.008, 0.008, 0.1), G.dot(BLACK), M=M, skip=('bottom',))


def _strip(m, M, x0, x1, y, z, high, mat):
    """One flat strip facing the front: a row of lamps, or of names, seen from far off."""
    m.add([(x0, y, z), (x1, y, z), (x1, y, z + high), (x0, y, z + high)], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0), M=M)


def _niches(m, M, w, rows, lod, rnd, z0=0.55, lit=0.93, nameless=None, deep=0.3):
    """A wall of lamps, its back at y 0 and its front toward -y: shelf over shelf, a lamp in every place and a name on paper
    under it. `nameless`: the (row, place) of one that burns with no name under it. Gives how many lamps there are."""
    wood, dark, slip = P.timber(BLACK), P.flat(FOOT), G.dot(SLIP)
    n, top = max(1, int((w - 0.2) / STEP)), z0 + rows * ROW
    m.box((-w / 2, -0.04, 0), (w / 2, 0, top + 0.1), dark, M=M, skip=('bottom', 'back'))
    m.box((-w / 2, -deep, 0), (w / 2, -0.04, z0 - 0.14), wood['X'], M=M, skip=('bottom',))
    for k in range(rows + 1):
        if lod == 2 and 0 < k < rows:
            continue
        z = z0 + k * ROW
        m.box((-w / 2, -deep, z - 0.05), (w / 2, -0.04, z), wood['X'], M=M)
    for s in (-1, 1):
        x = s * (w / 2 - 0.04)
        m.box((x - 0.04, -deep - 0.02, 0), (x + 0.04, 0, top + 0.1), wood['Z'], M=M, skip=('bottom',))
    if lod < 2:
        for i in range(4, n, 4):
            x = -n * STEP / 2 + i * STEP
            m.box((x - 0.025, -deep, z0), (x + 0.025, -0.04, top), wood['Z'], M=M, skip=('bottom', 'top'))
    for k in range(rows):
        z = z0 + k * ROW
        if lod:  # one strip a row: two triangles in place of forty lamps
            _strip(m, M, -w / 2 + 0.1, w / 2 - 0.1, -0.16, z + 0.05, 0.11, G.lit(WARM))
            continue
        for i in range(n):
            x, bare = (i + 0.5 - n / 2) * STEP, (k, i) == nameless
            p = M @ Vector((x, -0.17, z))
            _cup(m, tuple(p), bare or rnd.random() < lit)
            if not bare:
                _strip(m, M, x - 0.05, x + 0.05, -deep - 0.004, z - 0.13, 0.12, slip)
    return n * rows


def _stele(m, S, at, w, h, lod, cols, rnd, face=0, columns=5):
    """A slab of dark stone with names cut in it, on a worn foot. Its front to -y."""
    M = Matrix.Translation(at) @ kit.rot_z(face)
    t = w * 0.13
    m.box((-w * 0.68, -t - 0.22, -0.4), (w * 0.68, t + 0.22, 0.34), S.dressed, M=M, skip=('bottom',))
    m.taper((0, 0), 0.34, h, (w, 2 * t), (w * 0.9, 1.7 * t), P.flat(SLATE), M=M, skip=('bottom',))
    m.taper((0, 0), h, h + 0.3, (w * 1.06, 2.3 * t), (w * 0.5, 1.2 * t), S.dark, M=M)
    cols.append(_turned(M, (-w * 0.68, -t - 0.22, -0.4), (w * 0.68, t + 0.22, 0.34)))
    cols.append(_turned(M, (-w / 2, -t, 0.3), (w / 2, t, h + 0.3)))
    if lod:
        return
    ink = G.dot(CUT)

    def front(z):  # the slab narrows as it goes up
        return -t + 0.15 * t * (z - 0.34) / (h - 0.34) - 0.004
    for c in range(columns):
        x, z = (c + 0.5 - columns / 2) * w * 0.82 / columns, h - 0.3
        while z > 0.8:
            long = rnd.uniform(0.18, 0.34)
            if rnd.random() < 0.86:  # a line still missing
                a, b = 0.026 * w ** 0.5, max(0.72, z - long)
                m.add([(x - a, front(b), b), (x + a, front(b), b), (x + a, front(z), z), (x - a, front(z), z)], [(0, 1, 2, 3)], ink, smooth=False, hint=(0, -1, 0), M=M)
            z -= long + 0.12


# -- the hall and the galleries -------------------------------------------------------------------------------------

HALL = {'ground': 1.8, 'at': (0.0, 1.0), 'low': (10.0, 7.5), 'high': (7.0, 4.8), 'walls': 4.8, 'loft': 3.8, 'skirt': (2.2, 2.4)}


def name_hall(spec, lod=0):
    """One tall hall with a lamp in its roof that never goes out. A posted walk round the ground storey, a smaller storey over it,
    and on the ridge an open cage of black timber round the lamp itself, which is seen from the needles and from the road."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, g, at, a, b = spec['w'], spec['d'], HALL['ground'], HALL['at'], HALL['low'], HALL['high']
    L._terrace(m, S, w, d, g, cols, lod)
    L._stair(m, S, 0, -d / 2, 6.0, g, lod, cols, ramp=True)
    xs, ys = _storey(m, look, S, at, a, 7, 5, g, HALL['walls'], lod, door='F', r=0.2, win=(0.7, 0.52))
    cols.append(((-a[0], at[1] - a[1], g), (a[0], at[1] + a[1], g + HALL['walls'])))
    walk = (a[0] + 1.3, a[1] + 1.3)
    px, py = L._posts(m, look, S, at, walk, 7 if lod < 2 else 1, 5 if lod < 2 else 1, g, g + 4.2, 0.19, lod)
    for x, y in [(x, y) for x in px for y in (py[0], py[-1])] + [(x, y) for x in (px[0], px[-1]) for y in py[1:-1]]:
        cols.append(((x - 0.2, y - 0.2, g), (x + 0.2, y + 0.2, g + 4.2)))
    L._eaves(m, look, px, py, g + 4.2, lod, n=2, reach=0.6)
    z1 = _hip(m, look, at, a, g + HALL['walls'], *HALL['skirt'], lod, top=b, lift=0.5, horn=1.3)
    _storey(m, look, S, at, b, 5, 3, z1, HALL['loft'], lod, r=0.17, win=(0.7, 0.5))
    cols.append(((-b[0], at[1] - b[1], z1 - 0.6), (b[0], at[1] + b[1], z1 + HALL['loft'])))
    z2 = _hip(m, look, at, b, z1 + HALL['loft'], 2.0, 2.7, lod, top=(2.0, 2.0), lift=0.55, horn=1.3)
    # the lamp's cage: a stone kerb, four posts, rails, the lamp, a pointed roof
    y, k = at[1], 1.6
    m.box((-2.05, y - 2.05, z2 - 0.5), (2.05, y + 2.05, z2 + 0.35), look.frame['X'], skip=('bottom',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * k - 0.14, y + sy * k - 0.14, z2 + 0.35), (sx * k + 0.14, y + sy * k + 0.14, z2 + 3.75), look.frame['Z'], skip=('bottom',))
    if lod < 2:
        for f in range(4):
            c = [kit.rot_z(90 * f) @ Vector((s * k, -k, 0)) for s in (-1, 1)]
            for z in (z2 + 0.95, z2 + 3.5):
                m.strut((c[0].x, y + c[0].y, z), (c[1].x, y + c[1].y, z), 0.12, 0.12, look.frame['X' if f % 2 == 0 else 'Y'])
    n = (18, 10, 6)[lod]
    m.lathe([(0, 0.35), (0.9, 0.35), (0.62, 0.62), (0.62, 0.8), (1.05, 0.98), (1.05, 1.1), (0, 1.1)], kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), n=n, M=Matrix.Translation((0, y, z2)), smooth=lod == 0)
    m.lathe([(0.7, 1.1), (1.0, 1.6), (0.98, 2.2), (0.62, 2.75), (0, 3.05)], G.lit(WARM), n=n, M=Matrix.Translation((0, y, z2)), hint=lambda c: Vector((c.x, c.y - y, 0.2)))
    end = _hip(m, look, at, (k, k), z2 + 3.75, 1.4, 2.0, lod, lift=0.45, horn=0.9, ball=True)
    cols.append(((-2.0, y - 2.0, z2 - 0.4), (2.0, y + 2.0, end)))
    # before the hall: a blank board over the door, a lamp between every two posts, four steles, the terrace's rail
    P.panel(m, look.sign, (0, at[1] - a[1] - 0.12, g + 3.55), 3.0, 0.8)
    for i, x in enumerate(zip(px, px[1:])):
        _hanging(m, (sum(x) / 2, py[0], g + 3.78), 0.24, True, lod)
        _hanging(m, (sum(x) / 2, py[-1], g + 3.78), 0.24, i % 3 != 1, lod)
    for s in (-1, 1):
        for x in (5.4, 11.6):
            _stele(m, S, (s * x, -10.6, g), 1.5, 3.0, lod, cols, rnd)
    e, f = w / 2 - 0.25, d / 2 - 0.25
    if lod < 2:
        for p, q in (((-e, -f), (-3.7, -f)), ((3.7, -f), (e, -f)), ((-e, f), (e, f)), ((-e, -f), (-e, f)), ((e, -f), (e, f))):
            L._balustrade(m, S, p, q, g, lod)
            cols.append(((min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, g), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, g + 0.95)))
    things = [_thing(f'nameStele{i}', 'read', (x, -10.6, g + 1.5), (x, -11.75, g), 180) for i, x in enumerate((-11.6, -5.4, 5.4, 11.6))]
    return L._out(m, cols, end + 0.9, things=things)


def lamp_gallery(spec, lod=0):
    """A long roof over a wall of lamps, open to the front: one walks in between the posts and along it. A name under every lamp
    but one."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, g = spec['w'], spec['d'], 0.6
    L._terrace(m, S, w, d, g, cols, lod)
    L._stair(m, S, 0, -d / 2, 5.0, g, lod, cols)
    hx, y0, y1, h, bays = w / 2 - 0.9, -d / 2 + 0.9, d / 2 - 0.9, 3.7, round((w - 1.8) / 3.4)
    ym, hy = (y0 + y1) / 2, (y1 - y0) / 2
    px = [-hx + 2 * hx * i / bays for i in range(bays + 1)]
    for lo, hi in (((-hx, y1 - 0.24, g), (hx, y1, g + h)), *(((s * hx - 0.12, y0 + 1.6, g), (s * hx + 0.12, y1 - 0.24, g + h)) for s in (-1, 1))):
        m.box(lo, hi, look.wall, skip=('bottom',))
        cols.append((lo, hi))
    for x in px:
        for y in (y0, y1 - 0.12):
            m.box((x - 0.14, y - 0.14, g), (x + 0.14, y + 0.14, g + h), look.frame['Z'], skip=('bottom', 'top'))
        cols.append(((x - 0.15, y0 - 0.15, g), (x + 0.15, y0 + 0.15, g + h)))
        if lod == 0:
            P.foot(m, x, y0, g - 0.01, S.dark, size=0.17, height=0.22)
    for y in (y0, y1 - 0.12):
        m.box((-hx - 0.3, y - 0.12, g + h - 0.34), (hx + 0.3, y + 0.12, g + h), look.frame['X'])
    L._eaves(m, look, px, [y0, y1 - 0.12], g + h, lod, n=2, reach=0.55)
    run = 2 * hx / 3
    count = 0
    for k in range(3):  # three walls of lamps, the timbers of the house between them
        x = -hx + run * (k + 0.5)
        count += _niches(m, Matrix.Translation((x, y1 - 0.24, g)), run - 0.36, 5, lod, rnd, nameless=(2, 11) if k == spec.get('bare', -1) else None)
    cols.append(((-hx, y1 - 0.62, g), (hx, y1 - 0.2, g + 3.2)))
    end = _hip(m, look, (0, ym), (hx, hy), g + h, 1.1, 1.9, lod, lift=0.4, horn=1.1)
    for i, x in enumerate(zip(px, px[1:])):
        _hanging(m, (sum(x) / 2, y0, g + h - 0.36), 0.2, i % 4 != 2, lod)
    odd = spec.get('bare', -1)
    bare = -hx + run * (odd + 0.5) + (11.5 - int((run - 0.56) / STEP) / 2) * STEP
    if lod == 0:
        for s in (-1, 1):  # mats to kneel on
            m.lathe([(0, 0), (0.36, 0), (0.4, 0.06), (0.34, 0.12), (0, 0.12)], kit.painted('kitCloth4f6470', '#4f6470', scale=3, depth=0.08), n=12, M=Matrix.Translation((s * run * 0.5, y1 - 1.7, g)))
    things = [_thing('lampNiche', 'light', (-run, y1 - 0.4, g + 1.2), (-run, y1 - 1.35, g), 180), *([_thing('namelessLamp', 'look', (bare, y1 - 0.4, g + 0.55 + 2 * ROW), (bare, y1 - 1.35, g), 180)] if odd >= 0 else []),
              *(_thing(f'mat{i}', 'sit', (s * run * 0.5, y1 - 1.7, g + 0.12), (s * run * 0.5, y1 - 1.7, g), 180) for i, s in enumerate((-1, 1)))]
    return L._out(m, cols, end, things=things, lampCount=count)


# -- the gate -----------------------------------------------------------------------------------------------------------

def _cap(m, look, x, half, z, lod, rise, horn):
    return _hip(m, look, (x, 0), half, z, 0.95, rise, lod, lift=0.4, horn=horn)


def lamp_gate(spec, lod=0):
    """Where the unlit road ends: a gate of three roofs, its board left blank, and to either side a wall of lamps, one for every
    traveller the sect has walked home. A road of six metres goes through; people on foot use the side ways."""
    look, S, m, rnd, cols = _begin(spec, lod)
    inner, outer, wing = 3.8, 7.2, spec['w'] / 2
    for x in (-outer, -inner, inner, outer):
        top = 8.0 if abs(x) == inner else 6.0
        m.box((x - 0.55, -0.95, -1.5), (x + 0.55, 0.95, 0.85), S.face, skip=('bottom',))
        m.box((x - 0.64, -1.04, 0.85), (x + 0.64, 1.04, 1.02), S.dressed)
        m.box((x - 0.26, -0.26, 1.02), (x + 0.26, 0.26, top), look.frame['Z'], skip=('bottom',))
        cols += [((x - 0.64, -1.04, -1.5), (x + 0.64, 1.04, 1.02)), ((x - 0.28, -0.28, 1.0), (x + 0.28, 0.28, top))]
        if lod < 2:
            for s in (-1, 1):
                m.strut((x, s * 0.88, 1.0), (x, s * 0.2, 3.0), 0.16, 0.16, look.frame['Z'])
    for a, b, z in ((-outer, -inner, 4.6), (inner, outer, 4.6), (-outer, -inner, 5.7), (inner, outer, 5.7), (-inner, inner, 5.5), (-inner, inner, 7.4)):
        m.box((a, -0.16, z - 0.22), (b, 0.16, z + 0.22), look.frame['X'])
    for f in (0, 180):
        P.panel(m, look.sign, (0, -0.1 if f == 0 else 0.1, 6.46), 3.6, 1.3, face=f, depth=0.05)
    end = _cap(m, look, 0, (inner + 0.35, 0.75), 8.05, lod, 1.7, 1.1)
    for s in (-1, 1):
        _cap(m, look, s * (inner + outer + 0.5) / 2, ((outer - inner) / 2 - 0.1, 0.65), 6.05, lod, 1.15, 0.9)
    count = 0
    for s in (-1, 1):  # the walls of lamps, both faces
        x0, x1 = sorted((s * (outer + 0.55), s * wing))
        mid, long = (x0 + x1) / 2, x1 - x0
        m.box((x0, -0.62, -1.5), (x1, 0.62, 0.3), S.base, skip=('bottom',))
        m.box((x0 + 0.05, -0.2, 0.3), (x1 - 0.05, 0.2, 3.1), look.wall, skip=('bottom',))
        for f in (0, 180):
            M = Matrix.Translation((mid, -0.2 if f == 0 else 0.2, 0.3)) @ kit.rot_z(f)
            count += _niches(m, M, long - 0.2, 4, lod, rnd, z0=0.42, lit=0.88)
        cols.append(((x0, -0.62, -1.5), (x1, 0.62, 3.4)))
        _cap(m, look, mid, (long / 2, 0.55), 3.1, lod, 0.85, 0.7)
        cols.append(((x0, -1.2, 3.0), (x1, 1.2, 4.0)))
    big, small = 0.26, 0.2
    for x, z in ((-2.4, 5.3), (0, 5.3), (2.4, 5.3), (-5.5, 4.4), (5.5, 4.4)):
        for y in (-0.42, 0.42):
            if lod == 0:
                m.box((x - 0.03, min(0, y) - (0.03 if y < 0 else 0), z - 0.02), (x + 0.03, max(0, y) + (0.03 if y > 0 else 0), z + 0.04), look.frame['Y'])
            _hanging(m, (x, y, z), big if abs(x) < 3 else small, True, lod)
    for s in (-1, 1):
        _stele(m, S, (s * 9.6, -2.9, 0), 1.3, 2.4, lod, cols, rnd, columns=4)
    things = [_thing('gateStele', 'read', (-9.6, -2.9, 1.3), (-9.6, -4.0, 0), 180), _thing('lampNiche', 'light', (9.9, -0.5, 1.2), (9.9, -1.35, 0), 180)]
    return L._out(m, cols, end, things=things, lampCount=count, passages=[{'x': 0.0, 'w': round(2 * inner - 1.28, 2), 'h': round(5.3 - 0.32 - 1.8 * big, 2)}, *({'x': s * (inner + outer) / 2, 'w': round(outer - inner - 1.28, 2), 'h': round(4.4 - 0.32 - 1.8 * small, 2)} for s in (-1, 1))])


# -- where one sleeps ----------------------------------------------------------------------------------------------------

INN = {'ground': 0.6, 'at': (0.0, 0.5), 'half': (10.5, 5.5), 'low': 3.6, 'high': 3.4}


def _two_storeys(m, look, S, at, half, bays, g, low, high, lod, cols, reach, rise, top):
    """Two storeys, one straight on the other, a narrow roof running round between them. Gives where the roof ends."""
    (hx, hy), (nx, ny), (cx, cy) = half, bays, at
    xs, ys = _storey(m, look, S, at, half, nx, ny, g, low, lod, door='F', r=0.15, win=(0.62, 0.46))
    L._eaves(m, look, xs, ys, g + low - 0.42, lod, n=2, reach=0.6)
    _hip(m, look, at, half, g + low, reach, 0.75, lod, top=(hx, hy), lift=0.3, horn=0.8)
    _storey(m, look, S, at, half, nx, ny, g + low, high, lod, r=0.14, win=(0.6, 0.46))
    cols.append(((cx - hx, cy - hy, g), (cx + hx, cy + hy, g + low + high)))
    return _hip(m, look, at, half, g + low + high, reach + 0.3, rise, lod, top=top, lift=0.45, horn=1.1, pearl=False)


def mourners_inn(spec, lod=0):
    """The inn beside the gate, for those who have come to light a lamp for somebody. Two low storeys, a bench along the front,
    and a rack of cold lamps by the door: each guest carries one up the hill."""
    look, S, m, rnd, cols = _begin(spec, lod)
    g, at, half = INN['ground'], INN['at'], INN['half']
    L._terrace(m, S, spec['w'], spec['d'], g, cols, lod)
    L._stair(m, S, 0, -spec['d'] / 2, 3.4, g, lod, cols)
    end = _two_storeys(m, look, S, at, half, (7, 3), g, INN['low'], INN['high'], lod, cols, 1.5, 2.7, None)
    y = at[1] - half[1]
    P.panel(m, look.sign, (0, y - 0.12, g + 2.92), 2.0, 0.42)
    for s in (-1, 1):
        _hanging(m, (s * 1.7, y - 0.75, g + 2.88), 0.17, True, lod)
        _hanging(m, (s * 8.9, y - 0.75, g + 2.88), 0.17, True, lod)
        if lod < 2:
            m.box((s * 6.0 - 1.4, y - 0.62, g + 0.38), (s * 6.0 + 1.4, y - 0.22, g + 0.46), look.wood['X'])
            for x in (-1.2, 1.2):
                m.box((s * 6.0 + x - 0.06, y - 0.58, g), (s * 6.0 + x + 0.06, y - 0.26, g + 0.38), look.wood['Z'], skip=('bottom', 'top'))
        cols.append(((s * 6.0 - 1.4, y - 0.62, g), (s * 6.0 + 1.4, y - 0.2, g + 0.46)))
    x = 3.0  # the rack of cold lamps
    if lod < 2:
        for sx in (-0.75, 0.75):
            m.box((x + sx - 0.05, y - 0.55, g), (x + sx + 0.05, y - 0.45, g + 1.75), look.frame['Z'], skip=('bottom',))
        for z in (0.95, 1.7):
            m.box((x - 0.85, y - 0.54, g + z), (x + 0.85, y - 0.46, g + z + 0.08), look.frame['X'])
            for k in range(4):
                _hanging(m, (x - 0.54 + 0.36 * k, y - 0.5, g + z + 0.05), 0.12, False, lod)
    cols.append(((x - 0.85, y - 0.68, g), (x + 0.85, y - 0.3, g + 1.8)))
    things = [_thing('coldLamps', 'take', (x, y - 0.5, g + 1.2), (x, y - 1.3, g), 180), *(_thing(f'bench{i}', 'sit', (s * 6.0, y - 0.42, g + 0.46), (s * 6.0, y - 1.05, g), 0) for i, s in enumerate((-1, 1)))]
    return L._out(m, cols, end, things=things)


NEEDLE = {'ground': 0.5, 'at': (0.0, 0.9), 'half': (3.9, 3.2), 'low': 3.6, 'high': 3.3}


def needle_house(spec, lod=0):
    """An elder's house on the flat top of a black needle. A collar of stone grips the rock, a walk with a rail goes round, and
    the rail is open only in front, where the chain bridge comes in."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, g, at, half = spec['w'], spec['d'], NEEDLE['ground'], NEEDLE['at'], NEEDLE['half']
    m.taper((0, 0), -7.0, -0.25, (w - 2.6, d - 2.6), (w - 0.2, d - 0.2), S.base, skip=('bottom', 'top'))
    m.box((-w / 2, -d / 2, -0.25), (w / 2, d / 2, 0), S.dressed, skip=())
    cols.append(((-w / 2, -d / 2, -7.0), (w / 2, d / 2, 0)))
    if lod < 2:  # beams that hold the walk up over the edge
        for i in range(5):
            x = -w / 2 + 0.7 + (w - 1.4) * i / 4
            for s in (-1, 1):
                m.strut((x, s * (d / 2 - 0.35), -0.3), (x * 0.86, s * (d / 2 - 1.15), -2.6), 0.18, 0.18, look.frame['Z'])
    L._terrace(m, S, w - 2.6, 9.4, g, cols, lod, z0=-0.2)
    L._stair(m, S, 0, -4.7, 2.2, g, lod, cols, skirt=0.2)
    e, f = w / 2 - 0.2, d / 2 - 0.2
    for p, q in (((-e, -f), (-1.6, -f)), ((1.6, -f), (e, -f)), ((-e, f), (e, f)), ((-e, -f), (-e, f)), ((e, -f), (e, f))):
        if lod == 0:
            P.railing(m, p, q, 0, look.frame, height=0.95, post=0.06)
        elif lod == 1:
            m.box((min(p[0], q[0]) - 0.05, min(p[1], q[1]) - 0.05, 0.85), (max(p[0], q[0]) + 0.05, max(p[1], q[1]) + 0.05, 0.97), look.frame['X'])
        cols.append(((min(p[0], q[0]) - 0.08, min(p[1], q[1]) - 0.08, 0), (max(p[0], q[0]) + 0.08, max(p[1], q[1]) + 0.08, 1.05)))
    end = _two_storeys(m, look, S, at, half, (3, 2), g, NEEDLE['low'], NEEDLE['high'], lod, cols, 1.2, 2.6, None)
    y = at[1] - half[1]
    for s in (-1, 1):
        _hanging(m, (s * 1.5, y - 0.6, g + 2.88), 0.17, True, lod)
        # the lamps at the bridge's end: a post each side, the lamp standing on it, clear of whoever comes across
        m.box((s * 1.6 - 0.1, -f - 0.1, 0), (s * 1.6 + 0.1, -f + 0.1, 1.45), look.frame['Z'], skip=('bottom',))
        _standing(m, (s * 1.6, -f, 1.45), s > 0, lod)
        cols.append(((s * 1.6 - 0.1, -f - 0.1, 0), (s * 1.6 + 0.1, -f + 0.1, 1.9)))
    return L._out(m, cols, end)


# -- the chains ------------------------------------------------------------------------------------------------------------

def chain_span(spec, lod=0):
    """A chain bridge between two needles: black boards on two great chains, two more for a hand rail, and a small lamp on every
    third post. As the sect of the Azure sky's chain bridges (sectspans.py): x runs from one end to the other, z 0 is halfway
    between their heights, and the world's build gives its line (span, width, ya, yb, and rise, how far the middle hangs: < 0)."""
    m, b, rnd, cols = kit.Model(L._name(spec, lod)), spec['line'], random.Random(spec['seed']), []
    h, half = b['width'] / 2, b['span'] / 2

    def line(x):
        t = min(1.0, max(0.0, (x + half) / b['span']))
        return (b['yb'] - b['ya']) * (t - 0.5) + b['rise'] * 4 * t * (1 - t)
    xs, iron, dark, wood = B._spaced(-half, half, 2.6), _iron(), P.timber(BLACK), P.timber(WOOD)
    far = xs if lod < 2 else xs[::3] + ([xs[-1]] if (len(xs) - 1) % 3 else [])
    for s in (-1, 1):
        y = s * (h - 0.12)
        sectspans._chain(m, [(x, s * (h - 0.4), line(x) - 0.3) for x in far], 0.08, lod, iron)
        sectspans._chain(m, [(x, y, line(x) + 1.05) for x in far], 0.05, lod, iron)
        if lod < 2:
            sectspans._chain(m, [(x, y, line(x) + 0.55) for x in xs], 0.032, 1, iron)
            for i, x in enumerate(xs):
                z = line(x)
                m.box((x - 0.07, y - 0.07, z - 0.34), (x + 0.07, y + 0.07, z + 1.16), dark['Z'])
                if i % 3 == (1 if s > 0 else 2) and lod == 0:  # a lamp on the post, under a slate of its own
                    m.box((x - 0.1, y - 0.1, z + 1.16), (x + 0.1, y + 0.1, z + 1.2), dark['X'])
                    m.box((x - 0.075, y - 0.075, z + 1.2), (x + 0.075, y + 0.075, z + 1.42), _paper(True), skip=('bottom', 'top'))
                    m.taper((x, y), z + 1.42, z + 1.54, (0.3, 0.3), (0.06, 0.06), G.dot(TILE))
                elif i % 3 == (1 if s > 0 else 2):
                    m.box((x - 0.075, y - 0.075, z + 1.2), (x + 0.075, y + 0.075, z + 1.42), _paper(True), skip=('bottom',))
        for p, q in zip(xs, xs[1:]):
            za, zb = line(p), line(q)
            cols.append(((p, min(y, y + s * 0.12), min(za, zb) - 0.3), (q, max(y, y + s * 0.12), max(za, zb) + 1.1)))
    if lod < 2:
        for x in xs:
            m.box((x - 0.09, -h - 0.02, line(x) - 0.25), (x + 0.09, h + 0.02, line(x) - 0.1), dark['Y'])
    if lod == 0:
        n = round(b['span'] / 0.38)
        step = b['span'] / n
        for i in range(n):
            x = -half + (i + 0.5) * step
            R = Matrix.Translation((x, rnd.uniform(-0.05, 0.05), line(x) - rnd.uniform(0, 0.02))) @ Matrix.Rotation(-math.atan2(line(x + 0.1) - line(x - 0.1), 0.2), 4, 'Y') @ kit.rot_z(rnd.uniform(-0.8, 0.8))
            m.box((-step / 2 + 0.02, -h + 0.07, -0.09), (step / 2 - 0.02, h - 0.07, 0), wood['Y'], M=R)
    else:
        B._run(m, wood['Y'], B._spaced(-half, half, 2.6), line, -h + 0.07, h - 0.07, -0.09, 0)
    return L._out(m, cols if lod == 0 else [], abs(b['yb'] - b['ya']) / 2 + 2.0, form='bridge', eave=round(b['yb'] - b['ya'], 3))


def chain_head(spec, lod=0):
    """Where a chain bridge is made fast: a sill of worn stone, two squat pillars the chains go into, and a guard's lamp on each.
    The bridge comes in from the front, its boards level with the sill."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, way = spec['w'], spec['d'], spec['way'] / 2
    m.box((-w / 2, -d / 2, -3.0), (w / 2, d / 2, 0), S.dressed, skip=('bottom',))
    cols.append(((-w / 2, -d / 2, -3.0), (w / 2, d / 2, 0)))
    ring = kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
    for s in (-1, 1):
        x = s * (way + 0.48)
        m.taper((x, 0), 0, 1.7, (0.95, 1.5), (0.78, 1.2), S.face, skip=('bottom',))
        m.box((x - 0.5, -0.72, 1.7), (x + 0.5, 0.72, 1.86), S.dressed)
        cols.append(((x - 0.475, -0.75, 0), (x + 0.475, 0.75, 1.86)))
        if lod < 2:
            for z in (0.55, 1.05):
                m.lathe([(0.1, 0), (0.19, 0), (0.19, 0.09), (0.1, 0.09)], ring, n=10 if lod == 0 else 6, M=Matrix.Translation((s * (way + 0.12), -0.7, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), loop=True)
        _standing(m, (x, 0, 1.86), True, lod)
    return L._out(m, cols, 2.7)


def _standing(m, at, lit, lod):
    """A square paper lamp in a black frame under a slate cap: on a pillar, a post or a wall."""
    x, y, z = at
    dark = P.timber(BLACK)
    m.box((x - 0.17, y - 0.17, z + 0.06), (x + 0.17, y + 0.17, z + 0.5), _paper(lit), skip=('bottom', 'top'))
    m.taper((x, y), z + 0.52, z + 0.76, (0.72, 0.72), (0.1, 0.1), G.dot(TILE))
    if lod:
        return
    m.box((x - 0.22, y - 0.22, z), (x + 0.22, y + 0.22, z + 0.06), dark['X'])
    m.box((x - 0.21, y - 0.21, z + 0.48), (x + 0.21, y + 0.21, z + 0.53), dark['X'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((x + sx * 0.18 - 0.025, y + sy * 0.18 - 0.025, z + 0.05), (x + sx * 0.18 + 0.025, y + sy * 0.18 + 0.025, z + 0.49), dark['Z'], skip=('bottom', 'top'))


# -- the craftsmen's and the farmers' ----------------------------------------------------------------------------------------

INCENSE = {'ground': 0.45, 'at': (0.0, 0.4), 'half': (7.0, 4.6), 'walls': 3.9}


def incense_house(spec, lod=0):
    """Where the Soul-Calming Incense is ground, rolled and dried: one broad room, and on the ridge a long louvred lantern that
    lets the smoke out."""
    look, S, m, rnd, cols = _begin(spec, lod)
    g, at, half, h = INCENSE['ground'], INCENSE['at'], INCENSE['half'], INCENSE['walls']
    L._terrace(m, S, spec['w'], spec['d'], g, cols, lod)
    L._stair(m, S, 0, -spec['d'] / 2, 3.0, g, lod, cols)
    xs, ys = _storey(m, look, S, at, half, 5, 3, g, h, lod, door='F', r=0.16, win=(0.62, 0.46))
    cols.append(((-half[0], at[1] - half[1], g), (half[0], at[1] + half[1], g + h)))
    L._eaves(m, look, xs, ys, g + h, lod, n=2, reach=0.6)
    vent = (3.6, 1.0)
    z = _hip(m, look, at, half, g + h, 1.5, 2.1, lod, top=vent, lift=0.4, horn=1.0)
    y = at[1]
    m.box((-vent[0], y - vent[1], z - 0.4), (vent[0], y + vent[1], z + 1.0), P.flat(SLATE), skip=('bottom',))
    if lod < 2:
        for i in range(7):
            x = -vent[0] + 2 * vent[0] * i / 6
            for s in (-1, 1):
                m.box((x - 0.07, y + s * vent[1] - 0.07, z), (x + 0.07, y + s * vent[1] + 0.07, z + 1.0), look.frame['Z'], skip=('bottom', 'top'))
        for k in range(4):
            for s in (-1, 1):
                m.box((-vent[0], y + s * (vent[1] + 0.03) - 0.05, z + 0.14 + 0.22 * k), (vent[0], y + s * (vent[1] + 0.03) + 0.05, z + 0.19 + 0.22 * k), look.wood['X'])
    end = _hip(m, look, at, vent, z + 1.0, 0.8, 1.0, lod, lift=0.3, horn=0.8)
    cols.append(((-vent[0], y - vent[1], z - 0.4), (vent[0], y + vent[1], end)))
    for s in (-1, 1):
        _hanging(m, (s * 1.7, at[1] - half[1] - 0.7, g + h - 0.95), 0.2, True, lod)
    P.panel(m, look.sign, (0, at[1] - half[1] - 0.12, g + 3.05), 1.9, 0.44)
    return L._out(m, cols, end)


def shade_house(spec, lod=0):
    """A house of slats for soul orchids, which burn in the sun: low walls, a roof half open, four raised beds and an aisle
    between them. One walks in at the front and out at the back."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, h, way = spec['w'], spec['d'], 3.0, 1.15
    hx, hy, bays = w / 2 - 0.3, d / 2 - 0.4, 5
    px = [-hx + 2 * hx * i / bays for i in range(bays + 1)]
    m.box((-hx - 0.2, -hy - 0.2, -0.5), (hx + 0.2, hy + 0.2, 0.06), S.dressed, skip=('bottom',))
    cols.append(((-hx - 0.2, -hy - 0.2, -0.5), (hx + 0.2, hy + 0.2, 0.06)))
    for x in px:
        for s in (-1, 1):
            m.box((x - 0.09, s * hy - 0.09, 0), (x + 0.09, s * hy + 0.09, h), look.frame['Z'], skip=('bottom',))
            m.strut((x, s * (hy + 0.35), h - 0.12), (x, 0, h + 1.35), 0.12, 0.14, look.frame['Y'])
        cols += [((x - 0.1, s * hy - 0.1, 0), (x + 0.1, s * hy + 0.1, h)) for s in (-1, 1)]
    for s in (-1, 1):
        m.box((-hx - 0.3, s * hy - 0.08, h - 0.2), (hx + 0.3, s * hy + 0.08, h), look.frame['X'])
        x0, x1 = (-hx, hx)
        for a, b in ((x0, -way), (way, x1)):  # a low wall, and slats over it
            m.box((a, s * hy - 0.06, 0), (b, s * hy + 0.06, 0.85), look.wall, skip=('bottom',))
            cols.append(((a, s * hy - 0.1, 0), (b, s * hy + 0.1, h - 0.2)))
            for k in range(6 if lod == 0 else 3 if lod == 1 else 0):
                z = 1.02 + k * (1.8 / (6 if lod == 0 else 3))
                m.box((a, s * hy - 0.03, z), (b, s * hy + 0.03, z + (0.12 if lod == 0 else 0.3)), look.wood['X'])
        m.box((s * hx - 0.06, -hy, 0), (s * hx + 0.06, hy, 0.85), look.wall, skip=('bottom',))
        cols.append(((s * hx - 0.1, -hy, 0), (s * hx + 0.1, hy, h - 0.2)))
        for k in range(6 if lod == 0 else 3 if lod == 1 else 0):
            z = 1.02 + k * (1.8 / (6 if lod == 0 else 3))
            m.box((s * hx - 0.03, -hy, z), (s * hx + 0.03, hy, z + (0.12 if lod == 0 else 0.3)), look.wood['Y'])
        for x in (-way, way):
            m.box((x - 0.08, s * hy - 0.08, 0), (x + 0.08, s * hy + 0.08, 2.72), look.frame['Z'], skip=('bottom',))
        # the roof's slats, across the rafters, and a mat of reed laid over every other bay
        reed, n = P.flat(REED), (14, 7, 0)[lod]
        up = 1.47 / (hy + 0.35)

        def on(y):
            return h - 0.02 + (hy + 0.35 - y) * up
        for k in range(n):
            y = 0.12 + (hy + 0.25) * k / n
            v = (hy + 0.35) / n * 0.5
            m.add([(-hx - 0.45, s * y, on(y)), (hx + 0.45, s * y, on(y)), (hx + 0.45, s * (y + v), on(y + v)), (-hx - 0.45, s * (y + v), on(y + v)),
                   (-hx - 0.45, s * y, on(y) + 0.04), (hx + 0.45, s * y, on(y) + 0.04), (hx + 0.45, s * (y + v), on(y + v) + 0.04), (-hx - 0.45, s * (y + v), on(y + v) + 0.04)],
                  [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)], look.wood['X'], smooth=False)
        for a, b in [(px[i], px[i + 1]) for i in (range(0, bays, 2) if lod < 2 else ())] or [(-hx - 0.45, hx + 0.45)]:
            y0, y1 = 0.05, hy + (0.1 if s > 0 else 0.3)
            v = [(a + 0.1, s * y0, on(y0) + 0.06), (b - 0.1, s * y0, on(y0) + 0.06), (b - 0.1, s * y1, on(y1) + 0.06), (a + 0.1, s * y1, on(y1) + 0.06)]
            m.add(v + [(x, y, z + 0.05) for x, y, z in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], reed, smooth=False)
    m.box((-hx - 0.5, -0.09, h + 1.36), (hx + 0.5, 0.09, h + 1.54), look.frame['X'])
    # .. the beds
    earth, stone, bed = P.flat('#3f3438'), P.flat(FOOT), (hx - way - 0.75, 1.35)
    things = []
    for i, (sx, sy) in enumerate(((-1, 1), (1, 1), (-1, -1), (1, -1))):
        x, y = sx * (way + 0.35 + bed[0] / 2 + 0.15), sy * (hy - 0.3 - bed[1] / 2)
        lo, hi = (x - bed[0] / 2, y - bed[1] / 2), (x + bed[0] / 2, y + bed[1] / 2)
        m.box((*lo, 0.06), (*hi, 0.5), stone, skip=('bottom', 'top'))
        m.box((lo[0] + 0.06, lo[1] + 0.06, 0.3), (hi[0] - 0.06, hi[1] - 0.06, 0.46), earth if lod < 2 else G.dot('#4f5f58'), skip=('bottom',))
        cols.append(((*lo, 0), (*hi, 0.5)))
        things.append(_thing(f'orchidBed{i}', 'gather', (x, y, 0.6), (x, y - sy * (bed[1] / 2 + 0.5), 0.06), 180 if sy > 0 else 0))
        for k in range(8 if lod < 2 else 0):
            q = (x + (k - 3.5) * (bed[0] - 0.4) / 8, y + (0.32 if k % 2 else -0.32), 0.46)
            if lod == 1:  # from farther off: a tuft, and its flowers as one
                for f in (0, 1):
                    a = Vector((0.45, 0.1, 0)) if f else Vector((0.1, 0.38, 0))
                    p = Vector(q)
                    for hint in (1, -1):
                        m.add([p - a, p + a, p + a + Vector((0, 0, 0.45)), p - a + Vector((0, 0, 0.45))], [(0, 1, 2, 3)], G.dot('#4f5f58'), smooth=False, hint=(hint * a.y, -hint * a.x, 0))
                m.box((q[0] - 0.12, q[1] - 0.12, q[2] + 0.42), (q[0] + 0.12, q[1] + 0.12, q[2] + 0.52), G.dot('#8f7ad0'), skip=('bottom',))
                continue
            _orchids(m, rnd, q)
    if lod < 2:  # by the way in: a tub of rain, and a lamp under the ridge
        m.lathe([(0, 0.06), (0.42, 0.06), (0.5, 0.75), (0.44, 0.75), (0.4, 0.6), (0, 0.6)], P.planked(WOOD, 0.14), n=12 if lod == 0 else 7, smooth=False, M=Matrix.Translation((-hx + 0.75, 0, 0)))
        m.lathe([(0.41, 0.66), (0, 0.66)], kit.painted('stillWater', '#17121f', scale=2, depth=0.03, rough=0.5), n=10, hint=(0, 0, 1), M=Matrix.Translation((-hx + 0.75, 0, 0)))
        m.box((hx - 1.15, -0.55, 0.78), (hx - 0.45, 0.55, 0.86), look.wood['Y'])  # the potting bench
        for y in (-0.45, 0.45):
            m.box((hx - 1.1, y - 0.05, 0.06), (hx - 0.5, y + 0.05, 0.78), look.wood['Z'], skip=('bottom', 'top'))
    if lod == 0:
        for k, y in enumerate((-0.32, 0.0, 0.3)):
            m.lathe([(0, 0.86), (0.1, 0.86), (0.14, 1.02), (0.11, 1.02), (0, 0.98)], G.dot('#5a4636'), n=8, M=Matrix.Translation((hx - 0.8 + 0.1 * (k % 2), y, 0)))
    cols += [((-hx + 0.3, -0.45, 0), (-hx + 1.2, 0.45, 0.75)), ((hx - 1.15, -0.55, 0), (hx - 0.45, 0.55, 0.86))]
    for x in (-2.8, 2.8):
        _hanging(m, (x, 0, h + 1.3), 0.2, True, lod)
    things += [_thing('rainTub', 'water', (-hx + 0.75, 0, 0.7), (-hx + 1.75, 0, 0.06), -90), _thing('pottingBench', 'work', (hx - 0.8, 0, 0.9), (hx - 1.7, 0, 0.06), 90)]
    return L._out(m, cols, h + 1.6, things=things, passages=[{'x': 0.0, 'w': round(2 * way - 0.16, 2), 'h': 2.8}])


def _orchids(m, rnd, at):
    """Soul orchids: dark strap leaves and a spray of violet flowers that shine a little. Lighter than the ones one gathers."""
    leafc, petal, heart = G.dot('#4f5f58'), G.dot('#8f7ad0'), P.flat('#a884e0', name='soulGlow')
    for k in range(2):
        a = k * 3.1 + rnd.random()
        p = Vector(at) + G.turn(a) * 0.26
        for j in range(5):
            G.leaf(m, p, G.turn(2 * math.pi * j / 5 + a), rnd.uniform(0.3, 0.42), 0.055, leafc, droop=0.9, rise=1.15, cup=0.5, parts=2)
        top = p + Vector((0, 0, rnd.uniform(0.42, 0.55))) + G.turn(a) * 0.14
        m.strut(p, top, 0.02, 0.02, leafc)
        for j in range(3):
            q = p + (top - p) * (0.6 + 0.2 * j)
            c = q + G.turn(j * 2.1) * 0.04
            for i in range(4):
                b = G.turn(2 * math.pi * i / 4 + j)
                side = Vector((-b.y, b.x, 0)) * 0.03
                m.add([c, c + b * 0.05 - side + Vector((0, 0, 0.02)), c + b * 0.1, c + b * 0.05 + side + Vector((0, 0, 0.02))], [(0, 1, 2, 3)], petal, smooth=False, hint=(0, 0, 1))
            m.box(tuple(c - Vector((0.015, 0.015, 0))), tuple(c + Vector((0.015, 0.015, 0.03))), heart, skip=('bottom',))


# -- what stands about: every lamp once lit, once not ------------------------------------------------------------------------------

def _road_lamp(m, spec):
    """The lamps of the road to the gate: a black post on a stone foot, a square lamp under a slate cap, at a walker's height."""
    m.taper((0, 0), -0.3, 0.34, (0.62, 0.62), (0.44, 0.44), P.stone(0.6, 0.3, hexcol=FOOT), skip=('bottom',))
    m.box((-0.08, -0.08, 0.34), (0.08, 0.08, 1.72), P.timber(BLACK)['Z'], skip=('bottom', 'top'))
    m.box((-0.13, -0.13, 1.62), (0.13, 0.13, 1.72), P.timber(BLACK)['X'])
    _standing(m, (0, 0, 1.72), spec['lit'], 0)


def _hung_lamp(m, spec):
    _hanging(m, (0, 0, 0), 0.2, spec['lit'], 0)


def _niche_lamp(m, spec):
    """One lamp of a gallery, larger than those on its walls, for the niche one lights with one's own hand."""
    _cup(m, (0, 0, 0), spec['lit'], s=1.5, n=10)


def _hand_lamp(m, spec):
    """The lamp a night walker carries, and a mourner: paper on a hoop, a wooden grip over it. It stands on its own foot."""
    _hanging(m, (0, 0, 0.555), 0.13, spec['lit'], 0)
    m.strut((-0.13, 0, 0.555), (0.13, 0, 0.555), 0.028, 0.028, P.timber(WOOD)['X'])


def _floating_lamp(m, spec):
    """A paper lamp on a wooden dish, to be set on water."""
    m.lathe([(0, 0), (0.17, 0), (0.22, 0.05), (0.2, 0.05), (0, 0.03)], P.timber(WOOD)['X'], n=10)
    m.box((-0.1, -0.1, 0.04), (0.1, 0.1, 0.26), _paper(spec['lit']), skip=('bottom', 'top'))


def _name_stele(m, spec):
    """A small stele of names, for a roadside."""
    _stele(m, Stones(), (0, 0, 0), 0.9, 1.7, 0, [], random.Random(spec['seed']), columns=3)


def _incense_rack(m, spec):
    """Sticks of incense drying in the open: bundles stood on trays, two trays high."""
    wood, rnd = P.timber(WOOD), random.Random(spec['seed'])
    for x in (-1.0, 1.0):
        for y in (-0.28, 0.28):
            m.box((x - 0.04, y - 0.04, 0), (x + 0.04, y + 0.04, 1.5), wood['Z'], skip=('bottom',))
    for z in (0.4, 1.05):
        m.box((-1.05, -0.32, z), (1.05, 0.32, z + 0.05), wood['X'])
        for k in range(12):
            x, y = -0.86 + 0.156 * k, rnd.uniform(-0.12, 0.12)
            a = Vector((x, y, z + 0.05))
            m.lathe([(0.035, 0), (0.075, 0.38), (0, 0.38)], G.dot('#6a4038' if k % 3 else '#7a6238'), n=6, smooth=False, M=Matrix.Translation(a), hint=lambda c, o=a: Vector((c.x - o.x, c.y - o.y, 0.1)))


L.RECIPES.update({'lampNameHall': name_hall, 'lampGallery': lamp_gallery, 'lampGate': lamp_gate, 'mournersInn': mourners_inn, 'needleHouse': needle_house,
                  'lampChain': chain_span, 'lampChainHead': chain_head, 'incenseHouse': incense_house, 'orchidShade': shade_house})
kits.PROPS.update({'lampRoad': _road_lamp, 'lampHung': _hung_lamp, 'lampNiche': _niche_lamp, 'lampHand': _hand_lamp, 'lampFloat': _floating_lamp, 'lampStele': _name_stele, 'lampIncense': _incense_rack})


def _chain(name, span, width, up, sag):
    return name, span, width, {'land': 'lampChain', 'line': {'name': name, 'span': span, 'width': width, 'ya': 0.0, 'yb': up, 'rise': sag, 'kind': 'chain'}}


# name, footprint, recipe. The two chain bridges are samples: the world's build writes the real ones when the needles are measured.
BUILDINGS = [
    ('lampNameHall', 30.0, 26.0, {'land': 'lampNameHall'}),
    ('lampGalleryA', 27.0, 6.4, {'land': 'lampGallery', 'bare': 1}),
    ('lampGalleryB', 27.0, 6.4, {'land': 'lampGallery'}),
    ('lampGate', 25.0, 4.0, {'land': 'lampGate'}),
    ('mournersInn', 24.0, 15.0, {'land': 'mournersInn'}),
    ('needleHouse', 13.0, 13.6, {'land': 'needleHouse'}),
    _chain('lampChainA', 24.0, 2.4, 0.0, -0.9),
    _chain('lampChainB', 38.0, 2.4, 3.0, -1.3),
    ('lampChainHead', 5.2, 2.2, {'land': 'lampChainHead', 'way': 2.4}),
    ('incenseHouse', 17.0, 12.0, {'land': 'incenseHouse'}),
    ('orchidShade', 16.0, 7.0, {'land': 'orchidShade'}),
]

_POST, _NONE = [((-0.22, -0.22, 0), (0.22, 0.22, 2.4))], []
PROPS = [(f'{n}{"Lit" if lit else "Unlit"}', w, d, {'prop': p, 'lit': lit}, c) for n, w, d, p, c in (
    ('lampRoad', 0.8, 0.8, 'lampRoad', _POST), ('lampHung', 0.4, 0.4, 'lampHung', _NONE), ('lampNiche', 0.3, 0.3, 'lampNiche', _NONE),
    ('lampHand', 0.3, 0.3, 'lampHand', _NONE), ('lampFloat', 0.45, 0.45, 'lampFloat', _NONE)) for lit in (True, False)] + [
    ('lampStele', 1.3, 0.8, {'prop': 'lampStele'}, [((-0.62, -0.34, 0), (0.62, 0.34, 0.34)), ((-0.45, -0.12, 0.3), (0.45, 0.12, 2.0))]),
    ('lampIncenseRack', 2.2, 0.8, {'prop': 'lampIncense'}, [((-1.05, -0.32, 0), (1.05, 0.32, 1.5))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
