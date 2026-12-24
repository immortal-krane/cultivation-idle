"""Hundred Pills Valley's own, in the Ember Wastes: what it needs that no other sect has. Red earth walls, green tile, and a brick
chimney on every roof: the furnace houses and the three-floor tower they stand round, the drying, sick, testing and weighing
houses, the pill market, the ash house, the vault in the hot slope and its gate, the valley's gate, and the terraces and shade
houses its herbs grow in.

A set of its own (`--set pillsect`, sheet steamKit_pillsect). Its rooms are in pillrooms.py; the houses' walls and roofs are put
together by sectframe.py. What the rest of the sect is built from is today's kit: docs/world-plan/night/SECTS-A.md.
All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. `things`: what can be used, as in
lampsect.py. `smoke`: where smoke leaves, and which of the valley's three smokes it is (0 white, 1 yellow, 2 blue).
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import country as C
import gathering as G
import hotworks as H
import lampsect as LS
import sectframe as F
from lampsect import _thing, _turned

EARTH, DEEP, BEAM, WOOD, DOOR, TILE = '#a5583f', '#7c3f30', '#4a2f26', '#7a5238', '#6b3a2c', '#3d6b52'
FACE, FOOT, WORN, SLATE = '#8d7160', '#5b4a44', '#ab9078', '#463b38'
BRICK, GLAZE, IRON, SOOT, SOIL = '#8c4a36', '#4f8a6a', '#3a3633', '#241d1b', '#4a332a'
LEAVES = ('#5f8a4a', '#7d9a4a', '#4a7a5a', '#8a9a52', '#a8a04a')
HEADS = ('#c2542f', '#d8b04a', '#c98ab0', '#e4dcc0')


class Look(kits.Look):
    """The sect's walls: red earth between dark timbers, under green tile."""
    def __init__(self):
        super().__init__(2)
        self.tile, self.plain, self.wall, self.frame, self.wood = TILE, EARTH, P.flat(EARTH, name='pillEarth', bands=True), P.timber(BEAM), P.timber(WOOD)
        self.window = kit.decal('pillLattice', BEAM, P.lattice(3, 3, BEAM))
        self.door = kit.decal('pillDoor', DOOR, P.door(DOOR, leaves=2, planks=4, studs=True))
        self.sign = kit.decal('pillSign', BEAM, P.board(BEAM))

    def roof(self, lod, thatch=False):
        mats = P.tile_mats(TILE, cap=P.shade(TILE, 1.22), pan=P.shade(TILE, 0.66), fascia=BEAM, under=BEAM)
        return dict(mats, pan=mats['tile'], pan_x=mats['tile']) if lod else mats


class Stones:
    """The valley's burnt brown stone: its face, a darker foot, and what feet have worn pale."""
    def __init__(self):
        self.face, self.base = P.stone(0.9, 0.34, hexcol=FACE), P.stone(1.2, 0.45, hexcol=FOOT)
        self.dressed, self.dark = P.stone(1.6, 0.6, hexcol=WORN), P.flat(FOOT)


def _brick():
    return P.stone(0.5, 0.2, hexcol=BRICK)


def _iron():
    return P.flat(IRON, name='hoopIron')


def _soot():
    return P.flat(SOOT, name='dot' + SOOT[1:])


def _begin(spec, lod):
    return Look(), Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []


def _around(at):
    return lambda c: Vector((c.x - at[0], c.y - at[1], 0.02))


# -- brick and smoke ---------------------------------------------------------------------------------------------

def stack(m, x, y, z0, z1, r, lod, cols=None, hue=0, smoke=None):
    """A round chimney as the valley builds them: thick below, drawn in like a bottle's neck, two iron bands, and a green glazed
    collar round its sooty mouth."""
    n, M, tall = (14, 9, 6)[lod], Matrix.Translation((x, y, 0)), z1 - z0
    neck = r * 0.62
    m.lathe([(r, z0), (r * 0.98, z0 + tall * 0.34), (neck * 1.06, z0 + tall * 0.62), (neck, z1 - 0.34)], _brick(), n=n, M=M, hint=_around((x, y)), smooth=False)
    m.lathe([(neck, z1 - 0.36), (neck * 1.42, z1 - 0.26), (neck * 1.42, z1 - 0.06), (neck * 1.2, z1), (neck * 0.72, z1), (neck * 0.72, z1 - 0.2)], P.flat(GLAZE, name='pillGlaze'), n=n, M=M, smooth=False)
    m.lathe([(neck * 0.74, z1 - 0.12), (0, z1 - 0.12)], _soot(), n=n, M=M, hint=(0, 0, 1))
    if lod == 0:
        for z, q in ((z0 + tall * 0.3, r), (z1 - 0.34 - tall * 0.1, neck * 1.02)):
            m.lathe([(q * 0.98, z - 0.02), (q + 0.05, z), (q + 0.05, z + 0.11), (q * 0.98, z + 0.13)], _iron(), n=n, M=M, smooth=False)
    if cols is not None:
        cols.append(((x - r * 0.9, y - r * 0.9, z0), (x + r * 0.9, y + r * 0.9, z1)))
    if smoke is not None:
        smoke.append([round(x, 2), round(y, 2), round(z1, 2), hue])


def louvre(b, half, high, at=(0.0, 0.0), rise=1.0):
    """A small roof on legs of slats astride the ridge, that lets out steam and the smell of what is cooked under it."""
    m, look, lod = b.m, b.look, b.lod
    (hx, hy), z0, z1 = half, b.end - 0.75, b.end + high
    m.box((at[0] - hx, at[1] - hy, z0), (at[0] + hx, at[1] + hy, z1), _soot() if lod < 2 else look.wood['X'], skip=('bottom', 'top'))
    for k in range((4, 2, 0)[lod]):
        z = b.end - 0.1 + k * (high / (4 if lod == 0 else 2))
        for s in (-1, 1):
            m.strut((at[0] - hx, at[1] + s * (hy + 0.05), z), (at[0] + hx, at[1] + s * (hy + 0.05), z), 0.05, high / 6, look.wood['X'])
            m.strut((at[0] + s * (hx + 0.05), at[1] - hy, z), (at[0] + s * (hx + 0.05), at[1] + hy, z), 0.05, high / 6, look.wood['Y'])
    if lod < 2:
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((at[0] + sx * hx - 0.09, at[1] + sy * hy - 0.09, z0), (at[0] + sx * hx + 0.09, at[1] + sy * hy + 0.09, z1), look.frame['Z'], skip=('bottom', 'top'))
    b.end = LS._hip(m, look, at, half, z1, 0.75, rise, lod, lift=0.28, horn=0.6)


def bunch(m, rnd, at, s, lod, tint=None):
    """Stalks tied and hung head down."""
    x, y, z = at
    c = P.flat(tint or rnd.choice(LEAVES), name='dot' + (tint or LEAVES[int(rnd.random() * 5)])[1:])
    if lod == 0:
        m.lathe([(0.02, 0), (0.035, -0.12 * s), (0.13 * s, -0.42 * s), (0.09 * s, -0.62 * s), (0, -0.66 * s)], c, n=6, M=Matrix.Translation(at) @ Matrix.Rotation(rnd.uniform(-0.08, 0.08), 4, 'X'), smooth=False)
    else:
        m.box((x - 0.1 * s, y - 0.1 * s, z - 0.62 * s), (x + 0.1 * s, y + 0.1 * s, z - 0.05), c, skip=('top',))


def plant(m, rnd, at, kind, s, lod):
    """One herb in a bed: five kinds, told apart by how they hold themselves. Farther off, a tuft of two crossed leaves."""
    x, y, z = at
    green = G.dot(LEAVES[kind % 5])
    if lod:
        for ax, ay in ((0.24 * s, 0.05 * s), (-0.05 * s, 0.24 * s)):
            v = [(x - ax, y - ay, z), (x + ax, y + ay, z), (x + ax * 1.3, y + ay * 1.3, z + 0.42 * s), (x - ax * 1.3, y - ay * 1.3, z + 0.42 * s)]
            for hint in ((ay, -ax, 0.05), (-ay, ax, 0.05)):
                m.add(v, [(0, 1, 2, 3)], green, smooth=False, hint=hint)
        return
    turn = rnd.uniform(0, math.tau)
    n, long, wide, droop, rise = ((5, 0.42, 0.16, 0.3, 0.75), (6, 0.5, 0.07, 0.15, 1.5), (4, 0.34, 0.24, 0.45, 0.4), (6, 0.36, 0.1, 0.6, 0.9), (5, 0.3, 0.14, 0.1, 1.1))[kind % 5]
    for k in range(n):
        a = turn + math.tau * k / n + rnd.uniform(-0.2, 0.2)
        G.leaf(m, at, (math.cos(a), math.sin(a), 0), long * s, wide * s, green, droop=droop, rise=rise, parts=2)
    if kind % 5 in (1, 3, 4):  # a stem, and what it carries
        h = (0.75, 0.5, 0.42)[(1, 3, 4).index(kind % 5)] * s
        m.lathe([(0.012, 0), (0.008, h)], green, n=3, M=Matrix.Translation(at))
        m.lathe([(0, h - 0.03), (0.05 * s, h + 0.02), (0.03 * s, h + 0.09), (0, h + 0.1)], G.dot(HEADS[(kind + int(x)) % 4]), n=5, M=Matrix.Translation(at), smooth=False)


def bed(m, rnd, x0, x1, y0, y1, z, lod, kind, rows=2, gap=0.52, s=1.0):
    """Turned earth between two edges, and what grows in it, in rows."""
    m.box((x0, y0, z - 0.2), (x1, y1, z), P.flat(SOIL, name='pillSoil', bands=True), skip=('bottom',))
    for k in range(rows):
        y = y0 + (y1 - y0) * (k + 0.5) / rows
        if lod == 2:  # one soft ridge a row
            m.taper(((x0 + x1) / 2, y), z, z + 0.36 * s, (x1 - x0 - 0.3, 0.42), (x1 - x0 - 0.6, 0.12), G.dot(LEAVES[kind % 5]), skip=('bottom',))
            continue
        if lod == 0:
            m.taper(((x0 + x1) / 2, y), z - 0.02, z + 0.07, (x1 - x0 - 0.1, 0.5), (x1 - x0 - 0.2, 0.22), P.flat(SOIL, name='pillSoil', bands=True), skip=('bottom',))
        step = gap * (1 if lod == 0 else 1.6)
        n = int((x1 - x0 - 0.3) / step)
        for i in range(n):
            if rnd.random() < 0.07:
                continue  # one that was picked
            plant(m, rnd, (x0 + 0.15 + (x1 - x0 - 0.3) * (i + 0.5) / n + rnd.uniform(-0.05, 0.05), y + rnd.uniform(-0.05, 0.05), z + (0.05 if lod == 0 else 0)), kind, s * rnd.uniform(0.85, 1.15) * (1 if lod == 0 else 1.25), lod)


def ember_mouth(m, at, w, h, lod, face=0):
    """An arched fire mouth in brick with coals behind a grate."""
    M = Matrix.Translation(at) @ kit.rot_z(face)
    m.box((-w / 2, -0.03, 0), (w / 2, 0.02, h), H.coals(), M=M, skip=('back',))
    if lod < 2:
        for s in (-1, 1):
            m.box((s * (w / 2 + 0.1) - 0.1, -0.16, -0.02), (s * (w / 2 + 0.1) + 0.1, 0.05, h + 0.02), _brick(), M=M)
        m.box((-w / 2 - 0.24, -0.18, h), (w / 2 + 0.24, 0.05, h + 0.2), Stones().dressed, M=M)
    if lod == 0:
        for k in range(1, 5):
            x = -w / 2 + w * k / 5
            m.box((x - 0.02, -0.1, 0), (x + 0.02, -0.06, h), _iron(), M=M, skip=('bottom', 'top'))


# -- the furnaces ----------------------------------------------------------------------------------------------------

FURNACE = F.shape(15.0, 12.4, [dict(half=(5.6, 4.2), bays=(5, 3), h=4.0, win=(0.56, 0.4))], g=0.5, at=(0.0, 0.0), stair=3.2, roof=dict(reach=1.35, rise=2.7, horn=0.9))


def furnace_house(spec, lod=0):
    """Where one furnace burns day and night: red walls, a steam roof on the ridge, and the bottle of its chimney over all."""
    b = F.raised(spec, lod, FURNACE, Look(), Stones())
    m, g, top, hue = b.m, b.g, b.g + 4.0, spec.get('hue', 0)
    smoke = []
    louvre(b, (1.5, 0.8), 0.75)
    stack(m, spec.get('side', 1) * 3.4, 1.9, top - 0.1, top + 7.4, 1.15, lod, b.cols, hue, smoke)
    # outside: the wood it eats, water, and a bench for whoever has the next watch
    s = -spec.get('side', 1)
    F.logs(b, s * 3.0 - 1.3, s * 3.0 + 1.3, 4.45, 5.05, g, rows=6, r=0.085)
    F.jars(b, [(s * 5.0, -4.7, g), (s * 5.65, -4.65, g)], scale=1.0, body='#4f6a5a', lid='#8c4a36')
    F.bench(b, -s * 3.6, -4.75, g, w=1.8)
    F.patches(b, 7, shade=0.86)
    if lod < 2:
        for sx in (-1, 1):  # a flue of brick runs down outside the wall, to be swept from the ground
            m.box((sx * 5.62, 1.4, g), (sx * 6.02, 2.4, g + 1.5), _brick(), skip=('bottom',))
            m.box((sx * 6.0, 1.7, g + 0.2), (sx * 6.06, 2.1, g + 0.7), _iron())
            F.solid(b, (min(sx * 5.6, sx * 6.04), 1.4, g), (max(sx * 5.6, sx * 6.04), 2.4, g + 1.5))
    F.broom(b, s * 1.9, -4.62, g)
    return F.done(b, top=top + 7.4, smoke=smoke)


TOWER = F.shape(20.0, 19.0, [dict(half=(6.9, 6.3), bays=(5, 5), h=4.6, skirt=(1.55, 0.95), win=(0.6, 0.44)), dict(half=(5.6, 5.0), bays=(5, 3), h=4.1, skirt=(1.5, 0.88)), dict(half=(4.4, 3.9), bays=(3, 3), h=3.9)],
                g=1.2, stair=4.6, roof=dict(reach=1.5, rise=1.55, horn=1.2, top=(1.75, 1.75)))


def furnace_tower(spec, lod=0):
    """Three floors round one flue, a furnace on each, the hardest at the top. The flue leaves the roof as a brick bottle as tall
    as a house, and four lesser ones stand at the corners."""
    b = F.raised(spec, lod, TOWER, Look(), Stones())
    m, g, end, smoke = b.m, b.g, b.end, []
    n = (20, 12, 8)[lod]
    m.box((-1.85, -1.85, end - 0.35), (1.85, 1.85, end + 0.3), b.S.dressed)
    m.lathe([(1.7, end + 0.3), (1.95, end + 1.2), (1.85, end + 2.4), (1.2, end + 4.0), (0.9, end + 5.4), (0.86, end + 7.2)], _brick(), n=n, hint=_around((0, 0)), smooth=False)
    m.lathe([(0.84, end + 7.2), (1.25, end + 7.35), (1.3, end + 7.75), (1.05, end + 7.9), (0.66, end + 7.9), (0.66, end + 7.5)], P.flat(GLAZE, name='pillGlaze'), n=n, smooth=False)
    m.lathe([(0.7, end + 7.62), (0, end + 7.62)], H.coals(), n=n, hint=(0, 0, 1))
    if lod < 2:
        for z, r in ((1.15, 1.95), (3.6, 1.42), (6.6, 0.88)):
            m.lathe([(r, end + z), (r + 0.09, end + z + 0.03), (r + 0.09, end + z + 0.24), (r, end + z + 0.27)], _iron(), n=n, smooth=False)
        for f in range(4):  # eyes in the brick: one sees from the road whether it burns
            c = kit.rot_z(90 * f + 45) @ Vector((0, -1.9, 0))
            P.panel(m, H.coals(), (c.x, c.y, end + 1.75), 0.55, 0.62, face=90 * f + 45, depth=0.16)
    smoke.append([0, 0, round(end + 7.9, 2), 2])
    for i, (sx, sy) in enumerate(((-1, 1), (1, 1), (-1, -1), (1, -1))):
        x, y, z1 = sx * 8.6, sy * 8.1, (16.4, 14.6, 11.6, 12.8)[i]
        m.box((x - 0.95, y - 0.95, g - 0.1), (x + 0.95, y + 0.95, g + 1.9), _brick(), skip=('bottom',))
        if lod < 2:
            m.box((x - 1.03, y - 1.03, g + 1.9), (x + 1.03, y + 1.03, g + 2.08), b.S.dressed)
            ember_mouth(m, (x, y - 0.95, g + 0.35), 0.8, 0.85, lod)
        F.solid(b, (x - 1.0, y - 1.0, g), (x + 1.0, y + 1.0, g + 2.0))
        stack(m, x, y, g + 2.0, z1, 0.82, lod, b.cols, i % 3, smoke)
    if lod < 2:  # its board, left blank, and the rail of the terrace
        P.panel(m, b.look.sign, (0, b.front - 0.14, g + 3.35), 2.6, 0.7)
        e, f = 9.75, 9.25
        for p, q in (((-e, -f), (-3.0, -f)), ((3.0, -f), (e, -f)), ((-e, f), (e, f)), ((-e, -f), (-e, f)), ((e, -f), (e, f))):
            L._balustrade(m, b.S, p, q, g, lod)
            F.solid(b, (min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, g), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, g + 0.95))
        for s in (-1, 1):
            L._censer(m, (s * 3.6, -7.9, g), 1.0)
            F.solid(b, (s * 3.6 - 0.42, -8.32, g), (s * 3.6 + 0.42, -7.48, g + 1.1))
    F.patches(b, 6, face='LRB', shade=0.86)
    return F.done(b, top=end + 7.9, smoke=smoke)


# -- the herbs' houses ----------------------------------------------------------------------------------------------------

DRYING = F.shape(18.0, 10.4, [dict(half=(7.4, 3.5), bays=(7, 3), h=3.9, win=(0.8, 0.62), r=0.14)], g=1.0, stair=2.6, roof=dict(reach=1.25, rise=2.3, horn=0.8))


def drying_house(spec, lod=0):
    """A long house that breathes: slats in place of lattices, a second roof its whole length to let the damp out, and the year's
    herbs tied up under every eave."""
    look = Look()
    look.window = kit.decal('pillSlats', WOOD, P.bars(9, WOOD, behind='#2b211c'))
    b = F.raised(spec, lod, DRYING, look, Stones())
    m, g, rnd, smoke = b.m, b.g, b.rnd, []
    louvre(b, (4.4, 0.8), 0.9)
    stack(m, -6.0, 1.2, g + 3.8, g + 7.6, 0.62, lod, b.cols, 0, smoke)
    for y in (-4.25, 4.25):  # poles under the eaves, and what hangs from them
        if lod < 2:
            P.pole(m, (-7.7, y, g + 3.05), (7.7, y, g + 3.05), 0.045, look.wood['X'], n=6 if lod == 0 else 4)
            for x in (-7.4, -3.7, 3.7, 7.4):
                m.strut((x, y, g + 3.05), (x, y * 0.82, g + 3.4), 0.06, 0.06, look.frame['Y'])
        for i in range((30, 13, 0)[lod]):
            x = -7.3 + 14.6 * (i + 0.5) / (30 if lod == 0 else 13)
            if abs(x) < 1.3 and y < 0 or rnd.random() < 0.08:
                continue
            bunch(m, rnd, (x, y, g + 3.03), 1.25, lod, LEAVES[int((x + 8) / 3.3) % 5])
        if lod == 2:
            m.box((-7.3, y - 0.1, g + 2.3), (-1.3 if y < 0 else 7.3, y + 0.1, g + 3.0), G.dot(LEAVES[1]))
            if y < 0:
                m.box((1.3, y - 0.1, g + 2.3), (7.3, y + 0.1, g + 3.0), G.dot(LEAVES[0]))
    for x in (-6.4, 6.4):  # flat baskets put out in the sun
        for k in range(3 if lod < 2 else 0):
            tray(m, rnd, (x - 0.9 + 0.95 * k * (-1 if x > 0 else 1) + (1.9 if x > 0 else 0) - 0.1, -4.75, g + 0.02), lod, k)
    F.patches(b, 4, face='LR', shade=0.86)
    return F.done(b, top=b.end, smoke=smoke)


def tray(m, rnd, at, lod, k=0, r=0.42):
    M = Matrix.Translation(at)
    m.lathe([(0, 0.02), (r * 0.92, 0.02), (r, 0.1), (r * 0.94, 0.1), (r * 0.88, 0.05), (0, 0.05)], kit.decal('pillWeave', '#b9935a', P.weave('#b9935a')) if lod == 0 else P.flat('#b9935a', name='dotb9935a'), n=12 if lod == 0 else 7, M=M, smooth=False)
    m.lathe([(r * 0.8, 0.05), (r * 0.5, 0.1), (0, 0.12)], G.dot((LEAVES + HEADS)[(k * 2 + 1) % 9]), n=9 if lod == 0 else 5, M=M, smooth=False)


def shade_house(spec, lod=0):
    """A long roof of slats over six beds, for what burns in the Wastes' sun: one walks in at either end and along the middle."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, h = spec['w'], spec['d'], 3.1
    hx, hy, bays, way, things = w / 2 - 0.4, d / 2 - 0.5, 6, 0.95, []
    m.box((-hx - 0.3, -hy - 0.3, -0.6), (hx + 0.3, hy + 0.3, 0.06), S.dressed, skip=('bottom',))
    cols.append(((-hx - 0.3, -hy - 0.3, -0.6), (hx + 0.3, hy + 0.3, 0.06)))
    px = [-hx + 2 * hx * i / bays for i in range(bays + 1)]
    for x in px:
        for s in (-1, 1):
            m.box((x - 0.1, s * hy - 0.1, 0), (x + 0.1, s * hy + 0.1, h), look.frame['Z'], skip=('bottom', 'top'))
            m.strut((x, s * (hy + 0.55), h - 0.12), (x, 0, h + 1.5), 0.13, 0.16, look.frame['Y'])
            cols.append(((x - 0.12, s * hy - 0.12, 0), (x + 0.12, s * hy + 0.12, h)))
        if lod < 2:
            m.box((x - 0.06, -hy, h - 0.2), (x + 0.06, hy, h - 0.02), look.frame['Y'])
    m.box((-hx - 0.6, -0.1, h + 1.46), (hx + 0.6, 0.1, h + 1.66), look.frame['X'])
    up, reach = 1.6 / (hy + 0.55), hy + 0.55
    for s in (-1, 1):
        m.box((-hx - 0.4, s * hy - 0.09, h - 0.22), (hx + 0.4, s * hy + 0.09, h), look.frame['X'])
        for k in range((15, 8, 0)[lod]):  # the slats: as much sky as wood
            y = 0.14 + reach * k / (15 if lod == 0 else 8)
            deep, z = reach / (30 if lod == 0 else 16), h + 1.52 - y * up
            v = [(a, s * q, h + 1.56 - q * up + c) for c in (0, 0.045) for a, q in ((-hx - 0.55, y), (hx + 0.55, y), (hx + 0.55, y + deep), (-hx - 0.55, y + deep))]
            m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)], look.wood['X'], smooth=False)
        cloths = [(px[i], px[i + 1]) for i in ((1, 4) if s > 0 else (0, 3, 5))] if lod < 2 else [(-hx - 0.5, hx + 0.5)]
        for i, (a, b) in enumerate(cloths):  # sacking drawn over the bays that ask for it
            y0, y1 = 0.3, reach - (0.5 if i % 2 else 0.05)
            v = [(q, s * y, h + 1.62 - y * up + c) for c in (0, 0.04) for q, y in ((a + 0.08, y0), (b - 0.08, y0), (b - 0.08, y1), (a + 0.08, y1))]
            m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)], P.flat('#b3a07a') if lod < 2 else look.wood['X'], smooth=False)
        for i in range(3):
            a, b, y0, y1 = px[2 * i] + 0.2, px[2 * i + 2] - 0.2, way, hy - 0.2
            y0, y1 = (y0, y1) if s > 0 else (-y1, -y0)
            m.box((a, y0, 0.06), (b, y1, 0.56), _brick(), skip=('bottom', 'top'))
            for lo, hi in (((a, y0), (b, y0 + 0.14)), ((a, y1 - 0.14), (b, y1)), ((a, y0), (a + 0.14, y1)), ((b - 0.14, y0), (b, y1))) if lod < 2 else ():
                m.box((*lo, 0.54), (*hi, 0.62), S.dressed)
            bed(m, rnd, a + 0.13, b - 0.13, y0 + 0.13, y1 - 0.13, 0.52, lod, i + (2 if s > 0 else 0), rows=3, gap=0.46)
            cols.append(((a, y0, 0), (b, y1, 0.62)))
            things.append(_thing(f'shadeBed{i + (3 if s > 0 else 0)}', 'gather', ((a + b) / 2, s * (way + 0.5), 0.7), ((a + b) / 2, s * (way - 0.45), 0.06), 180 if s > 0 else 0))
    return L._out(m, cols, h + 1.7, things=things)


def terrace(spec, lod=0):
    """Three walls of red stone up a slope, a bed on each. A stair climbs through the middle of one kind; the other runs on to join
    the next, end to end. Set into the hill: its back is the highest."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, step, high, stair, things = spec['w'], 3.0, 1.15, spec.get('stair', False), []
    y0 = -spec['d'] / 2 + 0.4
    half = 1.35 if stair else 0.0
    for k in range(3):
        a, z = y0 + k * step, high * (k + 1)
        back = -y0 if k == 2 else a + step
        for x0, x1 in (((-w / 2, -half), (half, w / 2)) if stair else ((-w / 2, w / 2),)):
            cx, wide = (x0 + x1) / 2, x1 - x0
            low = -1.2 if k == 0 else z - high  # it leans back from the bed below, and goes down straight behind that
            side = [(a - 0.16, low), (a, z), (back, z), (back, -1.2)] + ([(a, -1.2), (a, low)] if k else [])
            q = len(side)
            m.add([(x, y, zz) for x in (x0, x1) for y, zz in side], [(0, q, q + 1, 1), (2, q + 2, q + 3, 3), tuple(range(q)), tuple(range(q, 2 * q))], S.face, smooth=False)
            m.box((x0, a - 0.1, z - 0.02), (x1, a + 0.42, z + 0.2), S.dressed, skip=('bottom',))
            if k == 2:
                m.box((x0, back - 0.5, z - 0.02), (x1, back, z + 0.2), S.dressed, skip=('bottom',))
            inner = back - (0.5 if k == 2 else 0.17)
            path = a + 0.42 + 0.8  # one walks along the wall's head, before the plants
            m.box((x0, a + 0.4, z - 0.1), (x1, inner, z + 0.04), P.flat('#8a6a52', name='pillPath', bands=True), skip=('bottom',))
            for q0, q1 in ((x0 + 0.1, cx - 0.12), (cx + 0.12, x1 - 0.1)) if wide > 12 else ((x0 + 0.1, x1 - 0.1),):
                kind = (k + (2 if q0 > 0 else 0) + spec.get('kind', 0)) % 5
                bed(m, rnd, q0, q1, path, inner - 0.05, z + 0.16, lod, kind, rows=2 if lod < 2 else 1, gap=0.5, s=1.15)
                things.append(_thing(f'terraceBed{len(things)}', 'gather', ((q0 + q1) / 2, path + 0.4, z + 0.3), ((q0 + q1) / 2, path - 0.35, z + 0.2), 180))
            cols.append(((x0, a - 0.1, -1.2), (x1, back, z + 0.2)))
            if lod == 0:
                L._odd_stones(m, S, rnd, x0, x1, z - high + 0.1, z - 0.05, lambda q, a=a, z=z: a - 0.16 * (z - q) / high, 3 if wide < 9 else 6)
                for x in ([x0 + 1.6, x1 - 1.6] if wide < 9 else [x0 + 2.2, cx, x1 - 2.2]):  # weep holes, with the damp under them
                    m.box((x - 0.09, a - 0.2, z - 0.62), (x + 0.09, a - 0.02, z - 0.48), _soot())
                    m.box((x - 0.07, a - 0.165, z - 1.02), (x + 0.07, a - 0.1, z - 0.62), G.dot('#6b5a4c'))
    if stair:
        n = 21
        rise, run = 3 * high / n, (2 * step + 1.0) / n
        for i in range(n):
            y = y0 - 0.5 + i * run
            lo, hi = (-half, y, -1.2 if i < 3 else rise * (i - 3)), (half, y + run + 0.02 if i < n - 1 else -y0, rise * (i + 1))
            if lod < 2:
                m.box(lo, hi, S.dressed, skip=('bottom',))
            cols.append(((lo[0], lo[1], -1.2), hi))
        if lod == 2:
            m.add([(-half, y0 - 0.5, 0), (half, y0 - 0.5, 0), (half, y0 + 2 * step + 0.5, 3 * high), (-half, y0 + 2 * step + 0.5, 3 * high)], [(0, 1, 2, 3)], S.dressed, smooth=False, hint=(0, -1, 1))
    elif lod < 2:  # a ladder of flat stones set in the walls, for whoever tends it
        for k in range(3):
            for j in range(4):
                z = high * k + 0.24 * (j + 1)
                m.box((w * 0.3 + 0.32 * j, y0 + k * step - 0.5, z - 0.07), (w * 0.3 + 0.32 * j + 0.34, y0 + k * step + 0.05, z), S.dressed)
    return L._out(m, cols, 3 * high + 0.9, things=things)


# -- for the sick, the buyer and the tester ----------------------------------------------------------------------------------

SICK = F.shape(24.0, 16.0, [dict(half=(8.4, 4.8), bays=(7, 3), h=4.2, skirt=(2.5, 1.55)), dict(half=(6.2, 3.3), bays=(5, 3), h=3.4)], g=0.6, at=(0.0, 0.9), stair=4.4, roof=dict(reach=1.3, rise=2.2), walk=1.5)


def sick_house(spec, lod=0):
    """Nobody pays here. A deep porch all round for beds in the shade, clean cloths on lines, a kitchen's chimney at each side, and a
    gourd of glazed clay on the ridge, which is all the sign it has."""
    b = F.raised(spec, lod, SICK, Look(), Stones())
    m, g, rnd, smoke, lod = b.m, b.g, b.rnd, [], b.lod
    stack(m, 7.4, 3.6, g + 4.0, g + 10.2, 0.72, lod, b.cols, 0, smoke)
    stack(m, -7.4, 3.6, g + 4.0, g + 8.8, 0.62, lod, b.cols, 1, smoke)
    gourd = P.flat(GLAZE, name='pillGlaze')
    m.lathe([(0, 0), (0.42, 0.06), (0.62, 0.5), (0.5, 0.95), (0.24, 1.15), (0.36, 1.42), (0.34, 1.7), (0.1, 1.95), (0.06, 2.2), (0, 2.22)], gourd, n=(14, 8, 5)[lod], M=Matrix.Translation((0, 0.9, b.end - 0.05)))
    if lod < 2:
        m.lathe([(0.25, 1.1), (0.31, 1.14), (0.31, 1.2), (0.25, 1.24)], P.flat('#9c3a2c', name='dot9c3a2c'), n=10, M=Matrix.Translation((0, 0.9, b.end - 0.05)), smooth=False)
        cloth = kit.painted('kitClothd8cdb2', '#d8cdb2', scale=3, depth=0.08)
        for s in (-1, 1):  # beds carried out on the porch, a stool by each, and sheets drying at the corner
            for x in (4.6, 7.2):
                m.box((s * x - 0.95, -5.0, g + 0.34), (s * x + 0.95, -4.2, g + 0.44), b.look.wood['X'])
                for sx in (-1, 1):
                    for y in (-4.93, -4.27):
                        m.box((s * x + sx * 0.88 - 0.05, y - 0.05, g), (s * x + sx * 0.88 + 0.05, y + 0.05, g + 0.36), b.look.wood['Z'], skip=('bottom', 'top'))
                m.box((s * x - 0.92, -4.97, g + 0.44), (s * x + 0.92, -4.23, g + 0.54), cloth, skip=('bottom',))
                m.box((s * x - s * 0.72 - 0.16, -4.85, g + 0.54), (s * x - s * 0.72 + 0.16, -4.35, g + 0.64), kit.painted('kitCloth4f6650', '#4f6650', scale=3, depth=0.08), skip=('bottom',))
                F.solid(b, (s * x - 0.95, -5.0, g), (s * x + 0.95, -4.2, g + 0.5))
            x = s * 11.2
            for y in (-3.6, 4.4):
                P.pole(m, (x, y, g), (x, y, g + 2.2), 0.05, b.look.wood['Z'], n=6)
                F.solid(b, (x - 0.06, y - 0.06, g), (x + 0.06, y + 0.06, g + 2.2))
            m.strut((x, -3.6, g + 2.1), (x, 4.4, g + 2.1), 0.02, 0.02, b.look.frame['Y'])
            for k in range(4):
                y, low = -3.1 + 1.85 * k, rnd.uniform(0.55, 0.95)
                m.box((x - 0.015, y, g + low), (x + 0.015, y + 1.35, g + 2.1), cloth)
        F.jars(b, [(-2.1, -4.3, g), (2.1, -4.3, g)], scale=1.1, body='#4f6a5a', lid='#8c4a36')
    F.patches(b, 5, face='BLR', shade=0.88)
    return F.done(b, top=b.end + 2.1, smoke=smoke)


TESTING = F.shape(17.0, 16.6, [dict(half=(5.4, 5.4), bays=(5, 5), h=4.4, win=(0.5, 0.36)), ], g=0.9, at=(0.0, 0.4), stair=3.6, roof=dict(reach=1.7, rise=2.6, top=(2.3, 2.3), horn=1.2))


def testing_hall(spec, lod=0):
    """Square, and set apart from the rest: small high windows, a tall lantern of glass and slats over the table in the middle, and a
    basin at either side of the door, to be sick in."""
    b = F.raised(spec, lod, TESTING, Look(), Stones())
    m, g, smoke = b.m, b.g, []
    at, z = (0.0, 0.4), b.end
    look = b.look
    m.box((-2.4, -2.0, z - 0.3), (2.4, 2.8, z + 0.12), look.frame['X'], skip=('bottom',))
    LS._storey(m, look, b.S, at, (2.0, 2.0), 3, 3, z + 0.1, 2.1, lod, r=0.11, win=(0.84, 0.72))
    end = LS._hip(m, look, at, (2.0, 2.0), z + 2.2, 1.15, 2.1, lod, lift=0.42, horn=1.0, ball=True)
    F.solid(b, (-2.0, -1.6, z - 0.3), (2.0, 2.4, z + 2.2))
    stack(m, 3.9, 3.8, g + 4.3, g + 10.4, 0.66, lod, b.cols, 2, smoke)
    for s in (-1, 1):
        x, y = s * 3.4, -6.4
        M = Matrix.Translation((x, y, g))
        m.lathe([(0.5, 0), (0.42, 0.12), (0.3, 0.2), (0.3, 0.48), (0.7, 0.72), (0.74, 0.86), (0.62, 0.86), (0.55, 0.72), (0, 0.66)], b.S.dark, n=(14, 8, 6)[lod], M=M, smooth=False)
        if lod < 2:
            m.lathe([(0.6, 0.79), (0, 0.79)], P.flat('#2e3b40', name='vatWater'), n=12, M=M, hint=(0, 0, 1))
        F.solid(b, (x - 0.6, y - 0.6, g), (x + 0.6, y + 0.6, g + 0.86))
    P.panel(m, look.sign, (0, b.front - 0.14, g + 3.4), 2.2, 0.62) if lod < 2 else None
    F.patches(b, 5, face='BLR', shade=0.86)
    return F.done(b, top=end + 0.9, smoke=smoke)


WEIGH = F.shape(12.4, 11.4, [dict(half=(4.2, 3.6), bays=(3, 3), h=3.8)], g=0.5, at=(0.0, 0.5), stair=2.8, roof=dict(reach=1.3, rise=2.4))


def balance(m, look, at, tall, arm, lod, cols=None, tip=0.05):
    """The great scale: a post, a beam on a pin, two pans on chains. `tip`: how far it leans to one side."""
    x, y, z = at
    iron, br = _iron(), kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)
    m.box((x - 0.5, y - 0.4, z), (x + 0.5, y + 0.4, z + 0.28), Stones().dressed, skip=('bottom',))
    m.taper((x, y), z + 0.28, z + tall, (0.34, 0.34), (0.2, 0.2), look.frame['Z'])
    for s in (-1, 1):
        a, zz = x + s * arm, z + tall + 0.12 - s * tip * arm
        m.strut((x, y, z + tall + 0.12), (a, y, zz), 0.12, 0.17, look.frame['X'])
        if lod < 2:
            for k in range(3):
                t = math.radians(90 + 120 * k)
                m.strut((a, y, zz), (a + 0.5 * math.cos(t), y + 0.5 * math.sin(t), zz - tall * 0.56), 0.025, 0.025, iron)
        m.lathe([(0.55, 0.12), (0.6, 0.12), (0.52, 0.02), (0.2, -0.05), (0, -0.06), (0, 0), (0.45, 0.05)], br, n=(14, 8, 6)[lod], M=Matrix.Translation((a, y, zz - tall * 0.56 - 0.1)), smooth=lod == 0)
        if cols is not None:
            cols.append(((a - 0.5, y - 0.5, zz - tall * 0.56 - 0.2), (a + 0.5, y + 0.5, zz - tall * 0.56 + 0.1)))
    if lod < 2:
        P.ball(m, (x, y, z + tall + 0.3), 0.14, br, n=8, rings=5)
    if cols is not None:
        cols.append(((x - 0.5, y - 0.4, z), (x + 0.5, y + 0.4, z + tall)))


def weighing_house(spec, lod=0):
    """Where every pill and every sack is weighed before it is paid for, with the old great scale kept standing in front."""
    b = F.raised(spec, lod, WEIGH, Look(), Stones())
    m, g, smoke = b.m, b.g, []
    louvre(b, (1.0, 0.7), 0.5, at=(0.0, 0.5))
    stack(m, -2.7, 2.7, g + 3.7, g + 8.4, 0.62, lod, b.cols, 1, smoke)
    balance(m, b.look, (3.9, -4.4, g), 2.5, 1.35, lod, b.cols)
    F.bench(b, -3.4, -3.75, g, w=1.7)
    if lod < 2:
        for k, (x, y, h) in enumerate(((-5.4, -4.4, 0.0), (-5.5, -3.8, 0.0), (-5.45, -4.1, 0.42))):  # sacks nobody has fetched
            P.sack(m, P.flat('#b3a07a'), w=0.55, h=0.55, M=Matrix.Translation((x, y, g + h)) @ Matrix.Rotation(1.3 if k == 2 else 0.0, 4, 'Z'))
        F.solid(b, (-5.8, -4.75, g), (-5.1, -3.5, g + 0.9))
    F.patches(b, 5, shade=0.86)
    return F.done(b, top=max(b.end, g + 8.4), smoke=smoke)


def market(spec, lod=0):
    """The pill market: a long hall with no walls. A row of brick counters, the drawers behind them, green lamps, and at each end a
    stove that keeps the samples dry."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, g, h, smoke = spec['w'], spec['d'], 0.45, 4.3, []
    L._terrace(m, S, w, d, g, cols, lod)
    L._stair(m, S, 0, -d / 2, 9.0, g, lod, cols)
    hx, hy = w / 2 - 1.5, d / 2 - 1.6
    xs, ys = L._posts(m, look, S, (0, 0), (hx, hy), 7 if lod < 2 else 3, 2 if lod < 2 else 1, g, g + h, 0.18, lod)
    cols += [((x - 0.2, y - 0.2, g), (x + 0.2, y + 0.2, g + h)) for x in xs for y in (ys[0], ys[-1])] + [((x - 0.2, ys[1] - 0.2, g), (x + 0.2, ys[1] + 0.2, g + h)) for x in ((xs[0], xs[-1]) if lod < 2 else ())]
    L._eaves(m, look, xs, ys, g + h, lod, n=3, reach=0.75)
    end = LS._hip(m, look, (0, 0), (hx, hy), g + h, 1.7, 1.7, lod, top=(hx - 2.6, hy - 2.4), lift=0.5, horn=1.2)
    LS._storey(m, look, S, (0, 0), (hx - 2.7, hy - 2.5), 7, 1, end - 0.1, 1.1, lod, r=0.1, win=(0.85, 0.66))
    end = LS._hip(m, look, (0, 0), (hx - 2.7, hy - 2.5), end + 1.0, 1.2, 1.9, lod, lift=0.45, horn=1.1)
    wall = look.wall
    m.box((-hx, hy - 0.12, g), (hx, hy + 0.1, g + 2.9), wall, skip=('bottom',))  # one wall, at the back, for the drawers to stand on
    cols.append(((-hx, hy - 0.55, g), (hx, hy + 0.12, g + 2.9)))
    chest = kit.decal('pillDrawers', WOOD, P.drawers(10, 6, WOOD))
    for k in range(6):
        x = -hx + 2.4 + (2 * hx - 4.8) * k / 5
        if lod < 2:
            m.box((x - 1.1, hy - 0.52, g), (x + 1.1, hy - 0.12, g + 2.1), look.wood['X'], skip=('bottom',))
            P.panel(m, chest, (x, hy - 0.525, g + 1.1), 2.1, 1.85, depth=0.02)
            m.box((x - 1.18, hy - 0.58, g + 2.1), (x + 1.18, hy - 0.1, g + 2.2), look.frame['X'])
        x0, x1, y = x - 1.15, x + 1.15, hy - 2.7
        m.box((x0, y - 0.38, g), (x1, y + 0.38, g + 0.9), _brick(), skip=('bottom', 'top'))
        m.box((x0 - 0.06, y - 0.46, g + 0.9), (x1 + 0.06, y + 0.44, g + 1.0), look.wood['X'])
        cols.append(((x0 - 0.06, y - 0.46, g), (x1 + 0.06, y + 0.44, g + 1.0)))
        if lod < 2:
            for j in range(4):  # glazed jars, a tray of what is in them, and a small scale at two of the six
                q = (x0 + 0.28 + 0.36 * j, y + 0.12, g + 1.0)
                m.lathe([(0, 0), (0.1, 0), (0.14, 0.12), (0.12, 0.22), (0.07, 0.25), (0.08, 0.29), (0, 0.32)], P.flat(('#4f8a6a', '#8c4a36', '#d8cdb2', '#3f5a6e')[(j + k) % 4], name=('pillGlaze', 'dot8c4a36', 'dotd8cdb2', 'dot3f5a6e')[(j + k) % 4]), n=9 if lod == 0 else 5, M=Matrix.Translation(q))
            tray(m, rnd, (x1 - 0.42, y - 0.02, g + 1.0), lod, k, r=0.3)
            P.lantern(m, (x, y - 0.6, g + h - 0.75), r=0.22, paper='#8fc9b8')
    if lod < 2:
        for s in (-1, 1):
            for y in (-1.9,):
                F_bench(m, look, s * 6.2, y, g, 2.2, cols)
    for s in (-1, 1):  # the two stoves, each with its chimney through the lower roof
        x = s * (hx - 0.2)
        stack(m, s * (hx + 0.05), hy + 0.75, g - 0.4, g + 9.0, 0.62, lod, cols, 1 if s > 0 else 0, smoke)
    P.panel(m, look.sign, (0, -hy - 0.24, g + h - 0.72), 3.4, 0.85) if lod < 2 else None
    things = [_thing('pillCounter', 'trade', (-hx + 2.4 + (2 * hx - 4.8) * 2 / 5, hy - 2.7, g + 1.0), (-hx + 2.4 + (2 * hx - 4.8) * 2 / 5, hy - 3.7, g), 180)]
    return L._out(m, cols, end, things=things, smoke=smoke)


def F_bench(m, look, x, y, z, w, cols):
    m.box((x - w / 2, y - 0.2, z + 0.4), (x + w / 2, y + 0.2, z + 0.47), look.wood['X'])
    for s in (-1, 1):
        m.box((x + s * (w / 2 - 0.2) - 0.05, y - 0.16, z), (x + s * (w / 2 - 0.2) + 0.05, y + 0.16, z + 0.4), look.wood['Z'], skip=('bottom', 'top'))
    cols.append(((x - w / 2, y - 0.2, z), (x + w / 2, y + 0.2, z + 0.47)))


# -- fire and ash ----------------------------------------------------------------------------------------------------------

def ash_house(spec, lod=0):
    """A brick vault, so that what is still hot cannot burn it: two mouths where ash is shot in and carted out for the terraces."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, brick, smoke = spec['w'] - 1.0, spec['d'] - 3.0, _brick(), []
    hx, y0, y1, spring, n = w / 2, -spec['d'] / 2 + 2.6, spec['d'] / 2 - 0.4, 1.7, (12, 8, 5)[lod]
    rise = 2.3
    arc = [(hx * math.cos(math.pi * i / n), spring + rise * math.sin(math.pi * i / n)) for i in range(n + 1)]
    ring = [(hx, -0.8), *arc, (-hx, -0.8)]
    v = [(x, y, z) for y in (y0, y1) for x, z in ring]
    k = len(ring)
    m.add(v, [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)] + [tuple(range(k)), tuple(range(k, 2 * k))], brick, smooth=False)
    m.box((-hx - 0.25, y0 - 0.2, -0.8), (hx + 0.25, y1 + 0.2, 0.3), S.base, skip=('bottom',))
    cols += [((-hx, y0, -0.8), (hx, y1, spring + 0.6)), ((-hx * 0.7, y0, spring), (hx * 0.7, y1, spring + rise * 0.86))]
    for s in (-1, 1):  # the mouths: an arch of dressed stone, iron leaves, one of them standing open on grey
        x = s * hx * 0.48
        m.box((x - 0.78, y0 - 0.16, 0.3), (x + 0.78, y0 + 0.02, 2.2), S.dressed)
        m.box((x - 0.55, y0 - 0.2, 0.3), (x + 0.55, y0 - 0.1, 1.9), _iron() if s < 0 else G.dot('#6f6a66'))
        if s > 0 and lod < 2:
            M = Matrix.Translation((x + 0.55, y0 - 0.2, 0)) @ kit.rot_z(-68)
            m.box((-0.0, -0.05, 0.32), (1.05, 0, 1.88), _iron(), M=M)
            for r, h, q in ((0.95, 0.62, (x - 0.1, y0 - 0.75)), (0.5, 0.3, (x - 0.9, y0 - 1.2))):
                m.lathe([(r, -0.05), (r * 0.6, h * 0.62), (r * 0.2, h), (0, h)], P.flat('#8d8782', name='pillAsh', bands=True), n=9, M=Matrix.Translation((*q, 0)), smooth=False)
            cols.append(((x - 0.7, y0 - 1.4, 0), (x + 0.5, y0 - 0.2, 0.45)))
    for y in (y0 + 1.3, (y0 + y1) / 2 + 0.6, y1 - 0.06) if lod < 2 else ():  # iron straps over the vault
        for i in range(n):
            (xa, za), (xb, zb) = arc[i], arc[i + 1]
            m.strut((xa * 1.012, y, za + 0.03), (xb * 1.012, y, zb + 0.03), 0.16, 0.06, _iron())
    stack(m, 0, y1 - 1.1, spring + rise - 0.3, spring + rise + 3.0, 0.55, lod, cols, 0, smoke)
    # .. a small roof on two posts over the way in, and the barrow
    for x in (-hx + 0.1, hx - 0.1):
        m.box((x - 0.12, y0 - 2.12, -0.4), (x + 0.12, y0 - 1.88, 3.0), look.frame['Z'], skip=('bottom', 'top'))
        cols.append(((x - 0.14, y0 - 2.14, 0), (x + 0.14, y0 - 1.86, 3.0)))
    m.box((-hx - 0.2, y0 - 2.1, 2.82), (hx + 0.2, y0 - 1.9, 3.02), look.frame['X'])
    slope = look.roof(lod)['tile']
    v = [(-hx - 0.5, y0 - 2.6, 2.86), (hx + 0.5, y0 - 2.6, 2.86), (hx + 0.5, y0 + 0.4, 4.3), (-hx - 0.5, y0 + 0.4, 4.3)]
    m.add(v + [(x, y, z - 0.12) for x, y, z in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], slope, smooth=False)
    if lod == 0:
        for i in range(int((w + 1) / 0.34) + 1):  # the tiles' rolls
            x = -hx - 0.45 + 0.34 * i
            if x < hx + 0.5:
                P.pole(m, (x, y0 - 2.62, 2.9), (x, y0 + 0.36, 4.33), 0.05, slope, n=5)
    barrow(m, look, (-hx + 1.0, y0 - 1.5, 0), lod, cols)
    return L._out(m, cols, spring + rise + 3.0, smoke=smoke)


def barrow(m, look, at, lod, cols=None, turn=12):
    """A barrow with one wheel, full of ash."""
    if lod == 2:
        return
    M = Matrix.Translation(at) @ kit.rot_z(turn)
    m.taper((0, 0), 0.38, 0.78, (0.6, 0.85), (0.8, 1.1), look.wood['Y'], M=M)
    m.lathe([(0.36, 0.78), (0.2, 0.92), (0, 0.96)], P.flat('#8d8782', name='pillAsh', bands=True), n=8, M=M, smooth=False)
    if lod == 0:
        P.wheel(m, M @ Matrix.Translation((0, -0.78, 0.3)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), 0.3, look.wood['Y'], spokes=6, t=0.07, rim=0.07, hub=0.07)
    else:
        m.box((-0.05, -1.05, 0.03), (0.05, -0.5, 0.57), look.wood['Y'], M=M)
    for s in (-1, 1):
        m.strut(M @ Vector((s * 0.12, -0.8, 0.32)), M @ Vector((s * 0.4, 1.25, 0.66)), 0.06, 0.06, look.wood['Y'])
        m.strut(M @ Vector((s * 0.3, 0.42, 0.45)), M @ Vector((s * 0.34, 0.5, 0.0)), 0.06, 0.06, look.wood['Z'])
    if cols is not None:
        cols.append(_turned(Matrix.Translation(at), (-0.5, -1.0, 0), (0.5, 0.7, 0.9)))


VAULT = F.shape(20.0, 16.0, [dict(half=(4.6, 5.0), bays=(1, 1), h=4.6)], g=0.0, at=(0.0, 0.6), door=(2.0, 2.6))


def flame_vault(spec, lod=0):
    """The house of the earth fire: no timber in it anywhere. A battered face of dark stone in the slope, one iron door, seams that
    glow, and three squat stacks that let the mountain breathe. Its back and sides belong in the hill."""
    look, S, m, rnd, cols = _begin(spec, lod)
    hx, y0, y1, h = 6.6, -4.4, 6.8, 5.4
    smoke = []
    m.box((-hx, y0, -1.5), (hx, y1, h), S.face, skip=('bottom',))
    cols.append(((-hx, y0, -1.5), (hx, y1, h)))
    for s in (-1, 1):  # two great buttresses, and the wings that hold the hill back
        m.taper((s * 3.6, y0 - 0.55), -1.5, h + 0.7, (2.4, 2.6), (1.5, 1.0), S.base, skip=('bottom',))
        cols.append(((s * 3.6 - 1.1, y0 - 1.6, -1.5), (s * 3.6 + 1.1, y0 + 0.2, h)))
        for k in range(3):
            a, b = s * (hx + 1.15 * k), s * (hx + 1.15 * (k + 1))
            m.box((min(a, b), y0 + 0.5, -1.5), (max(a, b), y0 + 1.7, h - 1.1 * (k + 1)), S.face, skip=('bottom',))
            m.box((min(a, b) - 0.0, y0 + 0.4, h - 1.1 * (k + 1)), (max(a, b), y0 + 1.8, h - 1.1 * (k + 1) + 0.22), S.dressed)
            cols.append(((min(a, b), y0 + 0.4, -1.5), (max(a, b), y0 + 1.8, h - 1.1 * (k + 1) + 0.2)))
    m.box((-hx - 0.2, y0 - 0.3, h), (hx + 0.2, y1 + 0.1, h + 0.34), S.dressed)
    m.box((-2.6, y0 - 0.5, h - 0.1), (2.6, y0 + 1.4, h + 1.25), S.base)
    m.box((-2.8, y0 - 0.62, h + 1.25), (2.8, y0 + 1.5, h + 1.5), S.dressed)
    # the door: a deep frame, and beside it the seams
    (dw, dh), bar = VAULT.door, {a: P.flat('#4a4340', name='vaultIron' + a) for a in 'XYZ'}  # iron where a house has timber: insides.py frames the open door with it
    for s in (-1, 1):
        m.box((s * (dw / 2 + 0.28) - 0.28, y0 - 0.34, 0), (s * (dw / 2 + 0.28) + 0.28, y0 + 0.02, dh + 0.1), S.dressed, skip=('bottom',))
        cols.append(((s * (dw / 2 + 0.28) - 0.28, y0 - 0.34, 0), (s * (dw / 2 + 0.28) + 0.28, y0 + 0.02, dh + 0.1)))
    m.box((-dw / 2 - 0.75, y0 - 0.42, dh + 0.1), (dw / 2 + 0.75, y0 + 0.02, dh + 0.72), S.dressed)
    m.box((-dw / 2, y0 - 0.06, 0.02), (dw / 2, y0 + 0.1, dh), bar['Z'])
    m.box((-dw / 2, y0 - 0.02, dh - 0.1), (dw / 2, y0 + 0.12, dh + 0.05), bar['Y'])
    m.box((-dw / 2, y0 - 0.1, 1.25), (dw / 2, y0 - 0.05, 1.41), bar['X'])
    if lod < 2:
        for z in (0.3, 2.2):
            m.box((-dw / 2, y0 - 0.1, z), (dw / 2, y0 - 0.05, z + 0.16), bar['X'])
        m.box((-0.03, y0 - 0.09, 0.02), (0.03, y0 - 0.05, dh), H.coals())
        for s in (-1, 1):  # what holds the heat in: rows of cut marks round the door, that shine when it presses
            for k in range(7):
                z = 0.45 + 0.42 * k
                a = s * 2.12
                m.box((a - 0.1, y0 - 0.03, z), (a + 0.1, y0 + 0.02, z + 0.05), H.coals())
                m.box((a - 0.02, y0 - 0.03, z + 0.08), (a + 0.02, y0 + 0.02, z + 0.26), H.coals())
        for x, z0, z1, lean in ((-5.6, 0.2, 4.2, 0.4), (5.4, 0.1, 3.7, -0.5), (5.9, 2.4, 5.0, 0.2)):  # cracks the fire has made
            pts = [(x + lean * t + 0.16 * math.sin(9 * t + x), z0 + (z1 - z0) * t) for t in (0, 0.22, 0.45, 0.7, 1.0)]
            for i, ((xa, za), (xb, zb)) in enumerate(zip(pts, pts[1:])):
                t0, t1 = 0.09 * (1 - i / 4.4), 0.09 * (1 - (i + 1) / 4.4)
                m.add([(xa - t0, y0 - 0.012, za), (xa + t0, y0 - 0.012, za), (xb + t1, y0 - 0.012, zb), (xb - t1, y0 - 0.012, zb)], [(0, 1, 2, 3)], H.coals(), smooth=False, hint=(0, -1, 0))
    for i, (x, y, z, r) in enumerate(((-3.9, 3.6, 9.4, 1.0), (0.0, 4.6, 11.0, 1.25), (3.9, 3.6, 8.7, 0.95))):
        stack(m, x, y, h + 0.2, z, r, lod, cols, i, smoke)
    for s in (-1, 1):  # fire bowls on plinths before it
        x, y = s * 5.9, y0 - 2.3
        m.taper((x, y), -0.5, 1.5, (1.1, 1.1), (0.8, 0.8), S.face, skip=('bottom',))
        m.lathe([(0.3, 1.5), (0.72, 1.95), (0.76, 2.1), (0.62, 2.1), (0, 1.95)], P.flat('#4a4340', name='pillIronDoor'), n=(12, 8, 5)[lod], M=Matrix.Translation((x, y, 0)), smooth=False)
        H.flames(m, (x, y, 1.98), 0.5, 1.2, lod, seed=5 + s)
        cols.append(((x - 0.55, y - 0.55, -0.5), (x + 0.55, y + 0.55, 2.1)))
    m.box((-3.4, y0 - 3.6, -0.5), (3.4, y0 - 0.2, 0.06), S.dressed, skip=('bottom',)) if lod < 2 else None
    return L._out(m, cols, 11.0, smoke=smoke)


def flame_gate(spec, lod=0):
    """The warded gate before the vault: two leaning piers, a bar of iron between them, nine iron tags on chains. Its leaves stand open
    inward; whoever may not pass is stopped by the ward, not by the iron."""
    look, S, m, rnd, cols = _begin(spec, lod)
    iron = _iron()
    for s in (-1, 1):
        m.taper((s * 3.4, 0), -1.2, 5.4, (2.3, 2.0), (1.5, 1.4), S.face, skip=('bottom',))
        m.taper((s * 3.4, 0), -1.2, 0.8, (2.7, 2.4), (2.4, 2.1), S.base, skip=('bottom',))
        m.box((s * 3.4 - 0.95, -0.9, 5.4), (s * 3.4 + 0.95, 0.9, 5.75), S.dressed)
        cols.append(((s * 3.4 - 1.15, -1.0, -1.2), (s * 3.4 + 1.15, 1.0, 5.7)))
        m.lathe([(0.3, 5.75), (0.62, 6.1), (0.66, 6.25), (0.52, 6.25), (0, 6.1)], P.flat('#4a4340', name='pillIronDoor'), n=(12, 8, 5)[lod], M=Matrix.Translation((s * 3.4, 0, 0)), smooth=False)
        H.flames(m, (s * 3.4, 0, 6.12), 0.42, 1.05, lod, seed=8 + s)
        if lod < 2:
            for k in range(6):
                z = 1.3 + 0.6 * k
                y = -(1.0 - 0.045 * (z + 1.2)) - 0.035
                m.box((s * 3.4 - 0.2, y, z), (s * 3.4 + 0.2, y + 0.2, z + 0.07), H.coals())
                m.box((s * 3.4 - 0.035, y, z + 0.12), (s * 3.4 + 0.035, y + 0.2, z + 0.4), H.coals())
            for z in (1.0, 3.1, 4.9):
                m.box((s * 2.55 - 0.12, -0.12, z), (s * 2.55 + 0.12, 0.12, z + 0.2), iron)
            M = Matrix.Translation((s * 2.3, 0.06, 0)) @ kit.rot_z(90)
            for k in range(7):  # the leaf, swung in
                m.box((0.06 + 0.3 * k - 0.025, -0.025, 0.15), (0.06 + 0.3 * k + 0.025, 0.025, 3.5 + 0.12 * math.sin(k * 0.52)), iron, M=M)
            for z in (0.5, 1.9, 3.2):
                m.box((0.0, -0.045, z), (1.95, 0.045, z + 0.12), iron, M=M)
            cols.append(((s * 2.3 - 0.08, 0.05, 0), (s * 2.3 + 0.08, 2.05, 3.6)))
    m.box((-2.8, -0.16, 4.5), (2.8, 0.16, 4.82), iron)
    m.box((-2.8, -0.12, 5.0), (2.8, 0.12, 5.16), iron)
    for k in range(9 if lod < 2 else 0):
        x, long = -2.0 + 0.5 * k, 0.35 + 0.16 * ((k * 5) % 4)
        m.strut((x, 0, 4.5), (x, 0, 4.5 - long), 0.03, 0.03, iron)
        m.box((x - 0.11, -0.02, 4.5 - long - 0.42), (x + 0.11, 0.02, 4.5 - long), P.flat('#4a4340', name='pillIronDoor'))
        m.box((x - 0.02, -0.026, 4.5 - long - 0.34), (x + 0.02, 0.026, 4.5 - long - 0.08), H.coals())
    return L._out(m, cols, 7.2)


def valley_gate(spec, lod=0):
    """The valley's gate: between two kilns as tall as watchtowers, still fired on the days the gate is open, a green roof over a way of
    six metres. Its board is blank."""
    look, S, m, rnd, cols = _begin(spec, lod)
    smoke, n = [], (22, 13, 8)[lod]
    for s in (-1, 1):
        x = s * 6.6
        M = Matrix.Translation((x, 0, 0))
        m.lathe([(3.05, -1.4), (2.95, 0.55), (2.75, 0.62)], S.base, n=n, M=M, smooth=False)
        m.lathe([(2.72, 0.6), (2.78, 2.6), (2.5, 4.4), (1.75, 6.3), (1.15, 7.8), (0.95, 9.6)], _brick(), n=n, M=M, hint=_around((x, 0)), smooth=False)
        m.lathe([(0.93, 9.6), (1.4, 9.8), (1.45, 10.25), (1.15, 10.4), (0.72, 10.4), (0.72, 10.0)], P.flat(GLAZE, name='pillGlaze'), n=n, M=M, smooth=False)
        m.lathe([(0.76, 10.1), (0, 10.1)], H.coals(), n=n, M=M, hint=(0, 0, 1))
        smoke.append([x, 0, 10.4, 1 if s > 0 else 2])
        cols += [((x - 2.2, -2.2, -1.4), (x + 2.2, 2.2, 5.0)), ((x - 2.8, -1.2, -1.4), (x + 2.8, 1.2, 3.4)), ((x - 1.2, -2.8, -1.4), (x + 1.2, 2.8, 3.4))]
        if lod < 2:
            for z, r in ((2.55, 2.8), (6.2, 1.8), (9.2, 0.98)):
                m.lathe([(r, z), (r + 0.09, z + 0.03), (r + 0.09, z + 0.22), (r - 0.03, z + 0.25)], _iron(), n=n, M=M, smooth=False)
            ember_mouth(m, (x, -2.72, 0.7), 1.1, 1.15, lod)
            F_stub(m, S, x, cols)
    for x in (-3.4, 3.4):
        m.box((x - 0.24, -0.24, -1.0), (x + 0.24, 0.24, 6.1), look.frame['Z'], skip=('bottom', 'top'))
        cols.append(((x - 0.26, -0.26, -1), (x + 0.26, 0.26, 6.1)))
        if lod < 2:
            for s in (-1, 1):
                m.box((x - 0.34, s * 0.62 - 0.14, -0.5), (x + 0.34, s * 0.62 + 0.14, 1.7), S.dressed, skip=('bottom',))
            m.box((x - 0.4, -0.8, -0.5), (x + 0.4, 0.8, 0.4), S.base, skip=('bottom',))
            cols.append(((x - 0.4, -0.8, -0.5), (x + 0.4, 0.8, 1.7)))
    for z, t in ((4.5, 0.22), (5.8, 0.2)):
        m.box((-4.6, -0.17, z - t), (4.6, 0.17, z + t), look.frame['X'])
    for f, y in ((0, -0.12), (180, 0.12)):
        P.panel(m, look.sign, (0, y, 5.16), 3.2, 0.8, face=f, depth=0.06)
    if lod == 0:
        for x in (-2.55, -1.95, 1.95, 2.55):
            m.box((x - 0.05, -0.08, 4.7), (x + 0.05, 0.08, 5.62), look.wood['Z'], skip=('top', 'bottom'))
        for x in (-3.4, -1.7, 0, 1.7, 3.4):
            P.brackets(m, x, 0, 6.12, look.frame, [(0, -1), (0, 1)], n=3, reach=0.8)
    end = LS._hip(m, look, (0, 0), (3.75, 0.6), 6.15, 1.25, 1.7, lod, lift=0.5, horn=1.2)
    for s in (-1, 1):
        LS._hanging(m, (s * 2.4, -0.02, 4.3), 0.26, True, lod)
    return L._out(m, cols, 10.4, smoke=smoke, passages=[{'x': 0.0, 'w': 6.0}])


def F_stub(m, S, x, cols):
    """A low wall that runs out from a kiln, for the sect's own wall to join."""
    s = 1 if x > 0 else -1
    a, b = sorted((x + s * 2.6, x + s * 4.4))
    m.box((a, -0.45, -1.2), (b, 0.45, 2.5), P.flat(EARTH, name='pillEarth', bands=True), skip=('bottom',))
    m.box((a, -0.52, -1.2), (b, 0.52, 0.5), S.base, skip=('bottom',))
    m.taper(((a + b) / 2, 0), 2.5, 2.95, (b - a + 0.1, 1.25), (b - a + 0.1, 0.12), Look().roof(1)['tile'])
    cols.append(((a, -0.5, -1.2), (b, 0.5, 2.9)))


# -- small things ---------------------------------------------------------------------------------------------------------

def _rack(m, spec):
    """Four shelves of trays tilted to the sun."""
    rnd, wood = random.Random(spec['seed']), P.timber(WOOD)
    for sx in (-1, 1):
        for y, h in ((-0.42, 1.15), (0.42, 1.75)):
            m.box((sx * 1.05 - 0.04, y - 0.04, 0), (sx * 1.05 + 0.04, y + 0.04, h), wood['Z'], skip=('bottom',))
        m.strut((sx * 1.05, -0.42, 0.1), (sx * 1.05, 0.42, 1.0), 0.04, 0.05, wood['Y'])
    for k in range(3):
        z = 0.42 + 0.36 * k
        for y in (-0.42, 0.42):
            zz = z + (0.0 if y < 0 else 0.22)
            m.box((-1.12, y - 0.03, zz - 0.05), (1.12, y + 0.03, zz), wood['X'])
        for i in range(3):
            M = Matrix.Translation((-0.72 + 0.72 * i, 0, z + 0.115)) @ Matrix.Rotation(math.atan2(0.22, 0.84), 4, 'X')
            m.lathe([(0, 0), (0.32, 0), (0.35, 0.06), (0.32, 0.06), (0.3, 0.02), (0, 0.02)], P.flat('#b9935a', name='dotb9935a'), n=10, M=M, smooth=False)
            m.lathe([(0.27, 0.02), (0.16, 0.05), (0, 0.06)], G.dot((LEAVES + HEADS)[(i + 3 * k + rnd.randrange(3)) % 9]), n=8, M=M, smooth=False)


def _ash_barrow(m, spec):
    barrow(m, Look(), (0, 0, 0), 0, None, turn=0)


def _still_pot(m, spec):
    """A small furnace for the open air: three clay feet, a belly with a fire mouth, and a lid."""
    brick, clay = _brick(), P.flat(DEEP)
    m.lathe([(0, 0.08), (0.34, 0.08), (0.42, 0.2), (0.44, 0.62), (0.36, 0.74), (0.3, 0.74), (0.3, 0.68), (0, 0.68)], clay, n=14, smooth=False)
    for k in range(3):
        a = math.tau * k / 3 + 0.5
        m.box((0.32 * math.cos(a) - 0.06, 0.32 * math.sin(a) - 0.06, 0), (0.32 * math.cos(a) + 0.06, 0.32 * math.sin(a) + 0.06, 0.12), clay)
    m.box((-0.13, -0.46, 0.2), (0.13, -0.38, 0.42), H.coals())
    m.lathe([(0.29, 0.74), (0.4, 0.9), (0.38, 1.05), (0.24, 1.16), (0.06, 1.2), (0.08, 1.28), (0, 1.3)], P.flat(GLAZE, name='pillGlaze'), n=14)


def _fuel(m, spec):
    """Split wood under a small roof of its own."""
    look, rnd = Look(), random.Random(spec['seed'])
    for x in (-1.45, 1.45):
        for y, h in ((-0.5, 1.75), (0.5, 2.05)):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, h), look.frame['Z'], skip=('bottom',))
    for k in range(8):
        for i in range(15 - k % 2):
            x = -1.3 + 0.186 * (i + 0.5 * (k % 2))
            P.pole(m, (x, -0.42 + rnd.uniform(-0.05, 0.05), 0.09 + 0.165 * k), (x, 0.42 + rnd.uniform(-0.05, 0.05), 0.09 + 0.165 * k), 0.088 * rnd.uniform(0.85, 1), look.wood['Y'], n=5)
    t = look.roof(1)['tile']
    v = [(-1.75, -0.85, 1.72), (1.75, -0.85, 1.72), (1.75, 0.8, 2.22), (-1.75, 0.8, 2.22)]
    m.add(v + [(x, y, z - 0.07) for x, y, z in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], t, smooth=False)


L.RECIPES.update({'pillFurnace': furnace_house, 'pillTower': furnace_tower, 'pillDrying': drying_house, 'pillShade': shade_house, 'pillTerrace': terrace, 'pillSick': sick_house, 'pillTesting': testing_hall,
                  'pillWeigh': weighing_house, 'pillMarket': market, 'pillAsh': ash_house, 'pillVault': flame_vault, 'pillVaultGate': flame_gate, 'pillGate': valley_gate})
kits.PROPS.update({'pillRack': _rack, 'pillBarrow': _ash_barrow, 'pillStill': _still_pot, 'pillFuel': _fuel})

# name, footprint, recipe
BUILDINGS = [
    ('pillFurnaceHouseA', 15.0, 12.4, {'land': 'pillFurnace', 'side': 1, 'hue': 0}),
    ('pillFurnaceHouseB', 15.0, 12.4, {'land': 'pillFurnace', 'side': -1, 'hue': 1}),
    ('pillFurnaceTower', 20.0, 19.0, {'land': 'pillTower'}),
    ('pillDryingHouse', 18.0, 10.4, {'land': 'pillDrying'}),
    ('pillShadeHouse', 17.0, 8.6, {'land': 'pillShade'}),
    ('pillTerraceA', 18.0, 9.6, {'land': 'pillTerrace', 'kind': 0}),
    ('pillTerraceB', 18.0, 9.6, {'land': 'pillTerrace', 'kind': 3, 'stair': True}),
    ('pillSickHouse', 24.0, 16.0, {'land': 'pillSick'}),
    ('pillTestingHall', 17.0, 16.6, {'land': 'pillTesting'}),
    ('pillWeighingHouse', 12.4, 11.4, {'land': 'pillWeigh'}),
    ('pillMarketHall', 27.0, 13.0, {'land': 'pillMarket'}),
    ('pillAshHouse', 9.0, 11.0, {'land': 'pillAsh'}),
    ('pillFlameVault', 20.0, 16.0, {'land': 'pillVault'}),
    ('pillFlameGate', 9.6, 3.0, {'land': 'pillVaultGate'}),
    ('pillValleyGate', 22.0, 6.2, {'land': 'pillGate'}),
]
PROPS = [
    ('pillDryingRack', 2.3, 1.0, {'prop': 'pillRack'}, [((-1.12, -0.5, 0), (1.12, 0.5, 1.5))]),
    ('pillAshBarrow', 1.0, 2.4, {'prop': 'pillBarrow'}, [((-0.45, -1.05, 0), (0.45, 0.6, 0.9))]),
    ('pillYardFurnace', 0.9, 0.9, {'prop': 'pillStill'}, [((-0.42, -0.42, 0), (0.42, 0.42, 1.25))]),
    ('pillFuelStack', 3.4, 1.7, {'prop': 'pillFuel'}, [((-1.5, -0.55, 0), (1.5, 0.55, 2.0))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
