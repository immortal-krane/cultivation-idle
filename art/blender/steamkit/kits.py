"""The Steam world's building kits: a residential kit and a market kit, built from the shared parts
(parts.py) to one set of dimensions, in three wealth levels.

Every building stands on the footprint the Unity world builder gives it (Assets/Editor/FoothillsCity.cs):
`w` along its front (the ridge runs this way), `d` front to back, the front facing -Y. The body fills the
footprint; eaves and steps reach past it, as the temporary boxes' roofs already do.

Dimensions every kit keeps, so interiors, doors and people fit any building:
  bay      2.8-3.9 m between posts (3.3 m nominal); a footprint is split into whole bays
  storey   3.2 m floor to floor; walls 0.12 m in a timber frame
  door     1.1 x 2.3 m single (the test tile's house door), 1.8 x 2.5 m double
  plinth   0.3 / 0.45 / 0.7 m by wealth, steps 16 cm or less
Wealth: 0 poor (rammed earth, dark timber, thatch or dark tile, barred windows), 1 common (plaster,
timber, grey tile, lattice), 2 rich (plaster, red lacquer, brackets, carved lattice, studded doors,
a stepped plinth with cheeks).

`lod` 0 is the full model; 1 the same building with the tiles as plain slopes and no small parts;
2 a box and a roof prism, for the far ring.
"""
import math
import random

from mathutils import Matrix, Vector

import jars
import kit
import parts as P

BAY, STOREY = 3.3, 3.2
PLINTH = (0.3, 0.45, 0.7)
EARTH = '#b39268'
THATCH = '#a8925f'
OLD_THATCH = '#8f8265'  # the country's, longer out in the rain
DARK_TILE = '#3d434b'
GLAZE_GREEN = '#3d6352'


class Look:
    """The materials of one wealth level."""

    def __init__(self, wealth, rnd=None):
        self.wealth = wealth
        # The roof's tile: most of a street in the same grey-blue, some charcoal or weathered brown, a rich
        # house now and then in green glaze. Picked once per variant, so the atlas keeps a handful of tiles.
        tiles = {0: (DARK_TILE, DARK_TILE, '#4a443d'), 1: (P.TILE, P.TILE, P.TILE, '#45484a', '#5a4c41'),
                 2: (P.TILE, P.TILE, '#45484a', GLAZE_GREEN)}[wealth]
        self.tile = rnd.choice(tiles) if rnd else tiles[0]
        if wealth == 0:
            self.wall = P.flat(EARTH, bands=True)
            self.frame = P.timber(P.WOOD_DARK)
            self.window = kit.decal('kitBars', P.WOOD_DARK, P.bars(5))
            self.door = kit.decal('kitDoorPoor', P.WOOD_DARK, P.door(P.WOOD_DARK, leaves=1, planks=4, ring=False))
            self.stone = P.stone(0.7, 0.32, hexcol='#8a857a')
        elif wealth == 1:
            self.wall = P.flat(P.PLASTER)
            self.frame = P.timber(P.WOOD_DARK)
            self.window = kit.decal('kitLattice', P.WOOD_DARK, P.lattice(2, 3, P.WOOD_DARK))
            self.door = kit.decal('kitDoor', P.WOOD, P.door(P.WOOD, leaves=2, planks=3))
            self.stone = P.stone(0.85, 0.3)
        else:
            self.wall = P.flat(P.PLASTER)
            self.frame = P.timber(P.RED)
            self.window = kit.decal('kitLatticeRich', P.RED_DARK, P.lattice(4, 4, P.RED_DARK))
            self.door = kit.decal('kitDoorRich', P.RED_DARK, P.door(P.RED_DARK, leaves=2, planks=3, studs=True))
            self.stone = P.stone(0.9, 0.28)
        self.stone_dark = P.flat(P.STONE_DARK)
        self.wood = P.timber(P.WOOD)
        self.board = kit.decal('kitShutter', P.WOOD, P.planks(P.WOOD, 3))
        self.sign = kit.decal('kitSign', P.WOOD_DARK, P.board(P.WOOD_DARK))

    def for_review(self, spec):
        """The material review copy (build.py REVIEW): the plain grey-blue tile, so the review compares like with like."""
        if spec.get('review'):
            self.tile = P.TILE
        return self

    def roof(self, lod, thatch=False):
        if thatch:
            return P.plain_mats(getattr(self, 'straw', THATCH), name='kitThatch')
        mats = P.tile_mats(self.tile, cap=P.shade(self.tile, 1.22), pan=P.shade(self.tile, 0.66), fascia=P.WOOD_DARK if self.wealth < 2 else P.RED,
                           under=P.WOOD_DARK if self.wealth < 2 else P.RED_DARK)
        if lod:
            mats = dict(mats, pan=mats['tile'], pan_x=mats['tile'])
        return mats


def bays(length):
    n = max(1, round(length / BAY))
    return n, length / n


def _plinth(m, look, w, d, ph, door_x, door_w, front_extra=0.35):
    x0, x1, y0, y1 = -w / 2, w / 2, -d / 2, d / 2
    m.box((x0 - 0.35, y0 - front_extra, 0), (x1 + 0.35, y1 + 0.35, ph - 0.07), look.stone, skip=('bottom',))
    # The top course stands a little proud, a lip that throws a line of shadow round the base.
    m.box((x0 - 0.41, y0 - front_extra - 0.06, ph - 0.07), (x1 + 0.41, y1 + 0.41, ph), look.stone_dark, skip=('bottom',))
    n = max(1, math.ceil(ph / 0.16) - 1)
    P.steps(m, door_x, y0 - front_extra, door_w + 0.4, n, ph, look.stone, run=0.3,
            cheeks=look.stone_dark if look.wealth == 2 else None)


def _roof(m, look, w, d, top_z, kind, lod, thatch=False, eave_reach=None, horns=None):
    """A roof over the body: 'hip' (four slopes, swept corners) or 'gable' (two slopes, gable walls)."""
    wealth = look.wealth
    band = 0.32 if wealth else 0.2
    m.box((-w / 2 - 0.05, -d / 2 - 0.05, top_z - 0.02), (w / 2 + 0.05, d / 2 + 0.05, top_z + band), look.frame['X'], skip=('bottom',))
    reach = eave_reach if eave_reach is not None else 0.8 + 0.2 * wealth
    ry = d / 2 + reach
    rise = 0.5 * ry + 0.25
    if kind == 'flat':
        # a dry country's roof (a plan's "style": "dustVillage"): earth tamped on poles, a low wall round it, the pole ends out of the walls
        z, t, up = top_z + band, 0.3, 0.46
        m.box((-w / 2 + 0.1, -d / 2 + 0.1, z), (w / 2 - 0.1, d / 2 - 0.1, z + 0.1), look.wall, skip=('bottom',))
        for a, b in (((-w / 2 - 0.1, -d / 2 - 0.1), (w / 2 + 0.1, -d / 2 - 0.1 + t)), ((-w / 2 - 0.1, d / 2 + 0.1 - t), (w / 2 + 0.1, d / 2 + 0.1)),
                     ((-w / 2 - 0.1, -d / 2 - 0.1 + t), (-w / 2 - 0.1 + t, d / 2 + 0.1 - t)), ((w / 2 + 0.1 - t, -d / 2 - 0.1 + t), (w / 2 + 0.1, d / 2 + 0.1 - t))):
            m.box((a[0], a[1], z - 0.02), (b[0], b[1], z + up), look.wall)
        if lod == 0:
            n = max(2, round(w / 1.15))
            for i in range(n):
                x = -w / 2 + (i + 0.5) * w / n
                for sy in (-1, 1):
                    P.pole(m, (x, sy * (d / 2 - 0.05), top_z - 0.16), (x, sy * (d / 2 + 0.42), top_z - 0.16), 0.075, look.frame['Y'], n=6)
        return z + up
    mats = look.roof(lod, thatch)
    cover = 'courses' if (thatch or lod) else 'tile'
    courses = 4 if thatch and not lod else 1
    if kind == 'hip':
        rx = w / 2 + reach
        top = (max(0.3, rx - ry * 0.9), 0)
        eave = P.eave_for(top_z + band, d / 2, ry, rise)
        P.roof(m, (rx, ry), top, eave, eave + rise, mats, sides='FBLR', lift=0.32 + 0.16 * wealth, cover=cover, courses=courses,
               horns=wealth > 0 if horns is None else horns, lapped=lod == 0, row_gap=0.36, horn=1.0 + 0.3 * wealth,
               ornate=not thatch and lod < 2)
        if wealth == 2 and lod == 0 and not thatch:  # a pearl on a lotus block at the middle of a grand hall's ridge
            zr = eave + rise + 0.05
            m.box((-0.22, -0.16, zr), (0.22, 0.16, zr + 0.26), mats['ridge'])
            P.ball(m, (0, 0, zr + 0.46), 0.2, mats['ridge'], n=10, rings=6)
    else:
        rx = w / 2 + 0.3
        eave = P.eave_for(top_z + band, d / 2, ry, rise)
        under = P.roof(m, (rx, ry), (rx, 0), eave, eave + rise, mats, sides='FB', lift=0.0, cover=cover, courses=courses,
                       horns=False, lapped=lod == 0, row_gap=0.36, ornate=not thatch and lod < 2)  # no horns: rows abut at the gables
        for sx in (-1, 1):
            P.gable(m, sx * w / 2, d / 2, top_z + band - 0.02, under, look.wall, wood=look.frame if lod == 0 else None, face=sx)
    return eave + rise


def _feet(m, look, xs, ys, z):
    for x in xs:
        for y in ys:
            P.foot(m, x, y, z - 0.01, look.stone_dark, size=0.2, height=0.22)


def _far_body(m, look, w, d, z0, top_z, over=0):
    """The body of a far model: one block of wall, or two where the storeys above the first have a wall of their own (`_styled`'s `upper`);
    `over`: how far the low wall round a flat roof goes on above them."""
    upper, above = getattr(look, 'upper', look.wall), round((top_z - z0) / STOREY) - 1
    if upper is look.wall or above < 1:
        m.box((-w / 2, -d / 2, z0), (w / 2, d / 2, top_z + over), look.wall, skip=('bottom',))
        return
    z1 = top_z - above * STOREY
    m.box((-w / 2, -d / 2, z0), (w / 2, d / 2, z1), look.wall, skip=('bottom', 'top'))
    m.box((-w / 2, -d / 2, z1), (w / 2, d / 2, top_z), upper, skip=('bottom', 'top') if over else ('bottom',))
    if over:
        m.box((-w / 2, -d / 2, top_z), (w / 2, d / 2, top_z + over), getattr(look, 'gable', look.wall), skip=('bottom',))


def _box_lod2(name, w, d, top_z, ph, roof_rise, look):
    """The far model: the body and a roof prism, a few dozen triangles."""
    m = kit.Model(name)
    m.box((-w / 2 - 0.35, -d / 2 - 0.35, 0), (w / 2 + 0.35, d / 2 + 0.35, ph), look.stone, skip=('bottom',))
    _far_body(m, look, w, d, ph, top_z)
    tile = look.roof(1)['tile']
    rx, ry = w / 2 + 0.6, d / 2 + 0.8
    z0, z1 = top_z, top_z + roof_rise
    v = [(-rx, -ry, z0), (rx, -ry, z0), (rx, 0, z1), (-rx, 0, z1), (-rx, ry, z0), (rx, ry, z0)]
    m.add(v, [(0, 1, 2, 3), (3, 2, 5, 4)], tile, smooth=False, hint=(0, 0, 1))
    m.add(v, [(0, 3, 4), (1, 5, 2)], getattr(look, 'gable', look.wall), smooth=False, hint=lambda c: c * 1)
    m.add([(-rx, -ry, z0), (rx, -ry, z0), (rx, ry, z0), (-rx, ry, z0)], [(0, 1, 2, 3)], look.roof(1)['under'], smooth=False, hint=(0, 0, -1))
    return m


# -- eaves ------------------------------------------------------------------------------------------

def _eave_details(m, look, x0, x1, y0, y1, xs, ys, zt, wealth, sides=True, back=None):
    """Under the eaves, at every post on the walls a passer-by sees: a capital block where the post meets the beam,
    stepped brackets along the wall either side of it, and on the better-off a bracket arm reaching out to carry the
    eave. One tier for the poor (front only), two for the common, three for the rich."""
    tiers, reach = wealth + 1, 0.32 + 0.14 * wealth
    back = sides if back is None else back
    posts = [(x, y, 0, 1 if y == y0 else -1) for y in ((y0, y1) if back else (y0,)) for x in [x0, x1] + list(xs)]
    if sides:
        posts += [(x, y, 1 if x == x0 else -1, 0) for x in (x0, x1) for y in ys]
    for x, y, ox, oy in posts:
        m.box((x - 0.15, y - 0.15, zt - 0.14), (x + 0.15, y + 0.15, zt + 0.02), look.frame['Z'])  # capital
        if oy:  # along the front or back wall
            towards = [(d, 0) for d in (-1, 1) if x0 - 1e-3 < x + d * 0.5 < x1 + 1e-3]
        else:   # along a side wall
            towards = [(0, d) for d in (-1, 1) if y0 - 1e-3 < y + d * 0.5 < y1 + 1e-3]
        P.brackets(m, x, y, zt - 0.02, look.frame, towards, n=tiers, reach=reach)
        if wealth > 0:  # the arm out under the eave
            out = (0, -oy) if oy else (-ox, 0)
            P.brackets(m, x, y, zt - 0.02, look.frame, [out], n=1 + wealth // 2, reach=0.3 + 0.12 * wealth)


# -- buildings one can go into (rooms.py) --------------------------------------------------------------

STAIR_W, STAIR_RUN = 1.0, 4.2  # a stair's width, and how far it runs to climb a storey
WELL = 0.6  # how far past a stair's foot the floor above ends: headroom for whoever climbs it


def stairwell(spec):
    """Where an open building's stair is, or None: (x0, x1, y0, y1), climbing from y0 to y1 along the wall away from the door."""
    if not spec.get('open') or spec['storeys'] < 2:
        return None
    w, d, side = spec['w'], spec['d'], spec['stair']
    from_ = spec['stairFrom'] - d / 2
    x = side * (w / 2 - 0.22)
    return (min(x, x - side * STAIR_W), max(x, x - side * STAIR_W), from_, from_ + STAIR_RUN)


def apart(spec, well, door_x):
    """A room is laid out with its stair on the side away from the door (rooms.py): on the door's own side the table stands in the way up."""
    assert not well or door_x * spec['stair'] <= 0, f"{spec['name']}: its stair is on the door's side; turn the sign of its 'stair'"


def under_steps(x0, x1, y0, ph):
    """An open shop's steps below its own ground line: three, 17 cm each."""
    top = ph * 0.5 if ph > 0.2 else ph
    y = y0 - (1.62 if ph > 0.2 else 1.3)
    return [((x0 - 0.05, y - k * 0.32, -0.8), (x1 + 0.05, y - (k - 1) * 0.32, top - k * 0.17)) for k in (1, 2, 3)]


def slab(m, lo, hi, mat, hole=None):
    """A floor between storeys, with the stair's opening left out of it."""
    if hole is None:
        m.box(lo, hi, mat)
        return
    hx0, hx1, hy0, hy1 = hole
    hy0 += WELL  # the foot of the stair is still under the floor
    for (a0, a1), (b0, b1) in (((lo[0], hi[0]), (lo[1], hy0)), ((lo[0], hi[0]), (hy1, hi[1])), ((lo[0], hx0), (hy0, hy1)), ((hx1, hi[0]), (hy0, hy1))):
        if a1 - a0 > 0.01 and b1 - b0 > 0.01:
            m.box((a0, b0, lo[2]), (a1, b1, hi[2]), mat)


# -- windows ---------------------------------------------------------------------------------------

def window(m, look, lod, centre, w, h, face=0):
    """A window on a wall. Far models: the lattice picture alone. Near model: a timber frame standing out from
    the wall round it, so the lattice sits back in a reveal; a sill under it; and on some windows (chosen by
    where the window is, so a building's layout never changes) the shutters folded back against the wall."""
    if getattr(m, 'windows', None) is not None:  # an open building's room draws the same window from inside (rooms.py)
        m.windows.append([round(v, 3) for v in (*centre, w, h, face)])
    if lod > 0:
        P.panel(m, look.window, centre, w, h, face=face)
        return
    M = Matrix.Translation(centre) @ kit.rot_z(face)
    a, b, t, d = w / 2, h / 2, 0.09, 0.08
    across = look.frame['X' if face % 180 == 0 else 'Y']
    up = look.frame['Z']
    m.box((-a - t, -d, b), (a + t, 0.0, b + t), across, M=M)                      # head
    m.box((-a - t, -d, -b), (-a, 0.0, b), up, M=M)                                 # jambs
    m.box((a, -d, -b), (a + t, 0.0, b), up, M=M)
    m.box((-a - t - 0.06, -d - 0.05, -b - 0.07), (a + t + 0.06, 0.0, -b), across, M=M)  # sill
    P.panel(m, look.window, centre, w, h, face=face, depth=0.025)
    pick = abs(math.sin(centre[0] * 12.9898 + centre[1] * 78.233 + centre[2] * 37.719 + face)) % 1.0
    if look.wealth > 0 and pick < 0.4:  # shutters folded back either side
        for sx in (-1, 1):
            c = M @ Matrix.Translation((sx * (a + t + w / 4 + 0.02), 0, 0)).translation
            P.panel(m, look.board, tuple(c), w / 2, h, face=face, depth=0.035)


# -- the country houses' own parts (country.py) ------------------------------------------------------

PORCH = 1.5  # how far a farmhouse's eaves reach, front and back
LOG = '#7d5a36'


def _porch(m, look, w, d, top_z, posts_x, lod):
    """Posts on foot-stones under the deep front eave, a beam along them."""
    out, ry = d / 2 + PORCH - 0.3, d / 2 + PORCH
    rise, band = 0.5 * ry + 0.25, 0.32 if look.wealth else 0.2
    z = P.eave_for(top_z + band, d / 2, ry, rise) + rise * (1 - out / ry) ** 1.4 - 0.05
    for x in [-w / 2 + 0.1, w / 2 - 0.1] + posts_x:
        m.box((x - 0.09, -out - 0.09, 0.0), (x + 0.09, -out + 0.09, z), look.frame['Z'], skip=('bottom',))
        if lod == 0:
            P.foot(m, x, -out, -0.12, look.stone_dark, size=0.17, height=0.26)
            m.box((x - 0.05, -out, z - 0.14), (x + 0.05, -d / 2, z - 0.02), look.frame['Y'])
    m.box((-w / 2 - 0.2, -out - 0.07, z - 0.16), (w / 2 + 0.2, -out + 0.07, z), look.frame['X'])


def _logs(m, x0, x1, y0, y1, z0, z1, holes=()):
    """Round logs laid up the walls and crossing at the corners, cut at each hole: (side, from, to, foot, head), the side
    being F, B, L or R."""
    def runs(side, a, b, z):
        for lo, hi in sorted((h[1], h[2]) for h in holes if h[0] == side and h[3] - 0.1 < z < h[4] + 0.1):
            if lo - a > 0.05:
                yield a, lo
            a = max(a, hi)
        if b - a > 0.05:
            yield a, b

    wood, r = P.timber(LOG), 0.15
    z = z0 + r
    while z < z1 - 0.1:
        for side, y in (('F', y0 + 0.07), ('B', y1 - 0.07)):
            for a, b in runs(side, x0 - 0.3, x1 + 0.3, z):
                P.pole(m, (a, y, z), (b, y, z), r, wood['X'], n=6)
        for side, x in (('L', x0 + 0.07), ('R', x1 - 0.07)):
            for a, b in runs(side, y0 - 0.3, y1 + 0.3, z + r):
                P.pole(m, (x, a, z + r), (x, b, z + r), r, wood['Y'], n=6)
        z += 2 * r * 0.96
    board = P.timber('#6e5236')['Z']  # the logs' own brown has no upright square on the sheet, and a new one would move every other
    for side, a, b, foot, head in holes:  # a board up each side of a door, over the cut ends of the logs
        if side != 'F' or foot > z0 + 0.4:
            continue
        for x, s in ((a, 1), (b, -1)):
            m.box((min(x - s * 0.02, x + s * 0.04), y0 - 0.1, z0), (max(x - s * 0.02, x + s * 0.04), y0 + 0.24, head + 0.02), board)


def _thatched_lod2(name, w, d, top_z, look):
    """The far model of a thatched house: the body under two straw slopes."""
    m = kit.Model(name)
    _far_body(m, look, w, d, 0, top_z)
    th, rx, ry = look.roof(1, True), w / 2 + 0.5, d / 2 + 1.1
    z0, z1 = top_z - 0.5, top_z + 0.5 * ry + 0.35
    v = [(-rx, -ry, z0), (rx, -ry, z0), (rx - 0.6, 0, z1), (-rx + 0.6, 0, z1), (-rx, ry, z0), (rx, ry, z0)]
    m.add(v, [(0, 1, 2, 3), (3, 2, 5, 4)], th['tile'], smooth=False, hint=(0, 0, 1))
    m.add(v, [(0, 3, 4), (1, 5, 2)], getattr(look, 'gable', look.wall), smooth=False, hint=lambda c: c * 1)
    return m


# -- a town's own styles (watertown.py): other walls, timbers and tiles on the same frame ---------------------

BOARD, FOOTING = '#6e5236', '#8a857a'  # weathered boards, and the river stone a damp town stands its walls on
WALLS = {'plaster': lambda: P.flat(P.PLASTER), 'earth': lambda: P.flat(EARTH, bands=True), 'board': lambda: P.timber(BOARD)['Z'],
         'clay': lambda: P.flat('#a8643a'), 'pale': lambda: P.flat('#c4b899')}  # a dust village's: the red plain's own earth, and limewash gone to sand


def _styled(look, style):
    """A style's own walls, frame, tile and thatch on a look; `upper` is the wall of the storeys above the first."""
    if style.get('tile'):
        look.tile = style['tile']
    if style.get('frame'):
        look.frame = P.timber(style['frame'])
    if style.get('wall'):
        look.wall = WALLS[style['wall']]()
    look.upper = WALLS[style['upper']]() if style.get('upper') else look.wall
    look.straw = OLD_THATCH
    return look


def _dado(m, look, x0, x1, y0, y1, z0, h, gaps, lod, sides='FBLR'):
    """Courses of river stone round the foot of the walls, between the posts' lines, with a timber cap; `gaps`: (from, to) along the front left for doors."""
    st = P.stone(0.6, 0.3, hexcol=FOOTING)
    runs, a = [], x0
    for lo, hi in sorted(gaps):
        if lo - a > 0.1:
            runs.append((a, lo))
        a = max(a, hi)
    if x1 - a > 0.1:
        runs.append((a, x1))
    if 'F' in sides:
        for a, b in runs:
            m.box((a, y0 - 0.03, z0), (b, y0 + 0.08, z0 + h), st, skip=('bottom',))
            if lod == 0:
                m.box((a, y0 - 0.06, z0 + h), (b, y0 + 0.08, z0 + h + 0.07), look.frame['X'])
    if 'B' in sides:
        m.box((x0, y1 - 0.08, z0), (x1, y1 + 0.03, z0 + h), st, skip=('bottom',))
    for s, x in (('L', x0), ('R', x1)):
        if s in sides:
            m.box((x - (0.03 if s == 'L' else 0.08), y0, z0), (x + (0.08 if s == 'L' else 0.03), y1, z0 + h), st, skip=('bottom',))


def _battens(m, look, x0, x1, y0, y1, za, zb, gaps=(), sides='FBLR', step=0.46):
    """Cover strips up a boarded wall between za and zb, one every `step`; `gaps` along the front are left clear."""
    wood = look.frame['Z']
    def at(a, b):
        n = max(1, round((b - a) / step))
        return [a + (b - a) * (i + 0.5) / n for i in range(n)]
    for x in at(x0 + 0.2, x1 - 0.2):
        if 'F' in sides and not any(lo - 0.05 < x < hi + 0.05 for lo, hi in gaps):
            m.box((x - 0.03, y0 + 0.02, za), (x + 0.03, y0 + 0.07, zb), wood)
        if 'B' in sides:
            m.box((x - 0.03, y1 - 0.07, za), (x + 0.03, y1 - 0.02, zb), wood)
    for y in at(y0 + 0.2, y1 - 0.2):
        if 'L' in sides:
            m.box((x0 + 0.02, y - 0.03, za), (x0 + 0.07, y + 0.03, zb), wood)
        if 'R' in sides:
            m.box((x1 - 0.07, y - 0.03, za), (x1 - 0.02, y + 0.03, zb), wood)


def _clad(m, look, style, s, x0, x1, y0, y1, z0, z1, gaps, lod, sides='FBLR'):
    """What a style puts on one storey's walls: the stone footing on the first, cover strips on boards (below the sills and above the heads, where no window is)."""
    if s == 0 and style.get('dado'):
        _dado(m, look, x0, x1, y0, y1, z0, style['dado'], gaps, lod, sides)
    if lod == 0 and (style.get('wall') if s == 0 else style.get('upper') or style.get('wall')) == 'board':
        low = z0 + (style.get('dado', 0) + 0.07 if s == 0 else 0.14)
        if z0 + 0.84 - low > 0.2:
            _battens(m, look, x0, x1, y0, y1, low, z0 + 0.86, gaps if s == 0 else (), sides)
        _battens(m, look, x0, x1, y0, y1, z0 + 2.3, z1 - 0.22, (), sides)


# -- the residential kit ----------------------------------------------------------------------------

def residence(spec, lod=0):
    """A house on its footprint: bays of wall, window and door, one or two storeys, a hip or gable roof."""
    rnd = random.Random(spec['seed'])
    w, d, storeys, wealth = spec['w'], spec['d'], spec['storeys'], spec['wealth']
    look = Look(wealth, rnd).for_review(spec)
    roof_lod = max(lod, 1)  # plain slopes: the near model's roof wears the tile texture
    name = spec['name'] + ('' if lod == 0 else f'_LOD{lod}')
    is_open, well = spec.get('open'), stairwell(spec)
    ph = PLINTH[wealth]
    top_z = ph + storeys * STOREY
    thatch = wealth == 0 and spec.get('roof') != 'gable' and rnd.random() < 0.7
    thatch, walls = spec.get('thatch', thatch), spec.get('walls')  # the country houses (country.py) name their own
    style = spec.get('style') or {}  # a town's own (watertown.py)
    if style:
        thatch = bool(style.get('thatch'))
        _styled(look, style)
    if walls:
        look.tile, look.straw = DARK_TILE, OLD_THATCH
        look.wall = {'stone': P.stone(0.6, 0.3, hexcol='#8a857a'), 'log': P.timber(LOG)['X'], 'plaster': P.flat(P.PLASTER)}.get(walls, look.wall)
    if lod == 2 and thatch:
        return _thatched_lod2(name, w, d, top_z, look)
    if lod == 2 and spec.get('roof') == 'flat':  # the far model of a flat-roofed house: its plinth and one block of wall
        m = kit.Model(name)
        m.box((-w / 2 - 0.35, -d / 2 - 0.35, 0), (w / 2 + 0.35, d / 2 + 0.35, ph), look.stone, skip=('bottom',))
        _far_body(m, look, w + 0.2, d + 0.2, ph, top_z, over=0.66)
        return m
    if lod == 2:
        return _box_lod2(name, w, d, top_z, ph, 0.5 * (d / 2 + 0.8) + 0.25, look)

    m = kit.Model(name)
    nx, bx = bays(w)
    ny, by = bays(d)
    x0, x1, y0, y1 = -w / 2, w / 2, -d / 2, d / 2
    door_bay = nx // 2 if nx % 2 else rnd.choice((nx // 2 - 1, nx // 2))
    door_x = x0 + bx * (door_bay + 0.5)
    apart(spec, well, door_x)
    double = wealth == 2 or (wealth == 1 and bx > 3.2 and rnd.random() < 0.5)
    door_w, door_h = (1.8, 2.5) if double else (1.1, 2.3)
    _plinth(m, look, w, d, ph, door_x, door_w)
    sockets = {'doors': [], 'storeys': [ph + i * STOREY for i in range(storeys)], 'bays': [nx, ny]}
    m.windows = [] if is_open else None

    posts_x = [x0 + bx * i for i in range(1, nx)]
    posts_y = [y0 + by * i for i in range(1, ny)]
    win = (1.5, 1.4) if wealth == 2 else (1.2, 1.25)
    for s in range(storeys):
        z0, z1 = ph + s * STOREY, ph + (s + 1) * STOREY
        P.shell(m, x0, x1, y0, y1, z0, z1, getattr(look, 'upper', look.wall) if s else look.wall, look.frame, post=0.12 + 0.03 * wealth, round_posts=wealth > 0,
                beam=0.22, posts_x=posts_x, posts_y=posts_y, sill=lod == 0, doorway=(door_x, door_w, door_h) if is_open and s == 0 else None)
        if style:
            _clad(m, look, style, s, x0, x1, y0, y1, z0, z1, [(door_x - door_w / 2 - 0.2, door_x + door_w / 2 + 0.2)], lod)
        if s == 0 and wealth > 0 and lod == 0:
            _feet(m, look, [x0, x1] + posts_x, [y0, y1], z0)
        if s > 0:
            # The floor between storeys shows as a band round the outside.
            slab(m, (x0 - 0.08, y0 - 0.08, z0 - 0.18), (x1 + 0.08, y1 + 0.08, z0 + 0.02), look.frame['X'], well)
        # The front, bay by bay.
        for i in range(nx):
            cx = x0 + bx * (i + 0.5)
            if s == 0 and i == door_bay:
                if not is_open:  # an open house's leaves are models of their own, which Unity hangs and swings
                    P.panel(m, look.door, (cx, y0 - 0.02, z0 + door_h / 2 + 0.02), door_w, door_h, depth=0.06)
                if lod == 0:  # the door's frame: jambs, a lintel and a timber threshold to step over
                    t = 0.11
                    m.box((cx - door_w / 2 - t, y0 - 0.1, z0), (cx - door_w / 2, y0, z0 + door_h + 0.04), look.frame['Z'])
                    m.box((cx + door_w / 2, y0 - 0.1, z0), (cx + door_w / 2 + t, y0, z0 + door_h + 0.04), look.frame['Z'])
                    m.box((cx - door_w / 2 - t - 0.08, y0 - 0.12, z0 + door_h + 0.04), (cx + door_w / 2 + t + 0.08, y0, z0 + door_h + 0.2), look.frame['X'])
                    m.box((cx - door_w / 2, y0 - 0.12, z0), (cx + door_w / 2, y0 + (0.18 if is_open else 0.02), z0 + (0.04 if is_open else 0.14)), look.frame['X'])
                sockets['doors'].append({'x': round(cx, 3), 'y': round(y0, 3), 'z': round(z0, 3), 'w': door_w, 'h': door_h})
            elif wealth > 0 or rnd.random() < 0.6:
                window(m, look, lod, (cx, y0 - 0.02, z0 + 1.55), min(win[0] * (1.2 if s else 1), bx - 0.8), win[1] * (1.12 if s else 1))
        # A balcony along the upper front for the better-off.
        if s > 0 and wealth > 0 and (rnd.random() < (0.5 + 0.3 * wealth) or style.get('balcony')) and lod == 0:
            m.box((x0 + 0.1, y0 - 0.9, z0 - 0.1), (x1 - 0.1, y0, z0 + 0.04), look.wood['Y'])
            P.railing(m, (x0 + 0.15, y0 - 0.85), (x1 - 0.15, y0 - 0.85), z0 + 0.04, look.frame, height=0.85, posts=nx)
            for x in [x0 + 0.15, x1 - 0.15] + posts_x:
                m.strut((x, y0 - 0.05, z0 - 0.75), (x, y0 - 0.85, z0 - 0.1), 0.1, 0.1, look.frame['Y'])
        # Back and sides: windows in some bays.
        for i in range(nx):
            if rnd.random() < 0.35 + 0.25 * wealth:
                window(m, look, lod, (x0 + bx * (i + 0.5), y1 + 0.02, z0 + 1.55), min(win[0], bx - 0.8), win[1], face=180)
        for sx in (-1, 1):
            for j in range(ny):
                if rnd.random() < 0.45 + 0.2 * wealth:
                    window(m, look, lod, (sx * (w / 2 + 0.02), y0 + by * (j + 0.5), z0 + 1.55), min(win[0], by - 0.8), win[1], face=sx * 90)
        if lod == 0:  # a sill rail round the sides and back: framing on the walls a passer-by sees
            for sx in (-1, 1):
                xo = sx * (w / 2 + 0.03)
                m.box((min(xo, xo + sx * 0.06), y0 + 0.1, z0 + 0.86), (max(xo, xo + sx * 0.06), y1 - 0.1, z0 + 0.94), look.frame['Y'])
            m.box((x0 + 0.1, y1 + 0.03, z0 + 0.86), (x1 - 0.1, y1 + 0.09, z0 + 0.94), look.frame['X'])
    if lod == 0 and not thatch and spec.get('roof') != 'flat':
        _eave_details(m, look, x0, x1, y0, y1, posts_x, posts_y, top_z - 0.22, wealth, sides=wealth > 0)
    kind = spec.get('roof') or ('hip' if wealth > 0 and rnd.random() < 0.6 else 'gable')
    if walls == 'log' and lod == 0:
        holes = [('F', door_x - door_w / 2 - 0.11, door_x + door_w / 2 + 0.11, ph, ph + door_h + 0.2)]
        for wx, wy, wz, ww, wh, face in m.windows or ():  # an open house's windows are seen from inside as well
            at = wx if face in (0, 180) else wy
            holes.append(({0: 'F', 180: 'B', 90: 'R', -90: 'L'}[face], at - ww / 2 - 0.08, at + ww / 2 + 0.08, wz - wh / 2 - 0.08, wz + wh / 2 + 0.08))
        _logs(m, x0, x1, y0, y1, ph, top_z, holes)
    if spec.get('porch'):
        _porch(m, look, w, d, top_z, posts_x, lod)
    roof_top = _roof(m, look, w, d, top_z, kind, 0 if thatch and (walls or style) and lod == 0 else roof_lod, thatch=thatch, eave_reach=PORCH if spec.get('porch') else None)
    sockets['roofTop'] = round(roof_top, 3)
    if is_open:
        sockets['windows'] = m.windows
    return m, sockets


# -- the market kit ---------------------------------------------------------------------------------

CLOTHS = ('#b8a07a', '#8f5a3c', '#5d6b55', '#a8643a', '#5f6e7a', '#7a4f5a', '#c2b28a', '#4f6470')
FRUIT = ('#a8483a', '#c27a3a', '#8a9a48', '#c9a24a', '#7a3a4a')
DYES = ('#7a3b34', '#3f5873', '#5d6b4a', '#a8864a', '#6b4a6b', '#c9bfa4')


def _goods(m, rnd, x0, x1, y, z, wares='mixed', clear=None):
    """Wares on a counter or a floor. 'mixed': jars, baskets, sacks, crates, barrels; 'produce': baskets heaped
    with fruit and greens; 'pottery': jars and bowls of several glazes; 'cloth': folded bolts in dyed colours;
    'herbs': baskets and tied bundles of dried herbs. `clear`: nothing stands within 0.6 m of this x, so that whoever
    keeps the counter is seen; what would have is still drawn by lot, on a model thrown away, so nothing else changes."""
    x, shown = x0 + 0.3, m
    unseen = kit.Model('unseen') if clear is not None else None
    while x < x1 - 0.3:
        m = unseen if clear is not None and abs(x - clear) < 0.6 else shown
        if wares == 'produce':
            P.basket(m, (x, y, z), r=0.24, h=0.22, hexcol=rnd.choice(('#b88f4f', '#a6824a')))
            col = P.flat(rnd.choice(FRUIT))
            for k in range(5):
                a = k * 1.256 + rnd.random()
                P.ball(m, (x + 0.11 * math.cos(a), y + 0.11 * math.sin(a), z + 0.24), 0.07, col, n=6, rings=4)
            x += 0.52
            continue
        if wares == 'pottery':
            P.jar(m, (x, y, z), scale=0.4 + 0.35 * rnd.random(), body=rnd.choice(('#5a2f24', '#3f4a52', '#7a6a4a', '#8a3a2a')),
                  lid=rnd.choice(('#a83a2a', '#5a2f24', '#c9bfa4')))
            x += 0.42
            continue
        if wares == 'cloth':
            for k in range(rnd.randint(2, 4)):
                m.box((x - 0.22, y - 0.2, z + k * 0.09), (x + 0.22, y + 0.2, z + (k + 1) * 0.09 - 0.008), P.flat(rnd.choice(DYES)))
            x += 0.5
            continue
        if wares == 'herbs':
            if rnd.random() < 0.5:
                P.basket(m, (x, y, z), r=0.22, h=0.2, hexcol='#a6824a')
                m.box((x - 0.16, y - 0.16, z + 0.12), (x + 0.16, y + 0.16, z + 0.24), P.flat(rnd.choice(('#6b7a4a', '#7a6a3a', '#5a6b42'))))
            else:
                for k in range(3):
                    bx_ = x - 0.15 + k * 0.15
                    m.box((bx_ - 0.05, y - 0.15, z), (bx_ + 0.05, y + 0.15, z + 0.08), P.flat(rnd.choice(('#6b7a4a', '#8a7a4a'))))
            x += 0.48
            continue
        pick = rnd.random()
        if pick < 0.25:
            P.jar(m, (x, y, z), scale=0.55 + 0.2 * rnd.random())
            x += 0.45
        elif pick < 0.45:
            P.basket(m, (x, y, z), r=0.22, h=0.25, hexcol=rnd.choice(('#b88f4f', '#a6824a')))
            x += 0.5
        elif pick < 0.65:
            P.sack(m, P.flat('#c9b48a'), w=0.45, h=0.55, M=Matrix.Translation((x, y, z)))
            x += 0.5
        elif pick < 0.85:
            P.crate(m, (x - 0.25, y - 0.22, z), (x + 0.25, y + 0.22, z + 0.4), P.planked(P.WOOD_PALE, 0.12), P.flat(P.WOOD_DARK))
            x += 0.6
        else:
            P.barrel(m, P.planked(P.WOOD, 0.14), P.flat('#3d3a36'), r=0.26, h=0.65, M=Matrix.Translation((x, y, z)))
            x += 0.6


def shop(spec, lod=0):
    """A shopfront on the street: the ground floor open behind a counter and folded shutters, an awning,
    a signboard and lanterns; a lattice window and balcony upstairs on two storeys. Narrow and deep, its
    gables to the sides, so a row of them stands wall to wall."""
    rnd = random.Random(spec['seed'])
    w, d, storeys, wealth = spec['w'], spec['d'], spec['storeys'], spec['wealth']
    look = Look(wealth, rnd).for_review(spec)
    style = spec.get('style') or {}  # a town's own (watertown.py)
    if style:
        _styled(look, style)
    roof_lod = max(lod, 1)  # plain slopes: the near model's roof wears the tile texture
    name = spec['name'] + ('' if lod == 0 else f'_LOD{lod}')
    ph = PLINTH[wealth] * 0.7
    top_z = ph + storeys * STOREY
    if lod == 2:
        return _box_lod2(name, w, d, top_z, ph, 0.5 * (d / 2 + 0.6) + 0.25, look)

    m = kit.Model(name)
    x0, x1, y0, y1 = -w / 2, w / 2, -d / 2, d / 2
    ny, by = bays(d)
    # The footing runs out under the awning as a raised walk, a step down to the street.
    m.box((x0 - 0.05, y0 - 1.3, 0), (x1 + 0.05, y1 + 0.2, ph), look.stone, skip=('bottom',))
    if lod == 0 and ph > 0.2:  # a step down from the walk to the street, the walk's edge in darker stone
        m.box((x0 - 0.05, y0 - 1.62, 0), (x1 + 0.05, y0 - 1.3, ph * 0.5), look.stone, skip=('bottom',))
        m.box((x0 - 0.05, y0 - 1.36, ph - 0.06), (x1 + 0.05, y0 - 1.26, ph + 0.01), look.stone_dark, skip=('bottom',))
    if lod == 0 and spec.get('open'):  # more steps down under the ground: they show where the street falls away from the walk
        for lo, hi in under_steps(x0, x1, y0, ph):
            m.box(lo, hi, look.stone, skip=('bottom',))
    sockets = {'doors': [], 'storeys': [ph + i * STOREY for i in range(storeys)], 'bays': [1, ny]}
    is_open, well = spec.get('open'), stairwell(spec)
    m.windows = [] if is_open else None
    posts_y = [y0 + by * i for i in range(1, ny)]

    z1 = ph + STOREY
    P.shell(m, x0, x1, y0, y1, ph, z1, look.wall, look.frame, open_sides='F', post=0.14 + 0.02 * wealth,
            round_posts=wealth > 0, posts_y=posts_y, sill=lod == 0)
    if style:
        _clad(m, look, style, 0, x0, x1, y0, y1, ph, z1, [], lod, sides='BLR')
    # The sides at a row's end: a rail at sill and head height, and a window in some back bays, so no side is blank.
    lit = {(sx, j): rnd.random() < 0.6 for sx in (-1, 1) for j in range(1, ny)}  # drawn for every level of detail: the way in must not change sides far off
    if lod == 0:
        for sx in (-1, 1):
            xo = sx * (w / 2 + 0.03)
            for zz in (ph + 0.9, ph + 2.3):
                m.box((min(xo, xo + sx * 0.06), y0 + 0.2, zz - 0.08), (max(xo, xo + sx * 0.06), y1 - 0.1, zz), look.frame['Y'])
            for j in range(1, ny):
                if lit[sx, j]:
                    window(m, look, lod, (sx * (w / 2 + 0.04), y0 + by * (j + 0.5), ph + 1.6), min(1.1, by - 0.8), 0.9, face=sx * 90)
    # Counter across the front, with the way in at one side (a full-width door is the shop itself).
    gap = 1.2
    side = rnd.choice((-1, 1))
    apart(spec, well, side)
    cx0, cx1 = (x0 + 0.2, x1 - gap) if side > 0 else (x0 + gap, x1 - 0.2)
    m.box((cx0, y0 + 0.25, ph), (cx1, y0 + 0.75, ph + 0.9), look.wood['X'], skip=('bottom',))
    m.box((cx0 - 0.04, y0 + 0.2, ph + 0.9), (cx1 + 0.04, y0 + 0.8, ph + 0.96), look.frame['X'])
    sockets['doors'].append({'x': round((x1 - gap / 2) if side > 0 else (x0 + gap / 2), 3), 'y': round(y0, 3), 'z': round(ph, 3), 'w': gap, 'h': 2.6})
    if lod == 0:
        _goods(m, rnd, cx0, cx1, y0 + 0.5, ph + 0.96, clear=-side * 0.4)  # where rooms.py stands the keeper
        # Shelves of wares along the back wall.
        for k in range(3):
            zz = ph + 0.5 + k * 0.7
            m.box((x0 + 0.3, y1 - 0.75, zz - 0.04), (x1 - 0.3, y1 - 0.2, zz), look.wood['X'])
            _goods(m, rnd, x0 + 0.3, x1 - 0.3, y1 - 0.48, zz)
        # Shutters folded back at both sides of the opening.
        for sx in (-1, 1):
            P.panel(m, look.board, (sx * (w / 2 - 0.35), y0 - 0.25, ph + 1.25), 0.6, 2.4, face=sx * 75, back=True)
    # The awning: a lean-to over the walk, on two posts.
    aw = 1.3
    az = ph + 2.75
    P.roof(m, (w / 2 + 0.1, aw), (w / 2 + 0.1, 0), az - 0.55, az, look.roof(roof_lod), sides='F', at=(0, y0), lift=0.0,
           cover='courses' if roof_lod else 'tile', courses=1, horns=False, lapped=roof_lod == 0)
    for sx in (-1, 1):
        x = sx * (w / 2 - 0.15)
        m.box((x - 0.07, y0 - aw + 0.12, ph), (x + 0.07, y0 - aw + 0.26, az - 0.6), look.frame['Z'], skip=('bottom',))
    # The signboard over the opening, under the awning's top; a hanging sign for the better-off.
    P.panel(m, look.sign, (0, y0 - 0.02, az + 0.35), min(w - 1.0, 3.2), 0.6)
    if wealth >= 1 and lod == 0:
        hx = side * -(w / 2 - 0.5)
        m.box((hx - 0.03, y0 - aw - 0.1, az - 0.7), (hx + 0.03, y0 - aw + 0.1, az - 0.64), look.frame['Y'])
        P.panel(m, look.sign, (hx, y0 - aw, az - 1.5), 0.5, 1.5, face=90, back=True)
        for sx in (-1, 1):
            P.lantern(m, (sx * (w / 2 - 0.15), y0 - aw + 0.2, az - 0.6), r=0.2)

    if storeys > 1:
        z0, z2 = z1, ph + 2 * STOREY
        slab(m, (x0 - 0.08, y0 - 0.08, z0 - 0.18), (x1 + 0.08, y1 + 0.08, z0 + 0.02), look.frame['X'], well)
        P.shell(m, x0, x1, y0, y1, z0, z2, getattr(look, 'upper', look.wall), look.frame, post=0.14 + 0.02 * wealth, round_posts=wealth > 0,
                posts_y=posts_y, sill=lod == 0)
        if style:
            _clad(m, look, style, 1, x0, x1, y0, y1, z0, z2, [], lod, sides='BLR')
        window(m, look, lod, (0, y0 - 0.02, z0 + 1.5), min(w - 1.2, 2.8), 1.5)
        side_balcony = wealth > 0 and rnd.random() < 0.35 and lod == 0
        for sx in (-1, 1):
            for j in range(ny):
                if rnd.random() < 0.75:
                    window(m, look, lod, (sx * (w / 2 + 0.02), y0 + by * (j + 0.5), z0 + 1.55), 1.1, 1.2, face=sx * 90)
            if lod == 0:  # a rail under the upper windows
                xo = sx * (w / 2 + 0.03)
                m.box((min(xo, xo + sx * 0.06), y0 + 0.1, z0 + 0.85), (max(xo, xo + sx * 0.06), y1 - 0.1, z0 + 0.93), look.frame['Y'])
        if side_balcony:  # a little balcony on one side, over the lane
            sx = rnd.choice((-1, 1))
            ya, yb = y0 + by * 0.6, y0 + by * min(ny, 2.4)
            xa = sx * (w / 2)
            m.box((min(xa, xa + sx * 0.8), ya, z0 - 0.1), (max(xa, xa + sx * 0.8), yb, z0 + 0.04), look.wood['X'])
            P.railing(m, (xa + sx * 0.75, ya + 0.05), (xa + sx * 0.75, yb - 0.05), z0 + 0.04, look.frame, height=0.85, posts=3)
            for yy in (ya + 0.1, yb - 0.1):
                m.strut((xa + sx * 0.05, yy, z0 - 0.75), (xa + sx * 0.75, yy, z0 - 0.1), 0.1, 0.1, look.frame['X'])
        if wealth > 0 and lod == 0:
            P.railing(m, (x0 + 0.1, y0 - 0.55), (x1 - 0.1, y0 - 0.55), z0 + 0.04, look.frame, height=0.85, posts=2)
            m.box((x0 + 0.05, y0 - 0.6, z0 - 0.1), (x1 - 0.05, y0, z0 + 0.04), look.wood['Y'])
    if lod == 0:  # brackets under the eaves (front and back: the sides are gables, often against a neighbour)
        _eave_details(m, look, x0, x1, y0, y1, [], [], top_z - 0.22, wealth, sides=False, back=True)
    # The main roof: eaves to the street and the back, gables to the sides, no horns so rows can abut.
    roof_top = _roof(m, look, w, d, top_z, 'gable', roof_lod, eave_reach=0.6)
    sockets['roofTop'] = round(roof_top, 3)
    if is_open:
        sockets['windows'] = m.windows
    return m, sockets


# -- the drum tower's gateway -----------------------------------------------------------------------

SHAFT = (4.0, 9.4)  # the stair's room in the gateway's far right pier, along x and y alike
FLIGHT = 1.3  # how wide its four flights are
HATCH = (5.3, 7.4, 9.4, 9.4)  # where it comes out on the deck: x, y to x, y
WAY_UP = (8.05, 9.25, 2.4)  # its doorway off the passage: along y, and its head over the floor


def without(lo, hi, hole):
    """A box less an upright shaft through it (x0, y0, x1, y1): what is left, in up to four boxes."""
    (x0, y0, z0), (x1, y1, z1) = lo, hi
    a, b, c, d = hole
    parts = (((x0, y0), (x1, b)), ((x0, d), (x1, y1)), ((x0, b), (a, d)), ((c, b), (x1, d)))
    return [((*p, z0), (*q, z1)) for p, q in parts if q[0] - p[0] > 0.01 and q[1] - p[1] > 0.01]


def pier_stair(m, wood, stone, z0, z1, lod):
    """Four flights round an open well, from the doorway's corner back to the corner over it. Returns what stops you:
    a slope to each flight, its landings and the rails round the well."""
    a, b = SHAFT
    c, d, rise, n = a + FLIGHT, b - FLIGHT, (z1 - z0) / 4, 12
    #        the flight's floor (x0, x1, y0, y1), which way it climbs, and the landing it ends at
    flights = (((a, c, c, d), 'ramp-', (a, a)), ((c, d, a, c), 'rampx', (d, a)), ((d, b, c, d), 'ramp', (d, d)), ((c, d, d, b), 'rampx-', None))
    cols = []
    for k, ((x0, x1, y0, y1), way, end) in enumerate(flights):
        lo, hi, along_x, back = z0 + k * rise, z0 + (k + 1) * rise, way.startswith('rampx'), way[-1] == '-'
        cols.append(((x0, y0, lo), (x1, y1, hi), way))
        p0, p1 = (x0, x1) if along_x else (y0, y1)
        run = (p1 - p0) / n
        for i in range(n if lod == 0 else 0):
            at = p1 - (i + 1) * run if back else p0 + i * run
            z = lo + (i + 1) * rise / n
            m.box(*(((at, y0, z - 0.2), (at + run + 0.005, y1, z)) if along_x else ((x0, at, z - 0.2), (x1, at + run + 0.005, z))), stone)
        if end:
            lo_, hi_ = (*end, hi - 0.22), (end[0] + FLIGHT, end[1] + FLIGHT, hi)
            cols.append((lo_, hi_))
            m.box(lo_, hi_, stone)
        # The rail on the well's side: a post at either end and a hand rail up the slope between.
        edge = {'ramp-': c, 'ramp': d, 'rampx': c, 'rampx-': d}[way]
        low, high = (p1, p0) if back else (p0, p1)
        P_, Q = ((low, edge), (high, edge)) if along_x else ((edge, low), (edge, high))
        if lod == 0:
            for (x, y), z in ((P_, lo), (Q, hi)):
                m.box((x - 0.05, y - 0.05, z - 0.2), (x + 0.05, y + 0.05, z + 1.0), wood['Z'])
            for up in (0.5, 0.92):
                m.strut((*P_, lo + up), (*Q, hi + up), 0.07, 0.07, wood['X'])
        cols.append(((min(P_[0], Q[0]) - 0.05, min(P_[1], Q[1]) - 0.05, lo), (max(P_[0], Q[0]) + 0.05, max(P_[1], Q[1]) + 0.05, hi + 0.95)))
    return cols


def _wall_side(m, S, look, h, spans, deck, lod):
    """What dresses one side of the gateway (the one looking to -Y; `gate_base` turns it four ways): the battered foot, the corner
    buttresses, the arch's dark jambs and ring with its red rim, the pale bands and the row of brackets that carry the parapet,
    two long banners, the board. Nothing stands further out than the plinth's edge (0.3 m) where one could walk into it."""
    span, spring, slab0 = spans
    red, n = look.frame, (14, 7, 5)[lod]
    out = lambda z: 0.28 - 0.14 * (z - 0.45) / (deck - 1.0)  # how far a buttress stands out at each height: it leans in
    jamb = span + 0.62
    for s in (-1, 1):
        # the foot: dark courses leaning in under a pale lip, from the arch's jamb to the corner
        for z0, z1, o0, o1, mat in ((0.45, 1.45, 0.25, 0.17, S.base), (1.45, 1.62, 0.23, 0.18, S.dressed)):
            a, b = s * jamb, s * (h - 1.5)
            v = [(a, -h - o0, z0), (b, -h - o0, z0), (b, -h - o1, z1), (a, -h - o1, z1), (a, -h, z0), (b, -h, z0), (b, -h, z1), (a, -h, z1)]
            m.add(v, [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0))
            m.add(v, [(3, 2, 6, 7)], mat, smooth=False, hint=(0, 0, 1))
            if lod == 0:
                m.add(v, [(0, 3, 7, 4)], mat, smooth=False, hint=(-s, 0, 0))
        # the corner buttress's half on this side: its own foot, its shaft, its pale cap (the next side's half meets it at the corner)
        for z0, z1, more, mat in ((0.45, 1.75, 0.02, S.base), (1.75, 1.92, 0.015, S.dressed), (1.92, deck - 0.85, 0, S.face)):
            a, o0, o1 = s * (h - 1.5), min(0.3, out(z0) + more), min(0.3, out(z1) + more)
            v = [(a, -h - o0, z0), (s * (h + o0), -h - o0, z0), (s * (h + o1), -h - o1, z1), (a, -h - o1, z1), (a, -h, z0), (a, -h, z1), (s * (h + o1), -h, z1)]
            m.add(v, [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0))
            m.add(v, [(0, 3, 5, 4)], mat, smooth=False, hint=(-s, 0, 0))
            if lod < 2 and mat is not S.face:
                m.add(v, [(3, 2, 6, 5)], mat, smooth=False, hint=(0, 0, 1))
        if lod < 2:  # the arch's jamb and the stone its ring springs from
            a, b = sorted((s * (span + 0.02), s * jamb))
            m.box((a, -h - 0.18, 0.45), (b, -h, spring - 0.2), S.base, skip=('bottom',))
            for k in range(3 if lod == 0 else 0):  # the ring's pale stones go on down the jamb between its dark ones, to the ground
                z = 0.45 + (spring - 0.65) * (k + 0.5) / 3
                x0, x1 = sorted((s * (span + 0.02), s * (span + 0.5)))
                m.box((x0, -h - 0.2, z), (x1, -h - 0.1, z + (spring - 0.65) / 6), S.dressed)
            m.box((min(a, b) - (0.07 if s > 0 else 0.05), -h - 0.23, spring - 0.2), (max(a, b) + (0.05 if s > 0 else 0.07), -h, spring), S.dressed)
    # the bands under the parapet, and the brackets between them
    for z0, z1, o, mat in ((deck - 1.2, deck - 1.02, 0.1, S.dressed), (deck - 0.85, deck - 0.68, 0.2, S.dressed), (deck - 0.42, deck - 0.25, 0.26, S.dressed)):
        if lod == 2 and z0 < deck - 1:
            continue
        m.box((-h - o, -h - o, z0), (h + o, -h, z1), mat)
    if lod == 0:
        k = 22
        for i in range(k):
            x = -h + (i + 0.5) * 2 * h / k
            m.box((x - 0.17, -h - 0.23, deck - 0.68), (x + 0.17, -h, deck - 0.42), S.base if i % 2 else S.face, skip=('top', 'bottom'))
        # stones put in over the years, of another shade
        odd = random.Random(90)
        for i in range(16):
            x, z = (-1) ** i * (4.4 + 0.46 * (i // 2) + odd.uniform(-0.15, 0.15)), 1.85 + 0.34 * ((i * 5 + i // 2) % 15)
            w = odd.uniform(0.32, 0.55)
            m.box((x - w, -h - 0.025, z), (x + w, -h, z + 0.32), S.base, skip=('bottom',))
        for x in (-7.9, 7.9):  # spouts that drain the deck
            m.taper((x, -h - 0.55), deck - 0.2, deck - 0.02, (0.2, 1.0), (0.3, 1.1), S.dressed)
    if lod < 2:
        # the ring: long dark stones and short pale ones by turns, and round it the red rim
        for i in range(n):
            t0, t1 = math.pi * i / n, math.pi * (i + 1) / n
            long_ = lod == 0 and i % 2 == 0
            for r0, r1, o, mat in ((span, span + (0.62 if long_ or lod else 0.5), 0.16 if long_ else 0.13, S.base if long_ or lod else S.dressed), (span + 0.62, span + 0.84, 0.22, red['X'])):
                p = [(r * math.cos(t), y, spring + r * math.sin(t)) for y in (-h - o, -h) for r, t in ((r0, t0), (r1, t0), (r1, t1), (r0, t1))]
                m.add(p, [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0))
                mid = ((t0 + t1) / 2)
                m.add(p, [(1, 5, 6, 2)], mat, smooth=False, hint=(math.cos(mid), 0, math.sin(mid)))
                if r0 > span:
                    m.add(p, [(0, 3, 7, 4)], mat, smooth=False, hint=(-math.cos(mid), 0, -math.sin(mid)))
        for s in (-1, 1):  # the rim's two feet
            a, b = sorted((s * (span + 0.6), s * (span + 0.9)))
            m.box((a, -h - 0.26, spring - 0.2), (b, -h, spring + 0.04), red['Z'])
    elif lod == 2:
        for s in (-1, 1):
            a, b = sorted((s * span, s * (span + 0.75)))
            m.add([(a, -h - 0.1, 0.45), (b, -h - 0.1, 0.45), (b, -h - 0.1, spring + 1.4), (a, -h - 0.1, spring + 1.4)], [(0, 1, 2, 3)], S.base, smooth=False, hint=(0, -1, 0))


def gate_base(spec, lod=0):
    """The stone gateway the market's drum tower stands on, in the stones of the city's own wall: four piers on a plinth, arched
    passages crossing under it both ways, a deck at 8.6 m (where Unity stands the tower), bands, brackets and a crenellated
    parapet. `w` is its square side; the arches are 6 m wide, springing at 2.4 m, 5.4 m at the crown. One pier is hollow: a stair
    climbs round it from a doorway off the passage to the deck."""
    import landmarks as L  # it imports this file
    w = spec['w']
    look, S = Look(1), L.Stones()
    red = P.timber(P.RED)
    stone, dark = P.stone(0.9, 0.34, hexcol='#8f8b80'), S.dark
    paving = P.stone(1.0, 0.5, hexcol='#8e877a')
    name = spec['name'] + ('' if lod == 0 else f'_LOD{lod}')
    m = kit.Model(name)
    h = w / 2
    span, spring, deck = 3.0, 2.4, 8.6
    crown = spring + span
    slab0 = crown + 0.2
    # The plinth, a step proud of the walls, the paving of the ways over it, and the four piers.
    m.box((-h - 0.3, -h - 0.3, 0), (h + 0.3, h + 0.3, 0.45), S.base, skip=('bottom',))
    for lo, hi in (((-span, -h - 0.28, 0.45), (span, h + 0.28, 0.462)), ((-h - 0.28, -span, 0.45), (-span, span, 0.462)), ((span, -span, 0.45), (h + 0.28, span, 0.462))):
        m.box(lo, hi, paving, skip=('bottom',))
    (ya_, yb_, head), shaft = WAY_UP, (SHAFT[0], SHAFT[0], SHAFT[1], SHAFT[1])
    solid = [((min(sx * span, sx * h), min(sy * span, sy * h), 0.45), (max(sx * span, sx * h), max(sy * span, sy * h), slab0)) for sx, sy in ((-1, -1), (-1, 1), (1, -1))]
    solid += without((SHAFT[0], span, 0.45), (h, h, slab0), shaft)
    solid += [((span, span, 0.45), (SHAFT[0], ya_, slab0)), ((span, yb_, 0.45), (SHAFT[0], h, slab0)), ((span, ya_, 0.45 + head), (SHAFT[0], yb_, slab0))]
    solid += without((-h, -h, slab0), (h, h, deck - 0.25), shaft)  # the mass over the passages, to the deck
    for lo, hi in solid:
        m.box(lo, hi, S.face, skip=('bottom',) if lo[2] < 0.5 else ())
    cols = [((-h - 0.3, -h - 0.3, 0), (h + 0.3, h + 0.3, 0.45)), *solid]
    dress = type('Dress', (), {'frame': red})()

    class Side:
        """The model, with whatever is added turned to one side."""
        def __init__(self, M):
            self.M = M

        def add(self, v, f, mat, M=None, hint=None, **k):
            T = self.M @ M if M else self.M
            m.add(v, f, mat, M=T, hint=hint, **k)  # `hint` is turned with the rest

        box, taper, _boxed = kit.Model.box, kit.Model.taper, kit.Model._boxed
    for turn in (0, 90, 180, 270):
        _wall_side(Side(kit.rot_z(turn)), S, dress, h, (span, spring, slab0), deck, lod)
    if lod < 2:
        # An arch through each way: the stone between the arch and the mass above, and the vault's underside.
        n = 14 if lod == 0 else 7
        arc = [(span * math.cos(math.pi * i / n), spring + span * math.sin(math.pi * i / n)) for i in range(n + 1)]
        for turn in (0, 90):
            M = kit.rot_z(turn)
            for y, way in ((-h, -1), (h, 1)):
                m.add([p for x, z in arc for p in ((x, y, z), (x, y, slab0))], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], S.face, smooth=False, M=M,
                      hint=(0, way, 0))
            for way in (-1, 1):  # the vault stops where it meets the other way's, so the crossing is open to its full height
                m.add([p for x, z in arc for p in ((x, way * abs(x), z), (x, way * h, z))], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], stone, smooth=True, M=M,
                      hint=lambda c, M=M: M.to_3x3() @ Vector((-(M.inverted() @ c).x, 0, spring - c.z - 0.01)))
    # The cornice, then the parapet with its crenels round the deck.
    top = without((-h - 0.3, -h - 0.3, deck - 0.25), (h + 0.3, h + 0.3, deck), HATCH)
    for lo, hi in top:
        m.box(lo, hi, dark)
    for lo, hi in without((-h + 0.2, -h + 0.2, deck), (h - 0.2, h - 0.2, deck + 0.012), HATCH):  # its paving
        m.box(lo, hi, paving, skip=('bottom',))
    cols += top + pier_stair(m, look.frame, dark, 0.45, deck, lod)
    t = 0.5
    for lo, hi in (((-h - 0.3, -h - 0.3), (h + 0.3, -h + 0.2)), ((-h - 0.3, h - 0.2), (h + 0.3, h + 0.3)), ((-h - 0.3, -h), (-h + 0.2, h)), ((h - 0.2, -h), (h + 0.3, h))):
        cols.append(((*lo, deck), (*hi, deck + 1.25)))
    for turn in (0, 90, 180, 270):
        M = kit.rot_z(turn)
        m.box((-h - 0.3, -h - 0.3, deck), (h + 0.3, -h - 0.3 + t, deck + 0.6 if lod == 0 else deck + 1.0), S.face, M=M, skip=('bottom',))
        if lod == 0:
            k = int((w + 0.6) / 1.6)
            for i in range(k):
                x = -h - 0.3 + (i + 0.5) * (w + 0.6) / k
                m.box((x - 0.45, -h - 0.3, deck + 0.6), (x + 0.45, -h - 0.3 + t, deck + 1.16), S.face, M=M, skip=('bottom',))
                m.box((x - 0.5, -h - 0.35, deck + 1.16), (x + 0.5, -h - 0.25 + t, deck + 1.25), dark, M=M)
        if lod < 2:
            # The name board over the arch in its red frame, and two long banners, as by the city's own gates.
            z = slab0 + 1.24
            m.box((-1.95, -h - 0.16, z - 0.5), (1.95, -h, z + 0.5), red['X'], M=M)
            P.panel(m, look.sign, tuple(M @ Vector((0, -h - 0.16, z))), 3.5, 0.76, face=turn)
            for s in (-1, 1):
                L._cloth(m, *(M @ Vector((s * 6.1, -h + 0.06, 7.2))), 1.35, 4.5, turn)
        if lod == 0:  # a lantern either side of the arch, on an iron arm
            for s in (-1, 1):
                p, q = M @ Vector((s * 4.45, -h, 4.15)), M @ Vector((s * 4.45, -h - 0.62, 4.15))
                P.pole(m, p, q, 0.03, look.frame['Z'], n=5)
                P.lantern(m, tuple(q), r=0.26, paper=LANTERN_RED)
    if lod == 0:
        # The doorway's frame, its leaf folded back against the passage wall, a lantern by it and one down the well.
        for y in (ya_, yb_):
            m.box((span - 0.06, y - 0.09, 0.45), (span + 0.3, y + 0.09, 0.45 + head), look.frame['Z'], skip=('bottom',))
        m.box((span - 0.08, ya_ - 0.2, 0.45 + head), (span + 0.3, yb_ + 0.2, 0.65 + head), look.frame['Y'])
        m.box((span - 0.07, ya_ - 1.25, 0.5), (span - 0.01, ya_ - 0.12, 0.4 + head), look.wood['Z'])
        P.lantern(m, (span - 0.3, yb_ + 0.35, 0.45 + head), r=0.2, paper=LANTERN_RED)
        mid = (SHAFT[0] + SHAFT[1]) / 2
        P.pole(m, (mid, mid, 4.4), (mid, mid, deck - 0.2), 0.015, look.frame['Z'], n=5)
        m.box((SHAFT[0], mid - 0.08, deck - 0.45), (SHAFT[1], mid + 0.08, deck - 0.25), look.frame['X'])
        P.lantern(m, (mid, mid, 4.4), r=0.34, paper=LANTERN_RED)
        # The rail round the hatch, open where the last flight comes up.
        (xa, ya, xb, yb) = HATCH
        for p, q in (((xa, ya), (xb, ya)), ((xa, ya), (xa, SHAFT[1] - FLIGHT))):
            P.railing(m, p, q, deck, look.frame, height=0.95, posts=2)
            cols.append(((p[0] - 0.06, p[1] - 0.06, deck), (q[0] + 0.06, q[1] + 0.06, deck + 1.0)))
    sockets = {'doors': [], 'storeys': [0], 'bays': [1, 1], 'roofTop': deck, 'deck': deck, 'cols': cols}
    return m, sockets


# -- the courtyard gate ------------------------------------------------------------------------------

def gate_steps(w, d, wealth, door_w=1.8):
    """The steps down into the yard from a gatehouse's floor, let into the back of it so that it takes no more ground: (x, inner y, outer y, boxes)."""
    ph, x, out = PLINTH[wealth], door_w / 2 + 0.2, d / 2 + 0.35
    n = max(1, math.ceil(ph / 0.16) - 1)
    return x, out - 0.3 * n, out, [((-x, out - 0.3 * (n - k), 0), (x, out - 0.3 * (n - 1 - k), ph - (k + 1) * ph / (n + 1))) for k in range(n)]


def gate_cols(w, d, wealth, door_w=1.8):
    """What stops one at a gatehouse and what holds one up: its side walls and the wall either side of the doors, its floor, and the steps before and behind."""
    ph, (x, a, b, back) = PLINTH[wealth], gate_steps(w, d, wealth, door_w)
    top, hw, front, n = ph + STOREY, w / 2, -d / 2 - 0.35, len(back)
    walls = [((min(s * hw, s * (hw - 0.3)), -d / 2, 0), (max(s * hw, s * (hw - 0.3)), d / 2, top)) for s in (-1, 1)]
    walls += [((min(s * 0.9, s * hw), -0.25, 0), (max(s * 0.9, s * hw), 0.05, top)) for s in (-1, 1)]
    floor = [((-hw - 0.35, front, 0), (hw + 0.35, a, ph)), ((-hw - 0.35, a, 0), (-x, b, ph)), ((x, a, 0), (hw + 0.35, b, ph))]
    return walls + floor + back + [((-x, front - 0.3 * (k + 1), 0), (x, front - 0.3 * k, ph - (k + 1) * ph / (n + 1))) for k in range(n)]


def gatehouse(spec, lod=0):
    """A courtyard home's gate: a roofed entry in the compound wall, plastered side walls in a timber frame,
    the double doors set halfway in and standing open to the courtyard, steps to the street, drum stones
    either side, lanterns under the eaves and a name board over the doors. Front to -Y, `w` along the wall."""
    rnd = random.Random(spec['seed'])
    w, d, wealth = spec['w'], spec['d'], spec['wealth']
    look = Look(wealth, rnd).for_review(spec)
    roof_lod = max(lod, 1)  # plain slopes: the near model's roof wears the tile texture
    name = spec['name'] + ('' if lod == 0 else f'_LOD{lod}')
    ph = PLINTH[wealth]
    top_z = ph + STOREY
    if lod == 2:
        return _box_lod2(name, w, d, top_z, ph, 0.5 * (d / 2 + 0.8) + 0.25, look)
    m = kit.Model(name)
    x0, x1, y0, y1 = -w / 2, w / 2, -d / 2, d / 2
    door_w, door_h = 1.8, 2.5
    x, a, b, back = gate_steps(w, d, wealth, door_w)
    for lo, hi in (((x0 - 0.35, y0 - 0.35), (x1 + 0.35, a)), ((x0 - 0.35, a), (-x, b)), ((x, a), (x1 + 0.35, b))):  # its floor, open at the back for the steps to the yard
        m.box((*lo, 0), (*hi, ph - 0.07), look.stone, skip=('bottom',))
    for lo, hi in (((x0 - 0.41, y0 - 0.41), (x1 + 0.41, a)), ((x0 - 0.41, a), (-x, b + 0.06)), ((x, a), (x1 + 0.41, b + 0.06))):
        m.box((*lo, ph - 0.07), (*hi, ph), look.stone_dark, skip=('bottom',))
    P.steps(m, 0.0, y0 - 0.35, door_w + 0.4, len(back), ph, look.stone, run=0.3, cheeks=look.stone_dark if wealth == 2 else None)
    for lo, hi in back:
        m.box(lo, hi, look.stone, skip=('bottom',))
    # The side walls, the posts at the four corners, a beam round the top: open front and back, the passage between.
    P.shell(m, x0, x1, y0, y1, ph, top_z, look.wall, look.frame, open_sides='FB', post=0.15 + 0.02 * wealth,
            round_posts=wealth > 0, beam=0.24, sill=lod == 0)
    # The door wall across the middle: plaster either side of the doors, a lintel and a board over them.
    yd = -0.1
    for sx in (-1, 1):
        xa, xb = sorted((sx * door_w / 2, sx * (w / 2 - 0.1)))
        m.box((xa, yd - 0.08, ph), (xb, yd + 0.08, top_z - 0.24), look.wall)
        m.box((sx * door_w / 2 - 0.09, yd - 0.12, ph), (sx * door_w / 2 + 0.09, yd + 0.12, top_z - 0.24), look.frame['Z'])
    m.box((-door_w / 2, yd - 0.08, ph + door_h), (door_w / 2, yd + 0.08, top_z - 0.24), look.wall)
    m.box((-door_w / 2 - 0.1, yd - 0.14, ph + door_h), (door_w / 2 + 0.1, yd + 0.14, ph + door_h + 0.18), look.frame['X'])
    m.box((-door_w / 2, yd - 0.06, ph), (door_w / 2, yd + 0.06, ph + 0.2), look.frame['X'])  # the threshold
    P.panel(m, look.sign, (0, yd - 0.1, ph + door_h + 0.42), 1.5, 0.42)
    # The two leaves, swung in against the passage walls; a gatehouse whose leaves turn has them as models of their own (yard_leaf).
    for sx in () if spec.get('bare') else (-1, 1):
        hinge = sx * door_w / 2
        P.panel(m, look.board, (hinge - sx * 0.06, yd + door_w / 4 + 0.05, ph + door_h / 2 + 0.02), door_w / 2, door_h, face=sx * 90, depth=0.06, back=True)
    if lod == 0:
        # Drum stones at the foot of the door frame, facing the street.
        for sx in (-1, 1):
            P.ball(m, (sx * (door_w / 2 + 0.35), yd - 0.35, ph + 0.32), 0.3, look.stone_dark, n=10, squash=(0.55, 1, 1), rings=6)
            m.box((sx * (door_w / 2 + 0.35) - 0.22, yd - 0.55, ph), (sx * (door_w / 2 + 0.35) + 0.22, yd - 0.15, ph + 0.05), look.stone_dark)
            P.lantern(m, (sx * (w / 2 - 0.35), y0 - 0.35, top_z - 0.55), r=0.22)
        if wealth > 0:
            zt = top_z - 0.22
            for x in (x0, x1):
                P.brackets(m, x, y0, zt, look.frame, [((1 if x == x0 else -1), 0)], n=wealth, reach=0.3 + 0.15 * wealth)
    roof_top = _roof(m, look, w, d, top_z, 'hip', roof_lod, eave_reach=0.75, horns=True)
    return m, {'doors': [{'x': 0.0, 'y': round(yd, 3), 'z': round(ph, 3), 'w': door_w, 'h': door_h}], 'storeys': [ph], 'bays': [1, 1], 'roofTop': round(roof_top, 3)}


def yard_leaf(spec, lod=0):
    """One leaf of a courtyard gate, hung at x = 0 and reaching to +x, zero at its foot: the same boards as the gatehouse's own, a ring on each side.
    It hangs behind the door frame at (-0.9, 0.075) as it is and at (0.9, 0.075) turned half round, 0.02 over the floor (PLINTH)."""
    look = Look(spec['wealth'], random.Random(spec['seed'])).for_review(spec)
    m, w, h = kit.Model(spec['name']), spec['w'], spec['h']
    P.panel(m, look.board, (w / 2, 0.03, h / 2), w - 0.01, h, face=0, depth=0.06, back=True)
    for s in (-1, 1):
        m.box((w - 0.17, s * 0.045 - 0.015, h * 0.4), (w - 0.11, s * 0.045 + 0.015, h * 0.4 + 0.14), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5))
    return m


# -- street props --------------------------------------------------------------------------------------
# What stands about a street: lanterns on posts and strung across lanes, stone lanterns by grand gates, a shop's
# banner on its pole, the fire-water vat, and goods stacked by shop doors. Each is one near model; Unity places
# them (FoothillsDress.cs). Lantern paper is its own material (lanternPaper<hex>), which Unity lights from inside.

LANTERN_RED, LANTERN_CREAM = '#b8402e', '#e8d9b4'
BANNERS = ('#8f3a2e', '#3f5a6e', '#b08a3a', '#4f6650')


def _post_lantern(m, spec):
    wood, paper = P.timber(P.WOOD_DARK), spec.get('paper', LANTERN_RED)
    stone = P.stone(0.5, 0.25)
    P.foot(m, 0, 0, 0, stone, size=0.13, height=0.22)
    m.box((-0.07, -0.07, 0.2), (0.07, 0.07, 2.85), wood['Z'])
    m.box((-0.09, -0.09, 2.85), (0.09, 0.09, 2.93), wood['Z'])  # a cap on the post
    m.box((-0.05, 0, 2.62), (0.05, 0.78, 2.72), wood['Y'])       # the arm, out towards the street (+Y)
    m.strut((0, 0.06, 2.3), (0, 0.42, 2.64), 0.05, 0.05, wood['Z'])  # its brace
    m.box((-0.02, 0.7, 2.5), (0.02, 0.74, 2.62), wood['Z'])       # the hook
    P.lantern(m, (0, 0.72, 2.52), r=0.2, paper=paper)


def _hang_lantern(m, spec):
    P.lantern(m, (0, 0, 0), r=spec.get('r', 0.2), paper=spec.get('paper', LANTERN_RED))


def _stone_lantern(m, spec):
    st = P.stone(0.6, 0.3)
    paper = kit.painted('lanternPaper' + LANTERN_CREAM.lstrip('#'), LANTERN_CREAM, scale=7, depth=0.05)
    m.box((-0.34, -0.34, 0), (0.34, 0.34, 0.16), st, skip=('bottom',))
    m.taper((0, 0), 0.16, 0.3, (0.56, 0.56), (0.42, 0.42), st)
    m.lathe([(0.12, 0.3), (0.1, 0.62), (0.1, 0.86), (0.13, 0.9)], st, n=8, smooth=False)  # the shaft
    m.taper((0, 0), 0.9, 1.02, (0.34, 0.34), (0.52, 0.52), st)
    for sx in (-1, 1):  # four stone posts round the firebox, its paper in between
        for sy in (-1, 1):
            m.box((sx * 0.2 - 0.04, sy * 0.2 - 0.04, 1.02), (sx * 0.2 + 0.04, sy * 0.2 + 0.04, 1.32), st)
    m.box((-0.17, -0.17, 1.04), (0.17, 0.17, 1.3), paper)
    m.taper((0, 0), 1.32, 1.38, (0.5, 0.5), (0.62, 0.62), st)
    m.taper((0, 0), 1.38, 1.6, (0.62, 0.62), (0.08, 0.08), st)  # the cap
    P.ball(m, (0, 0, 1.66), 0.07, st, n=8, rings=4)


def _banner_pole(m, spec):
    wood, cloth = P.timber(P.WOOD_DARK), spec.get('cloth', BANNERS[0])
    fab = kit.painted('kitCloth' + cloth.lstrip('#'), cloth, scale=3, depth=0.08)
    edge = kit.painted('kitClothEdge' + P.shade(cloth, 0.6).lstrip('#'), P.shade(cloth, 0.6), scale=3, depth=0.08)
    P.foot(m, 0, 0, 0, P.stone(0.5, 0.25), size=0.11, height=0.2)
    P.pole(m, (0, 0, 0.18), (0, 0, 4.8), 0.06, wood['Z'], n=8)
    P.ball(m, (0, 0, 4.86), 0.08, wood['Z'], n=8, rings=4)
    m.box((-0.03, -0.03, 4.5), (0.03, 0.85, 4.56), wood['Y'])   # the crossbar out over the street
    # The banner hangs from the bar, a little swing in it: a strip of cloth with a darker hem.
    w, top, h = 0.55, 4.48, 2.3
    y0, y1 = 0.18, 0.18 + w
    m.box((-0.012, y0, top - h), (0.012, y1, top), fab)
    m.box((-0.016, y0 - 0.02, top - h - 0.1), (0.016, y1 + 0.02, top - h), edge)
    m.box((-0.016, y0 - 0.02, top - 0.08), (0.016, y1 + 0.02, top), edge)


def _water_vat(m, spec):
    clay = kit.painted('vat4a4740', '#4a4740', scale=5, depth=0.14, rough=0.5)
    water = P.flat('#2e3b40', name='vatWater')
    m.taper((0, 0), 0, 0.14, (1.2, 1.2), (1.1, 1.1), P.stone(0.6, 0.3), skip=('bottom',))
    m.lathe([(0, 0.14), (0.42, 0.14), (0.56, 0.4), (0.6, 0.66), (0.56, 0.86), (0.6, 0.9), (0.54, 0.9), (0.5, 0.84)], clay, n=14)
    m.lathe([(0.5, 0.8), (0, 0.8)], water, n=14)
    for a in (0, 180):  # two ring handles
        r = math.radians(a)
        P.ball(m, (0.6 * math.cos(r), 0.6 * math.sin(r), 0.7), 0.06, clay, n=6, rings=4)


def _goods_pile(m, spec):
    rnd = random.Random(spec['seed'])
    wood, boards = P.timber(P.WOOD), kit.painted('crateBoards' + P.WOOD_PALE.lstrip('#'), P.WOOD_PALE, scale=4, depth=0.12, grain='Z')
    iron = P.flat('#3a3633', name='hoopIron')
    kind = spec['goods']
    if kind == 'crates':
        P.crate(m, (-0.5, -0.3, 0), (0.1, 0.3, 0.55), boards, wood['Z'])
        P.crate(m, (0.15, -0.25, 0), (0.6, 0.25, 0.45), boards, wood['Z'])
        P.crate(m, (-0.4, -0.22, 0.55), (0.02, 0.22, 0.9), boards, wood['Z'])
        P.sack(m, kit.painted('sackc2b28a', '#c2b28a', scale=6, depth=0.15), M=Matrix.Translation((0.45, 0.45, 0)) @ Matrix.Rotation(0.15, 4, 'X'))
    elif kind == 'barrels':
        P.barrel(m, wood['Z'], iron, M=Matrix.Translation((-0.3, 0, 0)))
        P.barrel(m, wood['Z'], iron, r=0.32, h=0.8, M=Matrix.Translation((0.42, 0.1, 0)))
        P.basket(m, (0.2, -0.5, 0), r=0.26, h=0.3)
    else:  # jars
        for k, (x, y, s) in enumerate(((-0.35, 0, 1.0), (0.25, 0.1, 0.85), (0.0, -0.45, 0.7))):  # a round one, one high in the shoulder, a low one
            jars.jar(m, (x, y, 0), s * (1, 1.1, 1)[k], ('#5a2f24', '#4c5a52', '#8a5a3c')[k], rnd.choice(('#a83a2a', '#c2b28a', '#5f6e7a')), shape=k)
        P.basket(m, (0.55, -0.35, 0), r=0.22, h=0.26)


# -- garden pieces: the stone and timber of a garden; its trees and flowers are the shared plant models -------------

def _tree_pit(m, spec):
    """A square stone kerb round bare earth, for a street tree."""
    st, earth = P.stone(0.6, 0.3), P.flat('#5f4c36', name='gardenEarth')
    r, t, h = 0.95, 0.2, 0.22
    for lo, hi in (((-r, -r, -0.2), (r, -r + t, h)), ((-r, r - t, -0.2), (r, r, h)), ((-r, -r + t, -0.2), (-r + t, r - t, h)), ((r - t, -r + t, -0.2), (r, r - t, h))):
        m.box(lo, hi, st, skip=('bottom',))
    m.box((-r + t, -r + t, 0), (r - t, r - t, 0.12), earth, skip=('bottom',))


def _pond(m, spec):
    """A garden pond: an uneven ring of laid stones round still water."""
    rnd = random.Random(spec['seed'])
    rx, ry, n = spec['w'] / 2 - 0.3, spec['d'] / 2 - 0.3, spec['stones']
    st, dark = P.stone(0.6, 0.3), P.flat(P.STONE_DARK)
    water = kit.painted('pondWater', '#35504a', scale=2, depth=0.05, rough=0.1)
    ring = [Vector(((rx + 0.1) * math.cos(a), (ry + 0.1) * math.sin(a), 0.16)) for a in (2 * math.pi * i / n for i in range(n))]
    m.add([Vector((0, 0, 0.16))] + ring, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], water, smooth=False, hint=(0, 0, 1))
    for i in range(n):
        a = 2 * math.pi * (i + rnd.uniform(-0.12, 0.12)) / n
        step = 2 * math.pi / n * math.hypot(rx * math.sin(a), ry * math.cos(a))
        M = Matrix.Translation((rx * math.cos(a), ry * math.sin(a), 0)) @ kit.rot_z(math.degrees(math.atan2(ry * math.cos(a), -rx * math.sin(a))) + rnd.uniform(-9, 9))
        l, d, h = step * rnd.uniform(1.0, 1.2), rnd.uniform(0.34, 0.5), rnd.uniform(0.24, 0.42)
        m.taper((0, 0), -0.25, h, (l, d), (l * 0.82, d * 0.74), st if i % 3 else dark, M=M, skip=('bottom',))


def _stone_table(m, spec):
    """A round stone table with four drum stools."""
    st = P.stone(0.6, 0.3)
    m.lathe([(0.3, -0.1), (0.2, 0.15), (0.17, 0.5), (0.3, 0.66)], st, n=10)
    m.lathe([(0, 0.66), (0.5, 0.66), (0.54, 0.7), (0.54, 0.75), (0, 0.77)], st, n=14, sharp_rings=(1, 3))
    for k in range(4):
        a = math.radians(45 + 90 * k)
        m.lathe([(0.15, -0.1), (0.2, 0.2), (0.17, 0.42), (0, 0.44)], st, n=10, M=Matrix.Translation((0.95 * math.cos(a), 0.95 * math.sin(a), 0)))


def _stone_bench(m, spec):
    st = P.stone(0.6, 0.3)
    m.box((-0.85, -0.22, 0.38), (0.85, 0.22, 0.5), st)
    for sx in (-1, 1):
        m.taper((sx * 0.58, 0), -0.2, 0.38, (0.28, 0.36), (0.2, 0.32), st, skip=('bottom', 'top'))


def _plant_pot(m, spec):
    """A glazed garden pot full of earth: Unity stands a plant in it, its earth at 0.46 m."""
    col = spec['glaze']
    glaze = kit.painted('potGlaze' + col.lstrip('#'), col, scale=5, depth=0.14, rough=0.35)
    earth = P.flat('#5f4c36', name='gardenEarth')
    m.lathe([(0, -0.05), (0.2, -0.05), (0.21, 0.04), (0.3, 0.24), (0.33, 0.42), (0.37, 0.46), (0.37, 0.52), (0.31, 0.52), (0.3, 0.44)], glaze, n=12, sharp_rings=(5, 6))
    m.lathe([(0.31, 0.46), (0, 0.48)], earth, n=12)


def _veg_bed(m, spec):
    """A kitchen garden bed: a low board edge, dug earth, three rows of greens."""
    rnd = random.Random(spec['seed'])
    wood, earth = P.timber(P.WOOD_DARK), P.flat('#5f4c36', name='gardenEarth')
    greens = [kit.painted('vegLeaf' + c, '#' + c, scale=6, depth=0.18) for c in ('6f8a4a', '86995a', '57733f')]
    w, d = spec['w'] / 2, spec['d'] / 2
    for y in (-d, d - 0.07):
        m.box((-w, y, -0.2), (w, y + 0.07, 0.2), wood['X'], skip=('bottom',))
    for x in (-w, w - 0.07):
        m.box((x, -d + 0.07, -0.2), (x + 0.07, d - 0.07, 0.2), wood['Y'], skip=('bottom',))
    m.box((-w + 0.07, -d + 0.07, 0), (w - 0.07, d - 0.07, 0.13), earth, skip=('bottom',))
    for row in range(3):
        y, leaf, x = -d + (row + 0.5) * 2 * d / 3, greens[row], -w + 0.3
        while x < w - 0.2:
            turn, s = rnd.uniform(0, 360), rnd.uniform(0.8, 1.15)
            for k in range(5):  # five leaves splayed round a heart
                M = Matrix.Translation((x, y, 0.12)) @ kit.rot_z(turn + 72 * k) @ Matrix.Scale(s, 4)
                v = [Vector(p) for p in ((0, -0.03, 0), (0, 0.03, 0), (0.12, 0.085, 0.13), (0.12, -0.085, 0.13), (0.2, 0, 0.2))]
                for hint in ((-0.5, 0, 1), (0.5, 0, -1)):
                    m.add(v, [(0, 1, 2, 3), (3, 2, 4)], leaf, smooth=False, hint=hint, M=M)
            x += 0.36


def _grass(m, spec):
    """A tuft of grass for the ground cover: single blades, lit from above, taller in the middle."""
    rnd = random.Random(spec['seed'])
    blade = kit.painted('grassBlade', '#66843f', scale=3, depth=0.1)
    for k in range(spec['blades']):
        a, r = rnd.uniform(0, 2 * math.pi), 0.26 * math.sqrt(rnd.random())
        h, w = rnd.uniform(0.16, 0.34) * (1.15 - r), rnd.uniform(0.012, 0.02)
        M = Matrix.Translation((r * math.cos(a), r * math.sin(a), 0)) @ kit.rot_z(rnd.uniform(0, 360))
        lean = rnd.uniform(0.04, 0.14)
        v = [Vector(p) for p in ((-w, 0, -0.04), (w, 0, -0.04), (w * 0.8, lean * 0.4, h * 0.6), (-w * 0.8, lean * 0.4, h * 0.6), (0, lean, h))]
        m.add(v, [(0, 1, 2, 3), (3, 2, 4)], blade, smooth=False, hint=(0, -1, 0.2), M=M)


PROPS = {'treePit': _tree_pit, 'pond': _pond, 'stoneTable': _stone_table, 'stoneBench': _stone_bench, 'plantPot': _plant_pot,
         'vegBed': _veg_bed, 'grass': _grass, 'postLantern': _post_lantern, 'hangLantern': _hang_lantern, 'stoneLantern': _stone_lantern,
         'bannerPole': _banner_pole, 'waterVat': _water_vat, 'goods': _goods_pile}


def prop(spec, lod=0):
    m = kit.Model(spec["name"])
    PROPS[spec['prop']](m, spec)
    return m
