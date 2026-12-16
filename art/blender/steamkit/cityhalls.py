"""Cloudrest's own great buildings, built from the shapes of landmarks.py and sect.py: the auction house with its gallery,
the pagoda one can climb, the drum tower on the market's gateway (kits.gate_base has the stair up to it) and the small
shrine of the wards. cityrooms.py furnishes the ones with a door.
"""
import math

from mathutils import Matrix, Vector

import kit
import kits
import landmarks as L  # it imports this file in turn: nothing of it is used until a model is built
import parts as P
import rooms

# -- the auction house's gallery -------------------------------------------------------------------------------------

UP, SIDE, FRONT, THICK = 3.6, 2.7, 1.9, 0.25  # its height over the floor, how deep it is along the sides and over the door
STAIR = (1.2, 1.3, 5.0)  # the stair's width, how far from the front it starts, its length


def gallery(X, f, b):
    """The gallery round three sides of a room (its half width, front and back): the stair's opening in the left side, the
    floors as (low, high) corners, and the rail's runs along their open edges."""
    e, (w, start, run) = X - SIDE, STAIR
    well = (-X, -X + w, f + start, f + start + run)
    left = [(lo[:2], hi[:2]) for lo, hi in rooms.floor_cols(-X, -e, f, b, 0, 0, well)]
    floors = [*left, ((e, f), (X, b)), ((-e, f), (e, f + FRONT))]
    rails = [((-e, f + FRONT), (-e, b)), ((e, f + FRONT), (e, b)), ((-e, f + FRONT), (e, f + FRONT))]
    return well, floors, rails


def gallery_cols(X, f, b, z):
    """What the gallery stops you with: its floors, the stair and the rails."""
    well, floors, rails = gallery(X, f, b)
    out = [((*lo, z + UP - THICK), (*hi, z + UP)) for lo, hi in floors]
    out += rooms.stair_cols(*well, z, z + UP) + rooms.rail_cols(well, z + UP)
    return out + [((a[0] - 0.05, a[1] - 0.05, z + UP), (c[0] + 0.05, c[1] + 0.05, z + UP + 0.95)) for a, c in rails]


# -- the drum tower -----------------------------------------------------------------------------------------------------

def _drum(m, look, at, r, half, lod, face=0):
    """A war drum lying on its side, its skins to front and back: a lacquered body, a line of studs round either rim."""
    n = 20 if lod == 0 else 10
    M = Matrix.Translation(at) @ kit.rot_z(face) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    skin, gilt = P.flat('#e6dcc6'), P.flat(P.BRASS, name='kitGilt')
    m.lathe([(0, -half), (r * 0.86, -half)], skin, n=n, M=M, smooth=False)
    m.lathe([(r * 0.86, -half), (r * 0.9, -half * 0.9), (r, 0), (r * 0.9, half * 0.9), (r * 0.86, half)], look.frame['Z'], n=n, M=M)
    m.lathe([(r * 0.86, half), (0, half)], skin, n=n, M=M, smooth=False)
    if lod == 0:
        for s in (-1, 1):
            y = s * half * 0.93
            m.lathe([(r * 0.87, y - 0.03), (r * 0.93, y), (r * 0.87, y + 0.03)], gilt, n=n, M=M)


def _drum_stand(m, look, z):
    """The great drum's: two frames, and a cradle between them."""
    for s in (-1, 1):
        for y in (-0.5, 0.5):
            m.box((s * 1.02 - 0.1, y - 0.1, z), (s * 1.02 + 0.1, y + 0.1, z + 1.75), look.frame['Z'], skip=('bottom',))
        m.box((s * 1.02 - 0.13, -0.85, z), (s * 1.02 + 0.13, 0.85, z + 0.16), look.wood['Y'], skip=('bottom',))
    for y in (-0.5, 0.5):
        m.box((-1.1, y - 0.08, z + 0.62), (1.1, y + 0.08, z + 0.8), look.frame['X'])


def drum_tower(spec, lod=0):
    """Open on every side under its first roof, where the great drum stands and four lesser ones round it; over that a
    lattice storey behind a balcony, and a pointed roof."""
    S, look, m, cols = L.Stones(), L._look(), kit.Model(L._name(spec, lod)), []
    w, z, a, h = spec['w'], 0.32, spec['w'] / 2 - 1.5, 4.5
    corners = [(x * (a - 1.0), y * (a - 1.0), 45 * x * y) for x in (-1, 1) for y in (-1, 1)]
    L._terrace(m, S, w, w, z, cols, lod, z0=-0.1)
    for face, y in ((0, -w / 2), (180, w / 2)):
        L._stair(m, S, 0, y, 3.0, z, lod, cols, face=face, skirt=0.05)
    if lod == 2:
        for x in (-a, a):
            for y in (-a, a):
                m.box((x - 0.25, y - 0.25, z), (x + 0.25, y + 0.25, z + h), look.frame['Z'], skip=('bottom', 'top'))
        m.box((-1.0, -0.8, z + 0.6), (1.0, 0.8, z + 2.9), look.frame['Z'])
    else:
        xs, ys = L._posts(m, look, S, (0, 0), (a, a), 3, 3, z, z + h, 0.24, lod)
        L._eaves(m, look, xs, ys, z + h - 0.32, lod, n=3, reach=0.7)
        m.box((-a, -a, z + h - 0.06), (a, a, z + h), look.wood['X'])
        _drum(m, look, (0, 0, z + 1.95), 1.25, 0.8, lod)
        _drum_stand(m, look, z)
        for x, y, face in corners:
            _drum(m, look, (x, y, z + 1.15), 0.5, 0.36, lod, face=face)
            m.box((x - 0.3, y - 0.3, z), (x + 0.3, y + 0.3, z + 0.62), look.wood['X'], skip=('bottom',))
    if lod == 0:
        for p, q in (((-a, -a), (xs[1], -a)), ((xs[2], -a), (a, -a)), ((-a, a), (xs[1], a)), ((xs[2], a), (a, a)), ((-a, -a), (-a, a)), ((a, -a), (a, a))):
            P.railing(m, p, q, z, look.frame, height=0.8, posts=1)
            cols.append(((p[0] - 0.1, p[1] - 0.1, z), (q[0] + 0.1, q[1] + 0.1, z + 0.9)))
        for s in (-1, 1):
            for y in (-a - 0.5, a + 0.5):
                P.lantern(m, (s * a / 3, y, z + h - 0.5), r=0.34, paper=kits.LANTERN_RED)
            m.strut((s * 1.35, -1.3, z + 0.02), (s * 1.2, -0.95, z + 1.5), 0.05, 0.05, look.wood['Y'])  # its sticks, leaning on the frame
        cols.append(((-1.15, -0.85, z), (1.15, 0.85, z + 3.2)))
        cols += [((x - 0.4, y - 0.4, z), (x + 0.4, y + 0.4, z + 1.65)) for x, y, _ in corners]
        cols += [((x - 0.26, y - 0.26, z), (x + 0.26, y + 0.26, z + h)) for x in xs for y in ys if max(abs(x), abs(y)) > a - 0.1]
    b = a - 0.9
    zz = L._hip(m, look, (0, 0), (a, a), z + h, 1.4, 1.2, lod, top=(b + 0.25, b + 0.25), lift=0.5, horn=1.5)
    m.box((-b, -b, zz - 0.8), (b, b, zz + 0.1), look.frame['X'], skip=('bottom',))
    z2, h2 = zz + 0.16, 3.4
    if lod == 2:
        m.box((-b, -b, z2), (b, b, z2 + h2), look.wall, skip=('bottom',))
    else:
        L._balcony(m, look, (0, 0), (b, b), z2, lod, out=0.7)
        xs, ys = L._storey(m, look, S, (0, 0), (b, b), 3, 3, z2, h2, lod, r=0.2, win=(0.78, 0.55))
        L._eaves(m, look, xs, ys, z2 + h2 - 0.3, lod, n=3, reach=0.6)
        for face in (0, 180):
            P.panel(m, look.sign, tuple(kit.rot_z(face) @ Vector((0, -b - 0.2, z2 + h2 - 0.5))), 2.4, 0.8, face=face, depth=0.12)
    top = L._hip(m, look, (0, 0), (b, b), z2 + h2, 1.5, 3.6, lod, lift=0.6, horn=1.8, ball=True)
    if lod == 0:
        cols.append(((-a, -a, z + h - 0.1), (a, a, z2 + h2)))
    return L._out(m, cols, top)


RECIPES = {'drumTower': drum_tower}

#   five storeys, three of them open to whoever climbs: halves 4.7, 4.1, 3.5, 2.9 and 2.3 m
PAGODA = {'inset': (2.3, 2.3), 'heights': (3.8, 3.2, 3.0, 2.7, 2.6), 'shrink': (0.6, 0.6), 'bays': (3, 3), 'stair': 3.0, 'spire': True,
          'wells': ((2.5, 3.7, -3.5, 2.0), (-3.1, -1.9, -2.7, 2.0))}

MODELS = [
    ('auctionHouse', 26.0, 16.0, {'land': 'hall', 'body': (23.6, 13.0), 'tiers': 1, 'post': 6.6, 'bays': (7, 3), 'stair': 7.0, 'double': True, 'gallery': True, 'floors': 2}),
    ('cloudPagoda', 14.0, 14.0, {'land': 'library', 'tile': 'grey', 'tower': PAGODA, 'floors': 3}),
    ('drumTower', 12.0, 12.0, {'land': 'drumTower'}),
    ('waysideShrine', 5.0, 5.0, {'land': 'shrine', 'body': 3.6, 'rise': 0.45, 'double': False}),
]
