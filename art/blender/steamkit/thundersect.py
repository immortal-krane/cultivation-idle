"""Heavenly Thunder Monastery's own, on Frostpeak: what it needs that no other sect has. Blocks of grey stone under straight black
roofs, nothing painted, a bell at every corner and bare iron rods standing over all of it: the gate at the foot of the stair, the
cells, the Iron Hall with its roofed yard, post shed, weight house and cold pool, the bell foundry, the chant hall, the small bell
houses, and on the highest ground the rod terrace and the watch house beside it.

A set of its own (`--set thundersect`, sheet steamKit_thundersect). Its rooms are in thunderrooms.py; the houses' walls and roofs
are put together by sectframe.py. What the rest of the sect is built from is today's kit: docs/world-plan/night/SECTS-A.md.
All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. Snow is not modelled: the game lays it.
`things`: what can be used, as in lampsect.py. `rods`: the tip of every rod, where lightning may come down. `smoke`: where smoke
leaves (0 white).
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

GREY, FOOT, PALE, SLATE = '#8a8f95', '#545a62', '#a9aeb3', '#3d434a'
BEAM, WOOD, IRON, SCORCH, VERDIGRIS = '#4a4136', '#6e5236', '#3a3d42', '#2b2a2c', '#6f9487'


class Look(kits.Look):
    """Stone, black slate, dark wood where there must be wood."""
    def __init__(self):
        super().__init__(0)
        self.tile, self.plain = SLATE, GREY
        self.wall, self.frame, self.wood = P.stone(1.0, 0.42, hexcol=GREY), P.timber(BEAM), P.timber(WOOD)
        self.window = kit.decal('thunderBars', BEAM, P.bars(3, IRON, behind='#1d1f24'))
        self.door = kit.decal('thunderDoor', BEAM, P.door(BEAM, leaves=2, planks=3, studs=True))
        self.sign = kit.decal('thunderSign', IRON, P.board(IRON))

    def roof(self, lod, thatch=False):
        mats = P.tile_mats(SLATE, cap=P.shade(SLATE, 1.3), pan=P.shade(SLATE, 0.7), fascia=BEAM, under=BEAM)
        return dict(mats, pan=mats['tile'], pan_x=mats['tile']) if lod else mats


class Stones:
    """The mountain's own grey: its face, a darker foot, and dressed edges feet have worn pale."""
    def __init__(self):
        self.face, self.base = P.stone(1.0, 0.42, hexcol=GREY), P.stone(1.3, 0.5, hexcol=FOOT)
        self.dressed, self.dark = P.stone(1.6, 0.6, hexcol=PALE), P.flat(FOOT)


def _iron():
    return P.flat(IRON, name='thunderIron')


def _bronze():
    return kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)


def _dark():
    return G.dot('#1c1822')


def _begin(spec, lod):
    return Look(), Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []


# -- iron and bronze ---------------------------------------------------------------------------------------------------

def bell(m, at, r, lod, mat=None, cord=0.25, clapper=True):
    """A bell hung by its crown at `at`. Its mouth is 2.3 r below."""
    M, h, n = Matrix.Translation(at), r * 2.3, (16, 9, 6)[lod]
    br = mat or _bronze()
    m.lathe([(0, 0.0), (r * 0.5, -0.02 * r), (r * 0.78, -h * 0.2), (r * 0.86, -h * 0.72), (r, -h), (r * 0.9, -h)] + ([(r * 0.72, -h * 0.66), (0, -h * 0.3)] if lod == 0 else [(0, -h * 0.9)]), br, n=n, M=M)
    if lod < 2:
        m.lathe([(r * 0.835, -h * 0.5), (r * 0.9, -h * 0.52), (r * 0.9, -h * 0.57), (r * 0.85, -h * 0.59)], br, n=n, M=M, smooth=False)
        m.box((-0.06 * r - 0.012, -0.16 * r - 0.012, -0.02 * r), (0.06 * r + 0.012, 0.16 * r + 0.012, cord), _iron(), M=M, skip=('bottom', 'top'))
    if lod == 0 and clapper:
        P.pole(m, (at[0], at[1], at[2] - h * 0.3), (at[0], at[1], at[2] - h * 1.02), 0.05 * r + 0.004, _iron(), n=4)
        P.ball(m, (at[0], at[1], at[2] - h * 1.04), 0.13 * r, _iron(), n=7, rings=4)


def rod(m, x, y, z0, z1, lod, r=0.07, foot=True, arms=True):
    """A rod of bare iron: thick at its foot, three collars, a crow's foot of copper gone green at the tip. Gives where the tip is."""
    n, iron, green = (8, 6, 4)[lod], _iron(), P.flat(VERDIGRIS, name='thunderCopper')
    m.tube([((x, y, z0), r), ((x, y, z0 + (z1 - z0) * 0.7), r * 0.62), ((x, y, z1 - 0.5), r * 0.4)], iron, n=n, smooth=lod == 0, cap_end=True, side_ref=(0, 1, 0))
    m.lathe([(r * 0.8, z1 - 0.62), (r * 1.3, z1 - 0.5), (r * 0.5, z1 - 0.4), (0, z1)], green, n=n, M=Matrix.Translation((x, y, 0)), smooth=False)
    if arms and lod < 2:
        for k in range(3):
            a = math.tau * k / 3 + 0.5
            c, s = math.cos(a), math.sin(a)
            m.tube([((x, y, z1 - 0.52), r * 0.35), ((x + 0.3 * c, y + 0.3 * s, z1 - 0.42), r * 0.3), ((x + 0.4 * c, y + 0.4 * s, z1 - 0.12), r * 0.08)], green, n=4, smooth=False, side_ref=(-s, c, 0))
    if lod < 2:
        for t in (0.12, 0.45, 0.72):
            z = z0 + (z1 - z0) * t
            q = r * (1 - 0.55 * t)
            m.lathe([(q, z - 0.05), (q * 1.7, z - 0.03), (q * 1.7, z + 0.03), (q, z + 0.05)], iron, n=n, M=Matrix.Translation((x, y, 0)), smooth=False)
    if foot:
        m.taper((x, y), z0 - 0.3, z0 + 0.28, (r * 7, r * 7), (r * 4.4, r * 4.4), P.flat(FOOT), skip=('bottom',))
    return [round(x, 2), round(y, 2), round(z1, 2)]


def chain(m, a, b, sag, lod, links=0.22, r=0.035):
    """Links from a to b, hanging. Farther off, one thin line."""
    a, b = Vector(a), Vector(b)

    def at(t):
        return a.lerp(b, t) - Vector((0, 0, 4 * sag * t * (1 - t)))
    if lod == 2:
        return
    n = max(3, round((b - a).length / links)) if lod == 0 else 6
    for k in range(n):
        p, q = at(k / n), at((k + 1) / n)
        if lod:
            m.strut(tuple(p), tuple(q), r * 1.2, r * 1.2, _iron())
        else:
            d = (q - p) * 0.16
            wide = k % 2
            m.strut(tuple(p - d), tuple(q + d), r * (2.4 if wide else 0.9), r * (0.9 if wide else 2.4), _iron())


def corner_bells(b, r=0.17, half=None, z=None, roof=None):
    """A bell under each corner of a house's topmost roof."""
    (hx, hy), (cx, cy) = half or b.lv[-1].half, b.sh.at
    roof = roof or b.sh.roof
    z = b.lv[-1].z + b.lv[-1].h if z is None else z
    ry = hy + roof['reach']
    rx = hx + roof['reach']
    top = roof.get('top') or ((0, 0.0) if rx - ry > 0.4 else (0.2, 0.2))
    e = P.eave_for(z, hy, ry, roof['rise'], top=top[1] if roof.get('top') or rx - ry <= 0.4 else 0.0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bell(b.m, (cx + sx * (rx - 0.42), cy + sy * (ry - 0.42), e - 0.12), r, min(2, b.lod + (0 if r > 0.2 else 1)), cord=0.3)


def stone_lock(m, M, s, lod, k=0):
    """A stone with a grip cut through it, that one lifts, or does not."""
    grey = (P.flat(GREY), P.flat(FOOT), P.flat(PALE))[k % 3]
    m.taper((0, 0), 0, 0.3 * s, (0.62 * s, 0.24 * s), (0.56 * s, 0.22 * s), grey, M=M, skip=('bottom',))
    if lod < 2:
        for e in (-1, 1):
            m.box((e * 0.2 * s - 0.06 * s, -0.09 * s, 0.3 * s), (e * 0.2 * s + 0.06 * s, 0.09 * s, 0.46 * s), grey, M=M, skip=('bottom',))
        m.box((-0.26 * s, -0.09 * s, 0.46 * s), (0.26 * s, 0.09 * s, 0.56 * s), grey, M=M)


def striking_post(m, at, lod, k=0, high=1.75):
    """A post bound with rope where the hands go, and what the rope did to it."""
    x, y, z = at
    look = P.timber(WOOD)
    n = (9, 6, 4)[lod]
    m.lathe([(0.15, -0.3), (0.145, high), (0, high + 0.02)], look['Z'], n=n, M=Matrix.Translation(at), smooth=False)
    if lod < 2:
        for a, b in ((0.75, 1.35),) if k % 2 else ((0.9, 1.5), (0.3, 0.55)):
            m.lathe([(0.15, a - 0.02), (0.185, a), (0.18, (a + b) / 2), (0.185, b), (0.15, b + 0.02)], G.dot('#8f7a4c'), n=n, M=Matrix.Translation(at), smooth=False)
        for i, (t, q) in enumerate(((0.3 + k, 1.55), (2.2 + k, 1.2), (3.9 + k, 0.62))) if lod == 0 and k % 3 == 0 else ():  # arms to be turned aside
            c, s = math.cos(t), math.sin(t)
            m.strut((x, y, z + q), (x + 0.5 * c, y + 0.5 * s, z + q), 0.055, 0.055, look['X'])


def bare(m, rnd, pts, w0, w1, lod, mat):
    """The black mark lightning leaves on stone: a branching line that lies on the ground."""
    if lod == 2:
        return
    for i, ((x, y, z), (p, q, r)) in enumerate(zip(pts, pts[1:])):
        d = Vector((p - x, q - y, 0)).normalized()
        s = Vector((-d.y, d.x, 0))
        a, b = w0 + (w1 - w0) * i / (len(pts) - 1), w0 + (w1 - w0) * (i + 1) / (len(pts) - 1)
        m.add([(x - s.x * a, y - s.y * a, z), (x + s.x * a, y + s.y * a, z), (p + s.x * b, q + s.y * b, r), (p - s.x * b, q - s.y * b, r)], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, 0, 1))


# -- the gate -----------------------------------------------------------------------------------------------------------

def stair_gate(spec, lod=0):
    """The gate at the foot of the stair: two leaning towers of stone, a beam of iron from one to the other, and nine bells on it from
    the size of a man to the size of a hand. The wind rings the small ones. Nobody has said what rings the great one."""
    look, S, m, rnd, cols = _begin(spec, lod)
    rods = []
    for s in (-1, 1):
        x = s * 6.6
        m.taper((x, 0), -1.4, 1.1, (5.0, 4.6), (4.6, 4.2), S.base, skip=('bottom',))
        m.taper((x, 0), 1.1, 9.4, (4.2, 3.8), (2.9, 2.6), S.face, skip=('bottom', 'top'))
        m.box((x - 1.75, -1.6, 9.4), (x + 1.75, 1.6, 9.85), S.dressed)
        m.box((x - 1.25, -1.1, 9.85), (x + 1.25, 1.1, 11.1), S.face, skip=('bottom',))
        cols += [((x - 2.4, -2.2, -1.4), (x + 2.4, 2.2, 1.1)), ((x - 2.0, -1.8, 1.1), (x + 2.0, 1.8, 9.8))]
        end = LS._hip(m, look, (x, 0), (1.25, 1.1), 11.1, 0.85, 1.5, lod, lift=0.12, horn=0.5)
        rods.append(rod(m, x, 0, end - 0.2, end + 4.6 + 0.7 * s, lod, 0.075, foot=False))
        if lod < 2:
            for z in (3.4, 6.6):  # narrow lights, one over another
                y = -(1.9 - 0.0723 * (z - 1.1)) + 0.02
                P.panel(m, look.window, (x, y, z), 0.5, 1.15, depth=0.05)
            for sx in (-1, 1):  # two bells in the head of each tower
                bell(m, (x + sx * 1.78, -1.55, 10.95), 0.17, 1, cord=0.2)
        a, b = sorted((s * 8.9, s * 10.6))  # where the wall joins
        m.box((a, -0.6, -1.2), (b, 0.6, 3.2), S.face, skip=('bottom',))
        m.box((a, -0.72, 3.2), (b, 0.72, 3.45), S.dressed)
        cols.append(((a, -0.6, -1.2), (b, 0.6, 3.4)))
    iron = _iron()
    for z, t in ((8.35, 0.24), (7.35, 0.13)):
        m.box((-5.2, -t, z - t), (5.2, t, z + t), iron)
    if lod < 2:
        for k in range(11):
            x = -4.5 + 0.9 * k
            m.box((x - 0.05, -0.06, 7.45), (x + 0.05, 0.06, 8.15), iron, skip=('top', 'bottom'))
    sizes = (0.16, 0.24, 0.34, 0.46, 0.8, 0.4, 0.3, 0.2, 0.13)
    at = (-3.75, -3.1, -2.3, -1.35, 0.0, 1.3, 2.15, 2.9, 3.5)
    for r, x in zip(sizes, at):
        if lod == 2 and r < 0.3:
            continue
        bell(m, (x, 0, 7.1 - 0.12 * (r > 0.5)), r, lod, cord=0.22 + 0.1 * (r > 0.5))
    if lod < 2:
        for f in (0, 180):
            P.panel(m, look.sign, (0, -0.27 if f == 0 else 0.27, 8.35), 2.2, 0.4, face=f, depth=0.03)
        m.box((-3.2, -2.6, -0.4), (3.2, 2.6, 0.03), S.dressed, skip=('bottom',))
    return L._out(m, cols, 16.0, passages=[{'x': 0.0, 'w': 6.0}], rods=rods, things=[_thing('gateBells', 'listen', (0, 0, 5.4), (0, -2.0, 0.03), 0)])


# -- where they sleep and sit ---------------------------------------------------------------------------------------------

CELLS = F.shape(21.0, 10.4, [dict(half=(9.0, 3.6), bays=(6, 2), h=3.1, stone=True, slits=(6, 1, 0.34, 0.62))], g=0.45, at=(0.0, 0.7), stair=2.4, roof=dict(reach=1.0, rise=1.9, lift=0.1, horn=0.45))


def cell_house(spec, lod=0):
    """Six cells and the passage that serves them, under one low roof. A slit of a window to each, so that nobody looks out. The brooms
    stand by the door in the order they are used."""
    b = F.raised(spec, lod, CELLS, Look(), Stones())
    m, g, look, (cx, cy) = b.m, b.g, b.look, b.sh.at
    corner_bells(b, 0.15)
    F.chimney(b, -7.3, cy + 1.7, g + 2.7, g + 5.6, w=0.7)
    if lod < 2:
        for k in range(4):
            F.broom(b, 1.75 + 0.42 * k, b.front - 0.3, g)
        m.box((-5.6, b.front - 0.75, g), (-2.0, b.front - 0.2, g + 0.36), b.S.dressed, skip=('bottom',))  # a bench of stone
        F.solid(b, (-5.6, b.front - 0.75, g), (-2.0, b.front - 0.2, g + 0.36))
        m.lathe([(0.5, 0), (0.56, 0.1), (0.52, 0.72), (0.44, 0.72), (0.42, 0.56), (0, 0.56)], b.S.dark, n=12, M=Matrix.Translation((6.6, b.front - 0.8, g)), smooth=False)  # the rain butt, for washing
        m.lathe([(0.43, 0.62), (0, 0.62)], P.flat('#2e3b40', name='vatWater'), n=12, M=Matrix.Translation((6.6, b.front - 0.8, g)), hint=(0, 0, 1))
        F.solid(b, (6.05, b.front - 1.35, g), (7.15, b.front - 0.25, g + 0.72))
    if spec.get('silent'):
        x = 7.5  # behind the last window: a stone put there for a bowl, hollowed by thirty years of it
        m.box((x - 0.4, cy + 3.6, g), (x + 0.4, cy + 4.2, g + 0.8), b.S.base, skip=('bottom',))
        F.solid(b, (x - 0.4, cy + 3.6, g), (x + 0.4, cy + 4.2, g + 0.8))
        if lod < 2:
            m.lathe([(0, 0.8), (0.09, 0.8), (0.14, 0.88), (0.12, 0.88), (0, 0.83)], P.flat('#d8cdb2'), n=10, M=Matrix.Translation((x, cy + 3.9, g)), smooth=False)
    return F.done(b, top=b.end + 0.4, smoke=[[-7.3, cy + 1.7, round(g + 6.2, 2), 0]])


CHANT = F.shape(22.0, 18.0, [dict(half=(8.2, 5.6), bays=(5, 3), h=5.0, stone=True, slits=(5, 3, 0.6, 1.3), skirt=(1.3, 0.75)), dict(half=(6.6, 4.0), bays=(5, 3), h=1.9, stone=True, slits=(5, 3, 0.8, 0.5))],
                g=1.2, at=(0.0, 0.9), stair=5.0, roof=dict(reach=1.5, rise=3.0, lift=0.15, horn=0.6))


def chant_hall(spec, lod=0):
    """Where two hundred voices make one. Thick walls and one high ring of lights; eight bells under two roofs, tuned, so that the wind
    joins in; and before the door a drum of iron nobody but the leader touches."""
    b = F.raised(spec, lod, CHANT, Look(), Stones())
    m, g, look, S, (cx, cy) = b.m, b.g, b.look, b.S, b.sh.at
    corner_bells(b, 0.3)
    corner_bells(b, 0.24, half=b.lv[0].half, z=b.lv[0].z + b.lv[0].h, roof=dict(reach=1.3, rise=0.75, top=(6.6, 4.0)))
    q = 6.6 + 1.5 - (4.0 + 1.5) * 0.92
    rods = [rod(m, cx + s * q, cy, b.end - 0.2, b.end + 3.4, lod, 0.06, foot=False) for s in (-1, 1)]
    for s in (-1, 1):  # buttresses, and lamps of stone by the stair
        for x in (4.95,):
            m.taper((s * x, b.front - 0.4), g, g + 3.6, (0.9, 1.0), (0.7, 0.35), S.base, skip=('bottom',))
            F.solid(b, (s * x - 0.45, b.front - 0.9, g), (s * x + 0.45, b.front, g + 3.4))
        L._censer(m, (s * 3.3, -6.9, g), 1.1) if lod < 2 else None
        F.solid(b, (s * 3.3 - 0.46, -7.36, g), (s * 3.3 + 0.46, -6.44, g + 1.2))
    x, y = 7.4, -6.1  # the iron drum
    if lod < 2:
        for e in (-1, 1):
            for f in (-1, 1):
                m.strut((x + e * 0.62, y + f * 0.42, g), (x + e * 0.5, y + f * 0.34, g + 1.0), 0.09, 0.09, look.frame['Z'])
            m.box((x - 0.72, y + e * 0.38 - 0.05, g + 0.55), (x + 0.72, y + e * 0.38 + 0.05, g + 0.65), look.frame['X'])
        M = Matrix.Translation((x, y - 0.45, g + 1.45)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
        m.lathe([(0, 0), (0.56, 0), (0.62, 0.05), (0.7, 0.45), (0.62, 0.85), (0.56, 0.9), (0, 0.9)], _iron(), n=18 if lod == 0 else 10, M=M, smooth=False)
        m.lathe([(0.2, -0.012), (0, -0.02)], G.dot('#8a8f94'), n=12, M=M, hint=(0, -1, 0))
    F.solid(b, (x - 0.75, y - 0.55, g), (x + 0.75, y + 0.55, g + 2.1))
    b.things.append(_thing('ironDrum', 'strike', (x, y - 0.5, g + 1.4), (x, y - 1.4, g), 0))
    F.sign(b, g + 3.6, w=2.6, h=0.6, out=0.14) if lod < 2 else None
    return F.done(b, top=b.end + 3.4, rods=rods)


# -- the Iron Hall and what stands round it -------------------------------------------------------------------------------

IRONHALL = F.shape(27.0, 21.0, [dict(half=(10.0, 6.6), bays=(7, 5), h=5.2, stone=True, slits=(7, 4, 0.7, 1.0), skirt=(1.6, 1.15)), dict(half=(7.4, 4.0), bays=(5, 3), h=3.6, stone=True, slits=(5, 2, 0.7, 0.8))],
                   g=1.4, at=(0.0, 1.2), stair=6.0, door=(2.6, 3.0), roof=dict(reach=1.6, rise=3.0, lift=0.15, horn=0.6))


def iron_hall(spec, lod=0):
    """The Iron Hall: two storeys of block, straps of iron round both as if it might burst, and in front of it three stones on plinths,
    each with the print of a hand in it, each clearer than the last."""
    b = F.raised(spec, lod, IRONHALL, Look(), Stones())
    m, g, look, S, (cx, cy), iron = b.m, b.g, b.look, b.S, b.sh.at, _iron()
    corner_bells(b, 0.32)
    q = 7.4 + 1.6 - (4.0 + 1.6) * 0.92
    rods = [rod(m, cx + s * q, cy, b.end - 0.2, b.end + 4.2, lod, 0.075, foot=False) for s in (-1, 1)]
    for v in b.lv if lod < 2 else ():  # the straps
        hx, hy = v.half
        for z in (v.z + 0.85, v.z + v.h - 1.0) if v is b.lv[0] else (v.z + 1.4,):
            for s in (-1, 1):
                x0, x1 = (-hx - 0.02, hx + 0.02)
                if s < 0 and v is b.lv[0] and z < v.z + 3.0:  # not across the door
                    for a, c in ((x0, -1.75), (1.75, x1)):
                        m.box((a, cy - hy - 0.02, z), (c, cy - hy + 0.1, z + 0.2), iron)
                else:
                    m.box((x0, cy + s * hy - (0.02 if s < 0 else 0.1), z), (x1, cy + s * hy + (0.1 if s < 0 else 0.02), z + 0.2), iron)
                m.box((s * hx - (0.021 if s < 0 else 0.1), cy - hy, z + 0.003), (s * hx + (0.1 if s < 0 else 0.021), cy + hy, z + 0.197), iron)
            if lod == 0:
                n = 9 if v is b.lv[0] else 7
                for i in range(n):
                    x = -hx + 0.6 + (2 * hx - 1.2) * i / (n - 1)
                    if abs(x) < 1.9 and z < v.z + 3:
                        continue
                    m.taper((0, 0), 0, 0.05, (0.13, 0.13), (0.06, 0.06), iron, M=Matrix.Translation((x, cy - hy - 0.02, z + 0.1)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    for k, x in enumerate((-6.6, -4.4, 4.4)):  # the three stones
        y = -7.4
        m.box((x - 0.55, y - 0.4, g), (x + 0.55, y + 0.4, g + 0.5), S.dressed, skip=('bottom',))
        m.taper((x, y), g + 0.5, g + 1.75, (0.85, 0.5), (0.7, 0.42), S.base, skip=('bottom',))
        F.solid(b, (x - 0.55, y - 0.4, g), (x + 0.55, y + 0.4, g + 1.75))
        if lod < 2:
            d = _dark()
            zz, yy = g + 1.25, y - 0.236
            m.box((x - 0.07, yy - 0.004, zz - 0.09), (x + 0.07, yy + 0.05, zz + 0.05), d)
            for i in range(4):
                m.box((x - 0.07 + 0.037 * i, yy - 0.004, zz + 0.05), (x - 0.045 + 0.037 * i, yy + 0.05, zz + 0.13 + 0.02 * (i in (1, 2))), d)
            m.box((x + 0.07, yy - 0.004, zz - 0.03), (x + 0.12, yy + 0.05, zz), d)
        b.things.append(_thing(f'handStone{k}', 'touch', (x, y - 0.25, g + 1.25), (x, y - 1.1, g), 0))
    if lod < 2:
        for k in range(5):  # weights left out in the order of who could not carry them back
            stone_lock(m, Matrix.Translation((6.2 + 0.9 * k, -8.1 + 0.25 * (k % 2), g)) @ kit.rot_z(14 * (-1) ** k), 0.8 + 0.12 * k, lod, k)
        F.solid(b, (5.8, -8.4, g), (10.3, -7.5, g + 0.6))
        F.sign(b, g + 4.0, w=3.0, h=0.7, out=0.16)
    return F.done(b, top=b.end + 4.2, rods=rods)


WEIGHTS = F.shape(16.0, 13.0, [dict(half=(5.6, 4.0), bays=(3, 3), h=3.9, stone=True, slits=(4, 2, 0.6, 0.6))], g=0.4, at=(0.0, 1.0), stair=3.4, roof=dict(reach=1.2, rise=2.2, lift=0.12, horn=0.5))


def weight_house(spec, lod=0):
    """Where the weights are kept, and used. Beside it stands the frame: a block of iron as heavy as a cart, on a chain over a wheel,
    and a bar to walk round with it."""
    b = F.raised(spec, lod, WEIGHTS, Look(), Stones())
    m, g, look, S, iron = b.m, b.g, b.look, b.S, _iron()
    corner_bells(b, 0.16)
    x, y, top = 5.6, -5.45, 4.6
    for s in (-1, 1):
        for f in (-1, 1):
            m.strut((x + s * 1.25, y + f * 0.75, g - 0.05), (x + s * 1.05, y + f * 0.12, g + top), 0.2, 0.2, look.frame['Z'])
            F.solid(b, (x + s * 1.2 - 0.15, y + f * 0.62 - 0.2, g), (x + s * 1.2 + 0.15, y + f * 0.62 + 0.2, g + 2))
        m.box((x + s * 1.22 - 0.09, y - 0.8, g + 0.5), (x + s * 1.22 + 0.09, y + 0.8, g + 0.68), look.frame['Y'])
    m.box((x - 1.4, y - 0.18, g + top - 0.1), (x + 1.4, y + 0.18, g + top + 0.2), look.frame['X'])
    m.taper((x, y), g + 1.1, g + 2.1, (0.85, 0.85), (0.7, 0.7), iron)
    F.solid(b, (x - 0.45, y - 0.45, g + 1.0), (x + 0.45, y + 0.45, g + 2.1))
    if lod < 2:
        chain(m, (x, y, g + 2.1), (x, y, g + top - 0.35), 0, lod, 0.2)
        M = Matrix.Translation((x, y - 0.06, g + top - 0.4)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
        m.lathe([(0, 0), (0.24, 0), (0.24, 0.03), (0.2, 0.06), (0.24, 0.09), (0.24, 0.12), (0, 0.12)], iron, n=12, M=M, smooth=False)
        m.box((x - 0.3, y - 0.3, g), (x + 0.3, y + 0.3, g + 0.02), S.dark, skip=('bottom',))
        for k in range(6):  # stone rings strung on a pole
            M = Matrix.Translation((-5.4 + 0.27 * k, -4.0, g + 0.42)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
            r = 0.4 - 0.035 * k
            m.lathe([(0.08, -0.09), (r, -0.09), (r + 0.02, 0), (r, 0.09), (0.08, 0.09), (0.08, -0.09)], S.dark if k % 2 else P.flat(GREY), n=14 if lod == 0 else 8, M=M, smooth=False)
        P.pole(m, (-5.9, -4.0, g + 0.42), (-3.6, -4.0, g + 0.42), 0.06, look.wood['X'], n=7)
        for q in (-5.8, -3.72):
            m.box((q - 0.06, -4.25, g), (q + 0.06, -3.75, g + 0.36), look.frame['Y'], skip=('bottom',))
        F.solid(b, (-5.9, -4.4, g), (-3.6, -3.6, g + 0.85))
    b.things.append(_thing('weightFrame', 'lift', (x, y, g + 1.6), (x - 2.0, y, g), 90))
    return F.done(b, top=b.end + 0.4)


POOL = F.shape(16.0, 14.0, [dict(half=(5.6, 4.6), bays=(3, 3), h=4.0, stone=True, slits=(3, 2, 0.4, 0.9))], g=0.5, at=(0.0, 0.8), stair=3.0, roof=dict(reach=1.1, rise=1.5, lift=0.1, horn=0.5, top=(2.2, 1.4)))


def cold_pool(spec, lod=0):
    """The cold pool's house. Water comes off the mountain in a stone channel on three piers and goes straight in through the wall; the
    roof is open over the middle, so that whatever falls on the mountain falls on them too."""
    b = F.raised(spec, lod, POOL, Look(), Stones())
    m, g, look, S, (cx, cy) = b.m, b.g, b.look, b.S, b.sh.at
    corner_bells(b, 0.16)
    # the square eye in the roof: a curb of stone round it, dark inside, icicles along its rim
    e = b.end
    for s in (-1, 1):
        m.box((cx - 2.45, cy + s * 1.5 - 0.17, e - 0.35), (cx + 2.45, cy + s * 1.5 + 0.17, e + 0.4), S.dressed)
        m.box((cx + s * 2.28 - 0.17, cy - 1.33, e - 0.35), (cx + s * 2.28 + 0.17, cy + 1.33, e + 0.398), S.dressed)
    m.box((cx - 2.11, cy - 1.33, e - 0.32), (cx + 2.11, cy + 1.33, e - 0.05), P.flat('#22303a', name='thunderPool'), skip=('bottom',))
    # the channel
    wy, z0, z1 = cy + 1.6, g + 2.7, g + 3.3
    for i, x in enumerate((-6.9, -5.75) if lod == 2 else (-7.6, -6.6)):
        m.taper((x, wy), -1.2, z0 + 0.12 * (1 - i), (0.9, 0.9), (0.6, 0.7), S.base, skip=('bottom',))
        b.cols.append(((x - 0.45, wy - 0.45, -1.2), (x + 0.45, wy + 0.45, z0)))
    a, c = -8.6, -5.45
    m.box((a, wy - 0.45, z0 + 0.05), (c, wy + 0.45, z0 + 0.25), S.dressed)
    for s in (-1, 1):
        m.box((a, wy + s * 0.45 - 0.12, z0 + 0.2), (c, wy + s * 0.45 + 0.12, z1), S.dressed)
    m.box((a, wy - 0.33, z0 + 0.25), (c, wy + 0.33, z1 - 0.12), P.flat('#7fb2c4', name='thunderWater'), skip=('bottom',))
    b.cols.append(((a, wy - 0.57, z0), (c, wy + 0.57, z1)))
    if lod < 2:
        import frost
        frost._icicles(m, b.rnd, (a, wy - 0.46, z0 + 0.06), (c, wy - 0.46, z0 + 0.06), 9 if lod == 0 else 4, 0.8, frost._ice())
        frost._icicles(m, b.rnd, (cx - 2.4, cy - 1.66, e - 0.0), (cx + 2.4, cy - 1.66, e - 0.0), 10 if lod == 0 else 5, 0.35, frost._ice())
        for k in range(6):  # pegs with robes on them, by the door
            x = 2.2 + 0.52 * k
            m.box((x - 0.02, b.front - 0.16, g + 1.7), (x + 0.02, b.front, g + 1.74), look.frame['Y'])
            if k not in (1, 4):
                m.taper((x, b.front - 0.1), g + 0.55 + 0.1 * (k % 3), g + 1.7, (0.42, 0.1), (0.22, 0.07), kit.painted('kitCloth' + ('8a5a34' if k % 2 else '6f6a60'), '#8a5a34' if k % 2 else '#6f6a60', scale=3, depth=0.08))
        F.bench(b, 3.5, b.front - 0.62, g, w=2.6)
        for k in range(3):
            m.box((2.6 + 0.5 * k, b.front - 0.98, g), (2.72 + 0.5 * k, b.front - 0.72, g + 0.05), G.dot('#8f7a4c'), skip=('bottom',))
            m.box((2.76 + 0.5 * k, b.front - 0.98, g), (2.88 + 0.5 * k, b.front - 0.72, g + 0.05), G.dot('#8f7a4c'), skip=('bottom',))
    return F.done(b, top=e + 0.6)


def roofed(spec, lod=0):
    """A roof on stone piers with nothing under it but the ground: the Iron Hall's yard for foul weather. Of the narrow kind, the post
    shed, the ground is full: four rows of posts, no two worn alike."""
    look, S, m, rnd, cols = _begin(spec, lod)
    posts = spec.get('posts', False)
    w, d, g, h = spec['w'], spec['d'], 0.3, 4.6 if not posts else 3.6
    L._terrace(m, S, w, d, g, cols, lod, z0=-1.0)
    for k in range(2 if lod < 2 else 0):
        lo, hi = (-w * 0.3, -d / 2 - 0.12 - 0.36 * (k + 1), -0.6), (w * 0.3, -d / 2 - 0.1 - 0.36 * k, g * (2 - k) / 3)
        m.box(lo, hi, S.dressed, skip=('bottom',))
        cols.append((lo, hi))
    hx, hy, nx = w / 2 - 1.7, d / 2 - 1.7, 4 if not posts else 3
    xs = [-hx + 2 * hx * i / nx for i in range(nx + 1)]
    for x in xs:
        for y in (-hy, hy):
            m.taper((x, y), g - 0.05, g + h - 0.4, (0.95, 0.95), (0.62, 0.62), S.face, skip=('bottom', 'top'))
            m.box((x - 0.44, y - 0.44, g + h - 0.62), (x + 0.44, y + 0.44, g + h - 0.36), S.dressed)
            cols.append(((x - 0.45, y - 0.45, g), (x + 0.45, y + 0.45, g + h)))
    for y in (-hy, hy):
        m.box((-hx - 0.7, y - 0.2, g + h - 0.36), (hx + 0.7, y + 0.2, g + h + 0.04), look.frame['X'])
    for x in xs if lod < 2 else (xs[0], xs[-1]):
        m.box((x - 0.17, -hy - 0.5, g + h - 0.3), (x + 0.17, hy + 0.5, g + h + 0.02), look.frame['Y'])
    roof = dict(reach=1.35, rise=2.6 if not posts else 2.0)
    end = LS._hip(m, look, (0, 0), (hx, hy), g + h + 0.04, roof['reach'], roof['rise'], lod, lift=0.12, horn=0.5)
    b = F.NS(m=m, look=look, lod=lod, sh=F.NS(at=(0, 0), roof=roof), S=S, cols=cols, rnd=rnd)
    corner_bells(b, 0.24, half=(hx, hy), z=g + h + 0.04, roof=roof)
    q = hx + 1.35 - (hy + 1.35) * 0.92
    rods = [rod(m, s * max(q, 0.0), 0, end - 0.2, end + 2.8, lod, 0.055, foot=False) for s in (-1, 1)]
    things = []
    if posts:
        k = 0
        for i in range(7):
            for j in range(3):
                x, y = -hx + 0.95 + (2 * hx - 1.9) * i / 6, -hy + 1.0 + (2 * hy - 2.0) * j / 2
                if (i, j) == (4, 1):  # one is gone; its hole is left
                    m.lathe([(0.17, g + 0.012), (0, g + 0.012)], _dark(), n=9, M=Matrix.Translation((x, y, 0)), hint=(0, 0, 1)) if lod < 2 else None
                    continue
                striking_post(m, (x, y, g), lod, k, high=1.75 + 0.12 * (k % 3))
                cols.append(((x - 0.17, y - 0.17, g), (x + 0.17, y + 0.17, g + 1.8)))
                k += 1
        things.append(_thing('strikingPost', 'train', (-hx + 0.95, -hy + 1.0, g + 1.2), (-hx + 0.95, -hy + 0.1, g), 0))
    else:
        m.box((-hx + 0.8, -hy + 0.8, g - 0.1), (hx - 0.8, hy - 0.8, g + 0.025), P.flat('#7a6f60', name='thunderEarth', bands=True), skip=('bottom',))
        if lod < 2:
            for i in range(4):  # where feet have stood, rank and file, until the ground gave
                for j in range(3):
                    x, y = -hx + 2.6 + (2 * hx - 5.2) * i / 3, -hy + 2.2 + (2 * hy - 4.4) * j / 2
                    for s in (-1, 1):
                        m.box((x + s * 0.3 - 0.07, y - 0.15, g + 0.026), (x + s * 0.3 + 0.07, y + 0.15, g + 0.034), P.flat('#5f564a'), skip=('bottom',))
            for k in range(5):
                stone_lock(m, Matrix.Translation((-hx + 1.3 + 0.95 * k, hy - 0.5, g)), 0.75 + 0.12 * k, lod, k)
            cols.append(((-hx + 0.9, hy - 0.8, g), (-hx + 5.6, hy - 0.2, g + 0.6)))
            x = hx - 1.9  # a gong to stop them
            for s in (-1, 1):
                m.box((x + s * 0.7 - 0.06, hy - 0.56, g), (x + s * 0.7 + 0.06, hy - 0.44, g + 2.0), look.frame['Z'], skip=('bottom',))
            m.box((x - 0.9, hy - 0.57, g + 1.9), (x + 0.9, hy - 0.43, g + 2.05), look.frame['X'])
            M = Matrix.Translation((x, hy - 0.5, g + 1.25)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            m.lathe([(0, -0.03), (0.42, -0.03), (0.46, 0.03), (0.42, 0.06), (0.14, 0.05), (0, 0.09)], _bronze(), n=16, M=M, smooth=False)
            cols.append(((x - 0.8, hy - 0.6, g), (x + 0.8, hy - 0.4, g + 2)))
        things += [_thing('yardFootprints', 'train', (-hx + 2.6, -hy + 2.2, g), (-hx + 2.6, -hy + 2.2, g + 0.03), 0), _thing('yardGong', 'ring', (hx - 1.9, hy - 0.5, g + 1.25), (hx - 1.9, hy - 1.5, g), 0)]
    return L._out(m, cols, end + 2.8, things=things, rods=rods)


# -- the bell quarter ---------------------------------------------------------------------------------------------------------

FOUNDRY = F.shape(26.0, 17.0, [dict(half=(6.4, 5.0), bays=(5, 3), h=4.8, stone=True, slits=(4, 3, 0.7, 0.9))], g=0.4, base='none', at=(0.0, 1.2), stair=0.0, door=(2.6, 3.0), roof=dict(reach=1.2, rise=2.6, lift=0.12, horn=0.5))


def bell_foundry(spec, lod=0):
    """Where the bells are cast. The furnace is inside; the pit is out here, under a gantry, because a bell must cool where no roof can
    fall on it. The ones that came out cracked stand along the wall. Somebody has tried every one of them, and keeps trying."""
    look, S = Look(), Stones()
    b = F.raised(spec, lod, FOUNDRY, look, S)
    m, g, (cx, cy), cols, iron = b.m, b.g, b.sh.at, b.cols, _iron()
    w0, w1, d = -8.6, 15.4, 17.0
    m.box((w0, -d / 2, -1.2), (w1, d / 2, g - 0.14), S.face, skip=('bottom', 'top'))
    m.box((w0 - 0.1, -d / 2 - 0.1, g - 0.16), (w1 + 0.1, d / 2 + 0.1, g), S.dressed)
    cols.append(((w0 - 0.1, -d / 2 - 0.1, -1.2), (w1 + 0.1, d / 2 + 0.1, g)))
    for k in range(2 if lod < 2 else 0):
        lo, hi = (-2.2, -d / 2 - 0.1 - 0.36 * (k + 1), -0.6), (2.2, -d / 2 - 0.08 - 0.36 * k, g * (2 - k) / 3)
        m.box(lo, hi, S.dressed, skip=('bottom',))
        cols.append((lo, hi))
    corner_bells(b, 0.2)
    x, y = 3.4, cy + 2.6  # the great square stack
    F.chimney(b, x, y, g + 4.2, g + 12.4, w=2.0, col0=g + 4.2)
    if lod < 2:
        for z in (6.4, 8.6, 10.8):
            q = 1.0 * (1 - 0.28 * (z - 4.2) / 8.2) + 0.03
            m.box((x - q, y - q, g + z), (x + q, y + q, g + z + 0.16), iron)
    # the pit and its gantry
    px, py = 11.5, 0.4
    m.box((px - 2.2, py - 2.2, g - 0.05), (px + 2.2, py + 2.2, g + 0.26), S.base, skip=('bottom',))
    m.box((px - 1.8, py - 1.8, g + 0.26), (px + 1.8, py + 1.8, g + 0.275), P.flat('#4a3a2e', name='thunderLoam', bands=True), skip=('bottom',))
    cols.append(((px - 2.2, py - 2.2, g), (px + 2.2, py + 2.2, g + 0.28)))
    # one half dug out of its mould
    bell(m, (px, py, g + 3.35), 1.35, lod, cord=0.5, clapper=False)
    cols.append(((px - 1.3, py - 1.3, g), (px + 1.3, py + 1.3, g + 3.3)))
    if lod < 2:
        for k in range(9):  # what is left of the clay round its foot
            a = math.tau * k / 9 + 0.2
            m.taper((px + 1.45 * math.cos(a), py + 1.45 * math.sin(a)), g + 0.2, g + 0.5 + 0.32 * ((k * 5) % 4), (0.75, 0.75), (0.3, 0.34), P.flat('#7a5a40'), skip=('bottom',))
    top = 6.6
    for s in (-1, 1):
        for f in (-1, 1):
            m.strut((px + s * 3.1, py + f * 1.5, g - 0.1), (px + s * 2.8, py + f * 0.25, g + top), 0.32, 0.32, look.frame['Z'])
            cols.append(((px + s * 3.05 - 0.25, py + f * 1.3 - 0.35, g), (px + s * 3.05 + 0.25, py + f * 1.3 + 0.35, g + 2.6)))
        m.box((px + s * 3.0 - 0.13, py - 1.3, g + 1.5), (px + s * 3.0 + 0.13, py + 1.3, g + 1.75), look.frame['Y'])
    m.box((px - 3.6, py - 0.28, g + top - 0.1), (px + 3.6, py + 0.28, g + top + 0.4), look.frame['X'])
    if lod < 2:
        for s in (-1, 1):
            chain(m, (px + s * 0.25, py, g + 3.6), (px + s * 0.45, py, g + top - 0.1), 0, lod, 0.24, 0.045)
        M = Matrix.Translation((px - 1.9, py - 0.42, g + top + 0.15)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
        m.lathe([(0.1, 0), (0.44, 0), (0.44, 0.12), (0.1, 0.12)], iron, n=12, M=M, smooth=False)
    for k, (x, r) in enumerate(((-8.0 + 1.15, 0.46), (-5.55, 0.58), (-3.95, 0.4), (3.3, 0.52), (4.8, 0.62))):  # the cracked ones, on blocks
        yb = b.front - 0.95
        for e in (-1, 1):
            m.box((x + e * r * 0.75 - 0.09, yb - 0.4, g), (x + e * r * 0.75 + 0.09, yb + 0.4, g + 0.16), look.frame['Y'], skip=('bottom',))
        bell(m, (x, yb, g + 0.16 + r * 2.3), r, lod, cord=0.12, clapper=False)
        cols.append(((x - r, yb - r, g), (x + r, yb + r, g + 0.2 + r * 2.3)))
        if lod < 2:
            a = -math.pi / 2 + 0.3 * (-1) ** k
            pts = [(r * 1.0 - 0.015, 0.0, 0), (r * 0.89, 0.09, r * 0.5), (r * 0.865, -0.03, r * 1.0), (r * 0.835, 0.05, r * 1.35)]
            M = Matrix.Translation((x, yb, g + 0.16)) @ kit.rot_z(math.degrees(a))
            for (p, q, z), (pp, qq, zz) in zip(pts, pts[1:]):
                m.strut(M @ Vector((p, q, z)), M @ Vector((pp, qq, zz)), 0.035, 0.035, _dark())
    b.things += [_thing('crackedBells', 'strike', (-5.55, b.front - 1.0, g + 0.9), (-5.55, b.front - 2.2, g), 0), _thing('castingPit', 'look', (px, py, g + 1.4), (px, py - 2.8, g), 0)]
    if lod < 2:
        F.logs(b, 5.0, 6.3, 6.6, 7.2, g, rows=7, r=0.09)
        m.taper((8.3, 6.4), g, g + 1.0, (2.2, 1.7), (0.5, 0.4), P.flat('#23252a', name='thunderCoal', bands=True), skip=('bottom',))
        F.solid(b, (7.2, 5.6, g), (9.4, 7.2, g + 0.9))
    return F.done(b, top=g + 13.0, smoke=[[3.4, round(cy + 2.6, 2), round(g + 13.0, 2), 0]])


BELLHOUSE = F.shape(10.0, 10.4, [dict(half=(3.3, 3.3), bays=(1, 1), h=4.0, stone=True, slits=(1, 1, 0.5, 0.9))], g=0.7, at=(0.0, 0.5), stair=2.2, roof=dict(top='none', reach=1.0, rise=1.0))


def bell_house(spec, lod=0):
    """One of the small bell houses that hand the hour on from court to court: a block of stone the keeper sleeps in, four piers on it,
    a bell, and a beam on ropes to strike it, whose cord comes down through the roof to beside the bed."""
    b = F.raised(spec, lod, BELLHOUSE, Look(), Stones())
    m, g, look, S, (cx, cy) = b.m, b.g, b.look, b.S, b.sh.at
    z, high, q = b.end, 3.6, 2.45
    m.box((cx - 3.5, cy - 3.5, z - 0.32), (cx + 3.5, cy + 3.5, z + 0.1), S.dressed)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.taper((cx + sx * q, cy + sy * q), z + 0.1, z + high - 0.3, (0.95, 0.95), (0.7, 0.7), S.face, skip=('bottom', 'top'))
    for s in (-1, 1):
        m.box((cx - q - 0.6, cy + s * q - 0.2, z + high - 0.34), (cx + q + 0.6, cy + s * q + 0.2, z + high + 0.04), look.frame['X'])
        m.box((cx + s * q - 0.19, cy - q - 0.58, z + high - 0.32), (cx + s * q + 0.19, cy + q + 0.58, z + high + 0.02), look.frame['Y'])
    m.box((cx - q, cy - 0.2, z + high - 0.3), (cx + q, cy + 0.2, z + high + 0.06), look.frame['X'])
    F.solid(b, (cx - 3.5, cy - 3.5, z - 0.3), (cx + 3.5, cy + 3.5, z + high))
    bell(m, (cx, cy, z + high - 0.55), 0.95, lod, cord=0.35)
    roof = dict(reach=1.25, rise=2.3)
    end = LS._hip(m, look, (cx, cy), (q + 0.3, q + 0.3), z + high + 0.04, roof['reach'], roof['rise'], lod, lift=0.15, horn=0.6)
    corner_bells(b, 0.19, half=(q + 0.3, q + 0.3), z=z + high + 0.04, roof=roof)
    rods = [rod(m, cx, cy, end - 0.25, end + 3.0, lod, 0.06, foot=False)]
    if lod < 2:
        zb = z + 1.35  # the beam that strikes it
        P.pole(m, (cx + 1.05, cy, zb), (cx + 3.1, cy, zb), 0.13, look.wood['X'], n=8)
        for x in (1.4, 2.7):
            m.strut((cx + x, cy, zb), (cx + x, cy, z + high - 0.2), 0.035, 0.035, G.dot('#8f7a4c'))
        for f in range(4):  # a low rail
            M = Matrix.Translation((cx, cy, 0)) @ kit.rot_z(90 * f)
            for h in (0.55, 0.95):
                m.box((-q + 0.35, -q - 0.05, z + h), (q - 0.35, -q + 0.05, z + h + 0.08), _iron(), M=M)
    return F.done(b, top=end + 3.0, rods=rods)


# -- the highest ground ----------------------------------------------------------------------------------------------------------

def rod_terrace(spec, lod=0):
    """The Thunder Terrace: three broad steps of stone with nothing on them but rods of iron, chained one to the next and down into the
    mountain. In the middle is a round stone to sit on. Everything near it is black, and the stone is not."""
    look, S, m, rnd, cols = _begin(spec, lod)
    rods, tiers = [], ((11.4, -1.4, 0.7), (8.4, 0.7, 1.4), (5.4, 1.4, 2.1))
    ends = kit.rot_z(22.5)
    for a, z0, z1 in tiers:  # eight-sided
        r = a / math.cos(math.pi / 8)
        m.lathe([(r, z0), (r * 0.985, z1 - 0.16), (r * 0.985 + 0.1, z1 - 0.16), (r * 0.985 + 0.1, z1), (0, z1)], S.face, n=8, smooth=False, M=ends)
        if lod < 2:
            m.lathe([(r * 0.985 + 0.105, z1 - 0.165), (r * 0.985 + 0.105, z1 + 0.012), (r - 0.75, z1 + 0.012)], S.dressed, n=8, smooth=False, M=ends)
        t = a * math.tan(math.pi / 8)
        steps = 5
        cols.append(((-t, -a, z0), (t, a, z1)))
        for k in range(steps):  # boxes that fill the eight sides out
            x0, x1 = t + (a - t) * k / steps, t + (a - t) * (k + 1) / steps
            y = a - (a - t) * (k + 0.5) / steps
            cols += [((x0, -y, z0), (x1, y, z1)), ((-x1, -y, z0), (-x0, y, z1))]
    for a, z1 in ((11.4, 0.7), (8.4, 1.4), (5.4, 2.1)):  # steps up the front
        for k in range(3 if lod < 2 else 1):
            q = 3 if lod < 2 else 1
            lo, hi = (-1.5, -a - 0.1 - 0.36 * (k + 1), z1 - 1.3), (1.5, -a - 0.06 - 0.36 * k, z1 - 0.7 + 0.7 * (3 - k) / 4 - (0.0 if q == 3 else 0.2))
            m.box(lo, hi, S.dressed, skip=('bottom',))
            cols.append((lo, hi))
    at = []
    for k in range(9):  # eight on the middle step, the ninth and tallest behind the seat
        if k < 8:
            t = math.tau * k / 8 + math.pi / 8
            x, y, z, h = 7.1 * math.cos(t), 7.1 * math.sin(t), 1.4, (9.2, 11.0, 12.2, 10.4, 8.6, 7.4, 7.0, 7.9)[k]
        else:
            x, y, z, h = 0.0, 3.7, 2.1, 15.5
        rods.append(rod(m, x, y, z + 0.1, z + h, lod, 0.1 if k < 8 else 0.14))
        cols.append(((x - 0.35, y - 0.35, z), (x + 0.35, y + 0.35, z + 2.4)))
        at.append((x, y, z, h))
    for k in range(8):  # the chains: from rod to rod, and from the tallest down to each
        (x, y, z, h), (p, q, zz, hh) = at[k], at[(k + 1) % 8]
        if k != 5:  # open at the front
            chain(m, (x, y, z + 2.9), (p, q, zz + 2.9), 0.7, lod, 0.24)
        if k % 2 == 0 and lod < 2:
            chain(m, (0, 3.7, 2.1 + 9.0), (x, y, z + h * 0.72), 0.9, 1, 0.3, 0.03)
    for k in (0, 1, 2, 3):  # .. and into the rock
        x, y, z, h = at[k]
        d = Vector((x, y, 0)).normalized()
        if lod < 2:
            chain(m, (x, y, z + 1.0), (x + d.x * 3.3, y + d.y * 3.3, 0.75), 0.15, lod, 0.26, 0.045)
            m.taper((x + d.x * 3.3, y + d.y * 3.3), 0.68, 0.95, (0.5, 0.5), (0.36, 0.36), _iron())
    burnt = P.flat(SCORCH, name='thunderScorch', bands=True)
    m.lathe([(2.55, 2.12), (1.05, 2.124)], burnt, n=(24, 14, 8)[lod], hint=(0, 0, 1), smooth=False)
    m.lathe([(1.0, 2.1), (1.0, 2.42), (0.92, 2.5), (0, 2.46)], S.dressed, n=(22, 14, 8)[lod], smooth=False)
    cols += [((-0.92, -0.4, 2.1), (0.92, 0.4, 2.48)), ((-0.4, -0.92, 2.1), (0.4, 0.92, 2.48)), ((-0.7, -0.7, 2.1), (0.7, 0.7, 2.48))]
    for k in range(11 if lod == 0 else 6):  # what ran out from it
        a = math.tau * k / (11 if lod == 0 else 6) + 0.3
        r, p = 2.45, []
        while r < 5.0:
            p.append((r * math.cos(a), r * math.sin(a), 2.117))
            a, r = a + rnd.uniform(-0.22, 0.22), r + rnd.uniform(0.45, 0.8)
        bare(m, rnd, p, 0.14, 0.02, lod, burnt)
    return L._out(m, cols, 17.7, rods=rods, things=[_thing('stormSeat', 'sit', (0, 0, 2.5), (0, -1.5, 2.12), 0)])


WATCH = F.shape(11.0, 10.4, [dict(half=(3.9, 3.0), bays=(3, 1), h=3.2, stone=True, slits=(3, 1, 0.8, 0.34))], g=0.5, at=(0.0, 0.7), stair=2.2, roof=dict(reach=0.7, rise=1.3, lift=0.0, horn=0.3))


def storm_watch(spec, lod=0):
    """The one house on the highest ground. It is built like a rock and nearly as low: a stone roof loaded with stones, walls that lean, a
    rod at each end of it, and a bench on the side that looks at the terrace."""
    b = F.raised(spec, lod, WATCH, Look(), Stones())
    m, g, look, S, (cx, cy) = b.m, b.g, b.look, b.S, b.sh.at
    hx, hy = b.lv[0].half
    for sx in (-1, 1):  # great leaning corners
        for sy in (-1, 1):
            x, y = cx + sx * (hx + 0.05), cy + sy * (hy + 0.05)
            m.taper((x, y), g, g + 2.6, (1.7, 1.7), (0.75, 0.75), S.base, skip=('bottom',))
            F.solid(b, (x - 0.8, y - 0.8, g), (x + 0.8, y + 0.8, g + 2.2))
    rods = [rod(m, s * 5.1, cy + 2.3, g, g + 10.5 + 0.8 * s, lod, 0.09) for s in (-1, 1)]
    for r in rods:
        F.solid(b, (r[0] - 0.3, r[1] - 0.3, g), (r[0] + 0.3, r[1] + 0.3, g + 2.4))
    ry, rx = hy + 0.7, hx + 0.7
    eave = P.eave_for(g + 3.2, hy, ry, 1.3, top=0.0)
    if lod < 2:
        for k in range(16 if lod == 0 else 8):  # stones on the slates
            s = -1 if k % 2 else 1
            x, y = -3.9 + 7.8 * ((k * 0.618) % 1.0), cy + s * (1.1 + 1.9 * ((k * 0.382) % 1.0))
            t = min((ry - abs(y - cy)) / ry, (rx - abs(x)) / (rx - max(0.25, rx - ry * 0.92)))
            P.ball(m, (x, y, eave + 1.3 * max(0, t) ** 1.4 + 0.07), 0.2 + 0.06 * (k % 3), S.dark, n=7, rings=4, squash=(1.15, 0.9, 0.6))
        for s in (-1, 1):
            chain(m, (s * 5.1, cy + 2.3, g + 5.6), (s * 1.15, cy, b.end), 0.25, lod, 0.24)
        bell(m, (1.55, b.front - 0.5, g + 2.75), 0.2, 0, cord=0.16)
        m.box((1.5, b.front - 0.56, g + 2.88), (1.6, b.front + 0.02, g + 2.96), _iron())
    F.chimney(b, -2.4, cy + 1.5, g + 3.2, g + 5.0, w=0.65)
    F.bench(b, -2.05, b.front - 0.6, g, w=1.3)
    b.things.append(_thing('stormBell', 'ring', (1.55, b.front - 0.5, g + 2.3), (1.55, b.front - 1.2, g), 0))
    return F.done(b, top=g + 11.3, rods=rods, smoke=[[-2.4, round(cy + 1.5, 2), round(g + 5.6, 2), 0]])


# -- small things -----------------------------------------------------------------------------------------------------------------

def _rod(m, spec):
    rod(m, 0, 0, 0.1, 5.2, 0, 0.08)


def _bell_post(m, spec):
    """A post at the side of the stair with a bell on it: one is rung for every hundred steps."""
    look, S = Look(), Stones()
    m.taper((0, 0), -0.4, 0.5, (0.6, 0.6), (0.42, 0.42), S.base, skip=('bottom',))
    m.taper((0, 0), 0.5, 2.35, (0.24, 0.24), (0.18, 0.18), look.frame['Z'])
    m.box((-0.09, -0.75, 2.2), (0.09, 0.2, 2.36), look.frame['Y'])
    m.strut((0, -0.05, 1.7), (0, -0.55, 2.22), 0.09, 0.1, look.frame['Y'])
    m.taper((0, -0.27), 2.36, 2.62, (0.62, 1.25), (0.1, 0.7), look.roof(1)['tile'])
    bell(m, (0, -0.58, 2.04), 0.2, 0, cord=0.17)
    m.strut((0, -0.58, 1.56), (0, -0.58, 1.12), 0.018, 0.018, G.dot('#8f7a4c'))


def _post(m, spec):
    striking_post(m, (0, 0, 0), 0, 0, 1.8)
    m.taper((0, 0), -0.1, 0.12, (0.62, 0.62), (0.5, 0.5), P.flat(FOOT), skip=('bottom',))


def _locks(m, spec):
    """Three stone locks, small to great, and the hollow where the next should be."""
    for k, (x, s) in enumerate(((-0.75, 0.7), (-0.1, 0.95), (0.8, 1.35))):
        stone_lock(m, Matrix.Translation((x, 0.03 * (-1) ** k, 0)) @ kit.rot_z(7 * (-1) ** k), s, 0, k)


L.RECIPES.update({'thunderGate': stair_gate, 'thunderCells': cell_house, 'thunderChant': chant_hall, 'thunderIron': iron_hall, 'thunderWeights': weight_house, 'thunderPool': cold_pool, 'thunderRoofed': roofed,
                  'thunderFoundry': bell_foundry, 'thunderBell': bell_house, 'thunderRods': rod_terrace, 'thunderWatch': storm_watch})
kits.PROPS.update({'thunderRod': _rod, 'thunderBellPost': _bell_post, 'thunderPost': _post, 'thunderLocks': _locks})

# name, footprint, recipe
BUILDINGS = [
    ('thunderStairGate', 21.4, 5.0, {'land': 'thunderGate'}),
    ('thunderCellHouse', 21.0, 10.4, {'land': 'thunderCells'}),
    ('thunderSilentCells', 21.0, 10.4, {'land': 'thunderCells', 'silent': True}),
    ('thunderIronHall', 27.0, 21.0, {'land': 'thunderIron'}),
    ('thunderWeightHouse', 16.0, 13.0, {'land': 'thunderWeights'}),
    ('thunderColdPool', 17.4, 14.0, {'land': 'thunderPool'}),
    ('thunderRoofedYard', 20.0, 15.0, {'land': 'thunderRoofed'}),
    ('thunderPostShed', 15.0, 9.0, {'land': 'thunderRoofed', 'posts': True}),
    ('thunderBellFoundry', 31.0, 17.4, {'land': 'thunderFoundry'}),
    ('thunderChantHall', 22.0, 18.0, {'land': 'thunderChant'}),
    ('thunderBellHouse', 10.0, 10.4, {'land': 'thunderBell'}),
    ('thunderRodTerrace', 24.0, 25.0, {'land': 'thunderRods'}),
    ('thunderStormWatch', 11.6, 10.4, {'land': 'thunderWatch'}),
]
PROPS = [
    ('thunderIronRod', 0.9, 0.9, {'prop': 'thunderRod'}, [((-0.28, -0.28, 0), (0.28, 0.28, 2.6))]),
    ('thunderStairBell', 0.8, 1.6, {'prop': 'thunderBellPost'}, [((-0.28, -0.28, 0), (0.28, 0.28, 2.4))]),
    ('thunderStrikingPost', 1.1, 1.1, {'prop': 'thunderPost'}, [((-0.28, -0.28, 0), (0.28, 0.28, 1.8))]),
    ('thunderStoneLocks', 2.4, 0.6, {'prop': 'thunderLocks'}, [((-1.0, -0.2, 0), (1.25, 0.2, 0.5))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
