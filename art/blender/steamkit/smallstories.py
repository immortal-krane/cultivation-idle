"""Small things for the small stories (docs/world-plan/finish/SMALL-STORIES-PROPS.md on steam-lore): what one finds and looks at. The game loads each by
its name and sets it on the ground, so no land is built again for them. Feet at 0, front at -y. Writing is strokes that spell nothing.

    blender --background --factory-startup --python art/blender/steamkit/build.py -- --set smallstories
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import kits
import parts as P
import wayside

UP = Vector((0, 0, 1))
STONE, PALE, SOOT, WOOD, OLD = '#8b887f', '#b3ad9c', '#2b2826', '#75614a', '#5b4a3a'


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def turn(deg, axis='Z'):
    return Matrix.Rotation(math.radians(deg), 4, axis)


def paint(hexcol, bands=False):
    """A plain colour: `dot` gives it the smallest square of the sheet, and only what shows its brushwork (`bands`) takes more."""
    return P.flat(hexcol, name=('ss' if bands else 'dotss') + hexcol.lstrip('#'), bands=bands)


def quad(m, pts, stuff, look, M=None):
    m.add([tuple(p) for p in pts], [tuple(range(len(pts)))], stuff, smooth=False, hint=look, **({'M': M} if M is not None else {}))


def both(m, pts, faces, stuff):
    """A thin sheet seen from both sides. Two sheets: the kit drops a second face on the same corners."""
    v = [Vector(p) for p in pts]
    n = sum(((v[f[1]] - v[f[0]]).cross(v[f[2]] - v[f[0]]) for f in faces), Vector((0, 0, 0)))
    for look in (n, -n):
        m.add([tuple(p) for p in v], faces, stuff, smooth=False, hint=tuple(look))


def rock(m, rnd, x, y, z, r, stuff, flat=0.7):
    C._rock(m, rnd, (x, y, z + r * flat * 0.4), (r, r * rnd.uniform(0.75, 1.0), r * flat), stuff)


def tube(m, pts, r, stuff, n=5):
    m.tube([(Vector(p), r) for p in pts], stuff, n=n, cap_start=True, cap_end=True)


def ring(r, z, n=24, a0=0, a1=360, y=0, x=0):
    return [(x + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * k / n)), z) for k in range(n + 1)]


def disc(m, r, z, stuff, n=16, x=0, y=0, wob=0.0, rnd=None):
    pts = [(x + r * (1 + (rnd.uniform(-wob, wob) if rnd else 0)) * math.cos(math.tau * k / n), y + r * (1 + (rnd.uniform(-wob, wob) if rnd else 0)) * math.sin(math.tau * k / n), z) for k in range(n)]
    quad(m, pts, stuff, (0, 0, 1))


def write(m, rnd, x0, x1, z0, z1, rows, ink, M, tall=None):
    """Strokes like writing on the plane y = 0 of M, looking to -y."""
    gap = (z1 - z0) / rows
    h = tall or gap * 0.62
    for q in range(rows):
        x, z = x0, z1 - gap * (q + 0.8)
        end = x1 - (rnd.uniform(0, 0.35) * (x1 - x0) if q else 0)
        while x + h * 0.7 < end:
            for _ in range(3):
                u, v, w = x + rnd.uniform(0, h * 0.5), z + rnd.uniform(0, h * 0.75), h * 0.13
                box = (u, v, u + h * rnd.uniform(0.3, 0.55), v + w) if rnd.random() < 0.55 else (u, v, u + w, v + h * rnd.uniform(0.3, 0.55))
                quad(m, [(box[0], 0, box[1]), (box[2], 0, box[1]), (box[2], 0, box[3]), (box[0], 0, box[3])], ink, (0, -1, 0), M)
            x += h * 1.05


def fives(m, x0, z0, h, groups, last, chalk, M, step=0.07, per_row=5):
    """Strokes counted in fives, the last group with `last` of them."""
    for g in range(groups):
        ox, oz = x0 + (g % per_row) * step * 5.6, z0 - (g // per_row) * h * 1.5
        k_ = last if g == groups - 1 else 5
        for k in range(min(4, k_)):
            quad(m, [(ox + k * step, 0, oz), (ox + k * step + 0.016, 0, oz), (ox + k * step + 0.022, 0, oz + h), (ox + k * step + 0.006, 0, oz + h)], chalk, (0, -1, 0), M)
        if k_ == 5:
            quad(m, [(ox - 0.03, -0.001, oz + h * 0.2), (ox - 0.03, -0.001, oz + h * 0.32), (ox + step * 3.6, -0.001, oz + h * 0.85), (ox + step * 3.6, -0.001, oz + h * 0.73)], chalk, (0, -1, 0), M)


def post(m, h, w=0.13, hexcol=OLD, M=None):
    m.taper((0, 0), -0.3, h, (w, w), (w * 0.88, w * 0.88), P.timber(hexcol)['Z'], **({'M': M} if M is not None else {}))


# -- numbers 2 to 39 ------------------------------------------------------------------------------------------------------------------------

def sill_prints(m, rnd):
    wall, wood, red = paint('#b98f6c', True), P.timber(WOOD), paint('#a8322a')
    m.box((-0.7, 0.0, -0.2), (0.7, 0.24, 0.98), wall)
    m.box((-0.78, -0.2, 0.98), (0.78, 0.26, 1.05), wood['X'])
    for k in range(6):  # a bird went along it and back
        x, y, a = -0.52 + 0.2 * k, -0.06 + 0.06 * (k % 2), math.radians(90 if k < 5 else 200)
        for b, ln in ((-0.5, 0.045), (0, 0.055), (0.5, 0.045), (math.pi, 0.035)):
            d = Vector((math.sin(a + b), math.cos(a + b), 0))
            s = Vector((-d.y, d.x, 0)) * 0.006
            p = Vector((x, y, 1.053))
            quad(m, [p - s, p + s, p + d * ln + s, p + d * ln - s], red, (0, 0, 1))


def magpie_nest(m, rnd):
    stick, dark, mud, red = P.flat('#6b543c', name='ssStick'), P.flat('#4a3a2b', name='ssStickDark'), paint('#7c6650'), paint('#a8322a')
    m.lathe([(0.0, 0.04), (0.3, 0.06), (0.36, 0.2), (0.27, 0.24), (0.2, 0.13), (0, 0.11)], mud, n=12, smooth=False)
    for k in range(64):
        a, z = rnd.uniform(0, math.tau), rnd.uniform(0.02, 0.26)
        r, lean = 0.26 + 0.12 * math.sin(math.pi * min(1, z / 0.28)), rnd.uniform(-0.12, 0.12)
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        ln = rnd.uniform(0.16, 0.32)
        tube(m, [d * r - s * ln + UP * (z - lean), d * (r + 0.02) + s * ln + UP * (z + lean)], 0.008, stick if k % 3 else dark, n=3)
    for x, y, a in ((-0.06, 0.02, 20), (0.07, 0.06, 65), (0.02, -0.08, -15)):
        m.box((-0.026, -0.026, 0.11), (0.026, 0.026, 0.19), red, M=T(x, y) @ turn(a) @ turn(14, 'X'))


def gate_board(m, rnd, ledge=False):
    wood, ink = P.timber('#7d6f5c'), paint('#3b332b')
    post(m, 1.12, 0.1)
    M = T(0, -0.07, 0.98) @ turn(-4, 'Y')
    m.box((-0.3, 0, -0.2), (0.3, 0.035, 0.24), wood['X'], M=M)
    write(m, rnd, -0.24, 0.26, -0.15, 0.19, 3, ink, M @ T(0, -0.002), 0.075)
    m.box((-0.33, -0.05, 0.24), (0.33, 0.09, 0.275), P.timber(OLD)['X'], M=M)
    if not ledge:
        return
    stone = paint(STONE, True)
    m.box((-0.35, -0.5, 0.3), (0.35, -0.12, 0.38), stone)
    for x in (-0.24, 0.24):
        m.box((x - 0.08, -0.42, -0.2), (x + 0.08, -0.16, 0.3), stone)
    m.lathe([(0, 0.05), (0.03, 0.05), (0.03, 0.03), (0.11, 0.012), (0.12, 0)], paint('#8f5a3c'), n=10, M=T(-0.2, -0.3, 0.38))  # a pot lid
    shoe = paint('#a8322a')
    m.taper((0, 0), 0, 0.03, (0.08, 0.22), (0.07, 0.2), shoe, M=T(0.02, -0.32, 0.38) @ turn(28))
    m.taper((0, 0.05), 0.03, 0.065, (0.07, 0.11), (0.05, 0.08), shoe, M=T(0.02, -0.32, 0.38) @ turn(28))
    quad(m, [(0.14, -0.4, 0.384), (0.27, -0.38, 0.384), (0.25, -0.27, 0.386), (0.2, -0.29, 0.386), (0.16, -0.24, 0.384)], paint('#e3d9bd'), (0, 0, 1))


def tea_jar(m, rnd):
    clay, tea = paint('#6e4a34', True), paint('#3c4a2b')
    m.lathe([(0, 0), (0.15, 0), (0.23, 0.16), (0.24, 0.3), (0.17, 0.46), (0.13, 0.5), (0.145, 0.55), (0.12, 0.55), (0.11, 0.48)], clay, n=14)
    m.lathe([(0.12, 0.485), (0, 0.51)], tea, n=10, smooth=False, hint=(0, 0, 1))
    M = T(0.18, -0.25, 0.145) @ turn(20) @ turn(-112, 'X')  # the lid leans on it, its inside to the front, with a line on it
    write(m, rnd, -0.09, 0.1, -0.055, 0.065, 3, paint('#e2d6b6'), M @ turn(90, 'X') @ T(0, -0.015), 0.026)
    m.lathe([(0, 0.03), (0.13, 0.02), (0.155, 0), (0.13, -0.012), (0, -0.004)], clay, n=12, M=M)


def bowl_turned(m, rnd):
    m.lathe([(0.08, 0), (0.074, 0.035), (0.045, 0.062), (0.038, 0.062), (0.036, 0.074), (0.026, 0.074), (0.024, 0.064), (0, 0.064)], paint('#cfc5ab'), n=14)


def strokes_wall(m, rnd):
    slab, chalk = paint('#8a7a63', True), paint('#d9cfb8')
    edge = [(-0.5, 0.02), (-0.46, 0.5), (-0.2, 0.68), (0.2, 0.7), (0.47, 0.56), (0.5, 0.1), (0.25, 0), (-0.28, -0.02)]
    k = len(edge)
    m.add([(x, -0.02, z) for x, z in edge] + [(x * 1.06, 0.05, z * 1.04 - 0.01) for x, z in edge], [tuple(range(k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], slab, smooth=False, hint=lambda c: Vector((c.x, -0.4, c.z - 0.35)))
    fives(m, -0.36, 0.46, 0.13, 7, 4, chalk, T(0, -0.022), 0.035, 3)


def chalk_wall(m, rnd):
    wall, tile, wood, chalk = paint('#c2b59b', True), P.flat('#4d5250', name='ssTile', bands=True), P.timber(OLD), paint('#f0ead8')
    m.box((-1.0, 0.0, -0.3), (1.0, 0.26, 1.75), wall)
    m.box((-1.03, -0.03, -0.3), (1.03, 0.29, 0.22), P.stone(0.5, 0.18, hexcol=STONE))
    for s in (-1, 1):  # its own small eave
        y0, y1 = 0.13, 0.13 + s * 0.4
        m.add([(-1.12, y0, 2.0), (1.12, y0, 2.0), (1.12, y1, 1.76), (-1.12, y1, 1.76), (-1.12, y0, 1.93), (1.12, y0, 1.93), (1.12, y1, 1.7), (-1.12, y1, 1.7)],
              [(0, 1, 2, 3), (4, 5, 6, 7), (3, 2, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5)], tile, smooth=False)
        for k in range(12):
            x = -1.07 + 2.14 * k / 11
            m.strut((x, y0, 2.015), (x, y1, 1.775), 0.05, 0.035, tile)
    m.box((-1.14, 0.07, 1.98), (1.14, 0.19, 2.08), tile)
    F = T(0, -0.003)
    for k in range(12):
        x = -0.78 + 0.075 * k + (0.03 if k > 5 else 0)
        quad(m, [(x, 0, 1.12), (x + 0.018, 0, 1.12), (x + 0.028, 0, 1.36), (x + 0.008, 0, 1.36)], chalk, (0, -1, 0), F)
    S = F @ T(0.5, 0, 0.98) @ turn(-32, 'Y')  # a child's sword
    for a, b, c, d in ((-0.014, -0.3, 0.014, 0.42), (-0.12, -0.12, 0.12, -0.09), (-0.03, -0.34, 0.03, -0.3)):
        quad(m, [(a, 0, b), (c, 0, b), (c, 0, d), (a, 0, d)], chalk, (0, -1, 0), S)
    for x0, z0, x1, z1 in ((0.1, 0.3, 0.0, 0.14), (0.062, 0.235, 0.062, 0.0), (0.12, 0.2, 0.36, 0.215), (0.28, 0.3, 0.28, 0.015), (0.28, 0.015, 0.235, 0.04), (0.165, 0.14, 0.2, 0.095)):
        p, q = Vector((x0 - 0.62, 0, z0 + 0.56)), Vector((x1 - 0.62, 0, z1 + 0.56))  # the word 'paid', in a yard boy's hand
        s = (q - p).normalized().cross(Vector((0, 1, 0))) * 0.012
        quad(m, [p - s, q - s, q + s, p + s], chalk, (0, -1, 0), F)


def ferry_post(m, rnd):
    wood, rope, bronze = P.timber(OLD), paint('#a68d5e'), paint('#8a6a34')
    m.lathe([(0.13, -0.5), (0.12, 1.7), (0.09, 1.8), (0, 1.82)], wood['Z'], n=9)
    m.box((-0.03, -0.44, 1.56), (0.03, 0.1, 1.62), wood['Y'])
    m.lathe([(0, 0.17), (0.04, 0.16), (0.06, 0.05), (0.085, 0), (0.07, 0.0), (0, 0.1)], bronze, n=10, M=T(0, -0.38, 1.36))
    tube(m, [(0, -0.38, 1.53), (0, -0.38, 1.57)], 0.008, rope, 3)
    for k, z in enumerate((0.62, 0.8, 0.98)):
        for q in range(2):
            tube(m, ring(0.142, z + 0.034 * q, 10), 0.018, rope, 4)
        a = math.radians((-125, -60, 20)[k])
        d = Vector((math.cos(a), math.sin(a), 0))
        if k == 0:  # the one that is untied: it lies on the ground
            tube(m, [d * 0.15 + UP * z, d * 0.22 + UP * 0.3, d * 0.34 + UP * 0.03, d * 0.6 + Vector((0.12, 0, 0.02)), d * 0.8 + Vector((0.02, 0.05, 0.02))], 0.018, rope)
        else:  # cut or torn: a short end with a tuft
            tube(m, [d * 0.15 + UP * z, d * 0.2 + UP * (z - 0.14), d * 0.19 + UP * (z - 0.3)], 0.018, rope)
            for b in (-0.03, 0, 0.03):
                tube(m, [d * 0.19 + UP * (z - 0.29), d * (0.2 + abs(b)) + Vector((b, b, z - 0.37))], 0.007, rope, 3)


def flour_sack(m, rnd):
    cloth, tie = paint('#cbbd9c', True), paint('#8a6f45')
    n, rows, v = 16, ((0.8, 0.0), (1.0, 0.05), (1.06, 0.16), (1.0, 0.29), (0.86, 0.39), (0.55, 0.455), (0.2, 0.49), (0.17, 0.51), (0.3, 0.55), (0.42, 0.6)), []
    for j, (q, z) in enumerate(rows):
        for k in range(n):
            c, s = math.cos(math.tau * k / n), math.sin(math.tau * k / n)
            sq = 0.55 if j < 5 else 1.0  # filled: nearly square; gathered: round, in folds
            fold = 1 + (0.16 if j > 4 else 0.02) * (1 if k % 2 else -1)
            v.append((0.235 * q * fold * math.copysign(abs(c) ** sq, c) + 0.05 * z, 0.165 * q * fold * math.copysign(abs(s) ** sq, s) + 0.06 * z * z, z + (0.03 * (k % 2) if j == 9 else 0) - (0.02 * abs(c) if j == 4 else 0)))
    sides = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(rows) - 1) for k in range(n)]
    m.add(v, sides, cloth, smooth=False, hint=lambda c: Vector((c.x, c.y, 0.25 if 0.36 < c.z < 0.5 else 0)))
    m.add(v[-n:] + [(0.03, 0.02, 0.52)], [(k, (k + 1) % n, n) for k in range(n)], cloth, smooth=False, hint=(0, 0, 1))
    tube(m, [(0.05 * math.cos(math.tau * k / 8) + 0.025, 0.036 * math.sin(math.tau * k / 8) + 0.015, 0.5) for k in range(9)], 0.013, tie, 4)
    tube(m, [(0.02, -0.02, 0.5), (0.05, -0.12, 0.47), (0.06, -0.16, 0.38)], 0.008, tie, 4)
    P.ball(m, (0.04, -0.21, 0.01), 0.07, paint('#ece5d3'), n=8, rings=4, squash=(1.4, 1, 0.14))


def scarecrow_hat(m, rnd):
    """The big scarecrow of the kit with a farmer's felt hat pulled over its own."""
    import twolands  # noqa: F401  registers it
    kits.PROPS['dustSmall'](m, {'name': 'scarecrowBig', 'thing': 'scarecrow'})
    top = max((v.co for v in m.bm.verts if abs(v.co.x) < 0.7 and abs(v.co.y) < 0.7), key=lambda p: p.z)
    felt, band = paint('#4e4a55'), paint('#a8322a')
    M = T(top.x, top.y, top.z - 0.3) @ turn(9, 'Y')
    m.lathe([(0.52, -0.05), (0.5, 0.0), (0.27, 0.06), (0.25, 0.3), (0.17, 0.4), (0, 0.42)], felt, n=14, M=M)
    m.lathe([(0.275, 0.07), (0.268, 0.14)], band, n=14, M=M, smooth=False)


def straws(m, rnd, x, y, z, r, n, stuff):
    for k in range(n):
        a, q, b = rnd.uniform(0, math.tau), r * math.sqrt(rnd.random()), rnd.uniform(0, math.pi)
        p, d = Vector((x + q * math.cos(a), y + q * math.sin(a) * 0.6, z + rnd.uniform(0.004, 0.03))), Vector((math.cos(b), math.sin(b), rnd.uniform(-0.1, 0.1))) * rnd.uniform(0.07, 0.15)
        s = Vector((-d.y, d.x, 0)).normalized() * 0.006
        quad(m, [p - d - s, p + d - s, p + d + s, p - d + s], stuff[k % len(stuff)], (0, 0, 1))


def straw_step(m, rnd):
    """A handful of straw to lie on a doorstep that stands."""
    looks = (paint('#c9ab5f'), paint('#b0914a'))
    straws(m, rnd, 0, 0, 0.004, 0.26, 40, looks)
    straws(m, rnd, 0.03, 0.01, 0.022, 0.13, 26, looks)


def dry_traps(m, rnd):
    import oddments
    wood, cord = P.timber('#8a785e'), paint('#6a5638')
    for k, x in enumerate((-1.3, 0.05, 1.25)):
        m.strut((x, 0.05, -0.3), (x + (0.05, -0.04, 0.03)[k], 0.05, 1.6), 0.07, 0.07, wood['Z'])
        start = len(m.bm.verts)
        oddments.eel_trap(m, rnd)
        m.bm.verts.ensure_lookup_table()
        M = T(x + 0.28, -0.1, 0.72 + 0.09 * k) @ turn(8 * (k - 1)) @ turn(-90 + 9 * k, 'Y')  # hung by its narrow end
        for v in list(m.bm.verts)[start:]:
            v.co = M @ Vector(v.co)
        tube(m, [(x + 0.02, 0.0, 1.52), (x + 0.12, -0.06, 1.5), (x + 0.05, -0.1, 1.34 + 0.09 * k)], 0.012, cord, 4)


def book(m, rnd, w, d, cover, pages, M):
    page, ink = paint(pages), paint('#4a3f33')
    m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, 0.006), paint(cover), M=M)
    for s in (-1, 1):
        m.add([M @ Vector(p) for p in ((0, -d * 0.47, 0.012), (s * w * 0.2, -d * 0.47, 0.024), (s * w * 0.48, -d * 0.47, 0.01), (s * w * 0.48, d * 0.47, 0.01), (s * w * 0.2, d * 0.47, 0.024), (0, d * 0.47, 0.012))], [(0, 1, 4, 5), (1, 2, 3, 4)], page, smooth=False, hint=(0, 0, 1))
        for q in range(5):
            x = s * w * (0.2 + 0.05 * q)
            quad(m, [(x, -d * 0.36, 0.0262 - 0.0024 * q), (x + 0.005, -d * 0.36, 0.0262 - 0.0024 * q), (x + 0.005, d * rnd.uniform(0.1, 0.38), 0.0262 - 0.0024 * q), (x, d * 0.3, 0.0262 - 0.0024 * q)], ink, (0, 0, 1), M)


def thin_ledger(m, rnd):
    quad(m, [(-0.24, -0.17, 0.002), (0.22, -0.19, 0.003), (0.25, 0.16, 0.002), (-0.21, 0.19, 0.003)], paint('#3c4038'), (0, 0, 1))
    book(m, rnd, 0.3, 0.2, '#5a3b2c', '#e2d6b6', T(0, 0, 0.005) @ turn(7))


def hat_on_peg(m, rnd):
    black, gold = paint('#24222a'), paint('#b08a3c')
    m.box((-0.12, 0.0, -0.12), (0.12, 0.03, 0.14), P.timber(WOOD)['Z'])
    tube(m, [(0, 0.0, 0.04), (0, -0.1, 0.05), (0.015, -0.14, 0.1)], 0.012, paint('#4b4a4c'), 5)
    M = T(0, -0.12, 0.0) @ turn(-14, 'X')
    m.lathe([(0.115, -0.06), (0.12, 0.02), (0.1, 0.05), (0.095, 0.1), (0.05, 0.135), (0, 0.14)], black, n=14, M=M)
    m.lathe([(0.121, -0.055), (0.123, -0.03)], gold, n=14, M=M, smooth=False)
    for s in (-1, 1):  # the two wings of an official's hat
        both(m, [M @ Vector(p) for p in ((s * 0.1, -0.02, -0.02), (s * 0.27, -0.03, -0.045), (s * 0.3, -0.03, 0.0), (s * 0.27, -0.03, 0.03), (s * 0.1, -0.02, 0.02))], [(0, 1, 2, 3, 4)], black)


def belt_folded(m, rnd):
    m.taper((0, 0), -0.1, 0.5, (0.74, 0.6), (0.66, 0.5), paint(STONE, True))
    cloth, jade, gold = paint('#7a2c28'), paint('#6fa08a'), paint('#b08a3c')
    for k, (w, y) in enumerate(((0.44, 0.0), (0.4, 0.012), (0.42, -0.006))):
        m.box((-w / 2, y - 0.045, 0.5 + 0.018 * k), (w / 2, y + 0.045, 0.516 + 0.018 * k), cloth)
    for x in (-0.13, 0.13):
        m.box((x - 0.03, -0.036, 0.552), (x + 0.03, 0.03, 0.562), jade)
    m.box((-0.05, -0.05, 0.552), (0.05, 0.046, 0.566), gold)
    m.box((-0.026, -0.026, 0.566), (0.026, 0.022, 0.572), jade)


def worn_grass(m, rnd):
    """A trodden track, flat; it goes off to -y."""
    earth, dry = paint('#8a7a58', True), paint('#9c9160', True)
    for wide, z, stuff in ((0.46, 0.006, dry), (0.27, 0.012, earth)):
        n, left, right = 14, [], []
        for k in range(n + 1):
            y, x = 3.0 - 6.0 * k / n, 0.2 * math.sin(k * 0.55)
            w = wide * (0.55 + 0.45 * math.sin(math.pi * min(1, (k + 1.2) / n))) * rnd.uniform(0.85, 1.12)
            left.append((x - w, y, z)), right.append((x + w, y, z))
        m.add(left + right, [(k, k + 1, n + 2 + k, n + 1 + k) for k in range(n)], stuff, smooth=False, hint=(0, 0, 1))


def furnace_shard(m, rnd):
    clay, glaze, broken = paint('#7a4c38', True), paint('#2f5a56'), paint('#a8735a')
    n, R, r, M = 7, 0.95, 0.83, T(0, 0.75, -0.05) @ turn(-14, 'X')
    at = lambda q, a, z: (q * math.sin(a), -q * math.cos(a), z)
    a_ = [-0.62 + 1.24 * k / n for k in range(n + 1)]
    top = [0.45, 0.62, 0.78, 0.74, 0.82, 0.66, 0.52, 0.36]
    v = [at(R, a, 0) for a in a_] + [at(R, a, t) for a, t in zip(a_, top)] + [at(r, a, 0) for a in a_] + [at(r, a, t - 0.03) for a, t in zip(a_, top)]
    q = n + 1
    m.add(v, [(k, k + 1, q + k + 1, q + k) for k in range(n)], clay, smooth=False, M=M, hint=lambda c: Vector((c.x, c.y - 0.75, 0)))
    m.add(v, [(2 * q + k, 2 * q + k + 1, 3 * q + k + 1, 3 * q + k) for k in range(n)], glaze, smooth=False, M=M, hint=lambda c: Vector((-c.x, 0.75 - c.y, 0)))
    m.add(v, [(q + k, q + k + 1, 3 * q + k + 1, 3 * q + k) for k in range(n)], broken, smooth=False, M=M, hint=(0, 0, 1))
    m.add(v, [(0, q, 3 * q, 2 * q)], broken, smooth=False, M=M, hint=(-1, 0, 0))
    m.add(v, [(n, q + n, 3 * q + n, 2 * q + n)], broken, smooth=False, M=M, hint=(1, 0, 0))
    for x, y, s in ((-0.5, -0.45, 0.1), (0.4, -0.5, 0.13), (0.62, -0.2, 0.08)):
        rock(m, rnd, x, y, 0, s, clay, 0.5)


def vent_hole(m, rnd):
    stone, dark = paint('#6b6560', True), P.flat('#120f0e', name='ssPit')
    n = 13
    for k in range(n):
        a0, a1 = math.tau * k / n + 0.02, math.tau * (k + 1) / n - 0.02
        z = 0.25 + rnd.uniform(-0.04, 0.02)
        v = [(q * math.cos(a), q * math.sin(a), h) for h in (-0.15, z) for q, a in ((0.36, a0), (0.55, a0), (0.55, a1), (0.36, a1))]
        m.add(v, [(4, 5, 6, 7), (1, 2, 6, 5), (3, 0, 4, 7), (0, 1, 5, 4), (2, 3, 7, 6)], stone, smooth=False)
    disc(m, 0.38, 0.03, dark, 13)


def vent_lid(m, rnd):
    stone, worn = paint('#7a746d', True), paint('#57524d')
    m.lathe([(0, 0), (0.53, 0), (0.55, 0.04), (0.55, 0.17), (0.51, 0.2), (0, 0.2)], stone, n=18, smooth=False)
    for x in (-0.26, 0.26):
        disc(m, 0.075, 0.203, worn, 10, x)


def cairn(m, rnd, stuffs, h=1.2):
    m.lathe([(0.44, -0.05), (0.36, 0.3), (0.22, 0.62), (0.08, h * 0.8), (0, h * 0.82)], paint('#6d6a63', True), n=9, smooth=False)  # no gaps to see through
    z, r = 0.0, 0.42
    while z < h - 0.08:
        t = 0.17 + 0.05 * rnd.random()
        n = max(1, round(r * 19))
        for k in range(n if r > 0.16 else 1):
            a = math.tau * k / n + z * 7
            q = r if r > 0.16 else 0
            x, y = q * math.cos(a), q * math.sin(a)
            rock(m, rnd, x, y, z, 0.19 if r > 0.16 else 0.17, stuffs(x, y), 0.75)
        z, r = z + t * 0.95, r - 0.085


def cairn_burnt(m, rnd):
    pale, soot, half = paint(STONE, True), paint(SOOT, True), paint('#57514b', True)
    cairn(m, rnd, lambda x, y: soot if y < -0.1 else half if y < 0.08 else pale)


def glass_prints(m, rnd):
    glass, rim = P.flat('#3f5a4c', name='ssGlassGreen'), paint('#8b7a58', True)
    for x, y, a in ((-0.35, 1.75, 6), (0.35, -1.75, -5)):
        M = T(x, y) @ turn(a)
        for (cx, cy, rx, ry) in ((0, 0.1, 0.24, 0.3), (-0.2, -0.3, 0.075, 0.15), (0, -0.38, 0.08, 0.17), (0.2, -0.3, 0.075, 0.15)):  # a pad and three toes
            for g, z, stuff in ((1.22, 0.008, rim), (1.0, 0.016, glass)):
                quad(m, [(cx + rx * g * math.cos(math.tau * k / 12), cy + ry * g * math.sin(math.tau * k / 12), z) for k in range(12)], stuff, (0, 0, 1), M)


def cloth_post(m, rnd, cloth=True):
    post(m, 1.8, 0.12, '#6d5a45')
    m.taper((0, 0), 1.8, 1.9, (0.16, 0.16), (0.03, 0.03), paint('#dfe3e4'))  # a cap of snow
    for x, y, r in ((-0.14, 0.05, 0.14), (0.13, -0.08, 0.12), (0.05, 0.15, 0.13)):
        rock(m, rnd, x, y, 0, r, paint(STONE, True))
    if cloth:
        red = paint('#9c3b2e')
        tube(m, ring(0.085, 1.38, 8), 0.022, red, 4)
        for s, ln in ((-1, 0.42), (1, 0.33)):
            p = [Vector((0.09, -0.06, 1.38)), Vector((0.09 + ln * 0.5, -0.08 - 0.03 * s, 1.35 + 0.02 * s)), Vector((0.09 + ln, -0.05, 1.27 + 0.05 * s))]
            v = [q + UP * w for q in p for w in (0.035, -0.035)]
            both(m, v, [(0, 1, 3, 2), (2, 3, 5, 4)], red)


def four_staffs(m, rnd):
    for k in range(4):
        wood = P.timber(('#8a6f4c', '#75614a', '#9a8260', '#6a553f')[k])
        M = T(-0.33 + 0.22 * k, 0.02 * (k % 2), 0.03) @ turn(rnd.uniform(-2, 2))
        m.tube([(M @ Vector((0, -0.8, 0)), 0.018), (M @ Vector((0.01, 0, 0.004)), 0.02), (M @ Vector((0, 0.72, 0)), 0.024), (M @ Vector((0, 0.8, 0)), 0.03)], wood['Y'], n=6, cap_start=True, cap_end=True)
        tube(m, [M @ Vector(p) for p in ring(0.028, 0, 6)] if False else [M @ Vector((0, 0.6, 0)), M @ Vector((0, 0.66, 0))], 0.029, paint('#9c3b2e' if k == 1 else '#a68d5e'), 6)


def rope_untied(m, rnd):
    rope = paint('#b39a68')
    pts = [Vector((0.42 * math.cos(t) * (1 - 0.025 * t), 0.5 + 0.34 * math.sin(t) * (1 - 0.02 * t), 0.025 + 0.02 * (t / 6.3))) for t in (k * 0.45 for k in range(38))]
    pts += [Vector((-0.1, 0.1, 0.03)), Vector((0.05, -0.3, 0.025)), Vector((-0.08, -0.65, 0.025)), Vector((0.02, -1.0, 0.025))]
    tube(m, pts, 0.024, rope, 5)
    m.tube([(Vector((0.02, -0.99, 0.025)), 0.03), (Vector((0.025, -1.05, 0.025)), 0.03)], paint('#6a4a34'), n=6, cap_start=True, cap_end=True)  # whole: the end is still bound


def glove(m, x, y, z, a, wool, s=1.0):
    M = T(x, y, z) @ turn(a) @ Matrix.Scale(s, 4)
    m.taper((0, 0), 0, 0.045, (0.1, 0.13), (0.08, 0.11), wool, M=M)
    m.box((-0.055, 0.06, 0.0), (0.055, 0.14, 0.05), wool, M=M)
    for k in range(4):
        tube(m, [M @ Vector((-0.036 + 0.024 * k, -0.06, 0.022)), M @ Vector((-0.038 + 0.025 * k, -0.135 - 0.012 * (k in (1, 2)), 0.016))], 0.013 * s, wool, 5)
    tube(m, [M @ Vector((0.045, 0.02, 0.022)), M @ Vector((0.085, -0.045, 0.016))], 0.014 * s, wool, 5)


def gloves_stone(m, rnd):
    glove(m, -0.03, -0.1, 0.0, 14, paint('#6d5a4a'))
    glove(m, -0.028, -0.03, 0.032, 14, paint('#8a705a'), 0.86)
    rock(m, rnd, 0.0, 0.1, 0.035, 0.17, paint(STONE, True), 0.7)
    m.lathe([(0.12, 0), (0.07, 0.03), (0, 0.035)], paint('#dfe3e4'), n=8, M=T(0.0, 0.1, 0.2), smooth=False)


def steps_in_snow(m, rnd):
    """One line of footsteps, all going to +y: in, and not out again."""
    deep, rim = paint('#8f9ba6'), paint('#eef1f2')
    for k in range(9):
        s = 1 if k % 2 else -1
        M = T(s * 0.12 + 0.05 * math.sin(k), -2.4 + 0.6 * k) @ turn(-s * 7)
        for g, z, stuff in ((1.3, 0.008, rim), (1.0, 0.016, deep)):
            for cy, rx, ry in ((0.06, 0.055, 0.1), (-0.09, 0.042, 0.055)):
                quad(m, [(rx * g * math.cos(math.tau * q / 10), cy + ry * g * math.sin(math.tau * q / 10), z) for q in range(10)], stuff, (0, 0, 1), M)


def cairn_half_ring(m, rnd):
    stone, snow = paint(STONE, True), paint('#dfe3e4')
    for k in range(26):  # all thrown to one side, the front
        a = math.radians(rnd.uniform(190, 350))
        q = rnd.uniform(1.3, 2.7) if k > 5 else rnd.uniform(0.6, 1.2)
        rock(m, rnd, q * math.cos(a), q * math.sin(a), -0.02, rnd.uniform(0.12, 0.24), stone)
    for x, y in ((-0.2, 0.15), (0.15, 0.2), (0.0, -0.08), (0.3, -0.02)):  # its foot is still where it was
        rock(m, rnd, x, y, -0.03, 0.22, stone, 0.55)
    disc(m, 0.55, 0.012, snow, 12, 0, 0.1, 0.12, rnd)


def bench_cut(m, rnd):
    wood = P.timber(WOOD)
    m.box((-0.8, -0.16, 0.42), (0.8, 0.16, 0.48), wood['X'])
    for x in (-0.62, 0.62):
        m.box((x - 0.035, -0.13, 0), (x + 0.035, 0.13, 0.42), wood['Z'])
    m.box((-0.6, -0.12, 0.33), (0.6, -0.09, 0.42), wood['X'])
    write(m, rnd, -0.45, 0.35, 0.345, 0.41, 1, paint('#3b2f25'), T(0, -0.122), 0.05)


def height_post(m, rnd):
    wood, ink = P.timber('#8a745a'), paint('#3b2f25')
    m.box((-0.12, -0.06, -0.3), (0.12, 0.06, 2.0), wood['Z'])
    m.box((-0.15, -0.09, 2.0), (0.15, 0.09, 2.06), P.timber(OLD)['X'])
    for k, z in enumerate((0.82, 0.95, 1.08, 1.16, 1.31, 1.42, 1.5, 1.63, 1.78)):
        quad(m, [(-0.12, -0.062, z), (-0.03, -0.062, z), (-0.03, -0.062, z + 0.012), (-0.12, -0.062, z + 0.012)], ink, (0, -1, 0))
        write(m, rnd, -0.01, 0.11, z - 0.02, z + 0.035, 1, ink, T(0, -0.062), 0.042)


def robe_fallen(m, rnd):
    """An empty robe on its back: arms out, the left sleeve (on the +x side as one stands at its feet) darned at the elbow."""
    cloth, inside, trim, threads = paint('#5a6b7c', True), paint('#39434e'), paint('#c9c2ae'), (paint('#a9b4be'), paint('#c08a5a'))
    out = [(-0.16, 0.74), (0.16, 0.74), (0.3, 0.68), (0.78, 0.5), (0.8, 0.22), (0.3, 0.36), (0.27, 0.05), (0.4, -0.45), (0.46, -0.82), (0.15, -0.78), (-0.12, -0.84), (-0.42, -0.76), (-0.38, -0.4), (-0.26, 0.05), (-0.29, 0.36), (-0.76, 0.16), (-0.8, 0.46), (-0.3, 0.68)]
    n = len(out)
    low = [(x, y, 0.004) for x, y in out]
    mid = [(x * 0.84, y * 0.9 + 0.01, 0.05 + 0.02 * math.sin(3 * i)) for i, (x, y) in enumerate(out)]
    m.add(low + mid, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], cloth, smooth=False, hint=(0, 0, 1))
    m.add(mid + [(0, 0.45, 0.07), (0, -0.3, 0.045)], [(i, (i + 1) % n, n if mid[i][1] + mid[(i + 1) % n][1] > 0.1 else n + 1) for i in range(n)] + [(5, 13, n), (5, n + 1, 13)], cloth, smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):  # the collar, crossed, and open below
        quad(m, [(s * 0.1, 0.74, 0.075), (s * 0.15, 0.72, 0.075), (-s * 0.03, 0.16, 0.092), (-s * 0.09, 0.2, 0.092)], trim, (0, 0, 1))
    quad(m, [(-0.08, 0.73, 0.074), (0.08, 0.73, 0.074), (0.01, 0.5, 0.082)], inside, (0, 0, 1))
    m.box((-0.24, 0.08, 0.06), (0.25, 0.15, 0.1), inside)
    for darn, (x, y) in zip(threads, ((0.52, 0.47), (0.55, 0.39))):  # darned twice, in two different threads
        for q in range(4):
            u = x + 0.02 * q - 0.03
            quad(m, [(u, y - 0.03, 0.085), (u + 0.008, y - 0.03, 0.085), (u + 0.008, y + 0.03, 0.085), (u, y + 0.03, 0.085)], darn, (0, 0, 1))
            quad(m, [(x - 0.04, y - 0.026 + 0.017 * q, 0.087), (x + 0.045, y - 0.026 + 0.017 * q, 0.087), (x + 0.045, y - 0.019 + 0.017 * q, 0.087), (x - 0.04, y - 0.019 + 0.017 * q, 0.087)], darn, (0, 0, 1))


# -- numbers 40 to 84 -----------------------------------------------------------------------------------------------------------------------

def bell_weed(m, rnd):
    """Hangs from its top, 1.2 m over its foot."""
    greens = [P.flat(c, name='ssWeed' + c[1:]) for c in ('#3c4d2c', '#52622f', '#2f3f2c')]
    for k in range(70):
        a, r = k * 2.399, 0.7 * (1 if k % 3 else 0.86)
        ln, w = rnd.uniform(0.45, 1.15), rnd.uniform(0.03, 0.06)
        p, s = Vector((r * math.cos(a), r * math.sin(a), 1.2)), Vector((-math.sin(a), math.cos(a), 0))
        d = Vector((math.cos(a), math.sin(a), 0)) * rnd.uniform(-0.08, 0.08)
        q = [p, p + d - UP * ln * 0.5 + s * 0.04, p + d * 0.5 - UP * ln]
        v = [q[0] - s * w, q[0] + s * w, q[1] - s * w * 0.9, q[1] + s * w * 0.9, q[2]]
        both(m, v, [(0, 1, 3, 2), (2, 3, 4)], greens[k % 3])
    red, M = paint('#a8522e'), T(0.12, -0.74, 0.62)  # the crab, holding on
    P.ball(m, (0, 0, 0), 0.055, red, n=8, rings=4, squash=(1.3, 0.6, 1), M=M)
    for s in (-1, 1):
        for k in range(3):
            tube(m, [M @ Vector((s * 0.05, 0, 0.02 - 0.03 * k)), M @ Vector((s * 0.11, -0.03, 0.03 - 0.03 * k)), M @ Vector((s * 0.13, 0.02, -0.02 - 0.03 * k))], 0.007, red, 3)
        P.ball(m, (s * 0.085, -0.03, 0.075), 0.022, red, n=6, rings=3, M=M)


def small_flag(m, rnd, up=True):
    red, wood = paint('#a8322a'), P.timber(OLD)
    M = Matrix.Identity(4) if up else T(-0.28, 0, 0.012) @ turn(20) @ turn(90, 'Y')
    m.strut(M @ Vector((0, 0, -0.08 if up else 0)), M @ Vector((0, 0, 0.6)), 0.016, 0.016, wood['Z' if up else 'X'])
    v = [M @ Vector(p) for p in (((0.0, 0, 0.58), (0.0, 0, 0.36), (0.13, 0.02, 0.47), (0.26, -0.01, 0.46)) if up else ((-0.002, 0, 0.58), (-0.002, 0, 0.36), (-0.004, -0.13, 0.47), (-0.002, -0.26, 0.45)))]
    both(m, v, [(0, 1, 2), (0, 2, 3), (1, 3, 2)], red)


def muster_list(m, rnd):
    page, ink = paint('#e2d6b6'), paint('#3b332b')
    quad(m, [(-0.25, -0.09, 0.006), (0.2, -0.1, 0.006), (0.2, 0.1, 0.006), (-0.25, 0.09, 0.006)], page, (0, 0, 1))
    m.tube([(Vector((0.21, -0.11, 0.02)), 0.018), (Vector((0.21, 0.11, 0.02)), 0.018)], page, n=8, cap_start=True, cap_end=True)
    write(m, rnd, -0.085, 0.085, -0.19, 0.23, 9, ink, turn(90) @ T(0, 0, 0.008) @ turn(-90, 'X'), 0.026)


def seal_and_sheet(m, rnd):
    page, ink, red, jade = paint('#e2d6b6'), paint('#3b332b'), paint('#a8322a'), paint('#6fa08a')
    F = T(0, 0, 0.008) @ turn(-90, 'X')
    quad(m, [(-0.12, -0.14, 0.006), (0.12, -0.13, 0.006), (0.11, 0.15, 0.006), (-0.12, 0.14, 0.006)], page, (0, 0, 1))
    write(m, rnd, -0.09, 0.09, -0.04, 0.12, 5, ink, F, 0.024)
    quad(m, [(0.035, -0.11, 0.0085), (0.085, -0.11, 0.0085), (0.085, -0.06, 0.0085), (0.035, -0.06, 0.0085)], red, (0, 0, 1))
    S = T(0.18, -0.05) @ turn(18)
    m.box((-0.026, -0.026, 0), (0.026, 0.026, 0.05), jade, M=S)
    P.ball(m, (0, 0, 0.066), 0.024, jade, n=8, rings=4, M=S)


def green_thread(m, rnd):
    thread, pale = P.flat('#5c9a3e', name='ssVenom'), P.flat('#8cba58', name='ssVenomPale')
    for wide, z, stuff, sh in ((0.11, 0.004, thread, 0), (0.04, 0.008, pale, 0.03)):
        c = [Vector((0.16 * math.sin(k * 0.9) + sh, -2.0 + 0.2 * k, z)) for k in range(21)]
        w = [wide * (0.35 + 0.65 * math.sin(math.pi * (k + 0.5) / 21)) for k in range(21)]
        m.add([tuple(p - Vector((q, 0, 0))) for p, q in zip(c, w)] + [tuple(p + Vector((q, 0, 0))) for p, q in zip(c, w)], [(k, k + 1, 22 + k, 21 + k) for k in range(20)], stuff, smooth=False, hint=(0, 0, 1))


def venom_seep(m, rnd):
    mud, green, bright = paint('#4d4a34', True), P.flat('#5c9a3e', name='ssVenom'), P.flat('#8cba58', name='ssVenomPale')
    disc(m, 2.1, 0.006, mud, 20, 0, 0.6, 0.09, rnd)
    disc(m, 1.65, 0.014, green, 18, 0, 0.6, 0.08, rnd)
    for x, y, r in ((-0.5, 0.9, 0.5), (0.55, 0.3, 0.34), (0.1, 1.4, 0.24)):
        disc(m, r, 0.02, bright, 12, x, y, 0.1, rnd)
    run = [Vector((0.14 * math.sin(k * 0.8), -0.95 - 0.13 * k, 0.018)) for k in range(12)]  # its new way out, no wider than a finger
    m.add([tuple(p + Vector((s * 0.014, 0, 0))) for s in (-1, 1) for p in run], [(k, k + 1, 13 + k, 12 + k) for k in range(11)], bright, smooth=False, hint=(0, 0, 1))
    for x, y in ((-0.45, -1.35), (-0.6, -1.15), (0.5, -1.3), (0.42, -1.5)):  # stones enough to stop it
        rock(m, rnd, x, y, -0.01, 0.11, paint('#6f6c5c', True))
    for k in range(13):
        a = math.tau * k / 13 + rnd.uniform(-0.15, 0.15)
        if not 4.2 < a % math.tau < 5.2:
            rock(m, rnd, 1.95 * math.cos(a), 0.6 + 1.95 * math.sin(a), -0.03, rnd.uniform(0.13, 0.27), paint('#5c5a4a', True))


def tide_post(m, rnd):
    wood, cut, net = P.timber('#7d7260'), paint('#33302a'), paint('#b3a57e')
    m.lathe([(0.14, -0.5), (0.13, 1.0), (0.12, 2.12), (0.09, 2.2), (0, 2.2)], wood['Z'], n=10)
    for k in range(11):
        z, a = 0.4 + 0.14 * k, (0.75 if k % 5 == 0 else 0.42)
        r = 0.138
        m.add([(r * math.sin(b), -r * math.cos(b), z + h) for h in (0, 0.018) for b in (-a, -a / 3, a / 3, a)], [(q, q + 1, 5 + q, 4 + q) for q in range(3)], cut, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    for z in (1.86, 1.9):
        tube(m, ring(0.135, z, 10), 0.016, net, 4)
    for k in range(7):  # the net hangs in a bunch at its side
        x = 0.14 + 0.05 * k
        tube(m, [(0.12, -0.03, 1.86), (x + 0.04, -0.06, 1.35), (x, -0.04 - 0.02 * (k % 2), 0.75 + 0.03 * k)], 0.007, net, 3)
    for q in range(6):
        t = 0.2 + 0.14 * q
        tube(m, [(0.12 + 0.05 * k * min(1, t * 1.6) + 0.03 * t, -0.05 - 0.02 * (k % 2), 1.86 - 1.1 * t) for k in range(7)], 0.006, net, 3)


def post_hole(m, rnd):
    sand, damp, dark = paint('#c2ae84', True), paint('#8f7c5a', True), paint('#4b4030')
    n = 12
    rim = [(0.3 * math.cos(math.tau * k / n) * rnd.uniform(0.92, 1.08), 0.3 * math.sin(math.tau * k / n) * rnd.uniform(0.92, 1.08), -0.01) for k in range(n)]
    top = [(p[0] * 0.75, p[1] * 0.75, 0.075) for p in rim]
    low = [(p[0] * 0.48, p[1] * 0.48, 0.012) for p in rim]
    m.add(rim + top, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], sand, smooth=False, hint=(0, 0, 1))
    m.add(top + low, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], damp, smooth=False, hint=(0, 0, 1))
    quad(m, low, damp, (0, 0, 1))
    disc(m, 0.085, 0.016, dark, 9)


def open_lantern(m, rnd):
    wood, paper, rib = P.timber(WOOD), P.flat('#efe2c0', name='ssPaper'), paint('#8a6f45')
    m.box((-0.7, -0.25, 0.36), (0.7, 0.25, 0.41), wood['X'])
    for x in (-0.58, 0.58):
        m.box((x - 0.03, -0.2, 0), (x + 0.03, 0.2, 0.36), wood['Z'])
    M, h = T(-0.25, 0.0, 0.41) @ turn(-18), 0.14  # four sides: three have their paper, the front is open
    for x in (-h, h):
        for y in (-h, h):
            m.box((x - 0.01, y - 0.01, 0), (x + 0.01, y + 0.01, 0.36), wood['Z'], M=M)
    for z in (0.0, 0.175, 0.34):
        for s in (-h, h):
            if z != 0.175 or s > 0:
                m.box((-h, s - 0.008, z), (h, s + 0.008, z + 0.018), wood['X'], M=M)
            m.box((s - 0.008, -h, z), (s + 0.008, h, z + 0.018), wood['Y'], M=M)
    m.box((-h, -h, 0), (h, h, 0.01), wood['X'], M=M)
    for p, q in (((-h, h), (h, h)), ((-h, -h), (-h, h)), ((h, h), (h, -h))):
        both(m, [M @ Vector((*p, 0.01)), M @ Vector((*q, 0.01)), M @ Vector((*q, 0.35)), M @ Vector((*p, 0.35))], [(0, 1, 2, 3)], paper)
    tube(m, [M @ Vector((-0.24, -0.06, 0.366)), M @ Vector((0.13, 0.05, 0.366))], 0.008, rib, 5)  # the brush lies across it, still wet
    tube(m, [M @ Vector((0.13, 0.05, 0.366)), M @ Vector((0.18, 0.065, 0.364))], 0.014, paint('#3b332b'), 5)
    m.lathe([(0, 0), (0.05, 0), (0.07, 0.07), (0.058, 0.07), (0.045, 0.045), (0, 0.045)], paint('#8f5a3c'), n=10, M=T(0.22, 0.03, 0.41))
    m.lathe([(0.046, 0.05), (0, 0.052)], paper, n=8, M=T(0.22, 0.03, 0.41), hint=(0, 0, 1), smooth=False)
    quad(m, [(0.02, -0.2, 0.413), (0.17, -0.22, 0.413), (0.19, -0.08, 0.413), (0.04, -0.07, 0.413)], paper, (0, 0, 1))


def chair_on_boards(m, rnd):
    old, wood = P.timber('#8a7c67'), P.timber(WOOD)
    for k in range(7):
        y = -0.87 + 0.29 * k
        m.box((-1.0 + rnd.uniform(-0.04, 0.05), y - 0.135, 0.06), (1.0 + rnd.uniform(-0.05, 0.04), y + 0.135, 0.1 - rnd.uniform(0, 0.012)), old['X'])
    for x in (-0.75, 0.75):
        m.box((x - 0.06, -1, -0.1), (x + 0.06, 1, 0.06), P.timber(OLD)['Y'])
    M = T(0, 0.1, 0.1) @ turn(4)
    for x in (-0.13, 0.13):  # worn in two places, where the feet go
        for g, z, stuff in ((1.25, 0.1015, paint('#a3967e')), (0.9, 0.103, paint('#b8ab90'))):
            quad(m, [(x + 0.065 * g * math.cos(math.tau * k / 12), -0.36 + 0.15 * g * math.sin(math.tau * k / 12), z) for k in range(12)], stuff, (0, 0, 1))
    for x in (-0.2, 0.2):
        m.box((x - 0.02, -0.2, 0), (x + 0.02, -0.16, 0.44), wood['Z'], M=M)
        m.box((x - 0.02, 0.17, 0), (x + 0.02, 0.21, 0.98), wood['Z'], M=M)
        m.box((x - 0.012, -0.16, 0.16), (x + 0.012, 0.17, 0.19), wood['Y'], M=M)
    m.box((-0.24, -0.22, 0.44), (0.24, 0.22, 0.475), wood['X'], M=M)
    for z in (0.64, 0.9):
        m.box((-0.2, 0.175, z), (0.2, 0.2, z + 0.07), wood['X'], M=M)
    m.box((-0.05, 0.18, 0.475), (0.05, 0.195, 0.9), wood['Z'], M=M)


def names_slab(m, rnd, how):
    stone, cut = paint('#a8a496', True), paint('#5f5c54')
    shape = [(-1.25, -0.3), (-1.28, 0.9), (-1.05, 1.42), (-0.4, 1.6), (0.5, 1.55), (1.1, 1.3), (1.26, 0.7), (1.22, -0.3)]
    k, M = len(shape), turn(-7, 'X')
    m.add([(x, y, z) for y in (-0.16, 0.2) for x, z in shape], [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], stone, smooth=False, M=M, hint=lambda c: Vector((c.x * 0.3, c.y * 9, c.z - 0.6)))
    F = M @ T(0, -0.163)
    if how == 'many':
        for q in range(5):
            write(m, rnd, -1.1 + 0.45 * q, -0.7 + 0.45 * q, 0.12, 1.3 - 0.05 * abs(q - 2), 8, cut, F, 0.085)
    elif how == 'few':
        write(m, rnd, -0.95, -0.35, 0.75, 1.3, 3, cut, F, 0.13)
        write(m, rnd, 0.0, 0.5, 0.3, 1.2, 6, cut, F, 0.07)
        write(m, rnd, 0.65, 0.95, 0.5, 0.95, 4, cut, F, 0.05)
    else:
        write(m, rnd, -0.8, 0.35, 0.95, 1.2, 1, cut, F, 0.15)
        write(m, random.Random(9), -0.45, 0.6, 0.6, 0.78, 1, paint('#77736a'), F, 0.1)
    for x, y, r in ((-1.1, -0.28, 0.22), (1.05, -0.3, 0.26), (0.3, -0.32, 0.14)):
        rock(m, rnd, x, y, -0.03, r, stone)


def chisel(m, M):
    m.tube([(M @ Vector((-0.09, 0, 0)), 0.008), (M @ Vector((0.03, 0, 0)), 0.009)], paint('#5d6163'), n=5, cap_start=True, cap_end=True)
    m.tube([(M @ Vector((0.03, 0, 0)), 0.013), (M @ Vector((0.12, 0, 0)), 0.015)], P.timber(WOOD)['X'], n=6, cap_start=True, cap_end=True)


def chisel_on_ledge(m, rnd):
    stone = paint('#a8a496', True)
    m.taper((0, 0), -0.3, 0.34, (1.05, 0.6), (0.98, 0.48), stone)
    m.taper((0.1, 0.2), 0.34, 0.5, (0.8, 0.12), (0.6, 0.06), stone)
    chisel(m, T(-0.12, -0.06, 0.354) @ turn(24))
    for k in range(7):
        rock(m, rnd, rnd.uniform(-0.35, 0.4), rnd.uniform(-0.18, 0.1), 0.34, rnd.uniform(0.012, 0.026), paint('#c9c5b8'), 0.5)


def folded_bag(m, rnd):
    """Hangs from a peg, 1.4 m up: the bag itself is 0.4 m."""
    cloth, seam = paint('#d8cba9', True), paint('#a68d5e')
    m.box((-0.02, -0.09, 1.42), (0.02, 0.02, 1.45), P.timber(WOOD)['Y'])
    tube(m, [(-0.09, -0.05, 1.32), (0, -0.07, 1.455), (0.09, -0.05, 1.32)], 0.007, seam, 4)
    for k, y in enumerate((-0.03, -0.05, -0.07)):
        m.box((-0.13 + 0.004 * k, y, 1.0 + 0.012 * k), (0.13 - 0.004 * k, y + 0.018, 1.33), cloth)
    quad(m, [(-0.122, -0.0705, 1.17), (0.122, -0.0705, 1.17), (0.122, -0.0705, 1.178), (-0.122, -0.0705, 1.178)], seam, (0, -1, 0))


def stick_and_page(m, rnd):
    black = paint('#1e1c1b')  # sharpened at both ends
    m.tube([(Vector(p), q) for p, q in (((-0.18, -0.06, 0.012), 0.002), ((-0.155, -0.047, 0.012), 0.011), ((-0.045, 0.012, 0.012), 0.011), ((-0.02, 0.025, 0.012), 0.002))], black, n=6)
    pts = [(0.0, -0.12, 0.008), (0.2, -0.1, 0.02), (0.19, 0.12, 0.008), (0.12, 0.09, 0.012), (0.07, 0.13, 0.012), (0.01, 0.09, 0.02)]
    quad(m, pts, paint('#e2d6b6'), (0, 0, 1))
    # antlers: one side whole, the other only begun
    for line in (((0.1, -0.075), (0.085, -0.04), (0.055, -0.01), (0.035, 0.035), (0.045, 0.07)), ((0.085, -0.04), (0.06, -0.05)), ((0.055, -0.01), (0.075, 0.025)), ((0.035, 0.035), (0.018, 0.055)),
                 ((0.1, -0.075), (0.12, -0.04), (0.148, -0.012))):
        tube(m, [(x, y, 0.021) for x, y in line], 0.0022, black, 3)


def reed_nest(m, rnd):
    reed, reed2, down, egg = P.flat('#a3935a', name='ssReed'), P.flat('#7f7a48', name='ssReedGreen'), paint('#e6e0d0'), paint('#cfd2bd')
    m.lathe([(1.02, -0.02), (0.9, 0.2), (0.72, 0.26), (0.5, 0.12), (0, 0.06)], reed2, n=18, smooth=False)
    for k in range(120):
        a, z = rnd.uniform(0, math.tau), rnd.uniform(0.03, 0.29)
        r, ln = 0.98 - 0.6 * z + rnd.uniform(-0.08, 0.05), rnd.uniform(0.2, 0.42)
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), rnd.uniform(-0.12, 0.12)))
        w = UP * 0.014
        p, q = d * r - s * ln + UP * z, d * r + s * ln + UP * z
        both(m, [p - w, q - w, q + w, p + w], [(0, 1, 2, 3)], reed if k % 3 else reed2)
    for k in range(26):
        a, r = k * 2.399, 0.5 * math.sqrt((k + 0.5) / 26)
        P.ball(m, (r * math.cos(a), r * math.sin(a), 0.1 + 0.12 * r), rnd.uniform(0.06, 0.1), down, n=6, rings=3, squash=(1.3, 1, 0.45))
    for x, y, a in ((-0.17, 0.02, 20), (0.14, 0.12, -40), (0.06, -0.17, 75)):
        P.ball(m, (0, 0, 0), 0.115, egg, n=10, rings=6, squash=(1.32, 1, 1), M=T(x, y, 0.21) @ turn(a) @ turn(8, 'Y'))


def thorn_stump(m, rnd):
    bark, wood, green, thorn = P.flat('#5f4e3b', name='ssBark', bands=True), paint('#c7a878'), paint('#6f8a45'), paint('#b8a06a')
    m.lathe([(0.52, -0.1), (0.4, 0.12), (0.34, 0.42)], bark, n=11, smooth=False)
    disc(m, 0.34, 0.42, wood, 11)
    for r in (0.12, 0.22):
        tube(m, ring(r, 0.421, 12), 0.005, bark, 3)
    for k in range(6):
        a = math.tau * k / 6 + 0.3
        d = Vector((math.cos(a), math.sin(a), 0))
        m.tube([(d * 0.32 + UP * 0.2, 0.14), (d * 0.6 + UP * 0.04, 0.09), (d * 0.86 - UP * 0.08, 0.03)], bark, n=6)
    pts = [Vector((0.3, -0.12, 0.38)), Vector((0.42, -0.16, 0.75)), Vector((0.38, -0.12, 1.15)), Vector((0.45, -0.1, 1.55)), Vector((0.42, -0.1, 1.8))]
    m.tube([(p, 0.026 - 0.005 * k) for k, p in enumerate(pts)], green, n=5, cap_end=True)
    for k in range(30):
        t = 0.1 + 3.8 * k / 30
        i = int(t)
        p, a = pts[i].lerp(pts[i + 1], t - i), k * 2.399
        d = Vector((math.cos(a), math.sin(a), 0.35)).normalized()
        m.tube([(p, 0.007), (p + d * 0.085, 0.001)], thorn, n=3)
    for t, a in ((2.6, 0.3), (3.2, 2.6), (3.7, 4.4)):
        p, d = pts[int(t)].lerp(pts[int(t) + 1], t % 1), Vector((math.cos(a), math.sin(a), 0.3))
        s = Vector((-d.y, d.x, 0)) * 0.05
        both(m, [p, p + d * 0.09 + s, p + d * 0.2, p + d * 0.09 - s], [(0, 1, 2, 3)], green)


def boar_pit(m, rnd):
    """Dug with care, its depth drawn: a round-cornered hole, a neat bank all round, cut branches laid ready, a spade's marks. Nobody is meant to lie in it."""
    earth, wall, dark = paint('#7a6243', True), paint('#4b3b29', True), P.flat('#171310', name='ssDeep')
    n = 22
    at = lambda q, k: ((1.25 * q) * abs(math.cos(math.tau * k / n)) ** 0.7 * (1 if math.cos(math.tau * k / n) >= 0 else -1), q * abs(math.sin(math.tau * k / n)) ** 0.7 * (1 if math.sin(math.tau * k / n) >= 0 else -1))
    rings = [[at(q, k) + (z,) for k in range(n)] for q, z in ((1.12, -0.02), (1.0, 0.13), (0.86, 0.15), (0.78, 0.03))]
    for j, stuff in enumerate((earth, earth, wall)):
        m.add(rings[j] + rings[j + 1], [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], stuff, smooth=False, hint=(0, 0, 1))
    quad(m, rings[3], wall, (0, 0, 1))
    quad(m, [(p[0] * 0.86, p[1] * 0.84, 0.036) for p in rings[3]], dark, (0, 0, 1))
    stick, leaf = P.timber('#6b5940'), (paint('#6f7d3f'), paint('#8a7a44'))
    for k in range(5):  # half of it is covered already
        x = -0.95 + 0.21 * k
        tube(m, [(x, -1.1, 0.16), (x + 0.04, 0, 0.19), (x + rnd.uniform(-0.05, 0.05), 1.1, 0.16)], 0.022, stick['Y'], 5)
    for k in range(44):
        x, y, a, s = rnd.uniform(-1.05, -0.2), rnd.uniform(-0.9, 0.9), rnd.uniform(0, math.tau), rnd.uniform(0.1, 0.17)
        d = Vector((math.cos(a), math.sin(a), rnd.uniform(-0.1, 0.1)))
        e, p = Vector((-d.y, d.x, 0)) * s * 0.4, Vector((x, y, 0.21 + rnd.uniform(0, 0.03)))
        both(m, [p - d * s, p + e, p + d * s, p - e], [(0, 1, 2, 3)], leaf[k % 2])


def fence(m, rnd, opened):
    """Six metres across a boar path. The two short lengths in the middle are loose; taken down, one lies on this side and one on that, and
    the way through the middle is free, 2 m wide."""
    wood, old, cord = P.timber('#8a745a'), P.timber(OLD), paint('#a68d5e')
    for x in (-3.0, -1.0, 1.0, 3.0):
        m.lathe([(0.055, -0.3), (0.05, 1.05), (0, 1.1)], old['Z'], n=7, M=T(x, 0))

    def length(M, half):
        for z in (0.3, 0.78):
            m.box((-half, -0.025, z), (half, 0.02, z + 0.07), wood['X'], M=M)
        n = round(half * 8.3)
        for k in range(n):
            x = (half - 0.12) * (2 * k / (n - 1) - 1)
            m.box((x - 0.03, -0.05, 0.06), (x + 0.03, -0.025, 0.98 + 0.03 * (k % 3)), wood['Z'], M=M)

    for s in (-1, 1):
        length(T(2 * s, 0), 0.97)
        for x in (2.95 * s, 1.05 * s):
            for z in (0.34, 0.82):
                tube(m, ring(0.065, z, 8, x=x), 0.012, cord, 4)
        if opened:
            length(T(1.95 * s, -0.8, 0.05) @ turn(9 * s) @ turn(90, 'X') @ T(0, 0, -0.5), 0.48)
        else:
            length(T(0.49 * s, -0.05, -0.02) @ turn(8 * s) @ turn(4 * s, 'Y'), 0.48)


def tea_cup(m, rnd):
    m.lathe([(0, 0.004), (0.018, 0), (0.02, 0.008), (0.036, 0.03), (0.04, 0.052), (0.037, 0.052), (0.033, 0.036)], paint('#dfe0d6'), n=14)
    m.lathe([(0.035, 0.042), (0, 0.042)], paint('#8a6a2c'), n=12, smooth=False, hint=(0, 0, 1))


def grave(m, rnd, weeds=False, swept=False):
    stone, earth = paint('#96938a' if swept else '#85847a', True), paint('#7f7050', True)
    M = T(0, 0.35) @ turn(2 if swept else -7, 'X') @ turn(0 if swept else 4, 'Y')
    shape = [(-0.27, -0.3), (-0.27, 0.78), (-0.2, 0.93), (0, 1.0), (0.2, 0.93), (0.27, 0.78), (0.27, -0.3)]
    k = len(shape)
    m.add([(x, y, z) for y in (-0.07, 0.07) for x, z in shape], [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], stone, smooth=False, M=M, hint=lambda c: Vector((c.x * 0.4, (c.y - 0.35) * 9, max(0, c.z - 0.75))))
    m.lathe([(0.5, -0.03), (0.42, 0.1), (0.2, 0.2), (0, 0.22)], earth, n=14, smooth=False, M=T(0, -0.35) @ Matrix.Diagonal((0.85, 1.35, 1, 1)))
    if swept:  # cared for: a kerb of small stones, a bowl, a sprig
        for q in range(15):
            a = math.tau * q / 15
            rock(m, rnd, 0.5 * math.cos(a), -0.35 + 0.78 * math.sin(a), -0.02, 0.065, paint(PALE, True))
        m.lathe([(0, 0), (0.035, 0), (0.07, 0.045), (0.06, 0.045), (0, 0.02)], paint('#cfc5ab'), n=10, M=T(0.0, 0.2, 0.0) @ T(0.18, 0, 0))
    if weeds:
        greens = (paint('#6f7d3f'), paint('#8a8f4e'), paint('#a3935a'))
        for q in range(60):
            a, r = rnd.uniform(0, math.tau), rnd.uniform(0.45, 1.0)
            p, h, b = Vector((r * 0.75 * math.cos(a), -0.2 + r * 0.95 * math.sin(a), -0.02)), rnd.uniform(0.16, 0.5), rnd.uniform(0, math.tau)
            s, d = Vector((math.cos(b), math.sin(b), 0)) * 0.014, Vector((-math.sin(b), math.cos(b), 0)) * h * 0.35
            both(m, [p - s, p + s, p + d * 0.4 + s * 0.8 + UP * h * 0.6, p + d + UP * h, p + d * 0.4 - s * 0.8 + UP * h * 0.6], [(0, 1, 2, 3, 4)], greens[q % 3])


def book_on_stand(m, rnd):
    wood = P.timber(WOOD)
    for x in (-0.22, 0.22):
        m.strut((x, -0.16, 0), (x * 0.8, 0.02, 0.78), 0.035, 0.035, wood['Z'])
        m.strut((x, 0.18, 0), (x * 0.8, 0.0, 0.78), 0.035, 0.035, wood['Z'])
    m.box((-0.24, -0.015, 0.34), (0.24, 0.015, 0.38), wood['X'])
    M = T(0, 0, 0.8) @ turn(28, 'X')
    m.box((-0.3, -0.2, -0.02), (0.3, 0.2, 0.0), wood['X'], M=M)
    m.box((-0.3, -0.21, 0.0), (0.3, -0.185, 0.035), wood['X'], M=M)
    book(m, rnd, 0.36, 0.25, '#34506a', '#e2d6b6', M @ T(0, -0.05, 0.002))


def burner(m, rnd, lit):
    bronze, ash, stick = paint('#6b5a34'), paint('#b9b2a4'), paint('#8f4a2c')
    m.lathe([(0, 0.13), (0.1, 0.12), (0.17, 0.2), (0.18, 0.3), (0.15, 0.36), (0.185, 0.39), (0.185, 0.415), (0.145, 0.41), (0.135, 0.35)], bronze, n=14)
    m.lathe([(0.138, 0.365), (0, 0.38)], ash, n=12, smooth=False, hint=(0, 0, 1))
    for k in range(3):
        a = math.radians(90 + 120 * k)
        m.tube([(Vector((0.11 * math.cos(a), 0.11 * math.sin(a), 0.17)), 0.032), (Vector((0.15 * math.cos(a), 0.15 * math.sin(a), 0)), 0.024)], bronze, n=6, cap_end=True)
    for s in (-1, 1):
        tube(m, [(s * 0.17, 0, 0.37), (s * 0.22, 0, 0.44), (s * 0.21, 0, 0.5), (s * 0.15, 0, 0.42)], 0.014, bronze, 5)
    for k, x in enumerate((-0.045, 0.0, 0.05)):
        h = 0.24 if lit else (0.1, 0.05, 0.13)[k]
        top = Vector((x + (0.1 if lit and k == 2 else 0.0), -0.01 * k, 0.37 + h))  # one stands crooked
        tube(m, [(x, 0, 0.36), top], 0.005, stick, 4)
        tube(m, [top, top + (top - Vector((x, 0, 0.36))).normalized() * 0.014], 0.007, P.flat('#ffb060', name='ssEmber') if lit else ash, 4)


def chess(m, rnd, pebble):
    wood, line, red, black = P.timber('#a98d62'), paint('#4a3626'), paint('#a8322a'), paint('#2b2826')
    for x in (-0.22, 0.22):
        for y in (-0.2, 0.2):
            m.box((x - 0.025, y - 0.025, 0), (x + 0.025, y + 0.025, 0.24), wood['Z'])
    m.box((-0.28, -0.3, 0.24), (0.28, 0.3, 0.29), wood['X'])
    z, X, Y = 0.292, lambda i: -0.22 + 0.055 * i, lambda j: -0.2475 + 0.055 * j
    flat = lambda x0, y0, x1, y1: quad(m, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], line, (0, 0, 1))
    for i in range(9):
        for a, b in (((0, 9),) if i in (0, 8) else ((0, 4), (5, 9))):  # the river stays open
            flat(X(i) - 0.0015, Y(a), X(i) + 0.0015, Y(b))
    for j in range(10):
        flat(X(0), Y(j) - 0.0015, X(8), Y(j) + 0.0015)
    cream = paint('#e0cfa4')
    men = [(4, 0, 0), (3, 0, 0), (2, 2, 0), (6, 3, 0), (1, 2, 0), (4, 4, 0), (7, 5, 0), (0, 3, 0), (5, 9, 1), (4, 8, 1), (3, 7, 1), (6, 6, 1), (2, 6, 1), (8, 9, 1), (1, 7, 1), (4, 6, 1)]
    for i, j, side in men:
        if pebble and (i, j) == (4, 0):
            P.ball(m, (X(i), Y(j), z + 0.012), 0.023, paint('#8f9a94'), n=8, rings=4, squash=(1.1, 0.9, 0.65))
            continue
        M = T(X(i), Y(j), z)
        m.lathe([(0.022, 0), (0.024, 0.008), (0.022, 0.016), (0, 0.016)], cream, n=10, M=M, smooth=False)
        c = (red, black)[side]
        for a, b, p, q in ((-0.011, -0.002, 0.011, 0.002), (-0.002, -0.012, 0.002, 0.012), (-0.009, 0.006, 0.009, 0.0095))[:3 if (i + j) % 2 else 2]:
            quad(m, [(a, b, 0.0168), (p, b, 0.0168), (p, q, 0.0168), (a, q, 0.0168)], c, (0, 0, 1), M)


def goose_stern(spec, lod=0):
    """The stern of the Patient Goose: the wreck's stern as it is, and over its rudder a goose carved in pale wood, with a very calm face. It looks to -x."""
    out = wayside.hull({**spec, 'kind': 'stern', 'seed': sum(ord(c) * (k + 1) for k, c in enumerate('wreckStern'))}, lod)
    m = out[0] if isinstance(out, tuple) else out
    if lod > 1:
        return out
    F = T(0, -0.1, -0.3) @ turn(-11, 'X') @ T(-3.03, 0, 2.62) @ turn(-90)  # x to the right as one looks at it, z up, -y towards one
    pale, line, beak = paint('#a8926c', True), paint('#3b2f25'), paint('#a8703a')
    n = 10 if lod == 0 else 6
    P.ball(m, (0.06, 0, 0.24), 0.25, pale, n=n, rings=6, squash=(1.6, 0.36, 0.86), M=F)
    m.tube([(F @ Vector(p), r) for p, r in (((0.36, 0, 0.27), 0.12), ((0.52, 0, 0.36), 0.07), ((0.62, 0, 0.42), 0.015))], pale, n=6, cap_end=True)  # the tail
    m.tube([(F @ Vector(p), r) for p, r in (((-0.2, 0, 0.26), 0.12), ((-0.35, 0, 0.4), 0.085), ((-0.36, 0, 0.58), 0.065), ((-0.33, 0, 0.7), 0.06))], pale, n=7)
    P.ball(m, (-0.36, 0, 0.75), 0.095, pale, n=n, rings=6, squash=(1.2, 0.8, 0.95), M=F)
    m.tube([(F @ Vector(p), r) for p, r in (((-0.44, 0, 0.75), 0.045), ((-0.53, 0, 0.73), 0.034), ((-0.6, 0, 0.715), 0.012))], beak, n=6, cap_end=True)
    if lod == 0:
        for pts, r in ((((-0.415, -0.072, 0.772), (-0.385, -0.08, 0.76), (-0.355, -0.077, 0.772)), 0.006),  # the eye, half closed
                       (((-0.12, -0.085, 0.34), (0.1, -0.1, 0.3), (0.3, -0.08, 0.33), (0.44, -0.045, 0.38)), 0.009), (((-0.1, -0.09, 0.27), (0.08, -0.1, 0.2), (0.26, -0.085, 0.24)), 0.009), (((-0.08, -0.09, 0.19), (0.06, -0.09, 0.12), (0.2, -0.08, 0.15)), 0.009)):
            tube(m, [F @ Vector(p) for p in pts], r, line, 4)
        for k in range(3):  # and the water that it sits on
            tube(m, [F @ Vector((-0.55 + 0.1 * q, -0.012, -0.0 - 0.05 * k + 0.018 * (q % 2))) for q in range(12 - k)], 0.01, pale, 4)
    return out


wayside.L.RECIPES['ssGoose'] = goose_stern
W = lambda lo, hi: [(lo, hi)]
# name, recipe, width, depth, boxes one bumps into (the build puts one round what has none of its own; what lies flat has none)
_SMALL = [
    ('sillPrints', sill_prints, 1.6, 0.5, W((-0.75, -0.18, 0), (0.75, 0.26, 1.05))), ('magpieNest', magpie_nest, 0.85, 0.85, []),
    ('gateBoard', gate_board, 0.7, 0.25, W((-0.3, -0.08, 0), (0.3, 0.08, 1.25))), ('gateBoardLedge', lambda m, r: gate_board(m, r, True), 0.75, 0.7, W((-0.35, -0.5, 0), (0.35, 0.08, 1.25))),
    ('teaJarOpen', tea_jar, 0.75, 0.55, W((-0.24, -0.24, 0), (0.42, 0.24, 0.55))), ('bowlTurned', bowl_turned, 0.16, 0.16, []), ('strokesWall', strokes_wall, 1.06, 0.1, []),
    ('chalkWall', chalk_wall, 2.3, 0.85, W((-1.03, -0.03, 0), (1.03, 0.29, 2.0))), ('ferryPost', ferry_post, 1.0, 1.1, W((-0.16, -0.16, 0), (0.16, 0.16, 1.8))),
    ('flourSack', flour_sack, 0.5, 0.55, W((-0.24, -0.17, 0), (0.24, 0.17, 0.5))), ('scarecrowHat', scarecrow_hat, 3.1, 1.3, W((-0.35, -0.3, 0), (0.35, 0.3, 3.4))),
    ('strawStep', straw_step, 0.8, 0.6, []), ('dryTraps', dry_traps, 3.2, 0.8, W((-1.45, -0.35, 0), (1.6, 0.12, 1.55))),
    ('thinLedger', thin_ledger, 0.5, 0.4, []), ('hatOnPeg', hat_on_peg, 0.62, 0.3, []), ('beltFolded', belt_folded, 0.75, 0.6, W((-0.36, -0.29, 0), (0.36, 0.29, 0.5))),
    ('wornGrass', worn_grass, 1.4, 6.0, []), ('furnaceShard', furnace_shard, 1.4, 0.9, W((-0.55, -0.3, 0), (0.55, 0.15, 0.7))),
    ('ventHole', vent_hole, 1.1, 1.1, W((-0.52, -0.52, 0), (0.52, 0.52, 0.25))), ('ventLid', vent_lid, 1.1, 1.1, W((-0.5, -0.5, 0), (0.5, 0.5, 0.2))),
    ('cairnBurnt', cairn_burnt, 1.2, 1.2, W((-0.45, -0.45, 0), (0.45, 0.45, 1.1))), ('glassPrints', glass_prints, 1.4, 4.8, []),
    ('clothPost', cloth_post, 0.9, 0.5, W((-0.12, -0.12, 0), (0.12, 0.12, 1.8))), ('clothPostBare', lambda m, r: cloth_post(m, r, False), 0.5, 0.5, W((-0.12, -0.12, 0), (0.12, 0.12, 1.8))),
    ('fourStaffs', four_staffs, 0.85, 1.65, []), ('ropeUntied', rope_untied, 0.95, 2.0, []), ('glovesStone', gloves_stone, 0.4, 0.55, []), ('stepsInSnow', steps_in_snow, 0.6, 5.2, []),
    ('cairnHalfRing', cairn_half_ring, 5.2, 3.2, []), ('benchCut', bench_cut, 1.6, 0.34, W((-0.8, -0.16, 0), (0.8, 0.16, 0.48))), ('heightPost', height_post, 0.3, 0.2, W((-0.13, -0.08, 0), (0.13, 0.08, 2.0))),
    ('robeFallen', robe_fallen, 1.65, 1.6, []),
    ('bellWeed', bell_weed, 1.6, 1.6, []), ('smallFlagDown', lambda m, r: small_flag(m, r, False), 0.65, 0.5, []), ('smallFlagUp', small_flag, 0.3, 0.1, []), ('musterList', muster_list, 0.5, 0.24, []),
    ('sealAndSheet', seal_and_sheet, 0.4, 0.3, []), ('greenThread', green_thread, 0.6, 4.0, []), ('venomSeep', venom_seep, 4.4, 5.4, []), ('tidePost', tide_post, 0.7, 0.35, W((-0.15, -0.15, 0), (0.15, 0.15, 2.2))),
    ('postHole', post_hole, 0.65, 0.65, []), ('openLantern', open_lantern, 1.4, 0.5, W((-0.7, -0.25, 0), (0.7, 0.25, 0.41))), ('chairOnBoards', chair_on_boards, 2.1, 2.05, W((-1.0, -1.0, -0.1), (1.0, 1.0, 0.1)) + W((-0.24, -0.12, 0.1), (0.24, 0.32, 1.05))),
    ('cutNames', lambda m, r: names_slab(m, r, 'many'), 2.7, 0.7, W((-1.25, -0.2, 0), (1.25, 0.3, 1.55))), ('cutNamesFew', lambda m, r: names_slab(m, r, 'few'), 2.7, 0.7, W((-1.25, -0.2, 0), (1.25, 0.3, 1.55))),
    ('cutNamesTwo', lambda m, r: names_slab(m, r, 'two'), 2.7, 0.7, W((-1.25, -0.2, 0), (1.25, 0.3, 1.55))), ('chiselOnLedge', chisel_on_ledge, 1.05, 0.6, W((-0.5, -0.28, 0), (0.5, 0.28, 0.4))),
    ('foldedBag', folded_bag, 0.3, 0.15, []), ('stickAndPage', stick_and_page, 0.4, 0.3, []), ('reedNest', reed_nest, 2.1, 2.1, W((-0.8, -0.8, 0), (0.8, 0.8, 0.25))), ('thornStump', thorn_stump, 1.8, 1.8, W((-0.4, -0.4, 0), (0.4, 0.4, 0.5))),
    ('boarPit', boar_pit, 2.8, 2.3, W((-1.2, -0.95, 0), (1.2, 0.95, 0.3))), ('looseFence', lambda m, r: fence(m, r, False), 6.1, 0.6, W((-3.05, -0.2, 0), (3.05, 0.1, 1.05))), ('openFence', lambda m, r: fence(m, r, True), 6.1, 1.5, W((-3.05, -0.08, 0), (-0.95, 0.08, 1.05)) + W((0.95, -0.08, 0), (3.05, 0.08, 1.05))),
    ('teaCup', tea_cup, 0.08, 0.08, []), ('blankGrave', lambda m, r: grave(m, r, swept=True), 1.1, 1.7, W((-0.3, 0.2, 0), (0.3, 0.5, 1.0))), ('weedyGrave', lambda m, r: grave(m, r, weeds=True), 1.6, 2.1, W((-0.3, 0.2, 0), (0.3, 0.5, 1.0))),
    ('bookOnStand', book_on_stand, 0.62, 0.45, W((-0.26, -0.2, 0), (0.26, 0.2, 0.85))), ('incenseBurner', lambda m, r: burner(m, r, False), 0.46, 0.4, W((-0.18, -0.18, 0), (0.18, 0.18, 0.45))),
    ('incenseBurnerLit', lambda m, r: burner(m, r, True), 0.46, 0.4, W((-0.18, -0.18, 0), (0.18, 0.18, 0.45))), ('chessLeft', lambda m, r: chess(m, r, False), 0.6, 0.62, W((-0.28, -0.3, 0), (0.28, 0.3, 0.3))),
    ('chessPebble', lambda m, r: chess(m, r, True), 0.6, 0.62, W((-0.28, -0.3, 0), (0.28, 0.3, 0.3))),
]
MAKE = {row[0]: row[1] for row in _SMALL}
BUILDINGS = [('gooseStern', 7.4, 4.2, {'land': 'ssGoose'})]
kits.PROPS['smallstories'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = [(name, w, d, {'prop': 'smallstories'}, cols) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
