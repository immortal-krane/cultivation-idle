"""What Azure Cloud Sword still misses (docs/world-plan/sects.md): it "looks like a great sect and does not act like one".

  Supreme Peak         the hall of past heads
  the entrance         the guest house of the east foot, the board the errands hang on, the stone the ranks are cut in
  the seclusion terrace  the seclusion house, and the one whose door was bricked up from inside

White walls, red posts, white stone; tiles as sect.py gives them: grey below, green on the terraces, gold on the summit.
How a house is put together is sectframe.py's; the rooms are in azurerooms.py.
"""
import math
import random

from mathutils import Matrix, Vector

import gathering as G
import kit
import kits
import lampsect as LS
import landmarks as L
import parts as P
import sect
import sectframe as F
from sectframe import shape

WHITE, GREY = '#d6d3ca', P.TILE

SHAPES = {
    'pastHeadsHall': shape(20.0, 21.0, [dict(half=(7.0, 5.4), bays=(5, 3), h=4.8, skirt=(2.3, 2.4), win=(0.62, 0.5), r=0.2), dict(half=(4.2, 2.8), bays=(5, 2), h=1.7, win=(0.7, 0.5))],
                           g=1.5, at=(0.0, 1.9), stair=5.0, ramp=True, roof=dict(reach=1.9, rise=2.9, lift=0.6, horn=1.4)),
    'azureGuestHouse': shape(18.0, 15.0, [dict(half=(6.8, 4.8), bays=(5, 3), h=3.7, skirt=(1.7, 1.6)), dict(half=(5.3, 3.5), bays=(5, 3), h=3.2, win=(0.66, 0.5))], g=0.6, at=(0.0, 0.9), stair=3.2,
                             roof=dict(reach=1.6, rise=2.7, lift=0.5, horn=1.2)),
    'seclusionHouse': shape(8.8, 10.8, [dict(half=(3.0, 2.8), h=3.2, stone=True, slits=(0, 1, 0.36, 0.36))], g=0.4, at=(0.0, 1.9), stair=1.6, door=(1.1, 2.1), roof=dict(reach=1.0, rise=2.3, lift=0.45, horn=0.9)),
}
SHAPES['seclusionHouseSealed'] = shape(8.8, 10.8, [dict(half=(3.0, 2.8), h=3.2, stone=True, breach=True, slits=(0, 1, 0.36, 0.36))], g=0.4, at=(0.0, -1.9), stair=0, door=(1.1, 1.9), roof=dict(reach=1.0, rise=2.3, lift=0.45, horn=0.9))


def _up(spec, lod, tile, stone=False, hole=False):
    look, S = L._look(tile), L.Stones(True)
    if hole:
        look.door = P.flat('#1c1a19', name='slitDark')
    look.plain = P.PLASTER
    if stone:  # smooth white stone, not the blocks of a city wall
        S.face = P.stone(1.2, 0.45, hexcol='#cfcbc0')
    return F.raised(spec, lod, SHAPES[spec['name'].replace('Open', '')], look, S)


def _gilt():
    return P.flat(P.BRASS, name='kitGilt')






def _pine(b, x, y, z, s=1.0, lean=0.5):
    """A small old pine, bent."""
    if b.lod == 2:
        b.m.lathe([(0, 0.9 * s), (0.9 * s, 1.5 * s), (0, 2.1 * s)], G.dot('#4c6248'), n=5, M=Matrix.Translation((x + lean * 0.6, y, z)), smooth=False)
        return
    pts = [(0, 0, 0), (0.12, 0.03, 0.5), (0.42, -0.02, 0.95), (0.5, 0.05, 1.4), (0.86, 0.0, 1.85)]
    top = [((x + p[0] * lean * 2 * s, y + p[1] * s, z + p[2] * s), 0.12 * s * (1 - 0.17 * i)) for i, p in enumerate(pts)]
    b.m.tube(top, G.dot('#5a4a3c'), n=(7, 4)[b.lod], cap_end=True)
    for dx, dy, h, r in ((0.95, 0.0, 1.95, 0.62), (0.1, 0.25, 1.35, 0.5), (0.95, -0.35, 1.3, 0.42), (0.45, 0.2, 1.7, 0.45)):
        c = (x + dx * lean * 2 * s, y + dy * s, z + h * s)
        n = (10, 6)[b.lod]
        b.m.lathe([(0, -0.05 * s), (r * s, 0.0), (r * 0.8 * s, 0.13 * s), (r * 0.3 * s, 0.24 * s), (0, 0.26 * s)], G.dot('#4c6248'), n=n, M=Matrix.Translation(c) @ kit.rot_z(37 * dx + 60 * dy), smooth=False)
        b.m.strut(top[2][0], c, 0.05 * s, 0.05 * s, G.dot('#5a4a3c')) if b.lod == 0 else None
    F.solid(b, (x - 0.2, y - 0.2, z), (x + 0.2, y + 0.2, z + 1.2 * s))


# -- the summit ---------------------------------------------------------------------------------------------------------------

def past_heads(spec, lod=0):
    """The hall of past heads: gold over white, a sword standing on its ridge, and before it, down both sides of the terrace, one sword set
    in white stone for each of those who sat in the seat. The last stone on the right has none."""
    b = _up(spec, lod, sect.GOLD)
    m, S, g, y = b.m, b.S, b.g, b.front
    steel, gilt = sect._steel(), _gilt()
    cy = b.sh.at[1]
    if lod < 2:
        m.box((-0.42, cy - 0.3, b.end - 0.5), (0.42, cy + 0.3, b.end + 0.3), gilt)
    sect._sword(m, (0, cy, b.end + 0.1), 6.6, 0, 0, steel, gilt)
    b.end += 6.7
    F.sign(b, g + 3.75, w=2.4, h=0.56)
    for k in range(3):
        for s in (-1, 1):
            x, q = s * 8.8, -8.0 + 2.7 * k
            m.box((x - 0.5, q - 0.5, g), (x + 0.5, q + 0.5, g + 0.24), S.dressed, skip=('bottom',))
            m.taper((x, q), g + 0.24, g + 0.95, (0.74, 0.74), (0.6, 0.6), S.face, skip=('bottom',))
            F.solid(b, (x - 0.5, q - 0.5, g), (x + 0.5, q + 0.5, g + 0.95))
            if (k, s) != (0, 1):
                sect._sword(m, (x, q, g + 0.8), 2.5, 0, 90, steel, gilt)
            elif lod == 0:
                m.box((x - 0.12, q - 0.03, g + 0.95), (x + 0.12, q + 0.03, g + 0.956), P.flat('#4a4d4c'), skip=('bottom',))
    if lod < 2:
        L._censer(m, (0, -6.3, g), 1.6)
        for s in (-1, 1):
            P.lantern(m, (s * 4.2, y - 0.9, g + 4.1), r=0.24, paper=kits.LANTERN_RED)
    F.solid(b, (-0.7, -7.0, g), (0.7, -5.6, g + 1.7))
    b.things += [LS._thing('headsSwords', 'read', (-8.8, -5.3, g + 1.4), (-7.5, -5.3, g), 90), LS._thing('emptyStone', 'look', (8.8, -8.0, g + 0.95), (7.5, -8.0, g), -90),
                 LS._thing('hallCenser', 'offer', (0, -6.3, g + 1.3), (0, -7.6, g), 180)]
    return F.done(b)


# -- the entrance ---------------------------------------------------------------------------------------------------------------------

def guest(spec, lod=0):
    """The guest house: two storeys of white and red, a gallery of benches, a pine in the court and a rail to tie a horse to."""
    b = _up(spec, lod, GREY)
    m, S, look, g, y, w, d = b.m, b.S, b.look, b.g, b.front, spec['w'], spec['d']
    F.sign(b, g + 2.98, w=1.8, h=0.42)
    for s in (-1, 1):
        F.bench(b, s * 4.2, y - 0.6, g, w=2.0)
        b.things.append(LS._thing(f'guestBench{int(s > 0)}', 'sit', (s * 4.2, y - 0.6, g + 0.47), (s * 4.2, y - 1.2, g), 0))
        if lod < 2:
            P.lantern(m, (s * 1.7, y - 0.75, g + 3.15), r=0.19, paper=kits.LANTERN_RED)
    _pine(b, -7.6, -5.0, g, 1.5)
    m.box((-8.3, -5.7, g), (-6.9, -4.3, g + 0.3), S.dressed, skip=('bottom',))
    F.solid(b, (-8.3, -5.7, g), (-6.9, -4.3, g + 0.32))
    for x in (5.0, 6.7, 8.4) if lod < 2 else ():  # the hitching rail, a trough beside it
        m.box((x - 0.07, -6.0, g), (x + 0.07, -5.86, g + 1.15), look.wood['Z'], skip=('bottom',))
    if lod < 2:
        m.box((4.8, -6.02, g + 0.92), (8.6, -5.84, g + 1.04), look.wood['X'])
    F.solid(b, (4.8, -6.02, g), (8.6, -5.84, g + 1.15))
    m.box((5.6, -5.4, g), (7.8, -4.85, g + 0.5), S.face, skip=('bottom',))
    m.box((5.72, -5.28, g + 0.5), (7.68, -4.97, g + 0.505), kit.painted('stillWater', '#17121f', scale=2, depth=0.03, rough=0.5), skip=('bottom',)) if lod < 2 else None
    F.solid(b, (5.6, -5.4, g), (7.8, -4.85, g + 0.5))
    if lod == 0:
        F.broom(b, 6.3, y - 0.24, g)
    F.jars(b, [(-6.4, y - 0.55, g), (8.3, 2.0, g)], body='#6d7f8c', lid='#c2b28a')
    return F.done(b)


def board(spec, lod=0):
    """The errand board: four posts and a roof, the papers under it, and beside it a box with a slot for what was done."""
    look, S, m, (w, d) = L._look(GREY), L.Stones(True), kit.Model(L._name(spec, lod)), (spec['w'], spec['d'])
    b = F.NS(m=m, look=look, S=S, cols=[], lod=lod, rnd=random.Random(spec['seed']), things=[])
    g, h, k = 0.2, 2.7, w / 2 - 0.75
    m.box((-w / 2, -d / 2, -0.8), (w / 2, d / 2, g), S.dressed, skip=('bottom',))
    F.solid(b, (-w / 2, -d / 2, -0.8), (w / 2, d / 2, g))
    n = 9 if lod == 0 else 5
    for x in (-k, 0, k):
        m.lathe([(0.15, g), (0.13, g + h)], look.frame['Z'], n=n, M=Matrix.Translation((x, 0.25, 0)), smooth=lod == 0)
        if lod < 2:
            m.box((x - 0.2, 0.05, g), (x + 0.2, 0.45, g + 0.3), S.base, skip=('bottom',))
            m.strut((x, 0.2, g + h - 0.55), (x, -0.6, g + h - 0.02), 0.09, 0.09, look.frame['Y'])
        F.solid(b, (x - 0.2, 0.05, g), (x + 0.2, 0.45, g + h))
    m.box((-k - 0.3, 0.12, g + h - 0.22), (k + 0.3, 0.38, g + h), look.frame['X'])
    m.box((-k, 0.17, g + 0.75), (k, 0.33, g + 2.2), P.planked('#7d6145', 0.34))
    for z in (0.67, 2.2):
        m.box((-k, 0.13, g + z), (k, 0.37, g + z + 0.1), look.frame['X'])
    F.solid(b, (-k, 0.1, g + 0.6), (k, 0.4, g + 2.3))
    if lod < 2:
        cols = int(2 * k / 0.42)
        for i in range(cols):
            for j in range(3):
                if b.rnd.random() < 0.28:
                    continue
                x, z = -k + 2 * k * (i + 0.5) / cols + b.rnd.uniform(-0.04, 0.04), g + 0.86 + 0.44 * j + b.rnd.uniform(-0.03, 0.03)
                if abs(x) < 0.3:
                    continue
                m.box((x - 0.13, 0.155, z), (x + 0.13, 0.17, z + 0.34), G.dot(('#e6dcc6', '#d8cdb2', '#c4b899')[(i + j) % 3]), skip=('back',))
                if lod == 0:
                    m.box((x - 0.015, 0.145, z + 0.29), (x + 0.015, 0.156, z + 0.32), G.dot('#7a3b34'))
                    for q in range(2):
                        m.box((x - 0.07 + 0.07 * q, 0.149, z + 0.06), (x - 0.052 + 0.07 * q, 0.156, z + 0.25 - 0.05 * q), G.dot('#3a2a22'))
    x = w / 2 - 0.35  # the box
    end = LS._hip(m, look, (0, 0.1), (k + 0.15, 0.55), g + h, 0.75, 0.95, lod, lift=0.25, horn=0.6)
    F.solid(b, (-k, -0.4, g + h), (k, 0.6, end))
    m.box((x - 0.28, -0.75, g), (x + 0.28, -0.25, g + 0.85), look.wood['Z'], skip=('bottom',))
    m.box((x - 0.33, -0.8, g + 0.85), (x + 0.33, -0.2, g + 0.93), look.frame['X'])
    if lod < 2:
        m.box((x - 0.16, -0.53, g + 0.93), (x + 0.16, -0.47, g + 0.934), G.dot('#241f22'), skip=('bottom',))
    F.solid(b, (x - 0.33, -0.8, g), (x + 0.33, -0.2, g + 0.93))
    b.things += [LS._thing('errandBoard', 'read', (-0.8, 0.17, g + 1.5), (-0.8, -0.75, g), 180), LS._thing('errandBox', 'give', (x, -0.5, g + 0.93), (x, -1.35, 0), 180)]
    return L._out(m, b.cols, end, things=b.things)


def rank_stone(spec, lod=0):
    """The ranking stone: a white slab twice a man's height, strokes in rows upon it, the top three gilt; a sword each side."""
    S, m, (w, d) = L.Stones(True), kit.Model(L._name(spec, lod)), (spec['w'], spec['d'])
    look = L._look(GREY)
    b = F.NS(m=m, look=look, S=S, cols=[], lod=lod, rnd=random.Random(spec['seed']), things=[])
    for k, (e, z0, z1) in enumerate(((0.0, -0.8, 0.18), (0.4, 0.18, 0.36), (0.8, 0.36, 0.54))):
        lo, hi = (-w / 2 + e, -d / 2 + e, z0), (w / 2 - e, d / 2 - e, z1)
        m.box(lo, hi, (S.base, S.face, S.dressed)[k], skip=('bottom',))
        F.solid(b, lo, hi)
    m.box((-1.45, -0.42, 0.54), (1.45, 0.42, 1.0), S.base, skip=('bottom',))
    m.taper((0, 0), 1.0, 4.4, (2.4, 0.5), (2.15, 0.4), P.flat('#c9c6bc'), skip=('bottom',))
    m.box((-1.25, -0.36, 4.4), (1.25, 0.36, 4.62), S.dressed)
    end = LS._hip(m, look, (0, 0), (1.05, 0.24), 4.62, 0.5, 0.6, lod, lift=0.2, horn=0.5)
    F.solid(b, (-1.45, -0.42, 0.54), (1.45, 0.42, end))
    if lod < 2:
        for r in range(8):  # what is cut in it: strokes, no letter of any tongue
            z = 4.05 - 0.36 * r
            y = -0.25 + 0.05 * (z - 1.0) / 3.4 - 0.002
            mat = _gilt() if r < 3 else G.dot('#5c5e5c')
            if lod:
                m.box((-0.8, y - 0.004, z - 0.09), (0.8, y + 0.03, z + 0.09), mat, skip=('back',)) if r < 3 else None
                continue
            m.box((-0.95, y - 0.006, z - 0.1), (-0.89, y + 0.03, z + 0.1), mat, skip=('back',))
            x, stop = -0.74, 0.55 + 0.35 * ((r * 3) % 4) / 3
            while x < stop:  # one long stroke or two or three short ones to a rank
                e = min(x + b.rnd.uniform(0.12, 0.46), stop + 0.08)
                m.box((x, y - 0.006, z - 0.026), (e, y + 0.03, z + 0.026), mat, skip=('back',))
                x = e + 0.09
    for s in (-1, 1):
        x = s * 1.95
        m.taper((x, 0), 0.54, 1.0, (0.62, 0.62), (0.5, 0.5), S.face, skip=('bottom',))
        sect._sword(m, (x, 0, 0.9), 2.7, 0, 90 if s > 0 else -90, sect._steel(), _gilt())
        F.solid(b, (x - 0.31, -0.31, 0.54), (x + 0.31, 0.31, 1.8))
    b.things.append(LS._thing('rankStone', 'read', (0, -0.3, 2.2), (0, -1.25, 0.54), 180))
    return L._out(m, b.cols, end, things=b.things)


# -- the seclusion terrace --------------------------------------------------------------------------------------------------------------

def _yard(b, s):
    """A low white wall round the yard before the door, tiled along its top; `s`: which way the yard lies (-1 to the front)."""
    m, look, g, (w, d) = b.m, b.look, b.g, (b.spec['w'], b.spec['d'])
    tile = look.roof(1)['tile']
    cy, hy = b.sh.at[1], b.sh.floors[0]['half'][1]
    y0, y1 = s * (d / 2 - 0.25), cy + s * (hy - 0.6)
    runs = [((-w / 2 + 0.25, y0), (-1.3, y0)), ((1.3, y0), (w / 2 - 0.25, y0)), ((-w / 2 + 0.25, y0), (-w / 2 + 0.25, y1)), ((w / 2 - 0.25, y0), (w / 2 - 0.25, y1))]
    for (ax, ay), (bx, by) in runs:
        lo, hi = (min(ax, bx) - 0.16, min(ay, by) - 0.16), (max(ax, bx) + 0.16, max(ay, by) + 0.16)
        m.box((*lo, g), (*hi, g + 1.35), look.wall, skip=('bottom',))
        m.box((lo[0] - 0.14, lo[1] - 0.14, g + 1.35 + (0.012 if ax == bx else 0)), (hi[0] + 0.14, hi[1] + 0.14, g + 1.5), tile)
        if b.lod == 0:
            m.box((lo[0] + 0.06, lo[1] + 0.06, g + 1.5), (hi[0] - 0.06, hi[1] - 0.06, g + 1.62 + (0.006 if ax == bx else 0)), tile, skip=('bottom',))
        F.solid(b, (*lo, g), (*hi, g + 1.6))
    if b.lod < 2:
        for x in (-1.3, 1.3):
            m.box((x - 0.22, y0 - 0.22, g), (x + 0.22, y0 + 0.22, g + 1.95), b.S.dressed, skip=('bottom',))
            m.taper((x, y0), g + 1.95, g + 2.2, (0.56, 0.56), (0.14, 0.14), b.S.dressed)
    return y0


def _moonwindow(b, s):
    """A round window high beside the door, a lattice in it."""
    m, look, g = b.m, b.look, b.g
    cy, hy = b.sh.at[1], b.sh.floors[0]['half'][1]
    M = Matrix.Translation((0, cy + s * hy, g + 0.0)) @ (kit.rot_z(180) if s > 0 else Matrix.Identity(4)) @ Matrix.Translation((1.95, 0.06, 1.75)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    n = (20, 12, 8)[b.lod]
    m.lathe([(0.5, 0.08), (0, 0.08)], kit.painted('flatPaperPane', '#e6dcc6', scale=4, depth=0.05), n=n, M=M, smooth=False, hint=tuple(M.to_3x3() @ Vector((0, 0, 1))))
    if b.lod < 2:
        m.lathe([(0.49, 0), (0.62, 0), (0.62, 0.17), (0.49, 0.17)], b.S.dressed, n=n, M=M, loop=True, smooth=False)
    if b.lod == 0:
        for q in (-0.2, 0.2):
            e = math.sqrt(0.49 ** 2 - q * q)
            m.box((q - 0.02, -e, 0.09), (q + 0.02, e, 0.12), look.frame['Z'], M=M)
            m.box((-e, q - 0.02, 0.085), (e, q + 0.02, 0.115), look.frame['X'], M=M)


def seclusion(spec, lod=0):
    """A house for one person and a long time: thick white stone, a round window, a yard with a wall and a pine, a hatch for food, and by
    the door a peg for the tablet that says somebody is within."""
    b = _up(spec, lod, kits.GLAZE_GREEN, stone=True)
    m, S, look, g, y = b.m, b.S, b.look, b.g, b.front
    y0 = _yard(b, -1)
    _moonwindow(b, -1)
    _pine(b, -2.8, y - 1.5, g, 1.0)
    for x, yy, r in ((2.7, y - 1.7, 0.42), (3.15, y - 1.15, 0.25)):  # two stones and raked sand
        m.taper((x, yy), g - 0.05, g + r * 1.1, (r * 2, r * 1.6), (r * 1.1, r * 0.9), P.flat('#8a8d8a'), skip=('bottom',)) if lod < 2 else None
        F.solid(b, (x - r, yy - r, g), (x + r, yy + r, g + r * 1.1))
    x = -1.05  # the tablet
    m.box((x - 0.05, y - 0.16, g + 1.95), (x + 0.05, y, g + 2.02), look.frame['Y']) if lod < 2 else None
    m.box((x - 0.12, y - 0.14, g + 1.4), (x + 0.12, y - 0.1, g + 1.93), look.wood['Z']) if lod < 2 else None
    x = -2.0  # the hatch, a shelf under it
    if lod < 2:
        P.panel(m, kit.decal('kitShutter', P.WOOD, P.planks(P.WOOD, 3)), (x, y + 0.055, g + 1.12), 0.46, 0.4, depth=0.05)
        m.box((x - 0.4, y - 0.36, g + 0.78), (x + 0.4, y + 0.06, g + 0.86), S.dressed)
    F.solid(b, (x - 0.4, y - 0.36, g + 0.5), (x + 0.4, y, g + 0.86))
    if lod == 0:
        m.lathe([(0, 0), (0.07, 0), (0.13, 0.09), (0.11, 0.09), (0, 0.03)], G.dot('#6d7f8c'), n=10, M=Matrix.Translation((x + 0.1, y - 0.2, g + 0.86)))
    F.jars(b, [(2.35, y - 0.45, g)], body='#6d7f8c', lid='#c2b28a')
    b.things += [LS._thing('seclusionTablet', 'read', (-1.05, y - 0.12, g + 1.65), (-1.05, y - 0.9, g), 180), LS._thing('foodHatch', 'give', (-2.0, y - 0.2, g + 0.9), (-2.0, y - 1.0, g), 180)]
    return F.done(b)


def sealed(spec, lod=0):
    """The same house, many years on. Its door has been bricked up, and the bricks were laid from within. The yard has gone to seed; the
    tablet still hangs. Behind, where frost took a corner of the wall, there is a gap a person fits through: that is this model's front."""
    b = _up(spec, lod, kits.GLAZE_GREEN, stone=True, hole=True)
    m, S, look, g, cy = b.m, b.S, b.look, b.g, b.sh.at[1]
    back = cy + b.lv[0].half[1]
    _yard(b, 1)
    _moonwindow(b, 1)
    M = Matrix.Translation((0, back + 0.06, g)) @ kit.rot_z(180)  # from here -y is out of the old door
    brick = P.stone(0.5, 0.2, hexcol='#9a8878')
    m.box((-0.55, -0.02, 0), (0.55, 0.08, 2.1), brick, M=M, skip=('bottom', 'back'))
    for s in (-1, 1):
        a, c = sorted((s * 0.65, s * 0.91))
        m.box((a, -0.12, 0), (c, 0.15, 2.2), S.dressed, M=M, skip=('bottom',))
        if lod < 2:
            m.box((s * 0.6 - 0.05, -0.06, 0), (s * 0.6 + 0.045, 0.05, 2.2), look.frame['Z'], M=M, skip=('bottom',))
    m.box((-1.05, -0.16, 2.2), (1.05, 0.16, 2.56), S.dressed, M=M)
    if lod == 0:
        for i, (x, z) in enumerate(((-0.42, 0.62), (0.16, 1.03), (-0.1, 1.62), (0.33, 0.22), (0.38, 1.82))):  # some stand proud, one is out
            m.box((x - 0.1, -0.06 - 0.012 * i, z), (x + 0.12, -0.018, z + 0.09), brick, M=M, skip=('back',))
        for k in range(5):  # mortar that ran out between them, as it does on the side nobody works from
            m.box((-0.45 + 0.2 * k, -0.05, 0.4 + 0.37 * ((k * 2) % 5)), (-0.37 + 0.2 * k, -0.018, 0.44 + 0.37 * ((k * 2) % 5)), P.flat('#c4b899'), M=M, skip=('back',))
        m.box((-1.17, -0.14, 1.32), (-0.95, -0.1, 1.85), look.wood['Z'], M=M)
        m.box((-1.1, -0.16, 1.87), (-1.0, 0, 1.94), look.frame['Y'], M=M)
    m.box((-0.8, -0.46, -0.2), (0.8, -0.13, 0.03), S.dressed, M=M, skip=('bottom',))
    _pine(b, 2.7, back + 1.5, g, 1.35, lean=-0.55)
    # food nobody took in: bowls and jars in a row by the hatch
    if lod < 2:
        P.panel(m, kit.decal('kitShutter', P.WOOD, P.planks(P.WOOD, 3)), tuple(M @ Vector((-2.0, 0.115, 1.12))), 0.46, 0.4, face=180, depth=0.05)
        m.box((-2.4, -0.36, 0.78), (-1.6, 0.12, 0.86), S.dressed, M=M)
    lo, hi = LS._turned(M, (-2.4, -0.36, 0.5), (-1.6, 0, 0.86))
    F.solid(b, lo, hi)
    if lod == 0:
        for k in range(5):
            m.lathe([(0, 0), (0.07, 0), (0.13, 0.09), (0.11, 0.09), (0, 0.03)], G.dot(('#6d7f8c', '#8f8578')[k % 2]), n=9, M=M @ Matrix.Translation((-2.3 + 0.27 * (k % 3), -0.12 - 0.17 * (k // 3), 0.86)))
        for k in range(130):  # grass come up through the yard, and leaves
            x, y = b.rnd.uniform(-3.7, 3.7), b.rnd.uniform(back + 0.4, back + 3.0)
            if abs(x) < 0.5 and k % 4:
                continue
            a = b.rnd.uniform(0, math.tau)
            G.leaf(m, (x, y, g - 0.01), (0.25 * math.cos(a), 0.25 * math.sin(a), 1), b.rnd.uniform(0.2, 0.5), 0.05, G.dot(('#7c8a55', '#98935e')[k % 2]), droop=0.25, rise=0.0, parts=2)
    # the breach
    y = b.front
    rubble = [(-0.78, 0.25, 0.44, 0.5), (-0.72, 0.74, 0.3, 0.46), (-0.83, 1.2, 0.5, 0.44), (-0.7, 1.64, 0.26, 0.42), (0.8, 0.22, 0.5, 0.44), (0.7, 0.68, 0.28, 0.46), (0.76, 1.13, 0.4, 0.42), (0.86, 1.56, 0.6, 0.42),
              (-0.42, 2.03, 0.5, 0.34), (0.1, 1.98, 0.5, 0.24), (0.56, 2.05, 0.4, 0.4)]
    if lod < 2:  # the broken ends of the courses, some further out than others
        for k, (x, z, sx, sz) in enumerate(rubble):
            m.box((x - sx / 2, y - 0.1 - 0.021 * (k % 4), g + z - sz / 2), (x + sx / 2, y + 0.07, g + z + sz / 2), S.face)
        m.box((-0.75, -spec['d'] / 2 - 0.62, -0.3), (0.7, -spec['d'] / 2 - 0.02, 0.2), S.face)  # one fallen block serves for a step
        F.solid(b, (-0.75, -spec['d'] / 2 - 0.62, -0.3), (0.7, -spec['d'] / 2 - 0.02, 0.2))
        for k, (x, yy, s) in enumerate(((-1.7, y - 0.7, 0.5), (-1.35, y - 1.15, 0.34), (1.6, y - 0.6, 0.56), (1.95, y - 1.1, 0.3), (1.25, y - 1.3, 0.24))):
            M2 = Matrix.Translation((x, yy, g - 0.02)) @ kit.rot_z(17 + 40 * k)
            m.box((-s / 2, -s * 0.35, 0), (s / 2, s * 0.35, s * 0.55), S.face, M=M2, skip=('bottom',))
            F.solid(b, (x - s / 2, yy - s / 2, g), (x + s / 2, yy + s / 2, g + s * 0.55))
    b.things += [LS._thing('brickedDoor', 'look', tuple(M @ Vector((0, 0, 1.3))), tuple(M @ Vector((0, -0.95, 0.0))), 0), LS._thing('coldBowls', 'look', tuple(M @ Vector((-2.0, -0.2, 0.9))), tuple(M @ Vector((-2.0, -1.0, 0))), 0)]
    return F.done(b)


L.RECIPES.update({'pastHeadsHall': past_heads, 'azureGuestHouse': guest, 'errandBoard': board, 'rankStone': rank_stone, 'seclusionHouse': seclusion, 'seclusionHouseSealed': sealed})


def _row(name, recipe=None, **more):
    return name, SHAPES[name].w, SHAPES[name].d, dict({'land': recipe or name}, **more)


# name, footprint, recipe
BUILDINGS = [
    _row('pastHeadsHall'),
    _row('azureGuestHouse'),
    ('errandBoard', 5.6, 2.2, {'land': 'errandBoard'}),
    ('rankStone', 5.6, 3.6, {'land': 'rankStone'}),
    _row('seclusionHouse'),
    _row('seclusionHouseSealed'),
]
PROPS = []
