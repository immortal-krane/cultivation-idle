"""Four rooms under or inside what already stands (prep/KIT-D2.md, the fifth set), and the ways into them: the cold furnace (Ember Wastes), the
smugglers' passage (Red Dust), the wreck's two holds (Thousand Isles) and the cave under the Great Jaw (Leviathan Coast). A set of its own (--set
delves). The rock takes colours other caves already have.

The way in is at the origin and leads to +y. Nothing in any of them can be taken and nothing makes anyone stronger.
"""
import math
import random

from mathutils import Matrix, Vector

import caverns
import country as C
import kit
import kits
import parts as P
import places
from caves import bigjar, mat, rockwall  # first: caves.py loads cave_parts itself
from cave_parts import I, flight, hew, loose, oil_lamp
import hotworks as H
from wayside import MOSS, T, iron, lump, turn

ASH = ('caveAshLoose', '#625a56')


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='de' + tag + hexcol.lstrip('#'), bands=bands)


def sky():
    return P.flat('#cfdbe0', name=caverns.SKY)


def quad(c, pts, m, look):
    c.m.add(pts, [tuple(range(len(pts)))], m, smooth=False, hint=look)


def sides(hollows):
    """Every flat side of the halls that `hew` cuts, in oblongs: (axis it looks along, 1 when it looks up that axis, where, (from, to) along each
    other axis). For what is laid on them: layers of earth, boards."""
    ax = [sorted({round(b[2 * k + i], 4) for b in hollows for i in (0, 1)}) for k in range(3)]
    mid = [[(p + q) / 2 for p, q in zip(a, a[1:])] for a in ax]
    void = {(i, j, k) for i, x in enumerate(mid[0]) for j, y in enumerate(mid[1]) for k, z in enumerate(mid[2])
            if any(b[0] < x < b[1] and b[2] < y < b[3] and b[4] < z < b[5] for b in hollows)}
    out = []
    for k in range(3):
        a, b = [q for q in range(3) if q != k]
        for step in (1, -1):
            for i in range(len(ax[k])):
                def bare(p, q):
                    cell = [0, 0, 0]
                    cell[k], cell[a], cell[b] = (i if step > 0 else i - 1), p, q
                    past = list(cell)
                    past[k] -= step
                    return tuple(cell) in void and tuple(past) not in void
                left = {(p, q) for p in range(len(mid[a])) for q in range(len(mid[b])) if bare(p, q)}
                while left:
                    p, q = min(left)
                    e = p
                    while (e, q) in left:
                        e += 1
                    d = q
                    while all((w, d) in left for w in range(p, e)):
                        d += 1
                    left -= {(w, h) for w in range(p, e) for h in range(q, d)}
                    out.append((k, step, ax[k][i], (ax[a][p], ax[a][e]), (ax[b][q], ax[b][d])))
    return out


def on(side, u, v, off):
    """A point on one of the sides, `off` metres out from it."""
    p = [u, v]
    p.insert(side[0], side[2] + side[1] * off)
    return tuple(p)


def lay(c, side, uv, off, m):
    look = [0, 0, 0]
    look[side[0]] = side[1]
    c.m.add([on(side, u, v, off) for u, v in uv], [tuple(range(len(uv)))], m, smooth=False, hint=tuple(look))


def earth(c, hall, bands, mark):
    """Packed earth: `bands` = (height, thickness, colour) lie through the whole passage, dipping a little, the same on both walls and round every
    corner; and over them the strokes of the tool it was dug with."""
    dip = lambda x, y, h: h + 0.07 * math.sin(0.55 * y + 0.8 * x + 1.7 * h) + 0.025 * math.sin(2.3 * y - 1.9 * x + 5 * h)
    for side in sides(hall):
        k, step, where, (u0, u1), (v0, v1) = side
        if k == 2:
            if step < 0:  # the roof: strokes across it
                for _ in range(int((u1 - u0) * (v1 - v0) * 1.6)):
                    x, y, long, a = c.rnd.uniform(u0 + 0.1, u1 - 0.1), c.rnd.uniform(v0 + 0.1, v1 - 0.1), c.rnd.uniform(0.12, 0.24), c.rnd.uniform(-0.5, 0.5)
                    dx, dy = long * math.cos(a), long * math.sin(a)
                    if u0 < x + dx < u1 and v0 < y + dy < v1:
                        lay(c, side, [(x, y), (x + dx * 0.5, y + dy * 0.5 - 0.022), (x + dx, y + dy), (x + dx * 0.5, y + dy * 0.5 + 0.022)], 0.011, mark)
            continue
        n = max(1, round((u1 - u0) / 0.7))
        us = [u0 + (u1 - u0) * i / n for i in range(n + 1)]
        at = lambda u, h: dip(*((where, u) if k == 0 else (u, where)), h)
        for h, thick, m in bands:
            for a, b in zip(us, us[1:]):
                q = [min(max(z, v0), v1) for z in (at(a, h), at(b, h), at(b, h + thick), at(a, h + thick))]
                if q[3] - q[0] > 0.015 or q[2] - q[1] > 0.015:
                    if q[3] - q[0] <= 0.001:
                        lay(c, side, [(a, q[0]), (b, q[1]), (b, q[2])], 0.006, m)
                    elif q[2] - q[1] <= 0.001:
                        lay(c, side, [(a, q[0]), (b, q[1]), (a, q[3])], 0.006, m)
                    else:
                        lay(c, side, [(a, q[0]), (b, q[1]), (b, q[2]), (a, q[3])], 0.006, m)
        if v1 - v0 > 1.2 and u1 - u0 > 0.5:
            for _ in range(int((u1 - u0) * (v1 - v0) * 1.5)):
                u, v, long = c.rnd.uniform(u0 + 0.06, u1 - 0.2), c.rnd.uniform(v0 + 0.35, v1 - 0.06), c.rnd.uniform(0.14, 0.27)
                lay(c, side, [(u, v), (u + 0.055, v - long * 0.5), (u + 0.12, v - long), (u + 0.02, v - long * 0.55)], 0.011, mark)


def boards(c, hall, tones, wide=0.31):
    """The inside of a hull: every side boarded along its length, three shades close together, the joints the dark behind them."""
    for side in sides(hall):
        k, step, where, (u0, u1), (v0, v1) = side
        along = 1 if k == 2 else 0  # on floor and roof they run with y, on walls level
        (a0, a1), (b0, b1) = ((v0, v1), (u0, u1)) if along else ((u0, u1), (v0, v1))
        if a1 - a0 < 0.12 or b1 - b0 < 0.05:
            continue
        n = max(1, round((b1 - b0) / wide))
        w = (b1 - b0) / n
        for i in range(n):
            ends = [a0] + [e for e in (a0 + (i * 1.37) % 2.9 + 2.9 * j for j in range(5)) if a0 + 0.3 < e < a1 - 0.3] + [a1]
            for j, (p, q) in enumerate(zip(ends, ends[1:])):
                r = [(p + 0.003, b0 + i * w + 0.005), (q - 0.003, b0 + i * w + 0.005), (q - 0.003, b0 + (i + 1) * w - 0.005), (p + 0.003, b0 + (i + 1) * w - 0.005)]
                lay(c, side, [(t, s) for s, t in r] if along else r, 0.006 if k < 2 else 0.003, tones[(2 * i + j + i // 3) % 3])


def ladder(c, half):
    """The way up at the head of a stair: an open hatch overhead with the day in it, and a ladder to it. The hall there is 2.35 m high."""
    wood, brown = P.timber(P.WOOD_DARK), P.timber(P.WOOD)
    quad(c, [(-0.5, 0.25, 2.33), (0.5, 0.25, 2.33), (0.5, 1.25, 2.33), (-0.5, 1.25, 2.33)], sky(), (0, 0, -1))
    for a, b in (((-0.6, 0.15), (0.6, 0.25)), ((-0.6, 1.25), (0.6, 1.35)), ((-0.6, 0.25), (-0.5, 1.25)), ((0.5, 0.25), (0.6, 1.25))):
        c.m.box((*a, 2.2), (*b, 2.36), wood['X'])
    for x in (-0.36, 0.36):
        c.m.strut((x, 0.2, 0.0), (x, 0.36, 2.34), 0.07, 0.05, wood['Z'])
    for k in range(7):
        c.m.box((-0.36, 0.2 + 0.02 * k, 0.3 + 0.3 * k), (0.36, 0.25 + 0.02 * k, 0.35 + 0.3 * k), brown['X'])
    c.cols.append([-half, -0.3, -0.3, half, 0.42, 2.5])
    c.spot('arrive', I, 0, 1.6, 180)
    c.spot('leave', I, 0, 0.85, 0)
    c.light(0, 0.95, 1.7, 5.5, day=True)


# -- Ember Wastes ------------------------------------------------------------------------------------------------------------------------

@loose(ASH, ('blackIronSeam', '#2f3238'))
def cold_furnace(c):
    """Under the Ash Colossus: a low vault and a furnace that has been dead longer than anyone has asked. One crack in the floor still glows."""
    c.tunnel([(0, 0, 0), (0.5, 6, -0.4), (-0.3, 11, -1.0)], 1.3, 2.5)
    c.chamber((0, 16.5, -1.0), 5.2, 4.4)
    c.carve(P.flat('#4a4139', name='caveAshFloor'), rockwall('caveAsh', '#57504e', 0.22))
    c.mouth(1.3, 2.5, 7.5)
    z = -1.0
    brick, soot, ash = P.stone(0.42, 0.16, hexcol='#6b4a40', joint='#3f322d'), paint('Soot', '#221e1d'), paint('Ash', '#8d8783', True)
    x, y = -0.9, 19.0  # the furnace, as wide as three men, its flue gone into the roof
    c.m.lathe([(1.75, z - 0.2), (1.7, z + 0.5), (1.55, z + 1.7), (1.1, z + 2.4), (0.7, z + 2.8), (0.62, c.roof(x, y - 1.9, z) + 1.2)], brick, n=14, smooth=False, M=T(x, y, 0))
    for r0, r1, q in ((1.74, 1.74, z + 0.5), (1.6, 1.57, z + 1.55)):
        c.m.lathe([(r0, q), (r1, q + 0.1)], iron(), n=14, smooth=False, M=T(x, y, 0))
    c.cols.append([x - 1.55, y - 1.55, z, x + 1.55, y + 1.55, z + 2.8])
    for s in (-1, 1):
        a, b = sorted((x + s * 0.5, x + s * 0.82))
        c.m.box((a, y - 1.98, z - 0.1), (b, y - 1.3, z + 1.0), brick, skip=('bottom',))
    c.m.box((x - 0.9, y - 2.02, z + 1.0), (x + 0.9, y - 1.2, z + 1.3), brick)
    quad(c, [(x - 0.5, y - 1.72, z), (x + 0.5, y - 1.72, z), (x + 0.5, y - 1.72, z + 1.0), (x - 0.5, y - 1.72, z + 1.0)], soot, (0, -1, 0))
    c.m.lathe([(0.85, z - 0.02), (0.6, z + 0.12), (0.25, z + 0.24), (0, z + 0.27)], ash, n=9, smooth=True, M=T(x, y - 2.0, 0) @ Matrix.Diagonal((1, 0.62, 1, 1)))
    c.cols.append([x - 0.9, y - 2.05, z, x + 0.9, y - 1.5, z + 1.3])
    line = [(-3.0, 14.9), (-2.1, 15.35), (-1.2, 15.2), (-0.3, 15.75), (0.7, 15.55), (1.5, 16.1)]  # the crack
    for look, w, up in ((soot, 0.2, 0.03), (H.coals(), 0.075, 0.04)):
        v = [(px, py + s * w * (0.2 if k in (0, 5) else 1), z + up) for s in (-1, 1) for k, (px, py) in enumerate(line)]
        c.m.add(v, [(k, k + 1, k + 7, k + 6) for k in range(5)], look, smooth=False, hint=(0, 0, 1))
    c.light(-0.9, 15.3, z + 0.55, 7.5)
    wood = P.timber(P.WOOD_DARK)
    M = T(2.4, 19.2, z) @ turn(-28)  # the bellows box, its handle still out
    c.m.box((-0.5, -0.8, 0), (0.5, 0.8, 0.85), wood['Y'], M=M)
    P.pole(c.m, tuple(M @ Vector((0, -0.8, 0.5))), tuple(M @ Vector((0, -1.45, 0.5))), 0.035, wood['Y'])
    c.m.box((-0.2, -1.5, 0.46), (0.2, -1.42, 0.54), wood['X'], M=M)
    c.solid(M, (-0.5, -0.85, 0), (0.5, 0.8, 0.85))
    for k, (px, py, r) in enumerate(((-3.6, 18.0, 0.26), (-3.4, 17.2, 0.2), (-3.75, 16.7, 0.23))):  # crucibles, one on its side
        c.m.lathe([(0, 0), (r * 0.6, 0), (r, r * 1.3), (r * 0.82, r * 1.3), (r * 0.5, 0.06), (0, 0.06)], paint('Crucible', '#3d3633'), n=9, smooth=False, M=T(px, py, z + (r if k == 1 else 0)) @ (turn(84, 'X') if k == 1 else I))
    for s in (-1, 1):  # tongs leaning on the wall of the furnace
        c.m.strut((x + 1.95, y - 0.75 + 0.05 * s, z), (x + 1.55, y - 0.55 - 0.03 * s, z + 1.55), 0.035, 0.03, iron())
    c.spikes(5, (0.4, 16.0, z, 3.4), 0.7, up=0)


# -- Red Dust ----------------------------------------------------------------------------------------------------------------------------

LOW = -2.0


def customs(c):
    """The way under the customs house: from a hatch in its floor toward the outer wall, dug by hand and propped with whatever there was, until the
    roof came down at the far end. Half way along, a room where the true accounts were kept."""
    down, y = flight('y', 1.9, 1, (-0.7, 0.7), 0.0, LOW, 2.3, run=0.32)
    hall = [(-0.7, 0.7, 0.0, 1.9, 0.0, 2.35), *down, (-0.8, 0.8, y, 15.0, LOW, LOW + 2.2), (0.8, 1.15, 9.0, 10.0, LOW, LOW + 2.0), (1.15, 4.6, 7.2, 11.0, LOW, LOW + 2.4),
            (-0.8, 6.6, 15.0, 16.7, LOW, LOW + 2.2), (4.9, 6.6, 16.7, 27.0, LOW, LOW + 2.2)]
    soil = lambda h: P.flat(h, name='wornWall' + h.lstrip('#'))  # the game's own earth texture in each layer's colour
    hew(c, hall, [], P.flat('#57503f', name='caveFloor'), soil('#664a3b'))
    earth(c, hall, [(LOW - 0.1, 0.42, soil('#533c31')), (LOW + 0.62, 0.09, soil('#80695a')), (LOW + 0.95, 0.34, soil('#745444')), (LOW + 1.5, 0.05, soil('#80695a')),
                    (LOW + 1.62, 0.3, soil('#5a4236')), (LOW + 2.3, 0.3, soil('#745444')), (LOW + 2.75, 0.06, soil('#80695a')), (LOW + 3.0, 0.4, soil('#533c31')), (LOW + 3.7, 0.4, soil('#745444'))], paint('Stroke', '#46332a'))
    wood, brown = P.timber(P.WOOD_DARK), P.timber(P.WOOD)
    ladder(c, 0.7)
    for k, (x, py) in enumerate(((0, 6.4), (0, 8.4), (0, 10.9), (0, 13.2), (5.75, 18.6), (5.75, 21.4), (5.75, 24.2))):  # props: two posts and a cap, no two of the same wood
        w, t = P.timber(('#6a5038', '#7d6446', '#5b4a3a')[k % 3]), 0.8 if x == 0 else 0.85
        for s in (-1, 1):
            c.m.box((x + s * (t - 0.07) - 0.07, py - 0.08, LOW), (x + s * (t - 0.07) + 0.07, py + 0.08, LOW + 2.02), w['Z'], skip=('bottom',))
        c.m.box((x - t, py - 0.09, LOW + 2.02), (x + t, py + 0.09, LOW + 2.2), w['X'])
    for x, py, r in ((-0.6, 7.4, 6.5), (3.6, 15.3, 7.0), (5.1, 22.8, 6.5)):
        c.m.box((x - 0.14, py - 0.12, LOW), (x + 0.14, py + 0.12, LOW + 0.36), brown['X'], skip=('bottom',))
        oil_lamp(c, x, py, LOW + 0.36, r)
    red = [mat('flatc9b48a'), paint('Bale', '#8c5a3a'), paint('Bale', '#a88a58')]  # the store in the bend: bales and jars
    for k, (x, py, zz, a) in enumerate(((-0.25, 16.35, 0, 4), (0.65, 16.4, 0, -5), (0.2, 16.38, 0.42, 8))):
        M = T(x, py, LOW + zz) @ turn(a)
        c.m.box((-0.4, -0.27, 0), (0.4, 0.27, 0.42), red[k], M=M)
        for q in (-0.2, 0.2):
            c.m.box((q - 0.02, -0.28, -0.005), (q + 0.02, 0.28, 0.43), mat('flatb59a6a'), M=M)
    c.cols.append([-0.7, 16.05, LOW, 1.1, 16.7, LOW + 0.85])
    for k in range(4):
        bigjar(c, 2.0 + 0.62 * k, 16.4, LOW, 0.5 + 0.05 * (k % 2), mat(('jar8a5a3c', 'jarc4b08a')[k % 2]), mat('flatc2a27a'))
    M = T(1.17, 10.0, LOW) @ turn(28)  # the counting room, its door open and the bar set down beside it
    for k in range(4):
        c.m.box((0.02 + 0.235 * k, -0.03, 0.02), (0.245 + 0.235 * k, 0.03, 1.9), brown['Z'], M=M)
    for zz in (0.35, 1.5):
        c.m.box((0.02, -0.045, zz), (0.96, 0.045, zz + 0.09), wood['X'], M=M)
    c.solid(M, (0, -0.05, 0), (0.98, 0.05, 1.9))
    c.m.strut((1.3, 8.75, LOW + 0.02), (1.24, 8.55, LOW + 1.35), 0.11, 0.09, wood['Z'])
    x, py, zz = 3.5, 8.9, LOW + 0.78  # the table
    c.m.box((x - 0.4, py - 0.85, zz - 0.06), (x + 0.4, py + 0.85, zz), brown['Y'])
    for sx in (-0.32, 0.32):
        for sy in (-0.75, 0.75):
            c.m.box((x + sx - 0.04, py + sy - 0.04, LOW), (x + sx + 0.04, py + sy + 0.04, zz - 0.06), wood['Z'], skip=('bottom', 'top'))
    c.cols.append([x - 0.4, py - 0.85, LOW, x + 0.4, py + 0.85, zz + 0.1])
    paper, blue, ink, brass = paint('Paper', '#ddd0ae'), paint('Cover', '#3c4f5e'), paint('Ink', '#3a332c'), paint('Brass', '#b08a3c')
    M = T(x - 0.05, py + 0.05, zz) @ turn(-84)  # the ledger, open: two columns that do not agree
    for s in (-1, 1):
        a, b = sorted((s * 0.01, s * 0.25))
        c.m.box((a, -0.17, 0), (b, 0.17, 0.03), paper, M=M)
        for r in range(5 if s < 0 else 4):
            c.m.box((a + 0.03, 0.1 - 0.055 * r, 0.03), (b - 0.04 - 0.03 * (r % 3), 0.115 - 0.055 * r, 0.032), ink, M=M)
    for k in range(3):
        c.m.box((x - 0.14, py - 0.66, zz + 0.045 * k), (x + 0.16, py - 0.42, zz + 0.045 * k + 0.04), blue if k != 1 else paint('Cover', '#6e3a30'))
    M = T(x + 0.18, py + 0.55, zz) @ turn(80)  # the abacus
    for q in (-0.075, 0.075):
        c.m.box((-0.2, q - 0.012, 0), (0.2, q + 0.012, 0.035), wood['X'], M=M)
    for k in range(7):
        P.ball(c.m, tuple(M @ Vector((-0.165 + 0.055 * k, 0.03 - 0.02 * (k % 4), 0.025))), 0.02, ink, n=5, rings=3)
    oil_lamp(c, x + 0.22, py - 0.1, zz, 6.5)
    c.m.lathe([(0.17, 0), (0.15, 0.42), (0, 0.42)], wood['Z'], n=8, smooth=False, M=T(2.75, 8.6, LOW))
    for k, by in enumerate((7.65, 10.0, 10.6)):  # boxes for coin along the far wall, two of them open and empty
        c.m.box((4.05, by - 0.26, LOW), (4.5, by + 0.26, LOW + 0.34), wood['Y'], skip=('bottom',))
        if k != 1:
            c.m.box((4.09, by - 0.22, LOW + 0.34), (4.46, by + 0.22, LOW + 0.343), ink, skip=('bottom',))
            c.m.box((4.5, by - 0.26, LOW + 0.32), (4.55, by + 0.26, LOW + 0.68), wood['Y'])
        c.cols.append([4.05, by - 0.26, LOW, 4.6, by + 0.26, LOW + 0.5])
    for k in range(5):
        c.m.lathe([(0.03, 0), (0.03, 0.008), (0, 0.008)], brass, n=7, smooth=False, M=T(3.86 - 0.06 * k, 10.2 + 0.11 * (k % 3), LOW + 0.004))
    red_ = paint('Fall', '#6b4a3b', True), paint('Fall', '#593e32', True)  # the far end has come down; nobody has dug it out
    n = 0
    for y0, z0, k in ((24.75, 0.12, 4), (25.2, 0.2, 3), (25.35, 0.75, 4), (25.75, 1.2, 3), (25.95, 1.75, 4), (26.4, 2.05, 3)):
        for q in range(k):
            s = c.rnd.uniform(0.34, 0.46) if z0 > 0.15 else c.rnd.uniform(0.17, 0.3)
            C._rock(c.m, c.rnd, (4.95 + 1.6 * (q + 0.5) / k + c.rnd.uniform(-0.07, 0.07), y0 + c.rnd.uniform(-0.1, 0.1), LOW + z0), (s * 1.15, s, s * 0.9), red_[n % 2])
            n += 1
    c.m.strut((5.0, 25.5, LOW + 2.1), (6.15, 24.55, LOW + 0.1), 0.15, 0.13, P.timber('#7d6446')['Z'])  # a prop it took with it
    c.cols += [[4.9, 24.75, LOW, 6.6, 25.4, LOW + 0.6], [4.9, 25.2, LOW, 6.6, 27.0, LOW + 2.2]]


# -- Thousand Isles ----------------------------------------------------------------------------------------------------------------------

def wreck_hold(c):
    """Two holds of the wreck, dry enough to stand in: day through the open seams, a hole where a mast went through the deck, and in the after hold
    water to the ankle."""
    plank, deck, w, wet = P.timber('#6a4a2e'), P.timber('#7a5836'), P.timber('#50361f'), paint('Tide', '#3f4a3c', True)
    hall = [(-1.1, 1.1, 0.0, 0.6, 0.0, 2.3), (-2.5, 2.5, 0.6, 7.6, 0.0, 2.5), (0.3, 1.5, 4.2, 5.4, 2.5, 3.3), (-0.65, 0.65, 7.6, 7.85, 0.0, 2.1), (-2.2, 2.2, 7.85, 14.0, -0.24, 2.3)]
    dim, salt = paint('Joint', '#2c211a'), paint('Salt', '#8d897b')
    hew(c, hall, [], dim, dim)
    boards(c, hall, [kit.painted(f'deStrake{h}', '#' + h, scale=2.2, depth=0.06, grain='Y') for h in ('594433', '604a38', '523e2f')])
    quad(c, [(-1.1, 0.03, 0), (1.1, 0.03, 0), (1.1, 0.03, 2.3), (-1.1, 0.03, 2.3)], sky(), (0, 1, 0))
    c.cols.append([-1.2, -0.6, -0.5, 1.2, 0.1, 2.6])
    c.light(0, 1.2, 1.4, 7, day=True)
    c.spot('arrive', I, 0, 2.6, 180)
    c.spot('leave', I, 0, 1.0, 0)
    for k in range(7):  # the strakes, broken off all round the hole one comes in by
        zz = 0.33 * k
        for s in (-1, 1):
            far = 1.1 - (c.rnd.uniform(0.06, 0.3) if k < 5 else c.rnd.uniform(0.45, 0.8) if k == 5 else 1.05)
            a, b = sorted((s * far, s * 1.1))
            c.m.box((a, 0.36, zz), (b, 0.44, zz + 0.315), plank['X'])
            if k < 6:
                tip, h = s * (far - c.rnd.uniform(0.1, 0.22)), zz + c.rnd.uniform(0.06, 0.26)
                c.m.add([(s * far, 0.44, zz + 0.02), (s * far, 0.44, zz + 0.29), (tip, 0.44, h)], [(0, 1, 2)], plank['X'], smooth=False, hint=(0, 1, 0))
    quad(c, [(0.3, 4.2, 3.28), (1.5, 4.2, 3.28), (1.5, 5.4, 3.28), (0.3, 5.4, 3.28)], sky(), (0, 0, -1))
    c.light(0.9, 4.8, 2.2, 7.5, day=True)
    for x, y, a in ((0.32, 4.5, 0.4), (1.48, 5.0, -0.45), (0.8, 5.38, 0.1)):  # what is left of the deck there
        c.m.strut((x, y, 2.55), (x + a, y - 0.1, 2.1), 0.16, 0.05, deck['Z'])
    seams = []
    for half, y0, y1, z0, z1 in ((2.5, 0.6, 7.6, 0.0, 2.5), (2.2, 7.85, 14.0, -0.24, 2.3)):
        n = round((y1 - y0) / 1.15)
        for k in range(n + 1):
            y = y0 + 0.12 + (y1 - y0 - 0.24) * k / n
            for s in (-1, 1):  # the ribs, and a knee under each beam
                a, b = sorted((s * half, s * (half - 0.2)))
                c.m.box((a, y - 0.09, z0), (b, y + 0.09, z1), w['Z'], skip=('bottom', 'top'))
                c.m.strut((s * (half - 0.15), y, z1 - 0.65), (s * (half - 0.7), y, z1 - 0.08), 0.13, 0.14, w['Z'])
            if not (half > 2.4 and 4.0 < y < 5.6):
                c.m.box((-half, y - 0.09, z1 - 0.16), (half, y + 0.09, z1), w['X'], skip=('top',))
            if k < n:
                b = (y1 - y0 - 0.24) / n
                for s in (-1, 1):
                    if (k + (s > 0)) % 2 == 0:
                        zz, x = z0 + 1.25 + 0.15 * ((k * 7 + s) % 3), s * (half - 0.012)
                        quad(c, [(x, y + 0.14, zz), (x, y + b - 0.2, zz + 0.03), (x, y + b - 0.14, zz + 0.07), (x, y + 0.3, zz + 0.075)], sky(), (-s, 0, 0))
                        seams.append((s * (half - 0.5), y + b / 2, zz))
    for x, y, zz in seams[1::3]:
        c.light(x, y, zz, 4.0, day=True)
    for x, y, zz in seams:  # salt: where the seams let the spray in, and along the foot of the walls, nowhere else
        s = 1 if x > 0 else -1
        half = (2.5 if y < 7.7 else 2.2) - 0.009
        for _ in range(4):
            u, long, w_ = y + c.rnd.uniform(-0.3, 0.3), c.rnd.uniform(0.12, 0.42), c.rnd.uniform(0.012, 0.03)
            quad(c, [(s * half, u - w_, zz), (s * half, u + w_, zz), (s * half, u + w_ * 0.3, zz - long)], salt, (-s, 0, 0))
    for half, y0, y1, zz in ((2.5, 0.62, 7.58, 0.0), (2.2, 7.87, 13.98, 0.40)):
        for s in (-1, 1):
            u = y0
            while u < y1 - 0.2:
                e = min(y1, u + c.rnd.uniform(0.3, 0.8))
                x = s * (half - 0.0145)
                quad(c, [(x, u, zz), (x, e, zz), (x, e - 0.08, zz + c.rnd.uniform(0.02, 0.05)), (x, (u + e) / 2, zz + c.rnd.uniform(0.04, 0.09)), (x, u + 0.08, zz + c.rnd.uniform(0.02, 0.05))], salt, (-s, 0, 0))
                u = e + c.rnd.uniform(0.0, 0.35)
    quad(c, [(-2.2, 7.85, -0.13), (2.2, 7.85, -0.13), (2.2, 14.0, -0.13), (-2.2, 14.0, -0.13)], mat('pondWater'), (0, 0, 1))
    for s in (-1, 1):  # how high the water comes at high tide
        x = s * 2.188
        quad(c, [(x, 7.86, -0.13), (x, 13.99, -0.13), (x, 13.99, 0.42), (x, 7.86, 0.36)], wet, (-s, 0, 0))
    quad(c, [(-2.19, 13.988, -0.13), (2.19, 13.988, -0.13), (2.19, 13.988, 0.42), (-2.19, 13.988, 0.42)], wet, (0, -1, 0))
    for x, y, z0, a, s in ((-1.75, 6.75, 0, 6, 0.42), (-1.0, 6.9, 0, -8, 0.36), (-1.5, 6.8, 0.84, 14, 0.34), (1.45, 13.1, -0.24, 11, 0.45)):
        M = T(x, y, z0) @ turn(a)
        P.crate(c.m, (-s, -s, 0), (s, s, 2 * s), deck['X'], w['Z'], M=M)
        c.solid(M, (-s, -s, 0), (s, s, 2 * s))
    for x, y, a in ((1.95, 1.6, None), (1.95, 2.45, None), (1.5, 6.6, 75)):
        M = T(x, y, 0) if a is None else T(x, y, 0.38) @ turn(a) @ turn(90, 'X') @ T(0, 0, -0.47)
        P.barrel(c.m, deck['Z'], iron(), r=0.36, h=0.94, M=M)
        c.cols.append([x - 0.4, y - 0.4, 0, x + 0.4, y + 0.4, 0.9])
    for k, (x, y, a) in enumerate(((-1.75, 9.0, 0), (-1.8, 9.7, 0), (-1.4, 10.6, 84))):  # jars, one rolled over
        c.m.lathe([(0, 0), (0.17, 0), (0.27, 0.25), (0.25, 0.5), (0.12, 0.66), (0.16, 0.72), (0.1, 0.72), (0, 0.6)], mat('jar6f7f72' if k else 'jar8a5a3c'), n=9, M=T(x, y, -0.24 + (0.2 if a else 0)) @ turn(a, 'X') @ turn(30))
    c.cols.append([-2.1, 8.7, -0.24, -1.45, 10.0, 0.5])
    M = T(-1.85, 3.4, 0) @ turn(90)  # a sea chest, its lid stove in
    c.m.box((-0.5, -0.3, 0), (0.5, 0.3, 0.45), w['X'], M=M, skip=('bottom',))
    for q in (-0.36, 0.36):
        c.m.box((q - 0.04, -0.315, 0), (q + 0.04, 0.315, 0.465), iron(), M=M)
    c.m.box((-0.52, -0.32, 0), (0.5, 0.32, 0.07), w['X'], M=M @ T(0.05, 0.02, 0.45) @ turn(7, 'Y'))
    c.solid(M, (-0.5, -0.3, 0), (0.5, 0.3, 0.55))
    net = paint('Hammock', '#a8936a', True)  # a hammock still slung between two ribs
    pts = [(1.72 + 0.27 * s * abs(math.sin(math.pi * k / 6)) ** 0.6, 9.2 + 2.3 * k / 6, 1.35 - 0.55 * math.sin(math.pi * k / 6) + 0.1 * abs(s) * abs(math.sin(math.pi * k / 6)) ** 0.6) for k in range(7) for s in (-1, 0, 1)]
    for s in (1, -1):
        c.m.add([(x, y, zz + 0.006 * s) for x, y, zz in pts], [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(6) for j in (0, 1)], net, smooth=True, hint=(0, 0, s))
    for s in (-1, 1):  # its hems
        hem = [(x, y, zz + d) for x, y, zz in pts[1 + s::3] for d in (-0.006, 0.006)]
        c.m.add(hem, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(6)], net, smooth=False, hint=(s, 0, 0))
    c.cols.append([1.45, 9.4, 0.6, 2.0, 11.3, 1.3])
    c.m.lathe([(0.24, 0.02), (0.36, 0.02), (0.34, 0.12), (0.22, 0.12), (0.24, 0.02)], mat('flatb59a6a'), n=12, M=T(-0.9, 1.5, 0))


# -- Leviathan Coast ---------------------------------------------------------------------------------------------------------------------

@loose(ASH, ('blackIronSeam', '#2f3238'))
def jaw_cave(c):
    """Beneath the Great Jaw: the sea has hollowed the black rock round the roots of its teeth. Somebody slept here once, above the tide."""
    c.tunnel([(0, 0, 0), (0.4, 5, -0.6), (-1.5, 9.5, -1.5), (0.4, 13.2, -1.9)], 1.15, 2.45)
    c.chamber((0.6, 17.0, -1.9), 4.4, 3.9)
    c.shaft(-0.5, 18.6, 1.4, 8.5, 0.7)
    c.bowl(2.9, 18.3, -1.9, 1.7, 0.55)
    c.carve(P.flat('#4a4139', name='caveAshFloor'), rockwall('caveAsh', '#57504e', 0.22))
    c.mouth(1.15, 2.45, 7.5)
    c.daylight(0, 11)
    c.water(0, 0.14)
    z, bone, old, weed = -1.9, paint('Bone', '#cfc4a6', True), paint('BoneOld', '#a4987c', True), paint('Weed', '#4d5a3a')
    for x, y, r, far in ((-2.4, 15.6, 0.5, 1.0), (-2.6, 18.4, 0.44, 0.6), (0.6, 20.0, 0.55, 1.0), (3.4, 15.4, 0.42, 0.45), (1.5, 14.6, 0.3, 0.3)):  # the roots, some down to the floor
        top = c.roof(x, y, z)
        low = top - (top - z) * far
        if far == 1.0:
            c.m.lathe([(r * 0.55, z - 0.3), (r * 0.75, z + 0.7), (r, z + 1.9), (r * 1.15, top + 0.5)], bone, n=9, smooth=True, M=T(x, y, 0))
            c.m.lathe([(r * 0.62, z - 0.1), (r * 0.79, z + 0.55)], old, n=9, smooth=True, M=T(x, y, 0))
            c.cols.append([x - r * 0.7, y - r * 0.7, z, x + r * 0.7, y + r * 0.7, z + 2.2])
        else:
            c.m.lathe([(0, low), (r * 0.4, low + 0.25), (r * 0.85, (low + top) / 2), (r * 1.1, top + 0.5)], bone, n=8, smooth=True, M=T(x, y, 0))
    for x, y, s in ((1.6, 16.9, 0.2), (3.9, 16.6, 0.26), (1.4, 19.0, 0.22)):
        P.ball(c.m, (x, y, z), s * 1.5, weed, n=7, rings=3, squash=(1.3, 0.9, 0.18))
    c.m.box((-2.2, 16.45, z), (-1.1, 17.45, z + 0.05), mat('straw'))  # the mat, a bowl, a lamp gone out, a net drawn up out of the wet
    c.m.lathe([(0, 0), (0.05, 0), (0.1, 0.06), (0.085, 0.06), (0, 0.02)], mat('jar8a5a3c'), n=9, M=T(-0.85, 16.6, z))
    c.m.lathe([(0, 0), (0.07, 0), (0.12, 0.05), (0.1, 0.05), (0, 0.03)], mat('jar8a5a3c'), n=9, M=T(-0.8, 17.1, z))
    for k in range(5):
        P.ball(c.m, (-1.9 + 0.22 * k, 17.95 + 0.1 * (k % 2), z + 0.06), 0.19, paint('Net', '#6f6a52', True), n=6, rings=3, squash=(1, 1.1, 0.55))
    for k in range(7):  # shells laid in a line where the highest water comes
        c.m.lathe([(0.05, 0), (0.035, 0.03), (0, 0.045)], paint('Shell', ('#d9cbb0', '#c9a994', '#b8b2a4')[k % 3]), n=6, smooth=False,
                  M=T(0.7 + 0.16 * k, 15.8 + 0.02 * k * (6 - k), z + 0.01) @ turn(50 * k) @ Matrix.Diagonal((1.3, 0.9, 1, 1)))
    c.light(-1.4, 16.4, z + 1.5, 6.5, day=True)
    c.light(-0.6, 8.0, -0.2, 5.0, day=True)
    c.spot('meditate', I, -1.65, 16.95, -90, z=z + 0.05)
    c.spikes(5, (0.4, 16.8, z, 3.4), 0.5, up=0)


# -- the ways in --------------------------------------------------------------------------------------------------------------------------

def rock_mouth(m, rnd, rock, wet, floor, moss=False):
    """A low way into rock, a man high and not two wide. The same hole as fallMouth, so the same numbers send one in: (-2.4, 0.6)."""
    g, high, n, rings = 0.85, 2.25, 8, []
    for y, k in ((-0.35, 1.12), (0.5, 1.0), (1.5, 0.98), (2.5, 0.92), (3.3, 0.86)):
        rings.append([Vector((-g * k * math.copysign(abs(math.cos(a)) ** 0.6, math.cos(a)) * (rnd.uniform(0.93, 1.08) if 0 < i < n else 1), y,
                              high * k * math.sin(a) ** 0.7 * rnd.uniform(0.95, 1.05) if 0 < i < n else -0.1)) for i, a in enumerate(math.pi * q / n for q in range(n + 1))])
    for j in range(4):
        m.add(rings[j] + rings[j + 1], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], (wet, places._dark(1), places._dark(2), places._dark(3))[j], smooth=False, hint=lambda c: Vector((-c.x, 0, 0.9 - c.z)))
    m.add(rings[4], [tuple(range(n + 1))], places._dark(3), smooth=False, hint=(0, -1, 0))
    m.add([(-1.0, -1.1, 0.03), (1.0, -1.1, 0.03), (0.85, 3.3, 0.03), (-0.85, 3.3, 0.03)], [(0, 1, 2, 3)], floor, smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):
        for x, y, z, half in ((1.75, 0.8, 1.0, (0.85, 1.15, 1.75)), (2.65, 1.5, 1.3, (0.8, 1.2, 2.2)), (1.7, 2.6, 1.3, (0.8, 1.2, 1.9))):
            places._block(m, rnd, (s * x, y, z), half, rock)
    for at, half, k in (((-0.75, 0.75, high + 0.75), (1.35, 1.05, 0.75), 7), ((0.95, 0.9, high + 0.8), (1.25, 1.1, 0.8), 7), ((0.1, 2.3, high + 0.95), (2.0, 1.4, 0.95), 7), ((0, 3.75, 1.2), (2.1, 0.75, 2.0), 8),
                        ((-1.5, 3.5, 1.1), (1.0, 0.8, 1.9), 7), ((1.5, 3.5, 1.1), (1.0, 0.8, 1.9), 7)):
        places._block(m, rnd, at, half, rock, k)
    for x, y, s in ((-1.25, -0.75, 0.32), (1.35, -0.85, 0.4), (-1.75, -1.0, 0.25), (0.98, -1.2, 0.18)):
        lump(m, rnd, (x, y, 0), (s, s * 0.85, s * 0.75), wet)
    if moss:
        for x, y, z, r in ((-1.05, -0.2, 1.55, 0.2), (1.1, -0.25, 1.1, 0.24), (0.35, -0.25, high + 0.35, 0.22)):
            P.ball(m, (x, y, z), r, paint('Moss', MOSS), n=7, rings=4, squash=(1.3, 0.7, 0.6))


def mouth_black(m, rnd):
    rock_mouth(m, rnd, paint('Ash', '#625a56', True), paint('AshDark', '#4a4340', True), paint('AshFloor', '#4a4139'))


def hatch(m, rnd):
    """The hatch in the customs house's floor: a boarded lid thrown back, a dark square and the head of a ladder."""
    w, brown, dark = P.timber(P.WOOD_DARK), P.timber(P.WOOD), paint('Pit', '#1d1916')
    m.add([(-0.5, -0.5, 0.012), (0.5, -0.5, 0.012), (0.5, 0.5, 0.012), (-0.5, 0.5, 0.012)], [(0, 1, 2, 3)], dark, smooth=False, hint=(0, 0, 1))
    for lo, hi in (((-0.6, -0.6), (0.6, -0.5)), ((-0.6, 0.5), (0.6, 0.6)), ((-0.6, -0.5), (-0.5, 0.5)), ((0.5, -0.5), (0.6, 0.5))):
        m.box((*lo, 0), (*hi, 0.06), w['X'], skip=('bottom',))
    lid = T(0, 0.6, 0.05) @ turn(76, 'X')
    for k in range(4):
        m.box((-0.5 + 0.25 * k + 0.006, 0, -0.025), (-0.25 + 0.25 * k - 0.006, 1.0, 0.025), brown['Z'], M=lid)
    for y in (0.2, 0.75):
        m.box((-0.48, y, 0.025), (0.48, y + 0.09, 0.055), w['X'], M=lid)
    for x in (-0.3, 0.3):
        m.box((x - 0.035, -0.46, 0.0), (x + 0.035, -0.4, 0.42), w['Z'])
    m.box((-0.3, -0.455, 0.24), (0.3, -0.405, 0.29), brown['X'])


def hull_door(m, rnd):
    """A hole stove in a ship's side, man-high, set against a wreck's hull: broken planks round the dark, weed on the lowest."""
    w, plank, dark = P.timber('#50361f'), P.timber('#6a4a2e'), paint('Pit', '#1d1916')
    m.add([(-1.4, 0.24, -0.1), (1.4, 0.24, -0.1), (1.4, 0.24, 2.5), (-1.4, 0.24, 2.5)], [(0, 1, 2, 3)], dark, smooth=False, hint=(0, -1, 0))
    for k in range(9):  # the strakes, each broken off where the hole begins
        z = -0.3 + 0.34 * k
        lean = 0.12 * (z / 2.7) ** 2
        for s in (-1, 1):
            t = max(0.0, min(1.0, z / 2.4))
            inner = 0.0 if z > 2.2 else 0.95 - 0.55 * max(0, t - 0.55) / 0.45 + rnd.uniform(-0.12, 0.14)
            a, b = sorted((s * inner, s * 1.75))
            m.box((a, -0.04 - lean, z), (b, 0.06 - lean, z + 0.325), plank['X'])
            if inner > 0.1:
                m.add([(s * inner, -0.045 - lean, z + 0.03), (s * inner, -0.045 - lean, z + 0.3), (s * (inner - rnd.uniform(0.12, 0.3)), -0.045 - lean, z + rnd.uniform(0.08, 0.25))], [(0, 1, 2), (0, 2, 1)], plank['X'], smooth=False)
    for x in (-1.5, 1.5):
        m.box((x - 0.1, 0.06, -0.3), (x + 0.1, 0.3, 2.75), w['Z'], skip=('bottom',))
    m.box((-1.75, 0.06, 2.45), (1.75, 0.28, 2.7), w['X'])
    for x, z, r in ((-1.3, 0.0, 0.2), (1.2, 0.12, 0.24), (-0.3, -0.05, 0.18), (1.55, 0.5, 0.14)):
        P.ball(m, (x, -0.1, z), r, paint('Weed', '#4d5a3a'), n=6, rings=3, squash=(1.4, 0.35, 0.7))


for key, plan in {'coldFurnace': cold_furnace, 'customs': customs, 'wreckHold': wreck_hold, 'jawCave': jaw_cave}.items():
    caverns.PLANS[key] = plan
_ROCK = [((-2.6, -0.1, -0.1), (-0.95, 3.6, 3.0)), ((0.95, -0.1, -0.1), (2.6, 3.6, 3.0)), ((-0.95, 3.2, -0.1), (0.95, 4.4, 3.0)), ((-0.95, 0.0, 2.3), (0.95, 3.2, 3.8))]
_SMALL = [('mouthFurnace', mouth_black, 7.4, 9.8, _ROCK), ('mouthJaw', mouth_black, 7.4, 9.8, _ROCK),
          ('hatchCustoms', hatch, 1.3, 2.0, [((-0.6, 0.5, 0), (0.6, 0.85, 1.0))]), ('hullDoor', hull_door, 3.6, 1.2, [((-1.75, -0.15, -0.3), (-0.95, 0.3, 2.7)), ((0.95, -0.15, -0.3), (1.75, 0.3, 2.7))])]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['delves'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = []
PROPS = [(name, w, d, {'prop': 'delves'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
CAVERNS = [('cavernColdFurnace', 10.0, 10.0, {'cavern': 'coldFurnace', 'rough': 0.3}), ('cavernCustoms', 10.0, 10.0, {'cavern': 'customs'}),
           ('cavernWreckHold', 10.0, 10.0, {'cavern': 'wreckHold'}), ('cavernJaw', 10.0, 10.0, {'cavern': 'jawCave', 'rough': 0.34})]
